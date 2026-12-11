#!/usr/bin/env bash
# Hookwise - dev start on macOS/Linux (needs Python 3.10+ and Node 18+)
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/backend"
[ -d .venv ] || { python3 -m venv .venv; .venv/bin/pip install -r requirements.txt; }
.venv/bin/uvicorn app.main:app --reload --port 8000 &
API=$!
cd "$ROOT/frontend"
[ -d node_modules ] || npm install
trap "kill $API" EXIT
npm run dev
