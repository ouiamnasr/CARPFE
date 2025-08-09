const Category = require('../models/category.model');
const Car = require('../models/car.model');
const cloudinary = require('../config/cloudinary');
const responseHandler = require('../utils/response.utils');
const { validateCategory } = require('../utils/validation.utils');

class CategoryController {
  // Get all categories
  async getCategories(req, res) {
    try {
      const categories = await Category.find();
      return responseHandler.success(res, categories);
    } catch (error) {
      console.error('Erreur dans getCategories:', error);
      return responseHandler.error(res, error);
    }
  }

  // Get category by ID
  async getCategoryById(req, res) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) {
        return responseHandler.notFound(res, null, 'Catégorie non trouvée');
      }
      return responseHandler.success(res, category);
    } catch (error) {
      console.error('Erreur dans getCategoryById:', error);
      return responseHandler.error(res, error);
    }
  }

  // Get category with its cars
  async getCategoryWithCars(req, res) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) {
        return responseHandler.notFound(res, null, 'Catégorie non trouvée');
      }

      const cars = await Car.find({ categorieId: req.params.id });
      return responseHandler.success(res, {
        category,
        cars
      });
    } catch (error) {
      console.error('Erreur dans getCategoryWithCars:', error);
      return responseHandler.error(res, error);
    }
  }

  // Create new category
  async createCategory(req, res) {
    try {
      // Valider les données d'entrée
      const validation = validateCategory(req.body);
      if (!validation.isValid) {
        return responseHandler.badRequest(res, validation.errors, 'Données invalides');
      }

      const categoryData = { ...req.body };

      // Générer le slug manuellement comme backup
      if (!categoryData.slug && categoryData.name) {
        categoryData.slug = categoryData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');
      }

      // Upload icon to Cloudinary if present (skip for now to avoid errors)
      if (req.file) {
        // TODO: Implement Cloudinary upload when configured
        console.log('Image upload detected but skipped - Cloudinary not configured');
      }

      const category = new Category(categoryData);
      await category.save();

      return responseHandler.created(res, category);
    } catch (error) {
      console.error('Erreur dans createCategory:', error);
      return responseHandler.error(res, error);
    }
  }

  // Update category
  async updateCategory(req, res) {
    try {
      // Valider les données d'entrée
      const validation = validateCategory(req.body);
      if (!validation.isValid) {
        return responseHandler.badRequest(res, validation.errors, 'Données invalides');
      }

      const category = await Category.findById(req.params.id);
      if (!category) {
        return responseHandler.notFound(res, null, 'Catégorie non trouvée');
      }

      const updateData = { ...req.body };

      // Upload new icon to Cloudinary if present
      if (req.file) {
        // Delete old icon if exists
        if (category.icon?.public_id) {
          await cloudinary.uploader.destroy(category.icon.public_id);
        }

        const result = await cloudinary.uploader.upload(
          `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
          {
            folder: 'categories',
            resource_type: 'auto'
          }
        );
        updateData.icon = {
          url: result.secure_url,
          public_id: result.public_id
        };
      }

      const updatedCategory = await Category.findByIdAndUpdate(
        req.params.id,
        { $set: updateData },
        { new: true, runValidators: true }
      );

      return responseHandler.success(res, updatedCategory);
    } catch (error) {
      console.error('Erreur dans updateCategory:', error);
      return responseHandler.error(res, error);
    }
  }

  // Delete category
  async deleteCategory(req, res) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) {
        return responseHandler.notFound(res, null, 'Catégorie non trouvée');
      }

      // Check if category has cars
      const carsCount = await Car.countDocuments({ categorieId: req.params.id });
      if (carsCount > 0) {
        return responseHandler.conflict(res, null, 'Impossible de supprimer une catégorie contenant des voitures');
      }

      // Delete icon from Cloudinary if exists
      if (category.icon?.public_id) {
        await cloudinary.uploader.destroy(category.icon.public_id);
      }

      await Category.findByIdAndDelete(req.params.id);
      return responseHandler.success(res, { message: 'Catégorie supprimée avec succès' });
    } catch (error) {
      console.error('Erreur dans deleteCategory:', error);
      return responseHandler.error(res, error);
    }
  }
}

module.exports = new CategoryController(); 