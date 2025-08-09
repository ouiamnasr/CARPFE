/**
 * Gestionnaire centralisé des erreurs API
 */

export class ApiError extends Error {
  constructor(message, status, code, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

export const handleApiError = (error, context = '') => {
  console.group(`🚨 [API ERROR] ${context}`);
  console.error('Erreur complète:', error);

  let apiError;

  if (error.response) {
    // Erreur de réponse du serveur (status 4xx, 5xx)
    const { status, data } = error.response;
    const message = data?.message || data?.error || error.message || 'Erreur serveur';
    const code = data?.code || `HTTP_${status}`;
    
    console.error('Status:', status);
    console.error('Data:', data);
    
    apiError = new ApiError(message, status, code, data);
  } else if (error.request) {
    // Erreur de réseau (pas de réponse)
    console.error('Pas de réponse du serveur:', error.request);
    apiError = new ApiError(
      'Impossible de contacter le serveur. Vérifiez votre connexion.',
      0,
      'NETWORK_ERROR',
      { originalError: error.message }
    );
  } else {
    // Autre type d'erreur
    console.error('Erreur de configuration:', error.message);
    apiError = new ApiError(
      error.message || 'Une erreur inattendue s\'est produite',
      0,
      'UNKNOWN_ERROR',
      { originalError: error.message }
    );
  }

  console.groupEnd();
  return apiError;
};

export const getErrorMessage = (error) => {
  if (error instanceof ApiError) {
    return error.message;
  }
  
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return 'Une erreur inattendue s\'est produite';
};

export const isNetworkError = (error) => {
  return error instanceof ApiError && error.code === 'NETWORK_ERROR';
};

export const isAuthError = (error) => {
  return error instanceof ApiError && (error.status === 401 || error.status === 403);
};

export const isValidationError = (error) => {
  return error instanceof ApiError && error.status === 400;
};

export const isServerError = (error) => {
  return error instanceof ApiError && error.status >= 500;
};

export const getErrorSeverity = (error) => {
  if (isNetworkError(error)) return 'warning';
  if (isAuthError(error)) return 'info';
  if (isValidationError(error)) return 'error';
  if (isServerError(error)) return 'error';
  return 'error';
};

export const shouldRetry = (error) => {
  if (isNetworkError(error)) return true;
  if (isServerError(error)) return true;
  return false;
};

export const formatErrorForUser = (error) => {
  const userFriendlyMessages = {
    'NETWORK_ERROR': 'Problème de connexion. Veuillez vérifier votre connexion internet.',
    'HTTP_401': 'Session expirée. Veuillez vous reconnecter.',
    'HTTP_403': 'Vous n\'avez pas les droits pour effectuer cette action.',
    'HTTP_404': 'La ressource demandée n\'a pas été trouvée.',
    'HTTP_422': 'Les données fournies ne sont pas valides.',
    'HTTP_429': 'Trop de requêtes. Veuillez patienter avant de réessayer.',
    'HTTP_500': 'Erreur serveur. Nos équipes ont été notifiées.',
    'HTTP_502': 'Service temporairement indisponible.',
    'HTTP_503': 'Service en maintenance. Veuillez réessayer plus tard.',
  };

  if (error instanceof ApiError) {
    return userFriendlyMessages[error.code] || error.message;
  }

  return getErrorMessage(error);
};

export const logErrorToService = async (error, context = {}) => {
  // TODO: Implémenter l'envoi vers un service de logging (Sentry, LogRocket, etc.)
  try {
    const errorLog = {
      timestamp: new Date().toISOString(),
      error: {
        message: error.message,
        status: error.status,
        code: error.code,
        details: error.details,
        stack: error.stack
      },
      context,
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    console.log('📝 [ERROR LOG]', errorLog);
    
    // Exemple d'envoi vers un service de logging
    // await fetch('/api/logs/errors', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(errorLog)
    // });
  } catch (loggingError) {
    console.error('Erreur lors du logging:', loggingError);
  }
};

export default {
  ApiError,
  handleApiError,
  getErrorMessage,
  isNetworkError,
  isAuthError,
  isValidationError,
  isServerError,
  getErrorSeverity,
  shouldRetry,
  formatErrorForUser,
  logErrorToService
}; 