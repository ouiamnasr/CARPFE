const mongoose = require('mongoose');
const User = require('./src/models/User');
const Message = require('./src/models/Message');

// Configuration MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

async function testNotifications() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Trouver l'admin et un client
    const admin = await User.findOne({ role: 'admin' });
    const client = await User.findOne({ role: 'client' });

    if (!admin || !client) {
      console.error('❌ Admin ou client non trouvé');
      return;
    }

    console.log(`👨‍💼 Admin: ${admin.firstName} ${admin.lastName}`);
    console.log(`👤 Client: ${client.firstName} ${client.lastName}`);

    // Créer des messages de test pour les notifications
    const testMessages = [
      {
        sender: admin._id,
        receiver: client._id,
        content: "🔔 Test notification 1 - Message de l'admin",
        conversationId: Message.getConversationId(admin._id, client._id)
      },
      {
        sender: client._id,
        receiver: admin._id,
        content: "🔔 Test notification 2 - Réponse du client",
        conversationId: Message.getConversationId(admin._id, client._id)
      },
      {
        sender: admin._id,
        receiver: client._id,
        content: "🔔 Test notification 3 - Message final de l'admin",
        conversationId: Message.getConversationId(admin._id, client._id)
      }
    ];

    console.log('\n📨 Création des messages de test...');
    
    for (const messageData of testMessages) {
      const message = new Message(messageData);
      await message.save();
      console.log(`✅ Message créé: "${messageData.content}"`);
    }

    console.log('\n📊 Test des Notifications:');
    console.log('1. Connectez-vous en tant que client');
    console.log('2. Regardez le badge rouge sur le bouton de chat');
    console.log('3. Ouvrez la conversation avec l\'admin');
    console.log('4. Vérifiez que le badge disparaît');
    console.log('5. Testez en tant qu\'admin aussi');

    console.log('\n🔧 Instructions de test:');
    console.log('- Client: ouiamnsr@gmail.com / password123');
    console.log('- Admin: admin@nascar.com / admin123');
    console.log('- Badge rouge devrait apparaître avec "3"');
    console.log('- Ouvrir la conversation marque comme lu');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

// Exécuter le script
testNotifications(); 