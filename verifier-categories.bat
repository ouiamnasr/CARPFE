@echo off
echo 🗂️ Vérification des catégories - Diagnostic erreur 409

echo.
echo ===============================================
echo 🚨 ERREUR DÉTECTÉE
echo ===============================================
echo.
echo Erreur 409 (Conflict) sur la catégorie:
echo ID: 687d83ef3d554e996fdb5ca8
echo URL: /api/categories/687d83ef3d554e996fdb5ca8
echo.

echo ===============================================
echo 🔍 VÉRIFICATION DES CATÉGORIES EXISTANTES
echo ===============================================
echo.

echo Test de l'API des catégories...
echo.

node -e "
const axios = require('axios');
(async () => {
  try {
    console.log('📋 Test de toutes les catégories...');
    const response = await axios.get('http://localhost:5001/api/categories');
    console.log('✅ API des catégories fonctionne');
    console.log('');
    console.log('🗂️ Catégories disponibles:');
    response.data.data.forEach(cat => {
      console.log(\`• \${cat.name} (ID: \${cat._id})\`);
    });
    console.log('');
    
    // Test de la catégorie problématique
    const problemId = '687d83ef3d554e996fdb5ca8';
    console.log(\`🔍 Test de la catégorie problématique: \${problemId}\`);
    
    try {
      const problemResponse = await axios.get(\`http://localhost:5001/api/categories/\${problemId}\`);
      console.log('✅ Catégorie trouvée:', problemResponse.data);
    } catch (error) {
      console.log('❌ Erreur sur cette catégorie:', error.response?.status, error.response?.data?.message || error.message);
      console.log('');
      console.log('💡 SOLUTION:');
      console.log('Cette catégorie n\'existe pas ou a été supprimée.');
      console.log('Il faut changer la catégorie de votre BMW Q7.');
    }
    
  } catch (error) {
    console.log('❌ Erreur API catégories:', error.message);
  }
})();
"

echo.
echo ===============================================
echo 🔧 SOLUTION RECOMMANDÉE
echo ===============================================
echo.
echo Si la catégorie 687d83ef3d554e996fdb5ca8 n'existe pas:
echo.
echo 1. Identifiez une catégorie existante (ex: SUV)
echo 2. Mettez à jour votre BMW Q7 avec la bonne catégorie
echo 3. Ou créez la catégorie manquante
echo.

echo ===============================================
echo 📝 MISE À JOUR DE LA BMW Q7
echo ===============================================
echo.

echo Script pour mettre à jour la catégorie de la BMW Q7...
echo.

node -e "
const axios = require('axios');
(async () => {
  try {
    // Récupérer les catégories existantes
    const categoriesResponse = await axios.get('http://localhost:5001/api/categories');
    const categories = categoriesResponse.data.data;
    
    // Chercher une catégorie SUV
    const suvCategory = categories.find(cat => 
      cat.name.toLowerCase().includes('suv') || 
      cat.name.toLowerCase().includes('4x4') ||
      cat.name.toLowerCase().includes('tout-terrain')
    );
    
    if (suvCategory) {
      console.log(\`✅ Catégorie SUV trouvée: \${suvCategory.name} (ID: \${suvCategory._id})\`);
      console.log('');
      console.log('🔧 Mise à jour de la BMW Q7...');
      
      // Mettre à jour la BMW Q7
      const updateResponse = await axios.put('http://localhost:5001/api/cars/68803bea3aedfec304f35db3', {
        categorieId: suvCategory._id
      });
      
      console.log('✅ BMW Q7 mise à jour avec succès !');
      console.log(\`Nouvelle catégorie: \${suvCategory.name}\`);
      
    } else {
      console.log('❌ Aucune catégorie SUV trouvée');
      console.log('💡 Utilisez la première catégorie disponible:');
      if (categories.length > 0) {
        console.log(\`Catégorie par défaut: \${categories[0].name} (ID: \${categories[0]._id})\`);
      }
    }
    
  } catch (error) {
    console.log('❌ Erreur mise à jour:', error.response?.data?.message || error.message);
  }
})();
"

echo.
echo ===============================================
echo ✅ VÉRIFICATIONS FINALES
echo ===============================================
echo.
echo Après la mise à jour:
echo 1. Rafraîchissez votre page (Ctrl+F5)
echo 2. L'erreur 409 devrait disparaître
echo 3. Votre BMW Q7 devrait avoir la bonne catégorie
echo.

pause 