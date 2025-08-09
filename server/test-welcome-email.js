const notificationService = require('./services/notificationService');
const { sendContractByEmail } = require('./src/utils/contractGenerator');

async function testWelcomeEmail() {
  try {
    console.log('🧪 Test d\'envoi d\'email de bienvenue...');
    
    // Données de test pour un nouvel utilisateur
    const testUser = {
      _id: 'test-user-welcome-123',
      firstName: 'Marie',
      lastName: 'Dubois',
      email: 'marie.dubois@example.com',
      phoneNumber: '+33123456789',
      address: '456 Avenue de la Test, 75002 Paris',
      role: 'client'
    };

    console.log('📧 Envoi de l\'email de bienvenue...');
    
    // Envoyer l'email de bienvenue
    await notificationService.sendWelcomeEmail(testUser.email, {
      firstName: testUser.firstName,
      lastName: testUser.lastName,
      email: testUser.email,
      phoneNumber: testUser.phoneNumber,
      address: testUser.address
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
        firstName: testUser.firstName,
        lastName: testUser.lastName,
        email: testUser.email,
        phone: testUser.phoneNumber || 'Non fourni',
        address: testUser.address || 'Non fournie',
        city: 'Non fournie',
        postalCode: 'Non fourni',
        country: 'France',
        conducteurSecondaire: false
      }
    };

    // Créer une réservation fictive pour le contrat
    const welcomeReservation = {
      _id: `welcome-${testUser._id}`,
      userId: testUser._id,
      carId: 'welcome-car',
      dateDebut: new Date(),
      dateFin: new Date(),
      montantTotal: 0,
      statut: 'information',
      clientInfo: {
        prenom: testUser.firstName,
        nom: testUser.lastName,
        email: testUser.email,
        telephone: testUser.phoneNumber || 'Non fourni'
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
    const result = await sendContractByEmail(welcomeReservation, welcomeCar, testUser, welcomeContractData);
    
    console.log('✅ Email de bienvenue envoyé avec succès!');
    console.log('📄 Contrat généré:', result.contractNumber);
    console.log('📁 Fichier sauvegardé:', result.filePath);
    console.log('📧 Résultats email:', result.emailResults);

    console.log('\n🧪 Test terminé avec succès!');
    console.log('📧 Vérifiez votre boîte email pour voir l\'email de bienvenue.');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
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

testWelcomeEmail(); 