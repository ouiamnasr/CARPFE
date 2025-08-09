// Utility functions for date formatting

// Fonction pour convertir sécurisément une date en ISO string
export const safeISOString = (date) => {
  if (!date) return null;
  
  try {
    // Si c'est déjà une string ISO, la retourner
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(date)) {
      return date;
    }
    
    // Convertir en Date si nécessaire
    const dateObj = date instanceof Date ? date : new Date(date);
    
    // Vérifier si la date est valide
    if (isNaN(dateObj.getTime())) {
      console.warn('🚨 [DATE-UTILS] Date invalide détectée:', date);
      return null;
    }
    
    return dateObj.toISOString();
  } catch (error) {
    console.error('🚨 [DATE-UTILS] Erreur conversion date:', error, date);
    return null;
  }
};

// Fonction pour valider qu'une date est valide
export const isValidDate = (date) => {
  if (!date) return false;
  
  try {
    const dateObj = date instanceof Date ? date : new Date(date);
    return !isNaN(dateObj.getTime());
  } catch (error) {
    return false;
  }
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch (error) {
    return 'Date invalide';
  }
};

export const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return 'Date invalide';
  }
};

export const formatDateLong = (dateString) => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch (error) {
    return 'Date invalide';
  }
};

export const calculateDaysDifference = (startDate, endDate) => {
  if (!startDate || !endDate) return 0;
  
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return 0;
    }
    
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  } catch (error) {
    return 0;
  }
};

export const isDateInPast = (dateString) => {
  if (!dateString) return false;
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return false;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  } catch (error) {
    return false;
  }
};

export const isDateInFuture = (dateString) => {
  if (!dateString) return false;
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return false;
    }
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return date > today;
  } catch (error) {
    return false;
  }
};

export const getDateStatus = (startDate, endDate) => {
  try {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return 'invalid';
    }
    
    if (now < start) {
      return 'upcoming'; // À venir
    } else if (now >= start && now <= end) {
      return 'current'; // En cours
    } else {
      return 'past'; // Terminé
    }
  } catch (error) {
    return 'invalid';
  }
};

export default {
  safeISOString,
  isValidDate,
  formatDate,
  formatDateTime,
  formatDateLong,
  calculateDaysDifference,
  isDateInPast,
  isDateInFuture,
  getDateStatus
}; 