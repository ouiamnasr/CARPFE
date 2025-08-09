@echo off
echo 🔧 Test des corrections DOM et Images - CarFormPage
echo.

echo 📋 Corrections appliquées dans cette version :
echo    ✅ Remplacement de TOUS les div par span + display:block
echo    ✅ Fonction getCarImageUrl avec débogage TRÈS détaillé
echo    ✅ 5 tentatives différentes pour extraire l'URL d'image
echo    ✅ Logs complets pour diagnostiquer les problèmes
echo.

echo 🛑 Arrêt des processus Node.js existants...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo 🚀 Redémarrage avec mode debug...
echo.

echo 📺 Ouvrez la console F12 MAINTENANT pour voir les logs !
timeout /t 3 >nul

start "SERVEUR BACKEND" cmd /k "cd server && npm start"
timeout /t 3 >nul
start "CLIENT FRONTEND" cmd /k "cd client && npm run dev"

echo.
echo ✅ Application redémarrée avec mode debug !
echo.
echo 🔍 INSTRUCTIONS DE TEST :
echo.
echo 1. Allez sur : http://localhost:5173/admin/cars
echo 2. Ouvrez F12 (Console) AVANT de cliquer
echo 3. Cliquez sur "Modifier" pour une voiture
echo 4. Regardez attentivement les logs :
echo.
echo ✅ LOGS ATTENDUS (DOM corrigé) :
echo    Plus de "validateDOMNesting" errors
echo.
echo ✅ LOGS ATTENDUS (Images debug) :
echo    "🔍 [CAR-FORM] Analyse d'image: {...}"
echo    "✅ [CAR-FORM] URL directe trouvée: /uploads/..."
echo    "✅ [CAR-FORM] Formulaire rempli avec succès"
echo.
echo ❌ SI ERREURS PERSISTENT :
echo    Regardez les logs détaillés et copiez-les moi
echo.
echo 📝 Tests spécifiques :
echo    - Plus d'erreurs DOM validateDOMNesting
echo    - Images s'affichent sans placeholder
echo    - Logs détaillés d'analyse d'images
echo.
pause 