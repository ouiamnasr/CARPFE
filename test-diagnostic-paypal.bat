@echo off
echo ========================================
echo    TEST DIAGNOSTIC PAYPAL INTEGRE
echo ========================================
echo.

echo 🔍 Problème actuel :
echo    - Configuration PayPal visible mais bouton absent
echo    - Erreur "zoid destroyed" résolue
echo    - Besoin d'un diagnostic en temps réel
echo.

echo ✅ Solution appliquée :
echo    - Composant PayPalDiagnostic ajouté
echo    - Surveillance en temps réel du SDK
echo    - Test de création de bouton intégré
echo    - Logs détaillés et actions de correction
echo.

echo 🔄 Redémarrage avec diagnostic...
echo.

REM Arrêter tous les processus Node.js
taskkill /f /im node.exe >nul 2>&1
timeout /t 3 /nobreak >nul

echo 🚀 Démarrage du backend...
cd server
start "Backend CARPFE" cmd /c "start-server-dev.bat & pause"

echo ⏳ Attente de 8 secondes pour le backend...
timeout /t 8 /nobreak >nul

echo 🌐 Démarrage du frontend avec diagnostic...
cd ..\client
start "Frontend CARPFE + Diagnostic" cmd /c "npm run dev & pause"

echo ⏳ Attente de 5 secondes pour le frontend...
timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo    INSTRUCTIONS DE TEST DIAGNOSTIC
echo ========================================
echo.
echo 1. 🌐 Ouvrir http://localhost:5173
echo 2. 🔑 Se connecter : admin@admin.com / admin123
echo 3. 🚗 Créer une réservation
echo 4. 💳 Aller à la page de paiement
echo 5. 🅿️ Cliquer sur PayPal dans "Paiements en ligne"
echo.
echo ✅ Nouveauté - Diagnostic intégré :
echo    - Section "Diagnostic PayPal en Temps Réel" visible
echo    - Statut SDK, Bouton et Logs en temps réel
echo    - Boutons d'actions : Rafraîchir, Test Bouton, Recharger SDK
echo.
echo 🔧 Actions de diagnostic disponibles :
echo    1. "Rafraîchir" → Met à jour toutes les vérifications
echo    2. "Test Bouton" → Crée un bouton de test isolé
echo    3. "Recharger SDK" → Force le rechargement du SDK PayPal
echo    4. "Forcer Rendu" → Recrée le composant PayPal
echo.
echo 🔍 Vérifications automatiques :
echo    ✅ Variables d'environnement (.env)
echo    ✅ SDK PayPal chargé
echo    ✅ Scripts dans le DOM
echo    ✅ Conteneurs de boutons
echo    ✅ Données de réservation valides
echo.
echo 📊 Statuts à surveiller :
echo    - SDK : Doit être "Chargé"
echo    - Bouton : Doit être "Rendu" ou "Test OK"
echo    - Logs : Surveiller les erreurs en rouge
echo.
echo 🧪 Test en zone isolée :
echo    - Zone grise avec bordure en pointillés
echo    - Cliquez "Test Bouton" pour créer un bouton PayPal
echo    - Si ce bouton fonctionne → Problème dans l'intégration
echo    - Si ce bouton ne fonctionne pas → Problème avec PayPal/SDK
echo.
echo 🆘 Solutions selon le diagnostic :
echo.
echo    Si SDK = "Manquant" :
echo    → Cliquez "Recharger SDK"
echo    → Vérifiez la console pour les erreurs de script
echo    → Désactivez le bloqueur de publicité
echo.
echo    Si SDK = "Chargé" mais Bouton = "Vide" :
echo    → Cliquez "Test Bouton" pour voir si PayPal fonctionne
echo    → Cliquez "Forcer Rendu" pour recréer le composant
echo    → Vérifiez les logs en rouge
echo.
echo    Si Test Bouton = "Test OK" mais bouton principal absent :
echo    → Problème d'intégration React (cycle de vie)
echo    → Cliquez "Forcer Rendu" plusieurs fois
echo    → Videz le cache : Ctrl+Shift+R
echo.
echo 📝 Logs en temps réel :
echo    - Mise à jour automatique toutes les 2 secondes
echo    - Messages color-codés (rouge=erreur, vert=succès)
echo    - Historique des 20 dernières actions
echo.
echo ========================================
echo    RESOLUTION SYSTEMATIQUE
echo ========================================
echo.
echo 🎯 Processus de résolution :
echo.
echo    Étape 1 : Vérifier l'état général
echo    → SDK doit être "Chargé"
echo    → Variables environnement doivent être OK
echo.
echo    Étape 2 : Tester PayPal isolément
echo    → Cliquer "Test Bouton"
echo    → Si ça marche → Problème d'intégration
echo    → Si ça marche pas → Problème PayPal
echo.
echo    Étape 3 : Corriger selon le résultat
echo    → Problème PayPal → "Recharger SDK"
echo    → Problème intégration → "Forcer Rendu"
echo.
echo    Étape 4 : Vérification finale
echo    → Bouton principal doit s'afficher
echo    → Statut "Bouton" = "Rendu"
echo    → Logs sans erreur rouge
echo.

pause 