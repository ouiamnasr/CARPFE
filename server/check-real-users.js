const mongoose = require('mongoose');
const User = require('./src/models/User');
const Document = require('./src/models/Document');
require('dotenv').config();

async function checkRealUsers() {
  try {
    // Connexion à la base de données
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connecté à MongoDB');

    // Récupérer tous les utilisateurs
    const allUsers = await User.find({}).populate('documents');
    console.log(`📊 Total utilisateurs dans la base: ${allUsers.length}`);

    console.log('\n👥 Liste des utilisateurs:');
    allUsers.forEach((user, index) => {
      console.log(`\n${index + 1}. ${user.firstName} ${user.lastName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Rôle: ${user.role}`);
      console.log(`   Vérifié: ${user.isVerified ? '✅' : '❌'}`);
      console.log(`   Documents: ${user.documents ? user.documents.length : 0}`);
      console.log(`   Date d'inscription: ${user.createdAt.toLocaleDateString('fr-FR')}`);
    });

    // Filtrer seulement les clients
    const clients = allUsers.filter(user => user.role === 'client');
    console.log(`\n🔍 Clients inscrits: ${clients.length}`);
    
    clients.forEach((client, index) => {
      console.log(`   ${index + 1}. ${client.firstName} ${client.lastName} (${client.email})`);
    });

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

checkRealUsers(); 