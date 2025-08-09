@echo off
echo 🔄 Rafraîchissement Frontend - Affichage des voitures

echo.
echo ===============================================
echo 🚗 PROBLÈME: BMW Q7 invisible dans le frontend
echo ===============================================
echo.

echo Redémarrage complet du frontend...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak > nul

cd client
start "Frontend Cars" cmd /k "npm run dev -- --force"

echo.
echo ===============================================
echo 📋 INSTRUCTIONS IMPORTANTES
echo ===============================================
echo.
echo 1. Attendez 10 secondes que le client démarre
echo 2. Quand la page s'ouvre automatiquement:
echo    • Appuyez sur Ctrl+Shift+R (vider cache complet)
echo    • Ou F12 puis clic droit sur Actualiser > "Vider le cache..."
echo.
echo 3. Allez sur la page "Véhicules" ou "Cars"
echo 4. Vérifiez si BMW Q7 apparaît maintenant
echo.
echo 5. Si pas visible, vérifiez:
echo    • Pas de filtres actifs (prix, marque, etc.)
echo    • Catégorie "SUV" ou similaire sélectionnée
echo    • Barre de recherche vide
echo.

timeout /t 10 /nobreak > nul

echo 🌐 Ouverture automatique avec cache vidé...
start "Chrome Clean" chrome.exe --new-window --incognito http://localhost:5173
start "Firefox Clean" firefox.exe -private-window http://localhost:5173 2>nul
start http://localhost:5173

echo.
echo ===============================================
echo ✅ VÉRIFICATIONS À FAIRE
echo ===============================================
echo.
echo Dans la page des voitures, cherchez:
echo • BMW Q7 (2022)
echo • Prix: 2222€/jour  
echo • Couleur: Gris
echo • Transmission: Manuelle
echo • Immatriculation: TOY-aaaa-CAM
echo.
echo Si toujours invisible:
echo 1. Ouvrez F12 (DevTools)
echo 2. Onglet Console - cherchez des erreurs
echo 3. Onglet Network - vérifiez l'appel API /cars
echo 4. Vérifiez que l'API retourne bien la BMW
echo.

pause 