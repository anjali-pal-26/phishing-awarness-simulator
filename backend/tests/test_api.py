import os
import tempfile

_db = os.path.join(tempfile.mkdtemp(), "test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_db}"
os.environ["SEED_DEMO_DATA"] = "false"
os.environ["FRONTEND_DIST"] = "/nonexistent"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.services.analyzers import analyze_sender, analyze_url  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def _login(client, email, pw):
    r = client.post("/api/auth/login", json={"email": email, "password": pw})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_health(client):
    assert client.get("/api/health").json()["status"] == "ok"


def test_register_and_auth_required(client):
    assert client.get("/api/inbox").status_code == 401
    r = client.post("/api/auth/register", json={"name": "Test User", "email": "t@example.com",
                                                "password": "Passw0rd!", "department": "QA"})
    assert r.status_code == 201
    dup = client.post("/api/auth/register", json={"name": "Test User", "email": "t@example.com",
                                                  "password": "Passw0rd!"})
    assert dup.status_code == 409
    weak = client.post("/api/auth/register", json={"name": "X Y", "email": "w@example.com", "password": "short"})
    assert weak.status_code == 422


def test_inbox_hides_answers_until_decided(client):
    h = _login(client, "t@example.com", "Passw0rd!")
    items = client.get("/api/inbox", headers=h).json()
    assert len(items) == 14 and all(i["status"] == "new" for i in items)
    sid = items[0]["id"]
    detail = client.get(f"/api/inbox/{sid}", headers=h).json()
    assert "is_phishing" not in detail and "red_flags" not in detail


def test_full_phishing_flow_with_landing_page(client):
    h = _login(client, "t@example.com", "Passw0rd!")
    items = client.get("/api/inbox", headers=h).json()
    mailbox = next(i for i in items if "deactivated" in i["subject"])
    sid = mailbox["id"]
    client.post(f"/api/inbox/{sid}/events", headers=h, json={"type": "open"})
    r = client.post(f"/api/inbox/{sid}/events", headers=h, json={"type": "link_click", "meta": {"url": "http://x"}})
    assert r.json()["action"] == "landing"
    sim = client.get(f"/api/sim/{sid}", headers=h).json()
    assert sim["landing_type"] == "credential" and sim["url"] == "http://x"
    res = client.post(f"/api/sim/{sid}/submit", headers=h, json={"fields_filled": ["email", "password"]}).json()
    assert res["attempt"]["submitted_data"] is True and res["attempt"]["correct"] is False
    assert res["attempt"]["points"] == -110  # -80 submit, -30 click
    again = client.post(f"/api/inbox/{sid}/attempt", headers=h, json={"decision": "report"})
    assert again.status_code == 409


def test_correct_report_and_stats(client):
    h = _login(client, "t@example.com", "Passw0rd!")
    items = client.get("/api/inbox", headers=h).json()
    bec = next(i for i in items if i["subject"].startswith("Quick favour"))
    r = client.post(f"/api/inbox/{bec['id']}/attempt", headers=h, json={"decision": "report", "time_ms": 12000}).json()
    assert r["is_phishing"] and r["attempt"]["correct"] and r["attempt"]["points"] == 200
    legit = next(i for i in items if "VPN" in i["subject"])
    r2 = client.post(f"/api/inbox/{legit['id']}/attempt", headers=h, json={"decision": "report"}).json()
    assert r2["attempt"]["correct"] is False and r2["attempt"]["points"] == -20
    stats = client.get("/api/stats/me", headers=h).json()
    assert stats["attempts"] == 3 and stats["phish_caught"] == 1 and stats["false_positives"] == 1
    assert any(b["id"] == "bec_buster" and b["earned"] for b in stats["badges"])
    lb = client.get("/api/leaderboard", headers=h).json()
    assert lb["me"]["attempts"] == 3


def test_admin_permissions_and_crud(client):
    learner = _login(client, "t@example.com", "Passw0rd!")
    assert client.get("/api/admin/overview", headers=learner).status_code == 403
    admin = _login(client, "admin@hookwise.local", "Admin@123")
    ov = client.get("/api/admin/overview", headers=admin).json()
    assert ov["kpis"]["attempts"] == 3
    new = {"title": "Test", "category": "Test", "difficulty": 2, "is_phishing": True, "sender_name": "A",
           "sender_email": "a@b.co", "subject": "Hi", "body_html": "<p>x</p>",
           "red_flags": [{"id": "f", "title": "F"}]}
    created = client.post("/api/admin/scenarios", headers=admin, json=new)
    assert created.status_code == 201
    sid = created.json()["id"]
    upd = client.put(f"/api/admin/scenarios/{sid}", headers=admin, json={**new, "title": "Updated"})
    assert upd.json()["title"] == "Updated"
    assert client.delete(f"/api/admin/scenarios/{sid}", headers=admin).status_code == 204
    csv = client.get("/api/admin/export/attempts.csv", headers=admin)
    assert csv.status_code == 200 and "attempt_id" in csv.text


def test_url_analyzer():
    bad = analyze_url("https://docuvault.com.secure-share.io/auth/login")
    assert bad["parts"]["domain"] == "secure-share.io" and bad["verdict"]["level"] != "good"
    assert analyze_url("http://192.168.10.5/login")["verdict"]["level"] == "critical"
    assert any("Look-alike" in f["title"] for f in analyze_url("https://paypa1.com")["findings"])
    assert analyze_url("https://wiki.brightwave.tech/eng")["verdict"]["level"] == "good"


def test_sender_analyzer():
    r = analyze_sender("Brightwave Security", "security@brlghtwave.tech", None, "brightwave.tech")
    assert r["verdict"]["level"] != "good"
    r2 = analyze_sender("Vendor", "a@vendor.com", "x@other.co", "brightwave.tech")
    assert any("Reply-To" in f["title"] for f in r2["findings"])
