@echo off
echo ========================================
echo    REDEMARRAGE AVEC BASE CARPFE
echo ========================================
echo.

echo 🔄 Arrêt des serveurs en cours...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo 🚀 Démarrage du serveur backend avec carpfe...
cd server
start "Backend CARPFE" cmd /k "start-server-dev.bat"

echo.
echo ⏳ Attente de 5 secondes...
timeout /t 5 /nobreak >nul

echo.
echo 🌐 Démarrage du client frontend...
cd ..\client
start "Frontend CARPFE" cmd /k "npm run dev"

echo.
echo ✅ Serveurs redémarrés avec la base CARPFE
echo.
echo 📊 Vérification de la base de données...
cd ..\server
node verifier-bases-donnees.js

echo.
echo ========================================
echo    REDEMARRAGE TERMINE
echo ========================================
pause 