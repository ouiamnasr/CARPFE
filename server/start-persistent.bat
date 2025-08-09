@echo off
echo Demarrage du serveur persistant...
cd /d "%~dp0"
node start-server-persistent.js
pause 