@echo off
echo 🚀 Démarrage du serveur NasCar Rental...
echo.
echo 📍 Port: 5001
echo 🌐 URL: http://localhost:5001
echo.
echo ⏳ Démarrage en cours...
echo.

cd /d "%~dp0"
npm start

echo.
echo ✅ Serveur arrêté
pause 