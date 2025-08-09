const mongoose = require('mongoose');
const Category = require('./src/models/category.model');
const Car = require('./src/models/car.model');
require('./src/config/db');

async function testCategories() {
  try {
    console.log('🔍 Test des catégories...');
    
    // Récupérer toutes les catégories
    const categories = await Category.find();
    console.log(`📊 Trouvé ${categories.length} catégories`);
    
    categories.forEach((cat, index) => {
      console.log(`${index + 1}. ID: ${cat._id}, Nom: ${cat.name}, Description: ${cat.description}`);
    });

    // Tester les voitures avec leurs catégories
    console.log('\n🔍 Test des voitures avec catégories...');
    const cars = await Car.find().populate('categorieId').limit(5);
    
    console.log(`📊 Trouvé ${cars.length} voitures`);
    
    cars.forEach((car, index) => {
      console.log(`${index + 1}. ${car.marque} ${car.modele} (${car.annee})`);
      console.log(`   - Catégorie ID: ${car.categorieId}`);
      console.log(`   - Catégorie Nom: ${car.categorieId?.name || 'N/A'}`);
      console.log(`   - Carburant: ${car.carburant}`);
      console.log(`   - Transmission: ${car.transmission}`);
      console.log(`   - Images: ${car.images?.length || 0} images`);
      if (car.images && car.images.length > 0) {
        console.log(`   - Première image: ${car.images[0]?.url || 'Pas d\'URL'}`);
      }
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    mongoose.connection.close();
  }
}

testCategories(); 