const mongoose = require('mongoose');
const Message = require('./src/models/Message');
const User = require('./src/models/User');
require('dotenv').config();

async function testMessagerie() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connecté à MongoDB');

    // Récupérer l'admin et le client
    const admin = await User.findOne({ role: 'admin' });
    const client = await User.findOne({ role: 'client' });

    if (!admin || !client) {
      console.log('❌ Utilisateurs non trouvés');
      console.log('Admin:', admin ? 'Trouvé' : 'Non trouvé');
      console.log('Client:', client ? 'Trouvé' : 'Non trouvé');
      return;
    }

    console.log('👥 Utilisateurs trouvés:');
    console.log(`   Admin: ${admin.firstName} ${admin.lastName} (${admin.email})`);
    console.log(`   Client: ${client.firstName} ${client.lastName} (${client.email})`);

    // Créer quelques messages de test
    const conversationId = Message.getConversationId(admin._id, client._id);
    
    const messages = [
      {
        sender: client._id,
        receiver: admin._id,
        content: 'Bonjour ! J\'ai une question sur les voitures disponibles.',
        conversationId,
        isRead: false
      },
      {
        sender: admin._id,
        receiver: client._id,
        content: 'Bonjour ! Je peux vous aider. Quelles voitures vous intéressent ?',
        conversationId,
        isRead: false
      },
      {
        sender: client._id,
        receiver: admin._id,
        content: 'Je cherche une voiture pour ce weekend.',
        conversationId,
        isRead: false
      }
    ];

    // Supprimer les anciens messages de test
    await Message.deleteMany({ conversationId });
    console.log('🧹 Anciens messages de test supprimés');

    // Insérer les nouveaux messages
    for (const messageData of messages) {
      const message = new Message(messageData);
      await message.save();
    }

    console.log(`✅ ${messages.length} messages de test créés`);

    // Vérifier les messages
    const allMessages = await Message.find({ conversationId })
      .populate('sender', 'firstName lastName email role')
      .populate('receiver', 'firstName lastName email role')
      .sort({ createdAt: 1 });

    console.log('\n📨 Messages dans la conversation:');
    allMessages.forEach((msg, index) => {
      console.log(`   ${index + 1}. ${msg.sender.firstName} → ${msg.receiver.firstName}: "${msg.content}"`);
    });

    console.log('\n🎯 Test du système de messagerie:');
    console.log('1. Connectez-vous en tant que client: ouiamnsr@gmail.com / password123');
    console.log('2. Vous devriez voir le bouton de chat (coin inférieur droit)');
    console.log('3. Cliquez dessus pour ouvrir la messagerie');
    console.log('4. Vous devriez voir une conversation avec l\'admin');

    console.log('\n👨‍💼 Test admin:');
    console.log('1. Connectez-vous en tant qu\'admin: admin@nascar.com / admin123');
    console.log('2. Allez dans le menu → "Chat"');
    console.log('3. Vous devriez voir la conversation avec le client');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

testMessagerie(); 