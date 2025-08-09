const mongoose = require('mongoose');

async function corrigerSystemeReservations() {
  try {
    await mongoose.connect('mongodb://localhost:27017/carpfe');
    console.log('✅ Connexion MongoDB réussie');
    
    const Car = require('./src/models/car.model.js');
    const Reservation = require('./src/models/reservation.model.js');
    
    console.log('🔍 DIAGNOSTIC DU SYSTÈME DE RÉSERVATIONS');
    console.log('');
    
    // 1. Vérifier les voitures avec des statuts et dates
    const voituresAvecDates = await Car.find({
      $or: [
        { 'reservationInfo.dateDebut': { $exists: true, $ne: null } },
        { 'maintenanceInfo.dateDebut': { $exists: true, $ne: null } },
        { 'indisponibiliteInfo.dateDebut': { $exists: true, $ne: null } }
      ]
    });
    
    console.log(`📊 Voitures avec des périodes admin définies: ${voituresAvecDates.length}`);
    
    voituresAvecDates.forEach(car => {
      console.log(`   🚗 ${car.marque} ${car.modele} (${car.immatriculation}):`);
      
      if (car.reservationInfo?.dateDebut) {
        console.log(`      Réservé: ${car.reservationInfo.dateDebut} -> ${car.reservationInfo.dateFin}`);
      }
      if (car.maintenanceInfo?.dateDebut) {
        console.log(`      Maintenance: ${car.maintenanceInfo.dateDebut} -> ${car.maintenanceInfo.dateFin}`);
      }
      if (car.indisponibiliteInfo?.dateDebut) {
        console.log(`      Indisponible: ${car.indisponibiliteInfo.dateDebut} -> ${car.indisponibiliteInfo.dateFin}`);
      }
    });
    
    // 2. Vérifier les réservations client
    const reservationsClient = await Reservation.find({}).populate('carId', 'marque modele immatriculation');
    console.log('');
    console.log(`📊 Réservations clients dans la base: ${reservationsClient.length}`);
    
    reservationsClient.forEach(res => {
      console.log(`   📅 ${res.carId?.marque} ${res.carId?.modele}: ${res.dateDebut?.toDateString()} -> ${res.dateFin?.toDateString()} (${res.statut})`);
    });
    
    // 3. Détecter les conflits potentiels
    console.log('');
    console.log('🔍 DÉTECTION DE CONFLITS POTENTIELS');
    
    for (const car of voituresAvecDates) {
      // Chercher les réservations client pour cette voiture
      const reservationsPourCetteVoiture = await Reservation.find({ 
        carId: car._id,
        statut: { $ne: 'annulée' }
      });
      
      if (reservationsPourCetteVoiture.length > 0) {
        console.log(`   ⚠️ ${car.marque} ${car.modele} a des réservations admin ET client !`);
        
        reservationsPourCetteVoiture.forEach(res => {
          console.log(`      Client: ${res.dateDebut?.toDateString()} -> ${res.dateFin?.toDateString()}`);
        });
        
        if (car.reservationInfo?.dateDebut) {
          console.log(`      Admin: ${car.reservationInfo.dateDebut} -> ${car.reservationInfo.dateFin}`);
        }
      }
    }
    
    await mongoose.disconnect();
    console.log('');
    console.log('📋 DIAGNOSTIC TERMINÉ');
    
  } catch (error) {
    console.log('❌ Erreur:', error.message);
  }
}

corrigerSystemeReservations(); 