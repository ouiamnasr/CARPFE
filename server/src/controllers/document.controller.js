const fs = require('fs');
const path = require('path');
const multer = require('multer');
const Document = require('../models/Document');
const User = require('../models/User');
const responseHandler = require('../utils/response.utils');

// Storage config (same destination as middleware/documentUpload.middleware.js)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../../uploads/documents');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname);
    cb(null, `doc-${uniqueSuffix}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Map front-end types to Document.type
const mapType = (type) => {
  switch (type) {
    case 'license':
      return 'permis';
    case 'identity':
      return 'carte_identite';
    case 'passport':
      return 'passeport';
    case 'proofOfAddress':
    default:
      return 'autre';
  }
};

class DocumentController {
  uploadSingle() {
    return [
      upload.single('document'),
      async (req, res) => {
        try {
          const userId = req.user._id;
          if (!req.file) {
            return responseHandler.badRequest(res, null, 'Aucun fichier reçu');
          }
          const type = mapType(req.body.type);
          const filePath = `/uploads/documents/${req.file.filename}`;

          const doc = await Document.create({
            userId,
            type,
            originalName: req.file.originalname,
            fileName: req.file.filename,
            filePath,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
          });

          // Attacher au profil utilisateur (optionnel)
          try {
            await User.updateOne({ _id: userId }, { $addToSet: { documents: doc._id } });
          } catch (e) {
            // ne pas bloquer l'upload si l'association échoue
          }

          return responseHandler.success(res, doc, 'Document uploadé');
        } catch (error) {
          return responseHandler.error(res, error);
        }
      }
    ];
  }

  async listMyDocuments(req, res) {
    try {
      const docs = await Document.find({ userId: req.user._id }).sort({ createdAt: -1 });
      return responseHandler.success(res, docs);
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  async deleteDocument(req, res) {
    try {
      const { id } = req.params;
      const doc = await Document.findOne({ _id: id, userId: req.user._id });
      if (!doc) {
        return responseHandler.notFound(res, null, 'Document non trouvé');
      }
      const absPath = path.join(__dirname, '../../', doc.filePath);
      try {
        if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
      } catch {}
      await Document.deleteOne({ _id: id });
      await User.updateOne({ _id: req.user._id }, { $pull: { documents: id } });
      return responseHandler.success(res, { deleted: true });
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  async verifyDocument(req, res) {
    try {
      if (req.user.role !== 'admin') {
        return responseHandler.forbidden(res, null, 'Accès refusé');
      }
      const { id } = req.params;
      const { isVerified = true } = req.body || {};
      const doc = await Document.findByIdAndUpdate(
        id,
        { isVerified: !!isVerified },
        { new: true }
      );
      if (!doc) return responseHandler.notFound(res, null, 'Document non trouvé');
      return responseHandler.success(res, doc, 'Document vérifié');
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }
}

module.exports = new DocumentController();


