import React, { useState } from 'react';
import { 
  Container, 
  Typography, 
  Button, 
  Box, 
  Card, 
  CardContent, 
  Alert,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider
} from '@mui/material';
import { useSelector } from 'react-redux';

const DiagnosticPage = () => {
  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { cars, loading, error } = useSelector(state => state.cars);

  const addResult = (type, message, data = null) => {
    setTestResults(prev => [...prev, {
      type,
      message,
      data,
      timestamp: new Date().toISOString()
    }]);
  };

  const runDiagnostic = async () => {
    setIsRunning(true);
    setTestResults([]);

    // Test 1: État de l'authentification
    addResult('info', 'Test de l\'authentification...', {
      isAuthenticated,
      userRole: user?.role,
      userId: user?.id
    });

    // Test 2: État Redux des voitures
    addResult('info', 'État Redux des voitures', {
      carsCount: cars?.length || 0,
      loading,
      error
    });

    // Test 3: Test API direct
    try {
      addResult('info', 'Test API /api/cars sans authentification...');
      const response1 = await fetch('http://localhost:5001/api/cars');
      const data1 = await response1.json();
      
      if (response1.ok && data1.success) {
        addResult('success', `API publique OK: ${data1.data?.length || 0} voitures trouvées`, data1.data?.slice(0, 3));
      } else {
        addResult('error', 'Échec API publique', { status: response1.status, data: data1 });
      }
    } catch (error) {
      addResult('error', 'Erreur API publique', error.message);
    }

    // Test 4: Test avec authentification
    const accessToken = sessionStorage.getItem('accessToken');
    if (accessToken) {
      try {
        addResult('info', 'Test API /api/cars avec authentification...');
        const response2 = await fetch('http://localhost:5001/api/cars', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const data2 = await response2.json();
        
        if (response2.ok && data2.success) {
          addResult('success', `API authentifiée OK: ${data2.data?.length || 0} voitures trouvées`, data2.data?.slice(0, 3));
        } else {
          addResult('error', 'Échec API authentifiée', { status: response2.status, data: data2 });
        }
      } catch (error) {
        addResult('error', 'Erreur API authentifiée', error.message);
      }

      // Test 5: Vérification du token
      try {
        const tokenParts = accessToken.split('.');
        if (tokenParts.length === 3) {
          const payload = JSON.parse(atob(tokenParts[1]));
          const isExpired = payload.exp * 1000 < Date.now();
          addResult(isExpired ? 'warning' : 'success', 'Analyse du token JWT', {
            userId: payload.userId,
            role: payload.role,
            expiresAt: new Date(payload.exp * 1000).toLocaleString(),
            isExpired
          });
        }
      } catch (error) {
        addResult('error', 'Impossible de décoder le token', error.message);
      }
    } else {
      addResult('warning', 'Aucun token d\'accès trouvé', 'L\'utilisateur n\'est pas connecté');
    }

    setIsRunning(false);
  };

  const getResultColor = (type) => {
    switch (type) {
      case 'success': return 'success';
      case 'error': return 'error';
      case 'warning': return 'warning';
      default: return 'info';
    }
  };

  const getResultIcon = (type) => {
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      default: return 'ℹ️';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        🔍 Diagnostic du Système
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Cette page vous aide à diagnostiquer les problèmes avec l'affichage des voitures et l'authentification.
      </Typography>

      {/* Informations actuelles */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            📊 État Actuel du Système
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
            <Chip 
              label={`Authentifié: ${isAuthenticated ? 'Oui' : 'Non'}`}
              color={isAuthenticated ? 'success' : 'default'}
            />
            <Chip 
              label={`Rôle: ${user?.role || 'Aucun'}`}
              color={user?.role === 'admin' ? 'primary' : 'secondary'}
            />
            <Chip 
              label={`Voitures en Redux: ${cars?.length || 0}`}
              color={cars?.length > 0 ? 'success' : 'warning'}
            />
          </Box>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              Erreur Redux: {error}
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Bouton de diagnostic */}
      <Box sx={{ mb: 3 }}>
        <Button 
          variant="contained" 
          size="large"
          onClick={runDiagnostic}
          disabled={isRunning}
        >
          {isRunning ? '🔄 Diagnostic en cours...' : '🚀 Lancer le diagnostic'}
        </Button>
      </Box>

      {/* Résultats */}
      {testResults.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              📋 Résultats du Diagnostic
            </Typography>
            <List>
              {testResults.map((result, index) => (
                <React.Fragment key={index}>
                  <ListItem>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <span>{getResultIcon(result.type)}</span>
                          <Typography variant="body1">
                            {result.message}
                          </Typography>
                          <Chip 
                            label={result.type} 
                            size="small" 
                            color={getResultColor(result.type)}
                          />
                        </Box>
                      }
                      secondary={
                        result.data && (
                          <Box sx={{ mt: 1, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
                            <pre style={{ margin: 0, fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                              {JSON.stringify(result.data, null, 2)}
                            </pre>
                          </Box>
                        )
                      }
                    />
                  </ListItem>
                  {index < testResults.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            💡 Instructions de Diagnostic
          </Typography>
          <Typography variant="body2" component="div">
            <strong>Problème courant :</strong> Un utilisateur normal ne voit pas les voitures<br/>
            <strong>Causes possibles :</strong>
            <ul>
              <li>Problème de connexion avec l'API</li>
              <li>Token d'authentification expiré</li>
              <li>Erreur dans Redux (state management)</li>
              <li>Serveur backend non démarré</li>
              <li>Problème de permissions (très peu probable car l'API est publique)</li>
            </ul>
            <strong>Actions recommandées :</strong>
            <ol>
              <li>Lancer le diagnostic ci-dessus</li>
              <li>Vérifier que le serveur backend fonctionne sur http://localhost:5001</li>
              <li>Se reconnecter si le token est expiré</li>
              <li>Vérifier la console du navigateur pour les erreurs</li>
            </ol>
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default DiagnosticPage; 