from collections import defaultdict

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Attempt, Scenario, User
from ..security import get_current_user
from ..services.scoring import level_for, user_stats

router = APIRouter(tags=["Progress"])


def active_count(db: Session) -> int:
    return db.scalar(select(func.count(Scenario.id)).where(Scenario.active.is_(True))) or 0


@router.get("/stats/me", summary="My progress, accuracy, risk score, badges")
def my_stats(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    attempts = db.scalars(select(Attempt).options(selectinload(Attempt.scenario))
                          .where(Attempt.user_id == user.id)).all()
    return user_stats(list(attempts), active_count(db))


@router.get("/leaderboard", summary="Top learners by points")
def leaderboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Attempt)).all()
    agg = defaultdict(lambda: {"points": 0, "attempts": 0, "correct": 0})
    for a in rows:
        g = agg[a.user_id]
        g["points"] += a.points
        g["attempts"] += 1
        g["correct"] += int(a.correct)
    users = {u.id: u for u in db.scalars(select(User))}
    board = []
    for uid, g in agg.items():
        u = users.get(uid)
        if not u:
            continue
        pts = max(g["points"], 0)
        board.append({"user_id": uid, "name": u.name, "department": u.department, "points": pts,
                      "attempts": g["attempts"], "accuracy": round(100 * g["correct"] / g["attempts"]),
                      "level": level_for(pts)["name"], "is_me": uid == user.id})
    board.sort(key=lambda r: (-r["points"], -r["accuracy"], r["name"]))
    for i, r in enumerate(board, 1):
        r["rank"] = i
    me = next((r for r in board if r["is_me"]), None)
    return {"top": board[:20], "me": me, "total_players": len(board)}
