import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Alert,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Store,
  Money,
  LocationOn,
  Schedule,
  CreditCard,
  Info,
  CheckCircle
} from '@mui/icons-material';

const ManualPaymentSection = ({ method, reservation, onConfirm, processing }) => {
  const isTPE = method === 'tpe';
  const isCash = method === 'cash';
  
  const config = {
    tpe: {
      title: '🏧 Paiement par Terminal (TPE)',
      color: '#ed6c02',
      description: 'Paiement par carte bancaire directement à notre agence',
      icon: <Store />,
      instructions: [
        'Rendez-vous à notre agence avec votre carte bancaire',
        'Paiement accepté: cartes Visa, Mastercard, sans contact',
        'Compatible Apple Pay et Google Pay',
        'Votre réservation sera confirmée immédiatement'
      ],
      infos: {
        address: '123 Rue de la Location, 75001 Paris',
        hours: 'Lun-Ven 9h-18h, Sam 9h-16h, Dim fermé',
        note: 'Apportez votre pièce d\'identité et votre permis de conduire'
      }
    },
    cash: {
      title: '💵 Paiement en Espèces',
      color: '#2e7d32',
      description: 'Paiement en liquide avec acompte requis',
      icon: <Money />,
      instructions: [
        `Acompte de 20% requis: ${Math.round((reservation.montantTotal || reservation.totalPrice) * 0.2)}€`,
        `Solde à la récupération: ${Math.round((reservation.montantTotal || reservation.totalPrice) * 0.8)}€`,
        'Apportez votre pièce d\'identité et permis de conduire',
        'Reçu fourni pour l\'acompte'
      ],
      infos: {
        address: '123 Rue de la Location, 75001 Paris',
        hours: 'Lun-Ven 9h-18h, Sam 9h-16h, Dim fermé',
        note: 'L\'acompte confirme votre réservation'
      }
    }
  };

  const currentConfig = config[method];

  if (!currentConfig) return null;

  return (
    <Card sx={{ mt: 3, border: `2px solid ${currentConfig.color}` }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: currentConfig.color, mb: 1 }}>
            {currentConfig.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {currentConfig.description}
          </Typography>
        </Box>

        {/* Montant */}
        <Alert severity="info" sx={{ mb: 3, bgcolor: '#e3f2fd' }}>
          <Typography variant="body2">
            <strong>
              {isCash ? 'Acompte à verser aujourd\'hui' : 'Montant total'} : 
              {isCash 
                ? ` ${Math.round((reservation.montantTotal || reservation.totalPrice) * 0.2)}€`
                : ` ${reservation.montantTotal || reservation.totalPrice}€`
              }
            </strong>
          </Typography>
        </Alert>

        {/* Instructions */}
        <Typography variant="h6" gutterBottom sx={{ color: currentConfig.color, fontWeight: 'bold' }}>
          Instructions de paiement
        </Typography>
        
        <List>
          {currentConfig.instructions.map((instruction, index) => (
            <ListItem key={index} sx={{ pl: 0 }}>
              <ListItemIcon>
                <CheckCircle sx={{ color: currentConfig.color }} />
              </ListItemIcon>
              <ListItemText primary={instruction} />
            </ListItem>
          ))}
        </List>

        <Divider sx={{ my: 3 }} />

        {/* Informations de l'agence */}
        <Typography variant="h6" gutterBottom sx={{ color: currentConfig.color, fontWeight: 'bold' }}>
          Informations de l'agence
        </Typography>
        
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <LocationOn sx={{ color: currentConfig.color }} />
            <Typography variant="body2">
              <strong>Adresse :</strong> {currentConfig.infos.address}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Schedule sx={{ color: currentConfig.color }} />
            <Typography variant="body2">
              <strong>Horaires :</strong> {currentConfig.infos.hours}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Info sx={{ color: currentConfig.color }} />
            <Typography variant="body2">
              <strong>Important :</strong> {currentConfig.infos.note}
            </Typography>
          </Box>
        </Box>

        {/* Alerte spéciale pour espèces */}
        {isCash && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            <Typography variant="body2">
              <strong>⚠️ Paiement en espèces :</strong><br/>
              • Seul l'acompte de 20% confirme votre réservation<br/>
              • Le solde de {Math.round((reservation.montantTotal || reservation.totalPrice) * 0.8)}€ sera à régler lors de la récupération du véhicule<br/>
              • Aucun remboursement possible en espèces (virement uniquement)
            </Typography>
          </Alert>
        )}

        {/* Bouton de confirmation */}
        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={onConfirm}
          disabled={processing}
          sx={{
            py: 2,
            bgcolor: currentConfig.color,
            '&:hover': {
              bgcolor: currentConfig.color,
              filter: 'brightness(0.9)'
            }
          }}
          startIcon={currentConfig.icon}
        >
          {processing 
            ? 'Confirmation en cours...' 
            : `Confirmer le paiement ${isCash ? 'en espèces' : 'par TPE'}`
          }
        </Button>

        {/* Note de confirmation */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, p: 2, bgcolor: '#f5f5f5', borderRadius: 1, mt: 3 }}>
          <CheckCircle sx={{ color: currentConfig.color }} />
          <Typography variant="body2" color="text.secondary">
            {isCash 
              ? 'Votre réservation sera confirmée dès réception de l\'acompte'
              : 'Votre réservation sera confirmée immédiatement après paiement'
            }
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ManualPaymentSection; 