const express = require('express');
const router = express.Router();
// Utiliser le contrôleur complet avec intégrations PayPal et Stripe
const paymentController = require('../controllers/payment.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');
const Reservation = require('../models/reservation.model'); // Added for webhook

// Toutes les routes nécessitent une authentification
router.use(auth);

// Routes pour traiter les paiements
router.post('/process/:reservationId', paymentController.processPayment);
router.put('/:paymentId/confirm', paymentController.confirmPayment);
router.get('/:paymentId', paymentController.getPayment);

// Routes spécifiques PayPal
router.post('/create-paypal-transaction/:reservationId', paymentController.createPayPalTransaction);
router.post('/capture-paypal-transaction/:orderId', paymentController.capturePayPalTransaction);
router.post('/paypal/:orderId/capture', paymentController.capturePayPalPayment); // Keep legacy route

// Routes pour les utilisateurs
router.get('/user/history', paymentController.getUserPayments);

// Routes pour les factures
router.get('/:paymentId/invoice/download', paymentController.downloadInvoice);

// Routes admin
router.get('/admin/all', isAdmin, async (req, res) => {
  // TODO: Implémenter la liste des paiements pour admin
  res.json({ message: 'Admin payments endpoint - à implémenter' });
});

// Webhook PayPal pour les notifications de paiement
router.post('/webhook/paypal', async (req, res) => {
  try {
    console.log('🔄 [WEBHOOK] Notification PayPal reçue:', req.body);
    
    const { event_type, resource } = req.body;
    
    switch (event_type) {
      case 'PAYMENT.CAPTURE.COMPLETED':
        console.log('✅ [WEBHOOK] Paiement PayPal complété:', resource.id);
        
        // Mettre à jour le statut de la réservation
        const reservation = await Reservation.findOne({
          'paiement.transactionId': resource.id
        });
        
        if (reservation) {
          reservation.paiement.statut = 'payé';
          reservation.statut = 'confirmée';
          await reservation.save();
          
          console.log('✅ [WEBHOOK] Réservation mise à jour:', reservation._id);
        }
        break;
        
      case 'PAYMENT.CAPTURE.DENIED':
        console.log('❌ [WEBHOOK] Paiement PayPal refusé:', resource.id);
        break;
        
      default:
        console.log('ℹ️ [WEBHOOK] Événement PayPal non géré:', event_type);
    }
    
    res.status(200).json({ received: true });
  } catch (error) {
    console.error('❌ [WEBHOOK] Erreur webhook PayPal:', error);
    res.status(500).json({ error: 'Erreur webhook' });
  }
});

module.exports = router; 