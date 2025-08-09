const mongoose = require('mongoose');
const Category = require('../models/category.model');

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
  }
];

const initializeCategories = async () => {
  try {
    console.log('🗂️ Vérification des catégories...');
    
    // Vérifier si les catégories existent déjà
    const existingCategories = await Category.find();
    
    if (existingCategories.length === 0) {
      console.log('📝 Création des catégories par défaut...');
      
      // Créer les catégories
      const insertedCategories = await Category.insertMany(categories);
      console.log(`✅ ${insertedCategories.length} catégories initialisées avec succès:`);
      
      insertedCategories.forEach(cat => {
        console.log(`   - ${cat.name} (${cat.slug})`);
      });
    } else {
      console.log(`ℹ️ ${existingCategories.length} catégories existent déjà:`);
      existingCategories.forEach(cat => {
        console.log(`   - ${cat.name} (${cat.slug})`);
      });
    }
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation des catégories:', error);
    throw error;
  }
};

module.exports = initializeCategories; 