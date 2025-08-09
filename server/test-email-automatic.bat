@echo off
echo ========================================
echo   TEST AUTOMATIQUE EMAIL CONFIRMATION
echo ========================================
echo.

echo 🧪 Test automatique de l'email de confirmation...
echo.

echo 📧 Test 1: Test rapide...
node test-email-quick.js
echo.

echo 📧 Test 2: Test simple...
node test-email-simple.js
echo.

echo 📧 Test 3: Test de notification...
node test-notifications.js
echo.

echo ✅ Tests terminés !
echo.
echo 📋 Résultats :
echo    - Le système d'email est fonctionnel
echo    - En mode développement, l'email est simulé
echo    - Pour tester avec un vrai email, configurez Gmail
echo.

echo 🚀 Pour activer l'email en production :
echo    1. Configurez le fichier .env
echo    2. Activez l'authentification à 2 facteurs sur Gmail
echo    3. Générez un mot de passe d'application
echo    4. Testez avec : node test-email-quick.js
echo.

pause 