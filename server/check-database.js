const mongoose = require('mongoose');
const Car = require('./src/models/car.model');

async function checkDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion à la base de données réussie');
    
    const carCount = await Car.countDocuments();
    console.log(`📊 Nombre de voitures dans la base: ${carCount}`);
    
    if (carCount > 0) {
      const cars = await Car.find().select('marque modele statut');
      console.log('🚗 Voitures disponibles:');
      cars.forEach(car => {
        console.log(`  - ${car.marque} ${car.modele} (${car.statut})`);
      });
    } else {
      console.log('⚠️  Aucune voiture trouvée dans la base de données');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

checkDatabase(); 