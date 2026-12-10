"""Project SLOC backend.

Serves the map page and keeps the unit board. Dispatch and movement
live here, and the latest board is saved in data/state.json.
"""

import json
import math
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STATE_PATH = ROOT / "data" / "state.json"
HOST = "127.0.0.1"
PORT = 8765
SPEED = 0.0013
LOCK = threading.Lock()
ZIP_CACHE = {}
ZIP_URL = (
    "https://tigerweb.geo.census.gov/arcgis/rest/services/"
    "TIGERweb/tigerWMS_Current/MapServer/2/query"
)
LIGHTS_ON = {"En route", "On scene", "Staging"}
# Units already out when the server starts keep a head start on the light timer.
LIGHTS_SEED_SEC = {
    "engine-7": 6.5 * 60,
    "medic-3": 3.2 * 60,
    "chief-1": 11 * 60,
    "rescue-2": 18 * 60,
}


def load_state():
    with STATE_PATH.open(encoding="utf-8") as handle:
        return json.load(handle)


def save_state(state):
    STATE_PATH.write_text(json.dumps(state, indent=2), encoding="utf-8")


STATE = load_state()


def ensure_lights():
    now = time.time()
    with LOCK:
        for unit_id, unit in STATE["units"].items():
            if unit.get("status") in LIGHTS_ON:
                if not isinstance(unit.get("lightsOnAt"), (int, float)):
                    unit["lightsOnAt"] = now - LIGHTS_SEED_SEC.get(unit_id, 0)
            else:
                unit["lightsOnAt"] = None


def remember(kind, unit_id, unit, label):
    history = STATE.setdefault("history", [])
    history.insert(0, {
        "at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "kind": kind,
        "unitId": unit_id,
        "unit": unit.get("name") or unit_id,
        "label": label or "",
    })
    del history[80:]


def fetch_zip(code):
    cached = ZIP_CACHE.get(code)
    if cached is not None:
        return cached
    query = urllib.parse.urlencode({
        "where": f"ZCTA5='{code}'",
        "outFields": "ZCTA5",
        "returnGeometry": "true",
        "outSR": "4326",
        "f": "geojson",
    })
    request = urllib.request.Request(
        f"{ZIP_URL}?{query}",
        headers={"User-Agent": "ProjectSLOC/1.0"},
    )
    with urllib.request.urlopen(request, timeout=15) as response:
        data = json.loads(response.read().decode("utf-8"))
    features = data.get("features") or []
    payload = {"code": code, "found": bool(features)}
    if features:
        payload["geojson"] = {"type": "FeatureCollection", "features": features}
    ZIP_CACHE[code] = payload
    if len(ZIP_CACHE) > 40:
        ZIP_CACHE.pop(next(iter(ZIP_CACHE)))
    return payload


def tick():
    arrived = False
    with LOCK:
        for unit_id, unit in STATE["units"].items():
            dest = unit.get("dest")
            if not dest or unit.get("status") != "En route":
                continue
            dlat = dest["lat"] - unit["lat"]
            dlng = dest["lng"] - unit["lng"]
            dist = math.hypot(dlat, dlng)
            step = SPEED * 0.1
            if dist <= step or dist < 0.00035:
                label = dest.get("label") or unit.get("place")
                unit["lat"] = dest["lat"]
                unit["lng"] = dest["lng"]
                unit["status"] = "On scene"
                unit["place"] = label
                unit["dest"] = None
                remember("arrived", unit_id, unit, label)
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
        path = self.path.split("?", 1)[0]
        if path == "/api/state":
            self.send_json(self.snapshot())
            return
        if path == "/api/zip":
            self.zip_lookup()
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
                unit["lightsOnAt"] = time.time()
                remember("dispatch", unit_id, unit, label)
                save_state(STATE)
                payload = {"id": unit_id, "unit": json.loads(json.dumps(unit))}

        if payload is None:
            self.send_json({"error": "Unknown unit."}, 404)
            return
        self.send_json(payload)
        print(f"dispatch {unit_id} -> {label}")

    def zip_lookup(self):
        params = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        code = (params.get("code") or [""])[0]
        if not re.fullmatch(r"\d{5}", code):
            self.send_json({"error": "Enter a 5-digit ZIP code."}, 400)
            return
        try:
            self.send_json(fetch_zip(code))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError):
            self.send_json({"error": "ZIP lookup failed."}, 502)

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
    ensure_lights()
    tick()
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Project SLOC backend at http://{HOST}:{PORT}")
    server.serve_forever()
