import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  Box,
  Alert,
  InputAdornment,
  Chip
} from '@mui/material';
import {
  CreditCard,
  Security,
  Lock
} from '@mui/icons-material';

const StripePaymentForm = ({ reservation, onPayment, processing, error }) => {
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
  });

  const [formErrors, setFormErrors] = useState({});

  const handleCardDetailChange = (field) => (e) => {
    let value = e.target.value;
    
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: null }));
    }
    
    // Format card number
    if (field === 'cardNumber') {
      value = value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').trim();
      if (value.length > 19) return;
    }
    
    // Format expiry date
    if (field === 'expiryDate') {
      value = value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
      }
      if (value.length > 5) return;
    }
    
    // CVV limitation
    if (field === 'cvv') {
      value = value.replace(/\D/g, '');
      if (value.length > 3) return;
    }

    setCardDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    const errors = {};
    const { cardNumber, expiryDate, cvv, cardholderName } = cardDetails;
    
    if (!cardNumber || cardNumber.replace(/\s/g, '').length !== 16) {
      errors.cardNumber = 'Numéro de carte invalide (16 chiffres requis)';
    }
    
    if (!expiryDate || expiryDate.length !== 5) {
      errors.expiryDate = 'Date d\'expiration invalide (MM/AA)';
    } else {
      // Validation de la date d'expiration
      const [month, year] = expiryDate.split('/');
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100;
      const currentMonth = currentDate.getMonth() + 1;
      
      if (parseInt(month) < 1 || parseInt(month) > 12) {
        errors.expiryDate = 'Mois d\'expiration invalide';
      } else if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
        errors.expiryDate = 'La carte a expiré';
      }
    }
    
    if (!cvv || cvv.length !== 3) {
      errors.cvv = 'CVV invalide (3 chiffres requis)';
    }
    
    if (!cardholderName.trim()) {
      errors.cardholderName = 'Nom du titulaire de la carte requis';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onPayment({
        method: 'stripe',
        cardDetails,
        amount: reservation.montantTotal || reservation.totalPrice
      });
    }
  };

  return (
    <Card sx={{ mt: 3, border: '2px solid #1976d2' }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', mb: 1 }}>
            💳 Paiement par carte bancaire
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Paiement sécurisé via Stripe • Cryptage SSL 256-bit
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Numéro de carte */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Numéro de carte"
                value={cardDetails.cardNumber}
                onChange={handleCardDetailChange('cardNumber')}
                placeholder="1234 5678 9012 3456"
                required
                error={!!formErrors.cardNumber}
                helperText={formErrors.cardNumber}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CreditCard color="primary" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Chip label="VISA" size="small" color="primary" sx={{ fontSize: '0.7rem' }} />
                        <Chip label="MC" size="small" color="secondary" sx={{ fontSize: '0.7rem' }} />
                      </Box>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Date d'expiration */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Date d'expiration"
                value={cardDetails.expiryDate}
                onChange={handleCardDetailChange('expiryDate')}
                placeholder="MM/AA"
                required
                error={!!formErrors.expiryDate}
                helperText={formErrors.expiryDate}
              />
            </Grid>

            {/* CVV */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="CVV"
                value={cardDetails.cvv}
                onChange={handleCardDetailChange('cvv')}
                placeholder="123"
                required
                error={!!formErrors.cvv}
                helperText={formErrors.cvv}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Security color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Nom du titulaire */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom du titulaire de la carte"
                value={cardDetails.cardholderName}
                onChange={handleCardDetailChange('cardholderName')}
                placeholder="Jean Dupont"
                required
                error={!!formErrors.cardholderName}
                helperText={formErrors.cardholderName}
              />
            </Grid>

            {/* Informations de test */}
            <Grid item xs={12}>
              <Alert severity="info" sx={{ bgcolor: '#e3f2fd' }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
                  🧪 Mode test - Utilisez ces cartes de test :
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                  • <strong>Succès :</strong> 4242 4242 4242 4242<br/>
                  • <strong>Date :</strong> 12/34 • <strong>CVV :</strong> 123<br/>
                  • <strong>Nom :</strong> N'importe quel nom
                </Typography>
              </Alert>
            </Grid>

            {/* Bouton de paiement */}
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={processing}
                sx={{
                  py: 2,
                  bgcolor: '#1976d2',
                  '&:hover': {
                    bgcolor: '#1565c0'
                  }
                }}
                startIcon={<Lock />}
              >
                {processing ? 'Traitement en cours...' : `Payer ${reservation.montantTotal || reservation.totalPrice}€`}
              </Button>
            </Grid>

            {/* Sécurité */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                <Security sx={{ color: '#2e7d32' }} />
                <Typography variant="body2" color="text.secondary">
                  Paiement 100% sécurisé • SSL 256-bit • Données non stockées
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
};

export default StripePaymentForm; 