"""Project SLOC backend.

Serves the map page and keeps the unit board. Dispatch and movement
live here, and the latest board is saved in data/state.json.
"""

import json
import math
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STATE_PATH = ROOT / "data" / "state.json"
HOST = "127.0.0.1"
PORT = 8765
SPEED = 0.0013
LOCK = threading.Lock()


def load_state():
    with STATE_PATH.open(encoding="utf-8") as handle:
        return json.load(handle)


def save_state(state):
    STATE_PATH.write_text(json.dumps(state, indent=2), encoding="utf-8")


STATE = load_state()


def tick():
    arrived = False
    with LOCK:
        for unit in STATE["units"].values():
            dest = unit.get("dest")
            if not dest or unit.get("status") != "En route":
                continue
            dlat = dest["lat"] - unit["lat"]
            dlng = dest["lng"] - unit["lng"]
            dist = math.hypot(dlat, dlng)
            step = SPEED * 0.1
            if dist <= step or dist < 0.00035:
                unit["lat"] = dest["lat"]
                unit["lng"] = dest["lng"]
                unit["status"] = "On scene"
                unit["place"] = dest.get("label") or unit.get("place")
                unit["dest"] = None
                arrived = True
            else:
                unit["lat"] += (dlat / dist) * step
                unit["lng"] += (dlng / dist) * step
        if arrived:
            save_state(STATE)
    threading.Timer(0.1, tick).start()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.path.split("?", 1)[0] == "/api/state":
            self.send_json(self.snapshot())
            return
        super().do_GET()

    def do_POST(self):
        if self.path.split("?", 1)[0] == "/api/dispatch":
            self.dispatch()
            return
        self.send_error(404)

    def dispatch(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            body = json.loads(self.rfile.read(length) or b"{}")
            unit_id = body["unitId"]
            lat = float(body["lat"])
            lng = float(body["lng"])
            label = str(body.get("label") or "Dropped pin")
        except (KeyError, TypeError, ValueError, json.JSONDecodeError):
            self.send_json({"error": "Send unitId, lat, and lng."}, 400)
            return

        with LOCK:
            unit = STATE["units"].get(unit_id)
            if unit is None:
                payload = None
            else:
                unit["status"] = "En route"
                unit["place"] = label
                unit["dest"] = {"lat": lat, "lng": lng, "label": label}
                save_state(STATE)
                payload = {"id": unit_id, "unit": json.loads(json.dumps(unit))}

        if payload is None:
            self.send_json({"error": "Unknown unit."}, 404)
            return
        self.send_json(payload)
        print(f"dispatch {unit_id} -> {label}")

    def snapshot(self):
        with LOCK:
            return json.loads(json.dumps(STATE))

    def send_json(self, payload, status=200):
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, fmt, *args):
        if self.path.startswith("/api/state"):
            return
        super().log_message(fmt, *args)


if __name__ == "__main__":
    tick()
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Project SLOC backend at http://{HOST}:{PORT}")
    server.serve_forever()
