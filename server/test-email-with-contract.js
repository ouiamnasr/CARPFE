// Forcer le mode production
process.env.NODE_ENV = 'production';
process.env.EMAIL_HOST = 'smtp.gmail.com';
process.env.EMAIL_PORT = '587';
process.env.EMAIL_USER = 'ouiamnsr@gmail.com';
process.env.EMAIL_PASS = 'caowazvtuiwlgavq';
process.env.EMAIL_ENABLED = 'true';

const { sendContractByEmail } = require('./src/utils/contractGenerator');

async function testEmailWithContract() {
  try {
    console.log('🧪 Test d\'envoi d\'email avec CONTRAT en mode PRODUCTION...');
    console.log('');

    console.log('📧 Configuration email:');
    console.log('  - EMAIL_HOST:', process.env.EMAIL_HOST);
    console.log('  - EMAIL_PORT:', process.env.EMAIL_PORT);
    console.log('  - EMAIL_USER:', process.env.EMAIL_USER);
    console.log('  - EMAIL_PASS:', process.env.EMAIL_PASS ? 'Configuré' : 'Non configuré');
    console.log('  - NODE_ENV:', process.env.NODE_ENV);
    console.log('');

    // Données de test pour la réservation
    const testReservation = {
      _id: 'test-reservation-contract-123',
      userId: 'test-user-123',
      carId: 'test-car-123',
      dateDebut: new Date('2025-01-15'),
      dateFin: new Date('2025-01-22'),
      montantTotal: 420,
      statut: 'en attente',
      clientInfo: {
        prenom: 'Jean',
        nom: 'Dupont',
        email: 'ouiamnsr@gmail.com',
        telephone: '+33123456789',
        adresse: '123 Rue de Test',
        ville: 'Paris',
        codePostal: '75001',
        pays: 'France',
        conducteurSecondaire: true,
        prenomConducteur2: 'Marie',
        nomConducteur2: 'Martin',
        emailConducteur2: 'marie.martin@example.com',
        telephoneConducteur2: '+33123456788',
        numeroPermis2: '123456789',
        dateObtentionPermis2: '2020-01-15',
        categoriePermis2: 'B'
      }
    };

    // Données de test pour la voiture
    const testCar = {
      _id: 'test-car-123',
      marque: 'BMW',
      modele: 'Série 3',
      annee: 2023,
      couleur: 'Blanc',
      categorie: 'Berline',
      transmission: 'Automatique',
      carburant: 'Essence',
      immatriculation: 'AB-123-CD',
      kilometrage: 15000,
      prixParJour: 60
    };

    // Données de test pour l'utilisateur
    const testUser = {
      _id: 'test-user-123',
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'ouiamnsr@gmail.com',
      phone: '+33123456789'
    };

    // Données du contrat
    const contractData = {
      contractNumber: `CAR-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      date: new Date(),
      rental: {
        startDate: new Date('2025-01-15'),
        endDate: new Date('2025-01-22'),
        dailyRate: 60,
        totalPrice: 420
      },
      vehicle: {
        brand: 'BMW',
        model: 'Série 3',
        year: 2023,
        color: 'Blanc',
        category: 'Berline',
        transmission: 'Automatique',
        fuelType: 'Essence',
        licensePlate: 'AB-123-CD',
        mileage: 15000
      },
      client: {
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'ouiamnsr@gmail.com',
        phone: '+33123456789',
        address: '123 Rue de Test',
        city: 'Paris',
        postalCode: '75001',
        country: 'France',
        conducteurSecondaire: true,
        prenomConducteur2: 'Marie',
        nomConducteur2: 'Martin',
        emailConducteur2: 'marie.martin@example.com',
        telephoneConducteur2: '+33123456788',
        numeroPermis2: '123456789',
        dateObtentionPermis2: '2020-01-15',
        categoriePermis2: 'B'
      }
    };

    console.log('📧 Envoi de l\'email avec contrat...');
    console.log('📄 Génération du contrat de location...');
    
    const result = await sendContractByEmail(testReservation, testCar, testUser, contractData);
    
    console.log('');
    console.log('✅ Email avec contrat envoyé avec succès!');
    console.log('📄 Contrat généré:', result.contractNumber);
    console.log('📁 Fichier sauvegardé:', result.filePath);
    console.log('📧 Résultats email:', result.emailResults);
    console.log('');

    if (result.emailResults.email.sent) {
      console.log('🎉 Email avec contrat envoyé avec succès !');
      console.log('📧 Vérifiez votre boîte email: ouiamnsr@gmail.com');
      console.log('📄 Le contrat de location est joint à l\'email');
    } else {
      console.log('❌ Email non envoyé');
      console.log('🔍 Erreur:', result.emailResults.email.error);
    }

    console.log('');
    console.log('📋 Contenu du contrat:');
    console.log('  - 1er CONDUCTEUR: Jean Dupont');
    console.log('  - 2ème CONDUCTEUR: Marie Martin');
    console.log('  - VÉHICULE: BMW Série 3 (2023)');
    console.log('  - PÉRIODE: 15/01/2025 - 22/01/2025');
    console.log('  - PRIX: 420€');
    console.log('  - CONDITIONS: Incluses dans le contrat');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.log('');
    console.log('🔧 Dépannage:');
    console.log('  1. Vérifiez que le dossier uploads/contracts existe');
    console.log('  2. Vérifiez les permissions d\'écriture');
    console.log('  3. Vérifiez la configuration Gmail');
  }
}

console.log('🚀 Test en mode PRODUCTION avec CONTRAT');
console.log('📧 Email de test sera envoyé à: ouiamnsr@gmail.com');
console.log('📄 Contrat de location sera joint en pièce jointe');
console.log('');

testEmailWithContract(); 