import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Button, Alert, List, ListItem, ListItemText, Chip } from '@mui/material';

const PayPalDebug = () => {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = (test, status, message, details = null) => {
    setResults(prev => [...prev, { test, status, message, details, timestamp: new Date() }]);
  };

  const runDiagnostics = async () => {
    setIsLoading(true);
    setResults([]);

    // Test 1: Vérifier les variables d'environnement
    addResult('env-check', 'running', 'Vérification des variables d\'environnement...');
    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
    if (clientId) {
      addResult('env-check', 'success', 'Client ID trouvé', { 
        clientId: clientId.substring(0, 20) + '...',
        length: clientId.length
      });
    } else {
      addResult('env-check', 'error', 'Client ID manquant');
      setIsLoading(false);
      return;
    }

    // Test 2: Charger le SDK PayPal
    addResult('sdk-load', 'running', 'Chargement du SDK PayPal...');
    try {
      await new Promise((resolve, reject) => {
        if (window.paypal) {
          addResult('sdk-load', 'success', 'SDK déjà chargé');
          resolve();
          return;
        }

        const script = document.createElement('script');
        script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=CAD&locale=fr_CA&intent=capture&components=buttons`;
        script.onload = () => {
          addResult('sdk-load', 'success', 'SDK chargé avec succès');
          resolve();
        };
        script.onerror = () => {
          addResult('sdk-load', 'error', 'Erreur chargement SDK');
          reject();
        };
        document.head.appendChild(script);
      });
    } catch (error) {
      addResult('sdk-load', 'error', 'Échec chargement SDK: ' + error.message);
      setIsLoading(false);
      return;
    }

    // Test 3: Tester la création d'order
    addResult('order-test', 'running', 'Test de création d\'order...');
    try {
      if (window.paypal && window.paypal.Buttons) {
        const orderData = await window.paypal.Orders.create({
          intent: 'CAPTURE',
          purchase_units: [{
            amount: {
              currency_code: 'CAD',
              value: '10.00'
            },
            description: 'Test PayPal Sandbox - NASCAR Rental',
            custom_id: 'test-order-debug',
            invoice_id: `TEST-${Date.now()}`
          }]
        });
        
        addResult('order-test', 'success', 'Order créé avec succès', {
          orderID: orderData.id,
          status: orderData.status
        });
      } else {
        addResult('order-test', 'error', 'SDK PayPal non disponible');
      }
    } catch (error) {
      addResult('order-test', 'error', 'Erreur création order: ' + error.message, {
        errorCode: error.code || 'N/A',
        errorDetails: error.details || []
      });
    }

    // Test 4: Vérifier la compatibilité du compte
    addResult('account-check', 'info', 'Informations sur votre compte sandbox', {
      email: 'sb-hc5ls44809494@personal.example.com',
      password: '2]y-aYXw',
      type: 'Personal',
      currency: 'CAD',
      status: 'Active (à vérifier)',
      note: 'Si l\'erreur RE9NRVNU persiste, le compte peut être restreint'
    });

    // Test 5: Suggestions de résolution
    addResult('solutions', 'info', 'Solutions pour résoudre RE9NRVNU', {
      solution1: 'Essayer avec un compte sandbox générique',
      solution2: 'Vérifier que le compte sandbox n\'est pas verrouillé',
      solution3: 'Changer la devise de CAD vers USD',
      solution4: 'Créer un nouveau compte sandbox',
      solution5: 'Vider le cache et redémarrer le navigateur'
    });

    setIsLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'success';
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'running': return 'info';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'running': return '🔄';
      case 'info': return 'ℹ️';
      default: return '📋';
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            🔍 Diagnostic PayPal Sandbox - Erreur RE9NRVNU
          </Typography>
          
          <Alert severity="warning" sx={{ mb: 3 }}>
            <Typography variant="body2">
              <strong>Problème détecté :</strong> Erreur PayPal "Things don't appear to be working at the moment" avec code RE9NRVNU.<br/>
              <strong>Cause probable :</strong> Restriction du compte sandbox ou problème de configuration.<br/>
              <strong>Votre compte :</strong> sb-hc5ls44809494@personal.example.com
            </Typography>
          </Alert>

          <Button 
            variant="contained" 
            onClick={runDiagnostics} 
            disabled={isLoading}
            sx={{ mb: 3 }}
          >
            {isLoading ? '🔄 Diagnostic en cours...' : '🚀 Lancer le diagnostic'}
          </Button>

          {results.length > 0 && (
            <List>
              {results.map((result, index) => (
                <ListItem key={index} sx={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body1" sx={{ mr: 1 }}>
                      {getStatusIcon(result.status)}
                    </Typography>
                    <Chip 
                      label={result.status} 
                      color={getStatusColor(result.status)} 
                      size="small" 
                      sx={{ mr: 1 }}
                    />
                    <Typography variant="body1">
                      {result.message}
                    </Typography>
                  </Box>
                  
                  {result.details && (
                    <Box sx={{ ml: 4, p: 2, bgcolor: 'grey.100', borderRadius: 1, width: '100%' }}>
                      <pre style={{ margin: 0, fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                        {JSON.stringify(result.details, null, 2)}
                      </pre>
                    </Box>
                  )}
                </ListItem>
              ))}
            </List>
          )}

          <Alert severity="info" sx={{ mt: 3 }}>
            <Typography variant="body2">
              <strong>Solutions recommandées :</strong><br/>
              1. Testez avec le compte sandbox générique : sb-47xw3@business.example.com<br/>
              2. Essayez de changer la devise de CAD vers USD<br/>
              3. Vérifiez que votre compte sandbox n'est pas verrouillé<br/>
              4. Créez un nouveau compte sandbox sur developer.paypal.com
            </Typography>
          </Alert>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PayPalDebug; 