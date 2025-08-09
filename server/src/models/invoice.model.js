const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  reservationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation',
    required: true,
    unique: true
  },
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
  numeroFacture: {
    type: String,
    required: true,
    unique: true
  },
  dateEmission: {
    type: Date,
    default: Date.now
  },
  montantHT: {
    type: Number,
    required: true
  },
  tauxTVA: {
    type: Number,
    required: true,
    default: 20 // 20% TVA
  },
  montantTVA: {
    type: Number,
    required: true
  },
  montantTTC: {
    type: Number,
    required: true
  },
  détails: {
    périodeLocation: {
      début: Date,
      fin: Date
    },
    nombreJours: Number,
    prixJournalier: Number,
    options: [{
      nom: String,
      prix: Number
    }]
  },
  statut: {
    type: String,
    enum: ['émise', 'payée', 'annulée'],
    default: 'émise'
  },
  pdfUrl: {
    type: String // URL vers le fichier PDF stocké
  }
}, {
  timestamps: true
});

// Generate invoice number before saving
invoiceSchema.pre('save', async function(next) {
  if (this.isNew) {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    
    // Find the last invoice number for the current year/month
    const lastInvoice = await this.constructor.findOne({
      numeroFacture: new RegExp(`^${year}${month}`)
    }).sort({ numeroFacture: -1 });
    
    let sequence = '0001';
    if (lastInvoice) {
      const lastSequence = parseInt(lastInvoice.numeroFacture.slice(-4));
      sequence = String(lastSequence + 1).padStart(4, '0');
    }
    
    this.numeroFacture = `${year}${month}${sequence}`;
  }
  next();
});

// Calculate TVA and total amounts before saving
invoiceSchema.pre('save', function(next) {
  this.montantTVA = (this.montantHT * this.tauxTVA) / 100;
  this.montantTTC = this.montantHT + this.montantTVA;
  next();
});

const Invoice = mongoose.model('Invoice', invoiceSchema);

module.exports = Invoice; 