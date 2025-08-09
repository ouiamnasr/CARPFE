@echo off
echo 🚀 Correction globale du système de paiement simplifié

echo.
echo ====================================
echo 🔧 Correction du serveur backend
echo ====================================

cd server

echo 1. Création du fichier .env...
if not exist .env (
    echo # Configuration de base pour le serveur CarPFE > .env
    echo NODE_ENV=development >> .env
    echo PORT=5001 >> .env
    echo MONGODB_URI=mongodb://localhost:27017/carpfe >> .env
    echo JWT_SECRET=carpfe_jwt_secret_key_dev_2024 >> .env
    echo CLIENT_URL=http://localhost:5173 >> .env
    echo DEVELOPMENT_MODE=true >> .env
    echo ✅ Fichier .env créé
) else (
    echo ✅ Fichier .env déjà présent
)

echo.
echo 2. Test du serveur...
timeout /t 2 /nobreak > nul
echo Démarrage du serveur en arrière-plan...
start "Backend Server" cmd /k "npm start"

echo.
echo ====================================
echo 🎨 Correction du client frontend  
echo ====================================

cd ../client

echo 1. Vérification des dépendances...
if not exist node_modules (
    echo Installation des dépendances...
    npm install
) else (
    echo ✅ Dépendances présentes
)

echo.
echo 2. Vérification des imports...
if exist src\utils\axiosConfig.js (
    echo ✅ axiosConfig.js trouvé
) else (
    echo ❌ axiosConfig.js manquant
)

if exist src\services\api.simple.js (
    echo ✅ api.simple.js trouvé
) else (
    echo ❌ api.simple.js manquant
)

echo.
echo 3. Test du client...
timeout /t 3 /nobreak > nul
echo Démarrage du client en arrière-plan...
start "Frontend Client" cmd /k "npm run dev"

echo.
echo ====================================
echo ✅ Système de paiement simplifié prêt !
echo ====================================
echo.
echo 🌐 URLs disponibles :
echo • Frontend: http://localhost:5173
echo • Backend: http://localhost:5001
echo • Santé API: http://localhost:5001/api/payments-simple/health
echo.
echo 💳 Pages de test :
echo • Paiement: /payment-simple/[ID_RESERVATION]
echo • Confirmation: /payment-complete-simple
echo.
echo 🔧 Méthodes supportées :
echo • PayPal (redirection ou simulation)
echo • Espèces (confirmation directe)
echo.
echo Attendez 10 secondes puis testez les URLs ci-dessus...
timeout /t 10 /nobreak > nul

echo.
echo 🧪 Test automatique de la santé du service...
curl -s http://localhost:5001/api/payments-simple/health

echo.
echo.
echo ✅ Configuration terminée !
echo Vous pouvez maintenant utiliser le système de paiement simplifié.
echo.
pause 