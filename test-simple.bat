@echo off
echo ========================================
echo    TEST SIMPLE - RESOLUTION PAGE BLANCHE
echo ========================================
echo.

echo 🔍 Problème identifié :
echo    - Page d'accueil reste blanche
echo    - Erreur PowerShell avec la syntaxe &&
echo    - Possible erreur dans le composant PayPalDiagnostic
echo.

echo ✅ Solutions appliquées :
echo    - Désactivation temporaire du diagnostic PayPal
echo    - Script adapté pour PowerShell
echo    - Redémarrage propre des serveurs
echo.

echo 🔄 Arrêt des processus en cours...
taskkill /f /im node.exe >nul 2>&1
timeout /t 3 /nobreak >nul

echo 🚀 Démarrage du backend...
cd server
start "Backend CARPFE" cmd /c "start-server-dev.bat & pause"

echo ⏳ Attente de 8 secondes pour le backend...
timeout /t 8 /nobreak >nul

echo 🌐 Démarrage du frontend (sans diagnostic)...
cd ..\client
start "Frontend CARPFE Simple" cmd /c "npm run dev & pause"

echo ⏳ Attente de 5 secondes pour le frontend...
timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo    INSTRUCTIONS DE TEST
echo ========================================
echo.
echo 1. 🌐 Ouvrir http://localhost:5173
echo 2. ✅ Vérifier que la page d'accueil s'affiche
echo 3. 🔑 Se connecter : admin@admin.com / admin123
echo 4. 🚗 Tester la navigation vers "Véhicules"
echo 5. 💳 Créer une réservation et tester PayPal (sans diagnostic)
echo.
echo ✅ Résultat attendu :
echo    - Page d'accueil normale (plus blanche)
echo    - Navigation fonctionnelle
echo    - PayPal fonctionne (sans l'interface de diagnostic)
echo.
echo ❓ Si la page reste blanche :
echo    - Appuyer F12 pour ouvrir la console
echo    - Chercher les erreurs en rouge
echo    - Essayer Ctrl+Shift+R pour vider le cache
echo.
echo 🔧 Corrections déjà appliquées :
echo    - Import PayPalDiagnostic désactivé
echo    - Composant diagnostic retiré
echo    - Syntax PowerShell corrigée
echo.

pause 