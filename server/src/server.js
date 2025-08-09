// Charger les variables d'environnement en premier
require('./config/env');

const http = require('http');
const mongoose = require('mongoose');
const path = require('path');
const app = require('./app'); // On importe la configuration de l'application
const initializeAdmin = require('./utils/initAdmin');
const initializeCategories = require('./utils/initCategories');
const Car = require('./models/car.model'); // Ajout du modèle Car
const Category = require('./models/category.model');

// Fonction pour créer des voitures de test
async function initTestCars() {
  try {
    const existingCars = await Car.countDocuments();
    
    if (existingCars > 0) {
      console.log(`ℹ️ ${existingCars} voitures existent déjà dans la base de données`);
      return;
    }

    console.log('🚗 Création des voitures de test...');
    
    // Récupérer les catégories pour mapper les noms aux IDs
    const categories = await Category.find();
    const categoryMap = categories.reduce((map, category) => {
      map[category.name.toLowerCase()] = category._id;
      return map;
    }, {});

    const testCars = [
      {
        marque: 'Toyota', modele: 'Camry', annee: 2022, couleur: 'Blanc',
        kilometrage: 15000, prixParJour: 45,
        transmission: 'automatique', carburant: 'essence',
        categorieId: categoryMap['sport'], 
        immatriculation: 'TOY-2022-CAM',
        images: [{ url: '/placeholder-car.svg', public_id: null }],
        description: 'Toyota Camry 2022 en excellent état.',
        disponible: true, statut: 'disponible', localisation: 'Paris'
      },
      {
        marque: 'BMW', modele: 'M3', annee: 2023, couleur: 'Noir',
        kilometrage: 8000, prixParJour: 120,
        transmission: 'automatique', carburant: 'essence',
        categorieId: categoryMap['luxe'], 
        immatriculation: 'BMW-2023-M3',
        images: [{ url: '/placeholder-car.svg', public_id: null }],
        description: 'BMW M3 2023, véhicule de luxe.',
        disponible: true, statut: 'disponible', localisation: 'Lyon'
      },
      {
        marque: 'Audi', modele: 'Q7', annee: 2023, couleur: 'Gris',
        kilometrage: 12000, prixParJour: 95,
        transmission: 'automatique', carburant: 'diesel',
        categorieId: categoryMap['suv'], 
        immatriculation: 'AUD-2023-Q7',
        images: [{ url: '/placeholder-car.svg', public_id: null }],
        description: 'Audi Q7 2023, SUV spacieux.',
        disponible: true, statut: 'disponible', localisation: 'Marseille'
      }
    ];

    for (const carData of testCars) {
      const car = new Car(carData);
      await car.save();
      console.log(`✅ Voiture créée: ${carData.marque} ${carData.modele}`);
    }

    console.log('✅ Toutes les voitures de test ont été créées!');
  } catch (error) {
    console.error('❌ Erreur lors de la création des voitures de test:', error);
  }
}

const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

// Ajouter une valeur par défaut pour JWT_SECRET si elle n'existe pas
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'your-secret-key-here-change-this-in-production';
}

console.log('🔍 Debug - Variables d\'environnement:');
console.log('PORT:', PORT);
console.log('MONGODB_URI:', MONGODB_URI ? 'Défini' : 'Non défini');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Défini' : 'Non défini');

const server = http.createServer(app);

// Connexion à la base de données et démarrage du serveur
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log("✅ Connexion à MongoDB réussie");
    
    server.listen(PORT, async () => {
      console.log(`🚀 Le serveur est lancé sur le port ${PORT}`);
      try {
        await initializeAdmin();
        await initializeCategories();
        await initTestCars(); // Ajouter l'initialisation des voitures
        console.log("✅ Données initiales (admin, catégories, voitures) vérifiées/créées.");
      } catch (error) {
        console.error("❌ Erreur lors de l'initialisation des données:", error.message);
      }
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Erreur: Le port ${PORT} est déjà utilisé par une autre application.`);
      } else {
        console.error('❌ Erreur du serveur:', error.message);
      }
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error("❌ Impossible de se connecter à MongoDB:", error.message);
    console.log("💡 Assurez-vous que votre service MongoDB est bien démarré et que l'URL dans le fichier .env est correcte.");
    process.exit(1);
  }); 