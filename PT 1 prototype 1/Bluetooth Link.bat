@echo off
REM Start phone receiver + device simulator in two windows (venv Python).
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo Virtual environment not found at .venv
    pause
    exit /b 1
)

REM Phone listens first, then device connects a moment later.
start "Phone Receiver (BT RX)" ".venv\Scripts\python.exe" "phone_receiver.py"
timeout /t 1 /nobreak >nul
start "Device Simulator (BT TX)" ".venv\Scripts\python.exe" "device_simulator.py"

echo Launched phone_receiver.py and device_simulator.py in separate windows.
echo Close those windows (or press Ctrl+C in them) to stop.
pause
