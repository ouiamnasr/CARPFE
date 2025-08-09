require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./src/models/category.model');

// Catégories complètes pour une application de location de voitures
const categories = [
  {
    name: 'Citadine',
    description: 'Voitures compactes et économiques, parfaites pour la ville et les courts trajets',
    slug: 'citadine',
    icon: {
      url: '/images/categories/citadine.png',
      public_id: 'categories/citadine'
    },
    active: true
  },
  {
    name: 'Berline',
    description: 'Voitures confortables et spacieuses pour les trajets moyens et longs',
    slug: 'berline',
    icon: {
      url: '/images/categories/berline.png',
      public_id: 'categories/berline'
    },
    active: true
  },
  {
    name: 'SUV',
    description: 'Véhicules utilitaires sport, spacieux et polyvalents pour toute la famille',
    slug: 'suv',
    icon: {
      url: '/images/categories/suv.png',
      public_id: 'categories/suv'
    },
    active: true
  },
  {
    name: 'Luxe',
    description: 'Voitures de luxe haut de gamme pour une expérience de conduite premium',
    slug: 'luxe',
    icon: {
      url: '/images/categories/luxe.png',
      public_id: 'categories/luxe'
    },
    active: true
  },
  {
    name: 'Sport',
    description: 'Voitures de sport haute performance pour les amateurs de sensations',
    slug: 'sport',
    icon: {
      url: '/images/categories/sport.png',
      public_id: 'categories/sport'
    },
    active: true
  },
  {
    name: 'Électrique',
    description: 'Véhicules électriques écologiques et modernes',
    slug: 'electrique',
    icon: {
      url: '/images/categories/electrique.png',
      public_id: 'categories/electrique'
    },
    active: true
  },
  {
    name: 'Break',
    description: 'Voitures familiales avec grand espace de chargement',
    slug: 'break',
    icon: {
      url: '/images/categories/break.png',
      public_id: 'categories/break'
    },
    active: true
  },
  {
    name: 'Cabriolet',
    description: 'Voitures décapotables pour profiter du soleil et du grand air',
    slug: 'cabriolet',
    icon: {
      url: '/images/categories/cabriolet.png',
      public_id: 'categories/cabriolet'
    },
    active: true
  },
  {
    name: 'Monospace',
    description: 'Véhicules spacieux pour les grandes familles et groupes',
    slug: 'monospace',
    icon: {
      url: '/images/categories/monospace.png',
      public_id: 'categories/monospace'
    },
    active: true
  },
  {
    name: 'Utilitaire',
    description: 'Véhicules utilitaires pour le transport et les déménagements',
    slug: 'utilitaire',
    icon: {
      url: '/images/categories/utilitaire.png',
      public_id: 'categories/utilitaire'
    },
    active: true
  }
];

async function insertCategories() {
  try {
    console.log('🔌 Connexion à la base de données...');
    
    // Connexion à MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connexion à MongoDB réussie');

    console.log('🗂️ Vérification des catégories existantes...');
    const existingCategories = await Category.find();
    console.log(`📊 ${existingCategories.length} catégories trouvées dans la base`);

    if (existingCategories.length > 0) {
      console.log('📋 Catégories existantes:');
      existingCategories.forEach(cat => {
        console.log(`   - ${cat.name} (${cat.slug})`);
      });
      
      console.log('\n🗑️ Suppression des anciennes catégories...');
      await Category.deleteMany({});
      console.log('✅ Anciennes catégories supprimées');
    }

    console.log('\n📝 Insertion des nouvelles catégories...');
    const insertedCategories = await Category.insertMany(categories);
    
    console.log(`✅ ${insertedCategories.length} catégories insérées avec succès!`);
    console.log('\n📋 Catégories créées:');
    insertedCategories.forEach((cat, index) => {
      console.log(`   ${index + 1}. ${cat.name} - ${cat.description}`);
    });

    console.log('\n🔍 Vérification finale...');
    const finalCount = await Category.countDocuments();
    console.log(`📊 Total des catégories en base: ${finalCount}`);

  } catch (error) {
    console.error('❌ Erreur lors de l\'insertion des catégories:', error);
  } finally {
    console.log('\n🔌 Fermeture de la connexion...');
    await mongoose.connection.close();
    console.log('✅ Connexion fermée');
  }
}

// Exécuter le script
insertCategories(); 