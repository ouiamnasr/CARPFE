import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Chip,
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Warning,
  Payment,
  CreditCard,
  Store,
} from '@mui/icons-material';
import { paymentService, reservationService } from '../../services/api.service';

const PaymentTest = () => {
  const [tests, setTests] = useState({
    backend: { status: 'pending', message: 'Test de connexion backend...' },
    paypal: { status: 'pending', message: 'Test PayPal SDK...' },
    stripe: { status: 'pending', message: 'Test Stripe...' },
    reservation: { status: 'pending', message: 'Test réservation...' },
  });
  const [loading, setLoading] = useState(true);
  const [overallStatus, setOverallStatus] = useState('pending');

  useEffect(() => {
    runTests();
  }, []);

  const runTests = async () => {
    setLoading(true);
    const newTests = { ...tests };

    // Test 1: Backend connectivity
    try {
      const response = await fetch('http://localhost:5000/api/health');
      if (response.ok) {
        newTests.backend = { status: 'success', message: 'Backend connecté ✅' };
      } else {
        newTests.backend = { status: 'error', message: 'Backend non accessible ❌' };
      }
    } catch (error) {
      newTests.backend = { status: 'error', message: `Erreur backend: ${error.message} ❌` };
    }

    // Test 2: PayPal SDK
    try {
      if (window.paypal) {
        newTests.paypal = { status: 'success', message: 'PayPal SDK chargé ✅' };
      } else {
        newTests.paypal = { status: 'warning', message: 'PayPal SDK non disponible (mode démo) ⚠️' };
      }
    } catch (error) {
      newTests.paypal = { status: 'error', message: `Erreur PayPal: ${error.message} ❌` };
    }

    // Test 3: Stripe (simulation)
    try {
      // Simuler un test Stripe
      newTests.stripe = { status: 'warning', message: 'Stripe en mode simulation ⚠️' };
    } catch (error) {
      newTests.stripe = { status: 'error', message: `Erreur Stripe: ${error.message} ❌` };
    }

    // Test 4: Réservation
    try {
      const response = await reservationService.getReservations();
      if (response.data.success) {
        newTests.reservation = { status: 'success', message: 'API réservation fonctionnelle ✅' };
      } else {
        newTests.reservation = { status: 'error', message: 'API réservation défaillante ❌' };
      }
    } catch (error) {
      newTests.reservation = { status: 'error', message: `Erreur réservation: ${error.message} ❌` };
    }

    setTests(newTests);

    // Déterminer le statut global
    const successCount = Object.values(newTests).filter(t => t.status === 'success').length;
    const errorCount = Object.values(newTests).filter(t => t.status === 'error').length;

    if (errorCount === 0) {
      setOverallStatus('success');
    } else if (successCount > 0) {
      setOverallStatus('warning');
    } else {
      setOverallStatus('error');
    }

    setLoading(false);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle sx={{ color: 'success.main' }} />;
      case 'error':
        return <Error sx={{ color: 'error.main' }} />;
      case 'warning':
        return <Warning sx={{ color: 'warning.main' }} />;
      default:
        return <CircularProgress size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'success';
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      default:
        return 'info';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        🧪 Test de la page de paiement
      </Typography>

      <Alert 
        severity={overallStatus} 
        sx={{ mb: 3 }}
        action={
          <Button color="inherit" size="small" onClick={runTests}>
            Re-tester
          </Button>
        }
      >
        <Typography variant="h6">
          Statut global: {
            overallStatus === 'success' ? 'Tout fonctionne ✅' :
            overallStatus === 'warning' ? 'Fonctionnel avec avertissements ⚠️' :
            'Problèmes détectés ❌'
          }
        </Typography>
      </Alert>

      <Grid container spacing={2}>
        {Object.entries(tests).map(([key, test]) => (
          <Grid item xs={12} sm={6} key={key}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {getStatusIcon(test.status)}
                  <Typography variant="h6" sx={{ ml: 1 }}>
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </Typography>
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {test.message}
                </Typography>

                <Chip 
                  label={test.status} 
                  color={getStatusColor(test.status)}
                  size="small"
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          📋 Instructions de test
        </Typography>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="body2">
            • <strong>Backend</strong> : Doit être vert pour que les paiements fonctionnent
          </Typography>
          <Typography variant="body2">
            • <strong>PayPal</strong> : Jaune = mode démo, Vert = vrai PayPal
          </Typography>
          <Typography variant="body2">
            • <strong>Stripe</strong> : Mode simulation pour la démo
          </Typography>
          <Typography variant="body2">
            • <strong>Réservation</strong> : Nécessaire pour créer des paiements
          </Typography>
        </Box>
      </Box>

      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          🚀 Prochaines étapes
        </Typography>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="body2">
            1. Créer une réservation de test
          </Typography>
          <Typography variant="body2">
            2. Aller sur la page de paiement
          </Typography>
          <Typography variant="body2">
            3. Tester les différentes méthodes
          </Typography>
          <Typography variant="body2">
            4. Vérifier les redirections
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default PaymentTest; 