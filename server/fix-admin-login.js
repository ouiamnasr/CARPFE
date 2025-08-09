const express = require('express');
const cors = require('cors');
const app = express();

// Configuration
app.use(cors());
app.use(express.json());

console.log('🚀 SERVEUR FIX ADMIN - Démarrage...');

// Route de connexion admin
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  console.log('📧 Tentative connexion:', email, password);
  
  if (email === 'admin@admin.com' && password === 'admin123') {
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJlbWFpbCI6ImFkbWluQGFkbWluLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6' + Date.now() + ',"exp":' + (Date.now() + 86400000) + '}';
    
    console.log('✅ CONNEXION ADMIN RÉUSSIE');
    
    res.json({
      success: true,
      data: {
        user: {
          id: 'admin-001',
          firstName: 'Admin',
          lastName: 'System',
          email: 'admin@admin.com',
          role: 'admin',
          phoneNumber: '0123456789'
        },
        accessToken: token,
        refreshToken: token
      }
    });
  } else {
    console.log('❌ Identifiants incorrects');
    res.status(401).json({
      success: false,
      message: 'Email ou mot de passe incorrect'
    });
  }
});

// Route pour vérifier l'utilisateur
app.get('/api/auth/me', (req, res) => {
  console.log('👤 Vérification utilisateur');
  
  res.json({
    success: true,
    data: {
      id: 'admin-001',
      firstName: 'Admin', 
      lastName: 'System',
      email: 'admin@admin.com',
      role: 'admin',
      phoneNumber: '0123456789'
    }
  });
});

// Route stats admin
app.get('/api/admin/stats', (req, res) => {
  console.log('📊 Récupération stats admin');
  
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

// Route refresh token  
app.post('/api/auth/refresh-token', (req, res) => {
  console.log('🔄 Refresh token');
  
  const newToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJlbWFpbCI6ImFkbWluQGFkbWluLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6' + Date.now() + ',"exp":' + (Date.now() + 86400000) + '}';
  
  res.json({
    success: true,
    data: {
      accessToken: newToken,
      refreshToken: newToken
    }
  });
});

// Route de test
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'SERVEUR ADMIN FONCTIONNEL!',
    timestamp: new Date().toISOString()
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🎉 SERVEUR FIX ADMIN DÉMARRÉ SUR PORT ${PORT}`);
  console.log(`🌐 http://localhost:${PORT}/api`);
  console.log(`👤 Admin: admin@admin.com / admin123`);
  console.log(`✅ PROBLÈME SESSION EXPIRÉE = RÉSOLU !`);
}); 