@echo off
echo 🚨 FIX PAYPAL DIRECT - SOLUTION GARANTIE

echo.
echo ÉTAPE 1: Ouvrir PayPal Developer
start https://developer.paypal.com/

echo.
echo ÉTAPE 2: Après connexion
echo 1. Cliquez "Create App"
echo 2. App Name: Test
echo 3. Environment: Sandbox
echo 4. Cliquez Create
echo.

echo ÉTAPE 3: Copiez vos credentials
echo Client ID: Aa1Bb2Cc3Dd4... (copiez le vôtre)
echo Client Secret: Cliquez [Show] et copiez
echo.

pause

echo ÉTAPE 4: Entrez VOS credentials
set /p CLIENT_ID="Votre Client ID: "
set /p CLIENT_SECRET="Votre Client Secret: "

echo.
echo ÉTAPE 5: Configuration automatique
cd server
echo NODE_ENV=development > .env
echo PORT=5001 >> .env
echo MONGODB_URI=mongodb://localhost:27017/carpfe >> .env
echo JWT_SECRET=carpfe_jwt_secret_key_dev_2024 >> .env
echo CLIENT_URL=http://localhost:5173 >> .env
echo DEVELOPMENT_MODE=true >> .env
echo PAYPAL_CLIENT_ID=%CLIENT_ID% >> .env
echo PAYPAL_CLIENT_SECRET=%CLIENT_SECRET% >> .env
echo PAYPAL_MODE=sandbox >> .env

cd ../client
echo VITE_PAYPAL_CLIENT_ID=%CLIENT_ID% > .env

echo.
echo ÉTAPE 6: Redémarrage
taskkill /F /IM node.exe 2>nul
cd ../server
start "Server" cmd /k "npm start"
cd ../client  
start "Client" cmd /k "npm run dev"

echo.
echo ✅ PAYPAL CONFIGURÉ ! Testez maintenant.
pause 