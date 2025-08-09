import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  Button,
  Alert,
  Divider,
  Grid,
  Paper,
} from '@mui/material';
import {
  CheckCircle,
  Payment,
  Money,
  Home,
  Receipt,
  CalendarToday,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

dayjs.locale('fr');

const PaymentCompleteSimplePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [paymentDetails, setPaymentDetails] = useState(null);

  useEffect(() => {
    // Récupérer les détails du paiement depuis la navigation
    if (location.state) {
      setPaymentDetails(location.state);
    } else {
      // Si pas de détails, rediriger vers l'accueil
      navigate('/');
    }
  }, [location.state, navigate]);

  if (!paymentDetails) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="warning">
          Aucune information de paiement trouvée. Redirection en cours...
        </Alert>
      </Container>
    );
  }

  const isPayPal = paymentDetails.method === 'paypal';
  const isCash = paymentDetails.method === 'especes';

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* En-tête de confirmation */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
        <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'success.main', fontWeight: 'bold' }}>
          {isPayPal && '🎉 Paiement PayPal confirmé !'}
          {isCash && '✅ Réservation confirmée !'}
        </Typography>
        <Typography variant="h6" color="text.secondary">
          {isPayPal && 'Votre paiement a été traité avec succès'}
          {isCash && 'Votre réservation a été enregistrée'}
        </Typography>
      </Box>

      {/* Détails du paiement */}
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Receipt />
          Détails de la {isPayPal ? 'transaction' : 'réservation'}
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {isPayPal ? 'ID de transaction' : 'ID de réservation'}
              </Typography>
              <Typography variant="body1" fontWeight="bold">
                {paymentDetails.paymentId || paymentDetails.reservationId}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Méthode de paiement
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {isPayPal && <Payment sx={{ color: '#0070BA' }} />}
                {isCash && <Money sx={{ color: '#2e7d32' }} />}
                <Typography variant="body1" fontWeight="bold">
                  {isPayPal && 'PayPal'}
                  {isCash && 'Espèces (sur place)'}
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Statut
              </Typography>
              <Typography variant="body1" fontWeight="bold" sx={{ color: 'success.main' }}>
                {isPayPal && 'Payé'}
                {isCash && 'En attente de paiement'}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Date
              </Typography>
              <Typography variant="body1" fontWeight="bold">
                {dayjs().format('DD/MM/YYYY à HH:mm')}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Instructions spécifiques selon le mode de paiement */}
      {isPayPal && (
        <Alert severity="success" sx={{ mb: 4 }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>✅ Paiement PayPal réussi</strong>
          </Typography>
          <Typography variant="body2">
            Votre paiement a été traité avec succès. Vous recevrez un email de confirmation de PayPal et de notre part.
            Votre réservation est maintenant confirmée.
          </Typography>
        </Alert>
      )}

      {isCash && (
        <Alert severity="info" sx={{ mb: 4 }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>💰 Paiement en espèces requis</strong>
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Votre réservation a été enregistrée. Vous devrez payer le montant total en espèces lors de la récupération du véhicule à notre agence.
          </Typography>
          <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 1, mt: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
              📍 Informations de récupération :
            </Typography>
            <Typography variant="body2">
              • Apportez une pièce d'identité valide<br/>
              • Apportez le montant exact en espèces<br/>
              • Présentez-vous à l'agence aux heures d'ouverture
            </Typography>
          </Box>
        </Alert>
      )}

      {/* Prochaines étapes */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarToday />
            Prochaines étapes
          </Typography>
          <Divider sx={{ mb: 2 }} />
          
          <Box component="ol" sx={{ pl: 2 }}>
            <Box component="li" sx={{ mb: 1 }}>
              <Typography variant="body2">
                Vous recevrez un email de confirmation avec tous les détails
              </Typography>
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              <Typography variant="body2">
                {isPayPal && 'Présentez-vous à l\'agence avec votre pièce d\'identité'}
                {isCash && 'Préparez le montant exact en espèces pour la récupération'}
              </Typography>
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              <Typography variant="body2">
                Récupérez votre véhicule aux dates convenues
              </Typography>
            </Box>
            <Box component="li" sx={{ mb: 1 }}>
              <Typography variant="body2">
                Profitez de votre location !
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Boutons d'action */}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<Home />}
          onClick={() => navigate('/')}
          sx={{ minWidth: 200 }}
        >
          Retour à l'accueil
        </Button>
        
        <Button
          variant="outlined"
          size="large"
          startIcon={<Receipt />}
          onClick={() => navigate('/user/reservations')}
          sx={{ minWidth: 200 }}
        >
          Mes réservations
        </Button>
      </Box>

      {/* Note de service client */}
      <Box sx={{ textAlign: 'center', mt: 4, p: 3, bgcolor: 'grey.50', borderRadius: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Des questions ? Contactez notre service client au <strong>01 23 45 67 89</strong><br/>
          ou par email à <strong>contact@carpfe.com</strong>
        </Typography>
      </Box>
    </Container>
  );
};

export default PaymentCompleteSimplePage; 