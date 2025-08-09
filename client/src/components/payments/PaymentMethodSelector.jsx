import React from 'react';
import { 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Chip 
} from '@mui/material';
import {
  CreditCard,
  Payment,
  Store,
  Money
} from '@mui/icons-material';

const PaymentMethodSelector = ({ selectedMethod, onMethodSelect }) => {
  const paymentMethods = [
    {
      id: 'stripe',
      name: 'Carte bancaire',
      description: 'Visa, Mastercard, American Express',
      icon: <CreditCard sx={{ fontSize: 40 }} />,
      color: '#1976d2',
      category: 'online',
      badges: ['Recommandé', 'Instantané']
    },
    {
      id: 'paypal',
      name: 'PayPal',
      description: 'Paiement sécurisé avec PayPal',
      icon: <Payment sx={{ fontSize: 40 }} />,
      color: '#0070ba',
      category: 'online',
      badges: ['Sécurisé', 'Protection acheteur']
    },
    {
      id: 'tpe',
      name: 'Terminal de paiement',
      description: 'Paiement sur place à l\'agence',
      icon: <Store sx={{ fontSize: 40 }} />,
      color: '#ed6c02',
      category: 'offline',
      badges: ['Sur place', 'Toutes cartes']
    },
    {
      id: 'cash',
      name: 'Espèces',
      description: 'Paiement en liquide à l\'agence',
      icon: <Money sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
      category: 'offline',
      badges: ['Liquide', 'Acompte requis']
    }
  ];

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        Choisissez un mode de paiement
      </Typography>
      
      {/* Catégories */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ color: '#1976d2', fontWeight: 'bold' }}>
          🔷 Paiement en ligne (automatique)
        </Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {paymentMethods.filter(method => method.category === 'online').map((method) => (
            <Grid item xs={12} sm={6} key={method.id}>
              <Card
                sx={{
                  cursor: 'pointer',
                  border: selectedMethod === method.id ? `3px solid ${method.color}` : '2px solid #e0e0e0',
                  bgcolor: selectedMethod === method.id ? `${method.color}08` : 'white',
                  transition: 'all 0.3s ease',
                  height: '100%',
                  '&:hover': {
                    border: `3px solid ${method.color}`,
                    boxShadow: 4,
                    transform: 'translateY(-2px)'
                  },
                }}
                onClick={() => onMethodSelect(method.id)}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: method.color,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    {method.icon}
                  </Box>
                  
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {method.name}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {method.description}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, justifyContent: 'center' }}>
                    {method.badges.map((badge, index) => (
                      <Chip
                        key={index}
                        label={badge}
                        size="small"
                        sx={{
                          bgcolor: `${method.color}15`,
                          color: method.color,
                          fontWeight: 'bold'
                        }}
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Typography variant="h6" gutterBottom sx={{ color: '#ed6c02', fontWeight: 'bold' }}>
          🔶 Paiement hors ligne (manuel)
        </Typography>
        <Grid container spacing={2}>
          {paymentMethods.filter(method => method.category === 'offline').map((method) => (
            <Grid item xs={12} sm={6} key={method.id}>
              <Card
                sx={{
                  cursor: 'pointer',
                  border: selectedMethod === method.id ? `3px solid ${method.color}` : '2px solid #e0e0e0',
                  bgcolor: selectedMethod === method.id ? `${method.color}08` : 'white',
                  transition: 'all 0.3s ease',
                  height: '100%',
                  '&:hover': {
                    border: `3px solid ${method.color}`,
                    boxShadow: 4,
                    transform: 'translateY(-2px)'
                  },
                }}
                onClick={() => onMethodSelect(method.id)}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: method.color,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    {method.icon}
                  </Box>
                  
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {method.name}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {method.description}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, justifyContent: 'center' }}>
                    {method.badges.map((badge, index) => (
                      <Chip
                        key={index}
                        label={badge}
                        size="small"
                        sx={{
                          bgcolor: `${method.color}15`,
                          color: method.color,
                          fontWeight: 'bold'
                        }}
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default PaymentMethodSelector; 