const mongoose = require('mongoose');
require('dotenv').config();

// Modèles
const Category = require('./src/models/category.model');
const Car = require('./src/models/car.model');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

// 1. Catégories à insérer
const categoriesData = [
  { name: 'Citadine', description: 'Petite voiture idéale pour la ville, économique et facile à garer.' },
  { name: 'Berline', description: 'Confort et espace, parfaite pour les trajets en famille ou professionnels.' },
  { name: 'SUV', description: 'Véhicule surélevé, grand espace, adapté aux longs trajets.' },
  { name: 'Cabriolet', description: 'Voiture décapotable pour profiter des beaux jours.' },
  { name: 'Voiture de luxe', description: 'Modèles haut de gamme pour une expérience premium.' },
  { name: 'Utilitaire léger', description: 'Parfait pour petits déménagements ou transport de matériel.' },
  { name: '4x4 / Tout-terrain', description: 'Robuste, pour routes difficiles ou hors route.' },
  { name: 'Électrique', description: 'Véhicule 100% électrique, silencieux et écologique.' },
  { name: 'Hybride', description: 'Combine moteur thermique et électrique pour plus d\'économie.' },
  { name: 'Minibus', description: 'Idéal pour familles nombreuses ou petits groupes.' },
];

// 2. Voitures de test associées à chaque catégorie (avec tous les champs obligatoires)
const carsData = [
  // Citadine
  { marque: 'Peugeot', modele: '208', annee: 2021, prixParJour: 38, disponible: true, image: 'https://example.com/peugeot208.jpg', categorie: 'Citadine', localisation: 'Paris', description: 'Citadine moderne, économique et pratique.', immatriculation: 'AA-123-AA', carburant: 'essence', transmission: 'manuelle', kilometrage: 25000, couleur: 'Bleu' },
  { marque: 'Renault', modele: 'Clio', annee: 2022, prixParJour: 40, disponible: true, image: 'https://example.com/renaultclio.jpg', categorie: 'Citadine', localisation: 'Lyon', description: 'Petite voiture idéale pour la ville.', immatriculation: 'BB-234-BB', carburant: 'essence', transmission: 'manuelle', kilometrage: 18000, couleur: 'Rouge' },
  // Berline
  { marque: 'Toyota', modele: 'Camry', annee: 2020, prixParJour: 55, disponible: true, image: 'https://example.com/toyotacamry.jpg', categorie: 'Berline', localisation: 'Marseille', description: 'Berline confortable et spacieuse.', immatriculation: 'CC-345-CC', carburant: 'hybride', transmission: 'automatique', kilometrage: 32000, couleur: 'Gris' },
  { marque: 'Audi', modele: 'A4', annee: 2021, prixParJour: 65, disponible: true, image: 'https://example.com/audia4.jpg', categorie: 'Berline', localisation: 'Toulouse', description: 'Berline premium, idéale pour les longs trajets.', immatriculation: 'DD-456-DD', carburant: 'diesel', transmission: 'automatique', kilometrage: 21000, couleur: 'Noir' },
  // SUV
  { marque: 'BMW', modele: 'X5', annee: 2022, prixParJour: 90, disponible: true, image: 'https://example.com/bmwx5.jpg', categorie: 'SUV', localisation: 'Nice', description: 'SUV haut de gamme, spacieux et puissant.', immatriculation: 'EE-567-EE', carburant: 'diesel', transmission: 'automatique', kilometrage: 12000, couleur: 'Blanc' },
  { marque: 'Nissan', modele: 'Qashqai', annee: 2021, prixParJour: 60, disponible: true, image: 'https://example.com/nissanqashqai.jpg', categorie: 'SUV', localisation: 'Bordeaux', description: 'SUV familial, confortable et fiable.', immatriculation: 'FF-678-FF', carburant: 'essence', transmission: 'manuelle', kilometrage: 27000, couleur: 'Gris' },
  // Cabriolet
  { marque: 'Mazda', modele: 'MX-5', annee: 2021, prixParJour: 70, disponible: true, image: 'https://example.com/mazdamx5.jpg', categorie: 'Cabriolet', localisation: 'Montpellier', description: 'Cabriolet sportif, plaisir de conduite assuré.', immatriculation: 'GG-789-GG', carburant: 'essence', transmission: 'manuelle', kilometrage: 15000, couleur: 'Rouge' },
  { marque: 'Audi', modele: 'TT', annee: 2020, prixParJour: 80, disponible: true, image: 'https://example.com/auditt.jpg', categorie: 'Cabriolet', localisation: 'Strasbourg', description: 'Cabriolet premium, design et performance.', immatriculation: 'HH-890-HH', carburant: 'essence', transmission: 'automatique', kilometrage: 22000, couleur: 'Blanc' },
  // Voiture de luxe
  { marque: 'Mercedes', modele: 'S-Class', annee: 2022, prixParJour: 150, disponible: true, image: 'https://example.com/mercedessclass.jpg', categorie: 'Voiture de luxe', localisation: 'Paris', description: 'Berline de luxe, confort et technologie.', immatriculation: 'II-901-II', carburant: 'essence', transmission: 'automatique', kilometrage: 8000, couleur: 'Noir' },
  { marque: 'Tesla', modele: 'Model S', annee: 2022, prixParJour: 160, disponible: true, image: 'https://example.com/teslamodels.jpg', categorie: 'Voiture de luxe', localisation: 'Lyon', description: 'Berline électrique haut de gamme.', immatriculation: 'JJ-012-JJ', carburant: 'électrique', transmission: 'automatique', kilometrage: 5000, couleur: 'Gris' },
  // Utilitaire léger
  { marque: 'Renault', modele: 'Kangoo', annee: 2021, prixParJour: 45, disponible: true, image: 'https://example.com/renaultkangoo.jpg', categorie: 'Utilitaire léger', localisation: 'Marseille', description: 'Utilitaire pratique pour les pros.', immatriculation: 'KK-123-KK', carburant: 'diesel', transmission: 'manuelle', kilometrage: 35000, couleur: 'Blanc' },
  { marque: 'Ford', modele: 'Transit', annee: 2020, prixParJour: 50, disponible: true, image: 'https://example.com/fordtransit.jpg', categorie: 'Utilitaire léger', localisation: 'Toulouse', description: 'Fourgon robuste et spacieux.', immatriculation: 'LL-234-LL', carburant: 'diesel', transmission: 'manuelle', kilometrage: 42000, couleur: 'Bleu' },
  // 4x4 / Tout-terrain
  { marque: 'Land Rover', modele: 'Defender', annee: 2022, prixParJour: 120, disponible: true, image: 'https://example.com/landroverdefender.jpg', categorie: '4x4 / Tout-terrain', localisation: 'Nice', description: '4x4 tout-terrain, prêt pour l\'aventure.', immatriculation: 'MM-345-MM', carburant: 'diesel', transmission: 'automatique', kilometrage: 10000, couleur: 'Vert' },
  { marque: 'Jeep', modele: 'Wrangler', annee: 2021, prixParJour: 110, disponible: true, image: 'https://example.com/jeepwrangler.jpg', categorie: '4x4 / Tout-terrain', localisation: 'Bordeaux', description: 'Icône du tout-terrain, robuste.', immatriculation: 'NN-456-NN', carburant: 'essence', transmission: 'manuelle', kilometrage: 17000, couleur: 'Noir' },
  // Électrique
  { marque: 'Tesla', modele: 'Model 3', annee: 2022, prixParJour: 95, disponible: true, image: 'https://example.com/teslamodel3.jpg', categorie: 'Électrique', localisation: 'Montpellier', description: 'Berline électrique moderne.', immatriculation: 'OO-567-OO', carburant: 'électrique', transmission: 'automatique', kilometrage: 7000, couleur: 'Blanc' },
  { marque: 'Renault', modele: 'Zoé', annee: 2021, prixParJour: 55, disponible: true, image: 'https://example.com/renaultzoe.jpg', categorie: 'Électrique', localisation: 'Strasbourg', description: 'Citadine 100% électrique.', immatriculation: 'PP-678-PP', carburant: 'électrique', transmission: 'automatique', kilometrage: 12000, couleur: 'Bleu' },
  // Hybride
  { marque: 'Toyota', modele: 'Prius', annee: 2021, prixParJour: 60, disponible: true, image: 'https://example.com/toyotaprius.jpg', categorie: 'Hybride', localisation: 'Paris', description: 'Hybride économique et fiable.', immatriculation: 'QQ-789-QQ', carburant: 'hybride', transmission: 'automatique', kilometrage: 15000, couleur: 'Vert' },
  { marque: 'Kia', modele: 'Niro', annee: 2022, prixParJour: 65, disponible: true, image: 'https://example.com/kianiro.jpg', categorie: 'Hybride', localisation: 'Lyon', description: 'SUV hybride moderne.', immatriculation: 'RR-890-RR', carburant: 'hybride', transmission: 'automatique', kilometrage: 9000, couleur: 'Gris' },
  // Minibus
  { marque: 'Volkswagen', modele: 'Transporter', annee: 2021, prixParJour: 80, disponible: true, image: 'https://example.com/vwtransporter.jpg', categorie: 'Minibus', localisation: 'Marseille', description: 'Minibus spacieux, idéal pour groupes.', immatriculation: 'SS-901-SS', carburant: 'diesel', transmission: 'manuelle', kilometrage: 30000, couleur: 'Blanc' },
  { marque: 'Ford', modele: 'Tourneo', annee: 2020, prixParJour: 75, disponible: true, image: 'https://example.com/fordtourneo.jpg', categorie: 'Minibus', localisation: 'Toulouse', description: 'Minibus confortable et pratique.', immatriculation: 'TT-012-TT', carburant: 'diesel', transmission: 'manuelle', kilometrage: 35000, couleur: 'Bleu' },
];

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connecté à MongoDB');

  // 1. Insérer les catégories (sans doublons)
  const categoriesMap = {};
  for (const cat of categoriesData) {
    let category = await Category.findOne({ name: cat.name });
    if (!category) {
      category = new Category(cat);
      await category.save();
      console.log(`✅ Catégorie insérée : ${cat.name}`);
    } else {
      console.log(`⏭️  Catégorie déjà existante : ${cat.name}`);
    }
    categoriesMap[cat.name] = category._id;
  }

  // 2. Insérer les voitures (sans doublons, liées à la bonne catégorie)
  for (const car of carsData) {
    // Vérifier si la voiture existe déjà (par marque, modèle, année)
    const exists = await Car.findOne({ marque: car.marque, modele: car.modele, annee: car.annee });
    if (exists) {
      console.log(`⏭️  Voiture déjà existante : ${car.marque} ${car.modele} ${car.annee}`);
      continue;
    }
    // Lier à la catégorie
    const categorieId = categoriesMap[car.categorie];
    if (!categorieId) {
      console.log(`❌ Catégorie non trouvée pour la voiture : ${car.marque} ${car.modele}`);
      continue;
    }
    const carDoc = new Car({
      marque: car.marque,
      modele: car.modele,
      annee: car.annee,
      prixParJour: car.prixParJour,
      disponible: car.disponible,
      image: car.image,
      categorieId: categorieId,
      localisation: car.localisation,
      description: car.description,
      immatriculation: car.immatriculation,
      carburant: car.carburant,
      transmission: car.transmission,
      kilometrage: car.kilometrage,
      couleur: car.couleur
    });
    await carDoc.save();
    console.log(`✅ Voiture insérée : ${car.marque} ${car.modele} (${car.categorie})`);
  }

  await mongoose.disconnect();
  console.log('✅ Déconnexion MongoDB. Script terminé.');
}

main().catch(e => { console.error(e); process.exit(1); }); 