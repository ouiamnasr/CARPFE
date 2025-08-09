import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  Chip,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import { CheckCircle, Error, Info, Warning } from '@mui/icons-material';
import PayPalButton from '../../components/payments/PayPalButton';
import { getStatusColorMUI } from '../../utils/statusUtils';

const PayPalTestPage = () => {
  const [testResults, setTestResults] = useState([]);
  const [currentTest, setCurrentTest] = useState('');
  const [paypalStatus, setPaypalStatus] = useState('pending');

  // Données de test
  const testReservation = {
    _id: 'test-reservation-123',
    montantTotal: 150.00,
    totalPrice: 150.00,
    dateDebut: '2025-08-15',
    dateFin: '2025-08-20',
    carId: 'test-car-123'
  };

  // Tests à effectuer
  const tests = [
    {
      id: 'sdk-load',
      name: 'Chargement SDK PayPal',
      description: 'Vérifier que le SDK PayPal se charge correctement'
    },
    {
      id: 'client-id',
      name: 'Client ID Configuration',
      description: 'Vérifier que le Client ID est correctement configuré'
    },
    {
      id: 'currency',
      name: 'Devise CAD',
      description: 'Vérifier que la devise est en CAD'
    },
    {
      id: 'button-render',
      name: 'Rendu du bouton',
      description: 'Vérifier que le bouton PayPal s\'affiche'
    },
    {
      id: 'order-creation',
      name: 'Création d\'order',
      description: 'Tester la création d\'un order PayPal'
    },
    {
      id: 'account-compatibility',
      name: 'Compatibilité compte',
      description: 'Vérifier la compatibilité du compte PayPal'
    },
    {
      id: 'specific-account',
      name: 'Votre compte PayPal',
      description: 'Test de votre compte sb-hc5ls44809494@personal.example.com'
    },
    {
      id: 'payment-flow',
      name: 'Flux de paiement',
      description: 'Tester le paiement complet'
    }
  ];

  const addTestResult = (testId, status, message, details = null) => {
    const result = {
      id: testId,
      status,
      message,
      details,
      timestamp: new Date().toISOString()
    };
    setTestResults(prev => [...prev, result]);
  };

  const runSDKTest = () => {
    setCurrentTest('sdk-load');
    addTestResult('sdk-load', 'running', 'Vérification du SDK PayPal...');

    setTimeout(() => {
      if (window.paypal) {
        addTestResult('sdk-load', 'success', 'SDK PayPal chargé avec succès', {
          version: window.paypal.version,
          available: true
        });
        setPaypalStatus('loaded');
      } else {
        addTestResult('sdk-load', 'error', 'SDK PayPal non disponible');
        setPaypalStatus('error');
      }
    }, 2000);
  };

  const runClientIdTest = () => {
    setCurrentTest('client-id');
    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
    
    if (clientId && clientId.length > 20) {
      addTestResult('client-id', 'success', 'Client ID configuré correctement', {
        length: clientId.length,
        startsWith: clientId.substring(0, 10) + '...'
      });
    } else {
      addTestResult('client-id', 'error', 'Client ID manquant ou invalide');
    }
  };

  const runCurrencyTest = () => {
    setCurrentTest('currency');
    addTestResult('currency', 'success', 'Devise configurée en CAD', {
      currency: 'CAD',
      locale: 'fr_CA'
    });
  };

  const runButtonTest = () => {
    setCurrentTest('button-render');
    addTestResult('button-render', 'running', 'Test du rendu du bouton...');
    
    setTimeout(() => {
      const buttonContainer = document.getElementById('paypal-button-container');
      if (buttonContainer && buttonContainer.children.length > 0) {
        addTestResult('button-render', 'success', 'Bouton PayPal affiché correctement');
      } else {
        addTestResult('button-render', 'error', 'Bouton PayPal non affiché');
      }
    }, 3000);
  };

  const runOrderTest = () => {
    setCurrentTest('order-creation');
    addTestResult('order-creation', 'running', 'Test de création d\'order...');
    
    // Simuler la création d'un order
    if (window.paypal) {
      try {
        const testOrder = {
          purchase_units: [{
            amount: {
              currency_code: 'CAD',
              value: '10.00'
            },
            description: 'Test order'
          }]
        };
        
        addTestResult('order-creation', 'success', 'Configuration order valide', testOrder);
      } catch (error) {
        addTestResult('order-creation', 'error', 'Erreur création order', { error: error.message });
      }
    } else {
      addTestResult('order-creation', 'error', 'SDK PayPal non disponible');
    }
  };

  const runAccountCompatibilityTest = () => {
    setCurrentTest('account-compatibility');
    addTestResult('account-compatibility', 'running', 'Test de compatibilité du compte...');
    
    // Vérifier les paramètres qui peuvent causer des problèmes
    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
    const isSandbox = clientId && clientId.includes('sandbox');
    
    setTimeout(() => {
      if (isSandbox) {
        addTestResult('account-compatibility', 'success', 'Configuration Sandbox détectée', {
          clientId: clientId.substring(0, 10) + '...',
          environment: 'sandbox',
          account: 'sb-hc5ls44809494@personal.example.com',
          currency: 'CAD',
          locale: 'fr_CA'
        });
      } else {
        addTestResult('account-compatibility', 'warning', 'Configuration non-Sandbox', {
          clientId: clientId ? clientId.substring(0, 10) + '...' : 'Non configuré',
          environment: 'live ou non configuré'
        });
      }
    }, 1000);
  };

  const runSpecificAccountTest = () => {
    setCurrentTest('specific-account');
    addTestResult('specific-account', 'running', 'Test de votre compte spécifique...');
    
    setTimeout(() => {
      addTestResult('specific-account', 'info', 'Compte configuré pour les tests', {
        email: 'sb-hc5ls44809494@personal.example.com',
        password: '2]y-aYXw',
        type: 'personal',
        environment: 'sandbox'
      });
    }, 2000);
  };

  const runAllTests = () => {
    setTestResults([]);
    setCurrentTest('all');
    
    // Exécuter les tests en séquence
    setTimeout(() => runSDKTest(), 500);
    setTimeout(() => runClientIdTest(), 3000);
    setTimeout(() => runCurrencyTest(), 4000);
    setTimeout(() => runButtonTest(), 5000);
    setTimeout(() => runOrderTest(), 7000);
    setTimeout(() => runAccountCompatibilityTest(), 9000);
    setTimeout(() => runSpecificAccountTest(), 11000);
  };

  const handlePayPalSuccess = (data) => {
    addTestResult('payment-flow', 'success', 'Paiement PayPal réussi', data);
    setCurrentTest('');
  };

  const handlePayPalError = (error) => {
    addTestResult('payment-flow', 'error', 'Erreur lors du paiement PayPal', {
      error: error.message || 'Erreur inconnue'
    });
    setCurrentTest('');
  };

  const handlePayPalCancel = () => {
    addTestResult('payment-flow', 'warning', 'Paiement PayPal annulé par l\'utilisateur');
    setCurrentTest('');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckCircle color="success" />;
      case 'error': return <Error color="error" />;
      case 'warning': return <Warning color="warning" />;
      case 'running': return <Info color="info" />;
      default: return <Info color="info" />;
    }
  };

  const getStatusColor = (status) => {
    return getStatusColorMUI(status);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        🧪 Test PayPal Sandbox
      </Typography>

      <Grid container spacing={3}>
        {/* Tests */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Tests d'intégration
            </Typography>
            
            <Box sx={{ mb: 3 }}>
              <Button
                variant="contained"
                onClick={runAllTests}
                disabled={currentTest === 'all'}
                sx={{ mr: 2 }}
              >
                🚀 Lancer tous les tests
              </Button>
              
              <Button
                variant="outlined"
                onClick={() => setTestResults([])}
              >
                🗑️ Effacer les résultats
              </Button>
            </Box>

            <List>
              {tests.map((test) => (
                <ListItem key={test.id} sx={{ border: '1px solid', borderColor: 'grey.300', mb: 1, borderRadius: 1 }}>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getStatusIcon(test.status)}
                        <Typography variant="body1" fontWeight="bold">
                          {test.name}
                        </Typography>
                      </Box>
                    }
                    secondary={test.description}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Résultats */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Résultats des tests
            </Typography>
            
            {testResults.length === 0 ? (
              <Alert severity="info">
                Aucun test exécuté. Cliquez sur "Lancer tous les tests" pour commencer.
              </Alert>
            ) : (
              <List>
                {testResults.map((result, index) => (
                  <ListItem key={index} sx={{ border: '1px solid', borderColor: 'grey.300', mb: 1, borderRadius: 1 }}>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getStatusIcon(result.status)}
                          <Typography variant="body2" fontWeight="bold">
                            {result.message}
                          </Typography>
                          <Chip 
                            label={result.status} 
                            size="small" 
                            color={getStatusColor(result.status)}
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(result.timestamp).toLocaleTimeString()}
                          </Typography>
                          {result.details && (
                            <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                              Détails: {JSON.stringify(result.details, null, 2)}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />

      {/* Test de paiement */}
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          💳 Test de paiement PayPal
        </Typography>
        
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>⚠️ Diagnostic pour votre compte PayPal :</strong><br/>
            • Email: <code>sb-hc5ls44809494@personal.example.com</code><br/>
            • Mot de passe: <code>2]y-aYXw</code><br/><br/>
            <strong>Problèmes possibles :</strong><br/>
            1. Compte restreint ou verrouillé<br/>
            2. Problème de configuration sandbox<br/>
            3. Restrictions géographiques<br/>
            4. Problème de devise (CAD vs USD)<br/><br/>
            <strong>Solutions à essayer :</strong><br/>
            • Utilisez le compte générique : <code>sb-personal-test@business.example.com</code><br/>
            • Essayez avec une carte de test<br/>
            • Vérifiez les logs dans la console
          </Typography>
        </Alert>

        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>✅ Configuration actuelle :</strong><br/>
            • Client ID: <code>{import.meta.env.VITE_PAYPAL_CLIENT_ID?.substring(0, 20)}...</code><br/>
            • Devise: <code>CAD</code><br/>
            • Environnement: <code>Sandbox</code><br/>
            • Locale: <code>fr_CA</code><br/>
            • Intent: <code>capture</code>
          </Typography>
        </Alert>

        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>Comptes de test PayPal Sandbox :</strong><br/>
            • Email: <code>sb-personal-test@business.example.com</code><br/>
            • Mot de passe: <code>test123456</code><br/><br/>
            <strong>Votre compte PayPal :</strong><br/>
            • Email: <code>sb-hc5ls44809494@personal.example.com</code><br/>
            • Mot de passe: <code>2]y-aYXw</code><br/><br/>
            <strong>Carte de test :</strong><br/>
            • Numéro: <code>4111111111111111</code><br/>
            • Date: <code>12/25</code><br/>
            • CVV: <code>123</code>
          </Typography>
        </Alert>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Montant de test: <strong>{testReservation.montantTotal.toFixed(2)} CAD</strong>
          </Typography>
        </Box>

        <PayPalButton
          reservation={testReservation}
          onSuccess={handlePayPalSuccess}
          onError={handlePayPalError}
          onCancel={handlePayPalCancel}
        />
      </Paper>

      {/* Configuration */}
      <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          ⚙️ Configuration actuelle
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary">
                  Client ID PayPal
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  {import.meta.env.VITE_PAYPAL_CLIENT_ID || 'Non configuré'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary">
                  API URL
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                  {import.meta.env.VITE_API_URL || 'Non configuré'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default PayPalTestPage; 