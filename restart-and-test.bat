@echo off
echo 🔄 Redémarrage de l'application pour tester les corrections d'images...
echo.

echo 📋 Corrections appliquées :
echo    ✅ Structure DOM corrigée (span au lieu de Box/Typography)
echo    ✅ Fonction getCarImageUrl améliorée pour objets Mongoose  
echo    ✅ Gestion des propriétés _doc et toObject()
echo    ✅ Débogage détaillé ajouté
echo.

echo 🛑 Arrêt des processus Node.js existants...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo 🚀 Démarrage du serveur backend...
start "SERVEUR BACKEND" cmd /k "cd server && npm start"

echo ⏳ Attente de 3 secondes pour le serveur...
timeout /t 3 >nul

echo 🎨 Démarrage du client frontend...
start "CLIENT FRONTEND" cmd /k "cd client && npm run dev"

echo.
echo ✅ Application redémarrée !
echo 📋 Tests à effectuer :
echo.
echo 1. Allez sur : http://localhost:5173/admin/cars
echo 2. Cliquez sur "Modifier" pour une voiture
echo 3. Vérifiez la console F12 :
echo    ✅ Plus d'erreurs "validateDOMNesting"
echo    ✅ Images s'affichent correctement
echo    ✅ Logs informatifs au lieu d'erreurs
echo.
echo 🔍 Logs attendus dans la console :
echo    "🖼️ [CAR-FORM] Images existantes chargées: X"
echo    "🖼️ [CAR-FORM] Structure des images: [...]"
echo    "✅ [CAR-FORM] Formulaire rempli avec succès"
echo.
echo 📝 Si encore des problèmes, vérifiez le fichier :
echo    FIX_IMAGES_ERRORS.md
echo.
pause 