const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  carId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  dateDebut: {
    type: Date,
    required: true
  },
  dateFin: {
    type: Date,
    required: true
  },
  montantTotal: {
    type: Number,
    required: true
  },
  statut: {
    type: String,
    enum: ['en attente', 'confirmée', 'en cours', 'terminée', 'annulée'],
    default: 'en attente'
  },
  clientInfo: {
    // Informations personnelles
    prenom: String,
    nom: String, 
    email: String,
    telephone: String,
    dateNaissance: Date,
    lieuNaissance: String,
    nationalite: String,
    
    // Adresse
    adresse: String,
    codePostal: String,
    ville: String,
    pays: { type: String, default: 'France' },
    
    // Permis de conduire
    numeroPermis: String,
    dateObtentionPermis: Date,
    categoriePermis: { type: String, default: 'B' },
    lieuDelivrancePermis: String,
    numeroPasseport: String,
    
    // Livraison
    livraisonType: { 
      type: String, 
      enum: ['agence', 'domicile', 'aeroport', 'gare'],
      default: 'agence'
    },
    adresseLivraison: String,
    codePostalLivraison: String,
    villeLivraison: String,
    paysLivraison: String,
    heurePrefereetLivraison: String,
    instructionsLivraison: String,
    
    // Conducteur supplémentaire
    conducteurSecondaire: { type: Boolean, default: false },
    prenomConducteur2: String,
    nomConducteur2: String,
    dateNaissanceConducteur2: Date,
    numeroPermis2: String,
    dateObtentionPermis2: Date,
    categoriePermis2: String,
    lieuDelivrancePermis2: String,
    numeroPasseport2: String,
    
         // Options et préférences
     optionsSupplement: [String],
     commentaires: String,
     notificationSMS: { type: Boolean, default: true },
     notificationEmail: { type: Boolean, default: true },

     // Documents uploadés
     documents: {
       permisRecto: String,
       permisVerso: String,
       identiteRecto: String,
       identiteVerso: String,
       permisRecto2: String,  // Pour conducteur secondaire
       permisVerso2: String,
       identiteRecto2: String,
       identiteVerso2: String
     },

     // Anciens champs en anglais (pour compatibilité)
    firstName: String,
    lastName: String,
    phone: String,
    dateOfBirth: Date,
    placeOfBirth: String,
    nationality: String,
    address: String,
    city: String,
    postalCode: String,
    country: String,
    // Informations sur le document d'identité
    identityDocument: {
      type: {
        type: String,
        enum: ['permis', 'carte_identite', 'passeport'],
        required: false
      },
      number: {
        type: String,
        required: false
      },
      issuedDate: {
        type: Date,
        required: false
      },
      expiryDate: {
        type: Date,
        required: false
      },
      issuedBy: {
        type: String,
        required: false
      },
      // Fichiers uploadés
      frontImage: {
        url: String,
        public_id: String
      },
      backImage: {
        url: String,
        public_id: String
      }
    },
    // Informations permis de conduire (optionnel si différent du document d'identité)
    drivingLicense: {
      number: {
        type: String,
        required: false
      },
      issuedDate: {
        type: Date,
        required: false
      },
      expiryDate: {
        type: Date,
        required: false
      },
      category: {
        type: String,
        required: false,
        default: 'B'
      },
      issuedBy: {
        type: String,
        required: false
      },
      // Fichiers uploadés
      frontImage: {
        url: String,
        public_id: String
      },
      backImage: {
        url: String,
        public_id: String
      }
    },
    emergencyContact: {
      name: {
        type: String,
        required: false
      },
      phone: {
        type: String,
        required: false
      },
      relationship: {
        type: String,
        required: false
      }
    },
    notes: {
      type: String,
      required: false
    }
  },
  // Contrat de location
  contract: {
    generated: {
      type: Boolean,
      default: false
    },
    generatedAt: {
      type: Date
    },
    contractUrl: {
      type: String
    },
    contractNumber: {
      type: String
    }
  },
  
  // Statut des notifications
  notifications: {
    smsEnvoye: { type: Boolean, default: false },
    emailEnvoye: { type: Boolean, default: false },
    dateEnvoi: Date,
    erreursSMS: String,
    erreursEmail: String
  }
}, { timestamps: true });

// État de livraison
reservationSchema.add({
  isDelivered: { type: Boolean, default: false },
  deliveredAt: { type: Date, default: null }
});

module.exports = mongoose.model('Reservation', reservationSchema); 