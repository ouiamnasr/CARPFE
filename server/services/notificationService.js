const nodemailer = require('nodemailer');
const twilio = require('twilio');
const fs = require('fs'); // Added for file attachment
const path = require('path');

// Configuration des services
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID || 'AC_demo_account_sid',
  process.env.TWILIO_AUTH_TOKEN || 'demo_auth_token'
);

// Configuration améliorée pour Gmail avec mot de passe d'application
const emailTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true pour 465, false pour les autres ports
  auth: {
    user: process.env.EMAIL_USER || 'demo@nascarrental.com',
    pass: process.env.EMAIL_PASS || 'demo_password'
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Vérifier la connexion email au démarrage (désactivé en mode développement)
if (process.env.NODE_ENV === 'production') {
  emailTransporter.verify(function(error, success) {
    if (error) {
      console.error('❌ Erreur configuration email:', error);
      console.log('📧 Configuration email actuelle:');
      console.log('  - Host:', process.env.EMAIL_HOST || 'smtp.gmail.com');
      console.log('  - Port:', process.env.EMAIL_PORT || 587);
      console.log('  - User:', process.env.EMAIL_USER ? process.env.EMAIL_USER.substring(0, 10) + '...' : 'Non configuré');
      console.log('  - Pass:', process.env.EMAIL_PASS ? 'Configuré' : 'Non configuré');
    } else {
      console.log('✅ Configuration email valide');
    }
  });
} else {
  console.log('🔧 Mode développement: Vérification email désactivée');
}

class NotificationService {
  constructor() {
    this.smsEnabled = process.env.SMS_ENABLED === 'true';
    this.emailEnabled = process.env.EMAIL_ENABLED === 'true';
    this.twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER || '+1234567890';
  }

  async sendReservationConfirmation(reservationData, customerData) {
    try {
      const results = {
        sms: { sent: false, error: null },
        email: { sent: false, error: null }
      };

      // Créer des promesses avec timeout pour éviter les blocages
      const promises = [];

      // Envoi SMS si demandé
      if (customerData.notificationSMS && this.smsEnabled) {
        const smsPromise = this.sendSMSWithTimeout(customerData.telephone, reservationData, 5000)
          .then(() => {
            results.sms.sent = true;
            console.log(`SMS envoyé à ${customerData.telephone}`);
          })
          .catch(error => {
            results.sms.error = error.message;
            console.error('Erreur envoi SMS:', error);
          });
        promises.push(smsPromise);
      }

      // Envoi email réel en production
      if (process.env.NODE_ENV === 'production' && (customerData.notificationEmail || !customerData.notificationSMS)) {
        const emailPromise = this.sendEmailWithTimeout(customerData.email, reservationData, customerData, 10000)
          .then(() => {
            results.email.sent = true;
            console.log(`Email envoyé à ${customerData.email}`);
          })
          .catch(error => {
            results.email.error = error.message;
            console.error('Erreur envoi email:', error);
            // 🔧 Sauvegarde locale en cas d'échec SMTP
            try {
              const saved = this.saveEmailLocally(reservationData, customerData);
              console.log('📩 Email sauvegardé localement:', saved.filePath);
            } catch (e) {
              console.error('❌ Erreur sauvegarde email locale:', e);
            }
          });
        promises.push(emailPromise);
      } else {
        // En développement, sauvegarder l'email localement pour inspection
        try {
          const saved = this.saveEmailLocally(reservationData, customerData);
          results.email.sent = true;
          console.log(`🔧 Mode développement: Email simulé et sauvegardé → ${saved.filePath}`);
        } catch (e) {
          results.email.error = e.message;
          console.error('❌ Erreur sauvegarde email locale (dev):', e);
        }
      }

      // Envoi email au deuxième conducteur si présent (désactivé en mode développement)
      if (process.env.NODE_ENV === 'production' && customerData.conducteurSecondaire && customerData.emailConducteur2) {
        const secondDriverPromise = this.sendSecondDriverEmailWithTimeout(customerData.emailConducteur2, reservationData, customerData, 10000)
          .then(() => {
            console.log(`Email envoyé au 2ème conducteur: ${customerData.emailConducteur2}`);
          })
          .catch(error => {
            console.error('Erreur envoi email 2ème conducteur:', error);
          });
        promises.push(secondDriverPromise);
      } else if (process.env.NODE_ENV === 'development' && customerData.conducteurSecondaire && customerData.emailConducteur2) {
        console.log(`🔧 Mode développement: Email simulé pour 2ème conducteur ${customerData.emailConducteur2}`);
      }

      // Attendre toutes les promesses (en parallèle) avec un timeout global
      await Promise.allSettled(promises);

      return results;
    } catch (error) {
      console.error('Erreur service notification:', error);
      throw error;
    }
  }

  async sendSMSWithTimeout(phoneNumber, reservationData, timeout = 5000) {
    return Promise.race([
      this.sendSMS(phoneNumber, reservationData),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('SMS timeout')), timeout)
      )
    ]);
  }

  async sendEmailWithTimeout(emailAddress, reservationData, customerData, timeout = 10000) {
    return Promise.race([
      this.sendEmail(emailAddress, reservationData, customerData),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Email timeout')), timeout)
      )
    ]);
  }

  async sendSecondDriverEmailWithTimeout(emailAddress, reservationData, customerData, timeout = 10000) {
    return Promise.race([
      this.sendEmailSecondDriver(emailAddress, reservationData, customerData),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Second driver email timeout')), timeout)
      )
    ]);
  }

  async sendSMS(phoneNumber, reservationData) {
    if (!this.smsEnabled) {
      console.log('SMS désactivé en mode démo');
      return;
    }

    const message = `
🚗 NASCAR Rental - Confirmation de réservation

Réservation confirmée !
Véhicule: ${reservationData.car.marque} ${reservationData.car.modele}
Dates: ${reservationData.startDate} - ${reservationData.endDate}
Prix: ${reservationData.totalPrice}€

Réservation ID: ${reservationData.id}

Nous vous contacterons 24h avant la récupération.

Merci de votre confiance !
NASCAR Rental
`.trim();

    try {
      const result = await twilioClient.messages.create({
        body: message,
        from: this.twilioPhoneNumber,
        to: phoneNumber
      });

      console.log(`SMS envoyé avec succès. SID: ${result.sid}`);
      return result;
    } catch (error) {
      console.error('Erreur Twilio:', error);
      throw error;
    }
  }

  async sendEmail(emailAddress, reservationData, customerData) {
    const htmlContent = this.generateEmailTemplate(reservationData, customerData);

    const mailOptions = {
      from: `"CarPFE - Location de Véhicules" <${process.env.EMAIL_USER || 'noreply@carpfe.com'}>`,
      to: emailAddress,
      subject: `✅ Confirmation de réservation - ${reservationData.car.marque} ${reservationData.car.modele}`,
      html: htmlContent,
      attachments: []
    };

    // Ajouter le contrat en pièce jointe si disponible
    if (reservationData.contractPath && fs.existsSync(reservationData.contractPath)) {
      mailOptions.attachments.push({
        filename: `Contrat_${reservationData.id || 'location'}.html`,
        path: reservationData.contractPath,
        contentType: 'text/html'
      });
    }

    try {
      const result = await emailTransporter.sendMail(mailOptions);
      console.log(`Email envoyé avec succès. Message ID: ${result.messageId}`);
      return result;
    } catch (error) {
      console.error('Erreur envoi email:', error);
      throw error;
    }
  }

  // 🔧 Sauvegarde locale d'un email (HTML) pour environnement de dev ou fallback SMTP
  saveEmailLocally(reservationData, customerData) {
    const htmlContent = this.generateEmailTemplate(reservationData, customerData);
    const emailsDir = path.join(__dirname, '../uploads/emails');
    if (!fs.existsSync(emailsDir)) {
      fs.mkdirSync(emailsDir, { recursive: true });
    }
    const safeId = (reservationData.id || Date.now()).toString();
    const fileName = `confirmation-${safeId}-${Date.now()}.html`;
    const filePath = path.join(emailsDir, fileName);
    fs.writeFileSync(filePath, htmlContent, 'utf8');
    return { filePath, fileName };
  }

  async sendEmailSecondDriver(emailAddress, reservationData, customerData) {
    const htmlContent = this.generateSecondDriverEmailTemplate(reservationData, customerData);

    const mailOptions = {
      from: `"NASCAR Rental" <${process.env.EMAIL_USER || 'noreply@nascarrental.com'}>`,
      to: emailAddress,
      subject: `🚗 Vous êtes ajouté comme conducteur - ${reservationData.car.marque} ${reservationData.car.modele}`,
      html: htmlContent
    };

    try {
      const result = await emailTransporter.sendMail(mailOptions);
      console.log(`Email 2ème conducteur envoyé avec succès. Message ID: ${result.messageId}`);
      return result;
    } catch (error) {
      console.error('Erreur envoi email 2ème conducteur:', error);
      throw error;
    }
  }

  async sendWelcomeEmail(emailAddress, userData) {
    const htmlContent = this.generateWelcomeEmailTemplate(userData);

    const mailOptions = {
      from: `"CarPFE - Location de Véhicules" <${process.env.EMAIL_USER || 'noreply@carpfe.com'}>`,
      to: emailAddress,
      subject: `🎉 Bienvenue chez CarPFE - ${userData.firstName} ${userData.lastName}`,
      html: htmlContent,
      attachments: []
    };

    try {
      const result = await emailTransporter.sendMail(mailOptions);
      console.log(`Email de bienvenue envoyé avec succès. Message ID: ${result.messageId}`);
      return result;
    } catch (error) {
      console.error('Erreur envoi email de bienvenue:', error);
      throw error;
    }
  }

  async sendEmailVerification(emailAddress, userData, verificationToken) {
    const htmlContent = this.generateEmailVerificationTemplate(userData, verificationToken);

    const mailOptions = {
      from: `"CarPFE - Location de Véhicules" <${process.env.EMAIL_USER || 'noreply@carpfe.com'}>`,
      to: emailAddress,
      subject: `🔐 Confirmez votre email - CarPFE`,
      html: htmlContent
    };

    try {
      const result = await emailTransporter.sendMail(mailOptions);
      console.log(`Email de vérification envoyé avec succès. Message ID: ${result.messageId}`);
      return result;
    } catch (error) {
      console.error('Erreur envoi email de vérification:', error);
      throw error;
    }
  }

  generateEmailTemplate(reservationData, customerData) {
    const deliveryType = {
      'agence': 'Récupération en agence',
      'domicile': 'Livraison à domicile',
      'aeroport': 'Livraison à l\'aéroport',
      'gare': 'Livraison à la gare'
    };

    const paymentMethod = {
      'carte': 'Carte bancaire',
      'paypal': 'PayPal',
      'apple_pay': 'Apple Pay',
      'google_pay': 'Google Pay',
      'virement': 'Virement bancaire',
      'especes': 'Espèces',
      'cheque': 'Chèque'
    };

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Confirmation de réservation</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
    .reservation-box { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 5px solid #667eea; }
    .info-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0; border-bottom: 1px solid #eee; }
    .info-label { font-weight: bold; color: #666; }
    .info-value { color: #333; }
    .price { font-size: 24px; font-weight: bold; color: #28a745; }
    .footer { text-align: center; margin-top: 30px; color: #666; }
    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
    .contract-notice { background: #e3f2fd; border: 1px solid #1976d2; padding: 15px; border-radius: 5px; margin: 20px 0; }
    .driver-section { background: #fff3e0; border: 1px solid #ff9800; padding: 15px; border-radius: 5px; margin: 15px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚗 CarPFE - Location de Véhicules</h1>
      <h2>Confirmation de réservation</h2>
      <p>Votre réservation a été confirmée avec succès !</p>
    </div>
    
    <div class="content">
      <div class="reservation-box">
        <h3>📋 Détails de la réservation</h3>
        <div class="info-row">
          <span class="info-label">Numéro de réservation:</span>
          <span class="info-value">${reservationData.id}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Véhicule:</span>
          <span class="info-value">${reservationData.car.marque} ${reservationData.car.modele} (${reservationData.car.annee})</span>
        </div>
        <div class="info-row">
          <span class="info-label">Dates de location:</span>
          <span class="info-value">${reservationData.startDate} - ${reservationData.endDate}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Durée:</span>
          <span class="info-value">${reservationData.duration} jour(s)</span>
        </div>
        <div class="info-row">
          <span class="info-label">Prix total:</span>
          <span class="info-value price">${reservationData.totalPrice}€</span>
        </div>
      </div>

      <div class="reservation-box">
        <h3>👤 1er CONDUCTEUR</h3>
        <div class="info-row">
          <span class="info-label">Nom:</span>
          <span class="info-value">${customerData.prenom} ${customerData.nom}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span class="info-value">${customerData.email}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Téléphone:</span>
          <span class="info-value">${customerData.telephone}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Livraison:</span>
          <span class="info-value">${deliveryType[customerData.livraisonType] || customerData.livraisonType}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Mode de paiement:</span>
          <span class="info-value">${paymentMethod[customerData.modePaiement] || customerData.modePaiement}</span>
        </div>
      </div>

      ${customerData.conducteurSecondaire ? `
      <div class="driver-section">
        <h3>👥 2ème CONDUCTEUR</h3>
        <div class="info-row">
          <span class="info-label">Nom:</span>
          <span class="info-value">${customerData.prenomConducteur2} ${customerData.nomConducteur2}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span class="info-value">${customerData.emailConducteur2 || 'Non fourni'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Téléphone:</span>
          <span class="info-value">${customerData.telephoneConducteur2 || 'Non fourni'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Numéro de permis:</span>
          <span class="info-value">${customerData.numeroPermis2 || 'Non fourni'}</span>
        </div>
      </div>
      ` : ''}

      <div class="contract-notice">
        <h3>📄 Contrat de location</h3>
        <p><strong>Votre contrat de location est joint à cet email.</strong></p>
        <p>📋 Le contrat contient toutes les informations détaillées :</p>
        <ul>
          <li>✅ Informations des conducteurs</li>
          <li>✅ Détails du véhicule</li>
          <li>✅ Conditions de location</li>
          <li>✅ Signatures requises</li>
        </ul>
        <p><em>Veuillez imprimer le contrat et l'apporter lors de la récupération du véhicule.</em></p>
      </div>

      <div class="reservation-box">
        <h3>📍 Prochaines étapes</h3>
        <p>✅ Votre réservation est confirmée</p>
        <p>📧 Vous recevrez un rappel 24h avant la récupération</p>
        <p>📞 Notre équipe vous contactera pour finaliser les détails</p>
        <p>🚗 Préparez vos documents (permis + pièce d'identité)</p>
        <p>📄 Imprimez le contrat joint et apportez-le</p>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="tel:+33493000000" class="button">📞 Nous contacter</a>
      </div>
    </div>

    <div class="footer">
      <p>Merci de votre confiance !</p>
      <p><strong>CarPFE - Location de Véhicules</strong><br>
      Premium Car Experience<br>
      📧 contact@carpfe.com | 📞 +33 4 93 00 00 00</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateSecondDriverEmailTemplate(reservationData, customerData) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Conducteur supplémentaire</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
    .reservation-box { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 5px solid #28a745; }
    .info-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0; border-bottom: 1px solid #eee; }
    .info-label { font-weight: bold; color: #666; }
    .info-value { color: #333; }
    .footer { text-align: center; margin-top: 30px; color: #666; }
    .button { display: inline-block; padding: 12px 30px; background: #28a745; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚗 NASCAR Rental</h1>
      <h2>Conducteur supplémentaire</h2>
      <p>Vous avez été ajouté comme conducteur supplémentaire</p>
    </div>
    
    <div class="content">
      <p>Bonjour ${customerData.prenomConducteur2} ${customerData.nomConducteur2},</p>
      
      <p>Vous avez été ajouté comme conducteur supplémentaire pour la réservation suivante :</p>

      <div class="reservation-box">
        <h3>📋 Détails de la réservation</h3>
        <div class="info-row">
          <span class="info-label">Numéro de réservation:</span>
          <span class="info-value">${reservationData.id}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Véhicule:</span>
          <span class="info-value">${reservationData.car.marque} ${reservationData.car.modele} (${reservationData.car.annee})</span>
        </div>
        <div class="info-row">
          <span class="info-label">Dates de location:</span>
          <span class="info-value">${reservationData.startDate} - ${reservationData.endDate}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Conducteur principal:</span>
          <span class="info-value">${customerData.prenom} ${customerData.nom}</span>
        </div>
      </div>

      <div class="reservation-box">
        <h3>📋 Important</h3>
        <p>⚠️ Vous devez être présent lors de la récupération du véhicule avec vos documents :</p>
        <ul>
          <li>✅ Permis de conduire valide</li>
          <li>✅ Pièce d'identité</li>
          <li>✅ Être âgé de plus de 21 ans</li>
        </ul>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="tel:+33123456789" class="button">📞 Nous contacter</a>
      </div>
    </div>

    <div class="footer">
      <p>Bonne route avec NASCAR Rental !</p>
      <p><strong>NASCAR Rental</strong><br>
      Premium Car Experience<br>
      📧 contact@nascaгental.com | 📞 +33 1 23 45 67 89</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateWelcomeEmailTemplate(userData) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Bienvenue chez CarPFE</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
    .welcome-box { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 5px solid #667eea; }
    .info-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 10px 0; border-bottom: 1px solid #eee; }
    .info-label { font-weight: bold; color: #666; }
    .info-value { color: #333; }
    .footer { text-align: center; margin-top: 30px; color: #666; }
    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
    .contract-notice { background: #e3f2fd; border: 1px solid #1976d2; padding: 15px; border-radius: 5px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚗 CarPFE - Location de Véhicules</h1>
      <h2>Bienvenue ${userData.firstName} !</h2>
      <p>Votre compte a été créé avec succès !</p>
    </div>
    
    <div class="content">
      <div class="welcome-box">
        <h3>🎉 Félicitations !</h3>
        <p>Bienvenue dans la famille CarPFE ! Votre compte a été créé avec succès.</p>
        <p>Vous pouvez maintenant :</p>
        <ul>
          <li>✅ Consulter notre catalogue de véhicules</li>
          <li>✅ Effectuer des réservations en ligne</li>
          <li>✅ Communiquer avec notre équipe via le chat</li>
          <li>✅ Suivre vos réservations</li>
        </ul>
      </div>

      <div class="welcome-box">
        <h3>👤 Vos informations</h3>
        <div class="info-row">
          <span class="info-label">Nom:</span>
          <span class="info-value">${userData.firstName} ${userData.lastName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span class="info-value">${userData.email}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Téléphone:</span>
          <span class="info-value">${userData.phoneNumber || 'Non fourni'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Adresse:</span>
          <span class="info-value">${userData.address || 'Non fournie'}</span>
        </div>
      </div>

      <div class="contract-notice">
        <h3>📄 Contrat d'information</h3>
        <p><strong>Un contrat d'information est joint à cet email.</strong></p>
        <p>📋 Ce document contient :</p>
        <ul>
          <li>✅ Nos conditions générales</li>
          <li>✅ Informations sur nos services</li>
          <li>✅ Procédures de réservation</li>
          <li>✅ Contact et support</li>
        </ul>
        <p><em>Conservez ce document pour référence future.</em></p>
      </div>

      <div class="welcome-box">
        <h3>📍 Prochaines étapes</h3>
        <p>🚀 Connectez-vous à votre compte</p>
        <p>🚗 Parcourez notre catalogue de véhicules</p>
        <p>📅 Effectuez votre première réservation</p>
        <p>💬 Utilisez le chat pour toute question</p>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="http://localhost:5173" class="button">🚀 Accéder à mon compte</a>
      </div>
    </div>

    <div class="footer">
      <p>Merci de votre confiance !</p>
      <p><strong>CarPFE - Location de Véhicules</strong><br>
      Premium Car Experience<br>
      📧 contact@carpfe.com | 📞 +33 4 93 00 00 00</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateEmailVerificationTemplate(userData, verificationToken) {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}`;
    
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Confirmez votre email</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
    .verification-box { background: white; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 5px solid #667eea; }
    .button { display: inline-block; padding: 15px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
    .footer { text-align: center; margin-top: 30px; color: #666; }
    .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚗 CarPFE - Location de Véhicules</h1>
      <h2>Confirmez votre adresse email</h2>
      <p>Bonjour ${userData.firstName} !</p>
    </div>
    
    <div class="content">
      <div class="verification-box">
        <h3>🔐 Vérification de votre compte</h3>
        <p>Merci de vous être inscrit sur CarPFE ! Pour activer votre compte et commencer à utiliser nos services, veuillez confirmer votre adresse email.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" class="button">✅ Confirmer mon email</a>
        </div>
        
        <p><strong>Ou copiez ce lien dans votre navigateur :</strong></p>
        <p style="word-break: break-all; background: #f8f9fa; padding: 10px; border-radius: 5px; font-family: monospace; font-size: 12px;">
          ${verificationUrl}
        </p>
      </div>

      <div class="warning">
        <h4>⚠️ Important</h4>
        <ul>
          <li>Ce lien expire dans 24 heures</li>
          <li>Si vous n'avez pas créé de compte, ignorez cet email</li>
          <li>Pour des raisons de sécurité, ne partagez pas ce lien</li>
        </ul>
      </div>

      <div class="verification-box">
        <h3>🎉 Après confirmation, vous pourrez :</h3>
        <ul>
          <li>✅ Accéder à votre espace personnel</li>
          <li>✅ Consulter notre catalogue de véhicules</li>
          <li>✅ Effectuer des réservations</li>
          <li>✅ Communiquer avec notre équipe</li>
          <li>✅ Recevoir des notifications importantes</li>
        </ul>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" class="button" style="background: #28a745;">🚀 Aller sur CarPFE</a>
      </div>
    </div>

    <div class="footer">
      <p>Merci de votre confiance !</p>
      <p><strong>CarPFE - Location de Véhicules</strong><br>
      Premium Car Experience<br>
      📧 contact@carpfe.com | 📞 +33 4 93 00 00 00</p>
    </div>
  </div>
</body>
</html>
    `;
  }
}

module.exports = new NotificationService(); 