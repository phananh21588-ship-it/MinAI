@echo off
REM ============================================
REM MindAI Build for Production
REM ============================================

title MindAI Production Build
echo.
echo [INFO] Building MindAI for production...
echo.

cd /d "%~dp0"
set NODE_OPTIONS=--openssl-legacy-provider
npm run build

if %ERRORLEVEL% EQU 0 (
    echo.
    echo [SUCCESS] Build completed successfully!
    echo [INFO] Run "npm start" to start production server
    echo.
) else (
    echo.
    echo [ERROR] Build failed!
    echo.
)

pause
