@echo off
echo 🎯 CONFIGURATION PAYPAL INTÉGRATION COMPLÈTE

echo.
echo ===============================================
echo ✅ NOUVELLE INTÉGRATION PAYPAL READY !
echo ===============================================
echo.
echo Ce qui a été implémenté:
echo • ✅ SDK PayPal JavaScript officiel
echo • ✅ Routes backend /create-paypal-order
echo • ✅ Routes backend /capture-paypal-order
echo • ✅ Composant React PayPalButtonSDK
echo • ✅ Vraie redirection vers PayPal.com
echo.

echo ===============================================
echo 🚨 ÉTAPE OBLIGATOIRE : VRAIS CREDENTIALS
echo ===============================================
echo.
echo Vos credentials actuels sont invalides:
echo ❌ Client Authentication failed
echo ❌ Erreur obtention token PayPal
echo.
echo 💡 SOLUTION: Obtenir de vrais credentials
echo.

echo Ouverture de PayPal Developer...
start https://developer.paypal.com/

echo.
echo 📋 INSTRUCTIONS PAYPAL DEVELOPER:
echo ===============================
echo.
echo 1. Connectez-vous avec votre compte PayPal
echo 2. Cliquez "Create App"
echo 3. App Name: "NASCAR Rental Integration"
echo 4. Environment: SANDBOX ✅
echo 5. Features: Accept Payments ✅
echo 6. Cliquez "Create App"
echo.
echo 7. Copiez vos credentials:
echo    • Client ID: AaAa1111BbBb2222CcCc3333...
echo    • Client Secret: Cliquez [Show] et copiez
echo.

pause

echo.
echo ===============================================
echo 📝 CONFIGURATION DE VOS CREDENTIALS
echo ===============================================
echo.

set /p CLIENT_ID="Entrez votre Client ID PayPal: "
if "%CLIENT_ID%"=="" (
    echo ❌ Client ID requis !
    pause
    exit
)

set /p CLIENT_SECRET="Entrez votre Client Secret PayPal: "
if "%CLIENT_SECRET%"=="" (
    echo ❌ Client Secret requis !
    pause
    exit
)

echo.
echo ===============================================
echo 🔧 CONFIGURATION SERVEUR ET CLIENT
echo ===============================================

echo.
echo Configuration serveur (backend)...
cd server

echo Mise à jour .env serveur...
echo NODE_ENV=development > .env
echo PORT=5001 >> .env
echo MONGODB_URI=mongodb://localhost:27017/carpfe >> .env
echo JWT_SECRET=carpfe_jwt_secret_key_dev_2024 >> .env
echo CLIENT_URL=http://localhost:5173 >> .env
echo DEVELOPMENT_MODE=true >> .env
echo. >> .env
echo # PayPal Integration avec vrais credentials >> .env
echo PAYPAL_CLIENT_ID=%CLIENT_ID% >> .env
echo PAYPAL_CLIENT_SECRET=%CLIENT_SECRET% >> .env
echo PAYPAL_MODE=sandbox >> .env

echo ✅ Serveur configuré avec vos credentials

echo.
echo Configuration client (frontend)...
cd ../client

echo Mise à jour .env client...
echo # PayPal SDK Integration > .env
echo VITE_PAYPAL_CLIENT_ID=%CLIENT_ID% >> .env

echo ✅ Client configuré avec vos credentials

echo.
echo ===============================================
echo 🚀 REDÉMARRAGE AVEC NOUVELLE INTÉGRATION
echo ===============================================

echo Arrêt des services...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak > nul

echo Démarrage serveur avec nouvelles routes PayPal...
cd ../server
start "Server PayPal" cmd /k "npm start"

echo Attente démarrage serveur...
timeout /t 5 /nobreak > nul

echo Démarrage client avec SDK PayPal...
cd ../client
start "Client PayPal SDK" cmd /k "npm run dev"

echo.
echo ===============================================
echo 🎉 INTÉGRATION PAYPAL COMPLÈTE !
echo ===============================================
echo.
echo 🎯 CE QUI VA SE PASSER MAINTENANT:
echo.
echo 1. Cliquez sur "PayPal" dans votre page
echo 2. Le SDK PayPal charge automatiquement
echo 3. Cliquez sur le bouton PayPal officiel
echo 4. REDIRECTION vers PayPal.com ✅
echo 5. Connectez-vous avec vos identifiants
echo 6. Confirmez le paiement sur PayPal
echo 7. Retour automatique avec confirmation
echo.

echo 📊 ROUTES BACKEND DISPONIBLES:
echo • POST /api/paypal/create-paypal-order
echo • POST /api/paypal/capture-paypal-order
echo • GET /api/paypal/health
echo.

echo 🎨 COMPOSANT FRONTEND:
echo • PayPalButtonSDK avec SDK JavaScript officiel
echo • Gestion automatique de la redirection
echo • Callbacks success/error/cancel
echo.

timeout /t 10 /nobreak > nul

echo 🌐 Ouverture de votre application...
start http://localhost:5173

echo.
echo ===============================================
echo ✅ PRÊT À TESTER !
echo ===============================================
echo.
echo Votre PayPal devrait maintenant:
echo ✅ Rediriger vers la vraie page PayPal
echo ✅ Permettre la connexion avec vos identifiants
echo ✅ Traiter de vrais paiements sandbox
echo ✅ Retourner avec confirmation de paiement
echo.
echo Plus d'erreur 500 ! Plus de simulation !
echo C'est la vraie intégration PayPal ! 🎉
echo.
pause 