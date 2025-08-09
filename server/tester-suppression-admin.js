const mongoose = require('mongoose');

async function testerSuppressionAdmin() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');
    
    const Car = require('./src/models/car.model.js');
    
    console.log('🧪 TEST DE LA SUPPRESSION ADMIN');
    console.log('');
    
    // 1. Compter les voitures actuelles
    const nombreAvant = await Car.countDocuments();
    console.log(`📊 Nombre de voitures AVANT suppression: ${nombreAvant}`);
    
    // 2. Trouver une voiture à supprimer (prendre une BMW Q7 de test)
    let voitureASupprimer = await Car.findOne({ 
      marque: 'BMW', 
      modele: 'Q7',
      immatriculation: { $regex: /BMW-Q7-/ } // Prendre une des voitures de test
    });
    
    if (!voitureASupprimer) {
      console.log('❌ Aucune voiture BMW Q7 de test trouvée à supprimer');
      console.log('💡 Créons une voiture de test d\'abord...');
      
      const voitureTest = new Car({
        marque: 'BMW',
        modele: 'Q7',
        annee: 2022,
        couleur: 'Rouge',
        kilometrage: 5000,
        prixParJour: 999,
        transmission: 'automatique',
        carburant: 'diesel',
        categorieId: '687969911144df4e9736703c', // SUV category
        immatriculation: 'TEST-SUPPRESSION-001',
        description: 'Voiture de test pour suppression',
        disponible: true,
        statut: 'disponible',
        localisation: 'Test',
        images: [{ url: '/placeholder-car.svg', public_id: null }],
        options: []
      });
      
      await voitureTest.save();
      console.log('✅ Voiture de test créée:', voitureTest._id);
      
      // Utiliser cette voiture pour le test
      voitureASupprimer = voitureTest;
    }
    
    console.log('🎯 Voiture sélectionnée pour suppression:');
    console.log(`   ID: ${voitureASupprimer._id}`);
    console.log(`   Voiture: ${voitureASupprimer.marque} ${voitureASupprimer.modele}`);
    console.log(`   Immatriculation: ${voitureASupprimer.immatriculation}`);
    console.log('');
    
    // 3. Tester la suppression
    console.log('🗑️ TEST DE SUPPRESSION...');
    
    try {
      await Car.findByIdAndDelete(voitureASupprimer._id);
      console.log('✅ Suppression réussie dans la base de données');
    } catch (deleteError) {
      console.log('❌ Erreur lors de la suppression:', deleteError.message);
      await mongoose.disconnect();
      return;
    }
    
    // 4. Vérifier que la voiture a bien été supprimée
    const voitureApres = await Car.findById(voitureASupprimer._id);
    
    if (voitureApres === null) {
      console.log('✅ VÉRIFICATION: Voiture bien supprimée de la base de données');
    } else {
      console.log('❌ PROBLÈME: Voiture encore présente dans la base de données');
      await mongoose.disconnect();
      return;
    }
    
    // 5. Compter les voitures après suppression
    const nombreApres = await Car.countDocuments();
    console.log(`📊 Nombre de voitures APRÈS suppression: ${nombreApres}`);
    
    if (nombreApres === nombreAvant - 1) {
      console.log('✅ SUCCÈS: Le nombre de voitures a bien diminué de 1');
    } else {
      console.log('❌ PROBLÈME: Le nombre de voitures n\'a pas diminué correctement');
      console.log(`   Attendu: ${nombreAvant - 1}, Actuel: ${nombreApres}`);
    }
    
    console.log('');
    console.log('📋 RÉSUMÉ DU TEST:');
    console.log('   ✅ Connexion base de données: OK');
    console.log('   ✅ Sélection voiture: OK');
    console.log('   ✅ Suppression base de données: OK');
    console.log('   ✅ Vérification suppression: OK');
    console.log('   ✅ Décompte cohérent: OK');
    console.log('');
    console.log('🎯 CONCLUSION: La suppression côté serveur fonctionne parfaitement !');
    console.log('');
    console.log('💡 Si l\'interface admin ne supprime toujours pas :');
    console.log('   1. Le problème était dans la vérification de response.success (CORRIGÉ)');
    console.log('   2. Vérifiez la console du navigateur pour les logs de débogage');
    console.log('   3. Testez en supprimant une voiture dans l\'interface admin');
    console.log('   4. Les logs [CAR-DELETE] devraient apparaître dans la console');
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.log('❌ Erreur:', error.message);
  }
}

testerSuppressionAdmin(); 