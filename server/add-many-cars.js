const mongoose = require('mongoose');
const Car = require('./src/models/car.model');
const Category = require('./src/models/category.model');
require('dotenv').config();

// Connexion à MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion à MongoDB réussie');
  } catch (error) {
    console.error('❌ Erreur de connexion à MongoDB:', error);
    process.exit(1);
  }
};

// Données complètes de voitures
const carsData = [
  // 🏁 VOITURES NASCAR
  {
    marque: 'Ford',
    modele: 'Fusion NASCAR',
    annee: 2018,
    couleur: 'Rouge Racing',
    kilometrage: 15000,
    prix: 85000,
    prixParJour: 350,
    transmission: 'manuelle',
    puissance: 750,
    carburant: 'essence',
    immatriculation: 'NASCAR-001',
    options: ['Cage de sécurité', 'Siège baquet racing', 'Harnais 6 points', 'Radio de course'],
    description: 'Authentique voiture NASCAR Ford Fusion. Expérience de conduite unique sur piste.',
    localisation: 'Circuit de Fontaney',
    category: 'NASCAR'
  },
  {
    marque: 'Chevrolet',
    modele: 'Camaro ZL1 NASCAR',
    annee: 2019,
    couleur: 'Jaune Thunder',
    kilometrage: 12000,
    prix: 95000,
    prixParJour: 380,
    transmission: 'manuelle',
    puissance: 800,
    carburant: 'essence',
    immatriculation: 'NASCAR-002',
    options: ['Moteur V8 NASCAR', 'Suspension racing', 'Système de refroidissement renforcé'],
    description: 'Camaro ZL1 NASCAR officielle. Performance et sensations authentiques de course.',
    localisation: 'Circuit Paul Ricard',
    category: 'NASCAR'
  },
  {
    marque: 'Toyota',
    modele: 'Camry NASCAR',
    annee: 2020,
    couleur: 'Bleu Marine',
    kilometrage: 8500,
    prix: 92000,
    prixParJour: 370,
    transmission: 'manuelle',
    puissance: 780,
    carburant: 'essence',
    immatriculation: 'NASCAR-003',
    options: ['Télémétrie avancée', 'Pneus racing Goodyear', 'Kit aérodynamique'],
    description: 'Toyota Camry NASCAR dernière génération. Technologie de pointe et performances extrêmes.',
    localisation: 'Circuit de Nevers Magny-Cours',
    category: 'NASCAR'
  },

  // 🏎️ VOITURES SPORT
  {
    marque: 'Ferrari',
    modele: '488 GTB',
    annee: 2019,
    couleur: 'Rouge Ferrari',
    kilometrage: 15000,
    prix: 280000,
    prixParJour: 850,
    transmission: 'automatique',
    puissance: 670,
    carburant: 'essence',
    immatriculation: 'SPORT-001',
    options: ['Toit ouvrant', 'Sièges en cuir', 'Système audio premium', 'Navigation GPS'],
    description: 'Ferrari 488 GTB, l\'incarnation de la sportivité italienne. V8 turbo exceptionnel.',
    localisation: 'Monaco',
    category: 'Sport'
  },
  {
    marque: 'Lamborghini',
    modele: 'Huracán',
    annee: 2020,
    couleur: 'Orange Arancio',
    kilometrage: 8000,
    prix: 320000,
    prixParJour: 950,
    transmission: 'automatique',
    puissance: 640,
    carburant: 'essence',
    immatriculation: 'SPORT-002',
    options: ['Échappement sport', 'Freins carbone-céramique', 'Mode de conduite Corsa'],
    description: 'Lamborghini Huracán, pure passion et design italien. Sensations garanties.',
    localisation: 'Saint-Tropez',
    category: 'Sport'
  },
  {
    marque: 'Porsche',
    modele: '911 Turbo S',
    annee: 2021,
    couleur: 'Gris Agate',
    kilometrage: 5000,
    prix: 250000,
    prixParJour: 780,
    transmission: 'automatique',
    puissance: 650,
    carburant: 'essence',
    immatriculation: 'SPORT-003',
    options: ['Sport Chrono Package', 'PASM', 'Porsche Torque Vectoring'],
    description: '911 Turbo S, légende vivante de Porsche. Performance et raffinement allemand.',
    localisation: 'Cannes',
    category: 'Sport'
  },
  {
    marque: 'McLaren',
    modele: '720S',
    annee: 2019,
    couleur: 'Bleu Atlantique',
    kilometrage: 12000,
    prix: 350000,
    prixParJour: 1100,
    transmission: 'automatique',
    puissance: 720,
    carburant: 'essence',
    immatriculation: 'SPORT-004',
    options: ['Portes papillon', 'Fibre de carbone', 'Système ProActive Chassis Control'],
    description: 'McLaren 720S, technologie F1 pour la route. Aérodynamisme et puissance.',
    localisation: 'Nice',
    category: 'Sport'
  },
  {
    marque: 'Aston Martin',
    modele: 'DB11',
    annee: 2020,
    couleur: 'Vert British Racing',
    kilometrage: 18000,
    prix: 240000,
    prixParJour: 720,
    transmission: 'automatique',
    puissance: 630,
    carburant: 'essence',
    immatriculation: 'SPORT-005',
    options: ['Intérieur cuir Oxford', 'Bang & Olufsen', 'Adaptive Damping System'],
    description: 'Aston Martin DB11, élégance britannique et V12 biturbo exceptionnel.',
    localisation: 'Marseille',
    category: 'Sport'
  },

  // 💎 VOITURES LUXE
  {
    marque: 'Rolls-Royce',
    modele: 'Phantom',
    annee: 2019,
    couleur: 'Noir Diamant',
    kilometrage: 25000,
    prix: 450000,
    prixParJour: 1200,
    transmission: 'automatique',
    puissance: 571,
    carburant: 'essence',
    immatriculation: 'LUXE-001',
    options: ['Toit étoilé', 'Champagne bar', 'Massage seats', 'Système audio Bespoke'],
    description: 'Rolls-Royce Phantom, summum du luxe automobile. Confort et prestige absolu.',
    localisation: 'Paris 16ème',
    category: 'Luxe'
  },
  {
    marque: 'Bentley',
    modele: 'Continental GT',
    annee: 2020,
    couleur: 'Blanc Nacré',
    kilometrage: 15000,
    prix: 280000,
    prixParJour: 850,
    transmission: 'automatique',
    puissance: 635,
    carburant: 'essence',
    immatriculation: 'LUXE-002',
    options: ['Cuir Beluga', 'Placage bois Burr Walnut', 'Naim Audio', 'Tourer Specification'],
    description: 'Bentley Continental GT, grand tourisme britannique. Luxe et performance.',
    localisation: 'Lyon',
    category: 'Luxe'
  },
  {
    marque: 'Mercedes-Benz',
    modele: 'S 65 AMG',
    annee: 2018,
    couleur: 'Gris Selenite',
    kilometrage: 30000,
    prix: 180000,
    prixParJour: 520,
    transmission: 'automatique',
    puissance: 630,
    carburant: 'essence',
    immatriculation: 'LUXE-003',
    options: ['Magic Body Control', 'Burmester 3D', 'Sièges Executive', 'Chauffage/ventilation'],
    description: 'Mercedes S 65 AMG, technologie allemande et V12 biturbo puissant.',
    localisation: 'Toulouse',
    category: 'Luxe'
  },
  {
    marque: 'BMW',
    modele: 'M760Li',
    annee: 2019,
    couleur: 'Bleu Almandine',
    kilometrage: 22000,
    prix: 200000,
    prixParJour: 580,
    transmission: 'automatique',
    puissance: 610,
    carburant: 'essence',
    immatriculation: 'LUXE-004',
    options: ['Individual Merino', 'Bowers & Wilkins', 'Rear Entertainment', 'Laser Light'],
    description: 'BMW M760Li, limousine sportive bavaroise. V12 et technologies de pointe.',
    localisation: 'Strasbourg',
    category: 'Luxe'
  },
  {
    marque: 'Maserati',
    modele: 'Quattroporte GTS',
    annee: 2020,
    couleur: 'Rouge Granturismo',
    kilometrage: 18000,
    prix: 160000,
    prixParJour: 480,
    transmission: 'automatique',
    puissance: 530,
    carburant: 'essence',
    immatriculation: 'LUXE-005',
    options: ['Cuir Pieno Fiore', 'Harman Kardon', 'Skyhook suspension', 'Paddle Shift'],
    description: 'Maserati Quattroporte GTS, élégance italienne et V8 Ferrari exceptionnel.',
    localisation: 'Bordeaux',
    category: 'Luxe'
  },

  // 🚙 SUV
  {
    marque: 'Range Rover',
    modele: 'Sport SVR',
    annee: 2019,
    couleur: 'Noir Santorini',
    kilometrage: 35000,
    prix: 140000,
    prixParJour: 420,
    transmission: 'automatique',
    puissance: 575,
    carburant: 'essence',
    immatriculation: 'SUV-001',
    options: ['Terrain Response 2', 'Meridian Audio', 'Panoramic roof', 'Wade Sensing'],
    description: 'Range Rover Sport SVR, SUV sportif britannique. Performances tout-terrain.',
    localisation: 'Lille',
    category: 'SUV'
  },
  {
    marque: 'Porsche',
    modele: 'Cayenne Turbo',
    annee: 2020,
    couleur: 'Blanc Carrara',
    kilometrage: 25000,
    prix: 160000,
    prixParJour: 480,
    transmission: 'automatique',
    puissance: 550,
    carburant: 'essence',
    immatriculation: 'SUV-002',
    options: ['PASM', 'Porsche Traction Management', 'Burmester', 'Panoramic roof'],
    description: 'Porsche Cayenne Turbo, SUV sportif allemand. Dynamisme et polyvalence.',
    localisation: 'Nantes',
    category: 'SUV'
  },
  {
    marque: 'BMW',
    modele: 'X6 M Competition',
    annee: 2021,
    couleur: 'Gris Storm Bay',
    kilometrage: 15000,
    prix: 150000,
    prixParJour: 450,
    transmission: 'automatique',
    puissance: 625,
    carburant: 'essence',
    immatriculation: 'SUV-003',
    options: ['M Driver Package', 'Carbon Fiber trim', 'Head-Up Display', 'Harman Kardon'],
    description: 'BMW X6 M Competition, SUV coupé haute performance. Design et puissance.',
    localisation: 'Montpellier',
    category: 'SUV'
  },
  {
    marque: 'Mercedes-AMG',
    modele: 'GLE 63 S',
    annee: 2020,
    couleur: 'Rouge Jupiter',
    kilometrage: 20000,
    prix: 135000,
    prixParJour: 400,
    transmission: 'automatique',
    puissance: 612,
    carburant: 'essence',
    immatriculation: 'SUV-004',
    options: ['AMG Performance Package', 'Burmester 3D', 'AMG Track Pace', 'Multibeam LED'],
    description: 'Mercedes-AMG GLE 63 S, SUV de performance allemand. V8 biturbo impressionnant.',
    localisation: 'Rennes',
    category: 'SUV'
  },
  {
    marque: 'Audi',
    modele: 'RSQ8',
    annee: 2021,
    couleur: 'Bleu Navarra',
    kilometrage: 12000,
    prix: 145000,
    prixParJour: 430,
    transmission: 'automatique',
    puissance: 600,
    carburant: 'essence',
    immatriculation: 'SUV-005',
    options: ['RS Sport Suspension', 'Bang & Olufsen 3D', 'Matrix LED', 'Carbon Fiber Package'],
    description: 'Audi RSQ8, SUV coupé sportif d\'Ingolstadt. Technologie Quattro et V8 biturbo.',
    localisation: 'Reims',
    category: 'SUV'
  },

  // Voitures supplémentaires pour diversifier
  {
    marque: 'Nissan',
    modele: 'GT-R',
    annee: 2019,
    couleur: 'Gris Gun Metallic',
    kilometrage: 28000,
    prix: 120000,
    prixParJour: 380,
    transmission: 'automatique',
    puissance: 570,
    carburant: 'essence',
    immatriculation: 'SPORT-006',
    options: ['ATTESA E-TS Pro', 'Brembo brakes', 'Recaro seats', 'Track mode'],
    description: 'Nissan GT-R, supercar japonaise. Technologie avancée et performances pures.',
    localisation: 'Le Mans',
    category: 'Sport'
  },
  {
    marque: 'Jaguar',
    modele: 'F-Type R',
    annee: 2020,
    couleur: 'Vert British Racing',
    kilometrage: 16000,
    prix: 135000,
    prixParJour: 420,
    transmission: 'automatique',
    puissance: 575,
    carburant: 'essence',
    immatriculation: 'SPORT-007',
    options: ['Adaptive Dynamics', 'Meridian Audio', 'Carbon Fiber Pack', 'Configurable Dynamics'],
    description: 'Jaguar F-Type R, roadster britannique au V8 suralimenté. Élégance et performance.',
    localisation: 'Tours',
    category: 'Sport'
  },
  {
    marque: 'Lexus',
    modele: 'LX 570',
    annee: 2019,
    couleur: 'Blanc Starfire',
    kilometrage: 45000,
    prix: 110000,
    prixParJour: 320,
    transmission: 'automatique',
    puissance: 383,
    carburant: 'essence',
    immatriculation: 'SUV-006',
    options: ['Crawl Control', 'Mark Levinson', 'Cool Box', 'Multi-Terrain Select'],
    description: 'Lexus LX 570, SUV de luxe japonais. Fiabilité légendaire et confort premium.',
    localisation: 'Angers',
    category: 'SUV'
  },
  {
    marque: 'Alfa Romeo',
    modele: 'Giulia Quadrifoglio',
    annee: 2020,
    couleur: 'Rouge Competizione',
    kilometrage: 22000,
    prix: 85000,
    prixParJour: 280,
    transmission: 'automatique',
    puissance: 510,
    carburant: 'essence',
    immatriculation: 'SPORT-008',
    options: ['Carbon Fiber elements', 'Harman Kardon', 'Race mode', 'Brembo brakes'],
    description: 'Alfa Romeo Giulia Quadrifoglio, berline sportive italienne. V6 biturbo Ferrari.',
    localisation: 'Dijon',
    category: 'Sport'
  },
  {
    marque: 'Tesla',
    modele: 'Model S Plaid',
    annee: 2022,
    couleur: 'Noir Solide',
    kilometrage: 8000,
    prix: 140000,
    prixParJour: 450,
    transmission: 'automatique',
    puissance: 1020,
    carburant: 'électrique',
    immatriculation: 'LUXE-006',
    options: ['Autopilot avancé', 'Supercharging gratuit', 'Audio premium', 'Over-the-air updates'],
    description: 'Tesla Model S Plaid, berline électrique révolutionnaire. Accélération fulgurante.',
    localisation: 'Grenoble',
    category: 'Luxe'
  }
];

// Fonction pour obtenir l'ID d'une catégorie
const getCategoryId = async (categoryName) => {
  const category = await Category.findOne({ name: categoryName });
  return category ? category._id : null;
};

// Fonction principale
const addManyCars = async () => {
  try {
    await connectDB();
    
    console.log('🚗 Début de l\'ajout des voitures...');
    
    // Supprimer toutes les voitures existantes (optionnel)
    const deleteExisting = process.argv.includes('--clear');
    if (deleteExisting) {
      await Car.deleteMany({});
      console.log('🗑️ Voitures existantes supprimées');
    }
    
    // Préparer les données avec les IDs de catégories
    const carsToInsert = [];
    
    for (const carData of carsData) {
      const categoryId = await getCategoryId(carData.category);
      
      if (!categoryId) {
        console.warn(`⚠️ Catégorie "${carData.category}" non trouvée pour ${carData.marque} ${carData.modele}`);
        continue;
      }
      
      const { category, ...carWithoutCategory } = carData;
      carsToInsert.push({
        ...carWithoutCategory,
        categorieId: categoryId
      });
    }
    
    // Insérer toutes les voitures
    const insertedCars = await Car.insertMany(carsToInsert);
    
    console.log(`✅ ${insertedCars.length} voitures ajoutées avec succès !`);
    
    // Statistiques par catégorie
    const stats = {};
    for (const car of insertedCars) {
      const categoryName = carsData.find(c => c.immatriculation === car.immatriculation)?.category;
      stats[categoryName] = (stats[categoryName] || 0) + 1;
    }
    
    console.log('\n📊 Répartition par catégorie:');
    Object.entries(stats).forEach(([category, count]) => {
      console.log(`   ${category}: ${count} voitures`);
    });
    
    console.log(`\n💰 Prix total du parc: ${insertedCars.reduce((sum, car) => sum + car.prix, 0).toLocaleString()} €`);
    console.log(`📈 Prix de location moyen: ${Math.round(insertedCars.reduce((sum, car) => sum + car.prixParJour, 0) / insertedCars.length)} €/jour`);
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout des voitures:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Connexion fermée');
  }
};

// Exécution du script
if (require.main === module) {
  addManyCars();
}

module.exports = { addManyCars, carsData }; 