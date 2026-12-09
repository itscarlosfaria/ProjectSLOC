# device_simulator.py
# Simulates the emergency-detection "device box" sending alerts to a phone.
#
# On real hardware this would open a Bluetooth Serial Port Profile (SPP)
# connection and write bytes with something like:
#     bluetooth_serial.write(packet.encode("utf-8"))
# Here we use a localhost TCP socket instead — same send/receive pattern,
# no kernel drivers or admin rights required.

from __future__ import annotations

import json
import random
import socket
import sys
import time
from datetime import datetime, timezone

# Fixed local port — think of this like the Bluetooth serial channel number.
BLUETOOTH_PORT = 5050
HOST = "127.0.0.1"  # localhost = "this computer" (stand-in for a paired phone)
SEND_EVERY_SECONDS = 2


def make_detection_packet() -> dict:
    """Build one fake detection alert as a Python dictionary (JSON-ready)."""
    detection_type = random.choice(["siren", "light"])
    return {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "detection_type": detection_type,
        "confidence": round(random.uniform(0.55, 0.99), 2),
        # Fake GPS near a city center — real phone side would fill this in Stage 3.
        "latitude": round(37.7749 + random.uniform(-0.01, 0.01), 6),
        "longitude": round(-122.4194 + random.uniform(-0.01, 0.01), 6),
    }


def main() -> int:
    print("=== Device simulator (Bluetooth serial TX) ===")
    print(f"Connecting to phone receiver at {HOST}:{BLUETOOTH_PORT} ...")
    print("(Start phone_receiver.py first if this fails to connect.)")
    print()

    # Create a TCP client socket — stand-in for a Bluetooth serial port.
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        # On real hardware: open the paired COM/RFCOMM port here instead.
        sock.connect((HOST, BLUETOOTH_PORT))
    except ConnectionRefusedError:
        print(f"Could not connect to {HOST}:{BLUETOOTH_PORT}.")
        print("Double-click Bluetooth Link.bat, or run phone_receiver.py first.")
        return 1

    print("Connected. Sending detection packets every", SEND_EVERY_SECONDS, "seconds.")
    print("Press Ctrl+C to stop.")
    print()

    try:
        while True:
            packet = make_detection_packet()
            # One JSON object per line (JSON Lines) — easy for the phone to parse.
            line = json.dumps(packet) + "\n"

            # Real Bluetooth serial write would look almost the same:
            #   bluetooth_serial.write(line.encode("utf-8"))
            sock.sendall(line.encode("utf-8"))

            print(
                f"[TX] {packet['timestamp']}  "
                f"type={packet['detection_type']:<5}  "
                f"conf={packet['confidence']:.2f}  "
                f"gps=({packet['latitude']}, {packet['longitude']})"
            )
            time.sleep(SEND_EVERY_SECONDS)
    except KeyboardInterrupt:
        print("\nDevice simulator stopped.")
    finally:
        sock.close()

    return 0


if __name__ == "__main__":
    sys.exit(main())
