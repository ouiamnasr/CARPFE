const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoice.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');

// Protected routes (client & admin)
router.get('/', auth, invoiceController.getInvoices.bind(invoiceController));
router.get('/:id', auth, invoiceController.getInvoiceById.bind(invoiceController));
router.get('/:id/download', auth, invoiceController.downloadInvoice.bind(invoiceController));

// Admin only routes
router.get('/stats', auth, isAdmin, invoiceController.getInvoiceStats.bind(invoiceController));
router.post('/:id/regenerate', auth, isAdmin, invoiceController.regenerateInvoicePDF.bind(invoiceController));

module.exports = router; 