// Forcer le mode production
process.env.NODE_ENV = 'production';
process.env.EMAIL_HOST = 'smtp.gmail.com';
process.env.EMAIL_PORT = '587';
process.env.EMAIL_USER = 'ouiamnsr@gmail.com';
process.env.EMAIL_PASS = 'caowazvtuiwlgavq';
process.env.EMAIL_ENABLED = 'true';

const notificationService = require('./services/notificationService');

async function testEmailProduction() {
  try {
    console.log('🧪 Test d\'envoi d\'email en mode PRODUCTION...');
    console.log('');

    console.log('📧 Configuration email:');
    console.log('  - EMAIL_HOST:', process.env.EMAIL_HOST);
    console.log('  - EMAIL_PORT:', process.env.EMAIL_PORT);
    console.log('  - EMAIL_USER:', process.env.EMAIL_USER);
    console.log('  - EMAIL_PASS:', process.env.EMAIL_PASS ? 'Configuré' : 'Non configuré');
    console.log('  - NODE_ENV:', process.env.NODE_ENV);
    console.log('');

    // Données de test
    const reservationData = {
      id: 'TEST-PROD-123456789',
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
      email: 'ouiamnsr@gmail.com', // Votre email pour recevoir le test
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

    console.log('📧 Envoi de l\'email de confirmation...');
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
      console.log('📧 Vérifiez votre boîte email: ouiamnsr@gmail.com');
    } else {
      console.log('❌ Email non envoyé');
      console.log('🔍 Erreur:', results.email.error);
      console.log('');
      console.log('🔧 Vérifications:');
      console.log('  1. Vérifiez que l\'authentification à 2 facteurs est activée sur Gmail');
      console.log('  2. Vérifiez que le mot de passe d\'application est correct');
      console.log('  3. Vérifiez que l\'email ouiamnsr@gmail.com est correct');
    }

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.log('');
    console.log('🔧 Dépannage:');
    console.log('  1. Vérifiez la configuration Gmail');
    console.log('  2. Vérifiez le mot de passe d\'application');
    console.log('  3. Vérifiez que l\'authentification à 2 facteurs est activée');
  }
}

console.log('🚀 Test en mode PRODUCTION');
console.log('📧 Email de test sera envoyé à: ouiamnsr@gmail.com');
console.log('');

testEmailProduction(); 