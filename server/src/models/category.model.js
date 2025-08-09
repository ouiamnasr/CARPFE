const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    required: false,
    trim: true
  },
  icon: {
    url: String,
    public_id: String
  },
  slug: {
    type: String,
    required: false,
    unique: true,
    lowercase: true
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour les voitures de la catégorie
categorySchema.virtual('cars', {
  ref: 'Car',
  localField: '_id',
  foreignField: 'categorieId'
});

// Middleware pour générer le slug avant la validation
categorySchema.pre('validate', function(next) {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
  next();
});

module.exports = mongoose.model('Category', categorySchema); 