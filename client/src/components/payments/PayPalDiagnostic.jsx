import React, { useEffect, useState, useRef } from 'react';
import { 
  Box, 
  Typography, 
  Alert, 
  Button, 
  Paper, 
  Grid, 
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress
} from '@mui/material';
import { 
  ExpandMore,
  CheckCircle,
  Error,
  Warning,
  Info,
  Refresh,
  PlayArrow,
  Bug
} from '@mui/icons-material';

const PayPalDiagnostic = ({ reservation, onForceRender }) => {
  const [diagnostics, setDiagnostics] = useState([]);
  const [sdkStatus, setSdkStatus] = useState('checking');
  const [buttonStatus, setButtonStatus] = useState('not-rendered');
  const [logs, setLogs] = useState([]);
  const intervalRef = useRef(null);
  const logIntervalRef = useRef(null);

  const addLog = (level, message, data = null) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev.slice(-19), { timestamp, level, message, data }]);
  };

  const runDiagnostics = () => {
    const results = [];

    // 1. Vérifier les variables d'environnement
    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
    const apiUrl = import.meta.env.VITE_API_URL;

    if (clientId && clientId.length > 20) {
      results.push({
        id: 'env-client-id',
        status: 'success',
        title: 'Client ID PayPal',
        message: `Configuré (${clientId.substring(0, 20)}...)`
      });
    } else {
      results.push({
        id: 'env-client-id',
        status: 'error',
        title: 'Client ID PayPal',
        message: 'Manquant ou invalide dans .env'
      });
    }

    if (apiUrl) {
      results.push({
        id: 'env-api-url',
        status: 'success',
        title: 'API URL',
        message: apiUrl
      });
    } else {
      results.push({
        id: 'env-api-url',
        status: 'warning',
        title: 'API URL',
        message: 'Non configurée'
      });
    }

    // 2. Vérifier le SDK PayPal
    if (window.paypal) {
      results.push({
        id: 'sdk-loaded',
        status: 'success',
        title: 'SDK PayPal',
        message: 'Chargé et disponible'
      });

      // Vérifier les composants PayPal
      if (window.paypal.Buttons) {
        results.push({
          id: 'sdk-buttons',
          status: 'success',
          title: 'PayPal.Buttons',
          message: 'Fonction disponible'
        });
      } else {
        results.push({
          id: 'sdk-buttons',
          status: 'error',
          title: 'PayPal.Buttons',
          message: 'Fonction manquante'
        });
      }
    } else {
      results.push({
        id: 'sdk-loaded',
        status: 'error',
        title: 'SDK PayPal',
        message: 'Non chargé ou script bloqué'
      });
    }

    // 3. Vérifier les scripts dans le DOM
    const paypalScripts = document.querySelectorAll('script[src*="paypal.com/sdk"]');
    if (paypalScripts.length > 0) {
      results.push({
        id: 'dom-scripts',
        status: 'success',
        title: 'Scripts PayPal',
        message: `${paypalScripts.length} script(s) trouvé(s)`
      });
    } else {
      results.push({
        id: 'dom-scripts',
        status: 'warning',
        title: 'Scripts PayPal',
        message: 'Aucun script PayPal trouvé dans le DOM'
      });
    }

    // 4. Vérifier les conteneurs de boutons
    const buttonContainers = document.querySelectorAll('[data-paypal-container]');
    const paypalButtons = document.querySelectorAll('.paypal-buttons');
    
    results.push({
      id: 'dom-containers',
      status: buttonContainers.length > 0 || paypalButtons.length > 0 ? 'success' : 'warning',
      title: 'Conteneurs boutons',
      message: `${buttonContainers.length} conteneur(s), ${paypalButtons.length} bouton(s)`
    });

    // 5. Vérifier la réservation
    if (reservation && reservation._id) {
      const amount = reservation.montantTotal || reservation.totalPrice;
      if (amount && amount > 0) {
        results.push({
          id: 'reservation-valid',
          status: 'success',
          title: 'Données de réservation',
          message: `ID: ${reservation._id}, Montant: ${amount} CAD`
        });
      } else {
        results.push({
          id: 'reservation-valid',
          status: 'error',
          title: 'Données de réservation',
          message: 'Montant invalide ou manquant'
        });
      }
    } else {
      results.push({
        id: 'reservation-valid',
        status: 'error',
        title: 'Données de réservation',
        message: 'Réservation manquante ou invalide'
      });
    }

    setDiagnostics(results);
    addLog('info', `Diagnostic complet: ${results.length} vérifications`);
  };

  const checkButtonStatus = () => {
    const containers = document.querySelectorAll('[data-paypal-container], .paypal-buttons, [id*="paypal"]');
    let hasButton = false;
    let hasError = false;

    containers.forEach(container => {
      if (container.children.length > 0) {
        hasButton = true;
      }
      if (container.textContent.includes('error') || container.textContent.includes('Error')) {
        hasError = true;
      }
    });

    if (hasError) {
      setButtonStatus('error');
      addLog('error', 'Erreur détectée dans les conteneurs PayPal');
    } else if (hasButton) {
      setButtonStatus('rendered');
      addLog('success', 'Bouton PayPal détecté dans le DOM');
    } else {
      setButtonStatus('empty');
      addLog('warning', 'Conteneurs PayPal vides');
    }
  };

  const checkSDKStatus = () => {
    if (window.paypal && window.paypal.Buttons) {
      setSdkStatus('loaded');
      addLog('success', 'SDK PayPal chargé et fonctionnel');
    } else if (window.paypal) {
      setSdkStatus('partial');
      addLog('warning', 'SDK PayPal partiellement chargé');
    } else {
      setSdkStatus('missing');
      addLog('error', 'SDK PayPal non disponible');
    }
  };

  const forceSDKReload = () => {
    addLog('info', 'Rechargement forcé du SDK PayPal...');
    
    // Supprimer les scripts existants
    const existingScripts = document.querySelectorAll('script[src*="paypal.com"]');
    existingScripts.forEach(script => script.remove());
    
    // Recréer le script
    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
    if (clientId) {
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=CAD&locale=fr_CA&intent=capture&components=buttons`;
      script.onload = () => {
        addLog('success', 'SDK rechargé avec succès');
        runDiagnostics();
      };
      script.onerror = () => {
        addLog('error', 'Erreur lors du rechargement du SDK');
      };
      document.head.appendChild(script);
    }
  };

  const testButtonCreation = () => {
    addLog('info', 'Test de création d\'un bouton PayPal...');
    
    if (!window.paypal || !window.paypal.Buttons) {
      addLog('error', 'SDK PayPal non disponible pour le test');
      return;
    }

    const testContainer = document.getElementById('paypal-test-container');
    if (!testContainer) {
      addLog('error', 'Conteneur de test non trouvé');
      return;
    }

    testContainer.innerHTML = '';

    try {
      const buttons = window.paypal.Buttons({
        style: {
          layout: 'vertical',
          color: 'blue',
          shape: 'rect',
          label: 'paypal',
          height: 40
        },
        createOrder: () => {
          addLog('info', 'createOrder appelé - simulation OK');
          return Promise.resolve('FAKE_ORDER_ID');
        },
        onApprove: () => {
          addLog('info', 'onApprove appelé - simulation OK');
        },
        onError: (err) => {
          addLog('error', 'Erreur du bouton test', err);
        }
      });

      buttons.render('#paypal-test-container').then(() => {
        addLog('success', 'Bouton de test créé avec succès !');
        setButtonStatus('test-success');
      }).catch(err => {
        addLog('error', 'Erreur lors du rendu du bouton test', err);
        setButtonStatus('test-failed');
      });

    } catch (error) {
      addLog('error', 'Exception lors de la création du bouton', error);
    }
  };

  useEffect(() => {
    runDiagnostics();
    checkSDKStatus();
    checkButtonStatus();

    // Surveillance continue
    intervalRef.current = setInterval(() => {
      checkSDKStatus();
      checkButtonStatus();
    }, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (logIntervalRef.current) clearInterval(logIntervalRef.current);
    };
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'success';
      case 'error': return 'error';
      case 'warning': return 'warning';
      default: return 'info';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckCircle color="success" />;
      case 'error': return <Error color="error" />;
      case 'warning': return <Warning color="warning" />;
      default: return <Info color="info" />;
    }
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Bug color="primary" />
          Diagnostic PayPal en Temps Réel
        </Typography>

        {/* Status général */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={4}>
            <Alert severity={getStatusColor(sdkStatus === 'loaded' ? 'success' : 'error')}>
              <Typography variant="body2">
                <strong>SDK:</strong> {
                  sdkStatus === 'loaded' ? 'Chargé' :
                  sdkStatus === 'partial' ? 'Partiel' :
                  sdkStatus === 'missing' ? 'Manquant' : 'Vérification...'
                }
              </Typography>
            </Alert>
          </Grid>
          <Grid item xs={4}>
            <Alert severity={getStatusColor(
              buttonStatus === 'rendered' || buttonStatus === 'test-success' ? 'success' : 
              buttonStatus === 'error' || buttonStatus === 'test-failed' ? 'error' : 'warning'
            )}>
              <Typography variant="body2">
                <strong>Bouton:</strong> {
                  buttonStatus === 'rendered' ? 'Rendu' :
                  buttonStatus === 'test-success' ? 'Test OK' :
                  buttonStatus === 'error' || buttonStatus === 'test-failed' ? 'Erreur' :
                  buttonStatus === 'empty' ? 'Vide' : 'En attente'
                }
              </Typography>
            </Alert>
          </Grid>
          <Grid item xs={4}>
            <Alert severity="info">
              <Typography variant="body2">
                <strong>Logs:</strong> {logs.length} entrées
              </Typography>
            </Alert>
          </Grid>
        </Grid>

        {/* Actions rapides */}
        <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="small"
            startIcon={<Refresh />}
            onClick={runDiagnostics}
          >
            Rafraîchir
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<PlayArrow />}
            onClick={testButtonCreation}
            disabled={sdkStatus !== 'loaded'}
          >
            Test Bouton
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={forceSDKReload}
            color="warning"
          >
            Recharger SDK
          </Button>
          {onForceRender && (
            <Button
              variant="outlined"
              size="small"
              onClick={onForceRender}
              color="secondary"
            >
              Forcer Rendu
            </Button>
          )}
        </Box>

        {/* Conteneur de test */}
        <Box id="paypal-test-container" sx={{ 
          minHeight: 60, 
          border: '2px dashed #ccc', 
          borderRadius: 1, 
          p: 2, 
          mb: 3,
          bgcolor: '#f9f9f9'
        }}>
          <Typography variant="caption" color="text.secondary">
            Zone de test pour bouton PayPal (sera créé quand vous cliquez sur "Test Bouton")
          </Typography>
        </Box>

        {/* Détails du diagnostic */}
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="subtitle1">
              📊 Résultats Détaillés ({diagnostics.length} vérifications)
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <List dense>
              {diagnostics.map((diagnostic) => (
                <ListItem key={diagnostic.id}>
                  <ListItemIcon>
                    {getStatusIcon(diagnostic.status)}
                  </ListItemIcon>
                  <ListItemText
                    primary={diagnostic.title}
                    secondary={diagnostic.message}
                  />
                  <Chip 
                    label={diagnostic.status} 
                    size="small" 
                    color={getStatusColor(diagnostic.status)}
                  />
                </ListItem>
              ))}
            </List>
          </AccordionDetails>
        </Accordion>

        {/* Logs en temps réel */}
        <Accordion sx={{ mt: 2 }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="subtitle1">
              📝 Logs en Temps Réel ({logs.length}/20)
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ maxHeight: 200, overflow: 'auto', bgcolor: '#f5f5f5', p: 1, borderRadius: 1 }}>
              {logs.slice(-20).map((log, index) => (
                <Typography 
                  key={index} 
                  variant="caption" 
                  sx={{ 
                    display: 'block',
                    fontFamily: 'monospace',
                    color: log.level === 'error' ? 'error.main' : 
                           log.level === 'success' ? 'success.main' :
                           log.level === 'warning' ? 'warning.main' : 'text.primary'
                  }}
                >
                  [{log.timestamp}] {log.level.toUpperCase()}: {log.message}
                  {log.data && <span style={{ color: '#666' }}> | Data: {JSON.stringify(log.data)}</span>}
                </Typography>
              ))}
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Instructions d'urgence */}
        <Alert severity="info" sx={{ mt: 2 }}>
          <Typography variant="body2">
            <strong>🆘 Si le bouton ne s'affiche toujours pas :</strong><br/>
            1. Vérifiez que SDK = "Chargé" et Bouton = "Test OK"<br/>
            2. Essayez "Recharger SDK" puis "Test Bouton"<br/>
            3. Videz le cache navigateur (Ctrl+Shift+R)<br/>
            4. Désactivez temporairement votre bloqueur de publicité<br/>
            5. Essayez un autre navigateur (Chrome/Firefox)
          </Typography>
        </Alert>
      </Paper>
    </Box>
  );
};

export default PayPalDiagnostic; 