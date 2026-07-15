@echo off
setlocal
set PORT=8080
cd /d "%~dp0"

where python >nul 2>nul
if %errorlevel%==0 (
    set PYCMD=python
) else (
    where py >nul 2>nul
    if %errorlevel%==0 (
        set PYCMD=py
    ) else (
        echo Python is not installed.
        echo Please install it from https://www.python.org/downloads/ and try again.
        pause
        exit /b 1
    )
)

echo.
echo ============================================
echo   Starting Calcury local server on port %PORT%
echo   Your browser will open automatically...
echo   Close this window or press Ctrl+C to stop.
echo ============================================
echo.

start "" http://localhost:%PORT%/

%PYCMD% -m http.server %PORT%

pause
