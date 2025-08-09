@echo off
echo 🔧 Configuration PayPal avec VRAIS credentials

echo.
echo ===============================================
echo 🚨 PROBLÈME ACTUEL : PAYPAL EN SIMULATION
echo ===============================================
echo.
echo Vos credentials PayPal sont invalides.
echo Résultat: PayPal retombe toujours en simulation.
echo.
echo Erreur serveur:
echo ❌ [PAYPAL] Erreur obtention token: invalid_client
echo ❌ Client Authentication failed
echo.

echo ===============================================
echo ✅ SOLUTION : OBTENIR DE VRAIS CREDENTIALS
echo ===============================================
echo.
echo 1. Allez sur https://developer.paypal.com/
echo 2. Connectez-vous avec votre compte PayPal
echo 3. Créez une App Sandbox
echo 4. Copiez Client ID et Client Secret
echo 5. Revenez ici et entrez-les
echo.

echo ===============================================
echo 🌐 OUVERTURE DU SITE PAYPAL DEVELOPER
echo ===============================================
echo.
echo Ouverture de https://developer.paypal.com/ ...
start https://developer.paypal.com/
echo.
echo Suivez les étapes:
echo • Log in to Dashboard
echo • Create App
echo • Environment: Sandbox
echo • Features: Accept Payments
echo • Copiez Client ID et Client Secret
echo.

pause

echo.
echo ===============================================
echo 📝 ENTREZ VOS VRAIS CREDENTIALS PAYPAL
echo ===============================================
echo.
echo Après avoir créé votre App sur PayPal Developer:
echo.

set /p CLIENT_ID="Entrez votre Client ID: "
if "%CLIENT_ID%"=="" (
    echo ❌ Client ID requis !
    pause
    exit
)

set /p CLIENT_SECRET="Entrez votre Client Secret: "
if "%CLIENT_SECRET%"=="" (
    echo ❌ Client Secret requis !
    pause
    exit
)

echo.
echo ===============================================
echo 🔧 MISE À JOUR DE LA CONFIGURATION
echo ===============================================

echo.
echo Mise à jour du serveur backend...
cd server

echo Configuration serveur avec vos vrais credentials...
echo NODE_ENV=development > .env
echo PORT=5001 >> .env
echo MONGODB_URI=mongodb://localhost:27017/carpfe >> .env
echo JWT_SECRET=carpfe_jwt_secret_key_dev_2024 >> .env
echo CLIENT_URL=http://localhost:5173 >> .env
echo DEVELOPMENT_MODE=true >> .env
echo. >> .env
echo # VRAIS credentials PayPal Sandbox >> .env
echo PAYPAL_CLIENT_ID=%CLIENT_ID% >> .env
echo PAYPAL_CLIENT_SECRET=%CLIENT_SECRET% >> .env
echo PAYPAL_MODE=sandbox >> .env

echo ✅ Serveur configuré

echo.
echo Mise à jour du client frontend...
cd ../client

echo Configuration client avec vos vrais credentials...
echo # VRAIS credentials PayPal pour le client > .env
echo VITE_PAYPAL_CLIENT_ID=%CLIENT_ID% >> .env

echo ✅ Client configuré

echo.
echo ===============================================
echo 🚀 REDÉMARRAGE DES SERVICES
echo ===============================================

echo Arrêt des services existants...
taskkill /F /IM node.exe 2>nul

echo.
echo Démarrage serveur backend...
cd ../server
start "Backend Server" cmd /k "npm start"

echo Attente du démarrage du serveur...
timeout /t 5 /nobreak > nul

echo.
echo Démarrage client frontend...
cd ../client
start "Frontend Client" cmd /k "npm run dev"

echo.
echo ===============================================
echo ✅ PAYPAL CONFIGURÉ AVEC VRAIS CREDENTIALS !
echo ===============================================
echo.
echo 🎯 CE QUI VA CHANGER :
echo • Plus de simulation PayPal
echo • Vraie redirection vers PayPal.com
echo • Page de connexion PayPal officielle
echo • Transaction IDs réels PayPal
echo.

echo 🧪 COMMENT TESTER :
echo 1. Attendez 10 secondes (services démarrent)
echo 2. Allez sur votre page de paiement
echo 3. Cliquez sur PayPal
echo 4. Vérifiez la redirection vers PayPal.com
echo.

echo ✅ RÉSULTAT ATTENDU :
echo • URL: https://www.paypal.com/checkoutnow...
echo • Page de connexion PayPal officielle
echo • Plus de paypal_fallback_xxxxx
echo.

echo 💳 COMPTES TEST SANDBOX :
echo • Utilisez vos identifiants PayPal normaux
echo • Ou créez des comptes test dans PayPal Dashboard
echo.

timeout /t 10 /nobreak > nul

echo 🌐 Ouverture automatique du navigateur...
start http://localhost:5173

echo.
echo ===============================================
echo 🎉 CONFIGURATION TERMINÉE !
echo ===============================================
echo.
echo Votre PayPal devrait maintenant rediriger vers
echo la VRAIE page PayPal au lieu de rester en simulation.
echo.
echo Si ça ne marche pas encore:
echo 1. Vérifiez vos credentials sur developer.paypal.com
echo 2. Assurez-vous que l'App est en mode Sandbox
echo 3. Redémarrez serveur et client
echo.
echo Consultez GUIDE_PAYPAL_DEVELOPER.md pour plus d'aide.
echo.
pause 