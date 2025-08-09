import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Box, CircularProgress, Alert, Typography, Button } from '@mui/material';
import { paymentService } from '../../services/api.service';

const PayPalButtonFixed = ({ 
  reservation, 
  onSuccess, 
  onError, 
  onCancel,
  disabled = false 
}) => {
  const paypalRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [buttonRendered, setButtonRendered] = useState(false);
  const [isDestroyed, setIsDestroyed] = useState(false);
  
  // Référence pour éviter les nettoyages multiples
  const cleanupRef = useRef(false);
  const scriptRef = useRef(null);
  const buttonsRef = useRef(null);

  // Fonction de nettoyage sécurisée
  const cleanup = useCallback(() => {
    if (cleanupRef.current) return;
    cleanupRef.current = true;
    
    try {
      // Nettoyer le bouton PayPal existant
      if (buttonsRef.current && typeof buttonsRef.current.close === 'function') {
        buttonsRef.current.close();
        buttonsRef.current = null;
      }
      
      // Nettoyer le conteneur
      if (paypalRef.current) {
        paypalRef.current.innerHTML = '';
      }
      
      setButtonRendered(false);
    } catch (err) {
      console.warn('⚠️ [PAYPAL-FIXED] Erreur lors du nettoyage:', err);
    }
  }, []);

  // Charger le SDK PayPal avec protection contre les doublons
  const loadPayPalSDK = useCallback(() => {
    // Ne pas recharger si déjà en cours ou chargé
    if (window.paypal || scriptRef.current) {
      if (window.paypal) {
        console.log('✅ [PAYPAL-FIXED] SDK déjà chargé');
        setSdkLoaded(true);
        setLoading(false);
      }
      return;
    }

    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
    
    if (!clientId) {
      console.error('❌ [PAYPAL-FIXED] VITE_PAYPAL_CLIENT_ID manquant dans .env');
      setError('Configuration PayPal manquante. Vérifiez le fichier client/.env');
      setLoading(false);
      return;
    }

    console.log('🔄 [PAYPAL-FIXED] Chargement SDK avec Client ID:', clientId.substring(0, 10) + '...');

    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=CAD&locale=fr_CA&intent=capture&components=buttons`;
    script.async = true;
    scriptRef.current = script;
    
    script.onload = () => {
      if (isDestroyed) return;
      
      console.log('✅ [PAYPAL-FIXED] SDK PayPal chargé avec succès');
      setSdkLoaded(true);
      setLoading(false);
      setError('');
    };
    
    script.onerror = () => {
      if (isDestroyed) return;
      
      console.error('❌ [PAYPAL-FIXED] Erreur chargement SDK');
      setError('PayPal temporairement indisponible. Vérifiez votre bloqueur de publicité.');
      setLoading(false);
    };

    document.head.appendChild(script);
  }, [isDestroyed]);

  // Initialiser le bouton PayPal avec protection
  const initPayPalButton = useCallback(() => {
    if (!sdkLoaded || !window.paypal || !paypalRef.current || disabled || buttonRendered || isDestroyed) {
      return;
    }

    console.log('🔄 [PAYPAL-FIXED] Initialisation du bouton...');

    // Nettoyage préventif
    cleanup();
    
    // Attendre un peu pour éviter les conflits
    setTimeout(() => {
      if (isDestroyed || !paypalRef.current) return;
      
      try {
        const buttons = window.paypal.Buttons({
          style: {
            layout: 'vertical',
            color: 'blue',
            shape: 'rect',
            label: 'paypal',
            height: 50,
            tagline: false
          },

          createOrder: async (data, actions) => {
            try {
              const amount = reservation.montantTotal || reservation.totalPrice || 10.00;
              console.log('🔄 [PAYPAL-FIXED] Création order avec montant:', amount, 'CAD');
              
              return actions.order.create({
                purchase_units: [{
                  amount: {
                    currency_code: 'CAD',
                    value: amount.toFixed(2)
                  },
                  description: `Réservation CarPFE - ${reservation._id}`,
                  custom_id: `reservation_${reservation._id}`,
                  invoice_id: `INV-${reservation._id}-${Date.now()}`
                }]
              });
            } catch (error) {
              console.error('❌ [PAYPAL-FIXED] Erreur création order:', error);
              setError('Erreur lors de la création de l\'order PayPal');
              throw error;
            }
          },

          onApprove: async (data, actions) => {
            try {
              console.log('🅿️ [PAYPAL-FIXED] Approbation reçue, capture en cours...', data.orderID);
              
              const details = await actions.order.capture();
              console.log('✅ [PAYPAL-FIXED] Paiement capturé:', details);
              
              // Essayer d'informer le backend
              try {
                const response = await paymentService.capturePayPalTransaction(data.orderID, {
                  reservationId: reservation._id,
                  paypalDetails: details
                });

                if (response.data.success) {
                  console.log('✅ [PAYPAL-FIXED] Backend notifié avec succès');
                  
                  if (onSuccess) {
                    onSuccess({
                      orderID: data.orderID,
                      paymentID: details.id,
                      details: {
                        transactionId: details.id,
                        amount: details.purchase_units[0].payments.captures[0].amount.value,
                        currency: details.purchase_units[0].payments.captures[0].amount.currency_code,
                        status: 'completed',
                        paypalDetails: details,
                        backendConfirmed: true
                      }
                    });
                  }
                } else {
                  throw new Error(response.data.message || 'Erreur backend');
                }
              } catch (backendError) {
                console.warn('⚠️ [PAYPAL-FIXED] Erreur backend, mais paiement réussi:', backendError);
                
                // Succès côté PayPal même si le backend a échoué
                if (onSuccess) {
                  onSuccess({
                    orderID: data.orderID,
                    paymentID: details.id,
                    details: {
                      transactionId: details.id,
                      amount: details.purchase_units[0].payments.captures[0].amount.value,
                      currency: details.purchase_units[0].payments.captures[0].amount.currency_code,
                      status: 'completed',
                      paypalDetails: details,
                      backendConfirmed: false,
                      backendError: backendError.message
                    }
                  });
                }
              }
            } catch (error) {
              console.error('❌ [PAYPAL-FIXED] Erreur capture:', error);
              if (onError) {
                onError(error);
              }
            }
          },

          onCancel: (data) => {
            console.log('⚠️ [PAYPAL-FIXED] Paiement annulé par l\'utilisateur');
            if (onCancel) {
              onCancel(data);
            }
          },

          onError: (error) => {
            console.error('❌ [PAYPAL-FIXED] Erreur PayPal:', error);
            
            let errorMessage = 'Une erreur est survenue avec PayPal.';
            if (error.message && error.message.includes('blocked')) {
              errorMessage = 'PayPal est bloqué par votre navigateur. Désactivez votre bloqueur de publicité.';
            }
            
            setError(errorMessage);
            
            if (onError) {
              onError(error);
            }
          }
        });

        // Rendre le bouton avec gestion d'erreur
        buttons.render(paypalRef.current).then(() => {
          if (isDestroyed) return;
          
          console.log('✅ [PAYPAL-FIXED] Bouton PayPal rendu avec succès !');
          setButtonRendered(true);
          buttonsRef.current = buttons;
          cleanupRef.current = false; // Réinitialiser le flag de nettoyage
          
        }).catch((renderError) => {
          if (isDestroyed) return;
          
          console.error('❌ [PAYPAL-FIXED] Erreur rendu bouton:', renderError);
          
          // Gestion spécifique de l'erreur "zoid destroyed"
          if (renderError.message && renderError.message.includes('zoid destroyed')) {
            setError('Erreur de chargement PayPal. Rechargement en cours...');
            
            // Réessayer après un délai
            setTimeout(() => {
              if (!isDestroyed) {
                setButtonRendered(false);
                setError('');
                initPayPalButton();
              }
            }, 2000);
          } else {
            setError('Impossible de charger le bouton PayPal');
          }
        });

      } catch (initError) {
        console.error('❌ [PAYPAL-FIXED] Erreur initialisation:', initError);
        setError('Erreur lors de l\'initialisation PayPal');
      }
    }, 100);
  }, [sdkLoaded, disabled, buttonRendered, isDestroyed, reservation, onSuccess, onError, onCancel, cleanup]);

  // Effet pour charger le SDK
  useEffect(() => {
    loadPayPalSDK();
    
    return () => {
      setIsDestroyed(true);
    };
  }, [loadPayPalSDK]);

  // Effet pour initialiser le bouton
  useEffect(() => {
    if (sdkLoaded && !buttonRendered && !isDestroyed) {
      initPayPalButton();
    }
  }, [sdkLoaded, buttonRendered, isDestroyed, initPayPalButton]);

  // Nettoyage au démontage
  useEffect(() => {
    return () => {
      setIsDestroyed(true);
      cleanup();
      
      // Nettoyer le script si nécessaire
      if (scriptRef.current && document.head.contains(scriptRef.current)) {
        document.head.removeChild(scriptRef.current);
        scriptRef.current = null;
      }
    };
  }, [cleanup]);

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        p: 3,
        bgcolor: '#f8f9fa',
        borderRadius: 2,
        border: '1px solid #e0e0e0'
      }}>
        <CircularProgress size={24} sx={{ mb: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Chargement de PayPal...
        </Typography>
        <Typography variant="caption" sx={{ mt: 1, textAlign: 'center' }}>
          Protection contre les erreurs de cycle de vie activée
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        
        <Box sx={{ 
          mt: 2,
          p: 3,
          bgcolor: '#f8f9fa',
          borderRadius: 2,
          border: '1px solid #e0e0e0'
        }}>
          <Button
            variant="contained"
            fullWidth
            sx={{
              bgcolor: '#0070BA',
              '&:hover': { bgcolor: '#005ea6' },
              py: 1.5,
              mb: 2,
            }}
            onClick={() => {
              setError('');
              setLoading(true);
              setSdkLoaded(false);
              setButtonRendered(false);
              cleanupRef.current = false;
              loadPayPalSDK();
            }}
          >
            🔄 Réessayer PayPal
          </Button>
          
          <Button
            variant="outlined"
            fullWidth
            sx={{ mt: 1 }}
            onClick={() => {
              if (onSuccess) {
                onSuccess({
                  orderID: `demo_order_${Date.now()}`,
                  paymentID: `demo_payment_${Date.now()}`,
                  details: {
                    transactionId: `demo_paypal_${Date.now()}`,
                    amount: reservation.montantTotal || reservation.totalPrice || 10.00,
                    currency: 'CAD',
                    status: 'completed',
                    simulation: true
                  }
                });
              }
            }}
          >
            💳 Simuler paiement PayPal - {(reservation.montantTotal || reservation.totalPrice || 10.00).toFixed(2)} CAD
          </Button>
          
          <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 1, color: '#856404' }}>
            Mode démonstration - Paiement simulé
          </Typography>
        </Box>
      </Box>
    );
  }

  if (!sdkLoaded) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        <Typography variant="body2">
          Configuration PayPal en cours... Vous pouvez utiliser une autre méthode de paiement.
        </Typography>
      </Alert>
    );
  }

  return (
    <Box sx={{ 
      mt: 2,
      p: 3,
      bgcolor: '#f8f9fa',
      borderRadius: 2,
      border: '1px solid #e0e0e0'
    }}>
      <Typography variant="h6" sx={{ mb: 2, textAlign: 'center', color: '#0070BA', fontWeight: 'bold' }}>
        💳 PayPal Express Checkout
      </Typography>
      
      <Typography variant="body2" sx={{ textAlign: 'center', mb: 2, color: 'text.secondary' }}>
        Montant: <strong>{(reservation.montantTotal || reservation.totalPrice || 10.00).toFixed(2)} CAD</strong>
      </Typography>

      <Alert severity="success" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>✅ PayPal configuré :</strong><br/>
          • Client ID: {import.meta.env.VITE_PAYPAL_CLIENT_ID?.substring(0, 20)}...<br/>
          • Mode: Sandbox (test)<br/>
          • Devise: CAD<br/>
          • Protection anti-zoid activée
        </Typography>
      </Alert>
      
      {/* Conteneur pour le bouton PayPal */}
      <Box 
        ref={paypalRef} 
        sx={{ 
          minHeight: 50,
          display: 'flex',
          justifyContent: 'center',
          '& .paypal-buttons': {
            marginBottom: 0
          }
        }} 
      />
      
      <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 2, color: 'text.secondary' }}>
        🔒 Paiement sécurisé avec protection PayPal
      </Typography>
    </Box>
  );
};

export default PayPalButtonFixed; 