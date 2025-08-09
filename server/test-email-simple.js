const notificationService = require('./services/notificationService');

async function testEmailConfirmation() {
  try {
    console.log('🧪 Test d\'envoi d\'email de confirmation...');
    console.log('');

    // Données de test pour la réservation
    const reservationData = {
      id: 'TEST-123456789',
      startDate: '15/01/2025',
      endDate: '22/01/2025',
      duration: 7,
      totalPrice: 420,
      car: {
        marque: 'BMW',
        modele: 'X5',
        annee: 2023
      }
    };

    // Données de test pour le client
    const customerData = {
      prenom: 'Jean',
      nom: 'Dupont',
      email: 'test@example.com',
      telephone: '+33123456789',
      adresse: '123 Rue de Test',
      ville: 'Paris',
      codePostal: '75001',
      pays: 'France',
      livraisonType: 'agence',
      modePaiement: 'carte',
      conducteurSecondaire: true,
      prenomConducteur2: 'Marie',
      nomConducteur2: 'Martin',
      emailConducteur2: 'marie.martin@example.com',
      telephoneConducteur2: '+33123456788',
      numeroPermis2: '123456789',
      dateObtentionPermis2: '2020-01-15',
      categoriePermis2: 'B',
      notificationEmail: true,
      notificationSMS: false
    };

    console.log('📧 Configuration email actuelle:');
    console.log('  - EMAIL_HOST:', process.env.EMAIL_HOST || 'smtp.gmail.com');
    console.log('  - EMAIL_PORT:', process.env.EMAIL_PORT || 587);
    console.log('  - EMAIL_USER:', process.env.EMAIL_USER ? process.env.EMAIL_USER.substring(0, 10) + '...' : 'Non configuré');
    console.log('  - EMAIL_PASS:', process.env.EMAIL_PASS ? 'Configuré' : 'Non configuré');
    console.log('  - NODE_ENV:', process.env.NODE_ENV || 'development');
    console.log('');

    // Tester l'envoi d'email
    console.log('📧 Envoi de l\'email de confirmation...');
    const results = await notificationService.sendReservationConfirmation(reservationData, customerData);
    
    console.log('');
    console.log('✅ Résultats du test:');
    console.log('  - Email envoyé:', results.email.sent);
    console.log('  - SMS envoyé:', results.sms.sent);
    console.log('  - Erreur email:', results.email.error);
    console.log('  - Erreur SMS:', results.sms.error);
    console.log('');

    if (results.email.sent) {
      console.log('🎉 Email de confirmation envoyé avec succès !');
      console.log('📧 Vérifiez votre boîte email pour voir la confirmation.');
    } else {
      console.log('❌ Erreur lors de l\'envoi de l\'email:');
      console.log('   ', results.email.error);
      console.log('');
      console.log('🔧 Pour résoudre le problème:');
      console.log('   1. Configurez les variables d\'environnement EMAIL_USER et EMAIL_PASS');
      console.log('   2. Activez l\'authentification à 2 facteurs sur Gmail');
      console.log('   3. Générez un mot de passe d\'application');
    }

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
  console.log('');
}

testEmailConfirmation(); 