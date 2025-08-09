require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./src/models/category.model');
const Car = require('./src/models/car.model');

async function checkCategories() {
  try {
    console.log('🔌 Connexion à la base de données...');
    
    // Connexion à MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connexion à MongoDB réussie');

    console.log('\n🗂️ === VERIFICATION DES CATEGORIES ===\n');
    
    // Récupérer toutes les catégories
    const categories = await Category.find().sort({ name: 1 });
    
    if (categories.length === 0) {
      console.log('❌ Aucune catégorie trouvée dans la base de données');
      console.log('💡 Conseil: Exécutez le script insert-categories.js pour créer les catégories');
    } else {
      console.log(`📊 ${categories.length} catégories trouvées:\n`);
      
      for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        
        // Compter le nombre de voitures dans cette catégorie
        const carCount = await Car.countDocuments({ categorieId: category._id });
        
        console.log(`${i + 1}. 📂 ${category.name}`);
        console.log(`   📋 Description: ${category.description}`);
        console.log(`   🔗 Slug: ${category.slug}`);
        console.log(`   📍 ID: ${category._id}`);
        console.log(`   ✅ Actif: ${category.active ? 'Oui' : 'Non'}`);
        console.log(`   🚗 Voitures: ${carCount}`);
        console.log(`   📅 Créé le: ${category.createdAt.toLocaleDateString('fr-FR')}`);
        console.log('');
      }
    }

    // Vérifier s'il y a des voitures sans catégorie
    console.log('🔍 Vérification des voitures sans catégorie...');
    const carsWithoutCategory = await Car.find({ 
      $or: [
        { categorieId: null },
        { categorieId: { $exists: false } }
      ]
    });

    if (carsWithoutCategory.length > 0) {
      console.log(`⚠️ ${carsWithoutCategory.length} voitures sans catégorie trouvées:`);
      carsWithoutCategory.forEach(car => {
        console.log(`   - ${car.marque} ${car.modele} (${car._id})`);
      });
    } else {
      console.log('✅ Toutes les voitures ont une catégorie assignée');
    }

    // Vérifier s'il y a des catégories vides
    console.log('\n📊 Statistiques par catégorie:');
    for (const category of categories) {
      const carCount = await Car.countDocuments({ categorieId: category._id });
      const status = carCount === 0 ? '⚠️ Vide' : `✅ ${carCount} voiture(s)`;
      console.log(`   ${category.name}: ${status}`);
    }

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    console.log('\n🔌 Fermeture de la connexion...');
    await mongoose.connection.close();
    console.log('✅ Connexion fermée');
  }
}

// Exécuter le script
checkCategories(); 