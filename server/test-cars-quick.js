const mongoose = require('mongoose');
const Car = require('./src/models/car.model');
const Category = require('./src/models/category.model');

async function testCarsAPI() {
  try {
    // Connexion à MongoDB
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion à MongoDB réussie');

    // Vérifier les voitures existantes
    const carsCount = await Car.countDocuments();
    console.log(`📊 Nombre de voitures existantes: ${carsCount}`);

    // Vérifier les catégories
    const categories = await Category.find();
    console.log(`📂 Catégories disponibles: ${categories.length}`);
    categories.forEach(cat => console.log(`  - ${cat.name} (${cat._id})`));

    if (carsCount < 5) {
      console.log('🚗 Ajout de quelques voitures de test...');
      
      // Utiliser la première catégorie disponible
      const defaultCategory = categories[0];
      
      const testCars = [
        {
          marque: 'BMW',
          modele: 'X3',
          annee: 2023,
          couleur: 'Blanc',
          kilometrage: 15000,
          prixParJour: 89,
          transmission: 'automatique',
          carburant: 'essence',
          categorieId: defaultCategory._id,
          immatriculation: `TEST-${Date.now()}-1`,
          description: 'BMW X3 élégant et performant',
          localisation: 'Montréal Centre',
          statut: 'disponible',
          images: [{
            url: '/placeholder-car.svg',
            public_id: null
          }]
        },
        {
          marque: 'Audi',
          modele: 'A4',
          annee: 2022,
          couleur: 'Noir',
          kilometrage: 25000,
          prixParJour: 75,
          transmission: 'automatique',
          carburant: 'essence',
          categorieId: defaultCategory._id,
          immatriculation: `TEST-${Date.now()}-2`,
          description: 'Audi A4 confortable et luxueuse',
          localisation: 'Montréal Centre',
          statut: 'disponible',
          images: [{
            url: '/placeholder-car.svg',
            public_id: null
          }]
        }
      ];

      for (const carData of testCars) {
        const car = new Car(carData);
        await car.save();
        console.log(`✅ Voiture ajoutée: ${car.marque} ${car.modele}`);
      }
    }

    // Vérifier le total après ajout
    const finalCount = await Car.countDocuments();
    console.log(`🎯 Total final: ${finalCount} voitures`);

    // Lister quelques voitures
    const someCars = await Car.find().limit(5).populate('categorieId', 'name');
    console.log('📋 Exemple de voitures:');
    someCars.forEach(car => {
      console.log(`  - ${car.marque} ${car.modele} (${car.statut}) - ${car.categorieId?.name || 'Sans catégorie'}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

testCarsAPI(); 