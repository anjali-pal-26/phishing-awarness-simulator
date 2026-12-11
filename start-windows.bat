@echo off
REM Hookwise - one-click dev start on Windows (needs Python 3.10+ and Node 18+)
cd /d %~dp0backend
if not exist .venv (
  python -m venv .venv
  call .venv\Scripts\activate
  pip install -r requirements.txt
) else (
  call .venv\Scripts\activate
)
start "Hookwise API" cmd /k "cd /d %~dp0backend && .venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"
cd /d %~dp0frontend
if not exist node_modules npm install
start "Hookwise Web" cmd /k "npm run dev"
timeout /t 4 >nul
start http://localhost:5173
