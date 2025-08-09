@echo off
echo 🚀 Démarrage de la démo de paiement NasCar...

echo 📡 Démarrage du serveur backend...
start "Backend Server" cmd /k "cd server && npm start"

echo ⏳ Attente du démarrage du backend...
timeout /t 5 /nobreak > nul

echo 🌐 Démarrage du client frontend...
start "Frontend Client" cmd /k "cd client && npm run dev"

echo ✅ Démo de paiement démarrée!
echo 📱 Frontend: http://localhost:5173
echo 🔧 Backend: http://localhost:5000
echo.
echo 💡 Instructions:
echo 1. Créez une réservation
echo 2. Allez sur la page de paiement
echo 3. Testez les différentes méthodes de paiement
echo 4. PayPal fonctionne en mode démonstration
echo.
echo 🔧 Commandes manuelles si le script ne fonctionne pas:
echo Backend: cd server && npm start
echo Frontend: cd client && npm run dev
echo.
pause 