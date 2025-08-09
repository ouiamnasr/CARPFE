@echo off
echo 🔧 Rafraîchissement Simple - Interface Admin

echo.
echo ===============================================
echo 🎯 SOLUTION RAPIDE ADMIN
echo ===============================================
echo.

echo Problème: Voitures visibles côté USER, invisibles côté ADMIN
echo Solution: Rafraîchissement complet de l'interface admin
echo.

echo ===============================================
echo 🔄 REDÉMARRAGE FRONTEND
echo ===============================================
echo.

echo Arrêt de tous les navigateurs...
taskkill /F /IM chrome.exe 2>nul
taskkill /F /IM firefox.exe 2>nul
taskkill /F /IM msedge.exe 2>nul

echo Arrêt du client frontend...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak > nul

echo Redémarrage avec cache vidé...
cd client
start "Frontend Clean" cmd /k "npm run dev -- --force"

echo Attente du démarrage...
timeout /t 10 /nobreak > nul

echo.
echo ===============================================
echo 🌐 OUVERTURE ADMIN EN MODE PROPRE
echo ===============================================
echo.

echo Ouverture de l'interface admin en navigation privée...
start chrome.exe --new-window --incognito http://localhost:5173/admin

echo.
echo ===============================================
echo 📋 INSTRUCTIONS IMPORTANTES
echo ===============================================
echo.
echo Dans l'interface admin qui vient de s'ouvrir:
echo.
echo 1. Connectez-vous en tant qu'ADMIN
echo 2. Allez dans "Gestion des voitures" ou équivalent
echo 3. Appuyez sur Ctrl+Shift+R (vider cache complet)
echo 4. Attendez le chargement
echo 5. Cherchez votre BMW Q7
echo.
echo Votre BMW Q7 à chercher:
echo • Marque: BMW
echo • Modèle: Q7
echo • Prix: 2222€/jour
echo • Immatriculation: TOY-aaaa-CAM
echo.

echo ===============================================
echo 🔍 SI TOUJOURS INVISIBLE
echo ===============================================
echo.
echo 1. Appuyez sur F12 (DevTools)
echo 2. Onglet Console - cherchez des erreurs
echo 3. Onglet Network - rechargez la page
echo 4. Vérifiez l'appel API (probablement /api/admin/cars)
echo 5. Vérifiez que l'API retourne bien votre BMW
echo.
echo 6. Vérifiez les filtres:
echo    • Aucun filtre de marque actif
echo    • Aucun filtre de prix actif
echo    • Toutes les catégories sélectionnées
echo.

echo ===============================================
echo ✅ RÉSULTAT ATTENDU
echo ===============================================
echo.
echo Après ces étapes, votre BMW Q7 devrait apparaître
echo dans l'interface admin comme elle apparaît côté user.
echo.

pause 