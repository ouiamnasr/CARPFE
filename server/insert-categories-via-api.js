const axios = require('axios');
require('dotenv').config();

// Configuration
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5001/api';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@nascar.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// Liste des catégories à insérer
const categories = [
  {
    name: 'Citadine',
    description: 'Petite voiture idéale pour la ville, économique et facile à garer.'
  },
  {
    name: 'Berline',
    description: 'Confort et espace, parfaite pour les trajets en famille ou professionnels.'
  },
  {
    name: 'SUV',
    description: 'Véhicule surélevé, grand espace, adapté aux longs trajets.'
  },
  {
    name: 'Cabriolet',
    description: 'Voiture décapotable pour profiter des beaux jours.'
  },
  {
    name: 'Voiture de luxe',
    description: 'Modèles haut de gamme pour une expérience premium.'
  },
  {
    name: 'Utilitaire léger',
    description: 'Parfait pour petits déménagements ou transport de matériel.'
  },
  {
    name: '4x4 / Tout-terrain',
    description: 'Robuste, pour routes difficiles ou hors route.'
  },
  {
    name: 'Électrique',
    description: 'Véhicule 100% électrique, silencieux et écologique.'
  },
  {
    name: 'Hybride',
    description: 'Combine moteur thermique et électrique pour plus d\'économie.'
  },
  {
    name: 'Minibus / Monospace',
    description: 'Idéal pour familles nombreuses ou petits groupes.'
  },
  {
    name: 'Berline compacte',
    description: 'Berlines de taille compacte, parfaites pour les petits trajets.'
  },
  {
    name: 'Berline intermédiaire',
    description: 'Berlines de taille moyenne, confortables pour les trajets quotidiens.'
  },
  {
    name: 'Berline haut de gamme',
    description: 'Berlines luxueuses avec équipements premium et confort optimal.'
  },
  {
    name: 'Break (familiale)',
    description: 'Voitures familiales spacieuses avec grand coffre, idéales pour les voyages.'
  },
  {
    name: 'SUV compact',
    description: 'SUV de petite taille, polyvalents pour ville et route.'
  },
  {
    name: 'SUV intermédiaire',
    description: 'SUV de taille moyenne, parfaits pour famille et loisirs.'
  },
  {
    name: 'SUV premium / de luxe',
    description: 'SUV haut de gamme avec équipements luxueux et performances élevées.'
  },
  {
    name: 'Monospace / Minivan',
    description: 'Véhicules spacieux avec 7-8 places, idéaux pour familles nombreuses.'
  },
  {
    name: 'Pick-up',
    description: 'Véhicules utilitaires avec benne, parfaits pour transport de marchandises.'
  },
  {
    name: '4x4 tout-terrain',
    description: 'Véhicules tout-terrain robustes pour terrains difficiles.'
  },
  {
    name: 'Hybride rechargeable',
    description: 'Voitures hybrides avec batterie rechargeable pour autonomie électrique étendue.'
  },
  {
    name: '100% électrique',
    description: 'Voitures entièrement électriques, zéro émission et économiques.'
  },
  {
    name: 'Voiture de sport',
    description: 'Voitures hautes performances pour passionnés de vitesse.'
  },
  {
    name: 'Prestige / Luxe',
    description: 'Voitures de luxe avec finitions exceptionnelles et équipements premium.'
  },
  {
    name: 'Collection / Vintage',
    description: 'Voitures de collection et modèles vintage pour passionnés.'
  },
  {
    name: 'Minibus 7-9 places',
    description: 'Véhicules de transport collectif pour groupes de 7 à 9 personnes.'
  },
  {
    name: 'Bus / Autocar',
    description: 'Véhicules de transport collectif pour grands groupes (optionnel).'
  },
  {
    name: 'Camionnette',
    description: 'Véhicules utilitaires légers pour transport professionnel.'
  },
  {
    name: 'Fourgon',
    description: 'Véhicules utilitaires avec espace de chargement fermé.'
  },
  {
    name: 'Camion de déménagement',
    description: 'Véhicules de grande capacité pour déménagements et transport lourd.'
  },
  {
    name: 'Scooter / Moto',
    description: 'Véhicules deux-roues pour mobilité urbaine rapide.'
  },
  {
    name: 'Véhicule sans permis',
    description: 'Véhicules légers accessibles sans permis de conduire.'
  },
  {
    name: 'Transmission manuelle',
    description: 'Véhicules avec boîte de vitesses manuelle.'
  },
  {
    name: 'Transmission automatique',
    description: 'Véhicules avec boîte de vitesses automatique.'
  },
  {
    name: 'Essence',
    description: 'Véhicules fonctionnant à l\'essence.'
  },
  {
    name: 'Diesel',
    description: 'Véhicules fonctionnant au diesel.'
  }
];

// Fonction pour se connecter en tant qu'admin
async function loginAsAdmin() {
  try {
    console.log('🔐 Connexion en tant qu\'administrateur...');
    
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    });

    if (response.data.success) {
      const token = response.data.data.accessToken;
      console.log('✅ Connexion réussie');
      return token;
    } else {
      throw new Error('Échec de la connexion');
    }
  } catch (error) {
    console.error('❌ Erreur de connexion:', error.response?.data?.message || error.message);
    throw error;
  }
}

// Fonction pour obtenir les catégories existantes
async function getExistingCategories(token) {
  try {
    const response = await axios.get(`${API_BASE_URL}/categories`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data.data || [];
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des catégories:', error.response?.data?.message || error.message);
    return [];
  }
}

// Fonction pour créer une catégorie
async function createCategory(token, categoryData) {
  try {
    const response = await axios.post(`${API_BASE_URL}/categories`, categoryData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  } catch (error) {
    throw error;
  }
}

// Fonction principale
async function insertCategories() {
  try {
    console.log('🚀 Démarrage de l\'insertion des catégories via l\'API');
    console.log('─'.repeat(60));

    // 1. Se connecter en tant qu'admin
    const token = await loginAsAdmin();

    // 2. Récupérer les catégories existantes
    console.log('\n📋 Récupération des catégories existantes...');
    const existingCategories = await getExistingCategories(token);
    const existingNames = existingCategories.map(cat => cat.name.toLowerCase());
    
    console.log(`📊 ${existingCategories.length} catégories existantes trouvées`);

    // 3. Insérer les nouvelles catégories
    console.log('\n🔄 Début de l\'insertion des nouvelles catégories...');
    console.log('─'.repeat(60));

    let insertedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    for (const categoryData of categories) {
      try {
        // Vérifier si la catégorie existe déjà
        if (existingNames.includes(categoryData.name.toLowerCase())) {
          console.log(`⏭️  "${categoryData.name}" - Déjà existante`);
          skippedCount++;
          continue;
        }

        // Créer la catégorie via l'API
        const result = await createCategory(token, categoryData);
        
        console.log(`✅ "${categoryData.name}" - Insérée avec succès`);
        insertedCount++;

        // Ajouter à la liste des existantes pour éviter les doublons
        existingNames.push(categoryData.name.toLowerCase());

      } catch (error) {
        console.error(`❌ "${categoryData.name}" - Erreur:`, error.response?.data?.message || error.message);
        errorCount++;
      }
    }

    // 4. Afficher le résumé
    console.log('\n' + '─'.repeat(60));
    console.log('📊 RÉSUMÉ DE L\'INSERTION');
    console.log('─'.repeat(60));
    console.log(`✅ Catégories insérées: ${insertedCount}`);
    console.log(`⏭️  Catégories ignorées (déjà existantes): ${skippedCount}`);
    console.log(`❌ Erreurs: ${errorCount}`);
    console.log(`📝 Total traité: ${insertedCount + skippedCount + errorCount}`);

    // 5. Afficher toutes les catégories finales
    console.log('\n📋 Catégories finales dans la base de données:');
    console.log('─'.repeat(60));
    
    const finalCategories = await getExistingCategories(token);
    finalCategories.forEach((category, index) => {
      console.log(`${index + 1}. ${category.name}${category.description ? ` - ${category.description}` : ''}`);
    });

    console.log(`\nTotal final: ${finalCategories.length} catégories`);
    console.log('\n✅ Script terminé avec succès !');

  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
    process.exit(1);
  }
}

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
  console.error('❌ Erreur non gérée:', err);
  process.exit(1);
});

// Lancer le script
insertCategories(); 