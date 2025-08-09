const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class InvoiceService {
  constructor() {
    this.invoicesDir = path.join(__dirname, '../../uploads/invoices');
    this.ensureInvoicesDirectory();
  }

  // S'assurer que le dossier des factures existe
  ensureInvoicesDirectory() {
    if (!fs.existsSync(this.invoicesDir)) {
      fs.mkdirSync(this.invoicesDir, { recursive: true });
      console.log('📁 [INVOICE] Dossier factures créé:', this.invoicesDir);
    }
  }

  // Générer une facture PDF
  async generateInvoicePDF(invoiceData, reservation) {
    try {
      console.log('📄 [INVOICE] Génération PDF pour facture:', invoiceData.numeroFacture);

      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
      });

      const filename = `facture-${invoiceData.numeroFacture}.pdf`;
      const filepath = path.join(this.invoicesDir, filename);

      // Pipe le PDF vers un fichier
      doc.pipe(fs.createWriteStream(filepath));

      // En-tête de l'entreprise
      this.addCompanyHeader(doc);
      
      // Informations de la facture
      this.addInvoiceInfo(doc, invoiceData);
      
      // Informations du client
      this.addClientInfo(doc, reservation);
      
      // Détails de la réservation
      this.addReservationDetails(doc, reservation, invoiceData);
      
      // Totaux
      this.addTotals(doc, invoiceData);
      
      // Pied de page
      this.addFooter(doc);

      // Finaliser le PDF
      doc.end();

      // Attendre que le fichier soit écrit
      await new Promise((resolve, reject) => {
        doc.on('end', resolve);
        doc.on('error', reject);
      });

      console.log('✅ [INVOICE] PDF généré:', filename);

      return {
        filename,
        filepath,
        url: `/api/invoices/${filename}`,
        size: fs.statSync(filepath).size
      };

    } catch (error) {
      console.error('❌ [INVOICE] Erreur génération PDF:', error);
      throw new Error(`Erreur génération facture PDF: ${error.message}`);
    }
  }

  // En-tête de l'entreprise
  addCompanyHeader(doc) {
    // Logo et nom de l'entreprise
    doc.fontSize(24)
       .fillColor('#1976d2')
       .text('CARPFE', 50, 50, { width: 200 });

    doc.fontSize(10)
       .fillColor('#666666')
       .text('SARL au capital de 10 000€', 50, 80)
       .text('123 Rue de la Location', 50, 95)
       .text('75001 Paris, France', 50, 110)
       .text('Tél: +33 1 23 45 67 89', 50, 125)
       .text('Email: contact@carpfe.com', 50, 140)
       .text('SIRET: 12345678901234', 50, 155);

    // Ligne de séparation
    doc.strokeColor('#1976d2')
       .lineWidth(2)
       .moveTo(50, 180)
       .lineTo(550, 180)
       .stroke();
  }

  // Informations de la facture
  addInvoiceInfo(doc, invoiceData) {
    const startY = 200;

    doc.fontSize(18)
       .fillColor('#000000')
       .text('FACTURE', 400, startY, { width: 150, align: 'right' });

    doc.fontSize(12)
       .fillColor('#000000')
       .text(`N° ${invoiceData.numeroFacture}`, 400, startY + 30, { width: 150, align: 'right' })
       .text(`Date d'émission: ${this.formatDate(invoiceData.dateEmission)}`, 400, startY + 50, { width: 150, align: 'right' });

    if (invoiceData.dateEcheance) {
      doc.text(`Date d'échéance: ${this.formatDate(invoiceData.dateEcheance)}`, 400, startY + 70, { width: 150, align: 'right' });
    }
  }

  // Informations du client
  addClientInfo(doc, reservation) {
    const startY = 280;

    doc.fontSize(14)
       .fillColor('#000000')
       .text('Facturé à:', 50, startY);

    const clientInfo = reservation.clientInfo;
    let y = startY + 25;

    doc.fontSize(11)
       .text(`${clientInfo.prenom || clientInfo.firstName || ''} ${clientInfo.nom || clientInfo.lastName || ''}`, 50, y);
    y += 20;

    if (clientInfo.email) {
      doc.text(`Email: ${clientInfo.email}`, 50, y);
      y += 15;
    }

    if (clientInfo.telephone || clientInfo.phone) {
      doc.text(`Tél: ${clientInfo.telephone || clientInfo.phone}`, 50, y);
      y += 15;
    }

    if (clientInfo.adresse || clientInfo.address) {
      doc.text(`${clientInfo.adresse || clientInfo.address}`, 50, y);
      y += 15;
    }

    if (clientInfo.codePostal && clientInfo.ville) {
      doc.text(`${clientInfo.codePostal} ${clientInfo.ville}`, 50, y);
    } else if (clientInfo.postalCode && clientInfo.city) {
      doc.text(`${clientInfo.postalCode} ${clientInfo.city}`, 50, y);
    }
  }

  // Détails de la réservation
  addReservationDetails(doc, reservation, invoiceData) {
    const startY = 400;

    // Titre du tableau
    doc.fontSize(14)
       .fillColor('#000000')
       .text('Détails de la prestation', 50, startY);

    // En-têtes du tableau
    const tableTop = startY + 30;
    doc.fontSize(10)
       .fillColor('#666666');

    this.generateTableRow(doc, tableTop, 'Description', 'Période', 'Quantité', 'Prix unitaire', 'Total');
    
    // Ligne de séparation
    doc.strokeColor('#cccccc')
       .lineWidth(1)
       .moveTo(50, tableTop + 20)
       .lineTo(550, tableTop + 20)
       .stroke();

    // Ligne de données
    const item = tableTop + 30;
    doc.fontSize(10)
       .fillColor('#000000');

    const carInfo = `${reservation.carId.marque} ${reservation.carId.modele} (${reservation.carId.annee})`;
    const periode = `${this.formatDate(reservation.dateDebut)} au ${this.formatDate(reservation.dateFin)}`;
    const nombreJours = invoiceData.details?.days || Math.ceil((new Date(reservation.dateFin) - new Date(reservation.dateDebut)) / (1000 * 60 * 60 * 24));
    const prixJour = reservation.carId.prixParJour || (invoiceData.montantHT / nombreJours);
    const total = invoiceData.montantHT;

    this.generateTableRow(doc, item, carInfo, periode, `${nombreJours} jours`, `${prixJour.toFixed(2)}€`, `${total.toFixed(2)}€`);

    // Ligne de séparation finale
    doc.strokeColor('#cccccc')
       .lineWidth(1)
       .moveTo(50, item + 30)
       .lineTo(550, item + 30)
       .stroke();
  }

  // Générer une ligne de tableau
  generateTableRow(doc, y, desc, periode, qty, prix, total) {
    doc.text(desc, 50, y, { width: 200, continued: false })
       .text(periode, 250, y, { width: 100, continued: false })
       .text(qty, 350, y, { width: 80, continued: false })
       .text(prix, 430, y, { width: 80, align: 'right', continued: false })
       .text(total, 510, y, { width: 80, align: 'right' });
  }

  // Totaux
  addTotals(doc, invoiceData) {
    const startY = 520;

    // Sous-total HT
    doc.fontSize(11)
       .fillColor('#000000')
       .text('Sous-total HT:', 400, startY, { width: 100, align: 'right' })
       .text(`${invoiceData.montantHT.toFixed(2)}€`, 510, startY, { width: 80, align: 'right' });

    // TVA
    const tvaY = startY + 20;
    doc.text(`TVA (${invoiceData.tauxTVA}%):`, 400, tvaY, { width: 100, align: 'right' })
       .text(`${invoiceData.montantTVA.toFixed(2)}€`, 510, tvaY, { width: 80, align: 'right' });

    // Ligne de séparation
    doc.strokeColor('#000000')
       .lineWidth(1)
       .moveTo(400, tvaY + 15)
       .lineTo(590, tvaY + 15)
       .stroke();

    // Total TTC
    const totalY = tvaY + 25;
    doc.fontSize(12)
       .fillColor('#1976d2')
       .text('TOTAL TTC:', 400, totalY, { width: 100, align: 'right' })
       .text(`${invoiceData.montantTTC.toFixed(2)}€`, 510, totalY, { width: 80, align: 'right' });

    // Statut du paiement
    const statusY = totalY + 30;
    const statusColor = invoiceData.statut === 'payée' ? '#4caf50' : '#ff9800';
    doc.fontSize(10)
       .fillColor(statusColor)
       .text(`Statut: ${invoiceData.statut.toUpperCase()}`, 400, statusY, { width: 190, align: 'right' });
  }

  // Pied de page
  addFooter(doc) {
    const bottomY = 700;

    // Informations légales
    doc.fontSize(8)
       .fillColor('#666666')
       .text('En cas de retard de paiement, seront exigibles, conformément à l\'article L 441-6 du code de commerce, une indemnité calculée sur la base de trois fois le taux de l\'intérêt légal en vigueur ainsi qu\'une indemnité forfaitaire pour frais de recouvrement de 40 euros.', 50, bottomY, { width: 500, align: 'justify' });

    // Numéro de page et date de génération
    doc.fontSize(8)
       .fillColor('#999999')
       .text(`Facture générée le ${this.formatDate(new Date())} - Page 1/1`, 50, bottomY + 40, { width: 500, align: 'center' });
  }

  // Formater une date
  formatDate(date) {
    if (!date) return 'N/A';
    try {
      return new Date(date).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Date invalide';
    }
  }

  // Obtenir le chemin d'une facture
  getInvoicePath(filename) {
    return path.join(this.invoicesDir, filename);
  }

  // Vérifier si une facture existe
  invoiceExists(filename) {
    const filepath = this.getInvoicePath(filename);
    return fs.existsSync(filepath);
  }

  // Supprimer une facture
  deleteInvoice(filename) {
    try {
      const filepath = this.getInvoicePath(filename);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        console.log('🗑️ [INVOICE] Facture supprimée:', filename);
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ [INVOICE] Erreur suppression facture:', error);
      return false;
    }
  }

  // Lister toutes les factures
  listInvoices() {
    try {
      return fs.readdirSync(this.invoicesDir)
        .filter(file => file.endsWith('.pdf'))
        .map(file => ({
          filename: file,
          filepath: path.join(this.invoicesDir, file),
          size: fs.statSync(path.join(this.invoicesDir, file)).size,
          created: fs.statSync(path.join(this.invoicesDir, file)).mtime
        }));
    } catch (error) {
      console.error('❌ [INVOICE] Erreur liste factures:', error);
      return [];
    }
  }
}

module.exports = new InvoiceService(); 