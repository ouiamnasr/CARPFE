const express = require('express');
const router = express.Router();
const carController = require('../controllers/car.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

// Public routes
router.get('/', carController.getCars);
router.get('/:id/availability', carController.checkCarAvailability);
router.get('/:id', carController.getCarById);

// Protected routes (admin only)
router.post('/', auth, isAdmin, upload.array('images', 5), carController.createCar);
router.put('/:id', auth, isAdmin, upload.array('images', 5), carController.updateCar);
router.put('/:id/status', auth, isAdmin, carController.updateCarStatus);
router.delete('/:id', auth, isAdmin, carController.deleteCar);

module.exports = router; 