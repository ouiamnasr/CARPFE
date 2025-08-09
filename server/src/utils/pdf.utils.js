const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class PDFGenerator {
  constructor() {
    this.doc = new PDFDocument({
      size: 'A4',
      margin: 50
    });
  }

  generateHeader(doc, companyInfo) {
    doc
      .image(path.join(__dirname, '../../assets/logo.png'), 50, 45, { width: 50 })
      .fillColor('#444444')
      .fontSize(20)
      .text('NASCAR Car Rental', 110, 57)
      .fontSize(10)
      .text(companyInfo.name, 200, 50, { align: 'right' })
      .text(companyInfo.address, 200, 65, { align: 'right' })
      .text(companyInfo.city, 200, 80, { align: 'right' })
      .moveDown();
  }

  generateCustomerInformation(doc, invoice, customer) {
    doc
      .fillColor('#444444')
      .fontSize(20)
      .text('Facture', 50, 160);

    this.generateHr(doc, 185);

    const customerInformationTop = 200;

    doc
      .fontSize(10)
      .text('Numéro de facture:', 50, customerInformationTop)
      .font('Helvetica-Bold')
      .text(invoice.numeroFacture, 150, customerInformationTop)
      .font('Helvetica')
      .text('Date de facturation:', 50, customerInformationTop + 15)
      .text(this.formatDate(invoice.dateEmission), 150, customerInformationTop + 15)
      .text('Montant dû:', 50, customerInformationTop + 30)
      .text(
        this.formatCurrency(invoice.montantTTC),
        150,
        customerInformationTop + 30
      )

      .font('Helvetica-Bold')
      .text(customer.firstName + ' ' + customer.lastName, 300, customerInformationTop)
      .font('Helvetica')
      .text(customer.address.street, 300, customerInformationTop + 15)
      .text(
        customer.address.city +
          ', ' +
          customer.address.state +
          ', ' +
          customer.address.zipCode,
        300,
        customerInformationTop + 30
      )
      .moveDown();

    this.generateHr(doc, 252);
  }

  generateInvoiceTable(doc, invoice) {
    let i;
    const invoiceTableTop = 330;

    doc.font('Helvetica-Bold');
    this.generateTableRow(
      doc,
      invoiceTableTop,
      'Description',
      'Période',
      'Prix/Jour',
      'Jours',
      'Total'
    );
    this.generateHr(doc, invoiceTableTop + 20);
    doc.font('Helvetica');

    const position = invoiceTableTop + 30;
    this.generateTableRow(
      doc,
      position,
      'Location véhicule',
      `${this.formatDate(invoice.détails.périodeLocation.début)} - ${this.formatDate(invoice.détails.périodeLocation.fin)}`,
      this.formatCurrency(invoice.détails.prixJournalier),
      invoice.détails.nombreJours,
      this.formatCurrency(invoice.détails.prixJournalier * invoice.détails.nombreJours)
    );

    // Add options if any
    let optionsPosition = position + 30;
    invoice.détails.options.forEach(option => {
      this.generateTableRow(
        doc,
        optionsPosition,
        option.nom,
        '-',
        this.formatCurrency(option.prix),
        1,
        this.formatCurrency(option.prix)
      );
      optionsPosition += 30;
    });

    const subtotalPosition = optionsPosition + 20;
    this.generateHr(doc, subtotalPosition);

    // Subtotal
    this.generateTableRow(
      doc,
      subtotalPosition + 10,
      '',
      '',
      'Sous-total',
      '',
      this.formatCurrency(invoice.montantHT)
    );

    // TVA
    this.generateTableRow(
      doc,
      subtotalPosition + 30,
      '',
      '',
      `TVA ${invoice.tauxTVA}%`,
      '',
      this.formatCurrency(invoice.montantTVA)
    );

    // Total
    doc.font('Helvetica-Bold');
    this.generateTableRow(
      doc,
      subtotalPosition + 50,
      '',
      '',
      'Total TTC',
      '',
      this.formatCurrency(invoice.montantTTC)
    );
    doc.font('Helvetica');
  }

  generateFooter(doc) {
    doc
      .fontSize(10)
      .text(
        'Le paiement est dû dans les 15 jours. Merci pour votre confiance.',
        50,
        780,
        { align: 'center', width: 500 }
      );
  }

  generateTableRow(
    doc,
    y,
    description,
    period,
    unitCost,
    quantity,
    total
  ) {
    doc
      .fontSize(10)
      .text(description, 50, y)
      .text(period, 150, y)
      .text(unitCost, 280, y, { width: 90, align: 'right' })
      .text(quantity, 370, y, { width: 90, align: 'right' })
      .text(total, 0, y, { align: 'right' });
  }

  generateHr(doc, y) {
    doc
      .strokeColor('#aaaaaa')
      .lineWidth(1)
      .moveTo(50, y)
      .lineTo(550, y)
      .stroke();
  }

  formatCurrency(amount) {
    return amount.toFixed(2) + ' €';
  }

  formatDate(date) {
    const d = new Date(date);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }

  async generateInvoice(invoice, customer, outputPath) {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    const companyInfo = {
      name: 'NASCAR Car Rental',
      address: '123 Avenue des Champs-Élysées',
      city: '75008 Paris, France'
    };

    this.generateHeader(doc, companyInfo);
    this.generateCustomerInformation(doc, invoice, customer);
    this.generateInvoiceTable(doc, invoice);
    this.generateFooter(doc);

    doc.end();
    
    // Create a write stream
    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    return new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });
  }
}

module.exports = new PDFGenerator(); 