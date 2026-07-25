#!/usr/bin/env bash
# Convenience launcher: seeds DB (if empty) and starts both servers.

set -e
ROOT=$(cd "$(dirname "$0")" && pwd)

echo "→ Installing backend deps"
cd "$ROOT/backend"
python3 -m pip install --quiet -r requirements.txt

echo "→ Seeding database"
python3 seed.py

echo "→ Installing frontend deps"
cd "$ROOT/frontend"
if [ ! -d node_modules ]; then
  npm install --silent
fi

echo "→ Starting backend on http://localhost:8000"
(cd "$ROOT/backend" && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &)

echo "→ Starting frontend on http://localhost:5173"
cd "$ROOT/frontend"
npm run dev
