const validator = {
  // User validation
  validateUser(data) {
    const errors = [];

    if (!data.email) {
      errors.push('Email est requis');
    } else if (!this.isValidEmail(data.email)) {
      errors.push('Email invalide');
    }

    if (!data.password) {
      errors.push('Mot de passe est requis');
    } else if (data.password.length < 6) {
      errors.push('Le mot de passe doit contenir au moins 6 caractères');
    }

    if (!data.firstName) {
      errors.push('Prénom est requis');
    }

    if (!data.lastName) {
      errors.push('Nom est requis');
    }

    if (!data.phoneNumber) {
      errors.push('Numéro de téléphone est requis');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Car validation
  validateCar(data) {
    const errors = [];

    if (!data.marque) {
      errors.push('Marque est requise');
    }

    if (!data.modele) {
      errors.push('Modèle est requis');
    }

    if (!data.immatriculation) {
      errors.push('Immatriculation est requise');
    }

    if (!data.annee) {
      errors.push('Année est requise');
    } else if (data.annee < 1900 || data.annee > new Date().getFullYear()) {
      errors.push('Année invalide');
    }

    if (!data.couleur) {
      errors.push('Couleur est requise');
    }

    if (!data.kilometrage && data.kilometrage !== 0) {
      errors.push('Kilométrage est requis');
    } else if (data.kilometrage < 0) {
      errors.push('Kilométrage ne peut pas être négatif');
    }

    if (!data.prixParJour && data.prixParJour !== 0) {
      errors.push('Prix par jour est requis');
    } else if (data.prixParJour < 0) {
      errors.push('Prix par jour ne peut pas être négatif');
    }

    if (!data.transmission) {
      errors.push('Transmission est requise');
    } else if (!['automatique', 'manuelle', 'hybride'].includes(data.transmission)) {
      errors.push('Transmission doit être automatique, manuelle ou hybride');
    }

    if (!data.carburant) {
      errors.push('Type de carburant est requis');
    } else if (!['essence', 'diesel', 'électrique', 'hybride'].includes(data.carburant)) {
      errors.push('Type de carburant invalide');
    }

    if (!data.categorieId) {
      errors.push('Catégorie est requise');
    } else if (!this.isValidObjectId(data.categorieId)) {
      errors.push('Catégorie invalide');
    }

    if (!data.description) {
      errors.push('Description est requise');
    } else if (data.description.length < 10) {
      errors.push('Description doit contenir au moins 10 caractères');
    }

    if (!data.localisation) {
      errors.push('Localisation est requise');
    }

    if (!data.images || !Array.isArray(data.images) || data.images.length === 0) {
      errors.push('Au moins une image est requise');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Reservation validation
  validateReservation(data) {
    const errors = [];

    if (!data.userId) {
      errors.push('Utilisateur est requis');
    }

    if (!data.carId) {
      errors.push('Voiture est requise');
    }

    if (!data.dateDebut) {
      errors.push('Date de début est requise');
    } else if (!this.isValidDate(data.dateDebut)) {
      errors.push('Date de début invalide');
    }

    if (!data.dateFin) {
      errors.push('Date de fin est requise');
    } else if (!this.isValidDate(data.dateFin)) {
      errors.push('Date de fin invalide');
    }

    if (data.dateDebut && data.dateFin) {
      const start = new Date(data.dateDebut);
      const end = new Date(data.dateFin);
      
      if (start >= end) {
        errors.push('La date de fin doit être postérieure à la date de début');
      }
      
      // Permettre les réservations à partir d'aujourd'hui (pas dans le passé)
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Réinitialiser l'heure à minuit
      
      // Normaliser la date de début pour la comparaison (ignorer l'heure)
      const startNormalized = new Date(start);
      startNormalized.setHours(0, 0, 0, 0);
      
      if (startNormalized < today) {
        errors.push('La date de début ne peut pas être dans le passé');
      }

      // Vérifier que la réservation ne dépasse pas 90 jours
      const maxDays = 90;
      const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      if (diffDays > maxDays) {
        errors.push(`La durée de réservation ne peut pas dépasser ${maxDays} jours`);
      }
    }

    if (!data.montantTotal || data.montantTotal <= 0) {
      errors.push('Montant total doit être supérieur à 0');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Complete reservation validation with client info
  validateCompleteReservation(data) {
    const errors = [];

    // Validation de base de la réservation
    const basicValidation = this.validateReservation(data);
    if (!basicValidation.isValid) {
      errors.push(...basicValidation.errors);
    }

    // Validation des informations client
    if (!data.clientInfo) {
      errors.push('Informations client requises');
      return { isValid: false, errors };
    }

    const clientValidation = this.validateClientInfo(data.clientInfo);
    if (!clientValidation.isValid) {
      errors.push(...clientValidation.errors);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Client info validation
  validateClientInfo(clientInfo) {
    const errors = [];
    const isLicenseOptional = process.env.LICENSE_OPTIONAL === 'true';

    // Informations personnelles obligatoires
    if (!clientInfo.prenom || clientInfo.prenom.trim().length < 2) {
      errors.push('Prénom requis (minimum 2 caractères)');
    }

    if (!clientInfo.nom || clientInfo.nom.trim().length < 2) {
      errors.push('Nom requis (minimum 2 caractères)');
    }

    if (!clientInfo.email || !this.isValidEmail(clientInfo.email)) {
      errors.push('Email valide requis');
    }

    if (!clientInfo.telephone || !this.isValidPhoneNumber(clientInfo.telephone)) {
      errors.push('Numéro de téléphone valide requis');
    }

    if (!clientInfo.dateNaissance) {
      errors.push('Date de naissance requise');
    } else {
      const birthDate = new Date(clientInfo.dateNaissance);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      
      if (age < 18) {
        errors.push('Vous devez avoir au moins 18 ans pour réserver');
      }
      if (age > 100) {
        errors.push('Date de naissance invalide');
      }
    }

    // Adresse
    if (!clientInfo.adresse || clientInfo.adresse.trim().length < 5) {
      errors.push('Adresse complète requise');
    }

    if (!clientInfo.codePostal || !this.isValidPostalCode(clientInfo.codePostal)) {
      errors.push('Code postal valide requis');
    }

    if (!clientInfo.ville || clientInfo.ville.trim().length < 2) {
      errors.push('Ville requise');
    }

    // Permis de conduire (peut être rendu optionnel via env LICENSE_OPTIONAL=true)
    if (!isLicenseOptional) {
      if (!clientInfo.numeroPermis || !this.isValidDriverLicense(clientInfo.numeroPermis)) {
        errors.push('Numéro de permis de conduire valide requis');
      }
      if (!clientInfo.dateObtentionPermis) {
        errors.push('Date d\'obtention du permis requise');
      } else {
        const licenseDate = new Date(clientInfo.dateObtentionPermis);
        const today = new Date();
        const licenseAge = today.getFullYear() - licenseDate.getFullYear();
        if (licenseAge < 0) {
          errors.push('Date d\'obtention du permis invalide');
        }
        const birthDate = new Date(clientInfo.dateNaissance);
        const ageWhenLicenseObtained = licenseDate.getFullYear() - birthDate.getFullYear();
        if (ageWhenLicenseObtained < 15) {
          errors.push('Date d\'obtention du permis incohérente avec la date de naissance');
        }
      }
    } else {
      // Si optionnel: ne valider que si fourni
      if (clientInfo.numeroPermis && !this.isValidDriverLicense(clientInfo.numeroPermis)) {
        errors.push('Numéro de permis de conduire invalide');
      }
      if (clientInfo.dateObtentionPermis) {
        const licenseDate = new Date(clientInfo.dateObtentionPermis);
        const today = new Date();
        const licenseAge = today.getFullYear() - licenseDate.getFullYear();
        if (licenseAge < 0) {
          errors.push('Date d\'obtention du permis invalide');
        }
      }
    }



    // Validation du conducteur supplémentaire si présent
    if (clientInfo.conducteurSecondaire) {
      const secondDriverValidation = this.validateSecondDriver(clientInfo, isLicenseOptional);
      if (!secondDriverValidation.isValid) {
        errors.push(...secondDriverValidation.errors);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Second driver validation
  validateSecondDriver(clientInfo, isLicenseOptional = false) {
    const errors = [];

    if (!clientInfo.prenomConducteur2 || clientInfo.prenomConducteur2.trim().length < 2) {
      errors.push('Prénom du 2ème conducteur requis');
    }

    if (!clientInfo.nomConducteur2 || clientInfo.nomConducteur2.trim().length < 2) {
      errors.push('Nom du 2ème conducteur requis');
    }

    if (!isLicenseOptional) {
      if (!clientInfo.numeroPermis2 || !this.isValidDriverLicense(clientInfo.numeroPermis2)) {
        errors.push('Numéro de permis du 2ème conducteur valide requis');
      }
      if (!clientInfo.dateObtentionPermis2) {
        errors.push('Date d\'obtention du permis du 2ème conducteur requise');
      }
    } else {
      if (clientInfo.numeroPermis2 && !this.isValidDriverLicense(clientInfo.numeroPermis2)) {
        errors.push('Numéro de permis du 2ème conducteur invalide');
      }
    }

    if (clientInfo.dateNaissanceConducteur2) {
      const birthDate = new Date(clientInfo.dateNaissanceConducteur2);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      
      if (age < 18) {
        errors.push('Le 2ème conducteur doit avoir au moins 18 ans');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Payment validation
  validatePayment(data) {
    const errors = [];

    if (!data.amount || data.amount <= 0) {
      errors.push('Montant du paiement invalide');
    }

    if (!data.method) {
      errors.push('Méthode de paiement requise');
    }

    const validMethods = ['carte', 'card', 'paypal', 'apple_pay', 'google_pay', 'virement', 'bank_transfer', 'especes', 'cash', 'tpe', 'cheque'];
    if (!validMethods.includes(data.method)) {
      errors.push('Méthode de paiement non supportée');
    }

    // Validation spécifique pour carte bancaire
    if ((data.method === 'carte' || data.method === 'card') && data.cardDetails) {
      const cardValidation = this.validateCardDetails(data.cardDetails);
      if (!cardValidation.isValid) {
        errors.push(...cardValidation.errors);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Card details validation
  validateCardDetails(cardDetails) {
    const errors = [];

    if (!cardDetails.cardNumber || cardDetails.cardNumber.replace(/\s/g, '').length !== 16) {
      errors.push('Numéro de carte invalide (16 chiffres requis)');
    }

    if (!cardDetails.expiryDate || !/^\d{2}\/\d{2}$/.test(cardDetails.expiryDate)) {
      errors.push('Date d\'expiration invalide (format MM/AA)');
    } else {
      const [month, year] = cardDetails.expiryDate.split('/');
      const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
      const now = new Date();
      
      if (expiry < now) {
        errors.push('Carte expirée');
      }
    }

    if (!cardDetails.cvv || cardDetails.cvv.length !== 3) {
      errors.push('CVV invalide (3 chiffres requis)');
    }

    if (!cardDetails.cardholderName || cardDetails.cardholderName.trim().length < 2) {
      errors.push('Nom du titulaire de la carte requis');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Category validation
  validateCategory(data) {
    const errors = [];

    if (!data.name) {
      errors.push('Nom est requis');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Helper methods
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  isValidDate(date) {
    const d = new Date(date);
    return d instanceof Date && !isNaN(d);
  },

  isValidObjectId(id) {
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    return objectIdRegex.test(id);
  },

  isValidImageUrl(url) {
    const imageRegex = /\.(jpg|jpeg|png|gif)$/i;
    return imageRegex.test(url);
  },

  // Phone number validation (Flexible international format)
  isValidPhoneNumber(phone) {
    if (!phone) return false;
    
    // Nettoyer le numéro (supprimer espaces, points, tirets)
    const cleanPhone = phone.replace(/[\s.-]/g, '');
    
    // Validation flexible : au moins 8 chiffres, peut commencer par + ou 00
    // Accepte les formats internationaux et locaux
    const flexiblePhoneRegex = /^(?:\+?\d{1,4})?[\d\s.-]{8,}$/;
    
    return flexiblePhoneRegex.test(cleanPhone) && cleanPhone.length >= 8;
  },

  // Postal code validation (Flexible international format)
  isValidPostalCode(postalCode) {
    if (!postalCode) return false;
    
    // Validation flexible : accepte différents formats selon le pays
    // Code postal français : 5 chiffres
    // Code postal belge : 4 chiffres
    // Code postal canadien : A1A 1A1
    // Code postal UK : SW1A 1AA
    // etc.
    const flexiblePostalRegex = /^[A-Z0-9\s-]{3,10}$/i;
    return flexiblePostalRegex.test(postalCode);
  },

  // Driver license number validation (Flexible international format)
  isValidDriverLicense(licenseNumber) {
    if (!licenseNumber) return false;
    
    // Validation flexible : accepte différents formats selon le pays
    // Format français : 15 caractères alphanumériques ou 12 chiffres
    // Format international : 5-20 caractères alphanumériques
    const flexibleLicenseRegex = /^[A-Z0-9\s-]{5,20}$/i;
    
    const clean = licenseNumber.replace(/\s/g, '').toUpperCase();
    return flexibleLicenseRegex.test(clean);
  },

  // Credit card validation (Luhn algorithm)
  isValidCreditCard(cardNumber) {
    if (!cardNumber) return false;
    
    const clean = cardNumber.replace(/\s/g, '');
    
    // Vérifier que ce sont tous des chiffres
    if (!/^\d+$/.test(clean)) return false;
    
    // Algorithme de Luhn
    let sum = 0;
    let isEven = false;
    
    for (let i = clean.length - 1; i >= 0; i--) {
      let digit = parseInt(clean[i]);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  },

  // Password strength validation
  validatePasswordStrength(password) {
    const errors = [];
    
    if (!password) {
      errors.push('Mot de passe requis');
      return { isValid: false, errors, strength: 'invalid' };
    }
    
    if (password.length < 8) {
      errors.push('Le mot de passe doit contenir au moins 8 caractères');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Le mot de passe doit contenir au moins une minuscule');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Le mot de passe doit contenir au moins une majuscule');
    }
    
    if (!/\d/.test(password)) {
      errors.push('Le mot de passe doit contenir au moins un chiffre');
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>?]/.test(password)) {
      errors.push('Le mot de passe doit contenir au moins un caractère spécial');
    }
    
    // Calculer la force du mot de passe
    let strength = 'weak';
    if (errors.length === 0) {
      if (password.length >= 12) {
        strength = 'strong';
      } else {
        strength = 'medium';
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      strength
    };
  },

  // Sanitize input
  sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    
    return input
      .trim()
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
      .replace(/[<>&"']/g, (match) => {
        const escapeMap = {
          '<': '&lt;',
          '>': '&gt;',
          '&': '&amp;',
          '"': '&quot;',
          "'": '&#x27;'
        };
        return escapeMap[match];
      });
  },

  // File validation
  validateFile(file, options = {}) {
    const errors = [];
    const {
      maxSize = 5 * 1024 * 1024, // 5MB par défaut
      allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
      allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.pdf']
    } = options;
    
    if (!file) {
      errors.push('Fichier requis');
      return { isValid: false, errors };
    }
    
    // Vérifier la taille
    if (file.size > maxSize) {
      errors.push(`Fichier trop volumineux (max ${Math.round(maxSize / 1024 / 1024)}MB)`);
    }
    
    // Vérifier le type MIME
    if (!allowedTypes.includes(file.mimetype || file.type)) {
      errors.push(`Type de fichier non autorisé. Types acceptés: ${allowedTypes.join(', ')}`);
    }
    
    // Vérifier l'extension
    const fileName = file.originalname || file.name;
    const hasValidExtension = allowedExtensions.some(ext => 
      fileName.toLowerCase().endsWith(ext.toLowerCase())
    );
    
    if (!hasValidExtension) {
      errors.push(`Extension non autorisée. Extensions acceptées: ${allowedExtensions.join(', ')}`);
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

module.exports = validator; 