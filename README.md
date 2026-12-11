<div align="center">

# 🎣 Hookwise: Phishing Awareness Simulator

**A full-stack security-awareness training platform. Learn to spot phishing emails by working through a realistic inbox, safely.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![Tests](https://github.com/anjali-pal-26/phishing-awarness-simulator/actions/workflows/ci.yml/badge.svg)

![Hookwise landing page](docs/screenshots/01-landing.png)

</div>

---

## 📑 Table of contents

1. [About the project](#-about-the-project)
2. [Features](#-features)
3. [Screenshots](#-screenshots)
4. [Tech stack](#-tech-stack)
5. [Architecture](#-architecture)
6. [How it works](#-how-it-works)
7. [Getting started (Windows, step by step)](#-getting-started-windows-step-by-step)
8. [Demo accounts](#-demo-accounts)
9. [How to use the simulator](#-how-to-use-the-simulator)
10. [REST API reference](#-rest-api-reference)
11. [Scoring model](#-scoring-model)
12. [Database design](#-database-design)
13. [Project structure](#-project-structure)
14. [Testing](#-testing)
15. [Docker deployment](#-docker-deployment)
16. [Configuration](#-configuration)
17. [Security considerations](#-security-considerations)
18. [Troubleshooting](#-troubleshooting)
19. [Future enhancements](#-future-enhancements)

---

## 📖 About the project

Most cyber-attacks still start with a single email. **Hookwise** trains people to recognise phishing by letting them practise in a safe, realistic environment:

- Learners get a **simulated inbox** that mixes phishing attempts with genuine emails.
- For each email they inspect the sender, hover links and check attachments, then **report it** or **mark it safe**.
- Every decision is followed by a **debrief** that highlights each clue inside the email.
- Clicking a bad link leads to a **harmless fake landing page** that shows exactly what would have happened.
- **Admins** see organisation-wide analytics, write their own scenarios and manage users.

> ⚠️ **Ethical by design.** Every company, person and domain in the simulation is fictional. The fake pages **never send or store anything a learner types**. Only the *names* of the fields they filled in (for example, "email, password") are recorded.

---

## ✨ Features

### 👩‍🎓 For learners
| Feature | Description |
|---|---|
| **Simulated inbox** | 14 built-in emails (9 phishing, 5 legitimate) across 12 attack types: credential harvesting, delivery scam, CEO fraud / BEC, invoice fraud, malware attachment, reward scam, vishing / MFA fatigue, and more |
| **Three difficulty levels** | Easy, medium and hard emails, with higher points for harder ones |
| **Link inspection** | Hovering any link shows its real destination in a status bar, just like a real email client |
| **Behaviour tracking** | Link clicks, attachment opens and data submissions are recorded and affect the score |
| **Safe fake landing pages** | Login, payment and download pages inside a fake browser frame that shows the malicious URL in the address bar |
| **Debriefs** | Numbered red flags (and green flags for genuine emails) highlighted on the sender, Reply-To, subject, body and attachments |
| **Gamification** | Points, levels (Novice → Aware → Vigilant → Guardian), 8 badges, a personal risk score (0–100) and a leaderboard |
| **Dashboard** | Points over time, accuracy by attack type, risky behaviour summary and recent decisions |
| **Learn hub** | 8 red flags, an interactive "anatomy of a URL", an incident-response checklist and a 5-question quiz |
| **Link & sender checker** | Paste any URL or sender address to see its structure and risk indicators |

### 🛡️ For admins
| Feature | Description |
|---|---|
| **Analytics dashboard** | Report rate, click rate, data-submission rate, accuracy, false-positive rate and average decision time |
| **Charts** | Daily activity, accuracy by attack type and by department |
| **Risk insights** | Highest-risk learners and a live activity feed |
| **Scenario performance** | Accuracy, report, click and submission rates for every email |
| **Scenario editor** | Create, edit or delete emails with a live HTML preview, clue editor, attachments and landing-page settings |
| **User management** | Change roles, reset progress, delete users |
| **CSV export** | Download every attempt for reporting |

### ⚙️ Technical
- REST API with **23 endpoints** and interactive **Swagger** documentation
- **JWT** authentication with **role-based access** (learner / admin)
- **bcrypt** password hashing
- Responsive design that works on mobile
- **8 automated tests**, run on every push by GitHub Actions
- **Docker** multi-stage build that serves everything from one port

---

## 📸 Screenshots

### Login and dashboard
| Login with demo accounts | Learner dashboard |
|---|---|
| ![Login](docs/screenshots/02-login.png) | ![Dashboard](docs/screenshots/03-dashboard.png) |

### The simulated inbox
| Reading an email | Hovering a link reveals its real address |
|---|---|
| ![Inbox](docs/screenshots/04-inbox.png) | ![Link hover](docs/screenshots/05-link-hover.png) |

**Debrief after a decision:** each red flag is numbered and highlighted inside the email.

![Debrief](docs/screenshots/06-debrief.png)

### The "getting phished" experience
| Fake login page (note the address bar) | "You just got phished" debrief |
|---|---|
| ![Fake login page](docs/screenshots/07-fake-login-page.png) | ![Phished debrief](docs/screenshots/08-phished-debrief.png) |

### Learning tools
| Learn hub | Link & sender checker |
|---|---|
| ![Learn](docs/screenshots/09-learn.png) | ![Link checker](docs/screenshots/10-link-checker.png) |

**Leaderboard**

![Leaderboard](docs/screenshots/11-leaderboard.png)

### Admin console
| Analytics | Scenarios |
|---|---|
| ![Admin analytics](docs/screenshots/12-admin-analytics.png) | ![Admin scenarios](docs/screenshots/13-admin-scenarios.png) |

| Scenario editor with live preview | User management |
|---|---|
| ![Scenario editor](docs/screenshots/14-scenario-editor.png) | ![Admin users](docs/screenshots/15-admin-users.png) |

### Mobile view
<img src="docs/screenshots/16-mobile.png" alt="Mobile view" width="300"/>

---

## 🧱 Tech stack

| Layer | Technology | Why it was chosen |
|---|---|---|
| **Frontend framework** | [React 18](https://react.dev) | Component-based UI, large ecosystem |
| **Build tool / dev server** | [Vite 5](https://vitejs.dev) | Very fast development server, proxies API calls in development |
| **Routing** | React Router 6 | Client-side pages (inbox, dashboard, admin, …) |
| **Icons** | lucide-react | Clean, consistent icon set |
| **HTML sanitising** | DOMPurify | Safely renders the email HTML |
| **Styling** | Hand-written CSS design system | Custom look with no framework dependency |
| **Charts** | Custom SVG components | Lightweight, no chart library needed |
| **Backend framework** | [FastAPI](https://fastapi.tiangolo.com) (Python) | Fast, async-ready, automatic Swagger docs |
| **ORM** | SQLAlchemy 2.0 | Database-agnostic models |
| **Validation** | Pydantic v2 | Request/response validation and API schemas |
| **Database** | SQLite | Zero setup; can be swapped for PostgreSQL |
| **Authentication** | JWT (PyJWT) + bcrypt | Stateless login tokens and secure password hashing |
| **Server** | Uvicorn | ASGI server for FastAPI |
| **Testing** | pytest + FastAPI TestClient | API and analyser tests |
| **CI** | GitHub Actions | Runs the tests and the frontend build on every push |
| **Deployment** | Docker + docker-compose | One-command deployment |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    A["🖥️ Browser<br/>React app"] -->|"/api requests<br/>+ JWT token"| B["⚡ Vite dev server<br/>:5173"]
    B -->|proxy| C["🐍 FastAPI backend<br/>:8000"]
    C --> D[("🗄️ SQLite<br/>hookwise.db")]
    C --> E["📊 Scoring engine<br/>services/scoring.py"]
    C --> F["🔍 URL & sender analysers<br/>services/analyzers.py"]
```

In **production / Docker** mode, FastAPI serves the built React app itself, so everything runs on port 8000.

### Backend modules
| Router | Prefix | Responsibility |
|---|---|---|
| `auth.py` | `/api/auth` | Register, login, current user, reset own progress |
| `inbox.py` | `/api/inbox`, `/api/sim` | Inbox list, opening emails, behaviour events, verdicts, fake landing pages |
| `stats.py` | `/api/stats`, `/api/leaderboard` | Personal progress, badges, leaderboard |
| `tools.py` | `/api/tools` | URL and sender analysers |
| `admin.py` | `/api/admin` | Analytics, scenario CRUD, user management, CSV export |

---

## 🔄 How it works

```mermaid
flowchart TD
    L[Log in] --> O[Open an email]
    O --> I{Inspect sender,<br/>links, attachments}
    I -->|Report / Mark safe| V[Verdict sent to API]
    V --> S[Score + debrief<br/>clues highlighted]
    I -->|Click a link| C[Link click recorded<br/>-30 if phishing]
    C --> P[Fake landing page]
    P -->|Leave the page| O
    P -->|Submit form| X[Phished: -80 points<br/>debrief shown]
```

1. **Login:** the server checks the password and returns a JWT token (valid for 12 hours). The browser sends it with every request.
2. **Inbox:** `GET /api/inbox` lists the emails. Whether an email is phishing is **never** sent to the browser before the learner decides, so it can't be found by inspecting the page.
3. **Inspecting:** opens, link clicks and attachment opens are sent to `POST /api/inbox/{id}/events`. The server decides what happens next: a fake page, a "safe link" notice or a malware warning.
4. **Decision:** `POST /api/inbox/{id}/attempt` saves the verdict. The scoring engine calculates points, and only then does the API return the answer, explanation and clues.
5. **Fake page:** the form has no `name` attributes. On submit, the browser sends only the field names and wipes the inputs immediately.
6. **Dashboard:** `GET /api/stats/me` turns all attempts into points, accuracy, level, risk score, badges and history.

---

## 🚀 Getting started (Windows, step by step)

### Prerequisites
| Tool | Version | Install command (PowerShell) |
|---|---|---|
| Python | 3.10 or newer | `winget install Python.Python.3.12` |
| Node.js (includes npm) | 18 or newer | `winget install OpenJS.NodeJS.LTS` |
| Git | any | `winget install Git.Git` |
| VS Code | any | `winget install Microsoft.VisualStudioCode` |

> After installing, **close and reopen all terminals and VS Code** so the new commands are found. Check with `python --version`, `node --version` and `npm --version`.

### Step 1: Clone the repository
```powershell
git clone https://github.com/anjali-pal-26/phishing-awarness-simulator.git
cd phishing-awarness-simulator
code .
```

### Step 2: Start the backend (Terminal 1)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Wait for **`Application startup complete`**. The first run creates `hookwise.db` with all the emails and demo accounts.

![Backend running](docs/screenshots/terminal-backend.png)

> If PowerShell says *"running scripts is disabled"*, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then activate again.

### Step 3: Start the frontend (Terminal 2)
Open a second terminal (the **+** button in VS Code's terminal panel):
```powershell
cd frontend
npm install
npm run dev
```

![Frontend running](docs/screenshots/terminal-frontend.png)

### Step 4: Open the app
| URL | What it is |
|---|---|
| **http://localhost:5173** | The web app |
| **http://localhost:8000/docs** | Interactive API docs (Swagger) |
| http://localhost:8000/redoc | Alternative API docs |

> **Shortcut:** after the first setup, double-click **`start-windows.bat`** to start both servers and open the browser.
> **macOS / Linux:** run `./start.sh`.

---

## 🔑 Demo accounts

| Role | Email | Password | Notes |
|---|---|---|---|
| Learner | `learner@hookwise.local` | `Learner@123` | Fresh inbox, ready to play |
| Admin | `admin@hookwise.local` | `Admin@123` | Access to the admin console |
| Demo learners | e.g. `aarav.shah@hookwise.local` | `Demo@1234` | 8 users with past activity, so the analytics and leaderboard aren't empty |

You can also click **Create an account** to register your own learner account.

---

## 🎮 How to use the simulator

1. Log in and open **Simulated inbox**.
2. Click an email and inspect it:
   - **Sender address:** the company's real domain is `brightwave.tech`.
   - **Reply-To:** a different domain is a warning sign.
   - **Links:** hover them and read the dark **LINK ▸** bar at the bottom.
   - **Tone:** urgency, threats, secrecy, requests for passwords, payment or gift cards.
   - **Attachments:** `.html` files or double extensions like `.wav.html`.
3. Click **Report phishing** or **Looks legitimate**.
4. Read the debrief and click any clue to jump to it in the email.
5. Try clicking a phishing link to see the fake-page experience. The safe choice is **Leave this page**.
6. Check your **Dashboard**, **Leaderboard** and **Badges**.
7. Use **Learn** and **Link & sender checker** to practise.
8. Click **Reset** in the inbox to start again.

**As admin:** open **Admin console** to see analytics, create scenarios (wrap each clue in the HTML with `data-flag="id"` and add a matching clue row), manage users and export CSV.

---

## 🔌 REST API reference

All endpoints are under `/api`. 🔒 = needs `Authorization: Bearer <token>`, 🛡️ = admin only.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create a learner account and get back a JWT |
| POST | `/auth/login` | Log in and get back a JWT plus the user |
| GET 🔒 | `/auth/me` | Current user |
| POST 🔒 | `/auth/me/reset` | Reset my progress |
| GET 🔒 | `/inbox` | Inbox list with status and results |
| GET 🔒 | `/inbox/{id}` | Open an email (answer hidden until decided) |
| POST 🔒 | `/inbox/{id}/events` | Record `open`, `link_click` or `attachment_open`; returns what happens next |
| POST 🔒 | `/inbox/{id}/attempt` | Submit a `report` / `safe` verdict; returns score, breakdown and clues |
| GET 🔒 | `/sim/{id}` | Fake landing-page configuration |
| POST 🔒 | `/sim/{id}/submit` | Fake form submitted (field **names** only) |
| GET 🔒 | `/stats/me` | Points, accuracy, risk score, level, history, badges |
| GET 🔒 | `/leaderboard` | Top 20 plus my rank |
| POST 🔒 | `/tools/analyze-url` | URL anatomy and risk findings |
| POST 🔒 | `/tools/analyze-sender` | Sender spoofing checks |
| GET 🛡️ | `/admin/overview` | All analytics |
| GET / POST 🛡️ | `/admin/scenarios` | List / create scenarios |
| GET / PUT / DELETE 🛡️ | `/admin/scenarios/{id}` | Read / update / delete a scenario |
| GET 🛡️ | `/admin/users` | Users with stats |
| PATCH 🛡️ | `/admin/users/{id}/role` | Change a role |
| POST 🛡️ | `/admin/users/{id}/reset` | Reset a user's progress |
| DELETE 🛡️ | `/admin/users/{id}` | Delete a user |
| GET 🛡️ | `/admin/export/attempts.csv` | Export all attempts |
| GET | `/health` | Health check |

**Example: log in and analyse a URL with curl**
```bash
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"learner@hookwise.local","password":"Learner@123"}' | python -c "import sys,json;print(json.load(sys.stdin)['access_token'])")

curl -s -X POST http://localhost:8000/api/tools/analyze-url \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"url":"https://paypa1.com/signin"}'
```

---

## 🧮 Scoring model

| Action | Points |
|---|---|
| Correct verdict | **+100 × difficulty** (easy ×1, medium ×1.5, hard ×2) |
| Phishing email marked as safe | −50 |
| Legitimate email reported (false positive) | −20 |
| Clicked a link in a phishing email | −30 |
| Opened a malicious attachment | −40 |
| Entered data on a fake page | −80 (the email counts as failed) |

**Levels:** Novice (0) → Aware (300) → Vigilant (800) → Guardian (1500)

**Risk score (0–100):** the average weight of risky behaviour per email answered. Entering data counts the most and over-reporting the least.

**Badges:** First Catch · Eagle Eye · Link Skeptic · Calm Judge · BEC Buster · Hard Mode · Sharpshooter · Completionist

---

## 🗄️ Database design

```mermaid
erDiagram
    USERS ||--o{ ATTEMPTS : makes
    USERS ||--o{ EVENTS : generates
    SCENARIOS ||--o{ ATTEMPTS : "is answered in"
    SCENARIOS ||--o{ EVENTS : "is acted on in"
    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role
        string department
    }
    SCENARIOS {
        int id PK
        string title
        string category
        int difficulty
        bool is_phishing
        string sender_email
        string subject
        text body_html
        json red_flags
        json attachments
        string landing_type
    }
    ATTEMPTS {
        int id PK
        int user_id FK
        int scenario_id FK
        string decision
        bool correct
        bool clicked_link
        bool submitted_data
        int points
    }
    EVENTS {
        int id PK
        int user_id FK
        int scenario_id FK
        string type
        json meta
        datetime created_at
    }
```

---

## 🗂️ Project structure

```
phishing-awarness-simulator/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, security headers, serves built frontend
│   │   ├── config.py            # Settings from environment variables / .env
│   │   ├── database.py          # SQLAlchemy engine & session
│   │   ├── models.py            # User, Scenario, Attempt, Event tables
│   │   ├── schemas.py           # Pydantic request/response models
│   │   ├── security.py          # bcrypt hashing, JWT, auth dependencies
│   │   ├── seed.py              # Creates admin, demo users and demo activity
│   │   ├── seed_data.py         # The 14 email scenarios
│   │   ├── routers/             # auth, inbox, stats, tools, admin
│   │   └── services/
│   │       ├── scoring.py       # Points, levels, risk score, badges
│   │       └── analyzers.py     # URL & sender heuristics
│   ├── tests/test_api.py        # 8 pytest tests
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api.js               # Fetch wrapper with JWT
│   │   ├── auth.jsx             # Auth context (login/register/logout)
│   │   ├── styles.css           # Design system
│   │   ├── components/          # Layout, EmailView, Charts, UI kit
│   │   └── pages/               # Landing, Auth, Dashboard, Inbox, SimLanding,
│   │                            # Learn, Tools, Leaderboard, Admin, ScenarioEditor
│   ├── index.html
│   ├── package.json
│   └── vite.config.js           # Dev proxy /api → :8000
├── docs/screenshots/            # Images used in this README
├── .github/workflows/ci.yml     # GitHub Actions: tests + build
├── Dockerfile                   # Multi-stage build (Node → Python)
├── docker-compose.yml
├── start-windows.bat            # One-click start on Windows
└── start.sh                     # One-command start on macOS/Linux
```

---

## 🧪 Testing

```powershell
cd backend
.venv\Scripts\activate
pytest -q
```
Expected output: **`8 passed`**.

The tests cover:
- registration, duplicate accounts and weak passwords
- answers being hidden until a verdict is given
- the full phishing flow: link click → fake page → submission → scoring
- correct reports, false positives, stats and badges
- admin permissions, scenario create / update / delete and CSV export
- the URL and sender analysers (IP hosts, brand-in-subdomain, typosquatting, Reply-To mismatch)

GitHub Actions runs the tests and the frontend build automatically on every push (see the badge at the top).

---

## 🐳 Docker deployment

```bash
docker compose up --build
```
Open **http://localhost:8000**. The app, the API and the docs all run on one port, and the database is kept in a Docker volume.

To build the frontend manually and serve everything from FastAPI without Docker:
```powershell
cd frontend; npm run build
cd ..\backend; uvicorn app.main:app --port 8000
```

---

## ⚙️ Configuration

Copy `backend/.env.example` to `backend/.env` and adjust:

| Variable | Default | Description |
|---|---|---|
| `SECRET_KEY` | dev value | **Change in production.** Used to sign JWTs |
| `ACCESS_TOKEN_MINUTES` | `720` | Token lifetime |
| `DATABASE_URL` | `sqlite:///backend/hookwise.db` | Any SQLAlchemy URL (e.g. PostgreSQL) |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed frontend origins |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@hookwise.local` / `Admin@123` | Created on the first run |
| `SEED_DEMO_DATA` | `true` | Create the 8 demo learners with activity |

---

## 🔐 Security considerations

- Passwords are hashed with **bcrypt**; tokens are signed **JWTs** that expire.
- **Role-based access:** every admin endpoint checks the admin role on the server.
- Answers are only sent to the browser **after** a verdict is saved.
- Email HTML is sanitised with **DOMPurify**, and links never navigate outside the app.
- The fake landing pages **never transmit typed values**.
- Pydantic validates every request body. Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) are set on every response.
- Before running this publicly, also set a strong `SECRET_KEY`, rate-limit `/auth/login`, use HTTPS, and consider httpOnly cookies and PostgreSQL.

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---|---|
| `npm` / `node` is not recognized | Install Node.js, then **fully restart VS Code** (File → Exit). Or refresh PATH in the terminal: `$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")` |
| Ran `pip install npm` by mistake | That's an unrelated Python package. Undo it with `pip uninstall npm optional-django -y`. npm comes with Node.js |
| `'vite' is not recognized` | Run `npm install` inside `frontend` first |
| `{"detail":"Not Found"}` at `localhost:8000` | Normal in development. Use `localhost:5173` for the app and `localhost:8000/docs` for the API |
| "Failed to fetch" when logging in | The backend isn't running. Start it in Terminal 1 |
| *running scripts is disabled* | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `uvicorn` is not recognized | Activate the virtual environment first: `.venv\Scripts\activate` |
| Want a fresh database | Stop the backend, delete `backend/hookwise.db`, start it again |

---

## 🚧 Future enhancements

- Timed training campaigns assigned to groups
- Completion certificates (PDF)
- SMS (smishing) and QR-code (quishing) scenarios
- Multi-language content
- Alembic database migrations and PostgreSQL by default
- Single sign-on (SSO) for organisations

---

<div align="center">

Built by **[Anjali](https://github.com/anjali-pal-26)** · MCA student

⭐ If you found this project useful, consider giving it a star!

</div>
