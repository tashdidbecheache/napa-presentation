@echo off
title TEAM NAPA presentation
cd /d "%~dp0"
if not exist node_modules (
  echo Installing packages, first run only...
  call npm install
)
echo Starting the presentation. It opens in your browser.
call npm run dev -- --open
pause
