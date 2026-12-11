"""Scoring rules, learner statistics, risk score, levels and badges."""
from collections import defaultdict

from ..models import Attempt, Scenario

DIFFICULTY_MULTIPLIER = {1: 1.0, 2: 1.5, 3: 2.0}

PENALTY = {
    "missed_phish": -50,
    "false_positive": -20,
    "clicked_link": -30,
    "opened_attachment": -40,
    "submitted_data": -80,
}

LEVELS = [(0, "Novice"), (300, "Aware"), (800, "Vigilant"), (1500, "Guardian")]


def evaluate(scenario: Scenario, decision: str, clicked: bool, opened: bool, submitted: bool):
    """Return (correct, points, breakdown) for a learner's behaviour on a scenario."""
    mult = DIFFICULTY_MULTIPLIER.get(scenario.difficulty, 1.0)
    breakdown: list[dict] = []

    if submitted:
        correct = False
        breakdown.append({"label": "Entered information on a phishing page", "points": PENALTY["submitted_data"]})
    else:
        correct = (decision == "report") == scenario.is_phishing
        if correct:
            label = ("Correctly reported a phishing email" if scenario.is_phishing
                     else "Correctly trusted a legitimate email")
            breakdown.append({"label": f"{label} (x{mult:g} difficulty)", "points": round(100 * mult)})
        elif scenario.is_phishing:
            breakdown.append({"label": "Marked a phishing email as safe", "points": PENALTY["missed_phish"]})
        else:
            breakdown.append({"label": "Reported a legitimate email (false positive)", "points": PENALTY["false_positive"]})

    if scenario.is_phishing and clicked:
        breakdown.append({"label": "Clicked a link in a phishing email", "points": PENALTY["clicked_link"]})
    if opened:
        breakdown.append({"label": "Opened a malicious attachment", "points": PENALTY["opened_attachment"]})

    points = sum(b["points"] for b in breakdown)
    return correct, points, breakdown


def level_for(points: int) -> dict:
    current, nxt = LEVELS[0], None
    for i, (threshold, name) in enumerate(LEVELS):
        if points >= threshold:
            current = (threshold, name)
            nxt = LEVELS[i + 1] if i + 1 < len(LEVELS) else None
    return {
        "name": current[1],
        "floor": current[0],
        "next_name": nxt[1] if nxt else None,
        "next_at": nxt[0] if nxt else None,
    }


def risk_score(attempts: list[Attempt]) -> int | None:
    """0 (very safe) .. 100 (very risky). None if no data yet."""
    if not attempts:
        return None
    total = 0
    for a in attempts:
        s = a.scenario
        if s.is_phishing and not a.correct and not a.submitted_data:
            total += 35   # missed phish
        if s.is_phishing and a.clicked_link:
            total += 25
        if a.opened_attachment:
            total += 35
        if a.submitted_data:
            total += 60
        if not s.is_phishing and not a.correct:
            total += 5    # over-reporting is low risk
    return min(100, round(total / len(attempts)))


BADGES = [
    ("first_catch", "First Catch", "Reported your first phishing email", "fish"),
    ("eagle_eye", "Eagle Eye", "Correctly reported 5 phishing emails", "eye"),
    ("link_skeptic", "Link Skeptic", "Answered 5+ emails without clicking a phishing link", "link"),
    ("calm_judge", "Calm Judge", "Correctly trusted 3 legitimate emails", "scale"),
    ("bec_buster", "BEC Buster", "Caught a CEO fraud / business email compromise attempt", "briefcase"),
    ("hard_mode", "Hard Mode", "Correctly judged 3 hard-difficulty emails", "flame"),
    ("sharpshooter", "Sharpshooter", "90%+ accuracy across 10+ emails", "target"),
    ("completionist", "Completionist", "Answered every email in the inbox", "trophy"),
]


def compute_badges(attempts: list[Attempt], total_active: int) -> list[dict]:
    phish_caught = sum(1 for a in attempts if a.scenario.is_phishing and a.correct)
    legit_ok = sum(1 for a in attempts if not a.scenario.is_phishing and a.correct)
    phish_clicks = sum(1 for a in attempts if a.scenario.is_phishing and (a.clicked_link or a.submitted_data))
    hard_ok = sum(1 for a in attempts if a.correct and a.scenario.difficulty == 3)
    bec = any(a.correct and a.scenario.is_phishing and "BEC" in a.scenario.category for a in attempts)
    correct = sum(1 for a in attempts if a.correct)
    acc = correct / len(attempts) if attempts else 0
    answered_active = sum(1 for a in attempts if a.scenario.active)

    earned = {
        "first_catch": phish_caught >= 1,
        "eagle_eye": phish_caught >= 5,
        "link_skeptic": len(attempts) >= 5 and phish_clicks == 0,
        "calm_judge": legit_ok >= 3,
        "bec_buster": bec,
        "hard_mode": hard_ok >= 3,
        "sharpshooter": len(attempts) >= 10 and acc >= 0.9,
        "completionist": total_active > 0 and answered_active >= total_active,
    }
    return [{"id": bid, "name": n, "description": d, "icon": ic, "earned": earned[bid]}
            for bid, n, d, ic in BADGES]


def user_stats(attempts: list[Attempt], total_active: int) -> dict:
    attempts = sorted(attempts, key=lambda a: a.created_at)
    points = sum(a.points for a in attempts)
    correct = sum(1 for a in attempts if a.correct)
    phish = [a for a in attempts if a.scenario.is_phishing]
    legit = [a for a in attempts if not a.scenario.is_phishing]

    by_cat = defaultdict(lambda: {"attempts": 0, "correct": 0})
    for a in attempts:
        c = by_cat[a.scenario.category]
        c["attempts"] += 1
        c["correct"] += int(a.correct)

    running, history = 0, []
    for i, a in enumerate(attempts, 1):
        running += a.points
        history.append({"n": i, "points": running, "title": a.scenario.title, "delta": a.points})

    total_points = max(points, 0)
    return {
        "total_points": total_points,
        "attempts": len(attempts),
        "correct": correct,
        "accuracy": round(100 * correct / len(attempts)) if attempts else 0,
        "phish_caught": sum(1 for a in phish if a.correct),
        "phish_missed": sum(1 for a in phish if not a.correct),
        "false_positives": sum(1 for a in legit if not a.correct),
        "legit_trusted": sum(1 for a in legit if a.correct),
        "links_clicked": sum(1 for a in phish if a.clicked_link),
        "attachments_opened": sum(1 for a in attempts if a.opened_attachment),
        "data_submitted": sum(1 for a in attempts if a.submitted_data),
        "avg_time_s": round(sum(a.time_ms for a in attempts) / len(attempts) / 1000, 1) if attempts else 0,
        "risk_score": risk_score(attempts),
        "level": level_for(total_points),
        "completion": {"done": sum(1 for a in attempts if a.scenario.active), "total": total_active},
        "by_category": [{"category": k, **v, "accuracy": round(100 * v["correct"] / v["attempts"])}
                        for k, v in sorted(by_cat.items())],
        "history": history,
        "badges": compute_badges(attempts, total_active),
        "recent": [{"scenario_id": a.scenario_id, "subject": a.scenario.subject, "correct": a.correct,
                    "points": a.points, "decision": a.decision, "is_phishing": a.scenario.is_phishing,
                    "at": a.created_at.isoformat()} for a in reversed(attempts[-6:])],
    }
