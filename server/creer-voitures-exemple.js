const mongoose = require('mongoose');

async function creerVoituresExemple() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');
    
    const Car = require('./src/models/car.model.js');
    const Category = require('./src/models/category.model.js');
    
    // Compter les voitures actuelles
    const nbVoitures = await Car.countDocuments();
    console.log(`📊 Nombre de voitures actuelles: ${nbVoitures}`);
    
    // Récupérer les catégories pour les IDs
    const categories = await Category.find({});
    const categoryMap = {};
    categories.forEach(cat => {
      categoryMap[cat.name.toLowerCase()] = cat._id;
    });
    
    console.log('📂 Catégories disponibles:');
    categories.forEach(cat => {
      console.log(`   • ${cat.name} (ID: ${cat._id})`);
    });
    
    // Collection complète de voitures
    const voitures = [
      // === CITADINES ===
      {
        marque: 'Renault', modele: 'Clio', annee: 2022, couleur: 'Rouge',
        kilometrage: 15000, prixParJour: 40,
        transmission: 'manuelle', carburant: 'essence',
        categorieId: categoryMap['citadine'] || categories[0]._id,
        immatriculation: 'CLIO-001-STR',
        description: 'Petite voiture idéale pour la ville.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Renault', modele: 'Clio', annee: 2022, couleur: 'Blanc',
        kilometrage: 12000, prixParJour: 40,
        transmission: 'manuelle', carburant: 'essence',
        categorieId: categoryMap['citadine'] || categories[0]._id,
        immatriculation: 'CLIO-002-STR',
        description: 'Petite voiture idéale pour la ville.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Renault', modele: 'Clio', annee: 2022, couleur: 'Noir',
        kilometrage: 18000, prixParJour: 40,
        transmission: 'manuelle', carburant: 'essence',
        categorieId: categoryMap['citadine'] || categories[0]._id,
        immatriculation: 'CLIO-003-STR',
        description: 'Petite voiture idéale pour la ville.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Peugeot', modele: '208', annee: 2021, couleur: 'Bleu',
        kilometrage: 22000, prixParJour: 38,
        transmission: 'manuelle', carburant: 'essence',
        categorieId: categoryMap['citadine'] || categories[0]._id,
        immatriculation: 'P208-001-STR',
        description: 'Citadine moderne, économique et pratique.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      
      // === BERLINES ===
      {
        marque: 'Toyota', modele: 'Camry', annee: 2022, couleur: 'Blanc',
        kilometrage: 15000, prixParJour: 45,
        transmission: 'automatique', carburant: 'essence',
        categorieId: categoryMap['berline'] || categories[1]._id,
        immatriculation: 'CAMRY-001-STR',
        description: 'Toyota Camry 2022 en excellent état.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Mercedes', modele: 'S-Class', annee: 2022, couleur: 'Noir',
        kilometrage: 8000, prixParJour: 150,
        transmission: 'automatique', carburant: 'essence',
        categorieId: categoryMap['berline'] || categories[1]._id,
        immatriculation: 'MERC-S-001-STR',
        description: 'Berline de luxe, confort et technologie.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      
      // === SUV ===
      {
        marque: 'BMW', modele: 'Q7', annee: 2022, couleur: 'Gris',
        kilometrage: 8264, prixParJour: 2222,
        transmission: 'manuelle', carburant: 'diesel',
        categorieId: categoryMap['suv'] || categories[2]._id,
        immatriculation: 'BMW-Q7-001-STR',
        description: 'BMW Q7 identique pour test - Exemplaire 1',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'BMW', modele: 'Q7', annee: 2022, couleur: 'Gris',
        kilometrage: 8264, prixParJour: 2222,
        transmission: 'manuelle', carburant: 'diesel',
        categorieId: categoryMap['suv'] || categories[2]._id,
        immatriculation: 'BMW-Q7-002-STR',
        description: 'BMW Q7 identique pour test - Exemplaire 2',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'BMW', modele: 'Q7', annee: 2022, couleur: 'Gris',
        kilometrage: 8264, prixParJour: 2222,
        transmission: 'manuelle', carburant: 'diesel',
        categorieId: categoryMap['suv'] || categories[2]._id,
        immatriculation: 'BMW-Q7-003-STR',
        description: 'BMW Q7 identique pour test - Exemplaire 3',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'BMW', modele: 'X5', annee: 2022, couleur: 'Noir',
        kilometrage: 12000, prixParJour: 90,
        transmission: 'automatique', carburant: 'diesel',
        categorieId: categoryMap['suv'] || categories[2]._id,
        immatriculation: 'BMW-X5-001-STR',
        description: 'SUV haut de gamme, spacieux et puissant.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Nissan', modele: 'Qashqai', annee: 2021, couleur: 'Gris',
        kilometrage: 25000, prixParJour: 60,
        transmission: 'manuelle', carburant: 'essence',
        categorieId: categoryMap['suv'] || categories[2]._id,
        immatriculation: 'QASH-001-STR',
        description: 'SUV familial, confortable et fiable.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Kia', modele: 'Niro', annee: 2022, couleur: 'Blanc',
        kilometrage: 9000, prixParJour: 65,
        transmission: 'automatique', carburant: 'hybride',
        categorieId: categoryMap['hybride'] || categoryMap['suv'] || categories[2]._id,
        immatriculation: 'KIA-NIRO-001-STR',
        description: 'SUV hybride moderne.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      
      // === CABRIOLETS ===
      {
        marque: 'Mazda', modele: 'MX-5', annee: 2021, couleur: 'Rouge',
        kilometrage: 15000, prixParJour: 70,
        transmission: 'manuelle', carburant: 'essence',
        categorieId: categoryMap['cabriolet'] || categories[3]._id,
        immatriculation: 'MX5-001-STR',
        description: 'Cabriolet sportif, plaisir de conduite assuré.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      
      // === UTILITAIRES ===
      {
        marque: 'Ford', modele: 'Transit', annee: 2020, couleur: 'Blanc',
        kilometrage: 45000, prixParJour: 50,
        transmission: 'manuelle', carburant: 'diesel',
        categorieId: categoryMap['utilitaire léger'] || categoryMap['utilitaire'] || categories[4]._id,
        immatriculation: 'TRANSIT-001-STR',
        description: 'Fourgon robuste et spacieux.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Renault', modele: 'Kangoo', annee: 2022, couleur: 'Blanc',
        kilometrage: 8000, prixParJour: 45,
        transmission: 'manuelle', carburant: 'diesel',
        categorieId: categoryMap['utilitaire léger'] || categoryMap['utilitaire'] || categories[4]._id,
        immatriculation: 'KANGOO-001-STR',
        description: 'Utilitaire pratique pour les pros.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      
      // === 4X4 / TOUT-TERRAIN ===
      {
        marque: 'Jeep', modele: 'Wrangler', annee: 2021, couleur: 'Vert',
        kilometrage: 20000, prixParJour: 110,
        transmission: 'manuelle', carburant: 'essence',
        categorieId: categoryMap['4x4 / tout-terrain'] || categoryMap['4x4'] || categories[5]._id,
        immatriculation: 'JEEP-001-STR',
        description: 'Icône du tout-terrain, robuste.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Land Rover', modele: 'Defender', annee: 2022, couleur: 'Noir',
        kilometrage: 5000, prixParJour: 120,
        transmission: 'automatique', carburant: 'diesel',
        categorieId: categoryMap['4x4 / tout-terrain'] || categoryMap['4x4'] || categories[5]._id,
        immatriculation: 'DEFENDER-001-STR',
        description: '4x4 tout-terrain, prêt pour l\'aventure.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      
      // === ÉLECTRIQUES ===
      {
        marque: 'Tesla', modele: 'Model 3', annee: 2022, couleur: 'Blanc',
        kilometrage: 8000, prixParJour: 95,
        transmission: 'automatique', carburant: 'électrique',
        categorieId: categoryMap['électrique'] || categories[6]._id,
        immatriculation: 'TESLA-M3-001-STR',
        description: 'Berline électrique moderne.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Tesla', modele: 'Model S', annee: 2022, couleur: 'Noir',
        kilometrage: 5000, prixParJour: 160,
        transmission: 'automatique', carburant: 'électrique',
        categorieId: categoryMap['électrique'] || categories[6]._id,
        immatriculation: 'TESLA-MS-001-STR',
        description: 'Berline électrique haut de gamme.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      },
      {
        marque: 'Renault', modele: 'Zoé', annee: 2021, couleur: 'Bleu',
        kilometrage: 18000, prixParJour: 55,
        transmission: 'automatique', carburant: 'électrique',
        categorieId: categoryMap['électrique'] || categories[6]._id,
        immatriculation: 'ZOE-001-STR',
        description: 'Citadine 100% électrique.',
        disponible: true, statut: 'disponible', localisation: 'Strasbourg',
        images: [{ url: '/placeholder-car.svg', public_id: null }], options: []
      }
    ];
    
    let nombreCrees = 0;
    let nombreErreurs = 0;
    
    console.log('');
    console.log('🚗 Création des voitures...');
    
    for (const voitureData of voitures) {
      try {
        const voiture = new Car(voitureData);
        await voiture.save();
        nombreCrees++;
        console.log(`✅ ${voitureData.marque} ${voitureData.modele} (${voitureData.immatriculation}) créée`);
      } catch (error) {
        nombreErreurs++;
        if (error.code === 11000) {
          console.log(`⚠️ ${voitureData.marque} ${voitureData.modele}: Immatriculation déjà existante`);
        } else {
          console.log(`❌ Erreur ${voitureData.marque} ${voitureData.modele}: ${error.message}`);
        }
      }
    }
    
    console.log('');
    console.log(`🎉 ${nombreCrees}/${voitures.length} voitures créées avec succès !`);
    if (nombreErreurs > 0) {
      console.log(`⚠️ ${nombreErreurs} erreurs (probablement des doublons)`);
    }
    
    // Statistiques finales
    const stats = {
      citadines: await Car.countDocuments({ marque: { $in: ['Renault', 'Peugeot'] }, modele: { $in: ['Clio', '208'] } }),
      bmwQ7: await Car.countDocuments({ marque: 'BMW', modele: 'Q7' }),
      electriques: await Car.countDocuments({ carburant: 'électrique' }),
      total: await Car.countDocuments()
    };
    
    console.log('');
    console.log('📊 STATISTIQUES FINALES:');
    console.log(`   • Total voitures: ${stats.total}`);
    console.log(`   • Citadines (Clio/208): ${stats.citadines}`);
    console.log(`   • BMW Q7 identiques: ${stats.bmwQ7}`);
    console.log(`   • Voitures électriques: ${stats.electriques}`);
    
    console.log('');
    console.log('🎯 EXEMPLES DE VOITURES IDENTIQUES:');
    const bmwQ7s = await Car.find({ marque: 'BMW', modele: 'Q7' });
    bmwQ7s.forEach((car, index) => {
      console.log(`   BMW Q7 #${index + 1}: ${car.immatriculation} - ${car.prixParJour}€/jour`);
    });
    
    await mongoose.disconnect();
    process.exit(0);
    
  } catch (error) {
    console.log('❌ Erreur:', error.message);
    process.exit(1);
  }
}

creerVoituresExemple(); 