import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Alert,
  Divider
} from '@mui/material';
import {
  Payment,
  Security,
  Verified
} from '@mui/icons-material';
import PayPalButton from './PayPalButton';
import PayPalErrorInfo from './PayPalErrorInfo';

const PayPalPaymentSection = ({ reservation, onSuccess, onError, onCancel, processing }) => {
  return (
    <Card sx={{ mt: 3, border: '2px solid #0070ba' }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#0070ba', mb: 1 }}>
            🅿️ Paiement PayPal
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Connectez-vous à votre compte PayPal pour finaliser le paiement
          </Typography>
        </Box>

        {/* Avantages PayPal */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Security sx={{ color: '#0070ba', fontSize: 20 }} />
              <Typography variant="body2">Protection acheteur</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Verified sx={{ color: '#0070ba', fontSize: 20 }} />
              <Typography variant="body2">Paiement sécurisé</Typography>
            </Box>
          </Box>
          
          <Alert severity="info" sx={{ bgcolor: '#e3f2fd', mb: 3 }}>
            <Typography variant="body2">
              <strong>Montant à payer :</strong> {reservation.montantTotal || reservation.totalPrice}€
            </Typography>
          </Alert>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Bouton PayPal */}
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
          <PayPalButton
            reservation={reservation}
            onSuccess={onSuccess}
            onError={onError}
            onCancel={onCancel}
            disabled={processing}
          />
        </Box>

        {/* Informations sur les erreurs possibles */}
        <PayPalErrorInfo />

        {/* Note de sécurité */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, p: 2, bgcolor: '#f0f8ff', borderRadius: 1, mt: 3 }}>
          <Payment sx={{ color: '#0070ba' }} />
          <Typography variant="body2" color="text.secondary">
            Vous serez redirigé vers PayPal • Aucune donnée bancaire stockée
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PayPalPaymentSection; 