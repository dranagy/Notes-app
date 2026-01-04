@echo off
timeout /t 15 /nobreak
cd /d "d:\Anti gravity projects\Notes"

:: Try to restore previous state
call npx pm2 resurrect

:: Check if notes-app is running, if not start it
npx pm2 describe notes-app >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo notes-app not found. Starting via ecosystem...
    call npx pm2 start ecosystem.config.js
    call npx pm2 save
)
