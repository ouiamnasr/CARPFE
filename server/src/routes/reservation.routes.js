const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservation.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');
const { documentUploadMiddleware } = require('../middleware/documentUpload.middleware');

// Routes protégées (nécessitent une authentification)
router.use(auth);

// Routes pour tous les utilisateurs authentifiés
router.post('/', reservationController.createReservation.bind(reservationController));
router.post('/complete', reservationController.createCompleteReservation.bind(reservationController));
router.get('/user/mes-reservations', reservationController.getUserReservations.bind(reservationController));
router.get('/car/:carId', reservationController.getCarReservations.bind(reservationController));
router.get('/:id', reservationController.getReservationById.bind(reservationController));
router.put('/:id', reservationController.updateReservation.bind(reservationController));
router.put('/:id/client-info', reservationController.updateClientInfo.bind(reservationController));
router.delete('/:id', reservationController.deleteReservation.bind(reservationController));
router.put('/:id/annuler', reservationController.cancelReservation.bind(reservationController));

// Nouvelles routes pour documents et contrats
router.post('/:id/upload-documents', documentUploadMiddleware, reservationController.uploadDocuments.bind(reservationController));
router.get('/:id/download-contract', reservationController.downloadContract.bind(reservationController));
router.get('/:id/preview-contract', reservationController.previewContract.bind(reservationController));

// Routes admin
router.get('/admin/all', auth, isAdmin, reservationController.getAllReservationsAdmin.bind(reservationController));
router.put('/:id/status', auth, isAdmin, reservationController.updateReservationStatus.bind(reservationController));
router.put('/:id/delivery', auth, isAdmin, reservationController.updateDeliveryStatus.bind(reservationController));

module.exports = router; 
