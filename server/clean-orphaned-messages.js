const mongoose = require('mongoose');
const Message = require('./src/models/Message');
const User = require('./src/models/User');
require('dotenv').config();

async function cleanOrphanedMessages() {
  try {
    console.log('🔍 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connexion réussie');

    // Récupérer tous les utilisateurs
    const users = await User.find({}, '_id');
    const userIds = users.map(user => user._id.toString());
    console.log(`📊 ${userIds.length} utilisateurs trouvés`);

    // Trouver les messages avec des sender ou receiver invalides
    const orphanedMessages = await Message.find({
      $or: [
        { sender: { $nin: userIds } },
        { receiver: { $nin: userIds } },
        { sender: null },
        { receiver: null }
      ]
    });

    console.log(`🗑️ ${orphanedMessages.length} messages orphelins trouvés`);

    if (orphanedMessages.length > 0) {
      console.log('📋 Messages orphelins:');
      orphanedMessages.forEach(msg => {
        console.log(`  - ID: ${msg._id}, Sender: ${msg.sender}, Receiver: ${msg.receiver}`);
      });

      // Supprimer les messages orphelins
      const result = await Message.deleteMany({
        $or: [
          { sender: { $nin: userIds } },
          { receiver: { $nin: userIds } },
          { sender: null },
          { receiver: null }
        ]
      });

      console.log(`✅ ${result.deletedCount} messages orphelins supprimés`);
    } else {
      console.log('✅ Aucun message orphelin trouvé');
    }

    // Vérifier les conversations restantes
    const remainingMessages = await Message.countDocuments();
    console.log(`📊 ${remainingMessages} messages restants`);

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnexion de MongoDB');
  }
}

cleanOrphanedMessages(); 