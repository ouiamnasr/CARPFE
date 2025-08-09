@echo off
echo ========================================
echo   ACTIVATION EMAIL PRODUCTION CARPFE
echo ========================================
echo.

echo 📧 Activation de l'envoi d'email de confirmation en production...
echo.

echo 🔧 Configuration requise :
echo.
echo 1. Créez un fichier .env dans le dossier server avec :
echo    EMAIL_HOST=smtp.gmail.com
echo    EMAIL_PORT=587
echo    EMAIL_USER=votre_email@gmail.com
echo    EMAIL_PASS=votre_mot_de_passe_application
echo    EMAIL_ENABLED=true
echo    NODE_ENV=production
echo.

echo 2. Configurez Gmail :
echo    - Allez sur https://myaccount.google.com/security
echo    - Activez l'authentification à 2 facteurs
echo    - Générez un mot de passe d'application pour "Mail"
echo.

echo 3. Testez l'envoi d'email :
echo    node test-email-simple.js
echo.

echo ✅ Le système d'email est déjà implémenté et fonctionnel !
echo.
echo 📋 Fonctionnalités disponibles :
echo    - Email de confirmation automatique
echo    - Contrat de location en pièce jointe
echo    - Template HTML moderne et responsive
echo    - Support du 2ème conducteur
echo    - Notifications SMS (optionnel)
echo    - Traitement en arrière-plan (non-bloquant)
echo.

echo 🚀 Pour activer maintenant :
echo    1. Configurez le fichier .env
echo    2. Redémarrez le serveur
echo    3. Testez avec une réservation
echo.

echo 📧 L'email sera envoyé automatiquement lors de la création d'une réservation !
echo.

pause 