const mongoose = require('mongoose');
const User = require('./src/models/User');
const notificationService = require('./services/notificationService');
const { sendContractByEmail } = require('./src/utils/contractGenerator');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

async function testAuthEmail() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Créer un utilisateur de test
    const testUserData = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test.user@example.com',
      password: 'password123',
      phoneNumber: '+33123456789',
      address: '123 Test Street, Paris',
      role: 'client'
    };

    console.log('🧪 Test d\'inscription avec email...');
    
    // Simuler l'inscription
    const user = await User.create(testUserData);
    console.log('✅ Utilisateur créé:', user.email);

    // Envoyer l'email de bienvenue
    console.log('📧 Envoi de l\'email de bienvenue...');
    
    // Envoyer l'email de bienvenue
    await notificationService.sendWelcomeEmail(user.email, {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      address: user.address
    });

    // Créer des données de test pour le contrat d'information
    const welcomeContractData = {
      contractNumber: `WELCOME-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      date: new Date(),
      rental: {
        startDate: new Date(),
        endDate: new Date(),
        dailyRate: 0,
        totalPrice: 0
      },
      vehicle: {
        brand: 'Information',
        model: 'Bienvenue',
        year: new Date().getFullYear(),
        color: 'N/A',
        category: 'Information',
        transmission: 'N/A',
        fuelType: 'N/A',
        licensePlate: 'N/A',
        mileage: 0
      },
      client: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phoneNumber || 'Non fourni',
        address: user.address || 'Non fournie',
        city: 'Non fournie',
        postalCode: 'Non fourni',
        country: 'France',
        conducteurSecondaire: false
      }
    };

    // Créer une réservation fictive pour le contrat
    const welcomeReservation = {
      _id: `welcome-${user._id}`,
      userId: user._id,
      carId: 'welcome-car',
      dateDebut: new Date(),
      dateFin: new Date(),
      montantTotal: 0,
      statut: 'information',
      clientInfo: {
        prenom: user.firstName,
        nom: user.lastName,
        email: user.email,
        telephone: user.phoneNumber || 'Non fourni'
      }
    };

    // Créer une voiture fictive pour le contrat
    const welcomeCar = {
      _id: 'welcome-car',
      marque: 'CarPFE',
      modele: 'Information',
      annee: new Date().getFullYear(),
      couleur: 'N/A',
      categorie: 'Information',
      transmission: 'N/A',
      carburant: 'N/A',
      immatriculation: 'N/A',
      kilometrage: 0,
      prixParJour: 0
    };

    // Envoyer l'email avec contrat d'information
    const result = await sendContractByEmail(welcomeReservation, welcomeCar, user, welcomeContractData);
    
    console.log('✅ Email de bienvenue envoyé avec succès!');
    console.log('📄 Contrat généré:', result.contractNumber);
    console.log('📁 Fichier sauvegardé:', result.filePath);
    console.log('📧 Résultats email:', result.emailResults);

    console.log('\n🧪 Test terminé avec succès!');
    console.log('📧 Vérifiez votre boîte email pour voir l\'email de bienvenue.');

    // Nettoyer l'utilisateur de test
    await User.findByIdAndDelete(user._id);
    console.log('🧹 Utilisateur de test supprimé');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

// Configuration pour le mode développement
if (process.env.NODE_ENV !== 'production') {
  console.log('🔧 Mode développement: Email sera simulé');
  console.log('📧 Pour tester avec un vrai email, configurez les variables d\'environnement:');
  console.log('  - EMAIL_USER=your_email@gmail.com');
  console.log('  - EMAIL_PASS=your_app_password');
  console.log('  - EMAIL_HOST=smtp.gmail.com');
  console.log('  - EMAIL_PORT=587');
}

testAuthEmail(); 