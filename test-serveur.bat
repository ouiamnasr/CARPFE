@echo off
echo 🔍 Test du serveur...
echo.

echo 📡 Test 1: Vérification de la connectivité...
curl -s http://localhost:5001/api/health
echo.
echo.

echo 💬 Test 2: Vérification des conversations...
curl -s http://localhost:5001/api/messages/conversations
echo.
echo.

echo 🚗 Test 3: Vérification des voitures...
curl -s http://localhost:5001/api/cars
echo.
echo.

echo ✅ Diagnostic terminé
pause 