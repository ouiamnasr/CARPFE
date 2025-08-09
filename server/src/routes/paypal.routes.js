const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth.middleware');
const paypalService = require('../services/paypalService');
const responseHandler = require('../utils/response.utils');

// Créer un order PayPal
router.post('/create-paypal-order', auth, async (req, res) => {
  try {
    const { amount, currency = 'EUR', reservationId } = req.body;

    console.log('🅿️ [PAYPAL-ORDER] Création order:', { amount, currency, reservationId });

    if (!amount || amount <= 0) {
      return responseHandler.badRequest(res, null, 'Montant invalide');
    }

    if (!reservationId) {
      return responseHandler.badRequest(res, null, 'ID de réservation requis');
    }

    // Créer l'order PayPal
    const orderData = await paypalService.createOrder(amount, currency, {
      reservationId,
      userId: req.user.id,
      description: `Réservation véhicule #${reservationId}`
    });

    console.log('✅ [PAYPAL-ORDER] Order créé:', orderData.orderId);

    return responseHandler.success(res, {
      orderId: orderData.orderId,
      approvalUrl: orderData.approvalUrl,
      status: orderData.status
    }, 'Order PayPal créé avec succès');

  } catch (error) {
    console.error('❌ [PAYPAL-ORDER] Erreur création:', error.message);
    return responseHandler.error(res, error, 'Erreur lors de la création de l\'order PayPal');
  }
});

// Capturer un paiement PayPal
router.post('/capture-paypal-order', auth, async (req, res) => {
  try {
    const { orderId, reservationId } = req.body;

    console.log('🅿️ [PAYPAL-CAPTURE] Capture order:', { orderId, reservationId });

    if (!orderId) {
      return responseHandler.badRequest(res, null, 'Order ID requis');
    }

    if (!reservationId) {
      return responseHandler.badRequest(res, null, 'ID de réservation requis');
    }

    // Capturer le paiement
    const captureData = await paypalService.captureOrder(orderId);

    console.log('✅ [PAYPAL-CAPTURE] Paiement capturé:', captureData.transactionId);

    // Mettre à jour la réservation avec le statut confirmé
    const Reservation = require('../models/reservation.model');
    const reservation = await Reservation.findById(reservationId);
    
    if (reservation) {
      // Mettre à jour les informations de paiement
      reservation.paiement = {
        ...reservation.paiement,
        statut: 'payé',
        dateConfirmation: new Date(),
        transactionId: captureData.transactionId,
        details: {
          ...reservation.paiement?.details,
          paypalCaptureData: captureData
        }
      };
      
      // PayPal capturé avec succès = réservation confirmée
      reservation.statut = 'confirmée';
      
      await reservation.save();
      console.log('✅ [PAYPAL-CAPTURE] Réservation mise à jour avec statut confirmée');
    }

    return responseHandler.success(res, {
      transactionId: captureData.transactionId,
      status: captureData.status,
      amount: captureData.amount,
      currency: captureData.currency,
      payerInfo: captureData.payerInfo
    }, 'Paiement PayPal capturé avec succès');

  } catch (error) {
    console.error('❌ [PAYPAL-CAPTURE] Erreur capture:', error.message);
    return responseHandler.error(res, error, 'Erreur lors de la capture du paiement PayPal');
  }
});

// Health check
router.get('/health', (req, res) => {
  return responseHandler.success(res, { 
    status: 'ok', 
    service: 'paypal-routes',
    paypalEnabled: paypalService.isEnabled(),
    mode: paypalService.getMode()
  }, 'Service PayPal opérationnel');
});

module.exports = router; 