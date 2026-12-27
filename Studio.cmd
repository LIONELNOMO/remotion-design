@echo off
setlocal
cd /d "%~dp0"
node sg.mjs studio %*
if errorlevel 1 pause
