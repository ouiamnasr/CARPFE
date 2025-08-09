@echo off
echo 🚨 CORRECTION URGENTE - Erreur imageUrl is not defined
echo.

echo ❌ Problème critique identifié :
echo    "ReferenceError: imageUrl is not defined at line 1118"
echo    → Cette erreur fait planter l'interface et disparaître les voitures
echo.

echo ✅ Correction appliquée :
echo    • Remplacé imageUrl par getCarImageUrl(image)
echo    • Ajouté diagnostic avancé
echo    • Ajouté source img actuelle pour debug
echo.

echo 🛑 Arrêt forcé des processus défaillants...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 3 >nul

echo 🚀 Redémarrage IMMÉDIAT de l'application...
start "SERVEUR BACKEND" cmd /k "cd server && npm start"
timeout /t 3 >nul
start "CLIENT FRONTEND" cmd /k "cd client && npm run dev"

echo.
echo ✅ APPLICATION CORRIGÉE ET REDÉMARRÉE !
echo.
echo 🔍 TESTS IMMÉDIATS À FAIRE :
echo.
echo 1. Allez sur : http://localhost:5173/admin/cars
echo 2. Cliquez "Modifier" sur une voiture
echo 3. Modifiez l'année
echo 4. Vérifiez que la voiture ne disparaît PLUS
echo.
echo ✅ RÉSULTATS ATTENDUS :
echo    • Plus d'erreur "imageUrl is not defined"
echo    • Les voitures restent visibles
echo    • Les modifications fonctionnent
echo    • Logs détaillés pour diagnostic d'images
echo.
echo 📊 NOUVEAUX LOGS UTILES :
echo    "   URL tentée: http://localhost:5001/uploads/..."
echo    "   Source img actuelle: ..."
echo    "📊 [CAR-FORM] Analyse détaillée de l'objet image:"
echo.
pause 