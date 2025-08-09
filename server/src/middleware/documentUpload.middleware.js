const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuration du stockage local
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../../uploads/documents');
    
    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Générer un nom unique pour le fichier
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, `doc-${uniqueSuffix}${extension}`);
  }
});

// Filtrer les types de fichiers acceptés
const fileFilter = (req, file, cb) => {
  // Accepter seulement les images
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Seuls les fichiers image sont acceptés'), false);
  }
};

// Configuration de multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
    files: 10 // Maximum 10 fichiers
  }
});

// Middleware pour upload multiple avec noms spécifiques
const uploadDocuments = upload.fields([
  { name: 'identityFront', maxCount: 1 },
  { name: 'identityBack', maxCount: 1 },
  { name: 'licenseFront', maxCount: 1 },
  { name: 'licenseBack', maxCount: 1 },
  // Documents du deuxième conducteur
  { name: 'identityFront2', maxCount: 1 },
  { name: 'identityBack2', maxCount: 1 },
  { name: 'licenseFront2', maxCount: 1 },
  { name: 'licenseBack2', maxCount: 1 }
]);

// Middleware avec gestion d'erreurs
const documentUploadMiddleware = (req, res, next) => {
  uploadDocuments(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Fichier trop volumineux. Taille maximum: 5MB'
        });
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({
          success: false,
          message: 'Trop de fichiers uploadés'
        });
      }
      return res.status(400).json({
        success: false,
        message: 'Erreur lors de l\'upload: ' + err.message
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    
    next();
  });
};

module.exports = {
  documentUploadMiddleware,
  uploadDocuments
}; 