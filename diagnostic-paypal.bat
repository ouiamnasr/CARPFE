@echo off
echo ========================================
echo    DIAGNOSTIC PAYPAL - CARPFE
echo ========================================
echo.

echo 🔍 Vérification de la configuration PayPal...
echo.

REM Vérifier le fichier .env du client
echo 📁 Vérification du fichier client/.env :
if exist "client\.env" (
    echo ✅ Fichier client/.env trouvé
    echo 📋 Contenu :
    type "client\.env"
    echo.
) else (
    echo ❌ Fichier client/.env MANQUANT !
    echo 🔧 Création du fichier .env...
    cd client
    echo VITE_PAYPAL_CLIENT_ID=AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV8e1GWU6liB2CUXlkA59kJXE7M6R > .env
    echo VITE_API_URL=http://localhost:5001/api >> .env
    echo VITE_APP_NAME=CarPFE >> .env
    echo ✅ Fichier .env créé
    cd ..
)

echo.
echo 🔍 Vérification des processus actifs...
echo 📊 Processus Node.js en cours :
tasklist /fi "imagename eq node.exe" /fo table 2>nul || echo ❌ Aucun processus Node.js trouvé

echo.
echo 🌐 Test de connectivité...
echo 📡 Test backend (port 5001) :
curl -s http://localhost:5001/api/health >nul 2>&1 && echo ✅ Backend accessible || echo ❌ Backend non accessible

echo 📡 Test frontend (port 5173) :
curl -s http://localhost:5173 >nul 2>&1 && echo ✅ Frontend accessible || echo ❌ Frontend non accessible

echo.
echo 🧪 Instructions de test :
echo 1. Ouvrir http://localhost:5173 dans votre navigateur
echo 2. Ouvrir la console développeur (F12)
echo 3. Aller à l'onglet Console
echo 4. Rechercher les messages PayPal :
echo    - "✅ [PAYPAL] SDK PayPal chargé avec succès"
echo    - "❌ [PAYPAL] Client ID manquant"
echo.

echo 🔧 Solutions possibles :
echo 1. Si le bouton ne s'affiche pas :
echo    .\redemarrer-avec-paypal.bat
echo.
echo 2. Si erreur "Configuration PayPal manquante" :
echo    Vider le cache du navigateur (Ctrl+Shift+R)
echo.
echo 3. Si erreur "Things don't appear to be working" :
echo    Désactiver le bloqueur de publicité
echo.

echo ========================================
echo    DIAGNOSTIC TERMINE
echo ========================================
pause 