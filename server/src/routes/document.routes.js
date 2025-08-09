const express = require('express');
const router = express.Router();
const documentController = require('../controllers/document.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');

// Toutes les routes documents nécessitent l'authentification
router.post('/upload', auth, ...documentController.uploadSingle());
router.get('/', auth, documentController.listMyDocuments.bind(documentController));
router.delete('/:id', auth, documentController.deleteDocument.bind(documentController));
router.put('/:id/verify', auth, isAdmin, documentController.verifyDocument.bind(documentController));

module.exports = router;


