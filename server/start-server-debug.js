const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

console.log('🚀 Démarrage du serveur en mode debug...');

// Connect to database
console.log('📡 Connexion à MongoDB...');
connectDB();

const app = express();

console.log('🔧 Configuration des middlewares...');

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json());

// Servir les fichiers statiques
app.use('/uploads', express.static('uploads'));

console.log('🛣️ Configuration des routes...');

// Routes
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/cars', require('./src/routes/car.routes'));
app.use('/api/users', require('./src/routes/user.routes'));
app.use('/api/reservations', require('./src/routes/reservation.routes'));
app.use('/api/admin', require('./src/routes/admin.routes'));
app.use('/api/categories', require('./src/routes/category.routes'));
app.use('/api/invoices', require('./src/routes/invoice.routes'));
app.use('/api/payments', require('./src/routes/payment.routes'));
app.use('/api/messages', require('./src/routes/message.routes'));

// Route de test
app.get('/', (req, res) => {
  res.json({ message: 'Serveur NasCar Rental démarré avec succès!' });
});

app.get('/test', (req, res) => {
  res.json({ 
    status: 'OK',
    timestamp: new Date().toISOString(),
    message: 'API accessible'
  });
});

const PORT = process.env.PORT || 5001;

console.log(`🌐 Démarrage du serveur sur le port ${PORT}...`);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Serveur démarré avec succès sur le port ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`🧪 Test: http://localhost:${PORT}/test`);
  console.log(`📡 API: http://localhost:${PORT}/api/payments`);
  console.log(`🔍 Écoute sur toutes les interfaces (0.0.0.0:${PORT})`);
});

// Gestion des erreurs
process.on('uncaughtException', (error) => {
  console.error('❌ Erreur non gérée:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promesse rejetée:', reason);
}); 