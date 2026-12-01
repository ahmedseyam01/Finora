@echo off
cd /d "%~dp0"
echo Installing packages (first time only)...
call npm install
echo Starting Finora on http://localhost:3000
start "" http://localhost:3000/ar
call npm run dev
