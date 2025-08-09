import React, { useEffect, useRef, useState } from 'react';
import { Box, CircularProgress, Alert, Typography, Button } from '@mui/material';
import { paymentService } from '../../services/api.service';
import PayPalErrorInfo from './PayPalErrorInfo';

const PayPalButton = ({ 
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
  const [retryCount, setRetryCount] = useState(0);

  // Charger le SDK PayPal
  useEffect(() => {
    const loadPayPalSDK = () => {
      // Vérifier si le SDK est déjà chargé
      if (window.paypal) {
        console.log('✅ [PAYPAL] SDK PayPal déjà chargé');
        setSdkLoaded(true);
        setLoading(false);
        return;
      }

      // Charger le SDK PayPal avec la configuration correcte
      const script = document.createElement('script');
      
      // Utiliser le Client ID depuis les variables d'environnement
      const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
      
      if (!clientId) {
        console.error('❌ [PAYPAL] Client ID manquant dans les variables d\'environnement');
        setError('Configuration PayPal manquante. Vérifiez le fichier .env');
        setLoading(false);
        return;
      }

      console.log('🔄 [PAYPAL] Chargement SDK avec Client ID:', clientId.substring(0, 10) + '...');
      
      // Configuration optimisée pour le sandbox avec votre compte  
      script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=CAD&locale=fr_CA&intent=capture&components=buttons`;
      script.async = true;
      
      script.onload = () => {
        console.log('✅ [PAYPAL] SDK PayPal chargé avec succès');
        setSdkLoaded(true);
        setLoading(false);
        setError(''); // Effacer les erreurs précédentes
      };
      
      script.onerror = (err) => {
        console.error('❌ [PAYPAL] Erreur chargement SDK:', err);
        setError('PayPal temporairement indisponible. Veuillez réessayer.');
        setLoading(false);
      };

      document.body.appendChild(script);

      // Cleanup
      return () => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      };
    };

    loadPayPalSDK();
  }, []);

  // Initialiser le bouton PayPal quand le SDK est chargé
  useEffect(() => {
    if (!sdkLoaded || !window.paypal || !paypalRef.current || disabled) {
      return;
    }

    console.log('🔄 [PAYPAL] Initialisation du bouton...');

    // Nettoyer le conteneur précédent
    paypalRef.current.innerHTML = '';

    const paypalButtons = window.paypal.Buttons({
      style: {
        layout: 'vertical',
        color: 'blue',
        shape: 'rect',
        label: 'paypal',
        height: 40,
        tagline: false
      },

      // Créer l'order PayPal avec montant dynamique
      createOrder: async (data, actions) => {
        try {
          const amount = reservation.montantTotal || reservation.totalPrice || 10.00;
          console.log('🔄 [PAYPAL] Création de l\'order...', {
            reservationId: reservation._id,
            amount: amount,
            currency: 'CAD',
            clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID?.substring(0, 10) + '...'
          });

          // Créer directement l'order PayPal avec le montant dynamique
          const order = await actions.order.create({
            purchase_units: [{
              amount: {
                currency_code: 'CAD',
                value: amount.toFixed(2)
              },
              description: `Réservation NasCar - ${reservation._id}`,
              custom_id: reservation._id,
              invoice_id: `INV-${reservation._id}-${Date.now()}`,
              // Ajouter des métadonnées pour le diagnostic
              soft_descriptor: 'NasCar Rental',
              payment_instruction: {
                store_in_vault: false
              }
            }]
          });

          console.log('✅ [PAYPAL] Order créé:', order);
          return order;
        } catch (error) {
          console.error('❌ [PAYPAL] Erreur création order:', error);
          
          // Diagnostic détaillé de l'erreur
          if (error.details && error.details.length > 0) {
            console.error('🔍 [PAYPAL] Détails de l\'erreur:', error.details);
            error.details.forEach(detail => {
              console.error(`  - ${detail.issue}: ${detail.description}`);
            });
          }
          
          setError(`Erreur lors de la création de l'order PayPal: ${error.message}`);
          throw error;
        }
      },

      // Approuver et capturer le paiement
      onApprove: async (data, actions) => {
        try {
          console.log('🅿️ [PAYPAL] Approbation reçue, capture en cours...', data.orderID);
          
          // Capturer le paiement avec PayPal SDK
          const details = await actions.order.capture();
          console.log('✅ [PAYPAL] Capture réussie:', details);
          
          // Informer le backend de la capture
          try {
            const response = await paymentService.capturePayPalTransaction(data.orderID, {
              reservationId: reservation._id,
              paypalDetails: details
            });

            if (response.data.success) {
              console.log('✅ [PAYPAL] Backend notifié avec succès');
              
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
              throw new Error(response.data.message || 'Erreur backend lors de la capture');
            }
          } catch (backendError) {
            console.warn('⚠️ [PAYPAL] Backend non disponible, utilisation des données PayPal:', backendError);
            
            // Si le backend n'est pas disponible, utiliser les données PayPal directement
            if (onSuccess) {
              onSuccess({
                orderID: data.orderID,
                paymentID: details.id,
                details: {
                  transactionId: details.id,
                  amount: details.purchase_units[0].payments.captures[0].amount.value,
                  currency: details.purchase_units[0].payments.captures[0].amount.currency_code,
                  status: 'completed',
                  simulation: true,
                  paypalDetails: details,
                  backendConfirmed: false
                }
              });
            }
          }
        } catch (error) {
          console.error('❌ [PAYPAL] Erreur capture:', error);
          
          const errorMessage = error.message || 'Erreur lors de la finalisation du paiement PayPal';
          setError(errorMessage);
          
          if (onError) {
            onError(error);
          }
        }
      },

      // Gestion de l'annulation
      onCancel: (data) => {
        console.log('⚠️ [PAYPAL] Paiement annulé par l\'utilisateur');
        if (onCancel) {
          onCancel(data);
        }
      },

      // Gestion des erreurs
      onError: (error) => {
        console.error('❌ [PAYPAL] Erreur PayPal:', error);
        
        // Analyser le type d'erreur
        let errorMessage = 'Une erreur est survenue avec PayPal. Veuillez réessayer.';
        
        if (error.message) {
          if (error.message.includes('RE9NRVNU') || error.message.includes('Things don\'t appear to be working')) {
            errorMessage = 'Problème temporaire PayPal sandbox. Essayez avec un autre compte sandbox ou rechargez la page.';
          } else if (error.message.includes('INSTRUMENT_DECLINED')) {
            errorMessage = 'Le mode de paiement a été refusé. Veuillez essayer une autre méthode.';
          } else if (error.message.includes('PAYER_ACCOUNT_RESTRICTED')) {
            errorMessage = 'Le compte PayPal est restreint. Veuillez utiliser un autre compte.';
          } else if (error.message.includes('PAYER_CANNOT_PAY')) {
            errorMessage = 'Ce compte ne peut pas effectuer ce paiement.';
          } else if (error.message.includes('PAYER_ACCOUNT_LOCKED_OR_CLOSED')) {
            errorMessage = 'Le compte PayPal est verrouillé ou fermé.';
          } else if (error.message.includes('PAYER_ACCOUNT_NOT_CONFIRMED')) {
            errorMessage = 'Le compte PayPal n\'est pas confirmé.';
          } else {
            errorMessage = `Erreur PayPal: ${error.message}`;
          }
        }
        
        setError(errorMessage);
        
        if (onError) {
          onError(error);
        }
      }
    });

    // Rendre le bouton PayPal dans le conteneur
    paypalButtons.render(paypalRef.current).catch(error => {
      console.error('❌ [PAYPAL] Erreur rendu bouton:', error);
      setError('Impossible de charger le bouton PayPal');
    });

    // Cleanup
    return () => {
      if (paypalRef.current) {
        paypalRef.current.innerHTML = '';
      }
    };
  }, [sdkLoaded, disabled, reservation, onSuccess, onError, onCancel]);

  // Fonction de retry
  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
    setError('');
    setLoading(true);
    setSdkLoaded(false);
    
    // Recharger le SDK
    if (window.paypal) {
      delete window.paypal;
    }
    
    // Forcer le rechargement
    setTimeout(() => {
      const script = document.createElement('script');
      const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
      script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=CAD&locale=fr_CA&intent=capture&components=buttons`;
      script.async = true;
      
      script.onload = () => {
        console.log('✅ [PAYPAL] SDK PayPal rechargé avec succès');
        setSdkLoaded(true);
        setLoading(false);
      };
      
      script.onerror = () => {
        setError('Impossible de recharger PayPal. Veuillez rafraîchir la page.');
        setLoading(false);
      };
      
      document.body.appendChild(script);
    }, 1000);
  };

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
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <PayPalErrorInfo error={error} showDetails={true} />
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
            }}
            onClick={handleRetry}
            disabled={retryCount >= 3}
          >
            🔄 Réessayer PayPal ({retryCount}/3)
          </Button>
          
          <Button
            variant="outlined"
            fullWidth
            sx={{ mt: 2 }}
            onClick={() => {
              // Simuler un paiement PayPal réussi pour la démo
              if (onSuccess) {
                onSuccess({
                  orderID: `demo_order_${Date.now()}`,
                  paymentID: `demo_payment_${Date.now()}`,
                  details: {
                    transactionId: `demo_paypal_${Date.now()}`,
                    amount: reservation.montantTotal || reservation.totalPrice,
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
      p: 2,
      bgcolor: '#f8f9fa',
      borderRadius: 2,
      border: '1px solid #e0e0e0'
    }}>
      <Typography variant="body2" sx={{ mb: 2, textAlign: 'center', color: '#0070BA', fontWeight: 'bold' }}>
        💳 PayPal Express Checkout
      </Typography>
      
      <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mb: 2, color: 'text.secondary' }}>
        Montant: <strong>{(reservation.montantTotal || reservation.totalPrice || 10.00).toFixed(2)} CAD</strong>
      </Typography>
      
      {/* Conteneur pour le bouton PayPal avec ID spécifique */}
      <Box 
        ref={paypalRef}
        id="paypal-button-container"
        sx={{ 
          minHeight: 40,
          '& .paypal-buttons': {
            marginBottom: 0
          }
        }} 
      />
      
      <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 1, color: 'text.secondary' }}>
        🔒 Paiement sécurisé avec protection PayPal
      </Typography>
    </Box>
  );
};

export default PayPalButton; 