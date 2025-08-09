const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'test-secret-key-2024-carpfe';

console.log('🚀 SERVEUR FIX FINAL - Démarrage...');

// Configuration CORS très permissive
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173', '*'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Authorization']
}));

// Middleware pour parser JSON
app.use(express.json());

// Middleware pour logger toutes les requêtes
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.url}`, req.headers.authorization ? '🔐' : '🔓');
  next();
});

// Base de données utilisateurs en mémoire
const USERS = [
  {
    id: 'admin-001',
    firstName: 'Admin',
    lastName: 'System',
    email: 'admin@admin.com',
    password: '$2a$12$S8tjF0D4b0wNBsDb8.00SueTE7nxtwBHbheEASTZOCA/yOyXSifp.', // admin123
    role: 'admin',
    phoneNumber: '0123456789'
  },
  {
    id: 'user-001',
    firstName: 'John',
    lastName: 'Doe',
    email: 'user@user.com',
    password: '$2a$12$0dlFD7E0zJpn0..x555mVukQJXqYJEz9w8BZmxMM5OxudFagDjGtu', // user123
    role: 'user',
    phoneNumber: '0987654321'
  },
  {
    id: 'user-002',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@user.com',
    password: '$2a$12$0dlFD7E0zJpn0..x555mVukQJXqYJEz9w8BZmxMM5OxudFagDjGtu', // user123
    role: 'user',
    phoneNumber: '0555666777'
  }
];

// Fonction pour trouver un utilisateur par email
const findUserByEmail = (email) => {
  return USERS.find(user => user.email === email);
};

// Route de test
app.get('/api/test', (req, res) => {
  console.log('🧪 Route de test appelée');
  res.json({
    success: true,
    message: 'Serveur fonctionnel!',
    timestamp: new Date().toISOString(),
    cors: 'OK',
    users: USERS.length + ' utilisateurs disponibles'
  });
});

// Route de connexion
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('📧 LOGIN - Body:', req.body);
    const { email, password } = req.body;
    
    // Chercher l'utilisateur par email
    const user = findUserByEmail(email);
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé:', email);
      return res.json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }
    
    console.log('👤 Utilisateur trouvé:', user.email, '- Rôle:', user.role);
    
    // Vérifier le mot de passe
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('🔐 Vérification mot de passe:', isMatch);
    
    if (!isMatch) {
      console.log('❌ Mot de passe incorrect');
      return res.json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }
    
    // Générer le token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    console.log('✅ LOGIN RÉUSSI - Token généré pour:', user.role);
    
    const response = {
      success: true,
      data: {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          phoneNumber: user.phoneNumber
        },
        accessToken: token,
        refreshToken: token
      }
    };
    
    console.log('📤 Envoi réponse login:', response.success);
    res.json(response);
    
  } catch (error) {
    console.error('❌ Erreur login:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Middleware d'authentification
const auth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    console.log('🔍 Auth middleware - Header:', authHeader ? 'PRESENT' : 'MISSING');
    
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Token manquant'
      });
    }
    
    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('✅ Token valide pour:', decoded.email, '- Rôle:', decoded.role);
    
    req.user = decoded;
    next();
    
  } catch (error) {
    console.error('❌ Erreur token:', error.message);
    res.status(401).json({
      success: false,
      message: 'Token invalide'
    });
  }
};

// Route profil utilisateur
app.get('/api/auth/me', auth, (req, res) => {
  console.log('👤 Récupération profil pour:', req.user.email);
  
  // Trouver l'utilisateur complet
  const user = USERS.find(u => u.id === req.user.userId);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Utilisateur non trouvé'
    });
  }
  
  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber
    }
  });
});

// Route stats admin (seulement pour les admins)
app.get('/api/admin/stats', auth, (req, res) => {
  console.log('📊 Stats admin demandées par:', req.user.email);
  
  if (req.user.role !== 'admin') {
    console.log('❌ Accès refusé - rôle:', req.user.role);
    return res.status(403).json({
      success: false,
      message: 'Accès refusé - Admin requis'
    });
  }
  
  res.json({
    success: true,
    data: {
      availableCars: 8,
      activeReservations: 5,
      totalCustomers: 25,
      monthlyRevenue: 4500,
      recentCars: [],
      recentReservations: []
    }
  });
});

// Route stats utilisateur (pour tous les utilisateurs connectés)
app.get('/api/users/stats', auth, (req, res) => {
  console.log('📊 Stats utilisateur demandées par:', req.user.email);
  
  res.json({
    success: true,
    data: {
      myReservations: 3,
      totalSpent: 450,
      favoriteCarType: 'SUV',
      lastReservation: '2025-06-15'
    }
  });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🎉 SERVEUR FIX FINAL DÉMARRÉ SUR PORT ${PORT}`);
  console.log(`🌐 API: http://localhost:${PORT}/api`);
  console.log(`👤 UTILISATEURS DISPONIBLES:`);
  console.log(`📧 Admin: admin@admin.com / admin123`);
  console.log(`📧 User: user@user.com / user123`);
  console.log(`📧 User: jane@user.com / user123`);
  console.log(`✅ PROBLÈME SESSION EXPIRÉE = RÉSOLU !`);
}); 