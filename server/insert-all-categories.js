const mongoose = require('mongoose');
const Category = require('./src/models/category.model');
require('dotenv').config();

// Configuration de la base de données
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion à MongoDB réussie');
  } catch (error) {
    console.error('❌ Erreur de connexion à MongoDB:', error);
    process.exit(1);
  }
};

// Données des catégories à insérer
const categories = [
  // 🚗 Voitures particulières
  {
    name: 'Citadine',
    description: 'Voitures compactes idéales pour la ville, économiques et faciles à manœuvrer'
  },
  {
    name: 'Berline compacte',
    description: 'Berlines de taille compacte, parfaites pour les petits trajets'
  },
  {
    name: 'Berline intermédiaire',
    description: 'Berlines de taille moyenne, confortables pour les trajets quotidiens'
  },
  {
    name: 'Berline haut de gamme',
    description: 'Berlines luxueuses avec équipements premium et confort optimal'
  },
  {
    name: 'Break (familiale)',
    description: 'Voitures familiales spacieuses avec grand coffre, idéales pour les voyages'
  },

  // 🚙 Véhicules utilitaires / grands formats
  {
    name: 'SUV compact',
    description: 'SUV de petite taille, polyvalents pour ville et route'
  },
  {
    name: 'SUV intermédiaire',
    description: 'SUV de taille moyenne, parfaits pour famille et loisirs'
  },
  {
    name: 'SUV premium / de luxe',
    description: 'SUV haut de gamme avec équipements luxueux et performances élevées'
  },
  {
    name: 'Monospace / Minivan',
    description: 'Véhicules spacieux avec 7-8 places, idéaux pour familles nombreuses'
  },
  {
    name: 'Pick-up',
    description: 'Véhicules utilitaires avec benne, parfaits pour transport de marchandises'
  },
  {
    name: '4x4 tout-terrain',
    description: 'Véhicules tout-terrain robustes pour terrains difficiles'
  },

  // ⚡ Voitures écologiques
  {
    name: 'Hybride',
    description: 'Voitures combinant moteur thermique et électrique pour économie de carburant'
  },
  {
    name: 'Hybride rechargeable',
    description: 'Voitures hybrides avec batterie rechargeable pour autonomie électrique étendue'
  },
  {
    name: '100% électrique',
    description: 'Voitures entièrement électriques, zéro émission et économiques'
  },

  // 🏎️ Voitures spéciales
  {
    name: 'Cabriolet / Décapotable',
    description: 'Voitures avec toit ouvrant pour profiter du plein air'
  },
  {
    name: 'Voiture de sport',
    description: 'Voitures hautes performances pour passionnés de vitesse'
  },
  {
    name: 'Prestige / Luxe',
    description: 'Voitures de luxe avec finitions exceptionnelles et équipements premium'
  },
  {
    name: 'Collection / Vintage',
    description: 'Voitures de collection et modèles vintage pour passionnés'
  },

  // 🚌 Véhicules collectifs
  {
    name: 'Minibus 7-9 places',
    description: 'Véhicules de transport collectif pour groupes de 7 à 9 personnes'
  },
  {
    name: 'Bus / Autocar',
    description: 'Véhicules de transport collectif pour grands groupes (optionnel)'
  },

  // 🔧 Véhicules professionnels
  {
    name: 'Camionnette',
    description: 'Véhicules utilitaires légers pour transport professionnel'
  },
  {
    name: 'Fourgon',
    description: 'Véhicules utilitaires avec espace de chargement fermé'
  },
  {
    name: 'Camion de déménagement',
    description: 'Véhicules de grande capacité pour déménagements et transport lourd'
  },

  // 🛵 Mobilité urbaine
  {
    name: 'Scooter / Moto',
    description: 'Véhicules deux-roues pour mobilité urbaine rapide'
  },
  {
    name: 'Véhicule sans permis',
    description: 'Véhicules légers accessibles sans permis de conduire'
  },

  // 🔐 Catégories techniques
  {
    name: 'Transmission manuelle',
    description: 'Véhicules avec boîte de vitesses manuelle'
  },
  {
    name: 'Transmission automatique',
    description: 'Véhicules avec boîte de vitesses automatique'
  },
  {
    name: 'Essence',
    description: 'Véhicules fonctionnant à l\'essence'
  },
  {
    name: 'Diesel',
    description: 'Véhicules fonctionnant au diesel'
  },
  {
    name: 'Électrique',
    description: 'Véhicules entièrement électriques'
  }
];

// Fonction pour insérer les catégories
const insertCategories = async () => {
  try {
    console.log('🔄 Début de l\'insertion des catégories...');
    
    let insertedCount = 0;
    let skippedCount = 0;

    for (const categoryData of categories) {
      try {
        // Vérifier si la catégorie existe déjà
        const existingCategory = await Category.findOne({ 
          name: { $regex: new RegExp(`^${categoryData.name}$`, 'i') }
        });

        if (existingCategory) {
          console.log(`⏭️  Catégorie "${categoryData.name}" existe déjà, ignorée`);
          skippedCount++;
          continue;
        }

        // Créer la nouvelle catégorie
        const newCategory = new Category(categoryData);
        await newCategory.save();
        
        console.log(`✅ Catégorie "${categoryData.name}" insérée avec succès`);
        insertedCount++;
      } catch (error) {
        console.error(`❌ Erreur lors de l'insertion de "${categoryData.name}":`, error.message);
      }
    }

    console.log('\n📊 Résumé de l\'insertion:');
    console.log(`✅ Catégories insérées: ${insertedCount}`);
    console.log(`⏭️  Catégories ignorées (déjà existantes): ${skippedCount}`);
    console.log(`📝 Total traité: ${insertedCount + skippedCount}`);

  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
};

// Fonction pour afficher toutes les catégories existantes
const displayAllCategories = async () => {
  try {
    const allCategories = await Category.find({}).sort({ name: 1 });
    
    console.log('\n📋 Catégories existantes dans la base de données:');
    console.log('─'.repeat(50));
    
    if (allCategories.length === 0) {
      console.log('Aucune catégorie trouvée');
    } else {
      allCategories.forEach((category, index) => {
        console.log(`${index + 1}. ${category.name}${category.description ? ` - ${category.description}` : ''}`);
      });
    }
    
    console.log(`\nTotal: ${allCategories.length} catégories`);
  } catch (error) {
    console.error('❌ Erreur lors de l\'affichage des catégories:', error);
  }
};

// Fonction principale
const main = async () => {
  await connectDB();
  
  console.log('🚀 Script d\'insertion des catégories de véhicules');
  console.log('─'.repeat(50));
  
  // Afficher les catégories existantes
  await displayAllCategories();
  
  console.log('\n' + '─'.repeat(50));
  
  // Insérer les nouvelles catégories
  await insertCategories();
  
  console.log('\n' + '─'.repeat(50));
  
  // Afficher les catégories après insertion
  await displayAllCategories();
  
  console.log('\n✅ Script terminé');
  process.exit(0);
};

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
  console.error('❌ Erreur non gérée:', err);
  process.exit(1);
});

// Lancer le script
main(); 