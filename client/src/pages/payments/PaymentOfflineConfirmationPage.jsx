import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Alert,
  Divider,
  Chip,
  Grid,
} from '@mui/material';
import {
  LocationOn,
  Receipt,
  Print,
  Email,
  CheckCircle,
  Payment,
  Store,
  Money,
  Schedule,
  Phone,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

dayjs.locale('fr');

const PaymentOfflineConfirmationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { reservationId, method, amount, methodName } = location.state || {};

  if (!reservationId || !method || !amount) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">
          Informations de paiement manquantes
        </Alert>
      </Container>
    );
  }

  const isCash = method === 'cash';
  const depositAmount = Math.round(amount * 0.2);
  const remainingAmount = amount - depositAmount;

  const handlePrint = () => {
    window.print();
  };

  const handleEmail = () => {
    // Simuler l'envoi d'un email de confirmation
    alert('Email de confirmation envoyé !');
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          Paiement sur place enregistré
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Votre réservation a été confirmée
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Résumé du paiement */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Payment />
                Détails du paiement
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold', mb: 2 }}>
                  Montant total : {amount}€
                </Typography>

                {isCash && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      <strong>Paiement en espèces :</strong>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Acompte requis aujourd'hui : <strong>{depositAmount}€</strong><br/>
                      • Solde à régler à la récupération : <strong>{remainingAmount}€</strong>
                    </Typography>
                  </Box>
                )}

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip 
                    label={methodName} 
                    color="primary" 
                    icon={isCash ? <Money /> : <Store />}
                  />
                  <Chip 
                    label="En attente de paiement" 
                    color="warning" 
                  />
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn />
                Adresse de l'agence
              </Typography>

              <Typography variant="body1" gutterBottom>
                <strong>NasCar Rental</strong><br/>
                123 Rue de la Location<br/>
                75001 Paris, France
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                <strong>Horaires :</strong><br/>
                Lundi - Vendredi : 9h00 - 18h00<br/>
                Samedi : 9h00 - 16h00<br/>
                Dimanche : Fermé
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                <strong>Téléphone :</strong> +33 1 23 45 67 89
              </Typography>
            </CardContent>
          </Card>

          {/* Instructions spécifiques */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Instructions de paiement
              </Typography>

              {method === 'tpe' ? (
                <Box>
                  <Typography variant="body1" gutterBottom>
                    <strong>Paiement par Terminal de Paiement (TPE) :</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary" component="div">
                    • Rendez-vous à notre agence avec votre carte bancaire<br/>
                    • Paiement accepté : Visa, Mastercard, American Express<br/>
                    • Sans contact accepté<br/>
                    • Apple Pay et Google Pay acceptés<br/>
                    • Votre réservation sera confirmée immédiatement après paiement<br/>
                    • Apportez une pièce d'identité et votre permis de conduire
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Typography variant="body1" gutterBottom>
                    <strong>Paiement en espèces :</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary" component="div">
                    • Acompte de {depositAmount}€ requis aujourd'hui<br/>
                    • Solde de {remainingAmount}€ à régler à la récupération du véhicule<br/>
                    • Apportez une pièce d'identité et votre permis de conduire<br/>
                    • Paiement en euros uniquement<br/>
                    • Reçu de paiement fourni
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<Print />}
              onClick={handlePrint}
              sx={{ minWidth: 120 }}
            >
              Imprimer
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<Email />}
              onClick={handleEmail}
              sx={{ minWidth: 120 }}
            >
              Recevoir par email
            </Button>
            
            <Button
              variant="text"
              onClick={handleBackToHome}
              sx={{ minWidth: 120 }}
            >
              Retour à l'accueil
            </Button>
          </Box>
        </Grid>

        {/* Informations importantes */}
        <Grid item xs={12} md={4}>
          <Card sx={{ position: 'sticky', top: 24 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Informations importantes
              </Typography>

              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Statut :</strong> En attente de paiement<br/>
                  <strong>Réservation :</strong> {reservationId}
                </Typography>
              </Alert>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  <strong>Documents requis :</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • Pièce d'identité (carte nationale, passeport)<br/>
                  • Permis de conduire<br/>
                  • Carte bancaire (pour TPE)<br/>
                  • Espèces (pour paiement cash)
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  <strong>Conditions :</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • Âge minimum : 21 ans<br/>
                  • Permis depuis 2 ans minimum<br/>
                  • Carte bancaire au nom du conducteur
                </Typography>
              </Box>

              <Alert severity="warning">
                <Typography variant="body2">
                  <strong>Important :</strong><br/>
                  Votre réservation sera annulée si le paiement n'est pas effectué dans les 24h.
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default PaymentOfflineConfirmationPage; 