require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./src/models/category.model');
const Car = require('./src/models/car.model');

// Mapping des anciennes catégories vers les nouvelles
const categoryMapping = {
  'sport': 'Sport',
  'luxe': 'Luxe', 
  'suv': 'SUV',
  'nascar': 'Sport', // NASCAR -> Sport
  'sedan': 'Berline', // Si il y en a
  'citadine': 'Citadine',
  'berline': 'Berline'
};

async function updateCarCategories() {
  try {
    console.log('🔌 Connexion à la base de données...');
    
    // Connexion à MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connexion à MongoDB réussie');

    console.log('\n🚗 === MISE À JOUR DES CATÉGORIES DE VOITURES ===\n');

    // Récupérer toutes les catégories nouvelles
    const categories = await Category.find();
    const categoryLookup = {};
    categories.forEach(cat => {
      categoryLookup[cat.name] = cat._id;
    });

    console.log('📂 Catégories disponibles:');
    Object.keys(categoryLookup).forEach(name => {
      console.log(`   - ${name}: ${categoryLookup[name]}`);
    });

    // Récupérer toutes les voitures
    const cars = await Car.find();
    console.log(`\n🔍 ${cars.length} voitures trouvées`);

    let updatedCount = 0;
    let assignedToSUV = 0;

    for (const car of cars) {
      let newCategoryId = null;
      let categoryName = '';

      // Essayer de déterminer la catégorie en fonction de différents critères
      if (car.categorieId) {
        // Si la voiture a déjà une catégorie (ObjectId), on essaie de la mapper
        const currentCategory = await Category.findById(car.categorieId);
        if (currentCategory && categoryLookup[currentCategory.name]) {
          newCategoryId = categoryLookup[currentCategory.name];
          categoryName = currentCategory.name;
        }
      }

      // Si pas trouvé, essayer de deviner selon le modèle/marque
      if (!newCategoryId) {
        const brand = car.marque?.toLowerCase() || '';
        const model = car.modele?.toLowerCase() || '';
        
        // Règles de mapping basées sur la marque et le modèle
        if (brand.includes('bmw') && (model.includes('m3') || model.includes('m5'))) {
          newCategoryId = categoryLookup['Sport'];
          categoryName = 'Sport';
        } else if (brand.includes('audi') && model.includes('q')) {
          newCategoryId = categoryLookup['SUV'];
          categoryName = 'SUV';
        } else if (brand.includes('mercedes') || brand.includes('bmw') || brand.includes('audi')) {
          newCategoryId = categoryLookup['Luxe'];
          categoryName = 'Luxe';
        } else if (model.includes('suv') || model.includes('q7') || model.includes('x5')) {
          newCategoryId = categoryLookup['SUV'];
          categoryName = 'SUV';
        } else if (model.includes('sport') || model.includes('rs') || model.includes('m3')) {
          newCategoryId = categoryLookup['Sport'];
          categoryName = 'Sport';
        } else {
          // Par défaut, assigner à SUV (catégorie populaire)
          newCategoryId = categoryLookup['SUV'];
          categoryName = 'SUV';
          assignedToSUV++;
        }
      }

      // Mettre à jour la voiture
      await Car.findByIdAndUpdate(car._id, {
        categorieId: newCategoryId
      });

      console.log(`✅ ${car.marque} ${car.modele} -> ${categoryName}`);
      updatedCount++;
    }

    console.log(`\n📊 === RÉSULTATS ===`);
    console.log(`✅ ${updatedCount} voitures mises à jour`);
    console.log(`📋 ${assignedToSUV} voitures assignées à SUV par défaut`);

    // Vérification finale
    console.log('\n🔍 Vérification finale...');
    for (const categoryName of Object.keys(categoryLookup)) {
      const count = await Car.countDocuments({ categorieId: categoryLookup[categoryName] });
      console.log(`   ${categoryName}: ${count} voiture(s)`);
    }

  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour:', error);
  } finally {
    console.log('\n🔌 Fermeture de la connexion...');
    await mongoose.connection.close();
    console.log('✅ Connexion fermée');
  }
}

// Exécuter le script
updateCarCategories(); 