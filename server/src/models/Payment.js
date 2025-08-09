const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  // Référence à la réservation
  reservationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation',
    required: true
  },
  
  // Référence à l'utilisateur
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Informations de base du paiement
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  
  montant: {
    type: Number,
    required: true,
    min: 0
  },
  
  devise: {
    type: String,
    default: 'EUR',
    enum: ['EUR', 'USD']
  },
  
  // Méthode de paiement
  methode: {
    type: String,
    required: true,
    enum: [
      'carte', 'card',
      'paypal',
      'apple_pay',
      'google_pay',
      'virement', 'bank_transfer',
      'especes', 'cash',
      'cheque',
      'klarna',
      'alma',
      'bitcoin',
      'ethereum'
    ]
  },
  
  // Statut du paiement
  statut: {
    type: String,
    required: true,
    enum: [
      'en_attente',    // En attente de traitement
      'en_cours',      // En cours de traitement
      'payé',          // Paiement réussi
      'confirmed',     // Confirmé
      'échec',         // Paiement échoué
      'failed',        // Échec
      'annulé',        // Annulé
      'remboursé',     // Remboursé
      'partiel'        // Paiement partiel
    ],
    default: 'en_attente'
  },
  
  // Dates importantes
  dateCreation: {
    type: Date,
    default: Date.now
  },
  
  dateTransaction: {
    type: Date
  },
  
  dateConfirmation: {
    type: Date
  },
  
  dateEcheance: {
    type: Date
  },
  
  // Détails spécifiques au provider
  providerDetails: {
    // Pour Stripe
    stripePaymentIntentId: String,
    stripePaymentMethodId: String,
    stripeCustomerId: String,
    
    // Pour PayPal
    paypalOrderId: String,
    paypalPayerId: String,
    
    // Pour les virements
    iban: String,
    bic: String,
    reference: String,
    
    // Pour les espèces
    acompte: Number,
    solde: Number,
    
    // Informations de carte (seulement les 4 derniers chiffres)
    cardLast4: String,
    cardBrand: String,
    cardExpMonth: Number,
    cardExpYear: Number,
    
    // Autres détails
    metadata: mongoose.Schema.Types.Mixed
  },
  
  // Frais
  frais: {
    montant: {
      type: Number,
      default: 0
    },
    type: {
      type: String,
      enum: ['fixe', 'pourcentage'],
      default: 'fixe'
    },
    description: String
  },
  
  // Remboursements
  remboursements: [{
    montant: {
      type: Number,
      required: true
    },
    raison: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    transactionId: String,
    statut: {
      type: String,
      enum: ['en_attente', 'traité', 'échec'],
      default: 'en_attente'
    }
  }],
  
  // Tentatives de paiement
  tentatives: [{
    date: {
      type: Date,
      default: Date.now
    },
    statut: {
      type: String,
      enum: ['réussi', 'échec'],
      required: true
    },
    erreur: String,
    metadata: mongoose.Schema.Types.Mixed
  }],
  
  // Notifications envoyées
  notifications: {
    emailEnvoye: {
      type: Boolean,
      default: false
    },
    smsEnvoye: {
      type: Boolean,
      default: false
    },
    dateEnvoi: Date,
    tentativesEmail: {
      type: Number,
      default: 0
    },
    tentativesSMS: {
      type: Number,
      default: 0
    }
  },
  
  // Sécurité et audit
  ipAddress: String,
  userAgent: String,
  fraudScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  // Métadonnées personnalisées
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  
  // Notes internes
  notes: [{
    contenu: String,
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    date: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index pour les recherches fréquentes
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ reservationId: 1 });
paymentSchema.index({ userId: 1 });
paymentSchema.index({ statut: 1 });
paymentSchema.index({ dateTransaction: -1 });
paymentSchema.index({ methode: 1 });

// Virtuals
paymentSchema.virtual('montantTotal').get(function() {
  return this.montant + (this.frais?.montant || 0);
});

paymentSchema.virtual('estRembourse').get(function() {
  return this.remboursements && this.remboursements.length > 0 && 
         this.remboursements.some(r => r.statut === 'traité');
});

paymentSchema.virtual('montantRembourse').get(function() {
  if (!this.remboursements) return 0;
  return this.remboursements
    .filter(r => r.statut === 'traité')
    .reduce((total, r) => total + r.montant, 0);
});

// Méthodes d'instance
paymentSchema.methods.ajouterTentative = function(statut, erreur = null, metadata = {}) {
  this.tentatives.push({
    statut,
    erreur,
    metadata
  });
  return this.save();
};

paymentSchema.methods.marquerCommePayé = async function() {
  this.statut = 'payé';
  this.dateTransaction = new Date();
  this.dateConfirmation = new Date();
  return this.save();
};

paymentSchema.methods.marquerCommeEchec = async function(erreur) {
  this.statut = 'échec';
  await this.ajouterTentative('échec', erreur);
  return this.save();
};

paymentSchema.methods.ajouterRemboursement = function(montant, raison, transactionId = null) {
  this.remboursements.push({
    montant,
    raison,
    transactionId
  });
  
  // Vérifier si totalement remboursé
  const totalRembourse = this.montantRembourse + montant;
  if (totalRembourse >= this.montant) {
    this.statut = 'remboursé';
  }
  
  return this.save();
};

// Méthodes statiques
paymentSchema.statics.findByTransactionId = function(transactionId) {
  return this.findOne({ transactionId });
};

paymentSchema.statics.findByReservation = function(reservationId) {
  return this.find({ reservationId });
};

paymentSchema.statics.getRevenueStats = async function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        dateTransaction: { $gte: startDate, $lte: endDate },
        statut: { $in: ['payé', 'confirmed'] }
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$montant' },
        totalFees: { $sum: '$frais.montant' },
        count: { $sum: 1 },
        methods: { $push: '$methode' }
      }
    }
  ]);
};

// Middleware pre-save
paymentSchema.pre('save', function(next) {
  // Générer transactionId si pas fourni
  if (!this.transactionId) {
    this.transactionId = `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Mettre à jour dateTransaction quand le statut change vers payé
  if (this.isModified('statut') && this.statut === 'payé' && !this.dateTransaction) {
    this.dateTransaction = new Date();
  }
  
  next();
});

module.exports = mongoose.model('Payment', paymentSchema); 