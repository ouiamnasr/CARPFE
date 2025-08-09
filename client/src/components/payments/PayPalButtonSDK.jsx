import React, { useEffect, useRef, useState } from 'react';
import axios from '../../utils/axiosConfig';

const PayPalButtonSDK = ({ 
  amount, 
  currency = 'EUR', 
  reservationId, 
  onSuccess, 
  onError, 
  onCancel 
}) => {
  const paypalRef = useRef();
  const [isSDKLoaded, setIsSDKLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;

  useEffect(() => {
    // Vérifier si le SDK PayPal est disponible
    if (!CLIENT_ID) {
      setError('PayPal Client ID non configuré');
      return;
    }

    // Charger le SDK PayPal
    const loadPayPalSDK = () => {
      if (window.paypal) {
        setIsSDKLoaded(true);
        renderPayPalButton();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${CLIENT_ID}&currency=${currency}&locale=fr_FR`;
      script.async = true;
      
      script.onload = () => {
        console.log('✅ [PAYPAL-SDK] SDK chargé');
        setIsSDKLoaded(true);
        renderPayPalButton();
      };
      
      script.onerror = () => {
        console.error('❌ [PAYPAL-SDK] Erreur chargement SDK');
        setError('Erreur lors du chargement du SDK PayPal');
      };

      document.body.appendChild(script);
    };

    const renderPayPalButton = () => {
      if (!window.paypal || !paypalRef.current) return;

      // Nettoyer le conteneur
      paypalRef.current.innerHTML = '';

      window.paypal.Buttons({
        style: {
          layout: 'vertical',
          color: 'blue',
          shape: 'rect',
          label: 'paypal',
          height: 50
        },

        // Créer l'order côté backend
        createOrder: async () => {
          try {
            setIsLoading(true);
            console.log('🅿️ [PAYPAL-BUTTON] Création order...', { amount, currency, reservationId });

            const response = await axios.post('/paypal/create-paypal-order', {
              amount: parseFloat(amount),
              currency,
              reservationId
            });

            const { orderId } = response.data.data;
            console.log('✅ [PAYPAL-BUTTON] Order créé:', orderId);
            
            return orderId;

          } catch (error) {
            console.error('❌ [PAYPAL-BUTTON] Erreur création order:', error);
            setError('Erreur lors de la création de la commande PayPal');
            if (onError) onError(error);
            throw error;
          } finally {
            setIsLoading(false);
          }
        },

        // Approuver le paiement (redirection vers PayPal)
        onApprove: async (data, actions) => {
          try {
            setIsLoading(true);
            console.log('🅿️ [PAYPAL-BUTTON] Paiement approuvé:', data.orderID);

            // Capturer le paiement côté backend
            const response = await axios.post('/paypal/capture-paypal-order', {
              orderId: data.orderID,
              reservationId
            });

            const captureData = response.data.data;
            console.log('✅ [PAYPAL-BUTTON] Paiement capturé:', captureData);

            if (onSuccess) {
              onSuccess({
                orderId: data.orderID,
                ...captureData
              });
            }

          } catch (error) {
            console.error('❌ [PAYPAL-BUTTON] Erreur capture:', error);
            setError('Erreur lors de la finalisation du paiement');
            if (onError) onError(error);
          } finally {
            setIsLoading(false);
          }
        },

        // Annulation
        onCancel: (data) => {
          console.log('⚠️ [PAYPAL-BUTTON] Paiement annulé:', data.orderID);
          if (onCancel) onCancel(data);
        },

        // Erreur
        onError: (err) => {
          console.error('❌ [PAYPAL-BUTTON] Erreur PayPal:', err);
          setError('Erreur PayPal');
          if (onError) onError(err);
        }

      }).render(paypalRef.current);
    };

    loadPayPalSDK();

    // Cleanup
    return () => {
      if (paypalRef.current) {
        paypalRef.current.innerHTML = '';
      }
    };
  }, [amount, currency, reservationId, CLIENT_ID]);

  if (!CLIENT_ID) {
    return (
      <div className="paypal-error">
        <p>❌ PayPal non configuré</p>
        <p>Veuillez configurer VITE_PAYPAL_CLIENT_ID</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="paypal-error">
        <p>❌ {error}</p>
        <button onClick={() => setError(null)}>Réessayer</button>
      </div>
    );
  }

  return (
    <div className="paypal-button-container">
      {isLoading && (
        <div className="paypal-loading">
          <p>🔄 Traitement du paiement PayPal...</p>
        </div>
      )}
      
      {!isSDKLoaded && !error && (
        <div className="paypal-loading">
          <p>⏳ Chargement PayPal...</p>
        </div>
      )}

      <div 
        ref={paypalRef}
        style={{ 
          minHeight: '50px',
          opacity: isLoading ? 0.5 : 1 
        }}
      />
      
      <style jsx>{`
        .paypal-button-container {
          width: 100%;
          max-width: 400px;
          margin: 0 auto;
        }
        
        .paypal-loading {
          text-align: center;
          padding: 20px;
          color: #666;
        }
        
        .paypal-error {
          text-align: center;
          padding: 20px;
          background: #ffe6e6;
          border: 1px solid #ffb3b3;
          border-radius: 8px;
          color: #d00;
        }
        
        .paypal-error button {
          background: #007cba;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          margin-top: 10px;
        }
      `}</style>
    </div>
  );
};

export default PayPalButtonSDK; 