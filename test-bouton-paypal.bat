@echo off
echo ========================================
echo    TEST BOUTON PAYPAL - SOLUTION
echo ========================================
echo.

echo 🔧 Étape 1 : Vérification de la configuration...
echo.

REM Vérifier le fichier .env du client
if exist "client\.env" (
    echo ✅ Fichier client/.env trouvé
) else (
    echo ❌ Fichier client/.env manquant - Création...
    cd client
    echo VITE_PAYPAL_CLIENT_ID=AZDxjDScFpQtjWTOUtWKbyN_bDt4OgqaF4eYXlewfBP4-8aqX3PiV8e1GWU6liB2CUXlkA59kJXE7M6R > .env
    echo VITE_API_URL=http://localhost:5001/api >> .env
    echo VITE_APP_NAME=CarPFE >> .env
    cd ..
    echo ✅ Fichier .env créé
)

echo.
echo 🔄 Étape 2 : Redémarrage des serveurs...
echo.

REM Arrêter tous les processus Node.js
taskkill /f /im node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo 🚀 Démarrage du backend avec PayPal...
cd server
start "Backend CARPFE avec PayPal" cmd /c "start-server-dev.bat & pause"

echo ⏳ Attente de 8 secondes pour le backend...
timeout /t 8 /nobreak >nul

echo 🌐 Démarrage du frontend...
cd ..\client
start "Frontend CARPFE" cmd /c "npm run dev & pause"

echo ⏳ Attente de 5 secondes pour le frontend...
timeout /t 5 /nobreak >nul

echo.
echo 🧪 Étape 3 : Instructions de test...
echo.
echo ========================================
echo    COMMENT TESTER LE BOUTON PAYPAL
echo ========================================
echo.
echo 1. 🌐 Ouvrir http://localhost:5173 dans votre navigateur
echo.
echo 2. 🔑 Se connecter avec :
echo    - Email : admin@admin.com
echo    - Mot de passe : admin123
echo.
echo 3. 🚗 Créer une réservation :
echo    - Aller dans "Véhicules"
echo    - Choisir une voiture
echo    - Cliquer "Réserver"
echo    - Remplir les informations
echo    - Cliquer "Confirmer la réservation"
echo.
echo 4. 💳 Tester PayPal :
echo    - Cliquer "Procéder au paiement"
echo    - Chercher l'onglet "Toutes cartes" ou "PayPal"
echo    - Cliquer sur l'option PayPal
echo    - LE BOUTON PAYPAL DEVRAIT S'AFFICHER !
echo.
echo 5. 🔍 Si le bouton ne s'affiche pas :
echo    - Appuyer F12 pour ouvrir la console
echo    - Chercher les messages PayPal
echo    - Vider le cache : Ctrl+Shift+R
echo.
echo ========================================
echo    RÉSULTAT ATTENDU
echo ========================================
echo.
echo ✅ Sur la page de paiement, vous devriez voir :
echo    - Bouton bleu PayPal
echo    - Texte "💳 PayPal Express Checkout"
echo    - Montant affiché en CAD
echo    - Message "✅ PayPal configuré"
echo.
echo ❌ Si vous voyez une erreur :
echo    - "Configuration PayPal manquante" → Redémarrer le frontend
echo    - "Things don't appear to be working" → Désactiver bloqueur publicité
echo    - Bouton ne s'affiche pas → Vérifier console (F12)
echo.
echo 🆘 Support d'urgence :
echo    .\diagnostic-paypal.bat
echo.

pause 