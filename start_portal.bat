@echo off
title Game Portal - Registration Server
color 0A
cd /d "%~dp0"

if not exist "node_modules\nodemailer" (
    echo Installing npm dependencies...
    call npm install
    echo.
)

echo Starting server at http://localhost:3000
node server.js
pause
