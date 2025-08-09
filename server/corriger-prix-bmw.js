const mongoose = require('mongoose');
const Car = require('./src/models/car.model');

async function correctBMWPrices() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');

    // Trouver les BMW Q7 avec des prix anormaux
    const expensiveBMWs = await Car.find({
      marque: 'BMW',
      modele: 'Q7',
      prixParJour: { $gt: 1000 } // Prix supérieur à 1000€
    });

    console.log(`🔍 BMW Q7 trouvées avec prix > 1000€: ${expensiveBMWs.length}`);

    for (const car of expensiveBMWs) {
      console.log(`📝 Correction de ${car.marque} ${car.modele} (${car._id})`);
      console.log(`   Ancien prix: ${car.prixParJour}€/jour`);
      
      // Corriger le prix à un montant raisonnable pour un BMW Q7
      const newPrice = 150; // Prix raisonnable pour un BMW Q7
      
      await Car.findByIdAndUpdate(car._id, {
        prixParJour: newPrice
      });
      
      console.log(`   Nouveau prix: ${newPrice}€/jour`);
    }

    // Vérifier le résultat
    const correctedCars = await Car.find({
      marque: 'BMW',
      modele: 'Q7'
    });

    console.log('\n✅ CORRECTION TERMINÉE');
    console.log('BMW Q7 après correction:');
    correctedCars.forEach(car => {
      console.log(`- ${car.marque} ${car.modele}: ${car.prixParJour}€/jour`);
    });

    // Statistiques finales
    const allCars = await Car.find();
    const prices = allCars.map(c => c.prixParJour);
    console.log(`\n📊 NOUVELLES STATISTIQUES (${allCars.length} voitures):`);
    console.log(`- Prix min: ${Math.min(...prices)}€/jour`);
    console.log(`- Prix max: ${Math.max(...prices)}€/jour`);
    console.log(`- Voitures > 200€: ${allCars.filter(c => c.prixParJour > 200).length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

correctBMWPrices(); 