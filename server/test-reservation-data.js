const mongoose = require('mongoose');
const Reservation = require('./src/models/reservation.model');
const Car = require('./src/models/car.model');
require('./src/config/db');

async function testReservationData() {
  try {
    console.log('🔍 Test des données de réservation...');
    
    // Récupérer toutes les réservations avec populate
    const reservations = await Reservation.find()
      .populate({
        path: 'carId',
        select: 'marque modele annee couleur images prixParJour immatriculation statut carburant transmission categorieId description kilometrage localisation'
      })
      .populate({
        path: 'carId.categorieId',
        select: 'name nom'
      })
      .limit(5);

    console.log(`📊 Trouvé ${reservations.length} réservations`);
    
    if (reservations.length > 0) {
      const firstReservation = reservations[0];
      console.log('\n🚗 Première réservation:');
      console.log('- ID:', firstReservation._id);
      console.log('- Statut:', firstReservation.statut);
      console.log('- Date début:', firstReservation.dateDebut);
      console.log('- Date fin:', firstReservation.dateFin);
      
      if (firstReservation.carId) {
        console.log('\n🚙 Données de la voiture:');
        console.log('- Marque:', firstReservation.carId.marque);
        console.log('- Modèle:', firstReservation.carId.modele);
        console.log('- Année:', firstReservation.carId.annee);
        console.log('- Couleur:', firstReservation.carId.couleur);
        console.log('- Carburant:', firstReservation.carId.carburant);
        console.log('- Transmission:', firstReservation.carId.transmission);
        console.log('- Kilométrage:', firstReservation.carId.kilometrage);
        console.log('- Immatriculation:', firstReservation.carId.immatriculation);
        console.log('- Prix par jour:', firstReservation.carId.prixParJour);
        console.log('- Images:', firstReservation.carId.images);
        console.log('- Catégorie:', firstReservation.carId.categorieId);
      } else {
        console.log('❌ Aucune voiture associée à cette réservation');
      }
    }

    // Tester aussi les voitures directement
    console.log('\n🔍 Test des voitures...');
    const cars = await Car.find().populate('categorieId').limit(3);
    
    console.log(`📊 Trouvé ${cars.length} voitures`);
    
    if (cars.length > 0) {
      const firstCar = cars[0];
      console.log('\n🚙 Première voiture:');
      console.log('- ID:', firstCar._id);
      console.log('- Marque:', firstCar.marque);
      console.log('- Modèle:', firstCar.modele);
      console.log('- Année:', firstCar.annee);
      console.log('- Couleur:', firstCar.couleur);
      console.log('- Carburant:', firstCar.carburant);
      console.log('- Transmission:', firstCar.transmission);
      console.log('- Kilométrage:', firstCar.kilometrage);
      console.log('- Immatriculation:', firstCar.immatriculation);
      console.log('- Prix par jour:', firstCar.prixParJour);
      console.log('- Images:', firstCar.images);
      console.log('- Catégorie:', firstCar.categorieId);
    }

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    mongoose.connection.close();
  }
}

testReservationData(); 