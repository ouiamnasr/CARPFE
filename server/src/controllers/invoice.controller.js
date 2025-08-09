const Invoice = require('../models/invoice.model');
const responseHandler = require('../utils/response.utils');
const pdfGenerator = require('../utils/pdf.utils');
const path = require('path');
const fs = require('fs').promises;

class InvoiceController {
  // Get all invoices (admin) or user's invoices (client)
  async getInvoices(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        dateDebut,
        dateFin,
        statut
      } = req.query;

      // Build filter object
      const filter = {};
      if (req.user.role === 'client') {
        filter.userId = req.user._id;
      }
      if (statut) filter.statut = statut;
      if (dateDebut || dateFin) {
        filter.dateEmission = {};
        if (dateDebut) filter.dateEmission.$gte = new Date(dateDebut);
        if (dateFin) filter.dateEmission.$lte = new Date(dateFin);
      }

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sort: { dateEmission: -1 },
        populate: ['userId', 'carId', 'reservationId']
      };

      const invoices = await Invoice.find(filter)
        .sort(options.sort)
        .skip((options.page - 1) * options.limit)
        .limit(options.limit)
        .populate('userId', '-password')
        .populate('carId')
        .populate('reservationId');

      const total = await Invoice.countDocuments(filter);

      return responseHandler.paginated(res, {
        data: invoices,
        total,
        page: options.page,
        limit: options.limit
      });

    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Get single invoice
  async getInvoiceById(req, res) {
    try {
      const invoice = await Invoice.findById(req.params.id)
        .populate('userId', '-password')
        .populate('carId')
        .populate('reservationId');

      if (!invoice) {
        return responseHandler.notFound(res, null, 'Facture non trouvée');
      }

      // Check if user has access to this invoice
      if (req.user.role === 'client' && invoice.userId._id.toString() !== req.user._id.toString()) {
        return responseHandler.forbidden(res, null, 'Accès non autorisé à cette facture');
      }

      return responseHandler.success(res, invoice);
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Download invoice PDF
  async downloadInvoice(req, res) {
    try {
      const invoice = await Invoice.findById(req.params.id)
        .populate('userId')
        .populate('carId')
        .populate('reservationId');

      if (!invoice) {
        return responseHandler.notFound(res, null, 'Facture non trouvée');
      }

      // Check if user has access to this invoice
      if (req.user.role === 'client' && invoice.userId._id.toString() !== req.user._id.toString()) {
        return responseHandler.forbidden(res, null, 'Accès non autorisé à cette facture');
      }

      // Check if PDF exists
      if (!invoice.pdfUrl) {
        // Generate PDF if it doesn't exist
        const pdfPath = path.join(__dirname, `../../uploads/invoices/${invoice.numeroFacture}.pdf`);
        await pdfGenerator.generateInvoice(invoice, invoice.userId, pdfPath);
        invoice.pdfUrl = `/uploads/invoices/${invoice.numeroFacture}.pdf`;
        await invoice.save();
      }

      // Send file
      const filePath = path.join(__dirname, `../../${invoice.pdfUrl}`);
      res.download(filePath, `facture-${invoice.numeroFacture}.pdf`);

    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Regenerate invoice PDF (admin only)
  async regenerateInvoicePDF(req, res) {
    try {
      const invoice = await Invoice.findById(req.params.id)
        .populate('userId')
        .populate('carId')
        .populate('reservationId');

      if (!invoice) {
        return responseHandler.notFound(res, null, 'Facture non trouvée');
      }

      // Delete existing PDF if it exists
      if (invoice.pdfUrl) {
        const oldPath = path.join(__dirname, `../../${invoice.pdfUrl}`);
        try {
          await fs.unlink(oldPath);
        } catch (error) {
          console.error('Error deleting old PDF:', error);
        }
      }

      // Generate new PDF
      const pdfPath = path.join(__dirname, `../../uploads/invoices/${invoice.numeroFacture}.pdf`);
      await pdfGenerator.generateInvoice(invoice, invoice.userId, pdfPath);
      invoice.pdfUrl = `/uploads/invoices/${invoice.numeroFacture}.pdf`;
      await invoice.save();

      return responseHandler.success(res, invoice, 'PDF régénéré avec succès');
    } catch (error) {
      return responseHandler.error(res, error);
    }
  }

  // Get invoice statistics (admin only)
  async getInvoiceStats(req, res) {
    try {
      const { dateDebut, dateFin } = req.query;

      const matchStage = {};
      if (dateDebut || dateFin) {
        matchStage.dateEmission = {};
        if (dateDebut) matchStage.dateEmission.$gte = new Date(dateDebut);
        if (dateFin) matchStage.dateEmission.$lte = new Date(dateFin);
      }

      const stats = await Invoice.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalInvoices: { $sum: 1 },
            totalAmount: { $sum: '$montantTTC' },
            averageAmount: { $avg: '$montantTTC' },
            minAmount: { $min: '$montantTTC' },
            maxAmount: { $max: '$montantTTC' }
          }
        }
      ]);

      // Get monthly revenue
      const monthlyRevenue = await Invoice.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: {
              year: { $year: '$dateEmission' },
              month: { $month: '$dateEmission' }
            },
            total: { $sum: '$montantTTC' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);

      return responseHandler.success(res, {
        stats: stats[0] || {
          totalInvoices: 0,
          totalAmount: 0,
          averageAmount: 0,
          minAmount: 0,
          maxAmount: 0
        },
        monthlyRevenue
      });

    } catch (error) {
      return responseHandler.error(res, error);
    }
  }
}

module.exports = new InvoiceController(); 