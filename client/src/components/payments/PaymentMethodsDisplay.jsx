import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  Divider,
  Stack,
  IconButton,
  Tooltip,
  Paper,
} from '@mui/material';
import {
  ExpandMore,
  Info,
  Star,
  Security,
  Schedule,
  Euro,
} from '@mui/icons-material';
import {
  getPaymentMethodsGroupedByCategory,
  getAllCategories,
  getRecommendedPaymentMethods,
  getValidPaymentMethods,
} from '../../utils/paymentMethods';

const PaymentMethodsDisplay = ({ 
  context = {},
  showRecommendedOnly = false,
  compact = false,
  onMethodSelect = null 
}) => {
  const [expandedCategory, setExpandedCategory] = useState('');

  const handleCategoryChange = (categoryId) => (event, isExpanded) => {
    setExpandedCategory(isExpanded ? categoryId : '');
  };

  const paymentMethods = showRecommendedOnly 
    ? getRecommendedPaymentMethods() 
    : getValidPaymentMethods(context);

  const groupedMethods = getPaymentMethodsGroupedByCategory();
  const categories = getAllCategories();

  const getSecurityColor = (security) => {
    switch (security) {
      case 'Très sécurisé': return 'success';
      case 'Sécurisé': return 'info';
      case 'Modéré': return 'warning';
      default: return 'default';
    }
  };

  const getProcessingTimeColor = (time) => {
    if (time.includes('Immédiat') || time.includes('secondes')) return 'success';
    if (time.includes('minutes') || time.includes('heures')) return 'info';
    if (time.includes('jours')) return 'warning';
    return 'default';
  };

  if (compact) {
    return (
      <Box>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          💳 Modes de paiement disponibles
          <Chip label={`${paymentMethods.length} options`} size="small" />
        </Typography>
        
        <Grid container spacing={2}>
          {paymentMethods.map((method) => (
            <Grid item xs={12} sm={6} md={4} key={method.id}>
              <Card 
                sx={{ 
                  height: '100%',
                  cursor: onMethodSelect ? 'pointer' : 'default',
                  '&:hover': onMethodSelect ? { 
                    boxShadow: 3,
                    transform: 'translateY(-2px)',
                    transition: 'all 0.2s',
                  } : {},
                }}
                onClick={() => onMethodSelect && onMethodSelect(method)}
              >
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography sx={{ fontSize: '1.5em' }}>{method.emoji}</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                      {method.name}
                    </Typography>
                    {method.recommended && (
                      <Star color="warning" fontSize="small" />
                    )}
                  </Box>
                  
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                    {method.description}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    <Chip 
                      label={method.processingTime} 
                      size="small" 
                      color={getProcessingTimeColor(method.processingTime)}
                      variant="outlined"
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box>
      {/* En-tête avec recommandations */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          💳 Modes de paiement
          <Chip 
            label={`${paymentMethods.length} options disponibles`} 
            color="primary" 
            variant="outlined" 
          />
        </Typography>
        
        <Typography variant="body1" color="text.secondary" gutterBottom>
          Choisissez parmi nos nombreux modes de paiement sécurisés. Nous acceptons les cartes bancaires, 
          portefeuilles numériques, virements, et bien plus.
        </Typography>

        {/* Méthodes recommandées */}
        <Paper elevation={1} sx={{ p: 3, mt: 3, bgcolor: 'success.50', border: '1px solid', borderColor: 'success.200' }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Star color="warning" />
            🌟 Recommandés pour vous
          </Typography>
          
          <Grid container spacing={2}>
            {getRecommendedPaymentMethods().slice(0, 4).map((method) => (
              <Grid item xs={12} sm={6} md={3} key={method.id}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Typography sx={{ fontSize: '2em', mb: 1 }}>{method.emoji}</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    {method.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {method.processingTime}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Box>

      {/* Modes de paiement par catégorie */}
      <Stack spacing={2}>
        {categories.map((category) => {
          const categoryMethods = paymentMethods.filter(method => method.category === category.id);
          if (categoryMethods.length === 0) return null;

          return (
            <Accordion 
              key={category.id}
              expanded={expandedCategory === category.id}
              onChange={handleCategoryChange(category.id)}
              sx={{ border: '1px solid', borderColor: 'divider' }}
            >
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <Typography sx={{ fontSize: '1.5em' }}>{category.emoji}</Typography>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6">{category.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {category.description}
                    </Typography>
                  </Box>
                  <Chip 
                    label={`${categoryMethods.length} option${categoryMethods.length > 1 ? 's' : ''}`} 
                    size="small" 
                    color="primary" 
                    variant="outlined"
                  />
                </Box>
              </AccordionSummary>
              
              <AccordionDetails>
                <Grid container spacing={3}>
                  {categoryMethods.map((method) => (
                    <Grid item xs={12} md={6} key={method.id}>
                      <Card 
                        variant="outlined" 
                        sx={{ 
                          height: '100%',
                          cursor: onMethodSelect ? 'pointer' : 'default',
                          '&:hover': onMethodSelect ? { 
                            boxShadow: 2,
                            borderColor: 'primary.main',
                          } : {},
                        }}
                        onClick={() => onMethodSelect && onMethodSelect(method)}
                      >
                        <CardContent>
                          {/* En-tête de la méthode */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Typography sx={{ fontSize: '1.8em' }}>{method.emoji}</Typography>
                            <Box sx={{ flexGrow: 1 }}>
                              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {method.name}
                                {method.recommended && (
                                  <Chip label="Recommandé" size="small" color="success" />
                                )}
                              </Typography>
                            </Box>
                            <Tooltip title="Plus d'informations">
                              <IconButton size="small">
                                <Info />
                              </IconButton>
                            </Tooltip>
                          </Box>

                          {/* Description */}
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {method.description}
                          </Typography>

                          {/* Caractéristiques principales */}
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                            <Chip 
                              icon={<Schedule />}
                              label={method.processingTime}
                              size="small"
                              color={getProcessingTimeColor(method.processingTime)}
                              variant="outlined"
                            />
                            <Chip 
                              icon={<Euro />}
                              label={method.fees}
                              size="small"
                              color="success"
                              variant="outlined"
                            />
                            <Chip 
                              icon={<Security />}
                              label={method.security}
                              size="small"
                              color={getSecurityColor(method.security)}
                              variant="outlined"
                            />
                          </Box>

                          {/* Exigences */}
                          {method.requirements && method.requirements.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', mb: 0.5, display: 'block' }}>
                                Requis:
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {method.requirements.join(', ')}
                              </Typography>
                            </Box>
                          )}

                          {/* Alertes spécifiques */}
                          {method.category === 'installments' && (
                            <Alert severity="success" sx={{ mt: 2 }}>
                              <Typography variant="caption">
                                💰 Paiement facilité sans frais supplémentaires
                              </Typography>
                            </Alert>
                          )}

                          {method.category === 'cryptocurrency' && (
                            <Alert severity="info" sx={{ mt: 2 }}>
                              <Typography variant="caption">
                                ⚠️ Frais de réseau variables selon la congestion
                              </Typography>
                            </Alert>
                          )}

                          {method.id === 'especes' && (
                            <Alert severity="warning" sx={{ mt: 2 }}>
                              <Typography variant="caption">
                                💰 Acompte de 30% requis pour confirmation
                              </Typography>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </AccordionDetails>
            </Accordion>
          );
        })}
      </Stack>

      {/* Informations de sécurité */}
      <Paper elevation={1} sx={{ p: 3, mt: 4, bgcolor: 'info.50', border: '1px solid', borderColor: 'info.200' }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Security color="info" />
          🔒 Sécurité et protection
        </Typography>
        
        <Typography variant="body2" color="text.secondary">
          Tous nos paiements sont sécurisés et cryptés. Nous utilisons les dernières technologies de protection 
          pour garantir la sécurité de vos données financières. Nous ne stockons jamais vos informations de carte 
          bancaire sur nos serveurs.
        </Typography>
        
        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip label="🔒 SSL/TLS" size="small" variant="outlined" />
          <Chip label="🛡️ PCI DSS" size="small" variant="outlined" />
          <Chip label="🔐 3D Secure" size="small" variant="outlined" />
          <Chip label="✅ Conformité RGPD" size="small" variant="outlined" />
        </Box>
      </Paper>
    </Box>
  );
};

export default PaymentMethodsDisplay; 