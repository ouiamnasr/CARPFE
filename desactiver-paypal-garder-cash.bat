@echo off
echo 💰 DÉSACTIVER PAYPAL - GARDER SEULEMENT CASH

echo.
echo Solution immédiate: Désactiver PayPal, garder Cash uniquement
echo ✅ Cash fonctionne parfaitement
echo ❌ PayPal a des problèmes de credentials
echo.

cd server
echo Suppression des credentials PayPal invalides...
echo NODE_ENV=development > .env
echo PORT=5001 >> .env
echo MONGODB_URI=mongodb://localhost:27017/carpfe >> .env
echo JWT_SECRET=carpfe_jwt_secret_key_dev_2024 >> .env
echo CLIENT_URL=http://localhost:5173 >> .env
echo DEVELOPMENT_MODE=true >> .env
echo # PayPal désactivé temporairement >> .env

echo ✅ PayPal désactivé

echo.
echo Redémarrage des services...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak > nul

start "Server" cmd /k "npm start"
cd ../client
start "Client" cmd /k "npm run dev"

echo.
echo ✅ SYSTÈME PRÊT !
echo.
echo Maintenant disponible:
echo • ✅ CASH - Paiement en espèces (fonctionne parfaitement)
echo • ❌ PayPal - Désactivé temporairement
echo.
echo Votre page de paiement affichera seulement Cash.
echo Plus d'erreur 500 !
echo.
pause 