const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

// Middleware pour parser le JSON
app.use(express.json());

// Configuration CORS améliorée
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With'],
  exposedHeaders: ['Content-Length', 'Content-Type']
}));

// Middleware pour les headers de sécurité des images
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Servir les fichiers statiques du dossier uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Servir les contrats pour téléchargement
app.use('/downloads/contracts', express.static(path.join(__dirname, '../uploads/contracts')));

// Route de test pour vérifier les images - AVANT les routes API
app.get('/test-images', (req, res) => {
  console.log('Route /test-images appelée');
  const fs = require('fs');
  const uploadsPath = path.join(__dirname, '../uploads');
  
  try {
    if (!fs.existsSync(uploadsPath)) {
      return res.json({
        message: 'Dossier uploads non trouvé',
        uploadsPath,
        files: []
      });
    }
    
    const files = fs.readdirSync(uploadsPath);
    console.log('Fichiers trouvés:', files);
    
    res.json({
      success: true,
      message: 'Images disponibles',
      uploadsPath,
      count: files.length,
      files: files.map(file => ({
        name: file,
        url: `/uploads/${file}`,
        fullUrl: `http://localhost:5001/uploads/${file}`
      }))
    });
  } catch (error) {
    console.error('Erreur dans /test-images:', error);
    res.status(500).json({ 
      success: false,
      error: error.message,
      uploadsPath 
    });
  }
});

// Routes API
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/cars', require('./routes/car.routes'));
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/reservations', require('./routes/reservation.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/invoices', require('./routes/invoice.routes'));
app.use('/api/payments', require('./routes/payment.routes'));
app.use('/api/payments-simple', require('./routes/payment.routes.simple'));
app.use('/api/paypal', require('./routes/paypal.routes'));
app.use('/api/messages', require('./routes/message.routes'));
app.use('/api/documents', require('./routes/document.routes'));

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Une erreur est survenue sur le serveur' });
});

module.exports = app; 