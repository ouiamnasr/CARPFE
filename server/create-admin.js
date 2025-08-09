const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Charger les variables d'environnement
require('dotenv').config();

// Simple User model
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['client', 'admin'], default: 'client' },
  phoneNumber: String,
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.getPublicProfile = function() {
  return {
    id: this._id,
    firstName: this.firstName,
    lastName: this.lastName,
    email: this.email,
    role: this.role,
    phoneNumber: this.phoneNumber,
    createdAt: this.createdAt
  };
};

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe');
    console.log('✅ Connecté à MongoDB');

    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ email: 'admin@admin.com' });
    if (existingAdmin) {
      console.log('❌ Admin déjà existant, suppression...');
      await User.deleteOne({ email: 'admin@admin.com' });
    }

    // Créer un nouvel admin
    const admin = new User({
      firstName: 'Admin',
      lastName: 'System',
      email: 'admin@admin.com',
      password: 'admin123',
      role: 'admin',
      phoneNumber: '0123456789'
    });

    await admin.save();
    console.log('✅ Admin créé avec succès!');
    console.log('📧 Email: admin@admin.com');
    console.log('🔑 Mot de passe: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

createAdmin(); 