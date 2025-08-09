@echo off
echo 🔧 Diagnostic - Voitures invisibles côté Admin

echo.
echo ===============================================
echo 🚨 PROBLÈME IDENTIFIÉ
echo ===============================================
echo.
echo • ✅ Voitures visibles côté UTILISATEUR
echo • ❌ Voitures invisibles côté ADMIN
echo • Voiture concernée: BMW Q7 (ID: 68803bea3aedfec304f35db3)
echo.

echo ===============================================
echo 🔍 DIAGNOSTIC DES APIS ADMIN
echo ===============================================
echo.

echo Test de l'API admin des voitures...
echo.

node -e "
const axios = require('axios');
(async () => {
  try {
    console.log('🔍 Test API utilisateur: /api/cars');
    const userResponse = await axios.get('http://localhost:5001/api/cars');
    console.log(\`✅ API User: \${userResponse.data.data.length} voitures trouvées\`);
    
    const bmwUser = userResponse.data.data.find(car => car.marque === 'BMW' && car.modele === 'Q7');
    if (bmwUser) {
      console.log('✅ BMW Q7 trouvée côté user');
    } else {
      console.log('❌ BMW Q7 non trouvée côté user');
    }
    console.log('');
    
    console.log('🔍 Test API admin: /api/admin/cars');
    try {
      const adminResponse = await axios.get('http://localhost:5001/api/admin/cars');
      console.log(\`✅ API Admin: \${adminResponse.data.data.length} voitures trouvées\`);
      
      const bmwAdmin = adminResponse.data.data.find(car => car.marque === 'BMW' && car.modele === 'Q7');
      if (bmwAdmin) {
        console.log('✅ BMW Q7 trouvée côté admin');
      } else {
        console.log('❌ BMW Q7 non trouvée côté admin');
        console.log('');
        console.log('💡 PROBLÈME: L\'API admin ne retourne pas la BMW Q7');
      }
    } catch (adminError) {
      console.log('❌ Erreur API admin:', adminError.response?.status, adminError.response?.data?.message || adminError.message);
      console.log('');
      console.log('💡 PROBLÈME: L\'API admin a un problème');
    }
    
    console.log('');
    console.log('📊 Comparaison des APIs:');
    console.log(\`User API: \${userResponse.data.data.length} voitures\`);
    try {
      const adminResponse = await axios.get('http://localhost:5001/api/admin/cars');
      console.log(\`Admin API: \${adminResponse.data.data.length} voitures\`);
      
      if (userResponse.data.data.length !== adminResponse.data.data.length) {
        console.log('⚠️  Les APIs retournent un nombre différent de voitures !');
      }
    } catch (e) {
      console.log('Admin API: Erreur');
    }
    
  } catch (error) {
    console.log('❌ Erreur générale:', error.message);
  }
})();
"

echo.
echo ===============================================
echo 🔄 RAFRAÎCHISSEMENT CACHE ADMIN
echo ===============================================
echo.

echo Vidage du cache spécifique admin...
echo.
echo 1. Fermeture des onglets admin
echo 2. Redémarrage du frontend
echo 3. Ouverture en navigation privée
echo.

taskkill /F /IM chrome.exe 2>nul
taskkill /F /IM firefox.exe 2>nul
taskkill /F /IM msedge.exe 2>nul

echo Redémarrage du client frontend...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak > nul

cd client
start "Frontend Admin" cmd /k "npm run dev -- --force"

echo.
echo ===============================================
echo 🧪 TESTS À EFFECTUER
echo ===============================================
echo.
echo Après le redémarrage:
echo.
echo 1. Allez sur http://localhost:5173/admin
echo 2. Connectez-vous en tant qu'admin
echo 3. Naviguez vers "Gestion des voitures"
echo 4. Appuyez sur Ctrl+F5 (vider cache)
echo 5. Cherchez votre BMW Q7
echo.
echo Si toujours invisible:
echo 6. Appuyez sur F12 (DevTools)
echo 7. Onglet Network
echo 8. Rechargez la page
echo 9. Vérifiez l'appel API /api/admin/cars
echo.

timeout /t 10 /nobreak > nul

echo 🌐 Ouverture en navigation privée...
start chrome.exe --new-window --incognito http://localhost:5173/admin
start firefox.exe -private-window http://localhost:5173/admin 2>nul

echo.
echo ===============================================
echo 🔧 SOLUTIONS SUPPLÉMENTAIRES
echo ===============================================
echo.
echo Si le problème persiste:
echo.
echo 1. CACHE SPÉCIFIQUE ADMIN:
echo    • Vider le localStorage admin
echo    • Déconnexion/reconnexion admin
echo.
echo 2. PERMISSIONS:
echo    • Vérifier que votre user est bien admin
echo    • Vérifier les droits sur l'API admin
echo.
echo 3. FILTRES ADMIN:
echo    • Vérifier qu'aucun filtre n'est actif
echo    • Vérifier les paramètres d'affichage
echo.
echo 4. API DIFFÉRENTE:
echo    • L'admin utilise peut-être /api/admin/cars
echo    • L'user utilise /api/cars
echo    • Vérifier que les deux retournent les mêmes données
echo.

pause 