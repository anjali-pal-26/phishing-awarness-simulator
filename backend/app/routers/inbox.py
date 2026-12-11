"""Learner-facing simulation API: inbox, email detail, behaviour events, verdicts, landing pages."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Attempt, Event, Scenario, User
from ..schemas import AttemptIn, EventIn, InboxItem, SimSubmitIn
from ..security import get_current_user
from ..services.scoring import evaluate

router = APIRouter(tags=["Simulation"])


def _get_active(db: Session, scenario_id: int) -> Scenario:
    s = db.get(Scenario, scenario_id)
    if not s or not s.active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Scenario not found")
    return s


def _attempt(db, user_id, scenario_id) -> Attempt | None:
    return db.scalar(select(Attempt).where(Attempt.user_id == user_id, Attempt.scenario_id == scenario_id))


def _reveal(s: Scenario, a: Attempt) -> dict:
    return {
        "is_phishing": s.is_phishing,
        "category": s.category,
        "explanation": s.explanation,
        "red_flags": s.red_flags,
        "attempt": {"decision": a.decision, "correct": a.correct, "points": a.points,
                    "breakdown": a.breakdown, "clicked_link": a.clicked_link,
                    "opened_attachment": a.opened_attachment, "submitted_data": a.submitted_data,
                    "time_ms": a.time_ms},
    }


def _behaviour(db, user_id, s: Scenario):
    events = db.scalars(select(Event).where(Event.user_id == user_id, Event.scenario_id == s.id)).all()
    malicious = {a["name"] for a in (s.attachments or []) if a.get("malicious")}
    clicked = any(e.type == "link_click" for e in events)
    opened = any(e.type == "attachment_open" and (e.meta or {}).get("name") in malicious for e in events)
    return clicked, opened


def _finalize(db, user: User, s: Scenario, decision: str, time_ms: int, submitted=False) -> Attempt:
    clicked, opened = _behaviour(db, user.id, s)
    correct, points, breakdown = evaluate(s, decision, clicked, opened, submitted)
    a = Attempt(user_id=user.id, scenario_id=s.id, decision=decision, correct=correct,
                clicked_link=clicked or submitted, opened_attachment=opened, submitted_data=submitted,
                time_ms=time_ms, points=points, breakdown=breakdown)
    db.add(a)
    if decision in ("report", "safe"):
        db.add(Event(user_id=user.id, scenario_id=s.id,
                     type="report" if decision == "report" else "mark_safe", meta={"correct": correct}))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "You have already answered this email")
    db.refresh(a)
    return a


@router.get("/inbox", response_model=list[InboxItem], summary="List simulated emails for the current learner")
def inbox(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scenarios = db.scalars(select(Scenario).where(Scenario.active.is_(True)).order_by(Scenario.id.desc())).all()
    attempts = {a.scenario_id: a for a in db.scalars(select(Attempt).where(Attempt.user_id == user.id))}
    opened = set(db.scalars(select(Event.scenario_id).where(Event.user_id == user.id, Event.type == "open")))
    items = []
    for s in scenarios:
        a = attempts.get(s.id)
        items.append(InboxItem(
            id=s.id, sender_name=s.sender_name, sender_email=s.sender_email, subject=s.subject,
            preview=s.preview, received_at=s.received_at, difficulty=s.difficulty,
            has_attachments=bool(s.attachments),
            status="answered" if a else ("opened" if s.id in opened else "new"),
            result={"correct": a.correct, "points": a.points, "decision": a.decision,
                    "is_phishing": s.is_phishing} if a else None,
        ))
    return items


@router.get("/inbox/{scenario_id}", summary="Open an email (answers are hidden until you decide)")
def open_email(scenario_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    s = _get_active(db, scenario_id)
    a = _attempt(db, user.id, s.id)
    data = {
        "id": s.id, "sender_name": s.sender_name, "sender_email": s.sender_email,
        "reply_to": s.reply_to, "subject": s.subject, "received_at": s.received_at,
        "difficulty": s.difficulty, "body_html": s.body_html,
        "attachments": [{"name": x["name"], "size": x.get("size", "")} for x in (s.attachments or [])],
        "answered": a is not None,
    }
    if a:
        data.update(_reveal(s, a))
    return data


@router.post("/inbox/{scenario_id}/events", summary="Record learner behaviour (open, link click, attachment open)")
def record_event(scenario_id: int, ev: EventIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    s = _get_active(db, scenario_id)
    answered = _attempt(db, user.id, s.id) is not None
    meta = {k: str(v)[:300] for k, v in list(ev.meta.items())[:5]}

    if ev.type == "open":
        exists = db.scalar(select(Event.id).where(Event.user_id == user.id, Event.scenario_id == s.id, Event.type == "open"))
        if not exists:
            db.add(Event(user_id=user.id, scenario_id=s.id, type="open", meta={}))
            db.commit()
        return {"ok": True}

    if not answered:  # behaviour after answering doesn't change the score
        db.add(Event(user_id=user.id, scenario_id=s.id, type=ev.type, meta=meta))
        db.commit()

    if ev.type == "link_click":
        if s.is_phishing and s.landing_type != "none":
            return {"action": "landing", "redirect": f"/sim/{s.id}", "answered": answered}
        if s.is_phishing:
            return {"action": "warn", "answered": answered,
                    "message": "In a real attack this link would have taken you to an attacker-controlled site."}
        return {"action": "safe", "answered": answered,
                "message": "This link points to a legitimate site. The simulator keeps you inside the training environment."}

    # attachment_open
    malicious = {x["name"] for x in (s.attachments or []) if x.get("malicious")}
    if meta.get("name") in malicious:
        return {"action": "malware", "answered": answered,
                "message": "This attachment was malicious. Opening it could have installed malware or opened a fake login page."}
    return {"action": "preview_unavailable", "answered": answered,
            "message": "Attachment previews aren't available in the simulator."}


@router.post("/inbox/{scenario_id}/attempt", summary="Submit your verdict: report as phishing or mark as safe")
def submit_attempt(scenario_id: int, body: AttemptIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    s = _get_active(db, scenario_id)
    if _attempt(db, user.id, s.id):
        raise HTTPException(status.HTTP_409_CONFLICT, "You have already answered this email")
    a = _finalize(db, user, s, body.decision, body.time_ms)
    return _reveal(s, a)


@router.get("/sim/{scenario_id}", summary="Configuration for the simulated phishing landing page")
def sim_page(scenario_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    s = _get_active(db, scenario_id)
    if not s.is_phishing or s.landing_type == "none":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No landing page for this scenario")
    a = _attempt(db, user.id, s.id)
    last_click = db.scalar(select(Event).where(Event.user_id == user.id, Event.scenario_id == s.id,
                                               Event.type == "link_click").order_by(Event.id.desc()))
    return {"id": s.id, "landing_type": s.landing_type, "brand": s.landing_brand or s.sender_name,
            "color": s.landing_color, "url": (last_click.meta or {}).get("url", "") if last_click else "",
            "answered": a is not None}


@router.post("/sim/{scenario_id}/submit", summary="Learner submitted the fake form (only field names are recorded)")
def sim_submit(scenario_id: int, body: SimSubmitIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    s = _get_active(db, scenario_id)
    if not s.is_phishing or s.landing_type == "none":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No landing page for this scenario")
    a = _attempt(db, user.id, s.id)
    if a:
        return {"already_answered": True, **_reveal(s, a)}
    db.add(Event(user_id=user.id, scenario_id=s.id, type="data_submit", meta={"fields": ",".join(body.fields_filled)}))
    db.commit()
    a = _finalize(db, user, s, "compromised", 0, submitted=True)
    return {"already_answered": False, "fields_filled": body.fields_filled, **_reveal(s, a)}
