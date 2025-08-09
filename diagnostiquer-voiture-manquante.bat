@echo off
echo 🚗 Diagnostic - Voiture manquante dans le frontend

echo.
echo ===============================================
echo 🔍 DIAGNOSTIC DE LA VOITURE BMW Q7
echo ===============================================
echo.
echo Voiture créée: BMW Q7 (ID: 68803bea3aedfec304f35db3)
echo Problème: Visible en base mais pas dans le frontend
echo.

echo ===============================================
echo 🔧 VÉRIFICATION DE L'API BACKEND
echo ===============================================
echo.

echo Test de l'API des voitures...
timeout /t 3 /nobreak > nul

curl -s http://localhost:5001/api/cars | findstr "BMW" || (
    echo ❌ API des voitures ne répond pas ou BMW pas trouvée
    echo.
    echo Test de l'API de base...
    curl -s http://localhost:5001/api/cars
)

echo.
echo ===============================================
echo 🔄 RAFRAÎCHISSEMENT DU FRONTEND
echo ===============================================
echo.

echo Le problème peut être:
echo • Cache du navigateur
echo • Frontend qui ne se met pas à jour
echo • Filtres actifs qui cachent la voiture
echo • Problème de catégorie
echo.

echo Solutions:
echo 1. Vider le cache du navigateur (Ctrl+F5)
echo 2. Redémarrer le client frontend
echo 3. Vérifier les filtres de recherche
echo.

echo Redémarrage du client frontend...
taskkill /F /IM node.exe 2>nul

cd client
start "Frontend Client" cmd /k "npm run dev"

echo.
echo ===============================================
echo 🧪 INSTRUCTIONS DE TEST
echo ===============================================
echo.
echo 1. Attendez 5 secondes que le client démarre
echo 2. Allez sur http://localhost:5173
echo 3. Naviguez vers la page des voitures
echo 4. Videz le cache (Ctrl+F5)
echo 5. Cherchez "BMW" ou "Q7"
echo.

echo Si la voiture n'apparaît toujours pas:
echo • Vérifiez que la catégorie existe
echo • Vérifiez les filtres actifs
echo • Rechargez la page complètement
echo.

timeout /t 5 /nobreak > nul

echo 🌐 Ouverture automatique...
start http://localhost:5173

echo.
echo ===============================================
echo ✅ SOLUTIONS SUPPLÉMENTAIRES
echo ===============================================
echo.
echo Si le problème persiste:
echo.
echo 1. Vérifiez la catégorie de la voiture:
echo    categorieId: 687d83ef3d554e996fdb5ca8
echo.
echo 2. Vérifiez que cette catégorie existe dans la base
echo.
echo 3. Rafraîchissez la page des voitures
echo.
echo 4. Désactivez tous les filtres de recherche
echo.
echo 5. Vérifiez la console du navigateur pour erreurs
echo.

pause 