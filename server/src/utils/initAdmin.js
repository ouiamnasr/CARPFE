const User = require('../models/User');

const initializeAdmin = async () => {
  try {
    // Vérifier si l'admin existe déjà
    const adminExists = await User.findOne({ email: 'admin@admin.com' });

    if (!adminExists) {
      // Créer le compte admin
      const admin = new User({
        firstName: 'Admin',
        lastName: 'NASCAR',
        email: 'admin@admin.com',
        password: 'admin123', // Le middleware pre('save') va hasher le mot de passe
        phoneNumber: '0123456789',
        role: 'admin',
        isVerified: true
      });

      // Sauvegarder dans la base de données
      await admin.save();
      console.log('✅ Compte administrateur créé avec succès');
    } else {
      console.log('ℹ️ Le compte administrateur existe déjà');
    }
  } catch (error) {
    console.error('❌ Erreur lors de la création du compte administrateur:', error);
  }
};

module.exports = initializeAdmin; 