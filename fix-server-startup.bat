@echo off
echo 🔧 Correction rapide du démarrage du serveur

echo.
echo ================================
echo 1. Navigation vers le dossier server
echo ================================
cd server

echo.
echo ================================
echo 2. Création du fichier .env manquant
echo ================================
if not exist .env (
    echo ⚠️ Fichier .env manquant - création en cours...
    echo.
    echo # Configuration de base pour le serveur CarPFE > .env
    echo NODE_ENV=development >> .env
    echo PORT=5001 >> .env
    echo MONGODB_URI=mongodb://localhost:27017/carpfe >> .env
    echo JWT_SECRET=carpfe_jwt_secret_key_dev_2024 >> .env
    echo CLIENT_URL=http://localhost:5173 >> .env
    echo DEVELOPMENT_MODE=true >> .env
    echo.
    echo ✅ Fichier .env créé avec succès !
) else (
    echo ✅ Fichier .env déjà présent
)

echo.
echo ================================
echo 3. Test de démarrage du serveur
echo ================================
echo Démarrage du serveur en mode test...
timeout /t 2 /nobreak > nul

npm start

echo.
echo ================================
echo ✅ Correction terminée !
echo ================================
echo.
echo Si le serveur démarre correctement, vous pouvez maintenant :
echo 1. Utiliser test-simple-payment.bat pour tester le système complet
echo 2. Accéder aux nouvelles pages de paiement simplifié
echo.
pause 