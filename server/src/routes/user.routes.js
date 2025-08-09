const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const statsController = require('../controllers/stats.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');

// Routes protégées (utilisateur connecté)
router.get('/profile', auth, userController.getProfile);
router.get('/stats', auth, statsController.getUserStats);
router.put('/profile', auth, userController.updateProfile);

// Routes admin (admin seulement)
router.get('/admin/all', auth, isAdmin, userController.getAllUsers);
router.get('/admin/:id', auth, isAdmin, userController.getUserById);
router.get('/admin/:userId/documents/:documentId/download', auth, isAdmin, userController.downloadUserDocument.bind(userController));
router.get('/admin/documents/:documentId/download', auth, isAdmin, userController.downloadDocumentById.bind(userController));
// Alias pour compatibilité côté client (ClientsPage)
router.get('/documents/:documentId/download', auth, isAdmin, userController.downloadDocumentById.bind(userController));

module.exports = router; 