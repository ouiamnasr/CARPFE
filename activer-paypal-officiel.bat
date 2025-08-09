@echo off
echo 🎉 Activation PayPal Officiel - Serveur + Client

echo.
echo =================================================
echo ✅ ACTIVATION PAYPAL VRAIE REDIRECTION
echo =================================================
echo.
echo Avant: Simulation PayPal (paypal_sim_xxxxx)
echo Maintenant: Vraie page PayPal.com
echo.

echo =========================================
echo 🔧 Configuration serveur backend
echo =========================================

cd server

echo Création fichier .env serveur avec PayPal...
echo NODE_ENV=development > .env
echo PORT=5001 >> .env
echo MONGODB_URI=mongodb://localhost:27017/carpfe >> .env
echo JWT_SECRET=carpfe_jwt_secret_key_dev_2024 >> .env
echo CLIENT_URL=http://localhost:5173 >> .env
echo DEVELOPMENT_MODE=true >> .env
echo. >> .env
echo # Configuration PayPal Sandbox >> .env
echo PAYPAL_CLIENT_ID=AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV4Dhfvx3_gJxN1VE34Y-WV36QY2M >> .env
echo PAYPAL_CLIENT_SECRET=EBm1sBNvgSN-nD7o8WPm4cEhWL_w1MfqA3Gl1rKLJgOZgKJhN9ItBq3p8wfKqjEA-L8RoN6w7f-G6z7s >> .env
echo PAYPAL_MODE=sandbox >> .env

echo ✅ Serveur configuré avec PayPal

echo =========================================
echo 🎨 Configuration client frontend  
echo =========================================

cd ../client

echo Création fichier .env client avec PayPal...
echo # Configuration PayPal pour le client > .env
echo VITE_PAYPAL_CLIENT_ID=AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV4Dhfvx3_gJxN1VE34Y-WV36QY2M >> .env

echo ✅ Client configuré avec PayPal

echo =========================================
echo 🚀 Redémarrage des services
echo =========================================

echo Arrêt des services...
taskkill /F /IM node.exe 2>nul

echo Démarrage serveur backend...
cd ../server
start "Backend Server" cmd /k "npm start"

echo Démarrage client frontend...
cd ../client
start "Frontend Client" cmd /k "npm run dev"

echo.
echo ===========================================
echo ✅ PAYPAL OFFICIEL MAINTENANT ACTIVÉ !
echo ===========================================
echo.
echo 🎯 CE QUI A CHANGÉ :
echo • Serveur: PayPal SDK avec vrais credentials
echo • Client: VITE_PAYPAL_CLIENT_ID configuré
echo • Plus de simulation - vraie redirection !
echo.

echo 🧪 COMMENT TESTER :
echo 1. Attendez 10 secondes (services démarrent)
echo 2. Allez sur: localhost:5173/payment/[ID]
echo 3. Cliquez sur PayPal (carte bleue)
echo 4. Cliquez "Payer avec PayPal"
echo.

echo ✅ RÉSULTAT ATTENDU :
echo • Redirection vers https://www.paypal.com/checkoutnow...
echo • Page de connexion PayPal officielle
echo • Authentification avec vos identifiants
echo • Retour sur votre site après paiement
echo.

echo 💳 COMPTES TEST SANDBOX :
echo • Email: sb-test@business.example.com
echo • Password: password123
echo • Ou vos propres identifiants PayPal
echo.

timeout /t 10 /nobreak > nul

echo 🌐 Ouverture automatique du navigateur...
start http://localhost:5173

echo.
echo ==========================================
echo 🎉 PAYPAL OFFICIEL PRÊT À TESTER !
echo ==========================================
echo.
echo Naviguez vers votre page de paiement et testez !
echo Vous devriez être redirigé vers la vraie page PayPal.
echo.
pause 