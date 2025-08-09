import React from 'react';
import { 
  Container, 
  Typography, 
  Box,
  Breadcrumbs,
  Link,
} from '@mui/material';
import { 
  Home, 
  Payment,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PaymentMethodsDisplay from '../components/payments/PaymentMethodsDisplay';

const PaymentMethodsPage = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          <Home sx={{ mr: 0.5 }} fontSize="inherit" />
          Accueil
        </Link>
        <Typography
          sx={{ display: 'flex', alignItems: 'center' }}
          color="text.primary"
        >
          <Payment sx={{ mr: 0.5 }} fontSize="inherit" />
          Modes de paiement
        </Typography>
      </Breadcrumbs>

      {/* Affichage complet des modes de paiement */}
      <PaymentMethodsDisplay />

      {/* Informations supplémentaires */}
      <Box sx={{ mt: 6, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Des questions sur les paiements ?
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Notre équipe support est là pour vous aider avec vos questions de paiement.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="mailto:support@carpfe.com" underline="hover">
            📧 support@carpfe.com
          </Link>
          <Link href="tel:+33123456789" underline="hover">
            📞 +33 1 23 45 67 89
          </Link>
        </Box>
      </Box>
    </Container>
  );
};

export default PaymentMethodsPage; 