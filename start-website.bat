@echo off
start "API server" cmd /k "cd /d %~dp0server && npm run dev"
start "Website" cmd /k "cd /d %~dp0client && npm run dev"
timeout /t 8 >nul
start http://localhost:5173