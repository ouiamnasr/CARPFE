const axios = require('axios');

class PayPalService {
  constructor() {
    this.clientId = process.env.PAYPAL_CLIENT_ID;
    this.clientSecret = process.env.PAYPAL_CLIENT_SECRET;
    this.mode = process.env.PAYPAL_MODE || 'sandbox'; // sandbox ou live
    this.baseURL = this.mode === 'sandbox' 
      ? 'https://api.sandbox.paypal.com' 
      : 'https://api.paypal.com';
    
    // Vérifier la configuration
    if (!this.clientId || !this.clientSecret) {
      console.warn('⚠️ [PAYPAL] Configuration PayPal manquante - mode simulation activé');
      this.enabled = false;
    } else {
      this.enabled = true;
      console.log(`✅ [PAYPAL] Service PayPal initialisé en mode ${this.mode}`);
    }
  }

  // Obtenir un token d'accès PayPal
  async getAccessToken() {
    if (!this.enabled) {
      throw new Error('PayPal non configuré');
    }

    try {
      const auth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
      
      const response = await axios.post(`${this.baseURL}/v1/oauth2/token`, 
        'grant_type=client_credentials', 
        {
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      return response.data.access_token;
    } catch (error) {
      console.error('❌ [PAYPAL] Erreur obtention token:', error.response?.data || error.message);
      throw new Error('Impossible d\'obtenir le token PayPal');
    }
  }

  // Créer un order PayPal
  async createOrder(amount, currency = 'EUR', metadata = {}) {
    if (!this.enabled) {
      return this.simulateCreateOrder(amount, currency, metadata);
    }

    try {
      const accessToken = await this.getAccessToken();
      
      const orderData = {
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: currency,
            value: amount.toFixed(2)
          },
          description: `Réservation CARPFE - ${metadata.reservationId || 'N/A'}`,
          custom_id: metadata.reservationId,
          invoice_id: metadata.invoiceId || `INV-${Date.now()}`,
        }],
        application_context: {
          return_url: `${process.env.CLIENT_URL}/payment-complete?source=paypal`,
          cancel_url: `${process.env.CLIENT_URL}/payment?cancelled=true`,
          brand_name: 'CARPFE',
          locale: 'fr-FR',
          landing_page: 'BILLING',
          shipping_preference: 'NO_SHIPPING',
          user_action: 'PAY_NOW'
        }
      };

      const response = await axios.post(`${this.baseURL}/v2/checkout/orders`, orderData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
          'PayPal-Request-Id': `REQ-${Date.now()}`,
        }
      });

      console.log('✅ [PAYPAL] Order créé:', response.data.id);
      
      return {
        orderId: response.data.id,
        status: response.data.status,
        approvalUrl: response.data.links.find(link => link.rel === 'approve')?.href,
        captureUrl: response.data.links.find(link => link.rel === 'capture')?.href,
        details: response.data
      };

    } catch (error) {
      console.error('❌ [PAYPAL] Erreur création order:', error.response?.data || error.message);
      throw new Error(`Erreur PayPal: ${error.response?.data?.message || error.message}`);
    }
  }

  // Capturer un paiement PayPal
  async captureOrder(orderId) {
    if (!this.enabled) {
      return this.simulateCaptureOrder(orderId);
    }

    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.baseURL}/v2/checkout/orders/${orderId}/capture`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
            'PayPal-Request-Id': `CAP-${Date.now()}`,
          }
        }
      );

      console.log('✅ [PAYPAL] Paiement capturé:', orderId);
      
      const capture = response.data.purchase_units[0].payments.captures[0];
      
      return {
        orderId: response.data.id,
        captureId: capture.id,
        status: capture.status,
        amount: capture.amount.value,
        currency: capture.amount.currency_code,
        transactionId: capture.id,
        payerId: response.data.payer?.payer_id,
        payerEmail: response.data.payer?.email_address,
        details: response.data
      };

    } catch (error) {
      console.error('❌ [PAYPAL] Erreur capture order:', error.response?.data || error.message);
      throw new Error(`Erreur capture PayPal: ${error.response?.data?.message || error.message}`);
    }
  }

  // Obtenir les détails d'un order
  async getOrderDetails(orderId) {
    if (!this.enabled) {
      return this.simulateGetOrderDetails(orderId);
    }

    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.get(`${this.baseURL}/v2/checkout/orders/${orderId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        }
      });

      return response.data;

    } catch (error) {
      console.error('❌ [PAYPAL] Erreur récupération order:', error.response?.data || error.message);
      throw new Error(`Erreur récupération PayPal: ${error.response?.data?.message || error.message}`);
    }
  }

  // Rembourser un paiement
  async refundCapture(captureId, amount, currency = 'EUR', reason = 'Remboursement CARPFE') {
    if (!this.enabled) {
      return this.simulateRefund(captureId, amount, currency, reason);
    }

    try {
      const accessToken = await this.getAccessToken();
      
      const refundData = {
        amount: {
          value: amount.toFixed(2),
          currency_code: currency
        },
        note_to_payer: reason
      };

      const response = await axios.post(
        `${this.baseURL}/v2/payments/captures/${captureId}/refund`,
        refundData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
            'PayPal-Request-Id': `REF-${Date.now()}`,
          }
        }
      );

      console.log('✅ [PAYPAL] Remboursement effectué:', response.data.id);
      
      return {
        refundId: response.data.id,
        status: response.data.status,
        amount: response.data.amount.value,
        currency: response.data.amount.currency_code,
        details: response.data
      };

    } catch (error) {
      console.error('❌ [PAYPAL] Erreur remboursement:', error.response?.data || error.message);
      throw new Error(`Erreur remboursement PayPal: ${error.response?.data?.message || error.message}`);
    }
  }

  // === MÉTHODES DE SIMULATION ===

  simulateCreateOrder(amount, currency, metadata) {
    console.log('🎭 [PAYPAL] Simulation création order');
    
    const orderId = `MOCK_ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      orderId,
      status: 'CREATED',
      approvalUrl: `https://sandbox.paypal.com/checkoutnow?token=${orderId}`,
      captureUrl: null,
      simulation: true,
      details: {
        id: orderId,
        status: 'CREATED',
        intent: 'CAPTURE',
        purchase_units: [{
          amount: { currency_code: currency, value: amount.toFixed(2) },
          custom_id: metadata.reservationId
        }]
      }
    };
  }

  simulateCaptureOrder(orderId) {
    console.log('🎭 [PAYPAL] Simulation capture order');
    
    const captureId = `MOCK_CAPTURE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      orderId,
      captureId,
      status: 'COMPLETED',
      amount: '100.00',
      currency: 'EUR',
      transactionId: captureId,
      payerId: `MOCK_PAYER_${Date.now()}`,
      payerEmail: 'test@paypal.com',
      simulation: true,
      details: {
        id: orderId,
        status: 'COMPLETED',
        payer: {
          payer_id: `MOCK_PAYER_${Date.now()}`,
          email_address: 'test@paypal.com'
        }
      }
    };
  }

  simulateGetOrderDetails(orderId) {
    console.log('🎭 [PAYPAL] Simulation détails order');
    
    return {
      id: orderId,
      status: 'APPROVED',
      intent: 'CAPTURE',
      simulation: true,
      purchase_units: [{
        amount: { currency_code: 'EUR', value: '100.00' }
      }],
      payer: {
        payer_id: `MOCK_PAYER_${Date.now()}`,
        email_address: 'test@paypal.com'
      }
    };
  }

  // Capturer un order PayPal
  async captureOrder(orderId) {
    if (!this.enabled) {
      throw new Error('PayPal non configuré');
    }

    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.baseURL}/v2/checkout/orders/${orderId}/capture`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );

      console.log('✅ [PAYPAL] Order capturé:', orderId);

      const captureData = response.data;
      const captureDetails = captureData.purchase_units[0].payments.captures[0];

      return {
        transactionId: captureDetails.id,
        status: captureDetails.status,
        amount: parseFloat(captureDetails.amount.value),
        currency: captureDetails.amount.currency_code,
        payerInfo: {
          payerId: captureData.payer.payer_id,
          email: captureData.payer.email_address,
          name: captureData.payer.name
        },
        orderDetails: captureData
      };

    } catch (error) {
      console.error('❌ [PAYPAL] Erreur capture order:', error.response?.data || error.message);
      throw new Error('Erreur lors de la capture du paiement PayPal');
    }
  }

  simulateRefund(captureId, amount, currency, reason) {
    console.log('🎭 [PAYPAL] Simulation remboursement');
    
    const refundId = `MOCK_REFUND_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      refundId,
      status: 'COMPLETED',
      amount: amount.toFixed(2),
      currency,
      simulation: true,
      details: {
        id: refundId,
        status: 'COMPLETED',
        amount: { currency_code: currency, value: amount.toFixed(2) }
      }
    };
  }

  // Vérifier si PayPal est configuré
  isEnabled() {
    return this.enabled;
  }

  // Obtenir le mode actuel
  getMode() {
    return this.mode;
  }
}

module.exports = new PayPalService(); 