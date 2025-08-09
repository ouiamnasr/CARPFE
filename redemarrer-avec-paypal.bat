@echo off
echo ========================================
echo    REDEMARRAGE AVEC PAYPAL CONFIGURE
echo ========================================
echo.

echo 🔄 Arrêt des serveurs en cours...
taskkill /f /im node.exe 2>nul
timeout /t 3 /nobreak >nul

echo.
echo 🔧 Configuration PayPal...
call configurer-paypal-client.bat

echo.
echo 🚀 Démarrage du serveur backend avec PayPal...
cd server
start "Backend CARPFE avec PayPal" cmd /k "start-server-dev.bat"

echo.
echo ⏳ Attente de 8 secondes pour le démarrage du backend...
timeout /t 8 /nobreak >nul

echo.
echo 🌐 Démarrage du client frontend...
cd ..\client
start "Frontend CARPFE avec PayPal" cmd /k "npm run dev"

echo.
echo ✅ Serveurs redémarrés avec PayPal configuré
echo.
echo 📋 Configuration PayPal appliquée :
echo    - Client ID: AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV8e1GWU6liB2CUXlkA59kJXE7M6R
echo    - Mode: Sandbox
echo    - Devise: CAD
echo    - Locale: fr_CA
echo.
echo 🧪 Test PayPal :
echo    1. Allez sur http://localhost:5173
echo    2. Créez une réservation
echo    3. Allez à la page de paiement
echo    4. Choisissez PayPal
echo    5. Le bouton PayPal devrait maintenant s'afficher
echo.
echo ========================================
echo    REDEMARRAGE TERMINE
echo ========================================
pause 