import { validatePostalCodeByNationality, getPostalCodeFormatByNationality } from '../config/constants';

// Utilitaires de validation côté client correspondant aux validations serveur
const validationUtils = {
  // Validation email
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validation numéro de téléphone flexible
  isValidPhoneNumber(phone) {
    if (!phone) return false;
    
    // Nettoyer le numéro
    const cleanPhone = phone.replace(/[\s.-]/g, '');
    
    // Validation flexible : au moins 8 chiffres, peut commencer par + ou 00
    const flexiblePhoneRegex = /^(?:\+?\d{1,4})?[\d\s.-]{8,}$/;
    
    return flexiblePhoneRegex.test(cleanPhone) && cleanPhone.length >= 8;
  },

  // Validation code postal général (minimum 3 caractères alphanumériques)
  isValidPostalCode(postalCode) {
    if (!postalCode) return false;
    // Accepte tout code d'au moins 3 caractères alphanumériques, sans espaces au début/fin
    return /^[A-Za-z0-9\- ]{3,}$/.test(postalCode.trim());
  },

  // Validation code postal selon la nationalité
  isValidPostalCodeByNationality(postalCode, nationality) {
    if (!postalCode) return false;
    
    // Importer les fonctions depuis constants.js
    const { validatePostalCodeByNationality } = require('../config/constants');
    return validatePostalCodeByNationality(postalCode, nationality);
  },

  // Validation âge minimum
  isValidAge(dateNaissance, minAge = 18) {
    if (!dateNaissance) return false;
    
    const birthDate = new Date(dateNaissance);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age >= minAge;
  },

  // Validation cohérence date permis avec date de naissance
  isValidLicenseDate(dateNaissance, dateObtentionPermis) {
    if (!dateNaissance || !dateObtentionPermis) return false;
    
    const birthDate = new Date(dateNaissance);
    const licenseDate = new Date(dateObtentionPermis);
    
    // Vérifier que le permis a été obtenu après l'âge de 15 ans
    let ageWhenLicenseObtained = licenseDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = licenseDate.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && licenseDate.getDate() < birthDate.getDate())) {
      ageWhenLicenseObtained--;
    }
    
    return ageWhenLicenseObtained >= 15;
  },

  // Validation date dans le futur
  isValidFutureDate(date) {
    if (!date) return false;
    const dateObj = new Date(date);
    return dateObj > new Date();
  },

  // Validation dates de réservation
  validateReservationDates(dateDebut, dateFin) {
    const errors = [];

    if (!dateDebut) {
      errors.push('Date de début requise');
      return { isValid: false, errors };
    }

    if (!dateFin) {
      errors.push('Date de fin requise');
      return { isValid: false, errors };
    }

    const startDate = new Date(dateDebut);
    const endDate = new Date(dateFin);
    const today = new Date();

    // Normaliser les dates pour la comparaison (ignorer l'heure)
    const startNormalized = new Date(startDate);
    startNormalized.setHours(0, 0, 0, 0);
    
    const todayNormalized = new Date(today);
    todayNormalized.setHours(0, 0, 0, 0);

    // Vérifier que la date de début n'est pas dans le passé
    if (startNormalized < todayNormalized) {
      errors.push('La date de début ne peut pas être dans le passé');
    }

    // Vérifier que la date de fin est après la date de début
    if (endDate <= startDate) {
      errors.push('La date de fin doit être postérieure à la date de début');
    }

    // Vérifier que la durée ne dépasse pas 90 jours
    const diffDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    if (diffDays > 90) {
      errors.push('La durée de réservation ne peut pas dépasser 90 jours');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Validation données client complètes
  validateClientInfo(clientInfo) {
    const errors = [];

    // Informations personnelles
    if (!clientInfo.prenom || clientInfo.prenom.trim().length < 2) {
      errors.push('Le prénom doit contenir au moins 2 caractères');
    }

    if (!clientInfo.nom || clientInfo.nom.trim().length < 2) {
      errors.push('Le nom doit contenir au moins 2 caractères');
    }

    if (!clientInfo.email || !this.isValidEmail(clientInfo.email)) {
      errors.push('Email valide requis');
    }

    if (!clientInfo.telephone || !this.isValidPhoneNumber(clientInfo.telephone)) {
      errors.push('Numéro de téléphone valide requis');
    }

    if (!clientInfo.dateNaissance) {
      errors.push('Date de naissance requise');
    } else if (!this.isValidAge(clientInfo.dateNaissance, 18)) {
      errors.push('Vous devez avoir au moins 18 ans pour réserver');
    }

    // Adresse
    if (!clientInfo.adresse || clientInfo.adresse.trim().length < 5) {
      errors.push('Adresse complète requise');
    }

    if (!clientInfo.codePostal) {
      errors.push('Code postal requis');
    } else if (!this.isValidPostalCode(clientInfo.codePostal)) {
      errors.push('Code postal valide requis (minimum 3 caractères alphanumériques)');
    }

    if (!clientInfo.ville || clientInfo.ville.trim().length < 2) {
      errors.push('Ville requise');
    }

    // Permis de conduire
    if (!clientInfo.numeroPermis || clientInfo.numeroPermis.trim().length < 5) {
      errors.push('Numéro de permis de conduire requis');
    }

    if (!clientInfo.dateObtentionPermis) {
      errors.push('Date d\'obtention du permis requise');
    } else if (!this.isValidLicenseDate(clientInfo.dateNaissance, clientInfo.dateObtentionPermis)) {
      errors.push('Date d\'obtention du permis incohérente avec la date de naissance');
    }

    // Validation du conducteur secondaire si activé
    if (clientInfo.conducteurSecondaire) {
      if (!clientInfo.prenomConducteur2 || clientInfo.prenomConducteur2.trim().length < 2) {
        errors.push('Prénom du 2ème conducteur requis');
      }

      if (!clientInfo.nomConducteur2 || clientInfo.nomConducteur2.trim().length < 2) {
        errors.push('Nom du 2ème conducteur requis');
      }

      if (!clientInfo.numeroPermis2 || clientInfo.numeroPermis2.trim().length < 5) {
        errors.push('Numéro de permis du 2ème conducteur requis');
      }

      if (!clientInfo.dateObtentionPermis2) {
        errors.push('Date d\'obtention du permis du 2ème conducteur requise');
      }

      if (clientInfo.dateNaissanceConducteur2) {
        if (!this.isValidAge(clientInfo.dateNaissanceConducteur2, 18)) {
          errors.push('Le 2ème conducteur doit avoir au moins 18 ans');
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Validation conducteur secondaire
  validateSecondDriver(clientInfo) {
    const errors = [];

    if (!clientInfo.conducteurSecondaire) {
      return { isValid: true, errors: [] };
    }

    if (!clientInfo.prenomConducteur2 || clientInfo.prenomConducteur2.trim().length < 2) {
      errors.push('Prénom du 2ème conducteur requis');
    }

    if (!clientInfo.nomConducteur2 || clientInfo.nomConducteur2.trim().length < 2) {
      errors.push('Nom du 2ème conducteur requis');
    }

    if (!clientInfo.numeroPermis2 || clientInfo.numeroPermis2.trim().length < 5) {
      errors.push('Numéro de permis du 2ème conducteur requis');
    }

    if (!clientInfo.dateObtentionPermis2) {
      errors.push('Date d\'obtention du permis du 2ème conducteur requise');
    }

    if (clientInfo.dateNaissanceConducteur2) {
      if (!this.isValidAge(clientInfo.dateNaissanceConducteur2, 18)) {
        errors.push('Le 2ème conducteur doit avoir au moins 18 ans');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Conversion sécurisée des dates
  safeISOString(date) {
    if (!date) return null;
    
    try {
      let dateObj;
      
      // Si c'est un objet dayjs
      if (date && typeof date.toISOString === 'function') {
        return date.toISOString();
      }
      
      // Si c'est déjà une string ISO
      if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(date)) {
        return date;
      }
      
      // Convertir en Date
      dateObj = new Date(date);
      
      // Vérifier si la date est valide
      if (isNaN(dateObj.getTime())) {
        console.warn('Date invalide détectée:', date);
        return null;
      }
      
      return dateObj.toISOString();
    } catch (error) {
      console.error('Erreur conversion date:', error, date);
      return null;
    }
  },

  // Validation complète des données de réservation
  validateReservationData(reservationData) {
    const errors = [];

    // Validation base
    if (!reservationData.carId) {
      errors.push('Voiture requise');
    }

    // Validation des dates de réservation
    if (reservationData.dateDebut && reservationData.dateFin) {
      const dateValidation = this.validateReservationDates(reservationData.dateDebut, reservationData.dateFin);
      if (!dateValidation.isValid) {
        errors.push(...dateValidation.errors);
      }
    } else {
      if (!reservationData.dateDebut) {
        errors.push('Date de début requise');
      }
      if (!reservationData.dateFin) {
        errors.push('Date de fin requise');
      }
    }

    if (!reservationData.montantTotal || reservationData.montantTotal <= 0) {
      errors.push('Montant total invalide');
    }

    // Validation des informations client
    if (!reservationData.clientInfo) {
      errors.push('Informations client requises');
    } else {
      const clientValidation = this.validateClientInfo(reservationData.clientInfo);
      if (!clientValidation.isValid) {
        errors.push(...clientValidation.errors);
      }

      // Validation conducteur secondaire si présent
      const secondDriverValidation = this.validateSecondDriver(reservationData.clientInfo);
      if (!secondDriverValidation.isValid) {
        errors.push(...secondDriverValidation.errors);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

export default validationUtils; 