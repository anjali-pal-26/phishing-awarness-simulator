"""Seeds the database with the scenario library, an admin, a demo learner and demo analytics."""
import random
from datetime import timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import config
from .models import Attempt, Event, Scenario, User, utcnow
from .security import hash_password
from .seed_data import DEMO_USERS, SCENARIOS
from .services.scoring import evaluate


def seed(db: Session) -> None:
    if db.scalar(select(func.count(Scenario.id))):
        return  # already seeded

    for data in SCENARIOS:
        flags = [{"kind": "red", "target": "body", **f} for f in data.get("red_flags", [])]
        db.add(Scenario(**{**data, "red_flags": flags, "attachments": data.get("attachments", [])}))

    db.add(User(name="Admin", email=config.ADMIN_EMAIL, password_hash=hash_password(config.ADMIN_PASSWORD),
                role="admin", department="Security"))
    db.add(User(name="Demo Learner", email="learner@hookwise.local",
                password_hash=hash_password("Learner@123"), role="learner", department="Engineering"))
    db.commit()

    if config.SEED_DEMO_DATA:
        _seed_demo_activity(db)


def _seed_demo_activity(db: Session) -> None:
    rng = random.Random(42)
    scenarios = db.scalars(select(Scenario)).all()
    pw = hash_password("Demo@1234")
    now = utcnow()
    for i, (name, dept, skill) in enumerate(DEMO_USERS):
        email = name.lower().replace(" ", ".") + "@hookwise.local"
        u = User(name=name, email=email, password_hash=pw, role="learner", department=dept,
                 created_at=now - timedelta(days=20))
        db.add(u)
        db.flush()
        for s in scenarios:
            if rng.random() > 0.8:
                continue
            at = now - timedelta(days=rng.randint(0, 13), hours=rng.randint(0, 9), minutes=rng.randint(0, 59))
            db.add(Event(user_id=u.id, scenario_id=s.id, type="open", created_at=at))
            p_right = skill - 0.12 * (s.difficulty - 1)
            right = rng.random() < p_right
            clicked = opened = submitted = False
            if s.is_phishing and not right:
                clicked = rng.random() < 0.6 and s.landing_type != "none"
                submitted = clicked and rng.random() < 0.5
                opened = any(a.get("malicious") for a in s.attachments) and rng.random() < 0.5
            if clicked:
                db.add(Event(user_id=u.id, scenario_id=s.id, type="link_click", created_at=at, meta={}))
            if opened:
                db.add(Event(user_id=u.id, scenario_id=s.id, type="attachment_open", created_at=at, meta={}))
            if submitted:
                decision = "compromised"
                db.add(Event(user_id=u.id, scenario_id=s.id, type="data_submit", created_at=at, meta={}))
            else:
                decision = ("report" if s.is_phishing else "safe") if right else ("safe" if s.is_phishing else "report")
                db.add(Event(user_id=u.id, scenario_id=s.id, type="report" if decision == "report" else "mark_safe",
                             created_at=at, meta={}))
            correct, points, breakdown = evaluate(s, decision, clicked, opened, submitted)
            db.add(Attempt(user_id=u.id, scenario_id=s.id, decision=decision, correct=correct,
                           clicked_link=clicked, opened_attachment=opened, submitted_data=submitted,
                           time_ms=rng.randint(8000, 90000), points=points, breakdown=breakdown, created_at=at))
    db.commit()
