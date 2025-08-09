const Reservation = require('../models/reservation.model');
const Car = require('../models/car.model');
const Invoice = require('../models/invoice.model');
const validator = require('../utils/validation.utils');
const responseHandler = require('../utils/response.utils');
const pdfGenerator = require('../utils/pdf.utils');
const { generateRentalContract, saveContract } = require('../utils/contractGenerator');
const cloudinary = require('../config/cloudinary');
const path = require('path');
const fs = require('fs');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const notificationService = require('../../services/notificationService');
const { sendContractByEmail } = require('../utils/contractGenerator');

class ReservationController {
  // Get car reservations
  async getCarReservations(req, res) {
    try {
      const { carId } = req.params;
      
      // Vérifier si la voiture existe
      const car = await Car.findById(carId);
      if (!car) {
        return responseHandler.notFound(res, null, 'Voiture non trouvée');
      }

      // Récupérer les réservations de la voiture
      const reservations = await Reservation.find({
        carId: carId,
        statut: { $ne: 'annulée' }
      })
        .sort({ dateDebut: 1 })
        .populate('userId', 'nom prenom email')
        .populate('carId', 'marque modele');

      return responseHandler.success(res, reservations);
    } catch (error) {
      console.error('Erreur lors de la récupération des réservations de la voiture:', error);
      return responseHandler.error(res, error);
    }
  }

  // Get all reservations (admin) or user's reservations (client)
  async getReservations(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        statut,
        dateDebut,
        dateFin
      } = req.query;

      // Build filter object
      const filter = {};
      if (req.user.role === 'client') {
        filter.userId = req.user._id;
      }
      if (statut) filter.statut = statut;
      if (dateDebut || dateFin) {
        filter.dateDebut = {};
        if (dateDebut) filter.dateDebut.$gte = new Date(dateDebut);
        if (dateFin) filter.dateDebut.$lte = new Date(dateFin);
      }

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sort: { dateDebut: -1 },
        populate: ['userId', 'carId']
      };

      const reservations = await Reservation.find(filter)
        .sort(options.sort)
        .skip((options.page - 1) * options.limit)
        .limit(options.limit)
        .populate('userId', '-password')
        .populate('carId');

      const total = await Reservation.countDocuments(filter);

      return responseHandler.success(res, {
        data: reservations || [],
        total,
        page: options.page,
        limit: options.limit
      });

    } catch (error) {
      console.error('Erreur lors de la récupération des réservations:', error);
      return responseHandler.error(res, error);
    }
  }

  // Get single reservation
  async getReservationById(req, res) {
    try {
      const reservation = await Reservation.findById(req.params.id)
        .populate('userId', '-password')
        .populate('carId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Check if user has access to this reservation
      if (req.user.role === 'client' && reservation.userId._id.toString() !== req.user._id.toString()) {
        return responseHandler.forbidden(res, null, 'Accès non autorisé à cette réservation');
      }

      return responseHandler.success(res, reservation);
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Create new reservation
  async createReservation(req, res) {
    try {
      const { carId, dateDebut, dateFin, montantTotal, clientInfo } = req.body;

      // Validation de base
      if (!carId || !dateDebut || !dateFin || !montantTotal) {
        return responseHandler.validationError(res, null, 'Tous les champs sont requis');
      }

      // Vérifier si la voiture existe
      const car = await Car.findById(carId);
      if (!car) {
        return responseHandler.notFound(res, null, 'Voiture non trouvée');
      }

      // Vérifier si les dates sont valides
      const start = new Date(dateDebut);
      const end = new Date(dateFin);
      // Normaliser au niveau du jour pour autoriser une réservation le jour même
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startNormalized = new Date(start);
      startNormalized.setHours(0, 0, 0, 0);

      if (start >= end) {
        return responseHandler.validationError(res, null, 'La date de fin doit être postérieure à la date de début');
      }

      if (startNormalized < today) {
        return responseHandler.validationError(res, null, 'La date de début ne peut pas être dans le passé');
      }

      // 🔧 AMÉLIORATION : Vérification de disponibilité complète (même logique que createCompleteReservation)
      console.log('🔍 [SIMPLE-RESERVATION] Vérification de disponibilité complète:');
      console.log('  - Voiture ID:', carId);
      console.log('  - Date début:', start);
      console.log('  - Date fin:', end);

      // 1. Vérifier les réservations clients existantes
      const existingReservation = await Reservation.findOne({
        carId: carId,
        statut: { $ne: 'annulée' },
        $or: [
          {
            dateDebut: { $lte: end },
            dateFin: { $gte: start }
          }
        ]
      });

      if (existingReservation) {
        console.log('❌ [SIMPLE-RESERVATION] Conflit avec réservation client:', {
          reservationId: existingReservation._id,
          dateDebut: existingReservation.dateDebut,
          dateFin: existingReservation.dateFin,
          statut: existingReservation.statut
        });
        return responseHandler.conflict(res, null, 'La voiture est déjà réservée par un autre client pour cette période');
      }

      // 2. 🔧 NOUVEAU : Vérifier les périodes administratives
      const isAvailableForAdmin = car.isAvailableForDate(dateDebut, dateFin);
      if (!isAvailableForAdmin) {
        console.log('❌ [SIMPLE-RESERVATION] Conflit avec période administrative');
        
        // Identifier le type de conflit
        let conflictReason = 'La voiture n\'est pas disponible pour cette période';
        
        // Fonction pour vérifier si deux périodes se chevauchent
        const periodsOverlap = (start1, end1, start2, end2) => {
          return start1 <= end2 && start2 <= end1;
        };
        
        // Vérifier maintenance
        if (car.statut === 'maintenance' && car.maintenanceInfo?.dateDebut && car.maintenanceInfo?.dateFin) {
          const maintenanceStart = new Date(car.maintenanceInfo.dateDebut);
          const maintenanceEnd = new Date(car.maintenanceInfo.dateFin);
          if (periodsOverlap(start, end, maintenanceStart, maintenanceEnd)) {
            conflictReason = `La voiture est en maintenance du ${maintenanceStart.toLocaleDateString('fr-FR')} au ${maintenanceEnd.toLocaleDateString('fr-FR')}`;
          }
        }
        
        // Vérifier indisponibilité
        if (car.statut === 'indisponible' && car.indisponibiliteInfo?.dateDebut && car.indisponibiliteInfo?.dateFin) {
          const indispoStart = new Date(car.indisponibiliteInfo.dateDebut);
          const indispoEnd = new Date(car.indisponibiliteInfo.dateFin);
          if (periodsOverlap(start, end, indispoStart, indispoEnd)) {
            conflictReason = `La voiture est indisponible du ${indispoStart.toLocaleDateString('fr-FR')} au ${indispoEnd.toLocaleDateString('fr-FR')}`;
          }
        }
        
        // Vérifier réservation admin
        if (car.statut === 'réservé' && car.reservationInfo?.dateDebut && car.reservationInfo?.dateFin) {
          const reserveStart = new Date(car.reservationInfo.dateDebut);
          const reserveEnd = new Date(car.reservationInfo.dateFin);
          if (periodsOverlap(start, end, reserveStart, reserveEnd)) {
            conflictReason = `La voiture est déjà réservée (admin) du ${reserveStart.toLocaleDateString('fr-FR')} au ${reserveEnd.toLocaleDateString('fr-FR')}`;
          }
        }
        
        return responseHandler.conflict(res, null, conflictReason);
      }

      console.log('✅ [SIMPLE-RESERVATION] Voiture disponible pour ces dates (réservations clients + périodes admin)');

      // Créer la réservation
      const reservationData = {
        userId: req.user._id,
        carId: carId,
        dateDebut: start,
        dateFin: end,
        montantTotal: montantTotal,
        statut: 'en attente'
      };

      // Ajouter les informations client si fournies
      if (clientInfo) {
        reservationData.clientInfo = clientInfo;
      }

      const reservation = await Reservation.create(reservationData);

      // Peupler les données de la voiture pour la réponse
      await reservation.populate('carId');

      // Générer le contrat de location
      try {
        const { contractHTML, contractNumber } = generateRentalContract(
          reservation,
          reservation.carId,
          clientInfo || {}
        );
        
        const contractInfo = saveContract(contractHTML, contractNumber);
        
        // Mettre à jour la réservation avec les informations du contrat
        reservation.contract = {
          generated: true,
          generatedAt: new Date(),
          contractUrl: contractInfo.downloadUrl,
          contractNumber: contractNumber
        };
        
        await reservation.save();
        
        console.log('✅ Contrat généré:', contractNumber);
      } catch (contractError) {
        console.error('❌ Erreur génération contrat:', contractError);
        // Ne pas faire échouer la réservation si le contrat échoue
      }

      return responseHandler.success(res, reservation, 'Réservation créée avec succès');
    } catch (error) {
      console.error('Erreur lors de la création de la réservation:', error);
      return responseHandler.error(res, error);
    }
  }

  // Create new reservation with complete client info and notifications
  async createCompleteReservation(req, res) {
    try {
      const { carId, dateDebut, dateFin, montantTotal, clientInfo } = req.body;

      console.log('🔍 [RESERVATION] Validation des données de réservation complète...');

      // Validation complète avec le validateur
      const validation = validator.validateCompleteReservation({
        userId: req.user._id,
        carId,
        dateDebut,
        dateFin,
        montantTotal,
        clientInfo
      });

      if (!validation.isValid) {
        console.error('❌ [RESERVATION] Erreurs de validation:', validation.errors);
        return responseHandler.validationError(res, null, validation.errors.join(', '));
      }

      console.log('✅ [RESERVATION] Validation réussie');

      // Vérifier si la voiture existe
      const car = await Car.findById(carId);
      if (!car) {
        return responseHandler.notFound(res, null, 'Voiture non trouvée');
      }

      // Vérifier si les dates sont valides
      const start = new Date(dateDebut);
      const end = new Date(dateFin);
      // Normaliser au niveau du jour pour autoriser une réservation le jour même
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startNormalized = new Date(start);
      startNormalized.setHours(0, 0, 0, 0);

      if (start >= end) {
        return responseHandler.validationError(res, null, 'La date de fin doit être postérieure à la date de début');
      }

      // Permettre les réservations futures même si la voiture a un statut restrictif
      // La vérification de disponibilité se fait plus tard
      if (startNormalized < today) {
        console.log('❌ [VALIDATION] Date dans le passé détectée (jour):', {
          start: start.toISOString(),
          today: today.toISOString(),
        });
        return responseHandler.validationError(res, null, 'La date de début ne peut pas être dans le passé. Veuillez sélectionner une date future.');
      }

      // 🔧 AMÉLIORATION : Vérification de disponibilité complète
      console.log('🔍 [AVAILABILITY] Vérification de disponibilité complète:');
      console.log('  - Voiture ID:', carId);
      console.log('  - Date début:', start);
      console.log('  - Date fin:', end);

      // 1. Vérifier les réservations clients existantes
      const existingReservation = await Reservation.findOne({
        carId: carId,
        statut: { $ne: 'annulée' },
        $or: [
          {
            dateDebut: { $lte: end },
            dateFin: { $gte: start }
          }
        ]
      });

      if (existingReservation) {
        console.log('❌ [AVAILABILITY] Conflit avec réservation client:', {
          reservationId: existingReservation._id,
          dateDebut: existingReservation.dateDebut,
          dateFin: existingReservation.dateFin,
          statut: existingReservation.statut
        });
        return responseHandler.conflict(res, null, 'La voiture est déjà réservée par un autre client pour cette période');
      }

      // 2. 🔧 NOUVEAU : Vérifier les périodes administratives
      const isAvailableForAdmin = car.isAvailableForDate(dateDebut, dateFin);
      if (!isAvailableForAdmin) {
        console.log('❌ [AVAILABILITY] Conflit avec période administrative');
        
        // Identifier le type de conflit
        let conflictReason = 'La voiture n\'est pas disponible pour cette période';
        let conflictDetails = {};
        
        // Fonction pour vérifier si deux périodes se chevauchent
        const periodsOverlap = (start1, end1, start2, end2) => {
          return start1 <= end2 && start2 <= end1;
        };
        
        // Vérifier maintenance
        if (car.statut === 'maintenance' && car.maintenanceInfo?.dateDebut && car.maintenanceInfo?.dateFin) {
          const maintenanceStart = new Date(car.maintenanceInfo.dateDebut);
          const maintenanceEnd = new Date(car.maintenanceInfo.dateFin);
          if (periodsOverlap(start, end, maintenanceStart, maintenanceEnd)) {
            conflictReason = `La voiture est en maintenance du ${maintenanceStart.toLocaleDateString('fr-FR')} au ${maintenanceEnd.toLocaleDateString('fr-FR')}`;
            conflictDetails = { type: 'maintenance', dateDebut: maintenanceStart, dateFin: maintenanceEnd, raison: car.maintenanceInfo.raison };
          }
        }
        
        // Vérifier indisponibilité
        if (car.statut === 'indisponible' && car.indisponibiliteInfo?.dateDebut && car.indisponibiliteInfo?.dateFin) {
          const indispoStart = new Date(car.indisponibiliteInfo.dateDebut);
          const indispoEnd = new Date(car.indisponibiliteInfo.dateFin);
          if (periodsOverlap(start, end, indispoStart, indispoEnd)) {
            conflictReason = `La voiture est indisponible du ${indispoStart.toLocaleDateString('fr-FR')} au ${indispoEnd.toLocaleDateString('fr-FR')}`;
            conflictDetails = { type: 'indisponible', dateDebut: indispoStart, dateFin: indispoEnd, raison: car.indisponibiliteInfo.raison };
          }
        }
        
        // Vérifier réservation admin
        if (car.statut === 'réservé' && car.reservationInfo?.dateDebut && car.reservationInfo?.dateFin) {
          const reserveStart = new Date(car.reservationInfo.dateDebut);
          const reserveEnd = new Date(car.reservationInfo.dateFin);
          if (periodsOverlap(start, end, reserveStart, reserveEnd)) {
            conflictReason = `La voiture est déjà réservée (admin) du ${reserveStart.toLocaleDateString('fr-FR')} au ${reserveEnd.toLocaleDateString('fr-FR')}`;
            conflictDetails = { type: 'réservé', dateDebut: reserveStart, dateFin: reserveEnd, raison: car.reservationInfo.raison };
          }
        }
        
        console.log('🚫 [AVAILABILITY] Détails du conflit:', conflictDetails);
        return responseHandler.conflict(res, { conflictDetails }, conflictReason);
      }

      console.log('✅ [AVAILABILITY] Voiture disponible pour ces dates (réservations clients + périodes admin)');

      // Calculer la durée
      const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

      // Créer la réservation avec toutes les informations
      const reservationData = {
        userId: req.user._id,
        carId: carId,
        dateDebut: start,
        dateFin: end,
        montantTotal: montantTotal,
        statut: 'en attente', // En attente jusqu'au paiement
        clientInfo: {
          ...clientInfo,
          reservationDate: new Date()
        }
      };

      const reservation = await Reservation.create(reservationData);

      // Peupler les données de la voiture pour la réponse
      await reservation.populate('carId');

      console.log('✅ [RESERVATION] Réservation créée avec succès:', reservation._id);

      // Répondre immédiatement à l'utilisateur
      const response = responseHandler.success(res, reservation, 'Réservation créée avec succès');

      // Traitement asynchrone en arrière-plan (non-bloquant)
      setImmediate(async () => {
        try {
          console.log('🔄 [BACKGROUND] Début du traitement en arrière-plan...');

          // Préparer les données pour les notifications
          const reservationDataForNotification = {
            id: reservation._id,
            startDate: start.toLocaleDateString('fr-FR'),
            endDate: end.toLocaleDateString('fr-FR'),
            duration: duration,
            totalPrice: montantTotal,
            car: {
              marque: car.marque,
              modele: car.modele,
              annee: car.annee
            }
          };

          // Envoyer les notifications en arrière-plan
          const notificationResults = await notificationService.sendReservationConfirmation(
            reservationDataForNotification, 
            clientInfo
          );

          // Envoyer l'email avec contrat
          try {
            const contractResults = await sendContractByEmail(reservation, car, req.user, {
              contractNumber: `CAR-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
              date: new Date(),
              rental: {
                startDate: start,
                endDate: end,
                dailyRate: car.prixParJour,
                totalPrice: montantTotal
              },
              vehicle: {
                brand: car.marque,
                model: car.modele,
                year: car.annee,
                color: car.couleur,
                category: car.categorie,
                transmission: car.transmission,
                fuelType: car.carburant,
                licensePlate: car.immatriculation,
                mileage: car.kilometrage
              },
              client: {
                firstName: req.user.firstName || req.user.prenom,
                lastName: req.user.lastName || req.user.nom,
                email: req.user.email,
                phone: req.user.phone || req.user.telephone,
                address: clientInfo.adresse,
                city: clientInfo.ville,
                postalCode: clientInfo.codePostal,
                country: clientInfo.pays,
                conducteurSecondaire: clientInfo.conducteurSecondaire,
                prenomConducteur2: clientInfo.prenomConducteur2,
                nomConducteur2: clientInfo.nomConducteur2,
                emailConducteur2: clientInfo.emailConducteur2,
                telephoneConducteur2: clientInfo.telephoneConducteur2,
                numeroPermis2: clientInfo.numeroPermis2,
                dateObtentionPermis2: clientInfo.dateObtentionPermis2,
                categoriePermis2: clientInfo.categoriePermis2
              }
            });

            console.log('📧 [BACKGROUND] Email avec contrat envoyé:', contractResults);
          } catch (contractError) {
            console.error('❌ [BACKGROUND] Erreur envoi email avec contrat:', contractError);
          }

          // Mettre à jour la réservation avec les informations de notification
          reservation.notifications = {
            smsEnvoye: notificationResults.sms.sent,
            emailEnvoye: notificationResults.email.sent,
            dateEnvoi: new Date(),
            erreursSMS: notificationResults.sms.error,
            erreursEmail: notificationResults.email.error
          };

          await reservation.save();
          console.log('✅ [BACKGROUND] Notifications traitées:', notificationResults);

        } catch (backgroundError) {
          console.error('❌ [BACKGROUND] Erreur traitement arrière-plan:', backgroundError);
          // Les erreurs en arrière-plan ne doivent pas affecter la réponse utilisateur
        }
      });

      return response;
    } catch (error) {
      console.error('Erreur lors de la création de la réservation complète:', error);
      return responseHandler.error(res, error);
    }
  }

  // Update reservation status
  async updateReservationStatus(req, res) {
    try {
      const { statut } = req.body;
      if (!['en attente', 'confirmée', 'en cours', 'terminée', 'annulée'].includes(statut)) {
        return responseHandler.badRequest(res, null, 'Statut invalide');
      }

      const reservation = await Reservation.findById(req.params.id);
      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Only admin can update status or client can cancel their own reservation
      if (req.user.role !== 'admin' && 
          (reservation.userId.toString() !== req.user._id.toString() || statut !== 'annulée')) {
        return responseHandler.forbidden(res, null, 'Non autorisé à modifier cette réservation');
      }

      reservation.statut = statut;
      await reservation.save();

      return responseHandler.success(res, reservation, 'Statut de la réservation mis à jour');
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Mettre à jour l'état de livraison (admin seulement)
  async updateDeliveryStatus(req, res) {
    try {
      const { id } = req.params;
      const { isDelivered } = req.body;

      if (typeof isDelivered !== 'boolean') {
        return responseHandler.badRequest(res, null, 'isDelivered doit être un booléen');
      }

      const reservation = await Reservation.findById(id);
      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      reservation.isDelivered = isDelivered;
      reservation.deliveredAt = isDelivered ? new Date() : null;
      await reservation.save();

      return responseHandler.success(res, reservation, 'État de livraison mis à jour');
    } catch (error) {
      console.error('Erreur mise à jour livraison:', error);
      return responseHandler.error(res, error);
    }
  }

  // Process payment
  async processPayment(req, res) {
    try {
      const { reservationId, paymentMethodId } = req.body;

      const reservation = await Reservation.findById(reservationId)
        .populate('carId')
        .populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(reservation.montantTotal * 100), // Convert to cents
        currency: 'eur',
        payment_method: paymentMethodId,
        confirmation_method: 'manual',
        confirm: true,
        customer: req.user.stripeCustomerId // Assuming user has stripe customer ID
      });

      // Update reservation payment status
      reservation.paiement = {
        stripePaymentId: paymentIntent.id,
        statut: paymentIntent.status === 'succeeded' ? 'payé' : 'échec',
        dateTransaction: new Date()
      };

      if (paymentIntent.status === 'succeeded') {
        reservation.statut = 'confirmée';
      }

      await reservation.save();

      return responseHandler.success(res, {
        clientSecret: paymentIntent.client_secret,
        status: paymentIntent.status
      });

    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Add rating after reservation
  async addRating(req, res) {
    try {
      const { rating, comment } = req.body;
      
      const reservation = await Reservation.findById(req.params.id);
      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Check if user owns the reservation and it's completed
      if (reservation.userId.toString() !== req.user._id.toString()) {
        return responseHandler.forbidden(res, null, 'Non autorisé à noter cette réservation');
      }

      if (reservation.statut !== 'terminée') {
        return responseHandler.badRequest(res, null, 'La réservation doit être terminée pour pouvoir la noter');
      }

      if (reservation.noteClient) {
        return responseHandler.conflict(res, null, 'Cette réservation a déjà été notée');
      }

      reservation.noteClient = rating;
      reservation.commentaireClient = comment;
      reservation.dateCommentaire = new Date();
      await reservation.save();

      // Add rating to car
      const car = await Car.findById(reservation.carId);
      await car.ratings.push({
        userId: req.user._id,
        rating,
        comment,
        date: new Date()
      });
      await car.save();

      return responseHandler.success(res, reservation, 'Note ajoutée avec succès');
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Obtenir toutes les réservations d'un utilisateur
  async getUserReservations(req, res) {
    try {
      const reservations = await Reservation.find({ userId: req.user._id })
        .populate({
          path: 'carId',
          select: 'marque modele annee couleur images prixParJour immatriculation statut carburant transmission categorieId description kilometrage localisation',
          populate: {
            path: 'categorieId',
            select: 'name description'
          }
        })
        .sort({ createdAt: -1 });

      console.log(`[USER-RESERVATIONS] Trouvé ${reservations.length} réservations pour l'utilisateur ${req.user._id}`);
      
      // Debug: Afficher les données pour vérifier
      if (reservations.length > 0) {
        console.log('[DEBUG] Première réservation carId:', reservations[0].carId);
        console.log('[DEBUG] Première voiture catégorie:', reservations[0].carId?.categorieId);
      }
      
      return responseHandler.success(res, reservations);
    } catch (error) {
      console.error('[USER-RESERVATIONS] Erreur:', error);
      return responseHandler.error(res, error);
    }
  }

  // Annuler une réservation
  async cancelReservation(req, res) {
    try {
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        userId: req.user._id
      });

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      if (reservation.statut === 'annulée') {
        return responseHandler.badRequest(res, null, 'La réservation est déjà annulée');
      }

      reservation.statut = 'annulée';
      await reservation.save();

      return responseHandler.success(res, reservation, 'Réservation annulée avec succès');
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Obtenir les détails d'une réservation
  async getReservationDetails(req, res) {
    try {
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        userId: req.user._id
      }).populate('carId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      return responseHandler.success(res, reservation);
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Télécharger le contrat de location
  async downloadContract(req, res) {
    try {
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        userId: req.user._id
      }).populate('carId').populate('userId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Si le contrat n'existe pas encore, le générer
      if (!reservation.contract?.generated || !reservation.contract?.contractNumber) {
        console.log('Génération du contrat à la demande pour réservation:', reservation._id);
        
        const contractGenerator = require('../utils/contractGenerator');
        const contractNumber = `CONT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        
        const contractData = {
          contractNumber,
          date: new Date(),
          client: {
            firstName: reservation.clientInfo?.firstName || reservation.userId.firstName || reservation.userId.prenom || 'Prénom',
            lastName: reservation.clientInfo?.lastName || reservation.userId.lastName || reservation.userId.nom || 'Nom',
            email: reservation.clientInfo?.email || reservation.userId.email,
            phone: reservation.clientInfo?.phone || reservation.userId.phone || 'Non fourni',
            address: reservation.clientInfo?.address || 'Adresse non fournie',
            city: reservation.clientInfo?.city || 'Ville non fournie',
            postalCode: reservation.clientInfo?.postalCode || 'Code postal non fourni',
            dateOfBirth: reservation.clientInfo?.dateOfBirth || 'Non fournie',
            identityDocument: reservation.clientInfo?.identityDocument || {}
          },
                  vehicle: {
          brand: reservation.carId.marque,
          model: reservation.carId.modele,
          year: reservation.carId.annee,
          licensePlate: reservation.carId.immatriculation || 'Non fournie',
          color: reservation.carId.couleur || 'Non fournie'
        },
        rental: {
          startDate: reservation.dateDebut,
          endDate: reservation.dateFin,
          totalPrice: reservation.montantTotal,
          dailyRate: reservation.carId.prixParJour
        }
        };

        const contractResult = await contractGenerator.generateContract(contractData);
        
        // Mettre à jour la réservation avec les informations du contrat
        reservation.contract = {
          generated: true,
          generatedAt: new Date(),
          contractNumber: contractNumber,
          contractUrl: contractResult.filePath
        };
        
        await reservation.save();
      }

      const contractPath = path.join(__dirname, '../../uploads/contracts', `contract-${reservation.contract.contractNumber}.html`);
      
      if (!fs.existsSync(contractPath)) {
        console.log(`[DOWNLOAD-CONTRACT] Fichier non trouvé: ${contractPath}`);
        return responseHandler.notFound(res, null, 'Fichier contrat non trouvé');
      }

      console.log(`[DOWNLOAD-CONTRACT] Envoi du fichier: ${contractPath}`);
      
      // Définir les headers pour le téléchargement
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', `attachment; filename="contrat-${reservation.contract.contractNumber}.html"`);
      
      // Envoyer le fichier
      return res.sendFile(contractPath);

    } catch (error) {
      console.error('Erreur téléchargement contrat:', error);
      return responseHandler.error(res, error);
    }
  }

  // Prévisualiser le contrat de location (sans téléchargement)
  async previewContract(req, res) {
    try {
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        userId: req.user._id
      }).populate('carId').populate('userId').populate('carId.category');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Générer le HTML du contrat directement
      const contractGenerator = require('../utils/contractGenerator');
      const contractNumber = reservation.contract?.contractNumber || `CONT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // Mapper les champs client avec compatibilité FR/EN
      const ci = reservation.clientInfo || {};
      const clientMapped = {
        firstName: ci.firstName || ci.prenom || reservation.userId.firstName || reservation.userId.prenom || 'Prénom',
        lastName: ci.lastName || ci.nom || reservation.userId.lastName || reservation.userId.nom || 'Nom',
        email: ci.email || reservation.userId.email || 'email@example.com',
        phone: ci.phone || ci.telephone || reservation.userId.phone || reservation.userId.telephone || 'Non fourni',
        address: ci.address || ci.adresse || 'Adresse non fournie',
        city: ci.city || ci.ville || 'Ville non fournie',
        postalCode: ci.postalCode || ci.codePostal || 'Code postal non fourni',
        country: ci.country || ci.pays || 'France',
        dateOfBirth: ci.dateOfBirth || ci.dateNaissance || 'Non fournie',
        placeOfBirth: ci.placeOfBirth || ci.lieuNaissance || 'Non fourni',
        nationality: ci.nationality || ci.nationalite || 'Française',
        identityDocument: ci.identityDocument || {},
        drivingLicense: ci.drivingLicense || {},
        emergencyContact: ci.emergencyContact || {}
      };

      const categoryName = reservation.carId?.category?.name || reservation.carId?.categorieId?.name || 'Standard';
      const seats = reservation.carId?.seats || 5;

      const contractData = {
        contractNumber,
        date: new Date(),
        client: clientMapped,
        vehicle: {
          brand: reservation.carId.marque,
          model: reservation.carId.modele,
          year: reservation.carId.annee,
          licensePlate: reservation.carId.immatriculation || 'Non fournie',
          color: reservation.carId.couleur || 'Non fournie',
          category: categoryName,
          transmission: reservation.carId.transmission || 'Manuelle',
          fuelType: reservation.carId.carburant || 'Essence',
          seats: seats,
          mileage: reservation.carId.kilometrage || 0
        },
        rental: {
          startDate: reservation.dateDebut,
          endDate: reservation.dateFin,
          totalPrice: reservation.montantTotal,
          dailyRate: reservation.carId.prixParJour,
          duration: Math.ceil((new Date(reservation.dateFin) - new Date(reservation.dateDebut)) / (1000 * 60 * 60 * 24))
        },
        reservation: {
          id: reservation._id,
          createdAt: reservation.createdAt,
          status: reservation.statut
        }
      };

      // Générer le HTML du contrat
      const contractHtml = contractGenerator.generateContractHtml(contractData);

      return responseHandler.success(res, {
        contractHtml,
        reservation: reservation,
        message: 'Contrat généré pour prévisualisation'
      });

    } catch (error) {
      console.error('Erreur prévisualisation contrat:', error);
      return responseHandler.error(res, error);
    }
  }

  // Upload des documents de réservation
  async uploadDocuments(req, res) {
    try {
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        userId: req.user._id
      });

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      const uploadedFiles = {};
      
      // Traiter les fichiers uploadés
      if (req.files) {
        // Documents du conducteur principal
        if (req.files.identityFront) {
          uploadedFiles.identityFront = `/uploads/documents/${req.files.identityFront[0].filename}`;
        }
        if (req.files.identityBack) {
          uploadedFiles.identityBack = `/uploads/documents/${req.files.identityBack[0].filename}`;
        }
        if (req.files.licenseFront) {
          uploadedFiles.licenseFront = `/uploads/documents/${req.files.licenseFront[0].filename}`;
        }
        if (req.files.licenseBack) {
          uploadedFiles.licenseBack = `/uploads/documents/${req.files.licenseBack[0].filename}`;
        }
        
        // Documents du deuxième conducteur
        if (req.files.identityFront2) {
          uploadedFiles.identityFront2 = `/uploads/documents/${req.files.identityFront2[0].filename}`;
        }
        if (req.files.identityBack2) {
          uploadedFiles.identityBack2 = `/uploads/documents/${req.files.identityBack2[0].filename}`;
        }
        if (req.files.licenseFront2) {
          uploadedFiles.licenseFront2 = `/uploads/documents/${req.files.licenseFront2[0].filename}`;
        }
        if (req.files.licenseBack2) {
          uploadedFiles.licenseBack2 = `/uploads/documents/${req.files.licenseBack2[0].filename}`;
        }
      }

      // Mettre à jour la réservation avec les URLs des documents
      if (Object.keys(uploadedFiles).length > 0) {
        if (!reservation.clientInfo) {
          reservation.clientInfo = {};
        }
        
        if (uploadedFiles.identityFront || uploadedFiles.identityBack) {
          if (!reservation.clientInfo.identityDocument) {
            reservation.clientInfo.identityDocument = {};
          }
          if (uploadedFiles.identityFront) {
            reservation.clientInfo.identityDocument.frontImage = { url: uploadedFiles.identityFront };
          }
          if (uploadedFiles.identityBack) {
            reservation.clientInfo.identityDocument.backImage = { url: uploadedFiles.identityBack };
          }
        }

        if (uploadedFiles.licenseFront || uploadedFiles.licenseBack) {
          if (!reservation.clientInfo.drivingLicense) {
            reservation.clientInfo.drivingLicense = {};
          }
          if (uploadedFiles.licenseFront) {
            reservation.clientInfo.drivingLicense.frontImage = { url: uploadedFiles.licenseFront };
          }
          if (uploadedFiles.licenseBack) {
            reservation.clientInfo.drivingLicense.backImage = { url: uploadedFiles.licenseBack };
          }
        }

        // Gérer les documents du deuxième conducteur
        if (uploadedFiles.identityFront2 || uploadedFiles.identityBack2) {
          if (!reservation.clientInfo.identityDocument2) {
            reservation.clientInfo.identityDocument2 = {};
          }
          if (uploadedFiles.identityFront2) {
            reservation.clientInfo.identityDocument2.frontImage = { url: uploadedFiles.identityFront2 };
          }
          if (uploadedFiles.identityBack2) {
            reservation.clientInfo.identityDocument2.backImage = { url: uploadedFiles.identityBack2 };
          }
        }

        if (uploadedFiles.licenseFront2 || uploadedFiles.licenseBack2) {
          if (!reservation.clientInfo.drivingLicense2) {
            reservation.clientInfo.drivingLicense2 = {};
          }
          if (uploadedFiles.licenseFront2) {
            reservation.clientInfo.drivingLicense2.frontImage = { url: uploadedFiles.licenseFront2 };
          }
          if (uploadedFiles.licenseBack2) {
            reservation.clientInfo.drivingLicense2.backImage = { url: uploadedFiles.licenseBack2 };
          }
        }

        await reservation.save();
      }

      return responseHandler.success(res, { 
        uploadedFiles, 
        message: 'Documents uploadés avec succès' 
      });

    } catch (error) {
      console.error('Erreur upload documents:', error);
      return responseHandler.error(res, error);
    }
  }

  // Modifier une réservation
  async updateReservation(req, res) {
    try {
      const { dateDebut, dateFin, montantTotal } = req.body;
      
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        userId: req.user._id
      }).populate('carId');

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Vérifier si la réservation peut être modifiée
      const now = new Date();
      const currentStartDate = new Date(reservation.dateDebut);
      const status = reservation.statut;
      
      // Vérifier si la réservation peut être modifiée (au moins 1h avant le début)
      const hoursDiff = (currentStartDate - now) / (1000 * 60 * 60);
      if (!['confirmée', 'en attente', 'En attente'].includes(status) || hoursDiff <= 1) {
        return responseHandler.badRequest(res, null, 'Cette réservation ne peut plus être modifiée');
      }

      // Validation des nouvelles dates
      const newStartDate = new Date(dateDebut);
      const newEndDate = new Date(dateFin);

      if (newStartDate >= newEndDate) {
        return responseHandler.validationError(res, null, 'La date de fin doit être postérieure à la date de début');
      }

      if (newStartDate < now) {
        return responseHandler.validationError(res, null, 'La date de début ne peut pas être dans le passé');
      }

      // Vérifier si la voiture est disponible pour les nouvelles dates (exclure la réservation actuelle)
      const conflictingReservation = await Reservation.findOne({
        carId: reservation.carId._id,
        statut: { $ne: 'annulée' },
        _id: { $ne: reservation._id }, // Exclure la réservation actuelle
        $or: [
          {
            dateDebut: { $lte: newEndDate },
            dateFin: { $gte: newStartDate }
          }
        ]
      });

      if (conflictingReservation) {
        return responseHandler.conflict(res, null, 'La voiture n\'est pas disponible pour ces nouvelles dates');
      }

      // Mettre à jour la réservation
      reservation.dateDebut = newStartDate;
      reservation.dateFin = newEndDate;
      reservation.montantTotal = montantTotal;
      
      await reservation.save();

      return responseHandler.success(res, reservation, 'Réservation modifiée avec succès');
    } catch (error) {
      console.error('Erreur modification réservation:', error);
      return responseHandler.error(res, error);
    }
  }

  // Supprimer définitivement une réservation
  async deleteReservation(req, res) {
    try {
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        userId: req.user._id
      });

      if (!reservation) {
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      const status = reservation.statut;
      
      // Vérifier si la réservation peut être supprimée (seulement si annulée ou terminée)
      if (!['annulée', 'terminée'].includes(status)) {
        return responseHandler.badRequest(res, null, 'Seules les réservations annulées ou terminées peuvent être supprimées');
      }

      // Supprimer les fichiers de contrat associés si ils existent
      if (reservation.contract?.contractNumber) {
        const contractPath = path.join(__dirname, '../../uploads/contracts', `contract-${reservation.contract.contractNumber}.html`);
        if (fs.existsSync(contractPath)) {
          try {
            fs.unlinkSync(contractPath);
            console.log('Fichier contrat supprimé:', contractPath);
          } catch (err) {
            console.error('Erreur suppression fichier contrat:', err);
          }
        }
      }

      // Supprimer les documents uploadés si ils existent
      const documentsToDelete = [];
      if (reservation.clientInfo?.identityDocument?.frontImage?.url) {
        const filename = path.basename(reservation.clientInfo.identityDocument.frontImage.url);
        documentsToDelete.push(path.join(__dirname, '../../uploads/documents', filename));
      }
      if (reservation.clientInfo?.identityDocument?.backImage?.url) {
        const filename = path.basename(reservation.clientInfo.identityDocument.backImage.url);
        documentsToDelete.push(path.join(__dirname, '../../uploads/documents', filename));
      }
      if (reservation.clientInfo?.drivingLicense?.frontImage?.url) {
        const filename = path.basename(reservation.clientInfo.drivingLicense.frontImage.url);
        documentsToDelete.push(path.join(__dirname, '../../uploads/documents', filename));
      }
      if (reservation.clientInfo?.drivingLicense?.backImage?.url) {
        const filename = path.basename(reservation.clientInfo.drivingLicense.backImage.url);
        documentsToDelete.push(path.join(__dirname, '../../uploads/documents', filename));
      }

      // Supprimer les fichiers de documents
      documentsToDelete.forEach(filePath => {
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
            console.log('Document supprimé:', filePath);
          } catch (err) {
            console.error('Erreur suppression document:', err);
          }
        }
      });

      // Supprimer la réservation de la base de données
      await Reservation.findByIdAndDelete(req.params.id);

      return responseHandler.success(res, null, 'Réservation supprimée définitivement');
    } catch (error) {
      console.error('Erreur suppression réservation:', error);
      return responseHandler.error(res, error);
    }
  }

  // Get all reservations with full details for admin
  async getAllReservationsAdmin(req, res) {
    try {
      const reservations = await Reservation.find({})
        .populate('userId', 'nom email')
        .populate('carId', 'marque modele annee pricePerDay image')
        .sort({ createdAt: -1 });

      console.log(`✅ ${reservations.length} réservations récupérées pour admin`);
      return responseHandler.success(res, reservations);
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des réservations admin:', error);
      return responseHandler.error(res, error);
    }
  }

  // Update client information for a reservation
  async updateClientInfo(req, res) {
    try {
      const { id } = req.params;
      const { clientInfo } = req.body;

      console.log(`[UPDATE-CLIENT-INFO] Début mise à jour pour réservation ${id}`);
      console.log(`[UPDATE-CLIENT-INFO] Données reçues:`, clientInfo);

      // Vérifier si la réservation existe
      const reservation = await Reservation.findById(id);
      if (!reservation) {
        console.log(`[UPDATE-CLIENT-INFO] Réservation ${id} non trouvée`);
        return responseHandler.notFound(res, null, 'Réservation non trouvée');
      }

      // Vérifier si l'utilisateur est propriétaire de la réservation ou admin
      if (reservation.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        console.log(`[UPDATE-CLIENT-INFO] Accès non autorisé pour utilisateur ${req.user._id}`);
        return responseHandler.forbidden(res, null, 'Accès non autorisé');
      }

      // Mettre à jour les informations client
      const updatedClientInfo = {
        ...reservation.clientInfo,
        ...clientInfo
      };

      reservation.clientInfo = updatedClientInfo;
      await reservation.save();

      console.log(`✅ Informations client mises à jour pour la réservation ${id}`);
      return responseHandler.success(res, reservation, 'Informations client mises à jour avec succès');
    } catch (error) {
      console.error('❌ Erreur lors de la mise à jour des informations client:', error);
      return responseHandler.error(res, error);
    }
  }
}

module.exports = new ReservationController(); 