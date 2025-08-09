const jwt = require('jsonwebtoken');
const User = require('../models/User');
// const { isTokenValidForCurrentSession } = require('../utils/serverSession'); // Désactivé pour persistance

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 🔧 VÉRIFICATION DE SESSION DÉSACTIVÉE pour persistance des sessions
    // Les tokens JWT restent valides même après redémarrage du serveur
    /*
    if (!isTokenValidForCurrentSession(decoded.iat * 1000)) {
      console.log('❌ [AUTH] Token émis avant le démarrage du serveur, session invalide');
      console.log('🕐 [AUTH] Token émis:', new Date(decoded.iat * 1000).toISOString());
      return res.status(401).json({
        success: false,
        message: 'Session expirée - Serveur redémarré'
      });
    }
    */
    
    const user = await User.findOne({ _id: decoded.userId });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Add user to request object
    req.user = user;
    req.token = token;
    
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token invalide ou expiré'
    });
  }
};

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Droits administrateur requis.'
      });
    }
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification des droits'
    });
  }
};

// Middleware to check if user is client
const isClient = async (req, res, next) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Droits client requis.'
      });
    }
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification des droits'
    });
  }
};

// Middleware to check if user owns the resource
const isResourceOwner = (model) => async (req, res, next) => {
  try {
    const resourceId = req.params.id;
    const resource = await model.findById(resourceId);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Ressource non trouvée'
      });
    }

    if (resource.userId?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Vous n\'êtes pas propriétaire de cette ressource.'
      });
    }

    req.resource = resource;
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification des droits'
    });
  }
};

module.exports = {
  auth,
  isAdmin,
  isClient,
  isResourceOwner
}; 