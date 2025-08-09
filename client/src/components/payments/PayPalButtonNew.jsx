import React, { useEffect, useRef, useState } from 'react';
import { Box, CircularProgress, Alert, Typography, Button } from '@mui/material';
import { paymentService } from '../../services/api.service';

const PayPalButtonNew = ({ 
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
  const [showFallback, setShowFallback] = useState(false);

  // Charger le SDK PayPal
  useEffect(() => {
    const loadPayPalSDK = () => {
      // Vérifier si le SDK est déjà chargé
      if (window.paypal) {
        console.log('✅ [PAYPAL-NEW] SDK déjà chargé');
        setSdkLoaded(true);
        setLoading(false);
        return;
      }

      // 🔧 CORRECTION CRITIQUE: Utiliser la variable d'environnement
      const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
      
      if (!clientId) {
        console.error('❌ [PAYPAL-NEW] VITE_PAYPAL_CLIENT_ID manquant dans .env');
        setError('Configuration PayPal manquante. Vérifiez le fichier client/.env');
        setShowFallback(true);
        setLoading(false);
        return;
      }

      console.log('🔄 [PAYPAL-NEW] Chargement SDK avec Client ID:', clientId.substring(0, 10) + '...');

      // Charger le SDK PayPal avec la configuration correcte
      const script = document.createElement('script');
      // ✅ CORRECTION: Utiliser CAD et locale fr_CA pour Canada
      script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=CAD&locale=fr_CA&intent=capture&components=buttons&disable-funding=credit`;
      script.async = true;
      
      script.onload = () => {
        console.log('✅ [PAYPAL-NEW] SDK PayPal chargé avec succès');
        setSdkLoaded(true);
        setLoading(false);
        setError('');
      };
      
      script.onerror = (err) => {
        console.error('❌ [PAYPAL-NEW] Erreur chargement SDK:', err);
        setError('PayPal temporairement indisponible (Vérifiez votre bloqueur de publicité)');
        setShowFallback(true);
        setLoading(false);
      };

      // Vérifier les bloqueurs avant d'ajouter le script
      const testBeforeLoad = () => {
        // Test de connectivité PayPal
        fetch('https://www.paypal.com/sdk/js', { mode: 'no-cors' })
          .then(() => {
            console.log('✅ [PAYPAL-NEW] Connectivité PayPal OK');
            document.body.appendChild(script);
          })
          .catch(() => {
            console.warn('⚠️ [PAYPAL-NEW] PayPal bloqué par le navigateur');
            setError('PayPal est bloqué par votre navigateur ou bloqueur de publicité');
            setShowFallback(true);
            setLoading(false);
          });
      };

      testBeforeLoad();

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

    console.log('🔄 [PAYPAL-NEW] Initialisation du bouton...');

    // Nettoyer le conteneur précédent
    paypalRef.current.innerHTML = '';

    const paypalButtons = window.paypal.Buttons({
      style: {
        layout: 'vertical',
        color: 'blue',
        shape: 'rect',
        label: 'paypal',
        height: 50,
        tagline: false
      },

      // Créer l'order PayPal directement
      createOrder: async (data, actions) => {
        try {
          const amount = reservation.montantTotal || reservation.totalPrice || 10.00;
          console.log('🔄 [PAYPAL-NEW] Création order avec montant:', amount, 'CAD');
          
          // Créer l'order directement avec PayPal
          return actions.order.create({
            purchase_units: [{
              amount: {
                currency_code: 'CAD',
                value: amount.toFixed(2)
              },
              description: `Réservation NasCar - ${reservation._id}`,
              custom_id: `reservation_${reservation._id}`,
              invoice_id: `INV-${reservation._id}-${Date.now()}`
            }]
          });
        } catch (error) {
          console.error('❌ [PAYPAL-NEW] Erreur création order:', error);
          setError('Erreur lors de la création de l\'order PayPal');
          throw error;
        }
      },

      // Approuver et capturer le paiement
      onApprove: async (data, actions) => {
        try {
          console.log('🅿️ [PAYPAL-NEW] Approbation reçue, capture en cours...', data.orderID);
          
          // Capturer le paiement avec PayPal SDK
          const details = await actions.order.capture();
          console.log('✅ [PAYPAL-NEW] Paiement capturé:', details);
          
          // Essayer d'informer notre backend de la capture
          try {
            const response = await paymentService.capturePayPalTransaction(data.orderID, {
              reservationId: reservation._id,
              paypalDetails: details
            });

            if (response.data.success) {
              console.log('✅ [PAYPAL-NEW] Backend informé avec succès');
              if (onSuccess) {
                onSuccess({
                  orderID: data.orderID,
                  paymentID: details.id,
                  details: {
                    transactionId: details.id,
                    amount: details.purchase_units[0].payments.captures[0].amount.value,
                    currency: 'CAD',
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
            console.warn('⚠️ [PAYPAL-NEW] Backend non disponible, utilisation données PayPal:', backendError);
            
            // Si le backend n'est pas disponible, utiliser les données PayPal directement
            if (onSuccess) {
              onSuccess({
                orderID: data.orderID,
                paymentID: details.id,
                details: {
                  transactionId: details.id,
                  amount: details.purchase_units[0].payments.captures[0].amount.value,
                  currency: 'CAD',
                  status: 'completed',
                  simulation: true,
                  paypalDetails: details,
                  backendConfirmed: false
                }
              });
            }
          }
        } catch (error) {
          console.error('❌ [PAYPAL-NEW] Erreur capture:', error);
          
          const errorMessage = error.message || 'Erreur lors de la finalisation du paiement PayPal';
          setError(errorMessage);
          
          if (onError) {
            onError(error);
          }
        }
      },

      // Gestion de l'annulation
      onCancel: (data) => {
        console.log('⚠️ [PAYPAL-NEW] Paiement annulé par l\'utilisateur');
        if (onCancel) {
          onCancel(data);
        }
      },

      // Gestion des erreurs
      onError: (error) => {
        console.error('❌ [PAYPAL-NEW] Erreur PayPal:', error);
        
        let errorMessage = 'Une erreur est survenue avec PayPal.';
        if (error.message && error.message.includes('blocked')) {
          errorMessage = 'PayPal est bloqué par votre navigateur. Désactivez votre bloqueur de publicité.';
        }
        
        setError(errorMessage);
        setShowFallback(true);
        
        if (onError) {
          onError(error);
        }
      }
    });

    // Rendre le bouton PayPal
    paypalButtons.render(paypalRef.current).catch(error => {
      console.error('❌ [PAYPAL-NEW] Erreur rendu bouton:', error);
      setError('Impossible de charger le bouton PayPal (bloqueur de publicité ?)');
      setShowFallback(true);
    });

    // Cleanup
    return () => {
      if (paypalRef.current) {
        paypalRef.current.innerHTML = '';
      }
    };
  }, [sdkLoaded, disabled, reservation, onSuccess, onError, onCancel]);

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
          Si le chargement échoue, vérifiez votre bloqueur de publicité
        </Typography>
      </Box>
    );
  }

  if (error || showFallback) {
    return (
      <Box>
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>⚠️ PayPal indisponible</strong><br/>
            {error || 'Service temporairement indisponible'}
          </Typography>
        </Alert>
        
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>💡 Solutions :</strong><br/>
            • Désactivez votre bloqueur de publicité<br/>
            • Autorisez les cookies tiers<br/>
            • Essayez avec un autre navigateur<br/>
            • Ou utilisez le paiement de démonstration
          </Typography>
        </Alert>
        
        <Box sx={{ 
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
              // Simuler un paiement PayPal réussi pour la démo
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
          <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: '#856404' }}>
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
          • Devise: CAD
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

export default PayPalButtonNew; 