@echo off
echo 🔧 Correction du démarrage du client frontend

echo.
echo ================================
echo 1. Navigation vers le dossier client
echo ================================
cd client

echo.
echo ================================
echo 2. Vérification des dépendances
echo ================================
if not exist node_modules (
    echo ⚠️ node_modules manquant - installation en cours...
    npm install
) else (
    echo ✅ node_modules présent
)

echo.
echo ================================
echo 3. Vérification des fichiers critiques
echo ================================
if exist src\utils\axiosConfig.js (
    echo ✅ axiosConfig.js trouvé dans utils
) else (
    echo ❌ axiosConfig.js manquant dans utils
)

if exist src\services\api.simple.js (
    echo ✅ api.simple.js trouvé
) else (
    echo ❌ api.simple.js manquant
)

echo.
echo ================================
echo 4. Test de démarrage du client
echo ================================
echo Démarrage de Vite en mode développement...
timeout /t 2 /nobreak > nul

npm run dev

echo.
echo ================================
echo ✅ Correction terminée !
echo ================================
echo.
echo Le client devrait maintenant démarrer sur http://localhost:5173
echo.
echo Pages de test disponibles :
echo • /payment-simple/[ID_RESERVATION]
echo • /payment-complete-simple
echo.
pause 