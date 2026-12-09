@echo off
REM Face Tracker launcher — double-click this file to start the app.
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo Virtual environment not found at .venv
    echo Create it first, then install opencv-python.
    pause
    exit /b 1
)

REM Always use this folder's venv python (not WindowsApps / PATH python).
".venv\Scripts\python.exe" "face_tracker.py"
set EXITCODE=%ERRORLEVEL%

echo.
echo Face Tracker exited with code %EXITCODE%.
echo Camera selection messages are above — press any key to close this window.
pause >nul
exit /b %EXITCODE%
