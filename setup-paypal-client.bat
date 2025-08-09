@echo off
echo 🔧 Configuration PayPal côté client

echo.
echo =======================================
echo Configuration du fichier .env client
echo =======================================

cd client

echo Configuration PayPal pour le frontend...
echo # Configuration PayPal pour le client > .env
echo VITE_PAYPAL_CLIENT_ID=AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV4Dhfvx3_gJxN1VE34Y-WV36QY2M >> .env

echo ✅ Fichier client/.env créé avec Client ID PayPal

echo.
echo =======================================
echo Redémarrage du client
echo =======================================

echo Arrêt du client...
taskkill /F /IM node.exe 2>nul

echo Démarrage du client avec nouvelle config...
start "Frontend Client" cmd /k "npm run dev"

echo.
echo =======================================
echo ✅ PayPal configuré côté client !
echo =======================================
echo.
echo Le client démarre avec:
echo • VITE_PAYPAL_CLIENT_ID configuré
echo • Vraie redirection PayPal activée
echo.
echo Attendez 5 secondes puis testez PayPal !
echo.
pause 