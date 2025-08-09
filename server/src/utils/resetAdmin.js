const User = require('../models/User');
const connectDB = require('../config/db');
require('dotenv').config();

const resetAdmin = async () => {
  try {
    // Connexion à la base de données
    await connectDB();
    
    // Supprimer l'ancien admin
    await User.deleteOne({ email: 'admin@admin.com' });
    console.log('✅ Ancien compte admin supprimé');

    // Créer le nouveau compte admin
    const admin = new User({
      firstName: 'Admin',
      lastName: 'NASCAR',
      email: 'admin@admin.com',
      password: 'admin123',
      phoneNumber: '0123456789',
      role: 'admin',
      isVerified: true
    });

    // Sauvegarder dans la base de données
    await admin.save();
    console.log('✅ Nouveau compte admin créé avec succès');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la réinitialisation du compte admin:', error);
    process.exit(1);
  }
};

resetAdmin(); 