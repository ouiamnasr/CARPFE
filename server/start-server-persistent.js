const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'test-secret-key-2024-carpfe';

console.log('🚀 Démarrage du serveur persistant...');
console.log('🔐 JWT_SECRET utilisé:', JWT_SECRET);

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Utilisateur admin en mémoire (hashé)
const ADMIN_USER = {
  id: 'admin-001',
  firstName: 'Admin',
  lastName: 'System',
  email: 'admin@admin.com',
  password: '$2a$12$S8tjF0D4b0wNBsDb8.00SueTE7nxtwBHbheEASTZOCA/yOyXSifp.', // admin123 hashé
  role: 'admin',
  phoneNumber: '0123456789'
};

// Route de connexion
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('📧 Tentative de connexion:', email);
    console.log('🔑 Mot de passe reçu:', password);
    
    if (email !== ADMIN_USER.email) {
      console.log('❌ Email incorrect');
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }
    
    // Vérifier le mot de passe
    const isMatch = await bcrypt.compare(password, ADMIN_USER.password);
    console.log('🔐 Vérification mot de passe:', isMatch);
    
    if (!isMatch) {
      console.log('❌ Mot de passe incorrect');
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }
    
    // Générer le token
    const token = jwt.sign(
      { 
        userId: ADMIN_USER.id, 
        email: ADMIN_USER.email,
        role: ADMIN_USER.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    console.log('✅ Connexion réussie, token généré');
    console.log('🎫 Token:', token.substring(0, 50) + '...');
    
    res.json({
      success: true,
      data: {
        user: {
          id: ADMIN_USER.id,
          firstName: ADMIN_USER.firstName,
          lastName: ADMIN_USER.lastName,
          email: ADMIN_USER.email,
          role: ADMIN_USER.role,
          phoneNumber: ADMIN_USER.phoneNumber
        },
        accessToken: token,
        refreshToken: token
      }
    });
    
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
    console.log('🔍 Header Authorization:', authHeader);
    
    if (!authHeader) {
      console.log('❌ Pas de header Authorization');
      return res.status(401).json({
        success: false,
        message: 'Token manquant'
      });
    }
    
    const token = authHeader.replace('Bearer ', '');
    console.log('🎫 Token extrait:', token.substring(0, 50) + '...');
    
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('✅ Token décodé:', decoded);
    
    req.user = decoded;
    next();
    
  } catch (error) {
    console.error('❌ Erreur token:', error.message);
    res.status(401).json({
      success: false,
      message: 'Token invalide: ' + error.message
    });
  }
};

// Route pour obtenir les infos utilisateur
app.get('/api/auth/me', auth, (req, res) => {
  console.log('👤 Récupération profil utilisateur:', req.user);
  
  res.json({
    success: true,
    data: {
      id: req.user.userId,
      email: req.user.email,
      role: req.user.role,
      firstName: ADMIN_USER.firstName,
      lastName: ADMIN_USER.lastName,
      phoneNumber: ADMIN_USER.phoneNumber
    }
  });
});

// Route stats admin
app.get('/api/admin/stats', auth, (req, res) => {
  console.log('📊 Requête stats admin de:', req.user);
  
  if (req.user.role !== 'admin') {
    console.log('❌ Accès refusé - rôle:', req.user.role);
    return res.status(403).json({
      success: false,
      message: 'Accès refusé - Admin requis'
    });
  }
  
  console.log('✅ Accès autorisé aux stats admin');
  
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

// Route de refresh token
app.post('/api/auth/refresh-token', (req, res) => {
  try {
    const { refreshToken } = req.body;
    console.log('🔄 Refresh token demandé');
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token manquant'
      });
    }

    const decoded = jwt.verify(refreshToken, JWT_SECRET);
    const newAccessToken = jwt.sign(
      { 
        userId: decoded.userId, 
        email: decoded.email,
        role: decoded.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('✅ Token rafraîchi avec succès');

    res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: refreshToken
      }
    });
  } catch (error) {
    console.error('❌ Erreur refresh token:', error);
    res.status(401).json({
      success: false,
      message: 'Refresh token invalide'
    });
  }
});

// Route de test
app.get('/api/test', (req, res) => {
  console.log('🧪 Route de test appelée');
  res.json({
    success: true,
    message: 'Serveur fonctionnel!',
    timestamp: new Date().toISOString()
  });
});

// Démarrer le serveur
const server = app.listen(PORT, () => {
  console.log(`🚀 Serveur persistant démarré sur le port ${PORT}`);
  console.log(`🌐 API disponible sur http://localhost:${PORT}/api`);
  console.log(`📧 Admin: admin@admin.com / admin123`);
  console.log(`🔐 JWT_SECRET: ${JWT_SECRET}`);
  console.log('⚡ Serveur maintenu actif - Utilisez Ctrl+C pour arrêter');
});

// Gestion des erreurs
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Le port ${PORT} est déjà utilisé. Arrêtez l'autre serveur d'abord.`);
    process.exit(1);
  } else {
    console.error('❌ Erreur du serveur:', error);
  }
});

// Gestion de l'arrêt propre
process.on('SIGINT', () => {
  console.log('\n🛑 Arrêt du serveur...');
  server.close(() => {
    console.log('✅ Serveur arrêté proprement');
    process.exit(0);
  });
});

// Maintenir le processus actif
process.on('SIGTERM', () => {
  console.log('\n🛑 Signal SIGTERM reçu, arrêt du serveur...');
  server.close(() => {
    console.log('✅ Serveur arrêté proprement');
    process.exit(0);
  });
}); 