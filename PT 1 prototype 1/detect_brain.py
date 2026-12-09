# Emergency vehicle detection brain — Stage 1 prototype
# Requirements (install into the local .venv):
#   pip install librosa opencv-python
#
# Activate the venv first, then run examples:
#   .\.venv\Scripts\Activate.ps1
#   python detect_brain.py --audio sample_siren.wav
#   python detect_brain.py --video lights.mp4
#   python detect_brain.py --webcam 0

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import librosa
import numpy as np


# ---------------------------------------------------------------------------
# 1) Audio siren detection (librosa)
# ---------------------------------------------------------------------------
# Placeholder path used when --audio is not passed. Replace with a real clip
# when you start testing against recorded sirens.
DEFAULT_AUDIO_PATH = "sample_siren.wav"


def detect_siren_audio(audio_path: str) -> dict:
    """
    Load a WAV (or other librosa-supported) file and score how "siren-like" it is.

    Current approach: a simple energy / frequency heuristic.
    Later: replace the heuristic block below with a trained classifier
    (e.g. load a joblib/sklearn or PyTorch model and predict on MFCC features).
    """
    path = Path(audio_path)
    if not path.exists():
        return {
            "ok": False,
            "path": str(path),
            "is_siren": False,
            "confidence": 0.0,
            "message": f"Audio file not found: {path}",
        }

    # Load mono audio. sr=None keeps the file's native sample rate.
    y, sr = librosa.load(path, sr=None, mono=True)

    # --- Feature extraction (useful for a future trained model) ---
    # MFCCs are a standard input for audio classifiers.
    mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
    mfcc_mean = float(np.mean(mfccs))

    # Spectral centroid tracks where the "brightness" of the sound sits.
    centroid = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
    centroid_mean = float(np.mean(centroid))

    # Focus energy in the typical siren band (~500–2000 Hz).
    S = np.abs(librosa.stft(y))
    freqs = librosa.fft_frequencies(sr=sr)
    band_mask = (freqs >= 500) & (freqs <= 2000)
    band_energy = float(np.mean(S[band_mask, :])) if np.any(band_mask) else 0.0
    total_energy = float(np.mean(S)) + 1e-9
    band_ratio = band_energy / total_energy

    # Look for periodic modulation: sirens often wobble in pitch/energy.
    # We use the variance of short-time RMS as a cheap stand-in for that wobble.
    rms = librosa.feature.rms(y=y)[0]
    rms_norm = rms / (np.max(rms) + 1e-9)
    modulation = float(np.std(rms_norm))

    # --- Heuristic scoring (replace this block with a trained model later) ---
    # TODO: swap for something like:
    #   model = joblib.load("siren_model.joblib")
    #   features = np.concatenate([mfccs.mean(axis=1), ...])
    #   confidence = float(model.predict_proba([features])[0][1])
    score = 0.0
    if 500 <= centroid_mean <= 2000:
        score += 0.35
    if band_ratio > 0.25:
        score += 0.35
    if modulation > 0.08:
        score += 0.30
    confidence = float(min(1.0, max(0.0, score)))
    is_siren = confidence >= 0.55

    return {
        "ok": True,
        "path": str(path),
        "is_siren": is_siren,
        "confidence": confidence,
        "details": {
            "sample_rate": int(sr),
            "duration_sec": round(len(y) / sr, 2),
            "mfcc_mean": round(mfcc_mean, 3),
            "spectral_centroid_hz": round(centroid_mean, 1),
            "band_energy_ratio": round(band_ratio, 3),
            "modulation": round(modulation, 3),
        },
        "message": "Siren-like pattern detected" if is_siren else "No strong siren pattern",
    }


# ---------------------------------------------------------------------------
# 2) OpenCV light detection stub (flashing red/blue emergency lights)
# ---------------------------------------------------------------------------
def detect_flashing_lights(source) -> dict:
    """
    Working stub: open a video file or webcam, convert frames to HSV,
    threshold red/blue emergency colors, and watch brightness flicker.

    source: path to a video file (str) OR webcam index (int), e.g. 0
    """
    # Import here so audio-only runs still work even if OpenCV has issues.
    import cv2

    # Webcam indices are ints; file paths are strings.
    cap = cv2.VideoCapture(source)
    if not cap.isOpened():
        return {
            "ok": False,
            "source": source,
            "flashing": False,
            "message": f"Could not open video source: {source}",
        }

    # HSV ranges for red (wraps around hue 0) and blue emergency lights.
    red_lo_1 = np.array([0, 80, 80])
    red_hi_1 = np.array([10, 255, 255])
    red_lo_2 = np.array([160, 80, 80])
    red_hi_2 = np.array([179, 255, 255])
    blue_lo = np.array([100, 80, 80])
    blue_hi = np.array([130, 255, 255])

    brightness_history: list[float] = []
    flash_events = 0
    frames_checked = 0
    max_frames = 120  # Keep the stub fast (~a few seconds of video)

    prev_bright = None
    while frames_checked < max_frames:
        ret, frame = cap.read()
        if not ret:
            break

        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
        red_mask = cv2.inRange(hsv, red_lo_1, red_hi_1) | cv2.inRange(hsv, red_lo_2, red_hi_2)
        blue_mask = cv2.inRange(hsv, blue_lo, blue_hi)
        emergency_mask = red_mask | blue_mask

        # Mean brightness of the emergency-colored pixels (0 if none).
        bright = float(cv2.mean(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), mask=emergency_mask)[0])
        brightness_history.append(bright)

        # A flash = a sharp jump in brightness between consecutive frames.
        if prev_bright is not None and abs(bright - prev_bright) > 25:
            flash_events += 1
        prev_bright = bright
        frames_checked += 1

    cap.release()

    # Crude rule: several brightness swings ⇒ treat as flashing pattern.
    flashing = flash_events >= 3
    return {
        "ok": True,
        "source": source,
        "flashing": flashing,
        "frames_checked": frames_checked,
        "flash_events": flash_events,
        "mean_emergency_brightness": round(float(np.mean(brightness_history)) if brightness_history else 0.0, 1),
        "message": "Flashing emergency-light pattern detected" if flashing else "No clear flashing pattern",
    }


# ---------------------------------------------------------------------------
# 3) Main — wire audio + lights together from the command line
# ---------------------------------------------------------------------------
def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Emergency vehicle detection brain (audio + flashing lights)"
    )
    parser.add_argument(
        "--audio",
        nargs="?",
        const=DEFAULT_AUDIO_PATH,
        default=None,
        help=f"WAV/audio file path (default placeholder: {DEFAULT_AUDIO_PATH})",
    )
    parser.add_argument(
        "--video",
        default=None,
        help="Video file path for light detection",
    )
    parser.add_argument(
        "--webcam",
        type=int,
        default=None,
        help="Webcam index for light detection (e.g. 0)",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)

    ran_anything = False

    # --- Audio path ---
    if args.audio is not None:
        ran_anything = True
        print("\n=== Audio siren detection ===")
        result = detect_siren_audio(args.audio)
        print(f"File:        {result['path']}")
        print(f"Status:      {result['message']}")
        if result.get("ok"):
            print(f"Is siren:    {result['is_siren']}")
            print(f"Confidence:  {result['confidence']:.2f}")
            details = result.get("details") or {}
            for key, value in details.items():
                print(f"  - {key}: {value}")
        else:
            print("(Skipped detailed metrics — file missing or unreadable.)")

    # --- Video / webcam path ---
    light_source = None
    if args.video is not None:
        light_source = args.video
    elif args.webcam is not None:
        light_source = args.webcam

    if light_source is not None:
        ran_anything = True
        print("\n=== Flashing light detection ===")
        result = detect_flashing_lights(light_source)
        print(f"Source:      {result['source']}")
        print(f"Status:      {result['message']}")
        if result.get("ok"):
            print(f"Flashing:    {result['flashing']}")
            print(f"Frames:      {result['frames_checked']}")
            print(f"Flash jumps: {result['flash_events']}")
            print(f"Mean bright: {result['mean_emergency_brightness']}")

    if not ran_anything:
        print("Nothing to run. Pass --audio, --video, and/or --webcam.")
        print("Examples:")
        print("  python detect_brain.py --audio sample_siren.wav")
        print("  python detect_brain.py --video lights.mp4")
        print("  python detect_brain.py --webcam 0")
        return 1

    print("\nDone.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
