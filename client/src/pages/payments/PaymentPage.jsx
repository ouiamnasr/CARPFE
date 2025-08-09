import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Divider,
  Chip,

  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  Collapse,
  Paper,
  Stack,
} from '@mui/material';
import {
  CreditCard,
  Payment,
  Security,
  AccountBalance,
  Smartphone,
  Store,
  Money,
  ArrowForward,
  CheckCircle,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import { paymentService, reservationService } from '../../services/api.service';
import PayPalButton from '../../components/payments/PayPalButton';

dayjs.locale('fr');

const PaymentPage = () => {
  const { reservationId } = useParams();
  const navigate = useNavigate();

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  
  // États pour la sélection de paiement
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('');
  const [expandedCategory, setExpandedCategory] = useState('');
  
  // États pour les détails de carte
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
  });
  


  // Catégories et méthodes de paiement
  const paymentCategories = [
    {
      id: 'online',
      title: 'Paiement en ligne',
      description: 'Paiements instantanés et sécurisés',
      icon: <CreditCard />,
      color: '#1976d2',
      methods: [
        {
          id: 'stripe',
          name: 'Carte bancaire',
          description: 'Visa, Mastercard, American Express',
          icon: <CreditCard />,
          badges: ['Recommandé', 'Instantané'],
          requiresDetails: true,
        },
        {
          id: 'paypal',
          name: 'PayPal',
          description: 'Paiement sécurisé avec votre compte PayPal',
          icon: <Payment />,
          badges: ['Sécurisé', 'Protection acheteur'],
          requiresDetails: false,
        },
      ],
    },
    {
      id: 'digital',
      title: 'Portefeuilles numériques',
      description: 'Paiement mobile rapide et pratique',
      icon: <Smartphone />,
      color: '#2e7d32',
      methods: [
        {
          id: 'google_pay',
          name: 'Google Pay',
          description: 'Paiement avec votre compte Google',
          icon: <Smartphone />,
          badges: ['Mobile', 'Contactless'],
          requiresDetails: false,
        },
        {
          id: 'apple_pay',
          name: 'Apple Pay',
          description: 'Paiement avec Touch ID ou Face ID',
          icon: <Smartphone />,
          badges: ['iOS', 'Biométrique'],
          requiresDetails: false,
        },
      ],
    },
    {
      id: 'offline',
      title: 'Paiement hors ligne',
      description: 'Paiement sur place ou différé',
      icon: <Store />,
      color: '#ed6c02',
      methods: [
        {
          id: 'tpe',
          name: 'Terminal de paiement (TPE)',
          description: 'Paiement sur place à l\'agence',
          icon: <AccountBalance />,
          badges: ['Sur place', 'Toutes cartes'],
          requiresDetails: false,
        },
        {
          id: 'cash',
          name: 'Espèces',
          description: 'Paiement en liquide à l\'agence',
          icon: <Money />,
          badges: ['Liquide', 'Acompte requis'],
          requiresDetails: false,
        },
      ],
    },
  ];

  const fetchReservation = useCallback(async () => {
    try {
      setLoading(true);
      const response = await reservationService.getReservationById(reservationId);
      if (response.data.success) {
        setReservation(response.data.data);
      } else {
        setError('Réservation non trouvée');
      }
    } catch (error) {
      setError('Erreur lors du chargement de la réservation');
    } finally {
      setLoading(false);
    }
  }, [reservationId]);

  useEffect(() => {
    fetchReservation();
  }, [fetchReservation]);

  const handleCategorySelect = (categoryId) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory('');
    } else {
      setExpandedCategory(categoryId);
      setSelectedCategory(categoryId);
      setSelectedMethod(''); // Reset method when changing category
    }
  };

  const handleMethodSelect = (methodId) => {
    setSelectedMethod(methodId);
    setError('');
  };

  const handleCardDetailChange = (field) => (e) => {
    let value = e.target.value;
    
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

  const validatePayment = () => {
    if (!selectedMethod) {
      setError('Veuillez sélectionner un mode de paiement');
      return false;
    }

    if (selectedMethod === 'stripe') {
      const { cardNumber, expiryDate, cvv, cardholderName } = cardDetails;
      
      if (!cardNumber || cardNumber.replace(/\s/g, '').length !== 16) {
        setError('Numéro de carte invalide (16 chiffres requis)');
        return false;
      }
      
      if (!expiryDate || expiryDate.length !== 5) {
        setError('Date d\'expiration invalide (MM/AA)');
        return false;
      }
      
      if (!cvv || cvv.length !== 3) {
        setError('CVV invalide (3 chiffres requis)');
        return false;
      }
      
      if (!cardholderName.trim()) {
        setError('Nom du titulaire de la carte requis');
        return false;
      }

      // Validation de la date d'expiration
      const [month, year] = expiryDate.split('/');
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100;
      const currentMonth = currentDate.getMonth() + 1;
      
      if (parseInt(month) < 1 || parseInt(month) > 12) {
        setError('Mois d\'expiration invalide');
        return false;
      }
      
      if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
        setError('La carte a expiré');
        return false;
      }
    }

    return true;
  };

  const handlePayment = async () => {
    setError('');

    if (!validatePayment()) {
      return;
    }

    try {
      setProcessing(true);

      // PayPal est géré par le composant PayPalButton
      if (selectedMethod === 'paypal') {
        // Le paiement PayPal est géré directement par le composant PayPalButton
        setError('Veuillez utiliser le bouton PayPal ci-dessous pour finaliser votre paiement');
        setProcessing(false);
        return;
      }

      // Traitement pour Google Pay et Apple Pay
      if (['google_pay', 'apple_pay'].includes(selectedMethod)) {
        const platformName = selectedMethod === 'google_pay' ? 'Google Pay' : 'Apple Pay';
        const platformIcon = selectedMethod === 'google_pay' ? '🅿️' : '🍎';
        
        alert(`${platformIcon} Redirection vers ${platformName}...\n\nVous allez être redirigé vers ${platformName} pour finaliser votre paiement de ${reservation.montantTotal || reservation.totalPrice}€`);
        
        setTimeout(() => {
          navigate('/payment-complete', { 
            state: { 
              paymentId: `${selectedMethod}_${Date.now()}`,
              reservationId,
              status: 'success',
              method: selectedMethod
            } 
          });
        }, 2000);
        
        setProcessing(false);
        return;
      }
      
      // Mapper les méthodes frontend vers les méthodes backend
      const methodMapping = {
        'stripe': 'carte',
        'paypal': 'paypal',
        'google_pay': 'google_pay',
        'apple_pay': 'apple_pay',
        'tpe': 'tpe',
        'cash': 'especes'
      };

      const backendMethod = methodMapping[selectedMethod] || selectedMethod;

      const paymentData = {
        amount: reservation.montantTotal || reservation.totalPrice,
        method: backendMethod,
        cardDetails: selectedMethod === 'stripe' ? cardDetails : undefined,
        metadata: {
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
          selectedMethod: selectedMethod,
          frontendMethod: selectedMethod,
          backendMethod: backendMethod
        }
      };

      const response = await paymentService.processPayment(reservationId, paymentData);
      
      if (response.data.success) {
        const { paymentId, status } = response.data.data;
        
        navigate('/payment-complete', { 
          state: { 
            paymentId,
            reservationId,
            status: status || 'success',
            method: selectedMethod
          } 
        });
      } else {
        setError(response.data.message || 'Erreur lors du traitement du paiement');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Erreur lors du paiement';
      setError(errorMessage);
    } finally {
      setProcessing(false);
    }
  };





  const renderPaymentMethodCard = (method, categoryColor) => {
    const isSelected = selectedMethod === method.id;
    
    return (
      <Card
        key={method.id}
        sx={{
          cursor: 'pointer',
          border: isSelected ? `2px solid ${categoryColor}` : '1px solid #e0e0e0',
          bgcolor: isSelected ? `${categoryColor}08` : 'white',
          transition: 'all 0.2s ease',
          '&:hover': {
            border: `2px solid ${categoryColor}`,
            boxShadow: 2,
          },
        }}
        onClick={() => handleMethodSelect(method.id)}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                bgcolor: categoryColor,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                mr: 2,
              }}
            >
              {method.icon}
            </Box>
            
            <Box sx={{ flexGrow: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {method.name}
                </Typography>
                {isSelected && <CheckCircle sx={{ color: categoryColor, fontSize: 20 }} />}
              </Box>
              <Typography variant="body2" color="text.secondary">
                {method.description}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {method.badges.map((badge, index) => (
              <Chip
                key={index}
                label={badge}
                size="small"
                sx={{
                  bgcolor: `${categoryColor}15`,
                  color: categoryColor,
                  fontWeight: 'medium',
                }}
              />
            ))}
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderCardDetailsForm = () => {
    if (selectedMethod !== 'stripe') return null;

    return (
      <Collapse in={selectedMethod === 'stripe'} timeout={300}>
        <Paper sx={{ p: 3, mt: 3, bgcolor: '#f8f9fa' }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CreditCard />
            Informations de la carte
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Numéro de carte"
                value={cardDetails.cardNumber}
                onChange={handleCardDetailChange('cardNumber')}
                placeholder="1234 5678 9012 3456"
                required
                InputProps={{
                  endAdornment: (
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Box sx={{ 
                        bgcolor: '#eb001b', 
                        color: 'white', 
                        px: 0.5, 
                        py: 0.25, 
                        borderRadius: 0.5, 
                        fontSize: '0.7rem',
                        fontWeight: 'bold'
                      }}>
                        MC
                      </Box>
                      <Box sx={{ 
                        bgcolor: '#1a1f71', 
                        color: 'white', 
                        px: 0.5, 
                        py: 0.25, 
                        borderRadius: 0.5, 
                        fontSize: '0.7rem',
                        fontWeight: 'bold'
                      }}>
                        VISA
                      </Box>
                    </Box>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Date d'expiration"
                value={cardDetails.expiryDate}
                onChange={handleCardDetailChange('expiryDate')}
                placeholder="MM/AA"
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="CVV"
                value={cardDetails.cvv}
                onChange={handleCardDetailChange('cvv')}
                placeholder="123"
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom du titulaire"
                value={cardDetails.cardholderName}
                onChange={handleCardDetailChange('cardholderName')}
                placeholder="NOM Prénom"
                required
              />
            </Grid>
          </Grid>
        </Paper>
      </Collapse>
    );
  };

  const renderPayPalForm = () => {
    if (selectedMethod !== 'paypal') return null;

    return (
      <Collapse in={selectedMethod === 'paypal'} timeout={300}>
        <PayPalButton
          reservation={reservation}
          onSuccess={(details) => {
            navigate('/payment-complete', { 
              state: { 
                paymentId: details.paymentID,
                reservationId,
                status: 'success',
                method: 'paypal',
                orderID: details.orderID
              } 
            });
          }}
          onError={(error) => {
            console.error('❌ [PAYPAL] Erreur paiement:', error);
            setError('Erreur lors du paiement PayPal. Veuillez réessayer.');
          }}
          onCancel={() => {
            console.log('⚠️ [PAYPAL] Paiement annulé');
            setError('Paiement PayPal annulé');
          }}
          disabled={processing}
        />
      </Collapse>
    );
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (!reservation) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">
          Réservation non trouvée
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
        Finaliser le paiement
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={4}>
        {/* Résumé de la réservation */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ position: 'sticky', top: 24 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Résumé de la réservation
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  {reservation.carId?.brand} {reservation.carId?.model}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Du {dayjs(reservation.dateDebut || reservation.startDate).format('DD MMMM YYYY')}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Au {dayjs(reservation.dateFin || reservation.endDate).format('DD MMMM YYYY')}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Prix de la location:</Typography>
                <Typography>{reservation.montantTotal || reservation.totalPrice}€</Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Assurance:</Typography>
                <Typography>Incluse</Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Taxes:</Typography>
                <Typography>Incluses</Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6">Total à payer:</Typography>
                <Typography variant="h6" color="primary">
                  {reservation.montantTotal || reservation.totalPrice}€
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', p: 2, bgcolor: 'success.50', borderRadius: 1 }}>
                <Security sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="body2" color="success.dark">
                  Paiement 100% sécurisé et crypté
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Interface de paiement */}
        <Grid item xs={12} lg={8}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
            Choisissez votre mode de paiement
          </Typography>

          <Stack spacing={3}>
            {paymentCategories.map((category) => (
              <Paper
                key={category.id}
                elevation={expandedCategory === category.id ? 4 : 1}
                sx={{
                  overflow: 'hidden',
                  border: expandedCategory === category.id ? `2px solid ${category.color}` : '1px solid #e0e0e0',
                }}
              >
                {/* En-tête de catégorie */}
                <Box
                  sx={{
                    p: 3,
                    cursor: 'pointer',
                    bgcolor: expandedCategory === category.id ? `${category.color}08` : 'white',
                    borderBottom: expandedCategory === category.id ? `1px solid ${category.color}20` : 'none',
                    '&:hover': {
                      bgcolor: `${category.color}05`,
                    },
                  }}
                  onClick={() => handleCategorySelect(category.id)}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          width: 56,
                          height: 56,
                          bgcolor: category.color,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                        }}
                      >
                        {category.icon}
                      </Box>
                      
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: category.color }}>
                          {category.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {category.description}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        label={`${category.methods.length} options`}
                        size="small"
                        sx={{ bgcolor: `${category.color}15`, color: category.color }}
                      />
                      {expandedCategory === category.id ? (
                        <ExpandLess sx={{ color: category.color }} />
                      ) : (
                        <ExpandMore sx={{ color: category.color }} />
                      )}
                    </Box>
                  </Box>
                </Box>

                {/* Méthodes de paiement */}
                <Collapse in={expandedCategory === category.id} timeout={300}>
                  <Box sx={{ p: 3, pt: 2 }}>
                    <Grid container spacing={2}>
                      {category.methods.map((method) => (
                        <Grid item xs={12} sm={6} key={method.id}>
                          {renderPaymentMethodCard(method, category.color)}
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                </Collapse>
              </Paper>
            ))}
          </Stack>

          {/* Formulaire de détails de carte */}
          {renderCardDetailsForm()}

          {/* Formulaire PayPal */}
          {renderPayPalForm()}

          {/* Instructions spéciales pour certaines méthodes */}
          {selectedMethod === 'tpe' && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Paiement par TPE:</strong><br/>
                • Rendez-vous à notre agence avec votre carte<br/>
                • Paiement accepté: cartes bancaires, sans contact, Apple/Google Pay<br/>
                • Votre réservation sera confirmée immédiatement<br/>
                • <strong>Adresse:</strong> 123 Rue de la Location, 75001 Paris<br/>
                • <strong>Horaires:</strong> Lun-Ven 9h-18h, Sam 9h-16h
              </Typography>
            </Alert>
          )}

          {selectedMethod === 'cash' && (
            <Alert severity="warning" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Paiement en espèces:</strong><br/>
                • Acompte de 20% requis aujourd'hui: <strong>{Math.round((reservation.montantTotal || reservation.totalPrice) * 0.2)}€</strong><br/>
                • Solde à régler à la récupération: <strong>{Math.round((reservation.montantTotal || reservation.totalPrice) * 0.8)}€</strong><br/>
                • Apportez une pièce d'identité et votre permis<br/>
                • <strong>Adresse:</strong> 123 Rue de la Location, 75001 Paris
              </Typography>
            </Alert>
          )}

          {/* Bouton de paiement */}
          {selectedMethod && (
            <Box sx={{ mt: 4 }}>
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handlePayment}
                disabled={processing}
                endIcon={processing ? <CircularProgress size={20} /> : <ArrowForward />}
                sx={{
                  py: 2,
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                }}
              >
                {processing
                  ? 'Traitement en cours...'
                  : `Payer ${reservation.montantTotal || reservation.totalPrice}€`
                }
              </Button>
            </Box>
          )}
        </Grid>
      </Grid>


    </Container>
  );
};

export default PaymentPage; 