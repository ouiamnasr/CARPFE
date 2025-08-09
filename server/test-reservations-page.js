const mongoose = require('mongoose');
const User = require('./src/models/User');
const Car = require('./src/models/car.model');
const Reservation = require('./src/models/reservation.model');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

async function testReservationsPage() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Créer un utilisateur de test
    const testUser = await User.findOne({ role: 'client' });
    if (!testUser) {
      console.log('❌ Aucun utilisateur client trouvé. Création d\'un utilisateur de test...');
      const newUser = await User.create({
        firstName: 'Test',
        lastName: 'User',
        email: 'test.user@example.com',
        password: 'password123',
        phoneNumber: '+33123456789',
        role: 'client'
      });
      console.log('✅ Utilisateur de test créé:', newUser.email);
    } else {
      console.log('✅ Utilisateur client trouvé:', testUser.email);
    }

    // Vérifier les voitures
    const cars = await Car.find();
    console.log(`✅ ${cars.length} voitures trouvées`);

    if (cars.length === 0) {
      console.log('❌ Aucune voiture trouvée. Création d\'une voiture de test...');
      const testCar = await Car.create({
        marque: 'Test',
        modele: 'Voiture',
        annee: 2023,
        couleur: 'Blanc',
        prixParJour: 50,
        statut: 'disponible',
        immatriculation: 'TEST-123',
        carburant: 'Essence',
        transmission: 'Manuelle',
        kilometrage: 10000
      });
      console.log('✅ Voiture de test créée:', testCar.marque, testCar.modele);
    }

    // Vérifier les réservations
    const reservations = await Reservation.find().populate('userId').populate('carId');
    console.log(`✅ ${reservations.length} réservations trouvées`);

    if (reservations.length === 0) {
      console.log('❌ Aucune réservation trouvée. Création d\'une réservation de test...');
      
      const user = await User.findOne({ role: 'client' });
      const car = await Car.findOne();
      
      if (user && car) {
        const testReservation = await Reservation.create({
          userId: user._id,
          carId: car._id,
          dateDebut: new Date(),
          dateFin: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
          montantTotal: 350,
          statut: 'confirmée',
          clientInfo: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phoneNumber,
            address: {
              street: '123 Test Street',
              city: 'Paris',
              zipCode: '75001',
              country: 'France'
            }
          }
        });
        console.log('✅ Réservation de test créée:', testReservation._id);
      } else {
        console.log('❌ Impossible de créer une réservation: utilisateur ou voiture manquant');
      }
    }

    // Test de l'API getUserReservations
    console.log('\n🧪 Test de l\'API getUserReservations...');
    
    // Simuler une requête avec un utilisateur
    const user = await User.findOne({ role: 'client' });
    if (user) {
      const userReservations = await Reservation.find({ userId: user._id })
        .populate('carId')
        .sort({ createdAt: -1 });
      
      console.log(`✅ ${userReservations.length} réservations trouvées pour l'utilisateur ${user.email}`);
      
      if (userReservations.length > 0) {
        console.log('📋 Détails de la première réservation:');
        console.log('  - ID:', userReservations[0]._id);
        console.log('  - Statut:', userReservations[0].statut);
        console.log('  - Voiture:', userReservations[0].carId?.marque, userReservations[0].carId?.modele);
        console.log('  - Montant:', userReservations[0].montantTotal);
        console.log('  - Date début:', userReservations[0].dateDebut);
        console.log('  - Date fin:', userReservations[0].dateFin);
      }
    }

    console.log('\n✅ Test terminé avec succès!');
    console.log('🌐 Vous pouvez maintenant tester la page des réservations sur:');
    console.log('   http://localhost:5173/user/reservations');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

testReservationsPage(); 