const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connecté à MongoDB');
  } catch (error) {
    console.error('❌ Erreur de connexion à MongoDB:', error);
    process.exit(1);
  }
};

// Définir le schéma Car (copie du modèle)
const carSchema = new mongoose.Schema({
  marque: String,
  modele: String,
  annee: Number,
  couleur: String,
  kilometrage: Number,
  prixParJour: Number,
  transmission: String,
  carburant: String,
  categorieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  immatriculation: String,
  images: [{ url: String, public_id: String }],
  options: [String],
  description: String,
  disponible: Boolean,
  statut: { type: String, enum: ['disponible', 'réservé', 'maintenance', 'indisponible'], default: 'disponible' },
  maintenanceInfo: {
    dateDebut: Date,
    dateFin: Date,
    raison: String
  },
  indisponibiliteInfo: {
    dateDebut: Date,
    dateFin: Date,
    raison: String
  },
  reservationInfo: {
    dateDebut: Date,
    dateFin: Date,
    raison: String
  },
  localisation: String,
  reservations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Reservation' }],
  createdAt: Date,
  updatedAt: Date
}, { timestamps: true });

const Car = mongoose.model('Car', carSchema);

const setDifferentStatuses = async () => {
  try {
    console.log('🔧 Modification des statuts des voitures...\n');
    
    // Récupérer toutes les voitures
    const cars = await Car.find({});
    console.log(`📋 ${cars.length} voitures trouvées\n`);
    
    if (cars.length === 0) {
      console.log('❌ Aucune voiture trouvée dans la base de données');
      return;
    }

    // Dates de référence
    const aujourd_hui = new Date();
    const dans_3_jours = new Date(aujourd_hui.getTime() + (3 * 24 * 60 * 60 * 1000));
    const dans_5_jours = new Date(aujourd_hui.getTime() + (5 * 24 * 60 * 60 * 1000));
    const dans_7_jours = new Date(aujourd_hui.getTime() + (7 * 24 * 60 * 60 * 1000));
    const dans_10_jours = new Date(aujourd_hui.getTime() + (10 * 24 * 60 * 60 * 1000));
    const dans_15_jours = new Date(aujourd_hui.getTime() + (15 * 24 * 60 * 60 * 1000));
    const dans_20_jours = new Date(aujourd_hui.getTime() + (20 * 24 * 60 * 60 * 1000));

    // Configurations de test pour différents statuts
    const statusConfigs = [
      // ✅ DISPONIBLES
      {
        statut: 'disponible',
        description: '🟢 Disponible - Libre pour réservation',
        maintenanceInfo: { dateDebut: null, dateFin: null, raison: '' },
        indisponibiliteInfo: { dateDebut: null, dateFin: null, raison: '' },
        reservationInfo: { dateDebut: null, dateFin: null, raison: '' }
      },
      {
        statut: 'disponible',
        description: '🟢 Disponible - Libre pour réservation',
        maintenanceInfo: { dateDebut: null, dateFin: null, raison: '' },
        indisponibiliteInfo: { dateDebut: null, dateFin: null, raison: '' },
        reservationInfo: { dateDebut: null, dateFin: null, raison: '' }
      },
      
      // 🔵 RÉSERVÉ avec dates
      {
        statut: 'réservé',
        description: '🔵 Réservé du ' + dans_3_jours.toLocaleDateString() + ' au ' + dans_7_jours.toLocaleDateString(),
        maintenanceInfo: { dateDebut: null, dateFin: null, raison: '' },
        indisponibiliteInfo: { dateDebut: null, dateFin: null, raison: '' },
        reservationInfo: { 
          dateDebut: dans_3_jours, 
          dateFin: dans_7_jours, 
          raison: 'Réservation client - Mr. Dupont (Réf: #REF001)' 
        }
      },
      {
        statut: 'réservé',
        description: '🔵 Réservé du ' + dans_10_jours.toLocaleDateString() + ' au ' + dans_15_jours.toLocaleDateString(),
        maintenanceInfo: { dateDebut: null, dateFin: null, raison: '' },
        indisponibiliteInfo: { dateDebut: null, dateFin: null, raison: '' },
        reservationInfo: { 
          dateDebut: dans_10_jours, 
          dateFin: dans_15_jours, 
          raison: 'Réservation client - Mme. Martin (Réf: #REF002)' 
        }
      },
      
      // 🟠 MAINTENANCE avec dates
      {
        statut: 'maintenance',
        description: '🟠 En maintenance du ' + dans_5_jours.toLocaleDateString() + ' au ' + dans_10_jours.toLocaleDateString(),
        maintenanceInfo: { 
          dateDebut: dans_5_jours, 
          dateFin: dans_10_jours, 
          raison: 'Révision complète et changement des pneus' 
        },
        indisponibiliteInfo: { dateDebut: null, dateFin: null, raison: '' },
        reservationInfo: { dateDebut: null, dateFin: null, raison: '' }
      },
      {
        statut: 'maintenance',
        description: '🟠 En maintenance du ' + aujourd_hui.toLocaleDateString() + ' au ' + dans_3_jours.toLocaleDateString(),
        maintenanceInfo: { 
          dateDebut: aujourd_hui, 
          dateFin: dans_3_jours, 
          raison: 'Réparation du système de freinage' 
        },
        indisponibiliteInfo: { dateDebut: null, dateFin: null, raison: '' },
        reservationInfo: { dateDebut: null, dateFin: null, raison: '' }
      },
      
      // 🔴 INDISPONIBLE avec dates
      {
        statut: 'indisponible',
        description: '🔴 Indisponible du ' + dans_7_jours.toLocaleDateString() + ' au ' + dans_15_jours.toLocaleDateString(),
        maintenanceInfo: { dateDebut: null, dateFin: null, raison: '' },
        indisponibiliteInfo: { 
          dateDebut: dans_7_jours, 
          dateFin: dans_15_jours, 
          raison: 'Véhicule en expertise suite à incident mineur' 
        },
        reservationInfo: { dateDebut: null, dateFin: null, raison: '' }
      },
      {
        statut: 'indisponible',
        description: '🔴 Indisponible du ' + dans_3_jours.toLocaleDateString() + ' au ' + dans_20_jours.toLocaleDateString(),
        maintenanceInfo: { dateDebut: null, dateFin: null, raison: '' },
        indisponibiliteInfo: { 
          dateDebut: dans_3_jours, 
          dateFin: dans_20_jours, 
          raison: 'Contrôle technique et remise en conformité' 
        },
        reservationInfo: { dateDebut: null, dateFin: null, raison: '' }
      }
    ];

    // Appliquer les configurations aux voitures
    for (let i = 0; i < cars.length && i < statusConfigs.length; i++) {
      const car = cars[i];
      const config = statusConfigs[i];
      
      // Mettre à jour la voiture
      await Car.findByIdAndUpdate(car._id, {
        statut: config.statut,
        maintenanceInfo: config.maintenanceInfo,
        indisponibiliteInfo: config.indisponibiliteInfo,
        reservationInfo: config.reservationInfo,
        disponible: config.statut === 'disponible'
      });
      
      console.log(`✅ ${car.marque} ${car.modele} (${car.annee}) → ${config.description}`);
    }

    // Si il y a plus de voitures que de configs, les rendre disponibles
    if (cars.length > statusConfigs.length) {
      for (let i = statusConfigs.length; i < cars.length; i++) {
        const car = cars[i];
        await Car.findByIdAndUpdate(car._id, {
          statut: 'disponible',
          maintenanceInfo: { dateDebut: null, dateFin: null, raison: '' },
          indisponibiliteInfo: { dateDebut: null, dateFin: null, raison: '' },
          reservationInfo: { dateDebut: null, dateFin: null, raison: '' },
          disponible: true
        });
        console.log(`✅ ${car.marque} ${car.modele} (${car.annee}) → 🟢 Disponible (par défaut)`);
      }
    }

    console.log('\n🎯 RÉSUMÉ DES TESTS POSSIBLES :');
    console.log('═══════════════════════════════════════════');
    console.log('🟢 DISPONIBLES : Vous pouvez réserver à n\'importe quelle date');
    console.log('🔵 RÉSERVÉES : Vous NE POUVEZ PAS réserver pendant les périodes indiquées');
    console.log('🟠 MAINTENANCE : Vous NE POUVEZ PAS réserver pendant les périodes de maintenance');
    console.log('🔴 INDISPONIBLES : Vous NE POUVEZ PAS réserver pendant les périodes d\'indisponibilité');
    
    console.log('\n📅 SUGGESTIONS DE TESTS :');
    console.log('═══════════════════════════════════════════');
    console.log(`✅ Essayez de réserver AUJOURD'HUI au ${dans_3_jours.toLocaleDateString()} → Devrait marcher pour les voitures DISPONIBLES`);
    console.log(`❌ Essayez de réserver du ${dans_5_jours.toLocaleDateString()} au ${dans_10_jours.toLocaleDateString()} → Devrait être bloqué pour les voitures en MAINTENANCE/RÉSERVÉES`);
    console.log(`✅ Essayez de réserver du ${dans_20_jours.toLocaleDateString()} au ${new Date(dans_20_jours.getTime() + (5 * 24 * 60 * 60 * 1000)).toLocaleDateString()} → Devrait marcher pour TOUTES les voitures`);

  } catch (error) {
    console.error('❌ Erreur:', error);
  }
};

const main = async () => {
  await connectDB();
  await setDifferentStatuses();
  
  console.log('\n✅ Modification des statuts terminée !');
  console.log('🔄 Vous pouvez maintenant tester les réservations côté client');
  
  mongoose.connection.close();
};

// Exécuter le script
main().catch(console.error); 