@echo off
echo 🔧 Test de la correction des URLs d'images
echo.

echo 📋 Problème identifié :
echo    URL générée : http://localhost:5001/api/uploads/images-XXX.jpg
echo    URL correcte : http://localhost:5001/uploads/images-XXX.jpg
echo.

echo ✅ Corrections appliquées :
echo    • Détection automatique des URLs /api/uploads/
echo    • Correction automatique vers /uploads/
echo    • Diagnostic avancé des objets images
echo    • Logs détaillés pour troubleshooting
echo.

echo 🛑 Arrêt des processus existants...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo 🧪 Test de la fonction getImageUrl...
node debug-image-url.js
echo.

echo 🚀 Redémarrage de l'application...
start "SERVEUR BACKEND" cmd /k "cd server && npm start"
timeout /t 3 >nul
start "CLIENT FRONTEND" cmd /k "cd client && npm run dev"

echo.
echo ✅ Application redémarrée avec correction !
echo.
echo 🔍 INSTRUCTIONS DE TEST :
echo.
echo 1. Allez sur : http://localhost:5173/admin/cars
echo 2. Cliquez "Modifier" sur une voiture avec images
echo 3. Ouvrez F12 (Console) AVANT de cliquer
echo 4. Observez les logs d'images :
echo.
echo ✅ LOGS ATTENDUS (succès) :
echo    "🔧 [IMAGE-UTILS] URL avec /api/uploads/ détectée, correction..."
echo    "✅ [IMAGE-UTILS] URL corrigée: http://localhost:5001/uploads/..."
echo    "✅ [CAR-FORM] URL directe trouvée: /uploads/..."
echo.
echo ❌ SI ERREUR PERSISTE, logs détaillés :
echo    "📊 [CAR-FORM] Analyse détaillée de l'objet image:"
echo    "   image.url: [valeur]"
echo    "   JSON.stringify: [structure complète]"
echo.
echo 📝 Tests spécifiques :
echo    • Vérifier que les images se chargent correctement
echo    • Plus d'erreurs "404 Not Found" sur les images
echo    • URLs générées sans /api/ dans le chemin
echo.
pause 