import React from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Paper,
} from '@mui/material';
import {
  Info,
  Block,
  Security,
  ExpandMore,
  CheckCircle,
  Warning,
} from '@mui/icons-material';

const PayPalErrorInfo = ({ error, showDetails = false }) => {
  const isBlocked = error?.includes('ERR_BLOCKED_BY_CLIENT') || error?.includes('Failed to load resource');
  
  if (!showDetails) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        <AlertTitle>💡 PayPal en mode démonstration</AlertTitle>
        <Typography variant="body2">
          Le service PayPal est actuellement en mode test. Utilisez le bouton de simulation ci-dessous pour tester le processus de paiement.
        </Typography>
      </Alert>
    );
  }

  return (
    <Paper elevation={1} sx={{ p: 3, mt: 2, bgcolor: 'warning.50', border: '1px solid', borderColor: 'warning.200' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Warning color="warning" />
        <Typography variant="h6" color="warning.dark">
          PayPal temporairement indisponible
        </Typography>
        <Chip label="Mode Test" size="small" color="warning" variant="outlined" />
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Le service PayPal est actuellement indisponible pour la démonstration. 
        Ceci est normal en environnement de développement.
      </Typography>

      <Accordion>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Info color="info" />
            <Typography variant="subtitle2">
              Pourquoi cette erreur se produit-elle ?
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <List dense>
            <ListItem>
              <ListItemIcon>
                <Block color="error" />
              </ListItemIcon>
              <ListItemText
                primary="Bloqueur de publicités"
                secondary="Les extensions de navigateur bloquent les trackers PayPal (normal)"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Security color="warning" />
              </ListItemIcon>
              <ListItemText
                primary="Paramètres de sécurité"
                secondary="Votre navigateur empêche le chargement de scripts tiers"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Info color="info" />
              </ListItemIcon>
              <ListItemText
                primary="Mode développement"
                secondary="PayPal peut être instable en environnement de test"
              />
            </ListItem>
          </List>
        </AccordionDetails>
      </Accordion>

      <Accordion sx={{ mt: 1 }}>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CheckCircle color="success" />
            <Typography variant="subtitle2">
              Solutions recommandées
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <List dense>
            <ListItem>
              <ListItemIcon>
                <Typography sx={{ fontSize: '1.2em' }}>💳</Typography>
              </ListItemIcon>
              <ListItemText
                primary="Utilisez la carte bancaire"
                secondary="Paiement par carte Visa/Mastercard (recommandé pour les tests)"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Typography sx={{ fontSize: '1.2em' }}>🔄</Typography>
              </ListItemIcon>
              <ListItemText
                primary="Simulation PayPal"
                secondary="Utilisez le bouton de simulation pour tester le processus"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Typography sx={{ fontSize: '1.2em' }}>⚡</Typography>
              </ListItemIcon>
              <ListItemText
                primary="Autres méthodes"
                secondary="Google Pay, Apple Pay ou paiement sur place"
              />
            </ListItem>
          </List>
        </AccordionDetails>
      </Accordion>

      <Alert severity="success" sx={{ mt: 2 }}>
        <Typography variant="body2">
          <strong>✅ Bonne nouvelle :</strong> Toutes les autres méthodes de paiement fonctionnent parfaitement !
        </Typography>
      </Alert>
    </Paper>
  );
};

export default PayPalErrorInfo; 