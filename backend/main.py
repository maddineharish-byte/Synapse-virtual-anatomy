# Copyright © 2026 Synapse Solutions. Created for Google Solution Challenge.
# All Rights Reserved. Simulated Gesture Engine for Demo Purposes.

"""
Synapse Virtual Anatomy — Mock Backend
───────────────────────────────────────
Stack : FastAPI · WebSockets
Run   : uvicorn main:app --host 0.0.0.0 --port 8000 --reload
Note  : This version uses simulated hand tracking for compatibility with Python 3.13.
"""

import asyncio
import json
import math
import os
import random
import time
from datetime import datetime
from typing import List, Optional

import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

# ─── App Setup ────────────────────────────────────────────────────────────────

app = FastAPI(title="Synapse Anatomy API (Mock)", version="1.0.0")

# Production CORS origins
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Simulated Gesture State ──────────────────────────────────────────────────

class MockGestureEngine:
    """Generates realistic simulated hand tracking data."""

    def __init__(self):
        self.start_time = time.time()
        self.gestures = ["open", "pinch", "point", "grab"]
        self.current_gesture_idx = 0
        self.last_gesture_change = time.time()

    def get_payload(self) -> dict:
        now = time.time()
        elapsed = now - self.start_time
        
        # Cycle gestures every 5 seconds
        if now - self.last_gesture_change > 5.0:
            self.current_gesture_idx = (self.current_gesture_idx + 1) % len(self.gestures)
            self.last_gesture_change = now

        gesture = self.gestures[self.current_gesture_idx]
        
        # Calculate smooth orbital motion
        # x: -0.8 to 0.8, y: -0.6 to 0.6
        mock_x = math.sin(elapsed * 0.5) * 0.6
        mock_y = math.cos(elapsed * 0.3) * 0.4
        mock_z = 0.5 + math.sin(elapsed * 0.2) * 0.2

        is_pinching = (gesture == "pinch")
        
        # Primary hand data
        hand_data = {
            "id": 0,
            "label": "Right",
            "score": round(0.92 + random.random() * 0.05, 4),
            "gesture": gesture,
            "pinch": is_pinching,
            "pinch_distance": 0.03 if is_pinching else 0.12,
            "x": round(mock_x, 4),
            "y": round(mock_y, 4),
            "z": round(mock_z, 4),
            "raw": {
                "thumb":  {"x": round(0.5 + mock_x/2, 4), "y": round(0.5 - mock_y/2, 4), "z": round(mock_z, 4)},
                "index":  {"x": round(0.52 + mock_x/2, 4), "y": round(0.48 - mock_y/2, 4), "z": round(mock_z - 0.05, 4)},
                "wrist":  {"x": 0.5, "y": 0.8},
            },
        }

        return {
            "detected": True,
            "timestamp": int(now * 1000),
            "hands": [hand_data],
            "primary": hand_data,
        }

engine = MockGestureEngine()

# ─── WebSocket Endpoint ───────────────────────────────────────────────────────

@app.websocket("/ws/hands")
async def websocket_hands(ws: WebSocket):
    await ws.accept()
    print(f"[WS] Client connected (Mock Engine active)")
    try:
        while True:
            payload = engine.get_payload()
            await ws.send_text(json.dumps(payload))
            await asyncio.sleep(0.1)  # 10 FPS (100ms interval) for demo
    except WebSocketDisconnect:
        print("[WS] Client disconnected")
    except Exception as e:
        print(f"[WS] Error: {e}")

# ─── REST Endpoints ───────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {
        "name":    "Synapse Virtual Anatomy Mock Backend",
        "version": "1.0.0-mock",
        "status":  "running",
        "mode":    "simulation",
        "python_version": "3.13-compatible",
        "ws":      "ws://localhost:8000/ws/hands",
    }

@app.get("/health")
@app.get("/api/health")
def health():
    return {"status": "ok", "ts": time.time(), "engine": "mock"}

@app.get("/api/hand")
def get_hand_snapshot():
    return engine.get_payload()

# ─── Dev Server Entry ──────────────────────────────────────────────────────────

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
