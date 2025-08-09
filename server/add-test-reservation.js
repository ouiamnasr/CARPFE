const mongoose = require('mongoose');
require('dotenv').config();

// Modèles
const Reservation = require('./src/models/reservation.model');
const Car = require('./src/models/car.model');
const User = require('./src/models/User');

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe')
  .then(() => console.log('✅ Connecté à MongoDB'))
  .catch(err => console.error('❌ Erreur MongoDB:', err));

const createTestReservation = async () => {
  try {
    // Récupérer une voiture et un utilisateur existants
    const car = await Car.findOne();
    const user = await User.findOne({ role: 'client' });

    if (!car) {
      console.log('❌ Aucune voiture trouvée dans la base');
      return;
    }

    if (!user) {
      console.log('❌ Aucun utilisateur client trouvé dans la base');
      return;
    }

    console.log('🚗 Voiture trouvée:', car.marque, car.modele);
    console.log('👤 Utilisateur trouvé:', user.email);

    // Données de test complètes
    const testReservation = {
      userId: user._id,
      carId: car._id,
      dateDebut: new Date('2024-03-15'),
      dateFin: new Date('2024-03-20'),
      montantTotal: 450,
      statut: 'confirmée',
      clientInfo: {
        // Informations personnelles
        prenom: 'Jean',
        nom: 'Dupont',
        email: 'jean.dupont@email.com',
        telephone: '0123456789',
        dateNaissance: new Date('1990-05-15'),
        lieuNaissance: 'Paris',
        nationalite: 'Française',
        
        // Adresse
        adresse: '123 Rue de la Paix',
        codePostal: '75001',
        ville: 'Paris',
        pays: 'France',
        
        // Permis de conduire
        numeroPermis: 'AB123456789',
        dateObtentionPermis: new Date('2010-03-20'),
        categoriePermis: 'B',
        lieuDelivrancePermis: 'Préfecture de Paris',
        
        // Livraison
        livraisonType: 'domicile',
        adresseLivraison: '123 Rue de la Paix',
        codePostalLivraison: '75001',
        villeLivraison: 'Paris',
        paysLivraison: 'France',
        heurePrefereetLivraison: '14:00',
        instructionsLivraison: 'Sonner à l\'interphone au nom de Dupont',
        
        // Paiement
        modePaiement: 'carte',
        accepteAssurance: true,
        accepteConditions: true,
        accepteMarketing: false,
        
        // Conducteur secondaire
        conducteurSecondaire: true,
        prenomConducteur2: 'Marie',
        nomConducteur2: 'Dupont',
        emailConducteur2: 'marie.dupont@email.com',
        telephoneConducteur2: '0987654321',
        dateNaissanceConducteur2: new Date('1992-08-10'),
        lieuNaissanceConducteur2: 'Lyon',
        nationaliteConducteur2: 'Française',
        numeroPermis2: 'CD987654321',
        dateObtentionPermis2: new Date('2012-06-15'),
        categoriePermis2: 'B',
        lieuDelivrancePermis2: 'Préfecture du Rhône',
        
        // Notifications
        notificationSMS: true,
        notificationEmail: true,
        
        // Options supplémentaires
        optionsSupplement: ['assurance_complete'],
        commentaires: 'Réservation de test avec toutes les informations complètes'
      },
      notifications: {
        smsEnvoye: true,
        emailEnvoye: true,
        dateEnvoi: new Date(),
        erreursSMS: null,
        erreursEmail: null
      }
    };

    // Créer la réservation
    const reservation = await Reservation.create(testReservation);
    console.log('✅ Réservation de test créée:', reservation._id);
    console.log('📋 Détails:');
    console.log('   - Client:', reservation.clientInfo.prenom, reservation.clientInfo.nom);
    console.log('   - Email:', reservation.clientInfo.email);
    console.log('   - Voiture:', car.marque, car.modele);
    console.log('   - Dates:', reservation.dateDebut.toLocaleDateString(), '-', reservation.dateFin.toLocaleDateString());
    console.log('   - Montant:', reservation.montantTotal + '€');
    console.log('   - Statut:', reservation.statut);
    console.log('   - Conducteur 2:', reservation.clientInfo.conducteurSecondaire ? 'Oui' : 'Non');
    console.log('   - Mode paiement:', reservation.clientInfo.modePaiement);
    console.log('   - Livraison:', reservation.clientInfo.livraisonType);

  } catch (error) {
    console.error('❌ Erreur lors de la création de la réservation de test:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Créer plusieurs réservations de test avec des statuts différents
const createMultipleTestReservations = async () => {
  try {
    const cars = await Car.find().limit(3);
    const users = await User.find({ role: 'client' }).limit(2);

    if (cars.length === 0 || users.length === 0) {
      console.log('❌ Pas assez de voitures ou d\'utilisateurs dans la base');
      return;
    }

    const statuts = ['confirmée', 'en attente', 'terminée', 'annulée'];
    const livraisonTypes = ['agence', 'domicile', 'aeroport', 'gare'];
    const paiementMethods = ['carte', 'paypal', 'virement', 'especes'];

    for (let i = 0; i < 4; i++) {
      const car = cars[i % cars.length];
      const user = users[i % users.length];
      const statut = statuts[i];
      const livraisonType = livraisonTypes[i];
      const modePaiement = paiementMethods[i];

      const baseDate = new Date();
      baseDate.setDate(baseDate.getDate() + (i * 7)); // Décaler chaque réservation de 7 jours

      const testReservation = {
        userId: user._id,
        carId: car._id,
        dateDebut: new Date(baseDate),
        dateFin: new Date(baseDate.getTime() + (5 * 24 * 60 * 60 * 1000)), // +5 jours
        montantTotal: 300 + (i * 50),
        statut: statut,
        clientInfo: {
          prenom: `Client${i + 1}`,
          nom: `Test${i + 1}`,
          email: `client${i + 1}@test.com`,
          telephone: `012345678${i}`,
          dateNaissance: new Date('1985-01-01'),
          lieuNaissance: 'Ville Test',
          nationalite: 'Française',
          adresse: `${i + 1} Rue de Test`,
          codePostal: `7500${i}`,
          ville: 'Paris',
          pays: 'France',
          numeroPermis: `TEST${i}123456`,
          dateObtentionPermis: new Date('2010-01-01'),
          categoriePermis: 'B',
          lieuDelivrancePermis: 'Préfecture Test',
          livraisonType: livraisonType,
          adresseLivraison: livraisonType !== 'agence' ? `${i + 1} Rue de Livraison` : null,
          codePostalLivraison: livraisonType !== 'agence' ? `7500${i}` : null,
          villeLivraison: livraisonType !== 'agence' ? 'Paris' : null,
          modePaiement: modePaiement,
          accepteAssurance: i % 2 === 0,
          accepteConditions: true,
          conducteurSecondaire: i === 1 || i === 3,
          prenomConducteur2: i === 1 || i === 3 ? `Conducteur${i}` : null,
          nomConducteur2: i === 1 || i === 3 ? `Second${i}` : null,
          emailConducteur2: i === 1 || i === 3 ? `conducteur${i}@test.com` : null,
          notificationSMS: true,
          notificationEmail: true
        },
        notifications: {
          smsEnvoye: i % 2 === 0,
          emailEnvoye: true,
          dateEnvoi: new Date()
        }
      };

      const reservation = await Reservation.create(testReservation);
      console.log(`✅ Réservation ${i + 1} créée:`, statut, '-', car.marque, car.modele);
    }

    console.log('🎉 Toutes les réservations de test ont été créées !');

  } catch (error) {
    console.error('❌ Erreur lors de la création des réservations de test:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Vérifier si des réservations existent déjà
const checkExistingReservations = async () => {
  try {
    const count = await Reservation.countDocuments();
    console.log(`📊 ${count} réservation(s) existante(s) dans la base`);
    
    if (count === 0) {
      console.log('🔄 Création de réservations de test...');
      await createMultipleTestReservations();
    } else {
      console.log('ℹ️ Des réservations existent déjà. Pour en créer de nouvelles, supprimez les existantes d\'abord.');
      console.log('📋 Réservations existantes:');
      const reservations = await Reservation.find()
        .populate('carId', 'marque modele')
        .limit(5);
      
      reservations.forEach((res, index) => {
        console.log(`   ${index + 1}. ${res.clientInfo?.prenom} ${res.clientInfo?.nom} - ${res.carId?.marque} ${res.carId?.modele} - ${res.statut}`);
      });
    }
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Lancer le script
checkExistingReservations(); 