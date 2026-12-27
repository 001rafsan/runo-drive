@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci
start "" http://127.0.0.1:5431
call npm run dev
