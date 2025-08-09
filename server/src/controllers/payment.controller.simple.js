const Reservation = require('../models/reservation.model');
const Invoice = require('../models/invoice.model');
const responseHandler = require('../utils/response.utils');
const paypalService = require('../services/paypalService');

class SimplePaymentController {
  // Traiter un paiement simplifié (PayPal ou Espèces uniquement)
  async processPayment(req, res) {
    try {
      const { reservationId } = req.params;
      const { 
        amount, 
        method = 'paypal',
        metadata = {} 
      } = req.body;

      console.log('🎭 [PAYMENT-SIMPLE] Traitement...', { reservationId, method, amount });

      // Validation des méthodes supportées
      if (!['paypal', 'especes', 'cash'].includes(method)) {
        return responseHandler.badRequest(res, null, 'Méthode de paiement non supportée. Utilisez "paypal" ou "especes"');
      }

      // Récupérer la réservation
      const reservation = await Reservation.findById(reservationId)
        .populate('carId')
        .populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Vérifier que l'utilisateur peut payer cette réservation
      if (reservation.userId._id.toString() !== req.user._id.toString()) {
        return responseHandler.forbidden(res, null, 'Non autorisé à payer cette réservation');
      }

      // Vérifier que la réservation n'est pas déjà payée
      if (reservation.paiement?.statut === 'payé') {
        return responseHandler.badRequest(res, null, 'Cette réservation est déjà payée');
      }

      let paymentResult;

      // Traitement selon la méthode
      if (method === 'paypal') {
        paymentResult = await this.processPayPalPayment(reservation, amount, metadata);
      } else if (method === 'especes' || method === 'cash') {
        paymentResult = await this.processCashPayment(reservation, amount, metadata);
      }

      // Mettre à jour la réservation avec les informations de paiement
      reservation.paiement = {
        methode: method === 'cash' ? 'especes' : method,
        montant: amount || reservation.montantTotal,
        statut: paymentResult.status,
        dateTransaction: new Date(),
        transactionId: paymentResult.transactionId,
        details: paymentResult.details || {},
        metadata: metadata
      };

      // Mettre à jour le statut de la réservation selon le mode de paiement
      if (method === 'paypal') {
        // PayPal : Si le paiement est initié avec succès, on met "confirmée"
        // (le statut final sera confirmé lors de la capture)
        if (paymentResult.status === 'en_attente' || paymentResult.status === 'created') {
          reservation.statut = 'confirmée'; // PayPal = statut confirmé dès la création
        }
      } else if (method === 'especes' || method === 'cash') {
        // Espèces : Statut "en attente" car le paiement se fait à l'agence
        reservation.statut = 'en attente';
      }
      
      // Fallback pour autres cas
      if (paymentResult.status === 'payé' || paymentResult.status === 'confirmed' || paymentResult.status === 'COMPLETED') {
        reservation.statut = 'confirmée';
      }

      await reservation.save();

      console.log('✅ [PAYMENT-SIMPLE] Paiement traité avec succès');

      return responseHandler.success(res, {
        paymentId: paymentResult.transactionId,
        status: paymentResult.status,
        nextAction: paymentResult.nextAction,
        reservationId: reservation._id,
        method: method === 'cash' ? 'especes' : method
      }, 'Paiement traité avec succès');

    } catch (error) {
      console.error('❌ [PAYMENT-SIMPLE] Erreur:', error);
      return responseHandler.error(res, error, 'Erreur lors du traitement du paiement');
    }
  }

  // Traitement PayPal simplifié
  async processPayPalPayment(reservation, amount, metadata) {
    console.log('🅿️ [PAYMENT-SIMPLE] Traitement PayPal');
    
    try {
      // Si PayPal est configuré, créer un vrai order
      if (paypalService.isEnabled()) {
        const orderResult = await paypalService.createOrder(
          amount || reservation.montantTotal, 
          'EUR', 
          {
            reservationId: reservation._id.toString(),
            userId: reservation.userId._id.toString(),
            carInfo: `${reservation.carId.marque} ${reservation.carId.modele}`,
            ...metadata
          }
        );

        console.log('✅ [PAYMENT-SIMPLE] Order PayPal créé:', orderResult.orderId);

        return {
          status: 'en_attente',
          transactionId: orderResult.orderId,
          nextAction: {
            type: 'redirect',
            url: orderResult.approvalUrl
          },
          details: {
            provider: 'paypal',
            paypalOrderId: orderResult.orderId,
            paypalStatus: orderResult.status,
            mode: paypalService.getMode()
          }
        };
      } else {
        // Mode simulation si PayPal n'est pas configuré
        console.log('🎭 [PAYMENT-SIMPLE] PayPal en mode simulation');
        
        const simulatedTransactionId = `paypal_sim_${Date.now()}`;
        
        return {
          status: 'payé',
          transactionId: simulatedTransactionId,
          details: {
            provider: 'paypal',
            simulation: true,
            simulatedAmount: amount || reservation.montantTotal,
            simulatedCurrency: 'EUR'
          }
        };
      }

    } catch (error) {
      console.error('❌ [PAYMENT-SIMPLE] Erreur PayPal:', error.message);
      
      // Si c'est une erreur d'authentification, retourner une erreur claire
      if (error.message.includes('Authentication failed') || error.message.includes('invalid_client')) {
        throw new Error('❌ PAYPAL NON CONFIGURÉ: Credentials PayPal invalides. Créez un compte PayPal Developer et configurez de vrais credentials sandbox. Voir GUIDE_PAYPAL_DEVELOPER.md');
      }
      
      // Pour autres erreurs PayPal, les remonter aussi
      throw new Error(`Erreur PayPal: ${error.message}`);
    }
  }

  // Traitement espèces simplifié
  async processCashPayment(reservation, amount, metadata) {
    console.log('💰 [PAYMENT-SIMPLE] Traitement Espèces');
    
    const transactionId = `cash_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      status: 'pending_offline',
      transactionId: transactionId,
      details: {
        provider: 'cash',
        paymentMethod: 'especes',
        amount: amount || reservation.montantTotal,
        currency: 'EUR',
        paymentLocation: 'agence',
        instructions: 'Paiement en espèces lors de la récupération du véhicule'
      }
    };
  }

  // Capturer un paiement PayPal
  async capturePayPalPayment(req, res) {
    try {
      const { orderId } = req.params;
      const { reservationId, paypalDetails } = req.body;

      console.log('🔄 [PAYMENT-SIMPLE] Capture PayPal:', { orderId, reservationId });

      // Récupérer la réservation
      const reservation = await Reservation.findById(reservationId)
        .populate('carId')
        .populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      let captureResult;

      if (paypalService.isEnabled()) {
        // Capturer avec le service PayPal réel
        captureResult = await paypalService.captureOrder(orderId);
      } else {
        // Mode simulation
        captureResult = {
          orderId: orderId,
          captureId: `sim_capture_${Date.now()}`,
          status: 'COMPLETED',
          amount: reservation.montantTotal || '100.00',
          currency: 'EUR',
          transactionId: `sim_txn_${Date.now()}`,
          simulation: true
        };
      }

      // Mettre à jour la réservation
      reservation.paiement = {
        methode: 'paypal',
        montant: parseFloat(captureResult.amount),
        statut: captureResult.status === 'COMPLETED' ? 'payé' : 'échec',
        dateTransaction: new Date(),
        transactionId: captureResult.transactionId || captureResult.captureId,
        details: {
          provider: 'paypal',
          paypalOrderId: orderId,
          paypalCaptureId: captureResult.captureId,
          simulation: captureResult.simulation || false
        }
      };

      if (captureResult.status === 'COMPLETED') {
        reservation.statut = 'confirmée';
      }

      await reservation.save();

      console.log('✅ [PAYMENT-SIMPLE] Capture PayPal réussie');

      return responseHandler.success(res, {
        transactionId: captureResult.transactionId || captureResult.captureId,
        status: 'completed',
        amount: captureResult.amount,
        reservationId: reservation._id
      }, 'Paiement PayPal capturé avec succès');

    } catch (error) {
      console.error('❌ [PAYMENT-SIMPLE] Erreur capture PayPal:', error);
      return responseHandler.error(res, error, 'Erreur lors de la capture PayPal');
    }
  }

  // Confirmer un paiement en espèces (pour l'admin)
  async confirmCashPayment(req, res) {
    try {
      const { reservationId } = req.params;
      const { confirmed = true } = req.body;

      const reservation = await Reservation.findById(reservationId);
      
      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      if (reservation.paiement?.methode !== 'especes') {
        return responseHandler.badRequest(res, null, 'Cette réservation n\'est pas un paiement en espèces');
      }

      // Mettre à jour le statut de paiement
      reservation.paiement.statut = confirmed ? 'payé' : 'échec';
      reservation.paiement.dateConfirmation = new Date();
      
      // Mettre à jour le statut de réservation 
      // Cash confirmé par admin = confirmée, cash rejeté = annulée
      reservation.statut = confirmed ? 'confirmée' : 'annulée';

      await reservation.save();

      return responseHandler.success(res, {
        reservationId: reservation._id,
        paymentStatus: reservation.paiement.statut,
        reservationStatus: reservation.statut
      }, `Paiement en espèces ${confirmed ? 'confirmé' : 'rejeté'}`);

    } catch (error) {
      console.error('❌ [PAYMENT-SIMPLE] Erreur confirmation espèces:', error);
      return responseHandler.error(res, error, 'Erreur lors de la confirmation du paiement');
    }
  }

  // Obtenir les informations d'un paiement
  async getPayment(req, res) {
    try {
      const { paymentId } = req.params;

      const reservation = await Reservation.findOne({
        'paiement.transactionId': paymentId
      }).populate('carId').populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Paiement non trouvé');
      }

      // Vérifier les permissions
      if (req.user.role !== 'admin' && reservation.userId._id.toString() !== req.user._id.toString()) {
        return responseHandler.forbidden(res, null, 'Non autorisé');
      }

      return responseHandler.success(res, {
        paymentId: reservation.paiement.transactionId,
        status: reservation.paiement.statut,
        amount: reservation.paiement.montant,
        method: reservation.paiement.methode,
        date: reservation.paiement.dateTransaction,
        simulation: true,
        reservation: {
          id: reservation._id,
          status: reservation.statut,
          car: reservation.carId,
          dates: {
            start: reservation.dateDebut,
            end: reservation.dateFin
          }
        }
      });
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Lister les paiements d'un utilisateur
  async getUserPayments(req, res) {
    try {
      const userId = req.user._id;
      const { page = 1, limit = 10, status } = req.query;

      const filter = { userId };
      if (status) {
        filter['paiement.statut'] = status;
      }

      const reservations = await Reservation.find(filter)
        .populate('carId', 'marque modele annee')
        .sort({ 'paiement.dateTransaction': -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit));

      const payments = reservations
        .filter(r => r.paiement && r.paiement.transactionId)
        .map(r => ({
          paymentId: r.paiement.transactionId,
          status: r.paiement.statut,
          amount: r.paiement.montant,
          method: r.paiement.methode,
          date: r.paiement.dateTransaction,
          reservationId: r._id,
          car: r.carId,
          simulation: true
        }));

      const total = await Reservation.countDocuments(filter);

      return responseHandler.paginated(res, {
        data: payments,
        total,
        page: parseInt(page),
        limit: parseInt(limit)
      });
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Générer une facture simple
  async generateSimpleInvoice(reservation) {
    try {
      // Calculer les montants
      const montantHT = reservation.montantTotal / 1.20; // 20% de TVA
      const montantTVA = reservation.montantTotal - montantHT;
      const numeroFacture = `FAC-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

      const invoiceData = {
        numeroFacture,
        reservationId: reservation._id,
        userId: reservation.userId,
        carId: reservation.carId,
        dateEmission: new Date(),
        dateEcheance: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
        montantHT: Math.round(montantHT * 100) / 100,
        montantTVA: Math.round(montantTVA * 100) / 100,
        montantTTC: reservation.montantTotal,
        tauxTVA: 20,
        statut: 'payée',
        metodePaiement: reservation.paiement.methode,
        simulation: true,
        details: {
          period: {
            start: reservation.dateDebut,
            end: reservation.dateFin
          },
          days: Math.ceil((reservation.dateFin - reservation.dateDebut) / (1000 * 60 * 60 * 24)),
          dailyRate: reservation.carId.prixParJour,
          car: {
            brand: reservation.carId.marque,
            model: reservation.carId.modele,
            year: reservation.carId.annee,
            licensePlate: reservation.carId.immatriculation
          }
        }
      };

      const invoice = await Invoice.create(invoiceData);
      console.log('✅ [PAYMENT-SIMPLE] Facture simulée créée:', numeroFacture);
      
      return invoice;
    } catch (error) {
      console.error('❌ [PAYMENT-SIMPLE] Erreur génération facture:', error);
      throw error;
    }
  }
}

module.exports = new SimplePaymentController(); 