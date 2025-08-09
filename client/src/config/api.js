import store from '../app/store';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export const getAuthHeaders = () => {
  const token = sessionStorage.getItem('accessToken');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

export const getMultipartHeaders = () => {
  const token = sessionStorage.getItem('accessToken');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'multipart/form-data'
  };
};

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: `${API_BASE_URL}/auth/register`,
    LOGIN: `${API_BASE_URL}/auth/login`,
    LOGOUT: `${API_BASE_URL}/auth/logout`,
    REFRESH_TOKEN: `${API_BASE_URL}/auth/refresh-token`,
    ME: `${API_BASE_URL}/auth/me`,
  },
  CARS: {
    LIST: `${API_BASE_URL}/cars`,
    CREATE: `${API_BASE_URL}/cars`,
    DETAILS: `${API_BASE_URL}/cars`,
    UPDATE: `${API_BASE_URL}/cars`,
    DELETE: `${API_BASE_URL}/cars`,
    UPLOAD_IMAGE: `${API_BASE_URL}/cars/upload`,
  },
  USERS: {
    PROFILE: `${API_BASE_URL}/users/profile`,
    UPDATE_PROFILE: `${API_BASE_URL}/users/profile`,
    STATS: `${API_BASE_URL}/users/stats`,
  },
  USER: {
    STATS: `${API_BASE_URL}/users/stats`,
  },
  RESERVATIONS: {
    CREATE: `${API_BASE_URL}/reservations`,
    CREATE_COMPLETE: `${API_BASE_URL}/reservations/complete`,
    USER_LIST: `${API_BASE_URL}/reservations/user/mes-reservations`,
    ADMIN_LIST: `${API_BASE_URL}/reservations/admin/all`,
    GET_BY_ID: `${API_BASE_URL}/reservations`,
    UPDATE: `${API_BASE_URL}/reservations`,
    CANCEL: `${API_BASE_URL}/reservations`,
    DELETE: `${API_BASE_URL}/reservations`,
    UPLOAD_DOCUMENTS: `${API_BASE_URL}/reservations`,
    DOWNLOAD_CONTRACT: `${API_BASE_URL}/reservations`,
    PREVIEW_CONTRACT: `${API_BASE_URL}/reservations`,
    CAR_RESERVATIONS: `${API_BASE_URL}/reservations/car`,
  },
  PAYMENTS: {
    PROCESS: `${API_BASE_URL}/payments/process`,
    CONFIRM: `${API_BASE_URL}/payments`,
    GET_BY_ID: `${API_BASE_URL}/payments`,
    USER_HISTORY: `${API_BASE_URL}/payments/user/history`,
    ADMIN_LIST: `${API_BASE_URL}/payments/admin/all`,
  },
  CATEGORIES: {
    LIST: `${API_BASE_URL}/categories`,
    CREATE: `${API_BASE_URL}/categories`,
    UPDATE: `${API_BASE_URL}/categories`,
    DELETE: `${API_BASE_URL}/categories`,
  },
  DOCUMENTS: {
    UPLOAD: `${API_BASE_URL}/documents/upload`,
    LIST: `${API_BASE_URL}/documents`,
    DELETE: `${API_BASE_URL}/documents`,
    VERIFY: `${API_BASE_URL}/documents`,
  },
  INVOICES: {
    LIST: `${API_BASE_URL}/invoices`,
    GET_BY_ID: `${API_BASE_URL}/invoices`,
    DOWNLOAD: `${API_BASE_URL}/invoices`,
  },
  ADMIN: {
    STATS: `${API_BASE_URL}/admin/stats`,
    USERS: `${API_BASE_URL}/admin/users`,
    RESERVATIONS: `${API_BASE_URL}/reservations/admin/all`,
    CARS: `${API_BASE_URL}/cars`,
  },
};

export default API_BASE_URL; 