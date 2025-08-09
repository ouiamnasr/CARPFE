const mongoose = require('mongoose');
const User = require('./src/models/User');
const Message = require('./src/models/Message');

// Configuration MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

async function createConversationsForExistingClients() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Trouver l'admin
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.error('❌ Aucun admin trouvé dans la base de données');
      return;
    }
    console.log(`👨‍💼 Admin trouvé: ${admin.firstName} ${admin.lastName}`);

    // Trouver tous les clients
    const clients = await User.find({ role: 'client' });
    console.log(`👥 ${clients.length} clients trouvés`);

    let conversationsCreated = 0;
    let conversationsSkipped = 0;

    for (const client of clients) {
      try {
        // Vérifier si une conversation existe déjà
        const conversationId = Message.getConversationId(admin._id, client._id);
        const existingMessage = await Message.findOne({ conversationId });

        if (existingMessage) {
          console.log(`⏭️  Conversation existante pour ${client.firstName} ${client.lastName}`);
          conversationsSkipped++;
          continue;
        }

        // Créer un message de bienvenue
        const welcomeMessage = new Message({
          sender: admin._id,
          receiver: client._id,
          content: `Bienvenue ${client.firstName} ! Comment puis-je vous aider aujourd'hui ?`,
          conversationId: conversationId
        });

        await welcomeMessage.save();
        console.log(`✅ Conversation créée pour ${client.firstName} ${client.lastName} (${client.email})`);
        conversationsCreated++;

      } catch (error) {
        console.error(`❌ Erreur pour ${client.email}:`, error.message);
      }
    }

    console.log('\n📊 Résumé:');
    console.log(`✅ Conversations créées: ${conversationsCreated}`);
    console.log(`⏭️  Conversations existantes: ${conversationsSkipped}`);
    console.log(`📧 Total clients traités: ${clients.length}`);

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

// Exécuter le script
createConversationsForExistingClients(); 