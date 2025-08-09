@echo off
echo 🔧 Création du fichier .env pour le serveur...

echo # Configuration de base pour le serveur CarPFE > .env
echo NODE_ENV=development >> .env
echo PORT=5001 >> .env
echo. >> .env
echo # Base de données MongoDB >> .env
echo MONGODB_URI=mongodb://localhost:27017/carpfe >> .env
echo. >> .env
echo # JWT Secret pour l'authentification >> .env
echo JWT_SECRET=carpfe_jwt_secret_key_dev_2024 >> .env
echo. >> .env
echo # URL du client (pour CORS) >> .env
echo CLIENT_URL=http://localhost:5173 >> .env
echo. >> .env
echo # Configuration PayPal (optionnel - simulation si non configuré) >> .env
echo # PAYPAL_CLIENT_ID=your_paypal_client_id >> .env
echo # PAYPAL_CLIENT_SECRET=your_paypal_client_secret >> .env
echo # PAYPAL_MODE=sandbox >> .env
echo. >> .env
echo # Configuration Stripe (optionnel - simulation si non configuré) >> .env
echo # STRIPE_SECRET_KEY=your_stripe_secret_key >> .env
echo # STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key >> .env
echo. >> .env
echo # Mode développement >> .env
echo DEVELOPMENT_MODE=true >> .env

echo ✅ Fichier .env créé avec succès !
echo.
echo 📋 Variables configurées :
echo - NODE_ENV=development
echo - PORT=5001
echo - MONGODB_URI=mongodb://localhost:27017/carpfe
echo - JWT_SECRET=carpfe_jwt_secret_key_dev_2024
echo - CLIENT_URL=http://localhost:5173
echo.
echo 💡 PayPal et Stripe sont en mode simulation (pas de configuration requise)
echo.
pause 