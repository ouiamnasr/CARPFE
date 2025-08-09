@echo off
echo 🎯 Test du système de paiement simplifié - PayPal et Espèces uniquement

echo.
echo ================================
echo 1. Création du fichier .env
echo ================================
cd server
if not exist .env (
    echo Création du fichier .env manquant...
    call create-env.bat
) else (
    echo Fichier .env déjà présent
)

echo.
echo ================================
echo 2. Démarrage du serveur backend
echo ================================
start "Backend Server" cmd /k "npm start"

echo Attente de 5 secondes pour le démarrage du serveur...
timeout /t 5 /nobreak > nul

echo.
echo ================================
echo 3. Test de la santé du service
echo ================================
curl -X GET http://localhost:5001/api/payments-simple/health

echo.
echo ================================
echo 4. Démarrage du client
echo ================================
cd ../client

echo Vérification des imports...
if exist src\services\api.simple.js (
    echo ✅ api.simple.js présent
) else (
    echo ❌ api.simple.js manquant
)

start "Frontend Client" cmd /k "npm run dev"

echo.
echo ==============================
echo 🚀 Système de paiement simplifié démarré !
echo ==============================
echo.
echo 📋 URLs importantes :
echo • Frontend: http://localhost:5173
echo • Backend: http://localhost:5001
echo • Test santé: http://localhost:5001/api/payments-simple/health
echo.
echo 💳 Méthodes supportées :
echo • PayPal (redirection vers compte PayPal)
echo • Espèces (confirmation directe)
echo.
echo 🔗 Routes de test :
echo • Page de paiement : /payment-simple/[reservationId]
echo • Confirmation : /payment-complete-simple
echo.
echo Appuyez sur une touche pour fermer...
pause > nul 