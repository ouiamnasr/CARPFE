const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

// Charger les variables d'environnement
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-fallback-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// Connexion MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe')
  .then(() => console.log('✅ Connecté à MongoDB'))
  .catch(err => console.error('❌ Erreur MongoDB:', err));

// Schema User simple
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'client' },
  phoneNumber: String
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
    phoneNumber: this.phoneNumber
  };
};

const User = mongoose.model('User', userSchema);

// Schema Reservation simple
const reservationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  carId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' }, 
  dateDebut: Date,
  dateFin: Date,
  montantTotal: Number,
  statut: { type: String, default: 'en attente' },
  clientInfo: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String
  }
}, { timestamps: true });

const Reservation = mongoose.model('Reservation', reservationSchema);

// Schema Car simple  
const carSchema = new mongoose.Schema({
  brand: String,
  model: String,
  year: Number,
  pricePerDay: Number,
  images: [String], // Tableau d'images au lieu d'une seule
  available: { type: Boolean, default: true }
});

const Car = mongoose.model('Car', carSchema);

// Route de connexion (utilise la base MongoDB)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('Tentative de connexion pour:', email);
    
    // Chercher l'utilisateur dans la base
    const user = await User.findOne({ email });
    if (!user) {
      console.log('Utilisateur non trouvé');
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }
    
    // Vérifier le mot de passe
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log('Mot de passe incorrect');
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });  
    }
    
    // Générer le token JWT avec une durée de 24h
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    console.log('✅ Connexion réussie pour:', email, 'Role:', user.role);
    
    res.json({
      success: true,
      data: {
        user: user.getPublicProfile(),
        accessToken: token,
        refreshToken: token
      }
    });
  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Middleware d'authentification
const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token manquant'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Erreur token:', error);
    res.status(401).json({
      success: false,
      message: 'Token invalide'
    });
  }
};

// Route pour obtenir les infos utilisateur
app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }
    
    res.json({
      success: true,
      data: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Erreur /me:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Route stats admin (simulation)
app.get('/api/admin/stats', auth, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé - Admin requis'
    });
  }

  res.json({
    success: true,
    data: {
      availableCars: 5,
      activeReservations: 3,
      totalCustomers: 12,
      monthlyRevenue: 2500,
      recentCars: [],
      recentReservations: []
    }
  });
});

// Route de refresh token
app.post('/api/auth/refresh-token', (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token manquant'
      });
    }

    const decoded = jwt.verify(refreshToken, JWT_SECRET);
    const newAccessToken = jwt.sign(
      { userId: decoded.userId, role: decoded.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: refreshToken
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Refresh token invalide'
    });
  }
});

// Routes pour les réservations
app.get('/api/reservations/admin/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé - Admin requis'
      });
    }

    const reservations = await Reservation.find()
      .populate('userId', 'firstName lastName email')
      .populate('carId', 'brand model year images pricePerDay')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: reservations
    });
  } catch (error) {
    console.error('Erreur récupération réservations:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Route pour obtenir une réservation par ID
app.get('/api/reservations/:id', auth, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('userId', 'firstName lastName email')
      .populate('carId', 'brand model year pricePerDay images');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Vérifier les permissions (admin ou propriétaire de la réservation)
    if (req.user.role !== 'admin' && reservation.userId._id.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé à cette réservation'
      });
    }

    res.json({
      success: true,
      data: reservation
    });
  } catch (error) {
    console.error('Erreur récupération réservation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Route pour mettre à jour le statut d'une réservation
app.put('/api/reservations/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé - Admin requis'
      });
    }

    const { statut } = req.body;
    const validStatuts = ['en attente', 'confirmée', 'en cours', 'terminée', 'annulée'];
    
    if (!validStatuts.includes(statut)) {
      return res.status(400).json({
        success: false,
        message: 'Statut invalide'
      });
    }

    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { statut },
      { new: true }
    ).populate('userId', 'firstName lastName email')
     .populate('carId', 'brand model year images pricePerDay');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    res.json({
      success: true,
      data: reservation,
      message: 'Statut de la réservation mis à jour'
    });
  } catch (error) {
    console.error('Erreur mise à jour statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Route pour supprimer une réservation
app.delete('/api/reservations/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé - Admin requis'
      });
    }

    const reservation = await Reservation.findByIdAndDelete(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    res.json({
      success: true,
      message: 'Réservation supprimée avec succès'
    });
  } catch (error) {
    console.error('Erreur suppression réservation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Fonction pour créer des données de test
const createTestData = async () => {
  try {
    // Vérifier s'il y a déjà des réservations
    const existingReservations = await Reservation.countDocuments();
    if (existingReservations > 0) {
      console.log('✅ Données de test déjà présentes');
      return;
    }

    // Créer quelques voitures de test
    const testCars = await Car.insertMany([
      {
        brand: 'Mercedes',
        model: 'Classe S',
        year: 2024,
        pricePerDay: 150,
        images: ['https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&h=600&fit=crop'],
        available: true
      },
      {
        brand: 'BMW',
        model: 'X5',
        year: 2023,
        pricePerDay: 120,
        images: ['https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop'],
        available: true
      },
      {
        brand: 'Audi',
        model: 'A8',
        year: 2024,
        pricePerDay: 140,
        images: ['https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&h=600&fit=crop'],
        available: false
      }
    ]);

    // Trouver un utilisateur admin pour les tests
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.log('❌ Aucun utilisateur admin trouvé pour créer les données de test');
      return;
    }

    // Créer quelques réservations de test
    await Reservation.insertMany([
      {
        userId: adminUser._id,
        carId: testCars[0]._id,
        dateDebut: new Date('2025-06-30'),
        dateFin: new Date('2025-07-31'),
        montantTotal: 4800,
        statut: 'en attente',
        clientInfo: {
          firstName: 'Ouiam',
          lastName: 'Nas',
          email: 'ouiamnsr@gmail.com',
          phone: '+33 6 12 34 56 78'
        }
      },
      {
        userId: adminUser._id,
        carId: testCars[1]._id,
        dateDebut: new Date('2025-07-15'),
        dateFin: new Date('2025-07-20'),
        montantTotal: 600,
        statut: 'confirmée',
        clientInfo: {
          firstName: 'Jean',
          lastName: 'Dupont',
          email: 'jean.dupont@email.com',
          phone: '+33 6 98 76 54 32'
        }
      },
      {
        userId: adminUser._id,
        carId: testCars[2]._id,
        dateDebut: new Date('2025-08-01'),
        dateFin: new Date('2025-08-07'),
        montantTotal: 980,
        statut: 'terminée',
        clientInfo: {
          firstName: 'Marie',
          lastName: 'Martin',
          email: 'marie.martin@email.com',
          phone: '+33 6 11 22 33 44'
        }
      }
    ]);

    console.log('✅ Données de test créées (voitures et réservations)');
  } catch (error) {
    console.error('❌ Erreur création données de test:', error);
  }
};

app.listen(PORT, async () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`🔐 JWT_SECRET configuré: ${JWT_SECRET.substring(0, 10)}...`);
  
  // Créer les données de test après connexion à MongoDB
  setTimeout(createTestData, 1000);
}); 