import {
  CreditCard,
  AccountBalance,
  LocalAtm,
  Payment,
  Apple,
  Google,
  CurrencyBitcoin,
  Smartphone,
  QrCode,
  MonetizationOn,
  Receipt,
  StoreMallDirectory,
} from '@mui/icons-material';

// Liste complète des modes de paiement disponibles
export const PAYMENT_METHODS = {
  // Cartes de crédit/débit
  carte: {
    id: 'carte',
    name: 'Carte bancaire',
    emoji: '💳',
    icon: CreditCard,
    description: 'Paiement sécurisé par carte bancaire (Visa, Mastercard, American Express)',
    available: true,
    recommended: true,
    category: 'cards',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Très sécurisé',
    requirements: ['Carte bancaire valide'],
  },
  
  carte_debit: {
    id: 'carte_debit',
    name: 'Carte de débit',
    emoji: '💳',
    icon: CreditCard,
    description: 'Paiement direct depuis votre compte bancaire',
    available: true,
    recommended: false,
    category: 'cards',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Très sécurisé',
    requirements: ['Carte de débit valide'],
  },

  // Portefeuilles numériques
  paypal: {
    id: 'paypal',
    name: 'PayPal',
    emoji: '🅿️',
    icon: Payment,
    description: 'Paiement sécurisé via votre compte PayPal',
    available: true,
    recommended: true,
    category: 'digital_wallets',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais pour l\'acheteur',
    security: 'Très sécurisé',
    requirements: ['Compte PayPal'],
  },

  apple_pay: {
    id: 'apple_pay',
    name: 'Apple Pay',
    emoji: '🍎',
    icon: Apple,
    description: 'Paiement rapide et sécurisé avec Touch ID ou Face ID',
    available: true,
    recommended: true,
    category: 'digital_wallets',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Très sécurisé',
    requirements: ['Appareil Apple compatible', 'Touch ID ou Face ID'],
  },

  google_pay: {
    id: 'google_pay',
    name: 'Google Pay',
    emoji: '🟢',
    icon: Google,
    description: 'Paiement sécurisé avec votre compte Google',
    available: true,
    recommended: true,
    category: 'digital_wallets',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Très sécurisé',
    requirements: ['Compte Google', 'Appareil compatible'],
  },

  samsung_pay: {
    id: 'samsung_pay',
    name: 'Samsung Pay',
    emoji: '📱',
    icon: Smartphone,
    description: 'Paiement sans contact avec votre appareil Samsung',
    available: true,
    recommended: false,
    category: 'digital_wallets',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Très sécurisé',
    requirements: ['Appareil Samsung compatible'],
  },

  // Paiements bancaires
  virement: {
    id: 'virement',
    name: 'Virement bancaire',
    emoji: '🏦',
    icon: AccountBalance,
    description: 'Virement SEPA vers notre compte bancaire',
    available: true,
    recommended: false,
    category: 'bank_transfer',
    processingTime: '1-3 jours ouvrés',
    fees: 'Selon votre banque',
    security: 'Très sécurisé',
    requirements: ['Compte bancaire', 'RIB'],
  },

  virement_instantane: {
    id: 'virement_instantane',
    name: 'Virement instantané',
    emoji: '⚡',
    icon: AccountBalance,
    description: 'Virement bancaire instantané (disponible 24h/24)',
    available: true,
    recommended: true,
    category: 'bank_transfer',
    processingTime: 'Moins de 10 secondes',
    fees: 'Petits frais selon banque',
    security: 'Très sécurisé',
    requirements: ['Banque compatible virement instantané'],
  },

  // Paiements différés
  payez_en_3x: {
    id: 'payez_en_3x',
    name: 'Payer en 3x sans frais',
    emoji: '📊',
    icon: Receipt,
    description: 'Répartissez votre paiement en 3 mensualités sans frais',
    available: true,
    recommended: true,
    category: 'installments',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Sécurisé',
    requirements: ['Montant minimum 100€', 'Vérification crédit'],
  },

  payez_en_4x: {
    id: 'payez_en_4x',
    name: 'Payer en 4x sans frais',
    emoji: '📈',
    icon: Receipt,
    description: 'Répartissez votre paiement en 4 mensualités sans frais',
    available: true,
    recommended: false,
    category: 'installments',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Sécurisé',
    requirements: ['Montant minimum 150€', 'Vérification crédit'],
  },

  // Crypto-monnaies
  bitcoin: {
    id: 'bitcoin',
    name: 'Bitcoin',
    emoji: '₿',
    icon: CurrencyBitcoin,
    description: 'Paiement en Bitcoin via portefeuille crypto',
    available: true,
    recommended: false,
    category: 'cryptocurrency',
    processingTime: '10-60 minutes',
    fees: 'Frais de réseau variables',
    security: 'Très sécurisé',
    requirements: ['Portefeuille Bitcoin'],
  },

  ethereum: {
    id: 'ethereum',
    name: 'Ethereum',
    emoji: '⟠',
    icon: CurrencyBitcoin,
    description: 'Paiement en Ethereum via portefeuille crypto',
    available: true,
    recommended: false,
    category: 'cryptocurrency',
    processingTime: '2-5 minutes',
    fees: 'Frais de gas variables',
    security: 'Très sécurisé',
    requirements: ['Portefeuille Ethereum'],
  },

  // Paiements physiques
  especes: {
    id: 'especes',
    name: 'Espèces',
    emoji: '💰',
    icon: LocalAtm,
    description: 'Paiement en espèces à la récupération du véhicule',
    available: true,
    recommended: false,
    category: 'cash',
    processingTime: 'À la livraison',
    fees: 'Aucuns frais',
    security: 'Modéré',
    requirements: ['Récupération en personne', 'Acompte requis'],
  },

  tpe: {
    id: 'tpe',
    name: 'TPE (Terminal de Paiement)',
    emoji: '💳',
    icon: CreditCard,
    description: 'Paiement par carte via terminal de paiement électronique',
    available: true,
    recommended: true,
    category: 'cards',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Très sécurisé',
    requirements: ['Carte bancaire', 'Code PIN'],
  },

  cheque: {
    id: 'cheque',
    name: 'Chèque',
    emoji: '📝',
    icon: Receipt,
    description: 'Paiement par chèque bancaire (délai d\'encaissement)',
    available: true,
    recommended: false,
    category: 'check',
    processingTime: '3-7 jours ouvrés',
    fees: 'Aucuns frais',
    security: 'Modéré',
    requirements: ['Chèque bancaire', 'Pièce d\'identité'],
  },

  // Cartes cadeaux et bons
  carte_cadeau: {
    id: 'carte_cadeau',
    name: 'Carte cadeau',
    emoji: '🎁',
    icon: StoreMallDirectory,
    description: 'Utiliser votre carte cadeau ou bon d\'achat',
    available: true,
    recommended: false,
    category: 'vouchers',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Sécurisé',
    requirements: ['Code de carte cadeau valide'],
  },

  // Autres moyens de paiement
  klarna: {
    id: 'klarna',
    name: 'Klarna',
    emoji: '🛍️',
    icon: Payment,
    description: 'Achetez maintenant, payez plus tard avec Klarna',
    available: true,
    recommended: true,
    category: 'buy_now_pay_later',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais si payé à temps',
    security: 'Sécurisé',
    requirements: ['Vérification Klarna'],
  },

  lydia: {
    id: 'lydia',
    name: 'Lydia',
    emoji: '💜',
    icon: Payment,
    description: 'Paiement mobile français simple et rapide',
    available: true,
    recommended: true,
    category: 'mobile_payment',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Sécurisé',
    requirements: ['Application Lydia'],
  },

  payconiq: {
    id: 'payconiq',
    name: 'Payconiq',
    emoji: '📱',
    icon: QrCode,
    description: 'Paiement par QR code avec l\'app Payconiq',
    available: true,
    recommended: false,
    category: 'qr_payment',
    processingTime: 'Immédiat',
    fees: 'Aucuns frais',
    security: 'Sécurisé',
    requirements: ['Application Payconiq'],
  },
};

// Catégories de paiement
export const PAYMENT_CATEGORIES = {
  cards: {
    name: 'Cartes bancaires',
    emoji: '💳',
    description: 'Paiements par carte de crédit ou débit',
  },
  digital_wallets: {
    name: 'Portefeuilles numériques',
    emoji: '📱',
    description: 'Paiements via applications mobiles',
  },
  bank_transfer: {
    name: 'Virements bancaires',
    emoji: '🏦',
    description: 'Virements et transferts bancaires',
  },
  installments: {
    name: 'Paiements échelonnés',
    emoji: '📊',
    description: 'Paiements en plusieurs fois',
  },
  cryptocurrency: {
    name: 'Crypto-monnaies',
    emoji: '₿',
    description: 'Paiements en monnaies numériques',
  },
  cash: {
    name: 'Espèces',
    emoji: '💰',
    description: 'Paiement en liquide',
  },
  check: {
    name: 'Chèques',
    emoji: '📝',
    description: 'Paiements par chèque bancaire',
  },
  vouchers: {
    name: 'Bons et cartes cadeaux',
    emoji: '🎁',
    description: 'Cartes cadeaux et bons d\'achat',
  },
  buy_now_pay_later: {
    name: 'Achetez maintenant, payez plus tard',
    emoji: '🛍️',
    description: 'Services de paiement différé',
  },
  mobile_payment: {
    name: 'Paiements mobiles',
    emoji: '📲',
    description: 'Applications de paiement mobile françaises',
  },
  qr_payment: {
    name: 'Paiements par QR code',
    emoji: '📱',
    description: 'Paiements en scannant un QR code',
  },
};

// Fonctions utilitaires
export const getPaymentMethod = (id) => {
  return PAYMENT_METHODS[id] || null;
};

export const getAvailablePaymentMethods = () => {
  return Object.values(PAYMENT_METHODS).filter(method => method.available);
};

export const getRecommendedPaymentMethods = () => {
  return Object.values(PAYMENT_METHODS).filter(method => method.available && method.recommended);
};

export const getPaymentMethodsByCategory = (categoryId) => {
  return Object.values(PAYMENT_METHODS).filter(method => method.category === categoryId && method.available);
};

export const getAllCategories = () => {
  return Object.keys(PAYMENT_CATEGORIES).map(key => ({
    id: key,
    ...PAYMENT_CATEGORIES[key]
  }));
};

export const getPaymentMethodsGroupedByCategory = () => {
  const grouped = {};
  Object.keys(PAYMENT_CATEGORIES).forEach(categoryId => {
    grouped[categoryId] = {
      ...PAYMENT_CATEGORIES[categoryId],
      methods: getPaymentMethodsByCategory(categoryId)
    };
  });
  return grouped;
};

export const formatPaymentMethodDisplay = (methodId) => {
  const method = getPaymentMethod(methodId);
  if (!method) return methodId;
  return `${method.emoji} ${method.name}`;
};

export const getPaymentMethodIcon = (methodId) => {
  const method = getPaymentMethod(methodId);
  return method ? method.icon : Payment;
};

// Validation des méthodes de paiement selon le contexte
export const getValidPaymentMethods = (context = {}) => {
  const { 
    amount = 0, 
    deliveryType = 'agence', 
    userLocation = 'FR',
    deviceType = 'web',
    userAge = 25,
    isFirstTime = false 
  } = context;

  return Object.values(PAYMENT_METHODS).filter(method => {
    if (!method.available) return false;

    // Si PayPal n'est pas configuré côté client, le masquer
    if (method.id === 'paypal' && !import.meta.env.VITE_PAYPAL_CLIENT_ID) {
      return false;
    }

    // Filtres basés sur le montant
    if (method.id === 'payez_en_3x' && amount < 100) return false;
    if (method.id === 'payez_en_4x' && amount < 150) return false;
    if (method.category === 'installments' && amount < 50) return false;

    // Filtres basés sur le type de livraison
    if (method.id === 'especes' && deliveryType !== 'agence' && deliveryType !== 'domicile') return false;

    // Filtres basés sur l'appareil/plateforme
    if (method.id === 'apple_pay') {
      // Détection basique du navigateur/appareil
      const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
      if (!userAgent.includes('Mac') && !userAgent.includes('iPhone') && !userAgent.includes('iPad')) {
        return false;
      }
    }
    
    if (method.id === 'samsung_pay') {
      const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
      if (!userAgent.includes('Android') || !userAgent.includes('Samsung')) {
        return false;
      }
    }

    // Filtres basés sur l'âge (pour les paiements différés)
    if (method.category === 'installments' && userAge < 18) return false;
    if (method.category === 'cryptocurrency' && userAge < 18) return false;

    // Pour les nouveaux utilisateurs, privilégier les méthodes simples
    if (isFirstTime && method.category === 'cryptocurrency') return false;

    return true;
  }).sort((a, b) => {
    // Tri par priorité : recommandé > disponibilité > nom
    if (a.recommended && !b.recommended) return -1;
    if (!a.recommended && b.recommended) return 1;
    return a.name.localeCompare(b.name);
  });
};

// Obtenir le mode de paiement par défaut recommandé
export const getDefaultPaymentMethod = (context = {}) => {
  const validMethods = getValidPaymentMethods(context);
  
  // Priorité : carte bancaire > PayPal > virement instantané > autres recommandés > premier disponible
  const priorities = ['carte', 'paypal', 'virement_instantane'];
  
  for (const methodId of priorities) {
    const method = validMethods.find(m => m.id === methodId);
    if (method && method.recommended) return method.id;
  }
  
  // Sinon, prendre le premier recommandé
  const firstRecommended = validMethods.find(m => m.recommended);
  if (firstRecommended) return firstRecommended.id;
  
  // Sinon, prendre le premier disponible
  return validMethods.length > 0 ? validMethods[0].id : 'carte';
};

export default {
  PAYMENT_METHODS,
  PAYMENT_CATEGORIES,
  getPaymentMethod,
  getAvailablePaymentMethods,
  getRecommendedPaymentMethods,
  getPaymentMethodsByCategory,
  getAllCategories,
  getPaymentMethodsGroupedByCategory,
  formatPaymentMethodDisplay,
  getPaymentMethodIcon,
  getValidPaymentMethods,
  getDefaultPaymentMethod,
}; 