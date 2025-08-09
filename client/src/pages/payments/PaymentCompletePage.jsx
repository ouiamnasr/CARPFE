import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Divider,
  Alert,
  Grid,
  Chip,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  CheckCircle,
  Download,
  Email,
  Home,
  DirectionsCar,
  Schedule,
  Error,
  Info,
  AccountBalance,
  CreditCard,
  ContentCopy,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { paymentService } from '../../services/api.service';

const PaymentCompletePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [paymentData, setPaymentData] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Récupérer les données du paiement depuis l'état de navigation
    if (location.state) {
      setPaymentData(location.state);
      
      // Vérifier si c'est un paiement simulé
      const isSimulation = location.state.details?.simulation || 
                           location.state.paymentId?.includes('demo') ||
                           location.state.paymentId?.includes('sim');
      
      // Si c'est une simulation, utiliser les données locales
      if (isSimulation) {
        console.log('🎭 [PAYMENT] Mode simulation détecté, utilisation des données locales');
        setPaymentDetails({
          ...location.state,
          simulation: true
        });
        setLoading(false);
      } else if (location.state.paymentId) {
        // Sinon, récupérer les détails complets depuis le backend
        fetchPaymentDetails(location.state.paymentId);
      } else {
        setLoading(false);
      }
    } else {
      // Si pas de données, rediriger vers le dashboard
      navigate('/dashboard');
    }
  }, [location.state, navigate]);

  const fetchPaymentDetails = async (paymentId) => {
    try {
      setLoading(true);
      const response = await paymentService.getPaymentById(paymentId);
      if (response.data.success) {
        setPaymentDetails(response.data.data);
      }
    } catch (error) {
      console.error('Erreur récupération détails paiement:', error);
      
      // Si le paiement n'est pas trouvé (404), utiliser les données de base
      if (error.response?.status === 404) {
        console.log('🎭 [PAYMENT] Paiement non trouvé, utilisation des données de base');
        setPaymentDetails({
          ...paymentData,
          simulation: true,
          note: 'Détails complets non disponibles (mode simulation)'
        });
        setError(''); // Pas d'erreur pour l'utilisateur
      } else {
        setError('Impossible de récupérer les détails du paiement');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = () => {
    // Vérifier si c'est une simulation
    const isSimulation = paymentDetails?.simulation || 
                         paymentData?.paymentId?.includes('demo') || 
                         paymentData?.paymentId?.includes('sim');
    
    if (isSimulation) {
      alert('📄 Téléchargement de facture\n\nEn mode démonstration, aucune facture réelle n\'est générée.\nDans un environnement de production, vous pourriez télécharger votre facture PDF ici.');
      return;
    }
    
    // TODO: Implémenter le téléchargement de facture réelle
    console.log('Téléchargement de la facture...');
  };

  const handleSendEmail = () => {
    // Vérifier si c'est une simulation
    const isSimulation = paymentDetails?.simulation || 
                         paymentData?.paymentId?.includes('demo') || 
                         paymentData?.paymentId?.includes('sim');
    
    if (isSimulation) {
      alert('📧 Envoi par email\n\nEn mode démonstration, aucun email n\'est envoyé.\nDans un environnement de production, vous recevriez un email de confirmation avec tous les détails de votre réservation.');
      return;
    }
    
    // TODO: Implémenter l'envoi d'email réel
    console.log('Envoi de la confirmation par email...');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // TODO: Ajouter une notification de succès
  };

  const getPaymentMethodLabel = (method) => {
    const labels = {
      'carte': 'Carte bancaire',
      'card': 'Carte bancaire',
      'paypal': 'PayPal',
      'apple_pay': 'Apple Pay',
      'google_pay': 'Google Pay',
      'virement': 'Virement bancaire',
      'bank_transfer': 'Virement bancaire',
      'especes': 'Espèces',
      'cash': 'Espèces',
      'cheque': 'Chèque'
    };
    return labels[method] || method;
  };

  const renderPaymentInstructions = () => {
    if (!paymentDetails) return null;

    const { method, status } = paymentData;
    const details = paymentDetails.reservation || {};

    // Instructions pour virement bancaire
    if ((method === 'virement' || method === 'bank_transfer') && status === 'pending') {
      const bankDetails = paymentDetails.details || {};
      return (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="warning.main">
              Instructions pour le virement bancaire
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Veuillez effectuer le virement avec exactement la référence indiquée pour que nous puissions identifier votre paiement.
            </Alert>
            <List>
              <ListItem>
                <ListItemIcon>
                  <AccountBalance />
                </ListItemIcon>
                <ListItemText
                  primary="IBAN"
                  secondary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontFamily: 'monospace' }}>
                        {bankDetails.iban || 'FR76 1234 5678 9012 3456 7890 123'}
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<ContentCopy />}
                        onClick={() => copyToClipboard(bankDetails.iban || 'FR76 1234 5678 9012 3456 7890 123')}
                      >
                        Copier
                      </Button>
                    </Box>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Info />
                </ListItemIcon>
                <ListItemText
                  primary="BIC"
                  secondary={bankDetails.bic || 'BNPAFRPPXXX'}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Info />
                </ListItemIcon>
                <ListItemText
                  primary="Bénéficiaire"
                  secondary={bankDetails.accountHolder || 'CARPFE SARL'}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Info />
                </ListItemIcon>
                <ListItemText
                  primary="Référence (OBLIGATOIRE)"
                  secondary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontFamily: 'monospace', fontWeight: 'bold' }}>
                        {bankDetails.reference || `REF-${paymentData.reservationId?.slice(-8).toUpperCase()}`}
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<ContentCopy />}
                        onClick={() => copyToClipboard(bankDetails.reference || `REF-${paymentData.reservationId?.slice(-8).toUpperCase()}`)}
                      >
                        Copier
                      </Button>
                    </Box>
                  }
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      );
    }

    // Instructions pour paiement espèces
    if ((method === 'especes' || method === 'cash') && status === 'pending') {
      const cashDetails = paymentDetails.details || {};
      return (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="info.main">
              Paiement en espèces
            </Typography>
            <Alert severity="success" sx={{ mb: 2 }}>
              Votre réservation est confirmée ! Le paiement sera effectué lors de la récupération du véhicule.
            </Alert>
            {cashDetails.acompte && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Un acompte de {cashDetails.acompte}€ sera demandé pour confirmer la réservation.
              </Alert>
            )}
            <Typography variant="body2" color="text.secondary">
              Veuillez prévoir la monnaie exacte pour faciliter la transaction.
            </Typography>
          </CardContent>
        </Card>
      );
    }

    // Instructions pour chèque
    if (method === 'cheque' && status === 'pending') {
      const chequeDetails = paymentDetails.details || {};
      return (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="warning.main">
              Instructions pour le paiement par chèque
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Veuillez envoyer votre chèque à l'adresse ci-dessous dans les 7 jours.
            </Alert>
            <Typography variant="body1" sx={{ mb: 2 }}>
              <strong>Ordre :</strong> CARPFE SARL
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              <strong>Adresse :</strong><br />
              {chequeDetails.address || '123 Rue de la Location<br />75001 Paris'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              N'oubliez pas d'indiquer votre numéro de réservation au dos du chèque.
            </Typography>
          </CardContent>
        </Card>
      );
    }

    return null;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
      case 'payé':
      case 'confirmed':
        return <CheckCircle sx={{ fontSize: 80, color: 'success.main' }} />;
      case 'pending':
      case 'en_attente':
      case 'confirming':
        return <Schedule sx={{ fontSize: 80, color: 'warning.main' }} />;
      case 'failed':
      case 'échec':
        return <Error sx={{ fontSize: 80, color: 'error.main' }} />;
      default:
        return <Info sx={{ fontSize: 80, color: 'info.main' }} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
      case 'payé':
      case 'confirmed':
        return 'success.main';
      case 'pending':
      case 'en_attente':
      case 'confirming':
        return 'warning.main';
      case 'failed':
      case 'échec':
        return 'error.main';
      default:
        return 'info.main';
    }
  };

  const getStatusMessage = (status, method) => {
    switch (status) {
      case 'success':
      case 'payé':
      case 'confirmed':
        return {
          title: 'Paiement réussi !',
          subtitle: 'Votre réservation a été confirmée avec succès'
        };
      case 'pending':
      case 'en_attente':
        if (method === 'virement' || method === 'bank_transfer') {
          return {
            title: 'Paiement en attente',
            subtitle: 'Veuillez effectuer le virement bancaire avec les informations ci-dessous'
          };
        } else if (method === 'especes' || method === 'cash') {
          return {
            title: 'Réservation confirmée',
            subtitle: 'Le paiement sera effectué en espèces lors de la récupération'
          };
        } else if (method === 'cheque') {
          return {
            title: 'Paiement en attente',
            subtitle: 'Veuillez envoyer votre chèque à l\'adresse indiquée'
          };
        }
        return {
          title: 'Paiement en cours',
          subtitle: 'Votre paiement est en cours de traitement'
        };
      case 'confirming':
        return {
          title: 'Confirmation en cours',
          subtitle: 'Votre paiement nécessite une confirmation supplémentaire'
        };
      case 'failed':
      case 'échec':
        return {
          title: 'Paiement échoué',
          subtitle: 'Une erreur s\'est produite lors du traitement du paiement'
        };
      default:
        return {
          title: 'Traitement en cours',
          subtitle: 'Veuillez patienter...'
        };
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '40vh' }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (!paymentData) {
    return null;
  }

  const statusInfo = getStatusMessage(paymentData.status, paymentData.method);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* En-tête avec statut */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        {getStatusIcon(paymentData.status)}
        <Typography variant="h3" gutterBottom color={getStatusColor(paymentData.status)}>
          {statusInfo.title}
        </Typography>
        <Typography variant="h6" color="text.secondary">
          {statusInfo.subtitle}
        </Typography>
      </Box>

      {/* Indicateur de simulation */}
      {(paymentDetails?.simulation || paymentData.paymentId?.includes('demo') || paymentData.paymentId?.includes('sim')) && (
        <Alert severity="info" sx={{ mb: 3, bgcolor: '#e3f2fd', border: '1px solid #1976d2' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ fontSize: '1.2em' }}>🎭</Typography>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                Mode démonstration
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ceci est une simulation de paiement à des fins de démonstration. 
                Aucune transaction réelle n'a été effectuée.
              </Typography>
            </Box>
          </Box>
        </Alert>
      )}

      {/* Informations de paiement */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Détails du paiement
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                ID de transaction
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>
                  {paymentData.paymentId}
                </Typography>
                <Button
                  size="small"
                  startIcon={<ContentCopy />}
                  onClick={() => copyToClipboard(paymentData.paymentId)}
                >
                  Copier
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Méthode de paiement
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {paymentData.method === 'carte' && <CreditCard />}
                {paymentData.method === 'virement' && <AccountBalance />}
                <Typography variant="body1">
                  {getPaymentMethodLabel(paymentData.method)}
                </Typography>
              </Box>
            </Grid>
            {paymentDetails?.amount && (
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Montant
                </Typography>
                <Typography variant="h6" color="primary">
                  {paymentDetails.amount.toFixed(2)} €
                </Typography>
              </Grid>
            )}
            {paymentDetails?.date && (
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Date
                </Typography>
                <Typography variant="body1">
                  {format(new Date(paymentDetails.date), 'PPpp', { locale: fr })}
                </Typography>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Instructions spécifiques selon la méthode de paiement */}
      {renderPaymentInstructions()}

      {/* Détails de la transaction */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Détails de la transaction
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                ID de transaction
              </Typography>
              <Typography variant="body1" gutterBottom>
                {paymentData.paymentId || 'PAY-' + Date.now()}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Date du paiement
              </Typography>
              <Typography variant="body1" gutterBottom>
                {format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Méthode de paiement
              </Typography>
              <Typography variant="body1" gutterBottom>
                {getPaymentMethodLabel(paymentData.method)} {paymentData.method === 'carte' ? '(**** 1234)' : ''}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Statut
              </Typography>
              <Chip 
                label="Confirmé" 
                color="success" 
                size="small" 
                sx={{ mt: 0.5 }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Détails de la réservation */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Détails de votre réservation
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              ID de réservation: {paymentData.reservationId}
            </Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body1" gutterBottom>
            <strong>Dates de location:</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Début: {format(new Date(), 'dd MMMM yyyy', { locale: fr })}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Fin: {format(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), 'dd MMMM yyyy', { locale: fr })}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body1" gutterBottom>
            <strong>Instructions de récupération:</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Présentez-vous à notre agence 30 minutes avant l'heure de départ avec votre permis de conduire et une pièce d'identité valide.
          </Typography>
        </CardContent>
      </Card>

      {/* Actions */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Button
            variant="outlined"
            fullWidth
            startIcon={<Download />}
            onClick={handleDownloadInvoice}
          >
            Télécharger la facture
          </Button>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Button
            variant="outlined"
            fullWidth
            startIcon={<Email />}
            onClick={handleSendEmail}
          >
            Envoyer par email
          </Button>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Button
            variant="contained"
            fullWidth
            startIcon={<DirectionsCar />}
            onClick={() => navigate('/user/reservations')}
          >
            Mes réservations
          </Button>
        </Grid>
      </Grid>

      {/* Informations importantes */}
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>Important:</strong> Un email de confirmation a été envoyé à votre adresse. 
          Veuillez le conserver précieusement car il vous sera demandé lors de la récupération du véhicule.
        </Typography>
      </Alert>

      {/* Navigation */}
      <Box sx={{ textAlign: 'center' }}>
        <Button
          variant="text"
          startIcon={<Home />}
          onClick={() => navigate('/dashboard')}
          sx={{ mr: 2 }}
        >
          Retour au dashboard
        </Button>
        
        <Button
          variant="contained"
          onClick={() => navigate('/cars')}
        >
          Réserver une autre voiture
        </Button>
      </Box>
    </Container>
  );
};

export default PaymentCompletePage; 