@echo off
echo 🔄 Actualisation du système de paiement simplifié

echo.
echo ===============================================
echo ✅ SYSTÈME SIMPLIFIÉ APPLIQUÉ À VOTRE PAGE !
echo ===============================================
echo.
echo L'ancienne page /payment/ a été remplacée par le nouveau système.
echo.
echo 🎯 Ce qui a changé :
echo • PayPal et Espèces UNIQUEMENT
echo • Interface avec 2 cartes cliquables  
echo • Alerte bleue "🎯 Paiement Simplifié"
echo.

echo =====================================
echo 🔄 Redémarrage du client frontend
echo =====================================
cd client

echo Arrêt du serveur client...
taskkill /F /IM node.exe 2>nul

echo.
echo Démarrage du client avec cache vidé...
start "Frontend Client" cmd /k "npm run dev -- --force"

echo.
echo =======================================
echo 📱 Instructions pour voir les changements
echo =======================================
echo.
echo 1. Attendez 5 secondes que le serveur démarre
echo 2. Dans votre navigateur, sur la page :
echo    localhost:5173/payment/68801a2336d180113e40fa3c
echo.
echo 3. Appuyez sur Ctrl+Shift+R (vider le cache)
echo    ou F5 pour rafraîchir
echo.
echo ✅ Vous devriez voir :
echo    • Alerte bleue "🎯 Paiement Simplifié" en haut
echo    • SEULEMENT 2 cartes : PayPal (bleu) et Espèces (vert)
echo    • Plus de Google Pay, Apple Pay, etc.
echo.

timeout /t 5 /nobreak > nul

echo 🧪 Ouverture automatique du navigateur...
start http://localhost:5173

echo.
echo ========================================
echo ✅ SYSTÈME SIMPLIFIÉ MAINTENANT ACTIF !
echo ========================================
echo.
echo Si vous ne voyez pas les changements :
echo 1. Utilisez Ctrl+Shift+R dans le navigateur
echo 2. Essayez en mode navigation privée
echo 3. Redémarrez avec fix-all-errors.bat
echo.
pause 