/**
 * Système de notification global pour l'application
 */

class NotificationSystem {
  constructor() {
    this.notifications = [];
    this.listeners = [];
    this.maxNotifications = 5;
    this.defaultDuration = 5000; // 5 secondes
  }

  // Ajouter un listener pour les changements
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Notifier tous les listeners
  notify() {
    this.listeners.forEach(listener => listener(this.notifications));
  }

  // Générer un ID unique
  generateId() {
    return `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Ajouter une notification
  addNotification(notification) {
    const newNotification = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      duration: this.defaultDuration,
      persistent: false,
      ...notification
    };

    this.notifications.unshift(newNotification);

    // Limiter le nombre de notifications
    if (this.notifications.length > this.maxNotifications) {
      this.notifications = this.notifications.slice(0, this.maxNotifications);
    }

    this.notify();

    // Auto-supprimer si pas persistante
    if (!newNotification.persistent && newNotification.duration > 0) {
      setTimeout(() => {
        this.removeNotification(newNotification.id);
      }, newNotification.duration);
    }

    return newNotification.id;
  }

  // Supprimer une notification
  removeNotification(id) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.notify();
  }

  // Vider toutes les notifications
  clear() {
    this.notifications = [];
    this.notify();
  }

  // Méthodes de convenance pour différents types
  success(message, options = {}) {
    return this.addNotification({
      type: 'success',
      title: 'Succès',
      message,
      ...options
    });
  }

  error(message, options = {}) {
    return this.addNotification({
      type: 'error',
      title: 'Erreur',
      message,
      persistent: true, // Les erreurs sont persistantes par défaut
      ...options
    });
  }

  warning(message, options = {}) {
    return this.addNotification({
      type: 'warning',
      title: 'Attention',
      message,
      duration: 7000, // Plus longue pour les warnings
      ...options
    });
  }

  info(message, options = {}) {
    return this.addNotification({
      type: 'info',
      title: 'Information',
      message,
      ...options
    });
  }

  // Notification de chargement
  loading(message, options = {}) {
    return this.addNotification({
      type: 'loading',
      title: 'Chargement',
      message,
      persistent: true,
      ...options
    });
  }

  // Notification personnalisée
  custom(config) {
    return this.addNotification(config);
  }

  // Notifications pour les erreurs API
  apiError(error, context = '') {
    const { formatErrorForUser, getErrorSeverity } = require('./apiErrorHandler');
    
    const message = formatErrorForUser(error);
    const severity = getErrorSeverity(error);
    
    let type = 'error';
    let title = 'Erreur';
    let persistent = true;

    switch (severity) {
      case 'warning':
        type = 'warning';
        title = 'Attention';
        persistent = false;
        break;
      case 'info':
        type = 'info';
        title = 'Information';
        persistent = false;
        break;
    }

    return this.addNotification({
      type,
      title,
      message,
      persistent,
      details: context ? `Contexte: ${context}` : undefined,
      actions: error.status === 401 ? [
        {
          label: 'Se reconnecter',
          action: () => window.location.href = '/login'
        }
      ] : undefined
    });
  }

  // Notification de succès pour les actions
  actionSuccess(action, details = '') {
    const messages = {
      'create': 'Élément créé avec succès',
      'update': 'Modifications enregistrées',
      'delete': 'Élément supprimé',
      'upload': 'Fichier téléchargé',
      'payment': 'Paiement effectué',
      'reservation': 'Réservation confirmée',
      'login': 'Connexion réussie',
      'logout': 'Déconnexion réussie'
    };

    const message = messages[action] || 'Action effectuée avec succès';
    
    return this.success(details ? `${message}. ${details}` : message);
  }

  // Notification de progression
  progress(message, percentage = 0, options = {}) {
    return this.addNotification({
      type: 'progress',
      title: 'En cours',
      message,
      progress: percentage,
      persistent: true,
      ...options
    });
  }

  // Mettre à jour la progression d'une notification existante
  updateProgress(id, percentage, message) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.progress = percentage;
      if (message) notification.message = message;
      this.notify();
    }
  }

  // Notification de confirmation
  confirm(message, onConfirm, onCancel, options = {}) {
    return this.addNotification({
      type: 'confirm',
      title: 'Confirmation',
      message,
      persistent: true,
      actions: [
        {
          label: 'Confirmer',
          action: () => {
            onConfirm && onConfirm();
            this.removeNotification(this.id);
          },
          primary: true
        },
        {
          label: 'Annuler',
          action: () => {
            onCancel && onCancel();
            this.removeNotification(this.id);
          }
        }
      ],
      ...options
    });
  }

  // Obtenir toutes les notifications
  getAll() {
    return [...this.notifications];
  }

  // Obtenir les notifications par type
  getByType(type) {
    return this.notifications.filter(n => n.type === type);
  }

  // Compter les notifications non lues
  getUnreadCount() {
    return this.notifications.filter(n => !n.read).length;
  }

  // Marquer comme lu
  markAsRead(id) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.notify();
    }
  }

  // Marquer toutes comme lues
  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
    this.notify();
  }
}

// Instance globale
const notificationSystem = new NotificationSystem();

// Hook React pour utiliser le système de notifications
export const useNotifications = () => {
  const [notifications, setNotifications] = React.useState(notificationSystem.getAll());

  React.useEffect(() => {
    const unsubscribe = notificationSystem.subscribe(setNotifications);
    return unsubscribe;
  }, []);

  return {
    notifications,
    success: notificationSystem.success.bind(notificationSystem),
    error: notificationSystem.error.bind(notificationSystem),
    warning: notificationSystem.warning.bind(notificationSystem),
    info: notificationSystem.info.bind(notificationSystem),
    loading: notificationSystem.loading.bind(notificationSystem),
    apiError: notificationSystem.apiError.bind(notificationSystem),
    actionSuccess: notificationSystem.actionSuccess.bind(notificationSystem),
    progress: notificationSystem.progress.bind(notificationSystem),
    updateProgress: notificationSystem.updateProgress.bind(notificationSystem),
    confirm: notificationSystem.confirm.bind(notificationSystem),
    remove: notificationSystem.removeNotification.bind(notificationSystem),
    clear: notificationSystem.clear.bind(notificationSystem),
    markAsRead: notificationSystem.markAsRead.bind(notificationSystem),
    markAllAsRead: notificationSystem.markAllAsRead.bind(notificationSystem)
  };
};

export default notificationSystem; 