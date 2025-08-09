@echo off
echo 🚀 Démarrage des serveurs CARPFE...
echo.

echo 📡 Démarrage du serveur backend...
start "Server Backend" cmd /k "cd server && npm start"

echo ⏳ Attente de 5 secondes...
timeout /t 5 /nobreak > nul

echo 🎨 Démarrage du client frontend...
start "Client Frontend" cmd /k "cd client && npm run dev"

echo ✅ Serveurs démarrés !
echo.
echo 📍 Backend: http://localhost:5001
echo 📍 Frontend: http://localhost:5173
echo.
pause 