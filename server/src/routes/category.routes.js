const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

// Public routes
router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategoryById);

// Protected routes (admin only)
router.post('/',
  auth,
  isAdmin,
  upload.single('icon'),
  categoryController.createCategory
);

router.put('/:id',
  auth,
  isAdmin,
  upload.single('icon'),
  categoryController.updateCategory
);

router.delete('/:id',
  auth,
  isAdmin,
  categoryController.deleteCategory
);

module.exports = router; 