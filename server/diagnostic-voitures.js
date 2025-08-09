const mongoose = require('mongoose');
const Car = require('./src/models/car.model');
const Category = require('./src/models/category.model');

async function diagnoseCars() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie\n');

    const cars = await Car.find().populate('categorieId', 'name');
    console.log(`🚗 ANALYSE DE ${cars.length} VOITURES\n`);

    // Analyser les prix
    console.log('💰 ANALYSE DES PRIX:');
    const prices = cars.map(c => c.prixParJour).filter(p => p);
    console.log(`- Min: ${Math.min(...prices)}€/jour`);
    console.log(`- Max: ${Math.max(...prices)}€/jour`);
    console.log(`- Moyenne: ${Math.round(prices.reduce((a,b) => a+b, 0) / prices.length)}€/jour`);
    
    const expensive = cars.filter(c => c.prixParJour > 200);
    console.log(`- Voitures > 200€: ${expensive.length}`);
    expensive.forEach(c => console.log(`  * ${c.marque} ${c.modele}: ${c.prixParJour}€`));

    // Analyser les années
    console.log('\n📅 ANALYSE DES ANNÉES:');
    const years = cars.map(c => c.annee).filter(y => y);
    console.log(`- Min: ${Math.min(...years)}`);
    console.log(`- Max: ${Math.max(...years)}`);
    
    const oldCars = cars.filter(c => c.annee < 2020);
    console.log(`- Voitures < 2020: ${oldCars.length}`);
    oldCars.forEach(c => console.log(`  * ${c.marque} ${c.modele}: ${c.annee}`));

    // Liste complète
    console.log('\n📋 LISTE COMPLÈTE:');
    cars.forEach((car, i) => {
      console.log(`${(i+1).toString().padStart(2, ' ')}. ${car.marque} ${car.modele} (${car.annee}) - ${car.prixParJour}€/jour - ${car.statut} - ${car.categorieId?.name || 'Sans catégorie'}`);
    });

    // Vérifier les filtres par défaut
    console.log('\n🔍 SIMULATION FILTRES PAR DÉFAUT:');
    console.log('Filtres anciens (0-200€, 2020-2024):');
    const oldFiltered = cars.filter(c => 
      c.prixParJour >= 0 && c.prixParJour <= 200 &&
      c.annee >= 2020 && c.annee <= 2024
    );
    console.log(`- Affichées: ${oldFiltered.length}/${cars.length}`);
    
    console.log('\nFiltres nouveaux (0-500€, 2010-2025):');
    const newFiltered = cars.filter(c => 
      c.prixParJour >= 0 && c.prixParJour <= 500 &&
      c.annee >= 2010 && c.annee <= 2025
    );
    console.log(`- Affichées: ${newFiltered.length}/${cars.length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

diagnoseCars(); 