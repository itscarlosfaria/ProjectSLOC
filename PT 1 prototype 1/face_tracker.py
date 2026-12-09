# Face Tracker — quick webcam demo with OpenCV
# Double-click "Face Tracker.bat" to run this (uses the local .venv).

import sys

import cv2  # OpenCV: webcam, face detection, drawing, window display


def probe_cameras(max_index: int = 5) -> list[dict]:
    """
    Try camera indices 0..max_index. Keep ones that open AND return a real frame.
    Returns a list of dicts: {index, width, height}.
    """
    found: list[dict] = []
    print("Probing camera indices 0 through", max_index, "...")
    for index in range(0, max_index + 1):
        # CAP_DSHOW is more reliable on Windows for USB / external cams.
        cap = cv2.VideoCapture(index, cv2.CAP_DSHOW)
        if not cap.isOpened():
            print(f"  index {index}: could not open")
            continue

        ok, frame = cap.read()
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        cap.release()

        if not ok or frame is None:
            print(f"  index {index}: opened but no valid frame ({width}x{height})")
            continue

        print(f"  index {index}: OK — {width}x{height}")
        found.append({"index": index, "width": width, "height": height})

    return found


def pick_camera(available: list[dict]) -> dict | None:
    """
    Prefer an external / plugged-in camera when more than one is found.
    On most laptops index 0 is the built-in cam, so we prefer the highest
    working index (USB cams usually show up after the built-in).
    """
    if not available:
        return None
    if len(available) == 1:
        return available[0]

    # Multiple cameras: skip index 0 (likely built-in) when possible.
    external = [cam for cam in available if cam["index"] != 0]
    if external:
        # Prefer the last external index found (often the newly plugged-in device).
        return external[-1]
    return available[0]


def main() -> int:
    # --- Load the built-in Haar face detector that ships with OpenCV ---
    # cv2.data.haarcascades is the folder where OpenCV keeps these XML models.
    cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    face_cascade = cv2.CascadeClassifier(cascade_path)
    if face_cascade.empty():
        print(f"Could not load face cascade from: {cascade_path}")
        return 1

    # --- Probe cameras and pick the best one (prefer external over built-in) ---
    available = probe_cameras(max_index=5)
    chosen = pick_camera(available)
    if chosen is None:
        print("No working camera found on indices 0–5. Is a camera connected?")
        return 1

    camera_index = chosen["index"]
    print(
        f"Selected camera index: {camera_index} "
        f"({chosen['width']}x{chosen['height']})"
    )

    # --- Open the selected webcam ---
    cap = cv2.VideoCapture(camera_index, cv2.CAP_DSHOW)
    if not cap.isOpened():
        print(f"Could not open webcam (index {camera_index}). Is a camera connected?")
        return 1

    window_name = "Face Tracker"
    print("Face Tracker running. Press q (or close the window) to quit.")

    # --- Capture loop: read frames until the user quits ---
    while True:
        ok, frame = cap.read()
        if not ok:
            print("Failed to read a frame from the webcam.")
            break

        # Face detection works better on grayscale images.
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Detect faces: returns a list of (x, y, width, height) boxes.
        faces = face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,   # how much the image size is reduced at each scale
            minNeighbors=5,    # higher = fewer false positives
            minSize=(60, 60),  # ignore tiny detections
        )

        # Draw a green rectangle around each detected face.
        for (x, y, w, h) in faces:
            cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 2)

        # Show the live feed in a window.
        cv2.imshow(window_name, frame)

        # Exit if the user presses q, or closes the window (X button).
        key = cv2.waitKey(1) & 0xFF
        if key == ord("q"):
            break
        # On some systems, getWindowProperty returns < 1 after the window is closed.
        if cv2.getWindowProperty(window_name, cv2.WND_PROP_VISIBLE) < 1:
            break

    # --- Clean shutdown: release the camera and close windows ---
    cap.release()
    cv2.destroyAllWindows()
    print("Face Tracker closed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
