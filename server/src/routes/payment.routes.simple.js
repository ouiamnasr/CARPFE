const express = require('express');
const router = express.Router();
const simplePaymentController = require('../controllers/payment.controller.simple');
const { auth } = require('../middleware/auth.middleware');

// Middleware d'authentification pour toutes les routes
router.use(auth);

// Routes simplifiées pour paiements
router.post('/process/:reservationId', simplePaymentController.processPayment.bind(simplePaymentController));
router.post('/capture-paypal/:orderId', simplePaymentController.capturePayPalPayment.bind(simplePaymentController));
router.post('/confirm-cash/:reservationId', simplePaymentController.confirmCashPayment.bind(simplePaymentController));

// Route de test/santé
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Service de paiement simplifié fonctionnel',
    supportedMethods: ['paypal', 'especes'],
    timestamp: new Date().toISOString()
  });
});

module.exports = router; 