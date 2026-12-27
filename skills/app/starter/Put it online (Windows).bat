@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo This needs Node, a free program. Get it from nodejs.org, install it, then double click this again. & pause & exit /b 1)
node kit\put-online.mjs --mine
pause
