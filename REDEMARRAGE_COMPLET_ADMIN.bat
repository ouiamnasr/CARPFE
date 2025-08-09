@echo off
echo 🔧 REDÉMARRAGE COMPLET - INTERFACE ADMIN
echo ======================================
echo.

echo 1️⃣ Arrêt de tous les processus...
taskkill /F /IM node.exe 2>nul
taskkill /F /IM chrome.exe 2>nul
taskkill /F /IM msedge.exe 2>nul
echo ✅ Processus arrêtés

echo.
echo 2️⃣ Démarrage du serveur backend...
cd server
start "Backend Server" cmd /k "npm start"

echo ⏳ Attente démarrage serveur (10 secondes)...
timeout /t 10 /nobreak

echo.
echo 3️⃣ Démarrage du frontend...
cd ..\client
start "Frontend Client" cmd /k "npm run dev"

echo ⏳ Attente démarrage frontend (5 secondes)...
timeout /t 5 /nobreak

echo.
echo 4️⃣ Ouverture navigateur en mode privé...
start chrome --incognito "http://localhost:5173/admin/cars"

echo.
echo ✅ REDÉMARRAGE TERMINÉ !
echo.
echo 📋 PROCHAINES ÉTAPES :
echo 1. Dans le navigateur, appuyez sur F12 pour ouvrir la console
echo 2. Actualisez la page (Ctrl+F5)
echo 3. Vérifiez les logs [CAR-LIST] dans la console
echo 4. Si vous voyez "Erreur lors du chargement", vérifiez les erreurs réseau
echo.
echo 🚀 Interface admin : http://localhost:5173/admin/cars
echo 🚀 Login admin par défaut : admin@test.com / admin123
echo.

pause 