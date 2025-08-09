const Car = require('../models/car.model');

const testCars = [
  {
    marque: 'Toyota',
    modele: 'Camry',
    annee: 2022,
    couleur: 'Blanc',
    kilometrage: 15000,
    prixParJour: 45,
    transmission: 'automatique',
    carburant: 'essence',
    categorieId: 'sport',
    immatriculation: 'TOY-2022-CAM',
    images: [
      {
        url: '/placeholder-car.svg',
        public_id: null
      }
    ],
    options: ['GPS', 'Climatisation', 'Bluetooth'],
    description: 'Toyota Camry 2022 en excellent état, idéale pour vos déplacements quotidiens.',
    disponible: true,
    statut: 'disponible',
    localisation: 'Paris'
  },
  {
    marque: 'BMW',
    modele: 'M3',
    annee: 2023,
    couleur: 'Noir',
    kilometrage: 8000,
    prixParJour: 120,
    transmission: 'automatique',
    carburant: 'essence',
    categorieId: 'luxe',
    immatriculation: 'BMW-2023-M3',
    images: [
      {
        url: '/placeholder-car.svg',
        public_id: null
      }
    ],
    options: ['GPS', 'Climatisation', 'Cuir', 'Toit ouvrant'],
    description: 'BMW M3 2023, véhicule de luxe avec performances exceptionnelles.',
    disponible: true,
    statut: 'disponible',
    localisation: 'Lyon'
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
    categorieId: 'suv',
    immatriculation: 'AUD-2023-Q7',
    images: [
      {
        url: '/placeholder-car.svg',
        public_id: null
      }
    ],
    options: ['GPS', 'Climatisation', '7 places', 'Caméra de recul'],
    description: 'Audi Q7 2023, SUV spacieux parfait pour les familles.',
    disponible: true,
    statut: 'disponible',
    localisation: 'Marseille'
  }
];

async function initTestCars() {
  try {
    // Vérifier si des voitures existent déjà
    const existingCars = await Car.countDocuments();
    
    if (existingCars > 0) {
      console.log(`ℹ️ ${existingCars} voitures existent déjà dans la base de données`);
      return;
    }

    console.log('🚗 Création des voitures de test...');

    // Créer les voitures de test
    for (const carData of testCars) {
      const car = new Car(carData);
      await car.save();
      console.log(`✅ Voiture créée: ${carData.marque} ${carData.modele}`);
    }

    console.log('✅ Toutes les voitures de test ont été créées avec succès!');
  } catch (error) {
    console.error('❌ Erreur lors de la création des voitures de test:', error);
  }
}

module.exports = initTestCars; 