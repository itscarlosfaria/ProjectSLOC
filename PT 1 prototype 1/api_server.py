# api_server.py — Stage 4 prototype API
#
# On real hardware / production this Flask (or similar) server would run on a
# cloud host. The phone app would POST alerts over the cell network to a public
# HTTPS URL. Locally we listen on localhost:8000 to simulate that internet hop.

from __future__ import annotations

import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

from flask import Flask, jsonify, request

DB_PATH = Path(__file__).resolve().parent / "alerts.db"
HOST = "127.0.0.1"
PORT = 8000

app = Flask(__name__)


def get_db() -> sqlite3.Connection:
    """Open SQLite and make rows easy to turn into dicts."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create the alerts table if it does not exist yet."""
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                detection_type TEXT NOT NULL,
                confidence REAL,
                latitude REAL,
                longitude REAL,
                vehicle_id TEXT
            )
            """
        )
        conn.commit()


def row_to_dict(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "timestamp": row["timestamp"],
        "detection_type": row["detection_type"],
        "confidence": row["confidence"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "vehicle_id": row["vehicle_id"],
    }


@app.post("/alerts")
def create_alert():
    """
    Accept one detection packet from the phone and store it.
    Real world: phone POSTs here over the cell connection.
    """
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Expected a JSON object"}), 400

    required = [
        "timestamp",
        "detection_type",
        "confidence",
        "latitude",
        "longitude",
        "vehicle_id",
    ]
    missing = [key for key in required if key not in data]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO alerts (
                timestamp, detection_type, confidence,
                latitude, longitude, vehicle_id
            ) VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                data["timestamp"],
                data["detection_type"],
                float(data["confidence"]),
                float(data["latitude"]),
                float(data["longitude"]),
                str(data["vehicle_id"]),
            ),
        )
        conn.commit()
        alert_id = cur.lastrowid

    print("---------- Alert received (HTTP POST) ----------")
    print(f"  id:         {alert_id}")
    print(f"  timestamp:  {data['timestamp']}")
    print(f"  type:       {data['detection_type']}")
    print(f"  confidence: {data['confidence']}")
    print(f"  GPS:        {data['latitude']}, {data['longitude']}")
    print(f"  vehicle_id: {data['vehicle_id']}")
    print("------------------------------------------------")
    print()

    return jsonify({"ok": True, "id": alert_id}), 201


@app.get("/alerts")
def list_alerts():
    """Return every stored alert as JSON."""
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM alerts ORDER BY id DESC"
        ).fetchall()
    return jsonify([row_to_dict(row) for row in rows])


@app.get("/alerts/latest")
def list_latest_alerts():
    """Return only alerts whose timestamp is within the last 60 seconds."""
    cutoff = datetime.now(timezone.utc) - timedelta(seconds=60)
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM alerts ORDER BY id DESC"
        ).fetchall()

    latest = []
    for row in rows:
        raw = row["timestamp"]
        try:
            # Support both "...Z" and "+00:00" ISO formats from the simulator.
            ts = datetime.fromisoformat(str(raw).replace("Z", "+00:00"))
            if ts.tzinfo is None:
                ts = ts.replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        if ts >= cutoff:
            latest.append(row_to_dict(row))

    return jsonify(latest)


def main() -> None:
    init_db()
    print("=== API server (cloud stand-in) ===")
    print(f"Database: {DB_PATH}")
    print(f"Listening on http://{HOST}:{PORT}")
    print("  POST /alerts         — store one detection")
    print("  GET  /alerts         — list all alerts")
    print("  GET  /alerts/latest  — alerts from last 60 seconds")
    print("Press Ctrl+C to stop.")
    print()
    # debug=False keeps the process simple for the double-click launcher.
    app.run(host=HOST, port=PORT, debug=False)


if __name__ == "__main__":
    main()
