import axios from 'axios';
import store from '../app/store';
import { logout } from '../features/auth/authSlice';
import { handleApiError, formatErrorForUser, isAuthError, logErrorToService } from './apiErrorHandler';

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Configuration de base
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

axios.defaults.baseURL = API_BASE_URL;
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Intercepteur de requête pour ajouter le token d'authentification
axios.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // 🔧 GESTION AMÉLIORÉE: Session expirée après redémarrage serveur
    if (error.response?.status === 401 && 
        error.response?.data?.message?.includes('Session expirée - Serveur redémarré')) {
      
      // Essayer de rafraîchir le token automatiquement au lieu de déconnecter
      const refreshToken = sessionStorage.getItem('refreshToken');
      if (refreshToken && originalRequest.url !== '/api/auth/refresh-token') {
        try {
          const response = await axios.post('/api/auth/refresh-token', {
            refreshToken: refreshToken
          });

          if (response.data.success) {
            const { accessToken, refreshToken: newRefreshToken } = response.data.data;
            sessionStorage.setItem('accessToken', accessToken);
            sessionStorage.setItem('refreshToken', newRefreshToken);
            
            // Retry the original request with the new token
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return axios(originalRequest);
          }
        } catch (refreshError) {
          console.error('❌ Impossible de restaurer la session automatiquement:', refreshError);
        }
      }
      
      // Si le refresh échoue, déconnecter silencieusement sans alert
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      store.dispatch(logout());
      
      // Rediriger vers login seulement si pas déjà sur la page de login
      if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    // Ne pas retenter si c'est déjà une tentative de refresh
    if (originalRequest.url === '/api/auth/refresh-token') {
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      store.dispatch(logout());
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        try {
          const token = await new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          });
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axios(originalRequest);
        } catch (err) {
          return Promise.reject(err);
        }
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = sessionStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post('/api/auth/refresh-token', {
          refreshToken: refreshToken
        });

        if (response.data.success) {
          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          sessionStorage.setItem('accessToken', accessToken);
          sessionStorage.setItem('refreshToken', newRefreshToken);
          
          axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          
          processQueue(null, accessToken);
          return axios(originalRequest);
        } else {
          throw new Error('Refresh token failed');
        }
      } catch (refreshError) {
        console.error('❌ Erreur refresh token:', refreshError);
        processQueue(refreshError, null);
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('refreshToken');
        store.dispatch(logout());
        
        // Rediriger seulement si pas déjà sur login
        if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Utiliser le gestionnaire d'erreurs centralisé
    const apiError = handleApiError(error, `${originalRequest.method?.toUpperCase()} ${originalRequest.url}`);
    
    // Logger l'erreur pour le monitoring
    logErrorToService(apiError, {
      method: originalRequest.method,
      url: originalRequest.url,
      data: originalRequest.data,
      headers: originalRequest.headers
    });

    return Promise.reject(apiError);
  }
);

export default axios; 