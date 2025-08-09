const notificationService = require('./services/notificationService');

async function testEmailQuick() {
  try {
    console.log('🧪 Test rapide d\'envoi d\'email de confirmation...');
    console.log('');

    // Données de test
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
      notificationEmail: true,
      notificationSMS: false
    };

    console.log('📧 Test d\'envoi d\'email...');
    const results = await notificationService.sendReservationConfirmation(reservationData, customerData);
    
    console.log('');
    console.log('✅ Résultats:');
    console.log('  - Email envoyé:', results.email.sent);
    console.log('  - SMS envoyé:', results.sms.sent);
    console.log('  - Erreur email:', results.email.error);
    console.log('  - Erreur SMS:', results.sms.error);
    console.log('');

    if (results.email.sent) {
      console.log('🎉 Email de confirmation envoyé avec succès !');
    } else {
      console.log('❌ Email non envoyé (normal en mode développement)');
      console.log('📧 Pour tester avec un vrai email, configurez les variables d\'environnement');
    }

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

console.log('🔧 Mode développement: Email sera simulé');
console.log('📧 Pour tester avec un vrai email, configurez:');
console.log('  - EMAIL_USER=your_email@gmail.com');
console.log('  - EMAIL_PASS=your_app_password');
console.log('  - NODE_ENV=production');
console.log('');

testEmailQuick(); 