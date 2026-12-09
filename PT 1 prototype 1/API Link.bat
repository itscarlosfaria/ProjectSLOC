@echo off
REM Launch API server + phone receiver + device simulator (three windows).
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo Virtual environment not found at .venv
    pause
    exit /b 1
)

REM 1) API first (phone will POST here)
start "API Server" ".venv\Scripts\python.exe" "api_server.py"
timeout /t 2 /nobreak >nul

REM 2) Phone listens for Bluetooth (TCP) packets
start "Phone Receiver (BT RX)" ".venv\Scripts\python.exe" "phone_receiver.py"
timeout /t 1 /nobreak >nul

REM 3) Device starts sending detections
start "Device Simulator (BT TX)" ".venv\Scripts\python.exe" "device_simulator.py"

echo.
echo Launched three windows:
echo   - API Server          (http://127.0.0.1:8000)
echo   - Phone Receiver      (BT RX + POST to API)
echo   - Device Simulator    (BT TX)
echo.
echo Close those windows (or Ctrl+C in them) to stop.
pause
