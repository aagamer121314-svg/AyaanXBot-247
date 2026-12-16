@echo off
title AyaanXBot - 24x7 AFK
cd /d "%~dp0"
if not exist node_modules (
  echo Dependencies install ho rahi hain...
  call npm install
)
set MC_HOST=lolsmpreunited.mcsh.gg
set MC_PORT=25565
set MC_AUTH=offline
set MC_VERSION=1.21.11
set BOT_NAMES=AyaanXBot1
set BOT_SLOT=1
:loop
echo [%date% %time%] bot start
node afk.js
echo [%date% %time%] bot band hua - 15 sec me restart
timeout /t 15 /nobreak >nul
goto loop
