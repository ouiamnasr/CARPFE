@echo off
echo ========================================
echo    TEST CORRECTION ERREUR ZOID
echo ========================================
echo.

echo 🔧 Problème identifié :
echo    ❌ "zoid destroyed all components"
echo.

echo ✅ Solution appliquée :
echo    - Nouveau composant PayPalButtonFixed créé
echo    - Protection contre les erreurs de cycle de vie
echo    - Gestion du nettoyage des composants
echo    - Retry automatique en cas d'erreur zoid
echo.

echo 🔄 Redémarrage du frontend pour appliquer la correction...
echo.

REM Arrêter les processus Node.js
taskkill /f /im node.exe >nul 2>&1
timeout /t 3 /nobreak >nul

echo 🚀 Démarrage du backend...
cd server
start "Backend CARPFE" cmd /c "start-server-dev.bat & pause"

echo ⏳ Attente de 8 secondes pour le backend...
timeout /t 8 /nobreak >nul

echo 🌐 Démarrage du frontend avec correction...
cd ..\client
start "Frontend CARPFE FIXED" cmd /c "npm run dev & pause"

echo ⏳ Attente de 5 secondes pour le frontend...
timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo    INSTRUCTIONS DE TEST
echo ========================================
echo.
echo 1. 🌐 Ouvrir http://localhost:5173
echo 2. 🔑 Se connecter : admin@admin.com / admin123
echo 3. 🚗 Créer une réservation
echo 4. 💳 Aller à la page de paiement
echo 5. 🅿️ Cliquer sur PayPal dans "Paiements en ligne"
echo.
echo ✅ Résultat attendu :
echo    - Le bouton PayPal s'affiche SANS erreur
echo    - Pas de message "zoid destroyed"
echo    - Bouton reste stable et cliquable
echo.
echo 🔍 Console logs attendus :
echo    ✅ [PAYPAL-FIXED] SDK PayPal chargé avec succès
echo    ✅ [PAYPAL-FIXED] Bouton PayPal rendu avec succès !
echo.
echo ❌ Si l'erreur persiste :
echo    - Vider le cache du navigateur (Ctrl+Shift+R)
echo    - Fermer/rouvrir l'onglet
echo    - Essayer un autre navigateur
echo.
echo 🆘 Options de secours :
echo    - Bouton "🔄 Réessayer PayPal" disponible
echo    - Bouton "💳 Simuler paiement PayPal" pour tester
echo.

pause 