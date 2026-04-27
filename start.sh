#!/usr/bin/env bash
# Copyright © 2026 Synapse Solutions. All Rights Reserved.
# ─────────────────────────────────────────────────────────
# start.sh — Launch Synapse Virtual Anatomy (dev mode)
# Usage:  chmod +x start.sh && ./start.sh
# ─────────────────────────────────────────────────────────

set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"

echo ""
echo "  ███████╗██╗   ██╗███╗   ██╗ █████╗ ██████╗ ███████╗███████╗"
echo "  ██╔════╝╚██╗ ██╔╝████╗  ██║██╔══██╗██╔══██╗██╔════╝██╔════╝"
echo "  ███████╗ ╚████╔╝ ██╔██╗ ██║███████║██████╔╝███████╗█████╗  "
echo "  ╚════██║  ╚██╔╝  ██║╚██╗██║██╔══██║██╔═══╝ ╚════██║██╔══╝  "
echo "  ███████║   ██║   ██║ ╚████║██║  ██║██║     ███████║███████╗"
echo "  ╚══════╝   ╚═╝   ╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝     ╚══════╝╚══════╝"
echo ""
echo "  Virtual Anatomy · Google Solution Challenge 2026"
echo "  © 2026 Synapse Solutions · All Rights Reserved"
echo ""
echo "──────────────────────────────────────────────────────────────"

# ── Python Backend ─────────────────────────────────────────────────

echo "[1/3] Setting up Python virtual environment..."

cd "$BACKEND"

if [ ! -d "venv" ]; then
  python3 -m venv venv
fi

source venv/bin/activate

echo "[2/3] Installing Python dependencies..."
pip install -q -r requirements.txt

echo "[3/3] Starting FastAPI backend on port 8000..."
uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

deactivate
cd "$ROOT"

# ── Next.js Frontend ───────────────────────────────────────────────

echo ""
echo "[4/4] Installing Node dependencies (first run may take ~60s)..."

cd "$FRONTEND"

if [ ! -d "node_modules" ]; then
  npm install --legacy-peer-deps --silent
fi

echo ""
echo "──────────────────────────────────────────────────────────────"
echo "  Backend  → http://localhost:8000"
echo "  Frontend → http://localhost:3000"
echo "  WebSocket→ ws://localhost:8000/ws/hands"
echo "──────────────────────────────────────────────────────────────"
echo ""
echo "  Point your webcam, open http://localhost:3000, press Simulate."
echo "  Ctrl+C to stop both servers."
echo ""

# Trap Ctrl+C to kill both processes
trap "echo ''; echo 'Shutting down...'; kill $BACKEND_PID 2>/dev/null; exit 0" INT

npm run dev &
FRONTEND_PID=$!

wait $FRONTEND_PID
kill $BACKEND_PID 2>/dev/null
