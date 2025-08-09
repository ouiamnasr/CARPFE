const mongoose = require('mongoose');
const User = require('./src/models/User');
const Document = require('./src/models/Document');
require('dotenv').config();

async function createTestUsers() {
  try {
    // Connexion à la base de données
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connecté à MongoDB');

    // Supprimer les utilisateurs de test existants
    await User.deleteMany({ email: { $regex: /test@|admin-test@/ } });
    await Document.deleteMany({});
    console.log('🧹 Nettoyage des données de test');

    // Créer des utilisateurs de test
    const testUsers = [
      {
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'test1@example.com',
        password: 'password123',
        phoneNumber: '+33 1 23 45 67 89',
        address: {
          street: '123 Rue de la Paix',
          city: 'Paris',
          state: 'Île-de-France',
          zipCode: '75001',
          country: 'France'
        },
        role: 'client',
        isVerified: true
      },
      {
        firstName: 'Marie',
        lastName: 'Martin',
        email: 'test2@example.com',
        password: 'password123',
        phoneNumber: '+33 1 98 76 54 32',
        address: {
          street: '456 Avenue des Champs',
          city: 'Lyon',
          state: 'Auvergne-Rhône-Alpes',
          zipCode: '69001',
          country: 'France'
        },
        role: 'client',
        isVerified: false
      },
      {
        firstName: 'Pierre',
        lastName: 'Durand',
        email: 'test3@example.com',
        password: 'password123',
        phoneNumber: '+33 1 55 44 33 22',
        address: {
          street: '789 Boulevard Central',
          city: 'Marseille',
          state: 'Provence-Alpes-Côte d\'Azur',
          zipCode: '13001',
          country: 'France'
        },
        role: 'client',
        isVerified: true
      },
      {
        firstName: 'Admin',
        lastName: 'Test',
        email: 'admin-test@example.com',
        password: 'password123',
        phoneNumber: '+33 1 11 11 11 11',
        address: {
          street: '999 Rue Admin',
          city: 'Paris',
          state: 'Île-de-France',
          zipCode: '75000',
          country: 'France'
        },
        role: 'admin',
        isVerified: true
      }
    ];

    const createdUsers = [];
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`✅ Utilisateur créé: ${user.firstName} ${user.lastName}`);
    }

    // Créer des documents pour les utilisateurs
    const documents = [
      {
        userId: createdUsers[0]._id,
        type: 'permis',
        originalName: 'permis_jean_dupont.pdf',
        fileName: 'permis_jean_dupont_123456.pdf',
        filePath: '/uploads/documents/permis_jean_dupont_123456.pdf',
        fileSize: 1024000,
        mimeType: 'application/pdf',
        isVerified: true
      },
      {
        userId: createdUsers[0]._id,
        type: 'passeport',
        originalName: 'passeport_jean_dupont.jpg',
        fileName: 'passeport_jean_dupont_789012.jpg',
        filePath: '/uploads/documents/passeport_jean_dupont_789012.jpg',
        fileSize: 2048000,
        mimeType: 'image/jpeg',
        isVerified: true
      },
      {
        userId: createdUsers[1]._id,
        type: 'carte_identite',
        originalName: 'cni_marie_martin.pdf',
        fileName: 'cni_marie_martin_345678.pdf',
        filePath: '/uploads/documents/cni_marie_martin_345678.pdf',
        fileSize: 1536000,
        mimeType: 'application/pdf',
        isVerified: false
      },
      {
        userId: createdUsers[2]._id,
        type: 'permis',
        originalName: 'permis_pierre_durand.pdf',
        fileName: 'permis_pierre_durand_901234.pdf',
        filePath: '/uploads/documents/permis_pierre_durand_901234.pdf',
        fileSize: 1280000,
        mimeType: 'application/pdf',
        isVerified: true
      }
    ];

    for (const docData of documents) {
      const document = new Document(docData);
      await document.save();
      
      // Ajouter le document à l'utilisateur
      const user = await User.findById(docData.userId);
      user.documents.push(document._id);
      await user.save();
      
      console.log(`📄 Document créé: ${document.originalName} pour ${user.firstName} ${user.lastName}`);
    }

    console.log('\n🎉 Utilisateurs de test créés avec succès!');
    console.log('📊 Résumé:');
    console.log(`   - ${createdUsers.length} utilisateurs créés`);
    console.log(`   - ${documents.length} documents créés`);
    console.log('\n🔑 Identifiants de connexion:');
    createdUsers.forEach(user => {
      console.log(`   - ${user.email} / password123`);
    });

  } catch (error) {
    console.error('❌ Erreur lors de la création des utilisateurs de test:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

createTestUsers(); 