import axios from '../utils/axiosConfig';

// Auth Service
export const authService = {
  login: (credentials) => axios.post('/auth/login', credentials),
  register: (userData) => axios.post('/auth/register', userData),
  getCurrentUser: () => axios.get('/auth/me'),
  updateProfile: (profileData) => axios.put('/auth/profile', profileData),
  logout: () => axios.post('/auth/logout'),
};

// Car Service
export const carService = {
  getAllCars: () => axios.get('/cars'),
  getCarById: (id) => axios.get(`/cars/${id}`),
  createCar: (carData) => axios.post('/cars', carData),
  updateCar: (id, carData) => axios.put(`/cars/${id}`, carData),
  deleteCar: (id) => axios.delete(`/cars/${id}`),
  updateCarStatus: (id, statusData) => axios.put(`/cars/${id}/status`, statusData),
  getAvailableCars: (startDate, endDate) => 
    axios.get(`/cars/available?startDate=${startDate}&endDate=${endDate}`),
  checkAvailability: (carId, startDate, endDate) => 
    axios.get(`/cars/${carId}/availability?startDate=${startDate}&endDate=${endDate}`),
};

// Reservation Service
export const reservationService = {
  getAllReservations: () => axios.get('/reservations/admin/all'), // Correction pour admin
  getUserReservations: () => axios.get('/reservations/user/mes-reservations'),
  getReservationById: (id) => axios.get(`/reservations/${id}`),
  createReservation: (reservationData) => axios.post('/reservations', reservationData),
  createCompleteReservation: (reservationData) => axios.post('/reservations/complete', reservationData),
  updateReservation: (id, reservationData) => axios.put(`/reservations/${id}`, reservationData),
  updateReservationClientInfo: (id, clientInfo) => axios.put(`/reservations/${id}/client-info`, { clientInfo }),
  cancelReservation: (id) => axios.put(`/reservations/${id}/annuler`),
  updateReservationStatus: (id, status) => axios.put(`/reservations/${id}/status`, { statut: status }), // Correction
  updateDeliveryStatus: (id, isDelivered) => axios.put(`/reservations/${id}/delivery`, { isDelivered }),
  deleteReservation: (id) => axios.delete(`/reservations/${id}`),
  getCarReservations: (carId) => axios.get(`/reservations/car/${carId}`),
  checkAvailability: (carId, startDate, endDate) => 
    axios.get(`/cars/${carId}/availability?startDate=${startDate}&endDate=${endDate}`),
  confirmReservation: (id) => axios.put(`/reservations/${id}/confirm`),
};

// Payment Service
export const paymentService = {
  // Traitement des paiements
  processPayment: (reservationId, paymentData) => 
    axios.post(`/payments/process/${reservationId}`, paymentData),
  
  // Confirmation des paiements
  confirmPayment: (paymentId, confirmationData) => 
    axios.put(`/payments/${paymentId}/confirm`, confirmationData),
  
  // Récupération d'informations de paiement
  getPaymentById: (paymentId) => axios.get(`/payments/${paymentId}`),
  
  // Historique des paiements utilisateur
  getUserPayments: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axios.get(`/payments/user/history${queryString ? '?' + queryString : ''}`);
  },
  
  // Méthodes de commodité pour les différents types de paiement
  processCardPayment: (reservationId, cardDetails, metadata = {}) => 
    axios.post(`/payments/process/${reservationId}`, {
      method: 'carte',
      cardDetails,
      metadata
    }),
  
  processPayPalPayment: (reservationId, metadata = {}) =>
    axios.post(`/payments/process/${reservationId}`, {
      method: 'paypal',
      metadata
    }),
  
  processBankTransferPayment: (reservationId, metadata = {}) =>
    axios.post(`/payments/process/${reservationId}`, {
      method: 'virement',
      metadata
    }),
  
  processCashPayment: (reservationId, metadata = {}) =>
    axios.post(`/payments/process/${reservationId}`, {
      method: 'especes',
      metadata
    }),

  // Télécharger une facture
  downloadInvoice: (paymentId) => 
    axios.get(`/payments/${paymentId}/invoice/download`, {
      responseType: 'blob'
    }),

  // Obtenir les détails d'un paiement
  getPaymentDetails: (paymentId) =>
    axios.get(`/payments/${paymentId}`),

  // Nouvelles méthodes PayPal intégrées
  createPayPalTransaction: (reservationId, transactionData) =>
    axios.post(`/payments/create-paypal-transaction/${reservationId}`, transactionData),

  capturePayPalTransaction: (orderId, captureData) =>
    axios.post(`/payments/capture-paypal-transaction/${orderId}`, captureData),
};

// Stats Service
export const statsService = {
  getAdminStats: () => axios.get('/admin/stats'),
  getUserStats: () => axios.get('/users/stats'),
  getUserDetailedStats: () => axios.get('/users/stats/detailed'),
  getCarStats: (carId) => axios.get(`/cars/${carId}/stats`),
  // Accepte un second paramètre optionnel axiosConfig pour contrôler validateStatus et éviter le rejet 404
  getRevenueStats: (period, axiosConfig = {}) => axios.get(`/admin/revenue?period=${period}`, axiosConfig),
};

// Category Service
export const categoryService = {
  getAllCategories: () => axios.get('/categories'),
  getCategoryById: (id) => axios.get(`/categories/${id}`),
  createCategory: (categoryData) => axios.post('/categories', categoryData),
  updateCategory: (id, categoryData) => axios.put(`/categories/${id}`, categoryData),
  deleteCategory: (id) => axios.delete(`/categories/${id}`),
};

// User Service
export const userService = {
  getAllUsers: () => axios.get('/users/admin/all'),
  getUserById: (id) => axios.get(`/users/admin/${id}`),
  updateUser: (id, userData) => axios.put(`/users/${id}`, userData),
  deleteUser: (id) => axios.delete(`/users/${id}`),
  uploadDocument: (documentData) => axios.post('/users/documents', documentData),
  getDocuments: () => axios.get('/users/documents'),
  downloadDocument: (documentId) => axios.get(`/users/documents/${documentId}/download`, {
    responseType: 'blob'
  }),
};

// Document Service
export const documentService = {
  uploadDocument: (file, type) => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', type);
    return axios.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getDocuments: () => axios.get('/documents'),
  deleteDocument: (id) => axios.delete(`/documents/${id}`),
  verifyDocument: (id, verificationData) => axios.put(`/documents/${id}/verify`, verificationData),
};

export default {
  authService,
  carService,
  reservationService,
  paymentService,
  statsService,
  categoryService,
  userService,
  documentService,
}; 