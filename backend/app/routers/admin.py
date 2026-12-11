"""Admin API: scenario CRUD, organisation analytics, user management, CSV export."""
import csv
import io
from collections import defaultdict
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Attempt, Event, Scenario, User, utcnow
from ..schemas import RoleIn, ScenarioAdminOut, ScenarioIn
from ..security import require_admin
from ..services.scoring import risk_score

router = APIRouter(prefix="/admin", tags=["Admin"])


def _pct(n, d):
    return round(100 * n / d) if d else 0


# ---------------- Scenarios ----------------
@router.get("/scenarios", response_model=list[ScenarioAdminOut], summary="All scenarios incl. answers")
def list_scenarios(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.scalars(select(Scenario).order_by(Scenario.id.desc())).all()


@router.get("/scenarios/{sid}", response_model=ScenarioAdminOut)
def get_scenario(sid: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    s = db.get(Scenario, sid)
    if not s:
        raise HTTPException(404, "Scenario not found")
    return s


@router.post("/scenarios", response_model=ScenarioAdminOut, status_code=201, summary="Create a scenario")
def create_scenario(data: ScenarioIn, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    s = Scenario(**data.model_dump())
    db.add(s)
    db.commit()
    db.refresh(s)
    return s


@router.put("/scenarios/{sid}", response_model=ScenarioAdminOut, summary="Update a scenario")
def update_scenario(sid: int, data: ScenarioIn, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    s = db.get(Scenario, sid)
    if not s:
        raise HTTPException(404, "Scenario not found")
    for k, v in data.model_dump().items():
        setattr(s, k, v)
    db.commit()
    db.refresh(s)
    return s


@router.delete("/scenarios/{sid}", status_code=204, summary="Delete a scenario and its results")
def delete_scenario(sid: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    s = db.get(Scenario, sid)
    if not s:
        raise HTTPException(404, "Scenario not found")
    db.query(Attempt).filter(Attempt.scenario_id == sid).delete()
    db.query(Event).filter(Event.scenario_id == sid).delete()
    db.delete(s)
    db.commit()


# ---------------- Analytics ----------------
@router.get("/overview", summary="Organisation-wide simulation analytics")
def overview(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    users = db.scalars(select(User)).all()
    scenarios = db.scalars(select(Scenario)).all()
    attempts = db.scalars(select(Attempt).options(selectinload(Attempt.scenario))).all()

    phish = [a for a in attempts if a.scenario.is_phishing]
    legit = [a for a in attempts if not a.scenario.is_phishing]
    learners = [u for u in users if u.role == "learner"]

    kpis = {
        "users": len(users),
        "learners": len(learners),
        "active_learners": len({a.user_id for a in attempts}),
        "scenarios": len(scenarios),
        "active_scenarios": sum(1 for s in scenarios if s.active),
        "attempts": len(attempts),
        "accuracy": _pct(sum(a.correct for a in attempts), len(attempts)),
        "report_rate": _pct(sum(a.decision == "report" for a in phish), len(phish)),
        "click_rate": _pct(sum(a.clicked_link for a in phish), len(phish)),
        "submit_rate": _pct(sum(a.submitted_data for a in phish), len(phish)),
        "attachment_rate": _pct(sum(a.opened_attachment for a in phish), len(phish)),
        "false_positive_rate": _pct(sum(not a.correct for a in legit), len(legit)),
        "avg_time_s": round(sum(a.time_ms for a in attempts) / len(attempts) / 1000, 1) if attempts else 0,
    }

    by_s = defaultdict(list)
    for a in attempts:
        by_s[a.scenario_id].append(a)
    per_scenario = []
    for s in sorted(scenarios, key=lambda x: x.id):
        rows = by_s.get(s.id, [])
        per_scenario.append({
            "id": s.id, "title": s.title, "category": s.category, "difficulty": s.difficulty,
            "is_phishing": s.is_phishing, "active": s.active, "attempts": len(rows),
            "accuracy": _pct(sum(a.correct for a in rows), len(rows)),
            "report_rate": _pct(sum(a.decision == "report" for a in rows), len(rows)),
            "click_rate": _pct(sum(a.clicked_link for a in rows), len(rows)),
            "submit_rate": _pct(sum(a.submitted_data for a in rows), len(rows)),
        })

    by_c = defaultdict(lambda: [0, 0])
    for a in attempts:
        by_c[a.scenario.category][0] += 1
        by_c[a.scenario.category][1] += int(a.correct)
    per_category = sorted(({"category": c, "attempts": n, "accuracy": _pct(k, n)} for c, (n, k) in by_c.items()),
                          key=lambda r: r["accuracy"])

    by_u = defaultdict(list)
    for a in attempts:
        by_u[a.user_id].append(a)
    user_map = {u.id: u for u in users}
    risky = []
    for uid, rows in by_u.items():
        u = user_map.get(uid)
        if u:
            risky.append({"user_id": uid, "name": u.name, "department": u.department, "attempts": len(rows),
                          "risk_score": risk_score(rows), "accuracy": _pct(sum(a.correct for a in rows), len(rows)),
                          "submitted": sum(a.submitted_data for a in rows)})
    risky.sort(key=lambda r: -(r["risk_score"] or 0))

    by_d = defaultdict(lambda: defaultdict(lambda: [0, 0]))
    for a in attempts:
        u = user_map.get(a.user_id)
        if u:
            by_d[u.department][a.scenario.is_phishing][0] += 1
            by_d[u.department][a.scenario.is_phishing][1] += int(a.correct)
    per_department = sorted(({"department": d, "attempts": sum(v[0] for v in m.values()),
                              "accuracy": _pct(sum(v[1] for v in m.values()), sum(v[0] for v in m.values()))}
                             for d, m in by_d.items()), key=lambda r: r["accuracy"])

    today = utcnow().date()
    days = [today - timedelta(days=i) for i in range(13, -1, -1)]
    daily = {d: [0, 0] for d in days}
    for a in attempts:
        d = a.created_at.date()
        if d in daily:
            daily[d][0] += 1
            daily[d][1] += int(a.correct)
    activity = [{"date": d.isoformat(), "attempts": v[0], "correct": v[1]} for d, v in daily.items()]

    recent = db.scalars(select(Event).options(selectinload(Event.user), selectinload(Event.scenario))
                        .where(Event.type != "open").order_by(Event.created_at.desc(), Event.id.desc()).limit(10)).all()
    feed = [{"id": e.id, "type": e.type, "user": e.user.name if e.user else "?",
             "scenario": e.scenario.title if e.scenario else "?", "at": e.created_at.isoformat()} for e in recent]

    return {"kpis": kpis, "per_scenario": per_scenario, "per_category": per_category,
            "per_department": per_department, "risky_users": risky[:6], "activity": activity, "feed": feed}


@router.get("/export/attempts.csv", summary="Download every attempt as CSV")
def export_csv(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    attempts = db.scalars(select(Attempt).options(selectinload(Attempt.user), selectinload(Attempt.scenario))
                          .order_by(Attempt.id)).all()
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["attempt_id", "timestamp_utc", "user", "email", "department", "scenario", "category",
                "difficulty", "is_phishing", "decision", "correct", "clicked_link", "opened_attachment",
                "submitted_data", "time_seconds", "points"])
    for a in attempts:
        w.writerow([a.id, a.created_at.isoformat(), a.user.name, a.user.email, a.user.department,
                    a.scenario.title, a.scenario.category, a.scenario.difficulty, a.scenario.is_phishing,
                    a.decision, a.correct, a.clicked_link, a.opened_attachment, a.submitted_data,
                    round(a.time_ms / 1000, 1), a.points])
    buf.seek(0)
    return StreamingResponse(iter([buf.getvalue()]), media_type="text/csv",
                             headers={"Content-Disposition": "attachment; filename=hookwise_attempts.csv"})


# ---------------- Users ----------------
@router.get("/users", summary="All users with training stats")
def list_users(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    users = db.scalars(select(User).options(selectinload(User.attempts).selectinload(Attempt.scenario))
                       .order_by(User.id)).all()
    out = []
    for u in users:
        rows = u.attempts
        out.append({"id": u.id, "name": u.name, "email": u.email, "role": u.role, "department": u.department,
                    "created_at": u.created_at.isoformat(), "attempts": len(rows),
                    "points": max(sum(a.points for a in rows), 0),
                    "accuracy": _pct(sum(a.correct for a in rows), len(rows)),
                    "risk_score": risk_score(list(rows))})
    return out


@router.patch("/users/{uid}/role", summary="Change a user's role")
def set_role(uid: int, body: RoleIn, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    u = db.get(User, uid)
    if not u:
        raise HTTPException(404, "User not found")
    if u.id == admin.id and body.role != "admin":
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You can't remove your own admin role")
    u.role = body.role
    db.commit()
    return {"ok": True, "role": u.role}


@router.post("/users/{uid}/reset", summary="Reset a user's training progress")
def reset_user(uid: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    if not db.get(User, uid):
        raise HTTPException(404, "User not found")
    db.query(Attempt).filter(Attempt.user_id == uid).delete()
    db.query(Event).filter(Event.user_id == uid).delete()
    db.commit()
    return {"ok": True}


@router.delete("/users/{uid}", status_code=204, summary="Delete a user")
def delete_user(uid: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    u = db.get(User, uid)
    if not u:
        raise HTTPException(404, "User not found")
    if u.id == admin.id:
        raise HTTPException(400, "You can't delete yourself")
    db.delete(u)
    db.commit()
