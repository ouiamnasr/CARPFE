@echo off
echo 🔧 TEST FINAL - Correction des images et sauvegarde
echo.

echo ✅ CORRECTION APPLIQUÉE :
echo    • API_BASE_URL sans /api pour les images
echo    • Logs détaillés dans imageUtils.js
echo    • Gestion robuste des différents cas d'URLs
echo.

echo 🛑 Arrêt et redémarrage...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo 🚀 Redémarrage avec correction...
start "SERVEUR BACKEND" cmd /k "cd server && npm start"
timeout /t 3 >nul
start "CLIENT FRONTEND" cmd /k "cd client && npm run dev"

echo.
echo ✅ APPLICATION CORRIGÉE !
echo.
echo 🧪 TESTS À FAIRE (F12 OUVERT) :
echo.
echo === TEST 1: IMAGES ===
echo 1. Allez sur : http://localhost:5173/admin/cars/[ID]/edit
echo 2. Ouvrez F12 (Console)
echo 3. Observez les logs d'images :
echo.
echo ✅ LOGS ATTENDUS (images corrigées) :
echo    "🔍 [IMAGE-UTILS] Input: /uploads/images-XXX.jpg API_BASE_URL: http://localhost:5001"
echo    "✅ [IMAGE-UTILS] URL construite (uploads): http://localhost:5001/uploads/images-XXX.jpg"
echo    → Plus d'erreur "404 Not Found" sur les images
echo.
echo === TEST 2: SAUVEGARDE ===
echo 1. Modifiez la DESCRIPTION
echo 2. Cliquez "Modifier" (bouton bleu)
echo 3. Regardez les logs :
echo.
echo ✅ LOGS ATTENDUS (sauvegarde réussie) :
echo    "📤 [CAR-FORM] Valeurs du formulaire: {...}"
echo    "🔧 [CAR-FORM] Mode: ÉDITION"
echo    "🔄 [CAR-FORM] Appel carService.updateCar..."
echo    "📥 [CAR-FORM] Réponse du serveur: {success: true, ...}"
echo    "✅ [CAR-FORM] Sauvegarde réussie !"
echo    "🎯 [CAR-FORM] Navigation vers /admin/cars"
echo    → Redirection automatique vers la liste des voitures
echo.
echo ❌ SI PROBLÈME PERSISTE :
echo    • Copiez TOUS les logs de la console F12
echo    • Précisez si vous voyez les logs [IMAGE-UTILS] et [CAR-FORM]
echo    • Indiquez si la redirection fonctionne
echo.
pause 