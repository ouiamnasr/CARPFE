const mongoose = require('mongoose');
const User = require('./src/models/User');
const Document = require('./src/models/Document');
require('dotenv').config();

async function cleanTestData() {
  try {
    // Connexion à la base de données
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connecté à MongoDB');

    // Supprimer tous les utilisateurs de test
    const deleteResult = await User.deleteMany({
      $or: [
        { email: { $regex: /test@/ } },
        { email: { $regex: /admin-test@/ } },
        { firstName: { $in: ['Jean', 'Marie', 'Pierre', 'Admin'] } }
      ]
    });
    console.log(`🧹 ${deleteResult.deletedCount} utilisateurs de test supprimés`);

    // Supprimer tous les documents
    const docResult = await Document.deleteMany({});
    console.log(`📄 ${docResult.deletedCount} documents supprimés`);

    console.log('✅ Nettoyage terminé avec succès!');

  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

cleanTestData(); 