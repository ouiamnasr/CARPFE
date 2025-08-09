export const getStatusColor = (status) => {
  if (typeof status !== 'string') {
    return '#9e9e9e'; // Gris par défaut
  }
  switch (status.toLowerCase()) {
    case 'disponible':
      return '#4caf50'; // Vert vif
    case 'réservé':
    case 'reservé':
      return '#2196f3'; // Bleu vif
    case 'maintenance':
      return '#ff9800'; // Orange vif
    case 'indisponible':
      return '#f44336'; // Rouge vif
    case 'en cours':
      return '#00bcd4'; // Cyan
    case 'confirmée':
      return '#673ab7'; // Violet
    case 'en attente':
      return '#ff5722'; // Orange-rouge
    case 'terminée':
      return '#8bc34a'; // Vert clair
    case 'annulée':
      return '#e91e63'; // Rose-rouge
    default:
      return '#9e9e9e'; // Gris par défaut
  }
};

export const getStatusLabel = (status) => {
  if (typeof status !== 'string') {
    return 'N/A';
  }
  switch (status.toLowerCase()) {
    case 'disponible':
      return 'Disponible';
    case 'réservé':
    case 'reservé':
      return 'Réservé';
    case 'maintenance':
      return 'En maintenance';
    case 'indisponible':
      return 'Indisponible';
    case 'en cours':
      return 'En cours';
    case 'confirmée':
      return 'Confirmée';
    case 'en attente':
      return 'En attente';
    case 'terminée':
      return 'Terminée';
    case 'annulée':
      return 'Annulée';
    default:
      return status;
  }
};

// Alias pour getStatusLabel
export const getStatusText = getStatusLabel;

// Fonction pour déterminer si une voiture peut être réservée
// Toutes les voitures peuvent être réservées, même si elles ont des périodes restrictives
// L'utilisateur pourra choisir des dates alternatives
export const canBeReserved = (status) => {
  if (typeof status !== 'string') {
    return false;
  }
  
  // Tous les statuts permettent la réservation
  // L'utilisateur pourra choisir des dates alternatives même pour les voitures indisponibles
  return true;
};

// Fonction pour déterminer si une voiture a des périodes restreintes
export const hasRestrictedPeriods = (status) => {
  if (typeof status !== 'string') {
    return false;
  }
  
  switch (status.toLowerCase()) {
    case 'réservé':
    case 'reservé':
    case 'maintenance':
      return true;
    default:
      return false;
  }
};

// Fonction pour obtenir le message d'information selon le statut
export const getStatusInfo = (status, car) => {
  if (typeof status !== 'string') {
    return '';
  }
  
  // Fonction pour calculer la durée entre deux dates
  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  };
  
  // Fonction pour formater les dates
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('fr-FR', { 
      day: '2-digit', 
      month: '2-digit' 
    });
  };
  
  switch (status.toLowerCase()) {
    case 'disponible':
      return 'Disponible pour réservation';
    case 'réservé':
    case 'reservé':
      if (car?.reservationInfo?.dateDebut && car?.reservationInfo?.dateFin) {
        const duration = calculateDuration(car.reservationInfo.dateDebut, car.reservationInfo.dateFin);
        return `Réservé du ${formatDate(car.reservationInfo.dateDebut)} au ${formatDate(car.reservationInfo.dateFin)} (${duration} jour${duration > 1 ? 's' : ''})`;
      }
      return 'Réservé pour certaines dates - voir les disponibilités';
    case 'maintenance':
      if (car?.maintenanceInfo?.dateDebut && car?.maintenanceInfo?.dateFin) {
        const duration = calculateDuration(car.maintenanceInfo.dateDebut, car.maintenanceInfo.dateFin);
        return `Maintenance du ${formatDate(car.maintenanceInfo.dateDebut)} au ${formatDate(car.maintenanceInfo.dateFin)} (${duration} jour${duration > 1 ? 's' : ''})`;
      }
      return 'En maintenance pour certaines dates - voir les disponibilités';
    case 'indisponible':
      if (car?.indisponibiliteInfo?.dateDebut && car?.indisponibiliteInfo?.dateFin) {
        const duration = calculateDuration(car.indisponibiliteInfo.dateDebut, car.indisponibiliteInfo.dateFin);
        return `Indisponible du ${formatDate(car.indisponibiliteInfo.dateDebut)} au ${formatDate(car.indisponibiliteInfo.dateFin)} (${duration} jour${duration > 1 ? 's' : ''})`;
      }
      return 'Temporairement indisponible';
    default:
      return '';
  }
}; 

// Fonction pour convertir les couleurs hexadécimales en couleurs Material-UI
export const getStatusColorMUI = (status) => {
  const hexColor = getStatusColor(status);
  switch (hexColor) {
    case '#4caf50': // Vert
      return 'success';
    case '#2196f3': // Bleu
      return 'primary';
    case '#ff9800': // Orange
      return 'warning';
    case '#f44336': // Rouge
      return 'error';
    case '#00bcd4': // Cyan
      return 'info';
    case '#673ab7': // Violet
      return 'secondary';
    default:
      return 'default';
  }
}; 