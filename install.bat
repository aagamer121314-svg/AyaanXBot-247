@echo off
title AyaanXBot Install
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js installed nahi hai. https://nodejs.org se Node 20+ install karo.
  pause
  exit /b 1
)
call npm install
echo.
echo Install complete. Ab start-local.bat chalao.
pause
