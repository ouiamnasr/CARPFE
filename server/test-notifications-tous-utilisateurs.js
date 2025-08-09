const mongoose = require('mongoose');
const User = require('./src/models/User');
const Message = require('./src/models/Message');

// Configuration MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

async function testNotificationsTousUtilisateurs() {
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

    // Supprimer les anciens messages de test
    console.log('\n🧹 Nettoyage des anciens messages de test...');
    await Message.deleteMany({
      content: { $regex: /🔔 Test notification/ }
    });
    console.log('✅ Anciens messages de test supprimés');

    // Créer des messages de test pour les notifications
    const testMessages = [
      // Messages de l'admin vers le client (client aura des notifications)
      {
        sender: admin._id,
        receiver: client._id,
        content: "🔔 Test notification 1 - Admin vers Client",
        conversationId: Message.getConversationId(admin._id, client._id)
      },
      {
        sender: admin._id,
        receiver: client._id,
        content: "🔔 Test notification 2 - Admin vers Client",
        conversationId: Message.getConversationId(admin._id, client._id)
      },
      // Messages du client vers l'admin (admin aura des notifications)
      {
        sender: client._id,
        receiver: admin._id,
        content: "🔔 Test notification 3 - Client vers Admin",
        conversationId: Message.getConversationId(admin._id, client._id)
      },
      {
        sender: client._id,
        receiver: admin._id,
        content: "🔔 Test notification 4 - Client vers Admin",
        conversationId: Message.getConversationId(admin._id, client._id)
      }
    ];

    console.log('\n📨 Création des messages de test...');
    
    for (const messageData of testMessages) {
      const message = new Message(messageData);
      await message.save();
      console.log(`✅ Message créé: "${messageData.content}"`);
    }

    // Vérifier les compteurs de messages non lus
    console.log('\n📊 Vérification des compteurs de messages non lus:');
    
    const clientUnreadCount = await Message.countDocuments({
      receiver: client._id,
      isRead: false
    });
    
    const adminUnreadCount = await Message.countDocuments({
      receiver: admin._id,
      isRead: false
    });

    console.log(`👤 Client (${client.firstName}): ${clientUnreadCount} messages non lus`);
    console.log(`👨‍💼 Admin (${admin.firstName}): ${adminUnreadCount} messages non lus`);

    console.log('\n🧪 Test des Notifications pour Tous les Utilisateurs:');
    console.log('1. Connectez-vous en tant que CLIENT');
    console.log('   - Email: ouiamnsr@gmail.com');
    console.log('   - Mot de passe: password123');
    console.log('   - Vous devriez voir un badge rouge avec "2"');
    console.log('');
    console.log('2. Connectez-vous en tant qu\'ADMIN');
    console.log('   - Email: admin@nascar.com');
    console.log('   - Mot de passe: admin123');
    console.log('   - Vous devriez voir un badge rouge avec "2"');
    console.log('');
    console.log('3. Test de Marquage comme Lu:');
    console.log('   - Ouvrez une conversation');
    console.log('   - Le badge devrait disparaître');
    console.log('   - Le texte redevient normal');

    console.log('\n🔧 Instructions de test:');
    console.log('- Badge rouge = Messages non lus');
    console.log('- Badge disparaît = Messages marqués comme lus');
    console.log('- Fonctionne pour ADMIN et CLIENT');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

// Exécuter le script
testNotificationsTousUtilisateurs(); 