@echo off
echo ========================================
echo   ACTIVATION EMAIL CONFIRMATION CARPFE
echo ========================================
echo.

echo 📧 Configuration de l'envoi d'email de confirmation...
echo.

echo 🔧 Pour activer l'envoi d'email, vous devez :
echo.
echo 1. Créer un fichier .env dans le dossier server avec :
echo    EMAIL_HOST=smtp.gmail.com
echo    EMAIL_PORT=587
echo    EMAIL_USER=votre_email@gmail.com
echo    EMAIL_PASS=votre_mot_de_passe_application
echo    EMAIL_ENABLED=true
echo.
echo 2. Configurer Gmail :
echo    - Activer l'authentification à 2 facteurs
echo    - Générer un mot de passe d'application
echo.
echo 3. Tester l'envoi d'email :
echo    node test-email-contract.js
echo.

echo ✅ Le système d'email est déjà implémenté et fonctionnel !
echo.
echo 📋 Fonctionnalités disponibles :
echo    - Email de confirmation automatique
echo    - Contrat de location en pièce jointe
echo    - Template HTML moderne
echo    - Support du 2ème conducteur
echo    - Notifications SMS (optionnel)
echo.

echo 🚀 Pour tester maintenant :
echo    cd server
echo    node test-email-contract.js
echo.

pause 