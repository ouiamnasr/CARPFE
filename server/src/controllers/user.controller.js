const User = require('../models/User');
const Document = require('../models/Document');
const Reservation = require('../models/reservation.model');
const Car = require('../models/car.model');
const responseHandler = require('../utils/response.utils');

class UserController {
  // Get user profile
  async getProfile(req, res) {
    try {
      // req.user est attaché par le middleware d'authentification
      const user = await User.findById(req.user._id);
      if (!user) {
        return responseHandler.notFound(res, null, 'Utilisateur non trouvé');
      }
      return responseHandler.success(res, user.getPublicProfile());
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      return responseHandler.error(res, error);
    }
  }

  // Get user statistics
  async getStats(req, res) {
    try {
      const userId = req.user._id;

      // Get total reservations count
      const totalReservations = await Reservation.countDocuments({ userId });

      // Get active reservations count
      const activeReservations = await Reservation.countDocuments({
        userId,
        statut: { $in: ['en attente', 'confirmée', 'en cours'] }
      });

      // Get favorite cars count
      const favoritesCars = await Car.countDocuments({
        _id: { $in: req.user.favoris || [] }
      });

      // Get last reservation
      const lastReservation = await Reservation.findOne({ userId })
        .sort({ dateDebut: -1 })
        .populate('carId')
        .limit(1);

      return responseHandler.success(res, {
        totalReservations,
        activeReservations,
        favoritesCars,
        lastReservation
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      return responseHandler.error(res, error);
    }
  }

  // Update user profile
  async updateProfile(req, res) {
    try {
      const updates = Object.keys(req.body);
      const allowedUpdates = ['firstName', 'lastName', 'email', 'phone', 'address'];
      const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

      if (!isValidOperation) {
        return responseHandler.badRequest(res, null, 'Mises à jour non valides');
      }

      const user = await User.findById(req.user._id);
      if (!user) {
        return responseHandler.notFound(res, null, 'Utilisateur non trouvé');
      }

      updates.forEach((update) => user[update] = req.body[update]);
      await user.save();

      return responseHandler.success(res, user.getPublicProfile());
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Get all users (admin only)
  async getAllUsers(req, res) {
    try {
      const users = await User.find({ role: 'client' })
        .populate('documents')
        .populate({
          path: 'reservations',
          populate: {
            path: 'carId',
            select: 'brand model immatriculation'
          }
        })
        .select('-password')
        .sort({ createdAt: -1 });

      return responseHandler.success(res, users);
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      return responseHandler.error(res, error);
    }
  }

  // Get user by ID (admin only)
  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id)
        .populate('documents')
        .populate({
          path: 'reservations',
          populate: {
            path: 'carId',
            select: 'brand model immatriculation'
          }
        })
        .select('-password');

      if (!user) {
        return responseHandler.notFound(res, null, 'Utilisateur non trouvé');
      }

      return responseHandler.success(res, user);
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'utilisateur:', error);
      return responseHandler.error(res, error);
    }
  }

  // Download user document by id (admin)
  async downloadUserDocument(req, res) {
    try {
      const { userId, documentId } = req.params;
      const doc = await Document.findOne({ _id: documentId, userId });
      if (!doc) {
        return responseHandler.notFound(res, null, 'Document non trouvé');
      }
      const path = require('path');
      const absPath = path.join(__dirname, '../../', doc.filePath);
      return res.download(absPath, doc.originalName);
    } catch (error) {
      console.error('Erreur lors du téléchargement du document:', error);
      return responseHandler.error(res, error);
    }
  }

  // Download document with only documentId (admin)
  async downloadDocumentById(req, res) {
    try {
      const { documentId } = req.params;
      const doc = await Document.findById(documentId);
      if (!doc) {
        return responseHandler.notFound(res, null, 'Document non trouvé');
      }
      const path = require('path');
      const absPath = path.join(__dirname, '../../', doc.filePath);
      return res.download(absPath, doc.originalName);
    } catch (error) {
      console.error('Erreur lors du téléchargement du document:', error);
      return responseHandler.error(res, error);
    }
  }
}

module.exports = new UserController(); 