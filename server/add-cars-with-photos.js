require("dotenv").config();
const mongoose = require('mongoose');
const Category = require('./src/models/category.model');
const Car = require('./src/models/car.model');

// Liste des images disponibles
const availableImages = [
  'images-1751148267912-7573.jpg',
  'images-1751123941762-682938.jpg',
  'images-1751123794943-992845.jpg',
  'images-1751123793281-219734.jpg',
  'images-1751123296626-600248.jpg',
  'images-1751117521201-414416.jpg',
  'images-1751116896848-956404.jpg',
  'images-1751116782859-823752.jpg',
  'images-1749959237588-605224.jpg',
  'images-1749956603161-957567.jpg',
  'images-1749946614805-832623068.jpg',
  'images-1749944343844-995370414.jpg',
  'images-1749788013931-264210532.jpg',
  'images-1749788004986-777279130.jpg',
  'images-1749783296360-114901447.jpg',
  'images-1749783097568-431199910.jpg',
  'images-1749783007303-267372466.jpg',
  'images-1749782203229-859647014.jpg'
];

// Voitures à créer avec leurs catégories
const carsToCreate = [
  {
    marque: 'Toyota',
    modele: 'Camry',
    annee: 2023,
    couleur: 'Blanc',
    kilometrage: 15000,
    prixParJour: 45,
    transmission: 'automatique',
    carburant: 'essence',
    categoryName: 'Berline',
    immatriculation: 'TOY-2023-CAM',
    description: 'Toyota Camry 2023 en excellent état, idéale pour vos déplacements quotidiens et voyages.',
    localisation: 'Paris',
    imageCount: 2
  },
  {
    marque: 'BMW',
    modele: 'M3',
    annee: 2024,
    couleur: 'Noir',
    kilometrage: 8000,
    prixParJour: 120,
    transmission: 'automatique',
    carburant: 'essence',
    categoryName: 'Sport',
    immatriculation: 'BMW-2024-M3',
    description: 'BMW M3 2024, véhicule de sport haute performance avec un moteur puissant.',
    localisation: 'Lyon',
    imageCount: 2
  },
  {
    marque: 'Audi',
    modele: 'Q7',
    annee: 2023,
    couleur: 'Gris',
    kilometrage: 12000,
    prixParJour: 95,
    transmission: 'automatique',
    carburant: 'diesel',
    categoryName: 'SUV',
    immatriculation: 'AUD-2023-Q7',
    description: 'Audi Q7 2023, SUV spacieux parfait pour les familles et les voyages.',
    localisation: 'Marseille',
    imageCount: 2
  },
  {
    marque: 'Mercedes',
    modele: 'Classe S',
    annee: 2024,
    couleur: 'Noir Métallisé',
    kilometrage: 5000,
    prixParJour: 150,
    transmission: 'automatique',
    carburant: 'essence',
    categoryName: 'Luxe',
    immatriculation: 'MER-2024-S',
    description: 'Mercedes Classe S 2024, berline de luxe avec tout le confort premium.',
    localisation: 'Nice',
    imageCount: 2
  },
  {
    marque: 'Tesla',
    modele: 'Model Y',
    annee: 2024,
    couleur: 'Blanc Nacré',
    kilometrage: 3000,
    prixParJour: 110,
    transmission: 'automatique',
    carburant: 'électrique',
    categoryName: 'Électrique',
    immatriculation: 'TES-2024-MY',
    description: 'Tesla Model Y 2024, SUV électrique avec autopilot et performances exceptionnelles.',
    localisation: 'Toulouse',
    imageCount: 1
  },
  {
    marque: 'Peugeot',
    modele: '208',
    annee: 2023,
    couleur: 'Rouge',
    kilometrage: 18000,
    prixParJour: 35,
    transmission: 'manuelle',
    carburant: 'essence',
    categoryName: 'Citadine',
    immatriculation: 'PEU-2023-208',
    description: 'Peugeot 208 2023, citadine économique et agile pour la ville.',
    localisation: 'Lille',
    imageCount: 1
  },
  {
    marque: 'Renault',
    modele: 'Espace',
    annee: 2022,
    couleur: 'Bleu',
    kilometrage: 25000,
    prixParJour: 75,
    transmission: 'automatique',
    carburant: 'diesel',
    categoryName: 'Monospace',
    immatriculation: 'REN-2022-ESP',
    description: 'Renault Espace 2022, monospace familial spacieux pour 7 passagers.',
    localisation: 'Nantes',
    imageCount: 1
  },
  {
    marque: 'BMW',
    modele: 'Z4',
    annee: 2023,
    couleur: 'Rouge Métallisé',
    kilometrage: 10000,
    prixParJour: 130,
    transmission: 'automatique',
    carburant: 'essence',
    categoryName: 'Cabriolet',
    immatriculation: 'BMW-2023-Z4',
    description: 'BMW Z4 2023, cabriolet sportif pour profiter du soleil et des sensations.',
    localisation: 'Cannes',
    imageCount: 1
  },
  {
    marque: 'Volkswagen',
    modele: 'Passat Break',
    annee: 2023,
    couleur: 'Gris Anthracite',
    kilometrage: 20000,
    prixParJour: 65,
    transmission: 'automatique',
    carburant: 'diesel',
    categoryName: 'Break',
    immatriculation: 'VW-2023-PB',
    description: 'Volkswagen Passat Break 2023, parfait pour les familles avec grand coffre.',
    localisation: 'Strasbourg',
    imageCount: 1
  },
  {
    marque: 'Ford',
    modele: 'Transit',
    annee: 2022,
    couleur: 'Blanc',
    kilometrage: 35000,
    prixParJour: 55,
    transmission: 'manuelle',
    carburant: 'diesel',
    categoryName: 'Utilitaire',
    immatriculation: 'FOR-2022-TR',
    description: 'Ford Transit 2022, véhicule utilitaire idéal pour déménagements et transport.',
    localisation: 'Bordeaux',
    imageCount: 1
  },
  {
    marque: 'Citroën',
    modele: 'C3',
    annee: 2023,
    couleur: 'Jaune',
    kilometrage: 12000,
    prixParJour: 38,
    transmission: 'manuelle',
    carburant: 'essence',
    categoryName: 'Citadine',
    immatriculation: 'CIT-2023-C3',
    description: 'Citroën C3 2023, citadine colorée et pratique pour tous vos déplacements urbains.',
    localisation: 'Montpellier',
    imageCount: 1
  },
  {
    marque: 'Audi',
    modele: 'A6',
    annee: 2024,
    couleur: 'Bleu Nuit',
    kilometrage: 8000,
    prixParJour: 85,
    transmission: 'automatique',
    carburant: 'essence',
    categoryName: 'Berline',
    immatriculation: 'AUD-2024-A6',
    description: 'Audi A6 2024, berline premium alliant confort et performance.',
    localisation: 'Rennes',
    imageCount: 1
  },
  {
    marque: 'Porsche',
    modele: '911',
    annee: 2024,
    couleur: 'Argent',
    kilometrage: 2000,
    prixParJour: 200,
    transmission: 'automatique',
    carburant: 'essence',
    categoryName: 'Sport',
    immatriculation: 'POR-2024-911',
    description: 'Porsche 911 2024, icône sportive pour une expérience de conduite inoubliable.',
    localisation: 'Monaco',
    imageCount: 2
  }
];

async function addCarsWithPhotos() {
  try {
    console.log('🔌 Connexion à la base de données...');
    
    // Connexion à MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connexion à MongoDB réussie');

    console.log('\n🚗 === AJOUT DE VOITURES AVEC PHOTOS ===\n');

    // Récupérer toutes les catégories
    const categories = await Category.find();
    const categoryLookup = {};
    categories.forEach(cat => {
      categoryLookup[cat.name] = cat._id;
    });

    console.log('📂 Catégories disponibles:');
    Object.keys(categoryLookup).forEach(name => {
      console.log(`   - ${name}: ${categoryLookup[name]}`);
    });

    // Vérifier s'il y a déjà des voitures
    const existingCars = await Car.countDocuments();
    if (existingCars > 0) {
      console.log(`\n⚠️ ${existingCars} voitures existent déjà. Suppression...`);
      await Car.deleteMany({});
      console.log('✅ Anciennes voitures supprimées');
    }

    console.log(`\n📝 Création de ${carsToCreate.length} voitures...`);

    let imageIndex = 0;
    let createdCount = 0;

    for (const carData of carsToCreate) {
      try {
        // Récupérer l'ID de la catégorie
        const categoryId = categoryLookup[carData.categoryName];
        if (!categoryId) {
          console.log(`❌ Catégorie "${carData.categoryName}" non trouvée pour ${carData.marque} ${carData.modele}`);
          continue;
        }

        // Préparer les images
        const carImages = [];
        const imagesToAssign = Math.min(carData.imageCount, availableImages.length - imageIndex);
        
        for (let i = 0; i < imagesToAssign; i++) {
          if (imageIndex < availableImages.length) {
            carImages.push({
              url: `/uploads/${availableImages[imageIndex]}`,
              public_id: null
            });
            imageIndex++;
          }
        }

        // Créer la voiture
        const newCar = new Car({
          marque: carData.marque,
          modele: carData.modele,
          annee: carData.annee,
          couleur: carData.couleur,
          kilometrage: carData.kilometrage,
          prixParJour: carData.prixParJour,
          transmission: carData.transmission,
          carburant: carData.carburant,
          categorieId: categoryId,
          immatriculation: carData.immatriculation,
          description: carData.description,
          localisation: carData.localisation,
          images: carImages,
          statut: 'disponible',
          disponible: true
        });

        await newCar.save();
        
        console.log(`✅ ${carData.marque} ${carData.modele} -> ${carData.categoryName} (${carImages.length} images)`);
        createdCount++;

      } catch (error) {
        console.error(`❌ Erreur pour ${carData.marque} ${carData.modele}:`, error.message);
      }
    }

    console.log(`\n📊 === RÉSULTATS ===`);
    console.log(`✅ ${createdCount} voitures créées avec succès`);
    console.log(`🖼️ ${imageIndex} images utilisées`);

    // Statistiques finales par catégorie
    console.log('\n📊 Répartition par catégorie:');
    for (const categoryName of Object.keys(categoryLookup)) {
      const count = await Car.countDocuments({ categorieId: categoryLookup[categoryName] });
      if (count > 0) {
        console.log(`   ${categoryName}: ${count} voiture(s)`);
      }
    }

    console.log('\n🎉 Toutes les voitures ont été ajoutées avec leurs photos !');

  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout des voitures:', error);
  } finally {
    console.log('\n🔌 Fermeture de la connexion...');
    await mongoose.connection.close();
    console.log('✅ Connexion fermée');
  }
}

// Exécuter le script
addCarsWithPhotos();
