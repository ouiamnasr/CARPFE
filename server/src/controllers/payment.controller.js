const Reservation = require('../models/reservation.model');
const Invoice = require('../models/invoice.model');
const responseHandler = require('../utils/response.utils');
const validator = require('../utils/validation.utils');
const paypalService = require('../services/paypalService');
const invoiceService = require('../services/invoiceService');

// Initialisation de Stripe avec gestion d'erreur
let stripe;
try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    console.log('✅ [PAYMENT] Stripe initialisé');
  } else {
    console.warn('⚠️ [PAYMENT] STRIPE_SECRET_KEY non configuré - mode simulation activé');
  }
} catch (error) {
  console.error('❌ [PAYMENT] Erreur initialisation Stripe:', error);
}

class PaymentController {
  // Traiter un paiement
  async processPayment(req, res) {
    try {
      const { reservationId } = req.params;
      const { 
        amount, 
        method, 
        cardDetails,
        paymentMethodId,
        metadata = {} 
      } = req.body;

      console.log('🔄 [PAYMENT] Traitement du paiement...', { reservationId, method, amount });

      // Validation des données de paiement
      const validation = validator.validatePayment({
        amount,
        method,
        cardDetails,
        paymentMethodId,
        metadata
      });

      if (!validation.isValid) {
        console.error('❌ [PAYMENT] Erreurs de validation:', validation.errors);
        return responseHandler.validationError(res, null, validation.errors.join(', '));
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

      // Valider le montant
      if (amount !== reservation.montantTotal) {
        return responseHandler.badRequest(res, null, 'Le montant ne correspond pas au total de la réservation');
      }

      let paymentResult;

      switch (method) {
        case 'carte':
        case 'card':
          paymentResult = await this.processCardPayment(reservation, amount, cardDetails, paymentMethodId, metadata);
          break;
        
        case 'paypal':
          paymentResult = await this.processPayPalPayment(reservation, amount, metadata);
          break;
        
        case 'apple_pay':
          paymentResult = await this.processApplePayPayment(reservation, amount, paymentMethodId, metadata);
          break;
        
        case 'google_pay':
          paymentResult = await this.processGooglePayPayment(reservation, amount, paymentMethodId, metadata);
          break;
        
        case 'virement':
        case 'bank_transfer':
          paymentResult = await this.processBankTransferPayment(reservation, amount, metadata);
          break;
        
        case 'especes':
        case 'cash':
          paymentResult = await this.processCashPayment(reservation, amount, metadata);
          break;
        
        case 'tpe':
          paymentResult = await this.processTPEPayment(reservation, amount, metadata);
          break;
        
        case 'cheque':
          paymentResult = await this.processChequePayment(reservation, amount, metadata);
          break;
        
        default:
          return responseHandler.badRequest(res, null, `Méthode de paiement "${method}" non supportée`);
      }

      // Mettre à jour la réservation avec les informations de paiement
      reservation.paiement = {
        methode: method,
        montant: amount,
        statut: paymentResult.status,
        dateTransaction: new Date(),
        transactionId: paymentResult.transactionId,
        details: paymentResult.details || {},
        metadata: metadata
      };

      // Si le paiement est réussi, confirmer la réservation
      if (paymentResult.status === 'payé' || paymentResult.status === 'confirmed' || paymentResult.status === 'confirmé_tpe') {
        reservation.statut = 'confirmée';
      } else if (paymentResult.status === 'en_attente') {
        reservation.statut = 'en attente de paiement';
      }

      await reservation.save();

      // Générer une facture si le paiement est confirmé
      if (paymentResult.status === 'payé' || paymentResult.status === 'confirmed') {
        try {
          await this.generateInvoice(reservation);
          console.log('✅ [PAYMENT] Facture générée');
        } catch (invoiceError) {
          console.error('❌ [PAYMENT] Erreur génération facture:', invoiceError);
          // Ne pas faire échouer le paiement pour une erreur de facture
        }
      }

      console.log('✅ [PAYMENT] Paiement traité avec succès');

      return responseHandler.success(res, {
        paymentId: paymentResult.transactionId,
        status: paymentResult.status,
        clientSecret: paymentResult.clientSecret,
        nextAction: paymentResult.nextAction,
        reservationId: reservation._id
      }, 'Paiement traité avec succès');

    } catch (error) {
      console.error('❌ [PAYMENT] Erreur traitement paiement:', {
        error: error.message,
        stack: error.stack,
        reservationId,
        method: req.body.method,
        amount: req.body.amount
      });
      
      // Retourner une erreur plus spécifique
      const errorMessage = error.message || 'Erreur lors du traitement du paiement';
      return responseHandler.error(res, error, errorMessage);
    }
  }

        // Traitement paiement par carte (Stripe)
  async processCardPayment(reservation, amount, cardDetails, paymentMethodId, metadata) {
    try {
      if (!stripe || !process.env.STRIPE_SECRET_KEY) {
        // Mode simulation si Stripe n'est pas configuré
        console.log('⚠️ [PAYMENT] Mode simulation - Stripe non configuré');
        return this.simulateCardPayment(cardDetails || { cardNumber: '4242424242424242' });
      }

      let paymentIntent;

      if (paymentMethodId) {
        // Utiliser un payment method existant
        paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount * 100), // Convertir en centimes
          currency: 'eur',
          payment_method: paymentMethodId,
          confirm: true,
          return_url: `${process.env.CLIENT_URL}/payment-complete`,
          metadata: {
            reservationId: reservation._id.toString(),
            ...metadata
          }
        });
      } else if (cardDetails) {
        // Créer et utiliser les détails de carte
        const paymentMethod = await stripe.paymentMethods.create({
          type: 'card',
          card: {
            number: cardDetails.cardNumber.replace(/\s/g, ''),
            exp_month: parseInt(cardDetails.expiryDate.split('/')[0]),
            exp_year: parseInt('20' + cardDetails.expiryDate.split('/')[1]),
            cvc: cardDetails.cvv,
          },
          billing_details: {
            name: cardDetails.cardholderName,
          }
        });

        paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount * 100),
          currency: 'eur',
          payment_method: paymentMethod.id,
          confirm: true,
          return_url: `${process.env.CLIENT_URL}/payment-complete`,
          metadata: {
            reservationId: reservation._id.toString(),
            ...metadata
          }
        });
      } else {
        throw new Error('Aucune méthode de paiement fournie');
      }

      return {
        status: paymentIntent.status === 'succeeded' ? 'payé' : 'en_attente',
        transactionId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret,
        details: {
          stripePaymentIntentId: paymentIntent.id,
          paymentMethod: paymentIntent.payment_method
        }
      };

    } catch (error) {
      console.error('❌ [PAYMENT] Erreur paiement Stripe:', error);
      throw new Error(`Erreur paiement carte: ${error.message}`);
    }
  }

  // Simulation de paiement par carte (pour développement)
  simulateCardPayment(cardDetails) {
    console.log('🎭 [PAYMENT] Simulation paiement carte:', cardDetails);
    
    // Simuler différents résultats selon le numéro de carte
    const cardNumber = cardDetails.cardNumber.replace(/\s/g, '');
    
    if (cardNumber.startsWith('4242')) {
      return {
        status: 'payé',
        transactionId: `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        details: { simulation: true, cardLast4: cardNumber.slice(-4) }
      };
    } else if (cardNumber.startsWith('4000')) {
      return {
        status: 'échec',
        transactionId: `sim_fail_${Date.now()}`,
        details: { simulation: true, error: 'Carte refusée' }
      };
    } else {
      return {
        status: 'payé',
        transactionId: `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        details: { simulation: true, cardLast4: cardNumber.slice(-4) }
      };
    }
  }

  // Traitement PayPal
  async processPayPalPayment(reservation, amount, metadata) {
    console.log('💳 [PAYMENT] Traitement PayPal');
    
    try {
      // Créer un order PayPal
      const orderResult = await paypalService.createOrder(amount, 'EUR', {
        reservationId: reservation._id.toString(),
        userId: reservation.userId._id.toString(),
        carInfo: `${reservation.carId.marque} ${reservation.carId.modele}`,
        ...metadata
      });

      console.log('✅ [PAYMENT] Order PayPal créé:', orderResult.orderId);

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
          simulation: !paypalService.isEnabled(),
          mode: paypalService.getMode()
        }
      };

    } catch (error) {
      console.error('❌ [PAYMENT] Erreur PayPal:', error.message);
      
      // En cas d'erreur, utiliser la simulation
      return {
        status: 'échec',
        transactionId: `pp_error_${Date.now()}`,
        error: error.message,
        details: {
          provider: 'paypal',
          error: error.message,
          fallbackMode: true
        }
      };
    }
  }

  // Traitement Apple Pay
  async processApplePayPayment(reservation, amount, paymentMethodId, metadata) {
    console.log('🍎 [PAYMENT] Traitement Apple Pay');
    
          try {
      if (!stripe || !process.env.STRIPE_SECRET_KEY) {
        return {
          status: 'payé',
          transactionId: `ap_sim_${Date.now()}`,
          details: { provider: 'apple_pay', simulation: true }
        };
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: 'eur',
        payment_method: paymentMethodId,
        confirm: true,
        metadata: {
          reservationId: reservation._id.toString(),
          provider: 'apple_pay',
          ...metadata
        }
      });

      return {
        status: paymentIntent.status === 'succeeded' ? 'payé' : 'en_attente',
        transactionId: paymentIntent.id,
        details: { provider: 'apple_pay', stripePaymentIntentId: paymentIntent.id }
      };
    } catch (error) {
      throw new Error(`Erreur Apple Pay: ${error.message}`);
    }
  }

  // Traitement Google Pay
  async processGooglePayPayment(reservation, amount, paymentMethodId, metadata) {
    console.log('🤖 [PAYMENT] Traitement Google Pay');
    
          try {
      if (!stripe || !process.env.STRIPE_SECRET_KEY) {
        return {
          status: 'payé',
          transactionId: `gp_sim_${Date.now()}`,
          details: { provider: 'google_pay', simulation: true }
        };
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: 'eur',
        payment_method: paymentMethodId,
        confirm: true,
        metadata: {
          reservationId: reservation._id.toString(),
          provider: 'google_pay',
          ...metadata
        }
      });

      return {
        status: paymentIntent.status === 'succeeded' ? 'payé' : 'en_attente',
        transactionId: paymentIntent.id,
        details: { provider: 'google_pay', stripePaymentIntentId: paymentIntent.id }
      };
    } catch (error) {
      throw new Error(`Erreur Google Pay: ${error.message}`);
    }
  }

  // Traitement virement bancaire
  async processBankTransferPayment(reservation, amount, metadata) {
    console.log('🏦 [PAYMENT] Traitement virement bancaire');
    
    return {
      status: 'en_attente',
      transactionId: `bt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      details: {
        provider: 'bank_transfer',
        bankAccount: {
          iban: 'FR76 1234 5678 9012 3456 7890 123',
          bic: 'BNPAFRPPXXX',
          accountHolder: 'CARPFE SARL',
          reference: `REF-${reservation._id.toString().slice(-8).toUpperCase()}`
        },
        instructions: 'Veuillez effectuer le virement avec la référence fournie'
      }
    };
  }

  // Traitement paiement espèces
  async processCashPayment(reservation, amount, metadata) {
    console.log('💵 [PAYMENT] Traitement paiement espèces');
    
    const acompteAmount = Math.round(amount * 0.2); // 20% d'acompte
    const soldeAmount = amount - acompteAmount;
    
    return {
      status: 'en_attente',
      transactionId: `cash_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      nextAction: {
        type: 'manual_confirmation',
        message: 'Paiement en espèces confirmé - Instructions envoyées par email'
      },
      details: {
        provider: 'cash',
        method: 'especes',
        acompte: acompteAmount,
        solde: soldeAmount,
        instructions: {
          title: 'Instructions pour le paiement en espèces',
          steps: [
            `Un acompte de ${acompteAmount}€ peut être demandé pour confirmer votre réservation`,
            `Le solde de ${soldeAmount}€ sera à régler lors de la récupération du véhicule`,
            'Veuillez prévoir la monnaie exacte si possible',
            'Un reçu vous sera remis lors du paiement complet'
          ],
          contact: 'Pour toute question, contactez-nous au +33 1 23 45 67 89',
          pickup_location: 'Agence CARPFE - 123 Rue de la Location, 75001 Paris'
        },
        payment_schedule: {
          acompte: {
            amount: acompteAmount,
            due: 'À la confirmation de réservation (optionnel)',
            status: 'pending'
          },
          solde: {
            amount: soldeAmount,
            due: 'À la récupération du véhicule',
            status: 'pending'
          }
        }
      }
    };
  }

  // Traitement paiement TPE
  async processTPEPayment(reservation, amount, metadata) {
    console.log('💳 [PAYMENT] Traitement paiement TPE');
    
    return {
      status: 'confirmé_tpe',
      transactionId: `tpe_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      nextAction: {
        type: 'manual_confirmation',
        message: 'Réservation confirmée - Paiement par TPE lors de la récupération'
      },
      details: {
        provider: 'tpe',
        method: 'terminal_electronique',
        instructions: {
          title: 'Paiement par Terminal de Paiement Électronique (TPE)',
          steps: [
            'Votre réservation est confirmée',
            'Le paiement se fera lors de votre arrivée à l\'agence',
            'Terminal TPE disponible : Carte bancaire, sans contact, Apple Pay, Google Pay',
            'Aucun acompte requis pour ce mode de paiement'
          ],
          pickup_info: {
            location: 'Agence CARPFE - 123 Rue de la Location, 75001 Paris',
            hours: 'Lundi-Vendredi: 8h-19h, Samedi: 9h-17h, Dimanche: 10h-16h',
            contact: '+33 1 23 45 67 89',
            requirements: [
              'Permis de conduire valide',
              'Pièce d\'identité',
              'Carte bancaire pour le paiement'
            ]
          },
          payment_info: {
            amount: amount,
            accepted_cards: ['Visa', 'Mastercard', 'American Express'],
            contactless: true,
            mobile_payments: ['Apple Pay', 'Google Pay', 'Samsung Pay']
          }
        }
      }
    };
  }

  // Traitement paiement chèque
  async processChequePayment(reservation, amount, metadata) {
    console.log('📄 [PAYMENT] Traitement paiement chèque');
    
    return {
      status: 'en_attente',
      transactionId: `check_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      nextAction: {
        type: 'manual_confirmation',
        message: 'Instructions d\'envoi du chèque transmises par email'
      },
      details: {
        provider: 'cheque',
        method: 'cheque_bancaire',
        instructions: {
          title: 'Paiement par chèque bancaire',
          steps: [
            `Rédigez un chèque de ${amount}€ à l'ordre de "CARPFE SARL"`,
            'Inscrivez au dos votre numéro de réservation',
            'Envoyez le chèque à l\'adresse indiquée ci-dessous',
            'La réservation sera confirmée à réception du chèque'
          ],
          address: {
            company: 'CARPFE SARL',
            street: '123 Rue de la Location',
            city: '75001 Paris',
            country: 'France'
          },
          timeline: {
            send_by: '3 jours avant la date de récupération',
            processing: '1-2 jours ouvrés',
            confirmation: 'Par email une fois le chèque reçu'
          }
        }
      }
    };
  }

  // Capturer un paiement PayPal
  async capturePayPalPayment(req, res) {
    try {
      const { orderId } = req.params;
      const { payerId } = req.body;

      console.log('🔄 [PAYMENT] Capture PayPal order:', { orderId, payerId });

      // Capturer le paiement PayPal
      const captureResult = await paypalService.captureOrder(orderId);
      
      console.log('✅ [PAYMENT] PayPal capturé:', captureResult);

      // Trouver la réservation par PayPal order ID
      const reservation = await Reservation.findOne({
        'paiement.transactionId': orderId
      }).populate('carId').populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée pour cet order PayPal');
      }

      // Mettre à jour le statut du paiement
      reservation.paiement.statut = captureResult.status === 'COMPLETED' ? 'payé' : 'échec';
      reservation.paiement.dateConfirmation = new Date();
      reservation.paiement.details = {
        ...reservation.paiement.details,
        paypalCaptureId: captureResult.captureId,
        paypalPayerId: captureResult.payerId,
        paypalEmail: captureResult.payerEmail,
        captureStatus: captureResult.status
      };

      if (captureResult.status === 'COMPLETED') {
        reservation.statut = 'confirmée';
        
        // Générer une facture
        try {
          await this.generateInvoice(reservation);
          console.log('✅ [PAYMENT] Facture générée pour PayPal');
        } catch (invoiceError) {
          console.error('❌ [PAYMENT] Erreur génération facture PayPal:', invoiceError);
        }
      } else {
        reservation.statut = 'annulée';
      }

      await reservation.save();

      return responseHandler.success(res, {
        paymentId: captureResult.transactionId,
        status: captureResult.status,
        reservationId: reservation._id,
        paypalCaptureId: captureResult.captureId
      }, 'Paiement PayPal capturé avec succès');

    } catch (error) {
      console.error('❌ [PAYMENT] Erreur capture PayPal:', error);
      return responseHandler.error(res, error, 'Erreur lors de la capture PayPal');
    }
  }

  // Confirmer un paiement
  async confirmPayment(req, res) {
    try {
      const { paymentId } = req.params;
      const { status, metadata = {} } = req.body;

      console.log('✅ [PAYMENT] Confirmation paiement:', { paymentId, status });

      // Trouver la réservation par payment ID
      const reservation = await Reservation.findOne({
        'paiement.transactionId': paymentId
      }).populate('carId').populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Paiement non trouvé');
      }

      // Mettre à jour le statut du paiement
      reservation.paiement.statut = status;
      reservation.paiement.dateConfirmation = new Date();
      reservation.paiement.metadata = { ...reservation.paiement.metadata, ...metadata };

      if (status === 'payé' || status === 'confirmed') {
        reservation.statut = 'confirmée';
        
        // Générer une facture
        try {
          await this.generateInvoice(reservation);
        } catch (invoiceError) {
          console.error('❌ [PAYMENT] Erreur génération facture:', invoiceError);
        }
      } else if (status === 'échec' || status === 'failed') {
        reservation.statut = 'annulée';
      }

      await reservation.save();

      return responseHandler.success(res, reservation, 'Paiement confirmé');
    } catch (error) {
      console.error('❌ [PAYMENT] Erreur confirmation paiement:', error);
      return responseHandler.error(res, error);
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

  // Générer une facture
  async generateInvoice(reservation) {
    try {
      console.log('📄 [PAYMENT] Génération facture pour réservation:', reservation._id);

      // Vérifier si une facture existe déjà
      const existingInvoice = await Invoice.findOne({ reservationId: reservation._id });
      if (existingInvoice) {
        console.log('📄 [PAYMENT] Facture existante trouvée');
        return existingInvoice;
      }

      // Générer le numéro de facture
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const count = await Invoice.countDocuments() + 1;
      const numeroFacture = `FAC-${year}${month}-${String(count).padStart(4, '0')}`;

      // Calculer les montants
      const montantHT = reservation.montantTotal / 1.2; // TVA 20%
      const montantTVA = reservation.montantTotal - montantHT;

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

      // Créer la facture en base de données
      const invoice = await Invoice.create(invoiceData);
      
      // Générer le PDF
      try {
        const pdfResult = await invoiceService.generateInvoicePDF(invoiceData, reservation);
        
        // Mettre à jour la facture avec l'URL du PDF
        invoice.pdfUrl = pdfResult.url;
        await invoice.save();
        
        console.log('✅ [PAYMENT] Facture PDF générée:', pdfResult.filename);
      } catch (pdfError) {
        console.error('❌ [PAYMENT] Erreur génération PDF:', pdfError);
        // La facture existe quand même sans le PDF
      }
      
      console.log('✅ [PAYMENT] Facture créée:', numeroFacture);
      
      return invoice;
    } catch (error) {
      console.error('❌ [PAYMENT] Erreur génération facture:', error);
      throw error;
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
          car: r.carId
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

  // Télécharger une facture PDF
  async downloadInvoice(req, res) {
    try {
      const { paymentId } = req.params;

      console.log('📥 [PAYMENT] Téléchargement facture pour paiement:', paymentId);

      // Trouver la réservation par payment ID
      const reservation = await Reservation.findOne({
        'paiement.transactionId': paymentId
      }).populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Paiement non trouvé');
      }

      // Vérifier les permissions
      if (req.user.role !== 'admin' && reservation.userId._id.toString() !== req.user._id.toString()) {
        return responseHandler.forbidden(res, null, 'Non autorisé à télécharger cette facture');
      }

      // Trouver la facture
      const invoice = await Invoice.findOne({ reservationId: reservation._id });
      
      if (!invoice) {
        return responseHandler.notFound(res, null, 'Facture non trouvée');
      }

      const filename = `facture-${invoice.numeroFacture}.pdf`;
      const filepath = invoiceService.getInvoicePath(filename);

      // Vérifier si le fichier PDF existe
      if (!invoiceService.invoiceExists(filename)) {
        // Tenter de régénérer le PDF
        try {
          console.log('🔄 [PAYMENT] Régénération du PDF manquant...');
          await invoiceService.generateInvoicePDF(invoice, reservation);
        } catch (regenerateError) {
          console.error('❌ [PAYMENT] Erreur régénération PDF:', regenerateError);
          return responseHandler.error(res, null, 'Fichier PDF non trouvé et impossible de le régénérer');
        }
      }

      // Envoyer le fichier PDF
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.sendFile(filepath);

      console.log('✅ [PAYMENT] Facture téléchargée:', filename);

    } catch (error) {
      console.error('❌ [PAYMENT] Erreur téléchargement facture:', error);
      return responseHandler.error(res, error, 'Erreur lors du téléchargement de la facture');
    }
  }

  // Créer une transaction PayPal
  async createPayPalTransaction(req, res) {
    try {
      const { reservationId } = req.params;
      const { amount, currency = 'EUR' } = req.body;

      console.log('🅿️ [PAYPAL] Création de transaction PayPal pour réservation:', reservationId);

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

      // Valider le montant
      if (amount !== reservation.montantTotal) {
        return responseHandler.badRequest(res, null, 'Le montant ne correspond pas au total de la réservation');
      }

      const metadata = {
        reservationId: reservation._id.toString(),
        userId: req.user._id.toString(),
        carInfo: `${reservation.carId?.brand} ${reservation.carId?.model}`,
        dateDebut: reservation.dateDebut,
        dateFin: reservation.dateFin
      };

      // Créer l'order PayPal
      const paypalOrder = await paypalService.createOrder(amount, currency, metadata);

      console.log('✅ [PAYPAL] Order créé:', paypalOrder.orderId);

      return responseHandler.success(res, {
        orderId: paypalOrder.orderId,
        approvalUrl: paypalOrder.approvalUrl,
        status: paypalOrder.status
      }, 'Transaction PayPal créée avec succès');

    } catch (error) {
      console.error('❌ [PAYPAL] Erreur création transaction:', error);
      return responseHandler.error(res, error, 'Erreur lors de la création de la transaction PayPal');
    }
  }

  // Capturer une transaction PayPal
  async capturePayPalTransaction(req, res) {
    try {
      const { orderId } = req.params;
      const { reservationId } = req.body;

      console.log('🅿️ [PAYPAL] Capture de l\'order PayPal:', orderId);

      // Récupérer la réservation
      const reservation = await Reservation.findById(reservationId)
        .populate('carId')
        .populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Vérifier que l'utilisateur peut capturer cette transaction
      if (reservation.userId._id.toString() !== req.user._id.toString()) {
        return responseHandler.forbidden(res, null, 'Non autorisé à capturer cette transaction');
      }

      // Capturer le paiement PayPal
      const captureResult = await paypalService.captureOrder(orderId);

      if (captureResult.status === 'COMPLETED') {
        // Mettre à jour la réservation avec les informations de paiement
        reservation.paiement = {
          methode: 'paypal',
          montant: parseFloat(captureResult.purchase_units[0].amount.value),
          statut: 'payé',
          transactionId: captureResult.id,
          datePaiement: new Date(),
          details: {
            provider: 'paypal',
            paypalOrderId: orderId,
            paypalCaptureId: captureResult.id,
            payerInfo: captureResult.payer
          }
        };

        reservation.statut = 'confirmée';
        await reservation.save();

        // Générer la facture
        try {
          const invoice = await invoiceService.createInvoice(reservation);
          console.log('📄 [PAYPAL] Facture générée:', invoice.numeroFacture);
        } catch (invoiceError) {
          console.error('❌ [PAYPAL] Erreur génération facture:', invoiceError);
        }

        console.log('✅ [PAYPAL] Paiement capturé et réservation mise à jour');

        return responseHandler.success(res, {
          transactionId: captureResult.id,
          status: 'completed',
          amount: captureResult.purchase_units[0].amount.value,
          reservation: reservation
        }, 'Paiement PayPal confirmé avec succès');

      } else {
        return responseHandler.badRequest(res, null, `Échec de la capture PayPal: ${captureResult.status}`);
      }

    } catch (error) {
      console.error('❌ [PAYPAL] Erreur capture transaction:', error);
      return responseHandler.error(res, error, 'Erreur lors de la capture de la transaction PayPal');
    }
  }
}

module.exports = new PaymentController(); 