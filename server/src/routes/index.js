const express = require('express');
const router = express.Router();
const path = require('path');
const authRoutes = require('./auth.routes');
const carRoutes = require('./car.routes');
const categoryRoutes = require('./category.routes');
const reservationRoutes = require('./reservation.routes');
const adminRoutes = require('./admin.routes');
const paymentRoutes = require('./payment.routes');
const userRoutes = require('./user.routes');
const documentRoutes = require('./document.routes');

// Routes publiques
router.use('/auth', authRoutes);
router.use('/cars', carRoutes);
router.use('/categories', categoryRoutes);
router.use('/admin', adminRoutes);
router.use('/users', userRoutes);

// Routes pour les réservations
router.use('/reservations', reservationRoutes);

// Routes pour les paiements
router.use('/payments', paymentRoutes);

// Routes documents
router.use('/documents', documentRoutes);

// 🔧 NOUVELLE ROUTE: Servir les fichiers de téléchargement (contrats, documents)
router.use('/downloads', express.static(path.join(__dirname, '../../uploads')));

// Dossiers de téléchargement

module.exports = router; 