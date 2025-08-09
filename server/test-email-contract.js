const mongoose = require('mongoose');
const { sendContractByEmail } = require('./src/utils/contractGenerator');
const User = require('./src/models/User');
const Car = require('./src/models/Car');
const Reservation = require('./src/models/Reservation');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

async function testEmailContract() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Récupérer un utilisateur de test
    const user = await User.findOne({ role: 'client' });
    if (!user) {
      console.error('❌ Aucun utilisateur client trouvé');
      return;
    }

    // Récupérer une voiture de test
    const car = await Car.findOne();
    if (!car) {
      console.error('❌ Aucune voiture trouvée');
      return;
    }

    console.log(`👤 Utilisateur de test: ${user.firstName} ${user.lastName} (${user.email})`);
    console.log(`🚗 Voiture de test: ${car.marque} ${car.modele}`);

    // Créer une réservation de test
    const testReservation = {
      _id: new mongoose.Types.ObjectId(),
      userId: user._id,
      carId: car._id,
      dateDebut: new Date('2025-01-15'),
      dateFin: new Date('2025-01-22'),
      montantTotal: 420,
      statut: 'en attente',
      clientInfo: {
        prenom: user.firstName,
        nom: user.lastName,
        email: user.email,
        telephone: user.phone || '+33123456789',
        adresse: '123 Rue de Test',
        ville: 'Paris',
        codePostal: '75001',
        pays: 'France',
        conducteurSecondaire: true,
        prenomConducteur2: 'Jean',
        nomConducteur2: 'Dupont',
        emailConducteur2: 'jean.dupont@example.com',
        telephoneConducteur2: '+33123456788',
        numeroPermis2: '123456789',
        dateObtentionPermis2: '2020-01-15',
        categoriePermis2: 'B'
      }
    };

    console.log('\n📧 Test d\'envoi d\'email avec contrat...');
    
    const contractData = {
      contractNumber: `CAR-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      date: new Date(),
      rental: {
        startDate: new Date('2025-01-15'),
        endDate: new Date('2025-01-22'),
        dailyRate: car.prixParJour || 60,
        totalPrice: 420
      },
      vehicle: {
        brand: car.marque,
        model: car.modele,
        year: car.annee,
        color: car.couleur,
        category: car.categorie || 'Standard',
        transmission: car.transmission || 'Manuelle',
        fuelType: car.carburant || 'Essence',
        licensePlate: car.immatriculation,
        mileage: car.kilometrage || 50000
      },
      client: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || '+33123456789',
        address: '123 Rue de Test',
        city: 'Paris',
        postalCode: '75001',
        country: 'France',
        conducteurSecondaire: true,
        prenomConducteur2: 'Jean',
        nomConducteur2: 'Dupont',
        emailConducteur2: 'jean.dupont@example.com',
        telephoneConducteur2: '+33123456788',
        numeroPermis2: '123456789',
        dateObtentionPermis2: '2020-01-15',
        categoriePermis2: 'B'
      }
    };

    const result = await sendContractByEmail(testReservation, car, user, contractData);
    
    console.log('✅ Email avec contrat envoyé avec succès!');
    console.log('📄 Contrat généré:', result.contractNumber);
    console.log('📁 Fichier sauvegardé:', result.filePath);
    console.log('📧 Résultats email:', result.emailResults);

    console.log('\n🧪 Test terminé avec succès!');
    console.log('📧 Vérifiez votre boîte email pour voir le contrat joint.');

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

testEmailContract(); 