const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const bcrypt = require('bcryptjs');
const validator = require('../utils/validation.utils');
const responseHandler = require('../utils/response.utils');
const notificationService = require('../../services/notificationService');
const { sendContractByEmail } = require('../utils/contractGenerator');
// const { getServerStartTime } = require('../utils/serverSession'); // Désactivé pour persistance

class AuthController {
  // Register new user
  async register(req, res) {
    try {
      const validation = validator.validateUser(req.body);
      if (!validation.isValid) {
        return responseHandler.validationError(res, null, validation.errors.join(', '));
      }

      // Check if user already exists
      const existingUser = await User.findOne({ email: req.body.email });
      if (existingUser) {
        return responseHandler.conflict(res, null, 'Un utilisateur avec cet email existe déjà');
      }

      // Create new user with required fields
      const userData = {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        email: req.body.email,
        password: req.body.password,
        phoneNumber: req.body.phoneNumber,
        role: req.body.role || 'client'
      };

      // Add optional fields if they exist
      if (req.body.address) {
        userData.address = req.body.address;
      }
      if (req.body.driverLicense) {
        userData.driverLicense = req.body.driverLicense;
      }

      // Create user
      const user = await User.create(userData);

      // Générer un token de vérification d'email
      const verificationToken = user.generateEmailVerificationToken();
      await user.save();

      // Envoyer l'email de vérification
      try {
        await notificationService.sendEmailVerification(user.email, {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        }, verificationToken);
        console.log(`Email de vérification envoyé à: ${user.email}`);
      } catch (emailError) {
        console.error('Erreur lors de l\'envoi de l\'email de vérification:', emailError);
        // Ne pas bloquer l'inscription si l'email échoue
      }

      // Si c'est un client, créer une conversation avec l'admin
      if (user.role === 'client') {
        try {
          // Trouver l'admin
          const admin = await User.findOne({ role: 'admin' });
          if (admin) {
            // Créer un message de bienvenue
            const welcomeMessage = new Message({
              sender: admin._id,
              receiver: user._id,
              content: `Bienvenue ${user.firstName} ! Comment puis-je vous aider aujourd'hui ?`,
              conversationId: Message.getConversationId(admin._id, user._id)
            });
            await welcomeMessage.save();
            console.log(`Conversation créée pour le nouveau client: ${user.email}`);
          }
        } catch (error) {
          console.error('Erreur lors de la création de la conversation:', error);
          // Ne pas bloquer l'inscription si la conversation échoue
        }

        // Envoyer un email de bienvenue avec contrat d'information
        try {
          await this.sendWelcomeEmailWithContract(user);
          console.log(`Email de bienvenue envoyé à: ${user.email}`);
        } catch (emailError) {
          console.error('Erreur lors de l\'envoi de l\'email de bienvenue:', emailError);
          // Ne pas bloquer l'inscription si l'email échoue
        }
      }

      // Generate tokens
      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      return responseHandler.created(res, {
        user: user.getPublicProfile(),
        accessToken,
        refreshToken,
        message: 'Inscription réussie. Veuillez vérifier votre email pour confirmer votre compte.'
      }, 'Inscription réussie. Vérifiez votre email pour confirmer votre compte.');

    } catch (error) {
      console.error('Registration error:', error);
      if (error.name === 'ValidationError') {
        return responseHandler.validationError(res, null, Object.values(error.errors).map(err => err.message).join(', '));
      }
      return responseHandler.error(res, 'Une erreur est survenue lors de l\'inscription');
    }
  }

  // Login user
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        return responseHandler.badRequest(res, null, 'Email et mot de passe requis');
      }

      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        return responseHandler.unauthorized(res, null, 'Email ou mot de passe incorrect');
      }

      // Check password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return responseHandler.unauthorized(res, null, 'Email ou mot de passe incorrect');
      }

      // Generate tokens
      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      return responseHandler.success(res, {
        user: user.getPublicProfile(),
        accessToken,
        refreshToken
      }, 'Connexion réussie');

    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Refresh token
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return responseHandler.badRequest(res, null, 'Refresh token requis');
      }

      // Verify refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
      
      // 🔧 VÉRIFICATION DE SESSION DÉSACTIVÉE pour persistance des sessions
      /*
      const { isTokenValidForCurrentSession } = require('../utils/serverSession');
      if (!isTokenValidForCurrentSession(decoded.iat * 1000)) {
        console.log('❌ [AUTH REFRESH] Token de refresh émis avant le démarrage du serveur');
        return responseHandler.unauthorized(res, null, 'Session expirée - Serveur redémarré');
      }
      */
      
      const user = await User.findById(decoded.userId);

      if (!user) {
        return responseHandler.unauthorized(res, null, 'Utilisateur non trouvé');
      }

      // Generate new tokens
      const newAccessToken = this.generateAccessToken(user);
      const newRefreshToken = this.generateRefreshToken(user);

      return responseHandler.success(res, {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      }, 'Token rafraîchi avec succès');

    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return responseHandler.unauthorized(res, null, 'Token invalide');
      }
      return responseHandler.error(res, error);
    }
  }

  // Get current user profile
  async me(req, res) {
    try {
      const user = await User.findById(req.user._id).select('-password');
      if (!user) {
        return responseHandler.notFound(res, null, 'Utilisateur non trouvé');
      }

      return responseHandler.success(res, user.getPublicProfile());
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Vérifier l'email
  async verifyEmail(req, res) {
    try {
      const { token } = req.params;

      if (!token) {
        return responseHandler.badRequest(res, null, 'Token de vérification requis');
      }

      // Trouver l'utilisateur avec ce token
      const user = await User.findOne({
        emailVerificationToken: token,
        emailVerificationExpires: { $gt: new Date() }
      });

      if (!user) {
        return responseHandler.badRequest(res, null, 'Token de vérification invalide ou expiré');
      }

      // Vérifier le token
      const isValid = user.verifyEmailToken(token);
      if (!isValid) {
        return responseHandler.badRequest(res, null, 'Token de vérification invalide ou expiré');
      }

      await user.save();

      return responseHandler.success(res, {
        user: user.getPublicProfile()
      }, 'Email vérifié avec succès ! Votre compte est maintenant actif.');

    } catch (error) {
      console.error('Erreur lors de la vérification de l\'email:', error);
      return responseHandler.error(res, 'Une erreur est survenue lors de la vérification de l\'email');
    }
  }

  // Renvoyer l'email de vérification
  async resendVerificationEmail(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return responseHandler.badRequest(res, null, 'Email requis');
      }

      // Trouver l'utilisateur
      const user = await User.findOne({ email });
      if (!user) {
        return responseHandler.notFound(res, null, 'Utilisateur non trouvé');
      }

      if (user.isEmailVerified) {
        return responseHandler.badRequest(res, null, 'Email déjà vérifié');
      }

      // Générer un nouveau token
      const verificationToken = user.generateEmailVerificationToken();
      await user.save();

      // Envoyer l'email de vérification
      await notificationService.sendEmailVerification(user.email, {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }, verificationToken);

      return responseHandler.success(res, null, 'Email de vérification renvoyé avec succès');

    } catch (error) {
      console.error('Erreur lors du renvoi de l\'email de vérification:', error);
      return responseHandler.error(res, 'Une erreur est survenue lors du renvoi de l\'email de vérification');
    }
  }

  // Helper methods
  generateAccessToken(user) {
    // 🔧 GÉNÉRATION SIMPLIFIÉE: Plus de vérification de session serveur
    return jwt.sign(
      { 
        userId: user._id, 
        role: user.role
      },
      process.env.JWT_SECRET,
      { 
        expiresIn: '24h'
      }
    );
  }

  generateRefreshToken(user) {
    // 🔧 GÉNÉRATION SIMPLIFIÉE: Plus de vérification de session serveur
    return jwt.sign(
      { 
        userId: user._id
      },
      process.env.JWT_SECRET,
      { 
        expiresIn: '7d'
      }
    );
  }

  // Méthode pour envoyer un email de bienvenue avec contrat d'information
  async sendWelcomeEmailWithContract(user) {
    try {
      // Envoyer l'email de bienvenue
      await notificationService.sendWelcomeEmail(user.email, {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        address: user.address
      });

      // Créer des données de test pour le contrat d'information
      const welcomeContractData = {
        contractNumber: `WELCOME-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        date: new Date(),
        rental: {
          startDate: new Date(),
          endDate: new Date(),
          dailyRate: 0,
          totalPrice: 0
        },
        vehicle: {
          brand: 'Information',
          model: 'Bienvenue',
          year: new Date().getFullYear(),
          color: 'N/A',
          category: 'Information',
          transmission: 'N/A',
          fuelType: 'N/A',
          licensePlate: 'N/A',
          mileage: 0
        },
        client: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phoneNumber || 'Non fourni',
          address: user.address || 'Non fournie',
          city: 'Non fournie',
          postalCode: 'Non fourni',
          country: 'France',
          conducteurSecondaire: false
        }
      };

      // Créer une réservation fictive pour le contrat
      const welcomeReservation = {
        _id: `welcome-${user._id}`,
        userId: user._id,
        carId: 'welcome-car',
        dateDebut: new Date(),
        dateFin: new Date(),
        montantTotal: 0,
        statut: 'information',
        clientInfo: {
          prenom: user.firstName,
          nom: user.lastName,
          email: user.email,
          telephone: user.phoneNumber || 'Non fourni'
        }
      };

      // Créer une voiture fictive pour le contrat
      const welcomeCar = {
        _id: 'welcome-car',
        marque: 'CarPFE',
        modele: 'Information',
        annee: new Date().getFullYear(),
        couleur: 'N/A',
        categorie: 'Information',
        transmission: 'N/A',
        carburant: 'N/A',
        immatriculation: 'N/A',
        kilometrage: 0,
        prixParJour: 0
      };

      // Envoyer l'email avec contrat d'information
      const result = await sendContractByEmail(welcomeReservation, welcomeCar, user, welcomeContractData);
      
      console.log('📧 Email de bienvenue avec contrat envoyé:', result.contractNumber);
      return result;
    } catch (error) {
      console.error('❌ Erreur envoi email de bienvenue:', error);
      throw error;
    }
  }
}

module.exports = new AuthController(); 