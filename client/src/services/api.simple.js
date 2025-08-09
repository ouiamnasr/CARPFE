import axios from '../utils/axiosConfig';

// Service API simplifié pour paiements PayPal et Espèces uniquement
export const paymentServiceSimple = {
  // Traitement des paiements simplifiés (PayPal ou Espèces)
  processPayment: (reservationId, paymentData) => 
    axios.post(`/payments-simple/process/${reservationId}`, paymentData),
  
  // Capture PayPal
  capturePayPalPayment: (orderId, data) => 
    axios.post(`/payments-simple/capture-paypal/${orderId}`, data),
  
  // Confirmation espèces (pour admin)
  confirmCashPayment: (reservationId, confirmed = true) => 
    axios.post(`/payments-simple/confirm-cash/${reservationId}`, { confirmed }),
  
  // Santé du service
  getServiceHealth: () => 
    axios.get('/payments-simple/health'),
};

// Service de réservations (réutilisé)
export const reservationServiceSimple = {
  getReservationById: (reservationId) => 
    axios.get(`/reservations/${reservationId}`),
  
  getUserReservations: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axios.get(`/reservations/user${queryString ? '?' + queryString : ''}`);
  },
};

// Export par défaut
export default {
  payment: paymentServiceSimple,
  reservations: reservationServiceSimple,
}; 