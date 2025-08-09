@echo off
echo ========================================
echo    CONFIGURATION PAYPAL CLIENT
echo ========================================
echo.

echo 🔧 Configuration du fichier .env du client...

cd client

REM Créer le fichier .env avec la configuration PayPal
echo # Configuration PayPal > .env
echo VITE_PAYPAL_CLIENT_ID=AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV8e1GWU6liB2CUXlkA59kJXE7M6R >> .env
echo. >> .env
echo # Configuration API >> .env
echo VITE_API_URL=http://localhost:5001/api >> .env
echo. >> .env
echo # Configuration de l'application >> .env
echo VITE_APP_NAME=CarPFE >> .env
echo VITE_APP_VERSION=1.0.0 >> .env

echo ✅ Fichier .env créé avec succès !
echo.
echo 📋 Configuration PayPal :
echo    - Client ID: AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV8e1GWU6liB2CUXlkA59kJXE7M6R
echo    - Mode: Sandbox
echo    - Devise: CAD
echo    - Locale: fr_CA
echo.

cd ..

echo 🚀 Redémarrage recommandé du client pour appliquer les changements
echo.

pause 