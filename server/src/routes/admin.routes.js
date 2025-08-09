const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');

// Routes protégées (admin uniquement)
router.get('/stats', auth, isAdmin, adminController.getStats);
router.get('/revenue', auth, isAdmin, adminController.getRevenueSeries.bind(adminController));

module.exports = router; 