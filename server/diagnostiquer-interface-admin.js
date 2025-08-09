const mongoose = require('mongoose');
const axios = require('axios');

async function diagnostiquerInterfaceAdmin() {
  console.log('🔍 DIAGNOSTIC COMPLET - INTERFACE ADMIN');
  console.log('=====================================');
  console.log('');

  // 1. Test base de données
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ 1. Connexion MongoDB: RÉUSSIE');
    
    const Car = require('./src/models/car.model.js');
    const count = await Car.countDocuments();
    console.log(`✅ 2. Voitures en base: ${count} voitures`);
    
    if (count > 0) {
      const sampleCars = await Car.find().limit(3).select('marque modele immatriculation statut');
      console.log('📋 Échantillon de voitures:');
      sampleCars.forEach((car, index) => {
        console.log(`   ${index + 1}. ${car.marque} ${car.modele} (${car.immatriculation}) - ${car.statut}`);
      });
    }
    console.log('');
    
  } catch (dbError) {
    console.log('❌ 1. Connexion MongoDB: ÉCHEC');
    console.log('   Erreur:', dbError.message);
    console.log('');
    await mongoose.disconnect();
    return;
  }

  // 2. Test serveur backend
  console.log('🔍 3. Test Serveur Backend...');
  let backendOk = false;
  
  try {
    // Tester si le serveur répond
    const response = await axios.get('http://localhost:5001/api/cars', {
      timeout: 5000
    });
    
    console.log('✅ 3. Serveur Backend: RÉPOND');
    console.log(`✅ 4. API Response Status: ${response.status}`);
    console.log(`✅ 5. API Response Success: ${response.data?.success}`);
    console.log(`✅ 6. Nombre voitures API: ${response.data?.data?.length || 0}`);
    
    if (response.data?.data?.length > 0) {
      console.log('📋 Premières voitures de l\'API:');
      response.data.data.slice(0, 3).forEach((car, index) => {
        console.log(`   ${index + 1}. ${car.marque || car.brand} ${car.modele || car.model} - ${car.statut || car.status}`);
      });
    }
    
    backendOk = true;
    
  } catch (apiError) {
    console.log('❌ 3. Serveur Backend: NE RÉPOND PAS');
    console.log('   Erreur:', apiError.message);
    
    if (apiError.code === 'ECONNREFUSED') {
      console.log('   💡 Le serveur n\'est pas démarré sur le port 5001');
      console.log('   💡 Solution: Exécutez "npm start" dans le dossier server');
    }
  }
  console.log('');

  // 3. Test structure de réponse
  if (backendOk) {
    console.log('🔍 7. Test Structure de Réponse...');
    try {
      const response = await axios.get('http://localhost:5001/api/cars');
      const responseStructure = {
        hasSuccess: response.data.hasOwnProperty('success'),
        hasData: response.data.hasOwnProperty('data'),
        successValue: response.data.success,
        dataType: typeof response.data.data,
        dataIsArray: Array.isArray(response.data.data),
        dataLength: response.data.data ? response.data.data.length : 0
      };
      
      console.log('📊 Structure de la réponse API:');
      console.log('   success présent:', responseStructure.hasSuccess ? '✅' : '❌');
      console.log('   data présent:', responseStructure.hasData ? '✅' : '❌');
      console.log('   success = true:', responseStructure.successValue ? '✅' : '❌');
      console.log('   data est un array:', responseStructure.dataIsArray ? '✅' : '❌');
      console.log('   nombre d\'éléments:', responseStructure.dataLength);
      
      // Vérifier si nos corrections sont correctes
      if (responseStructure.hasSuccess && responseStructure.successValue && responseStructure.dataIsArray) {
        console.log('✅ 8. Structure API: CORRECTE pour nos corrections');
      } else {
        console.log('❌ 8. Structure API: PROBLÉMATIQUE');
        console.log('   🔧 Nos corrections vérifient response.success, mais:');
        if (!responseStructure.hasSuccess) console.log('      - La propriété "success" n\'existe pas');
        if (!responseStructure.successValue) console.log('      - La propriété "success" est false');
        if (!responseStructure.dataIsArray) console.log('      - La propriété "data" n\'est pas un array');
      }
      
    } catch (structureError) {
      console.log('❌ 7. Test Structure: ÉCHEC');
      console.log('   Erreur:', structureError.message);
    }
  }
  
  console.log('');
  console.log('🎯 RÉSUMÉ DU DIAGNOSTIC:');
  console.log('========================');
  
  // Résumé des problèmes potentiels
  const problems = [];
  
  if (!backendOk) {
    problems.push('Le serveur backend ne répond pas');
  }
  
  if (problems.length === 0) {
    console.log('✅ Aucun problème détecté côté backend');
    console.log('');
    console.log('💡 PROCHAINES ÉTAPES:');
    console.log('1. Vérifiez la console du navigateur (F12)');
    console.log('2. Recherchez les logs [CAR-LIST] dans la console');
    console.log('3. Si les logs n\'apparaissent pas: problème de cache');
    console.log('4. Solution: Ctrl+F5 ou navigation privée');
    console.log('');
    console.log('🔧 ACTIONS À TESTER:');
    console.log('1. Ouvrez l\'interface admin: http://localhost:5173/admin/cars');
    console.log('2. Ouvrez la console du navigateur (F12)');
    console.log('3. Actualisez la page');
    console.log('4. Vérifiez si vous voyez les logs [CAR-LIST]');
    
  } else {
    console.log('❌ Problèmes détectés:');
    problems.forEach((problem, index) => {
      console.log(`   ${index + 1}. ${problem}`);
    });
    
    console.log('');
    console.log('🔧 SOLUTIONS:');
    if (!backendOk) {
      console.log('1. Démarrez le serveur backend:');
      console.log('   cd server');
      console.log('   npm start');
      console.log('');
      console.log('2. Vérifiez que MongoDB est en cours d\'exécution');
      console.log('');
      console.log('3. Vérifiez les variables d\'environnement dans server/.env');
    }
  }
  
  await mongoose.disconnect();
}

// Gestion des erreurs globales
process.on('unhandledRejection', (error) => {
  console.log('❌ Erreur non gérée:', error.message);
  process.exit(1);
});

diagnostiquerInterfaceAdmin().catch(error => {
  console.log('❌ Erreur générale:', error.message);
  process.exit(1);
}); 