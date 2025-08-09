const mongoose = require('mongoose');
const User = require('./src/models/User');
const Document = require('./src/models/Document');
require('dotenv').config();

async function cleanTestUsersOnly() {
  try {
    // Connexion à la base de données
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connecté à MongoDB');

    // Supprimer seulement les utilisateurs de test
    const deleteResult = await User.deleteMany({
      $or: [
        { email: { $regex: /test@/ } },
        { email: { $regex: /admin-test@/ } },
        { firstName: { $in: ['Jean', 'Marie', 'Pierre', 'Admin'] } }
      ]
    });
    console.log(`🧹 ${deleteResult.deletedCount} utilisateurs de test supprimés`);

    // Supprimer les documents associés aux utilisateurs de test
    const docResult = await Document.deleteMany({
      userId: { $exists: false } // Supprimer les documents orphelins
    });
    console.log(`📄 ${docResult.deletedCount} documents de test supprimés`);

    // Vérifier les utilisateurs restants
    const remainingUsers = await User.find({});
    console.log(`\n📊 Utilisateurs restants: ${remainingUsers.length}`);
    
    remainingUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.firstName} ${user.lastName} (${user.email})`);
    });

    console.log('\n✅ Nettoyage terminé! Seuls les vrais utilisateurs inscrits restent.');

  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

cleanTestUsersOnly(); 