import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Payment,
  Money,
  CheckCircle,
  ArrowForward,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import { paymentServiceSimple as paymentService, reservationServiceSimple as reservationService } from '../../services/api.simple';
import PayPalButtonSDK from '../../components/payments/PayPalButtonSDK';

dayjs.locale('fr');

const PaymentPageNew = () => {
  const { reservationId } = useParams();
  const navigate = useNavigate();

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('');
  const [showCashConfirmation, setShowCashConfirmation] = useState(false);

  // Récupérer la réservation
  const fetchReservation = useCallback(async () => {
    try {
      setLoading(true);
      const response = await reservationService.getReservationById(reservationId);
      if (response.data.success) {
        setReservation(response.data.data);
      } else {
        setError('Réservation non trouvée');
      }
    } catch (error) {
      setError('Erreur lors du chargement de la réservation');
    } finally {
      setLoading(false);
    }
  }, [reservationId]);

  useEffect(() => {
    fetchReservation();
  }, [fetchReservation]);

  // Gérer le paiement PayPal
  const handlePayPalPayment = async () => {
    try {
      setProcessing(true);
      setError('');

      const paymentData = {
        amount: reservation.montantTotal || reservation.totalPrice,
        method: 'paypal',
        metadata: {
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        }
      };

      console.log('🔄 [PAYMENT] Traitement PayPal...', paymentData);

      const response = await paymentService.processPayment(reservationId, paymentData);
      
      if (response.data.success) {
        const { nextAction } = response.data.data;
        
        if (nextAction && nextAction.type === 'redirect' && nextAction.url) {
          // Rediriger vers PayPal
          console.log('🔄 [PAYPAL] Redirection vers:', nextAction.url);
          window.location.href = nextAction.url;
        } else {
          // Simulation réussie
          navigate('/payment-complete', { 
            state: { 
              paymentId: response.data.data.paymentId,
              reservationId,
              status: 'success',
              method: 'paypal'
            } 
          });
        }
      } else {
        setError(response.data.message || 'Erreur lors du traitement du paiement PayPal');
      }
    } catch (error) {
      console.error('❌ [PAYMENT] Erreur PayPal:', error);
      setError('Erreur lors du traitement du paiement PayPal. Veuillez réessayer.');
    } finally {
      setProcessing(false);
    }
  };

  // Gérer le paiement en espèces
  const handleCashPayment = async () => {
    try {
      setProcessing(true);
      setError('');

      const paymentData = {
        amount: reservation.montantTotal || reservation.totalPrice,
        method: 'especes',
        metadata: {
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
          status: 'pending_offline'
        }
      };

      console.log('🔄 [PAYMENT] Traitement Espèces...', paymentData);

      const response = await paymentService.processPayment(reservationId, paymentData);
      
      if (response.data.success) {
        // Fermer la modal et rediriger vers la confirmation
        setShowCashConfirmation(false);
        navigate('/payment-complete', { 
          state: { 
            paymentId: response.data.data.paymentId,
            reservationId,
            status: 'success',
            method: 'especes'
          } 
        });
      } else {
        setError(response.data.message || 'Erreur lors de la confirmation du paiement en espèces');
      }
    } catch (error) {
      console.error('❌ [PAYMENT] Erreur Espèces:', error);
      setError('Erreur lors de la confirmation du paiement en espèces. Veuillez réessayer.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (!reservation) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Réservation non trouvée'}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Alerte de simplification */}
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          🎯 Paiement Simplifié
        </Typography>
        <Typography variant="body2">
          Nous avons simplifié notre système de paiement ! Choisissez entre PayPal (sécurisé) ou paiement en espèces sur place.
        </Typography>
      </Alert>

      <Typography variant="h4" component="h1" gutterBottom sx={{ textAlign: 'center', mb: 4 }}>
        💳 Finaliser le paiement
      </Typography>

      {/* Résumé de la réservation */}
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          📋 Résumé de la réservation
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">Véhicule</Typography>
            <Typography variant="body1" fontWeight="bold">
              {reservation.carId?.marque} {reservation.carId?.modele}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">Période</Typography>
            <Typography variant="body1">
              Du {dayjs(reservation.dateDebut).format('DD/MM/YYYY')} au {dayjs(reservation.dateFin).format('DD/MM/YYYY')}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, bgcolor: 'primary.50', borderRadius: 1 }}>
              <Typography variant="h6" color="primary">
                Montant total
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="primary">
                {(reservation.montantTotal || reservation.totalPrice)?.toFixed(2)} €
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Erreur */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Méthodes de paiement */}
      <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
        💰 Choisissez votre mode de paiement
      </Typography>

      <Grid container spacing={3}>
        {/* PayPal */}
        <Grid item xs={12} md={6}>
          <Card 
            sx={{ 
              border: selectedMethod === 'paypal' ? '2px solid #0070BA' : '1px solid #e0e0e0',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 3,
              }
            }}
            onClick={() => setSelectedMethod('paypal')}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Payment sx={{ fontSize: 40, color: '#0070BA', mr: 2 }} />
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    PayPal
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Payez avec votre compte PayPal
                  </Typography>
                </Box>
              </Box>
              
              <Typography variant="body2" sx={{ mb: 2 }}>
                Connectez-vous à votre compte PayPal pour effectuer le paiement de façon sécurisée.
              </Typography>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                <Box sx={{ bgcolor: '#0070BA15', color: '#0070BA', px: 1, py: 0.5, borderRadius: 1, fontSize: '0.75rem' }}>
                  Recommandé
                </Box>
                <Box sx={{ bgcolor: '#0070BA15', color: '#0070BA', px: 1, py: 0.5, borderRadius: 1, fontSize: '0.75rem' }}>
                  Sécurisé
                </Box>
              </Box>

              {selectedMethod === 'paypal' && (
                <PayPalButtonSDK
                  amount={reservation.montantTotal || reservation.totalPrice}
                  currency="EUR"
                  reservationId={reservationId}
                  onSuccess={(data) => {
                    console.log('✅ [PAYPAL] Paiement réussi:', data);
                    navigate('/payment-complete', { 
                      state: { 
                        paymentId: data.transactionId,
                        orderId: data.orderId,
                        reservationId,
                        status: 'success',
                        method: 'paypal',
                        transactionDetails: data
                      } 
                    });
                  }}
                  onError={(error) => {
                    console.error('❌ [PAYPAL] Erreur paiement:', error);
                    setError('Erreur lors du paiement PayPal. Veuillez réessayer.');
                  }}
                  onCancel={(data) => {
                    console.log('⚠️ [PAYPAL] Paiement annulé:', data);
                    setError('Paiement PayPal annulé.');
                  }}
                />
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Espèces */}
        <Grid item xs={12} md={6}>
          <Card 
            sx={{ 
              border: selectedMethod === 'cash' ? '2px solid #2e7d32' : '1px solid #e0e0e0',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 3,
              }
            }}
            onClick={() => setSelectedMethod('cash')}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Money sx={{ fontSize: 40, color: '#2e7d32', mr: 2 }} />
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    Espèces
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Paiement en liquide sur place
                  </Typography>
                </Box>
              </Box>
              
              <Typography variant="body2" sx={{ mb: 2 }}>
                Payez en espèces lors de la récupération du véhicule à notre agence.
              </Typography>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                <Box sx={{ bgcolor: '#2e7d3215', color: '#2e7d32', px: 1, py: 0.5, borderRadius: 1, fontSize: '0.75rem' }}>
                  Sur place
                </Box>
                <Box sx={{ bgcolor: '#2e7d3215', color: '#2e7d32', px: 1, py: 0.5, borderRadius: 1, fontSize: '0.75rem' }}>
                  Aucuns frais
                </Box>
              </Box>

              {selectedMethod === 'cash' && (
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => setShowCashConfirmation(true)}
                  disabled={processing}
                  startIcon={<Money />}
                  sx={{
                    bgcolor: '#2e7d32',
                    '&:hover': { bgcolor: '#1b5e20' },
                    py: 1.5,
                  }}
                >
                  Confirmer le paiement en espèces
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Dialog de confirmation pour les espèces */}
      <Dialog 
        open={showCashConfirmation} 
        onClose={() => setShowCashConfirmation(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Money color="success" />
          Confirmation du paiement en espèces
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Vous avez choisi de payer en espèces lors de la récupération du véhicule.
          </Typography>
          
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>Montant à payer :</strong> {(reservation.montantTotal || reservation.totalPrice)?.toFixed(2)} €
            </Typography>
          </Alert>

          <Typography variant="body2" color="text.secondary">
            En confirmant, votre réservation sera enregistrée et vous pourrez récupérer votre véhicule en payant le montant total en espèces à notre agence.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setShowCashConfirmation(false)}
            disabled={processing}
          >
            Annuler
          </Button>
          <Button 
            variant="contained" 
            onClick={handleCashPayment}
            disabled={processing}
            startIcon={processing ? <CircularProgress size={20} /> : <CheckCircle />}
            sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
          >
            {processing ? 'Confirmation...' : 'Confirmer la réservation'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PaymentPageNew; 