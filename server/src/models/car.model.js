const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  marque: {
    type: String,
    required: [true, 'La marque est requise'],
    trim: true
  },
  modele: {
    type: String,
    required: [true, 'Le modèle est requis'],
    trim: true
  },
  annee: {
    type: Number,
    required: [true, 'L\'année est requise'],
    min: [1900, 'L\'année doit être supérieure à 1900'],
    max: [new Date().getFullYear(), 'L\'année ne peut pas être dans le futur']
  },
  couleur: {
    type: String,
    required: [true, 'La couleur est requise'],
    trim: true
  },
  kilometrage: {
    type: Number,
    required: [true, 'Le kilométrage est requis'],
    min: [0, 'Le kilométrage doit être positif']
  },
  prixParJour: {
    type: Number,
    required: [true, 'Le prix par jour est requis'],
    min: [0, 'Le prix par jour doit être positif']
  },
  transmission: {
    type: String,
    required: [true, 'La transmission est requise'],
    enum: ['automatique', 'manuelle', 'hybride']
  },

  carburant: {
    type: String,
    required: [true, 'Le type de carburant est requis'],
    enum: ['essence', 'diesel', 'électrique', 'hybride']
  },
  categorieId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'La catégorie est requise'],
  },
  immatriculation: {
    type: String,
    required: [true, 'L\'immatriculation est requise'],
    trim: true,
    unique: true
  },
  images: [{
    url: {
      type: String,
      required: false
    },
    public_id: String
  }],
  options: [{
    type: String,
    trim: true
  }],
  description: {
    type: String,
    required: [true, 'La description est requise'],
    trim: true,
    minlength: [10, 'La description doit contenir au moins 10 caractères']
  },
  disponible: {
    type: Boolean,
    default: true
  },
  statut: {
    type: String,
    enum: ['disponible', 'réservé', 'maintenance', 'indisponible'],
    default: 'disponible'
  },
  maintenanceInfo: {
    dateDebut: {
      type: Date,
      default: null
    },
    dateFin: {
      type: Date,
      default: null
    },
    raison: {
      type: String,
      default: ''
    }
  },
  indisponibiliteInfo: {
    dateDebut: {
      type: Date,
      default: null
    },
    dateFin: {
      type: Date,
      default: null
    },
    raison: {
      type: String,
      default: ''
    }
  },
  reservationInfo: {
    dateDebut: {
      type: Date,
      default: null
    },
    dateFin: {
      type: Date,
      default: null
    },
    raison: {
      type: String,
      default: ''
    }
  },
  localisation: {
    type: String,
    required: [true, 'La localisation est requise'],
    trim: true
  },
  reservations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Méthodes statiques
carSchema.statics.findAvailable = function() {
  return this.find({ statut: 'disponible' });
};

carSchema.statics.findByCategory = function(categorieId) {
  return this.find({ categorieId, statut: 'disponible' });
};

// Méthodes d'instance
carSchema.methods.reserve = async function() {
  this.statut = 'réservé';
  return await this.save();
};

carSchema.methods.release = async function() {
  this.statut = 'disponible';
  return await this.save();
};

carSchema.methods.setMaintenance = async function(dateDebut, dateFin, raison = '') {
  this.statut = 'maintenance';
  this.maintenanceInfo = {
    dateDebut: dateDebut,
    dateFin: dateFin,
    raison: raison
  };
  return await this.save();
};

carSchema.methods.setIndisponible = async function(dateDebut, dateFin, raison = '') {
  this.statut = 'indisponible';
  this.indisponibiliteInfo = {
    dateDebut: dateDebut,
    dateFin: dateFin,
    raison: raison
  };
  return await this.save();
};

carSchema.methods.setReserve = async function(dateDebut, dateFin, raison = '') {
  this.statut = 'réservé';
  this.reservationInfo = {
    dateDebut: dateDebut,
    dateFin: dateFin,
    raison: raison
  };
  return await this.save();
};

carSchema.methods.isAvailableForDate = function(dateDebut, dateFin) {
  const startDate = new Date(dateDebut);
  const endDate = new Date(dateFin);
  
  // Fonction pour vérifier si deux périodes se chevauchent
  const periodsOverlap = (start1, end1, start2, end2) => {
    return start1 <= end2 && start2 <= end1;
  };
  
  // Si la voiture est indisponible, elle n'est jamais disponible
  if (this.statut === 'indisponible') {
    if (this.indisponibiliteInfo.dateDebut && this.indisponibiliteInfo.dateFin) {
      const indispoStart = new Date(this.indisponibiliteInfo.dateDebut);
      const indispoEnd = new Date(this.indisponibiliteInfo.dateFin);
      // Si les périodes se chevauchent, la voiture n'est pas disponible
      if (periodsOverlap(startDate, endDate, indispoStart, indispoEnd)) {
        return false;
      }
    }
  }
  
  // Vérifier les périodes de maintenance
  if (this.statut === 'maintenance' && this.maintenanceInfo.dateDebut && this.maintenanceInfo.dateFin) {
    const maintenanceStart = new Date(this.maintenanceInfo.dateDebut);
    const maintenanceEnd = new Date(this.maintenanceInfo.dateFin);
    // Si les périodes se chevauchent, la voiture n'est pas disponible
    if (periodsOverlap(startDate, endDate, maintenanceStart, maintenanceEnd)) {
      return false;
    }
  }
  
  // Vérifier les périodes de réservation admin
  if (this.statut === 'réservé' && this.reservationInfo.dateDebut && this.reservationInfo.dateFin) {
    const reservationStart = new Date(this.reservationInfo.dateDebut);
    const reservationEnd = new Date(this.reservationInfo.dateFin);
    // Si les périodes se chevauchent, la voiture n'est pas disponible
    if (periodsOverlap(startDate, endDate, reservationStart, reservationEnd)) {
      return false;
    }
  }
  
  // Si aucune période ne se chevauche, la voiture est disponible
  return true;
};

// Prevent duplicate model compilation
let Car;
try {
  Car = mongoose.model('Car');
} catch {
  Car = mongoose.model('Car', carSchema);
}

module.exports = Car; 