# phone_receiver.py
# Simulates the phone app receiving detection alerts from the device box.
#
# On a real phone this would open a Bluetooth serial / GATT characteristic
# and read incoming bytes, e.g.:
#     data = bluetooth_serial.readline()
# Here we listen on a localhost TCP port instead — same receive/log pattern.

from __future__ import annotations

import json
import socket
import sys
from pathlib import Path
from urllib import error, request

# Must match device_simulator.py
BLUETOOTH_PORT = 5050
HOST = "127.0.0.1"

# Log file next to this script (one JSON object per line).
LOG_FILE = Path(__file__).resolve().parent / "detections_log.jsonl"

# Stage 4 API — on a real phone this would be a public HTTPS cloud URL over cell.
API_ALERTS_URL = "http://127.0.0.1:8000/alerts"
# Stand-in vehicle / phone id until Stage 3 tags real device identity.
DEFAULT_VEHICLE_ID = "proto-vehicle-1"


def handle_client(conn: socket.socket, addr) -> None:
    """Read JSON lines from the connected 'device' until it disconnects."""
    print(f"Device connected from {addr} (simulated Bluetooth link up).")
    print(f"Appending detections to: {LOG_FILE}")
    print()

    # Text wrapper so we can read line-by-line like a serial port.
    with conn, conn.makefile("r", encoding="utf-8") as stream:
        for line in stream:
            line = line.strip()
            if not line:
                continue

            try:
                packet = json.loads(line)
            except json.JSONDecodeError as exc:
                print(f"[RX bad JSON] {exc}: {line!r}")
                continue

            # Pretty console view — as if a phone UI just got a Bluetooth notify.
            print("---------- Bluetooth packet received ----------")
            print(f"  Time:       {packet.get('timestamp')}")
            print(f"  Type:       {packet.get('detection_type')}")
            print(f"  Confidence: {packet.get('confidence')}")
            print(
                f"  GPS:        {packet.get('latitude')}, "
                f"{packet.get('longitude')}"
            )
            print("-----------------------------------------------")
            print()

            # Append raw JSON line to the local log (keep existing behavior).
            with LOG_FILE.open("a", encoding="utf-8") as log:
                log.write(json.dumps(packet) + "\n")

            # Internet transmission step: phone POSTs the alert to the API server.
            # On real hardware this hop would go over the cell network to the cloud.
            post_alert_to_api(packet)


def post_alert_to_api(packet: dict) -> None:
    """POST one detection packet to the Stage 4 API (simulated internet hop)."""
    payload = dict(packet)
    # Phone side can fill identity if the device packet did not include it.
    payload.setdefault("vehicle_id", DEFAULT_VEHICLE_ID)

    body = json.dumps(payload).encode("utf-8")
    req = request.Request(
        API_ALERTS_URL,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with request.urlopen(req, timeout=5) as resp:
            print(f"[Internet TX] POST {API_ALERTS_URL} -> HTTP {resp.status}")
    except error.URLError as exc:
        print(f"[Internet TX failed] Could not reach API at {API_ALERTS_URL}: {exc}")
        print("  Is api_server.py running? Try API Link.bat.")
    print()


def main() -> int:
    print("=== Phone receiver (Bluetooth serial RX) ===")
    print(f"Listening on {HOST}:{BLUETOOTH_PORT} ...")
    print("Waiting for the device simulator to connect.")
    print("Press Ctrl+C to stop.")
    print()

    # TCP server socket — stand-in for the phone advertising / accepting BT serial.
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    # Allow quick restart without "address already in use" after Ctrl+C.
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)

    try:
        server.bind((HOST, BLUETOOTH_PORT))
        server.listen(1)
    except OSError as exc:
        print(f"Could not listen on {HOST}:{BLUETOOTH_PORT}: {exc}")
        return 1

    try:
        while True:
            # Block until the device connects (like accepting a Bluetooth pairing).
            conn, addr = server.accept()
            handle_client(conn, addr)
            print("Device disconnected. Waiting for next connection...")
            print()
    except KeyboardInterrupt:
        print("\nPhone receiver stopped.")
    finally:
        server.close()

    return 0


if __name__ == "__main__":
    sys.exit(main())
