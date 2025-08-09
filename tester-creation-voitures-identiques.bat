@echo off
echo 🧪 Test - Création de voitures identiques

echo.
echo ===============================================
echo 🎯 TEST : VOITURES IDENTIQUES AVEC IMMATRICULATIONS DIFFÉRENTES
echo ===============================================
echo.
echo Ce test va vérifier que vous pouvez créer:
echo ✅ Plusieurs BMW Q7 2022 identiques avec immatriculations différentes
echo ❌ MAIS PAS avec la même immatriculation
echo.

echo ===============================================
echo 🔍 ÉTAPE 1 : Suppression des BMW Q7 existantes
echo ===============================================
echo.

node -e "
const mongoose = require('mongoose');

async function nettoyerBMWQ7() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');
    
    const Car = require('./server/src/models/car.model.js');
    
    // Supprimer toutes les BMW Q7 existantes pour un test propre
    const resultat = await Car.deleteMany({ 
      marque: { \$regex: /BMW/i }, 
      modele: { \$regex: /Q7/i } 
    });
    
    console.log(\`🗑️ \${resultat.deletedCount} BMW Q7 supprimées pour test propre\`);
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.log('❌ Erreur:', error.message);
  }
}

nettoyerBMWQ7();
"

echo.
echo ===============================================
echo 🧪 ÉTAPE 2 : Test création voitures IDENTIQUES
echo ===============================================
echo.

node -e "
const mongoose = require('mongoose');

async function testerVoituresIdentiques() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');
    
    const Car = require('./server/src/models/car.model.js');
    
    // Données IDENTIQUES pour toutes les voitures
    const donnéesDeBase = {
      marque: 'BMW',
      modele: 'Q7',
      annee: 2022,
      couleur: 'Gris',
      kilometrage: 8264,
      prixParJour: 2222,
      transmission: 'manuelle',
      carburant: 'diesel',
      categorieId: '687969911144df4e97367048', // ID catégorie SUV
      description: 'BMW Q7 identique pour test',
      disponible: true,
      statut: 'disponible',
      localisation: 'Strasbourg',
      images: [{ url: '/placeholder-car.svg', public_id: null }],
      options: []
    };
    
    // TEST 1 : Créer BMW Q7 #1
    console.log('');
    console.log('🚗 TEST 1 : Création BMW Q7 #1...');
    try {
      const bmw1 = new Car({
        ...donnéesDeBase,
        immatriculation: 'BMW-Q7-001'
      });
      await bmw1.save();
      console.log('✅ BMW Q7 #1 créée avec succès (BMW-Q7-001)');
    } catch (error) {
      console.log('❌ Erreur BMW Q7 #1:', error.message);
    }
    
    // TEST 2 : Créer BMW Q7 #2 (IDENTIQUE sauf immatriculation)
    console.log('');
    console.log('🚗 TEST 2 : Création BMW Q7 #2 (identique, immatriculation différente)...');
    try {
      const bmw2 = new Car({
        ...donnéesDeBase,
        immatriculation: 'BMW-Q7-002'
      });
      await bmw2.save();
      console.log('✅ BMW Q7 #2 créée avec succès (BMW-Q7-002)');
    } catch (error) {
      console.log('❌ Erreur BMW Q7 #2:', error.message);
    }
    
    // TEST 3 : Créer BMW Q7 #3 (IDENTIQUE sauf immatriculation)
    console.log('');
    console.log('🚗 TEST 3 : Création BMW Q7 #3 (identique, immatriculation différente)...');
    try {
      const bmw3 = new Car({
        ...donnéesDeBase,
        immatriculation: 'BMW-Q7-003'
      });
      await bmw3.save();
      console.log('✅ BMW Q7 #3 créée avec succès (BMW-Q7-003)');
    } catch (error) {
      console.log('❌ Erreur BMW Q7 #3:', error.message);
    }
    
    // TEST 4 : Essayer de créer BMW Q7 avec MÊME immatriculation que #1
    console.log('');
    console.log('🚗 TEST 4 : Tentative création BMW Q7 avec MÊME immatriculation (BMW-Q7-001)...');
    try {
      const bmwDuplicate = new Car({
        ...donnéesDeBase,
        immatriculation: 'BMW-Q7-001' // MÊME que la première !
      });
      await bmwDuplicate.save();
      console.log('❌ PROBLÈME : BMW Q7 en doublon créée ! (ne devrait pas arriver)');
    } catch (error) {
      if (error.code === 11000) {
        console.log('✅ PARFAIT : Erreur de doublon détectée (attendu)');
        console.log('   Message d\'erreur:', error.message);
      } else {
        console.log('❌ Erreur inattendue:', error.message);
      }
    }
    
    // VÉRIFICATION FINALE
    console.log('');
    console.log('📊 VÉRIFICATION FINALE :');
    const bmwQ7s = await Car.find({ 
      marque: { \$regex: /BMW/i }, 
      modele: { \$regex: /Q7/i } 
    });
    
    console.log(\`Total BMW Q7 créées: \${bmwQ7s.length}\`);
    bmwQ7s.forEach((car, index) => {
      console.log(\`  BMW Q7 #\${index + 1}: \${car.immatriculation} - \${car.marque} \${car.modele} (\${car.prixParJour}€/jour)\`);
    });
    
    if (bmwQ7s.length === 3) {
      console.log('');
      console.log('🎉 TEST RÉUSSI !');
      console.log('✅ 3 BMW Q7 identiques créées avec immatriculations différentes');
      console.log('✅ Duplication d\'immatriculation empêchée');
    } else {
      console.log('');
      console.log('⚠️ Résultat inattendu');
    }
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.log('❌ Erreur:', error.message);
  }
}

testerVoituresIdentiques();
"

echo.
echo ===============================================
echo ✅ RÉSULTAT ATTENDU
echo ===============================================
echo.
echo Si le système fonctionne correctement:
echo.
echo ✅ BMW Q7 #1 créée avec BMW-Q7-001
echo ✅ BMW Q7 #2 créée avec BMW-Q7-002  
echo ✅ BMW Q7 #3 créée avec BMW-Q7-003
echo ❌ BMW Q7 en doublon REJETÉE (même immatriculation)
echo.
echo 📊 Total: 3 BMW Q7 identiques (sauf immatriculation)
echo.

pause 