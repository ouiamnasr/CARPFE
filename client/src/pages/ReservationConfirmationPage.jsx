import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Chip,
  Divider,
  Paper,
} from '@mui/material';
import {
  CheckCircle,
  DirectionsCar,
  CalendarToday,
  Person,
  Email,
  Phone,
  LocationOn,
  Payment,
  Euro,
  Download,
  Home,
} from '@mui/icons-material';
import { fetchReservationById } from '../features/reservations/reservationsSlice';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

dayjs.locale('fr');

const ReservationConfirmationPage = () => {
  const { reservationId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { selectedReservation, loading } = useSelector(state => state.reservations);
  const [error, setError] = useState('');

  useEffect(() => {
    if (reservationId) {
      console.log('🔄 Chargement de la réservation:', reservationId);
      dispatch(fetchReservationById(reservationId));
    }
  }, [reservationId, dispatch]);

  const formatDate = (date) => {
    return dayjs(date).format('dddd DD MMMM YYYY');
  };

  const calculateDuration = (startDate, endDate) => {
    return dayjs(endDate).diff(dayjs(startDate), 'day') + 1;
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (!selectedReservation) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">
          Réservation non trouvée. Veuillez vérifier le lien ou contacter le support.
        </Alert>
      </Container>
    );
  }

  const reservation = selectedReservation;
  const duration = calculateDuration(reservation.dateDebut, reservation.dateFin);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* En-tête de confirmation */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 4, 
          mb: 4, 
          textAlign: 'center',
          background: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
          color: 'white',
          borderRadius: 2
        }}
      >
        <CheckCircle sx={{ fontSize: 80, mb: 2 }} />
        <Typography variant="h3" gutterBottom>
          Réservation Confirmée !
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.9 }}>
          Votre réservation #{reservation._id.slice(-8)} a été créée avec succès
        </Typography>
      </Paper>

      {/* Détails de la réservation */}
      <Grid container spacing={3}>
        {/* Informations du véhicule */}
        <Grid item xs={12}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DirectionsCar color="primary" />
                Véhicule réservé
              </Typography>
              
              {reservation.carId && (
                <Box>
                  <Typography variant="h5" color="primary" gutterBottom>
                    {reservation.carId.marque} {reservation.carId.modele} ({reservation.carId.annee})
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {reservation.carId.description}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Dates et durée */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarToday color="primary" />
                Période de location
              </Typography>
              
              <Box sx={{ mt: 2 }}>
                <Typography variant="body1">
                  <strong>Du :</strong> {formatDate(reservation.dateDebut)}
                </Typography>
                <Typography variant="body1">
                  <strong>Au :</strong> {formatDate(reservation.dateFin)}
                </Typography>
                <Chip 
                  label={`${duration} jour${duration > 1 ? 's' : ''}`}
                  color="primary" 
                  sx={{ mt: 1 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Prix */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Euro color="primary" />
                Montant total
              </Typography>
              
              <Typography variant="h4" color="primary" sx={{ mt: 2 }}>
                {reservation.montantTotal}€
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Informations client */}
        <Grid item xs={12}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person color="primary" />
                Vos informations
              </Typography>
              
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body1">
                    <strong>Nom :</strong> {reservation.clientInfo?.prenom} {reservation.clientInfo?.nom}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email fontSize="small" />
                    {reservation.clientInfo?.email}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Phone fontSize="small" />
                    {reservation.clientInfo?.telephone}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOn fontSize="small" />
                    Livraison : {reservation.clientInfo?.livraisonType === 'agence' ? 'En agence' : 'À domicile'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Statut et notifications */}
      {reservation.notifications && (
        <Alert severity="info" sx={{ mt: 3 }}>
          <Typography variant="body2">
            📧 Confirmation envoyée par email {reservation.notifications.emailEnvoye ? '✅' : '❌'}<br/>
            📱 Confirmation envoyée par SMS {reservation.notifications.smsEnvoye ? '✅' : '❌'}
          </Typography>
        </Alert>
      )}

      {/* Actions */}
      <Box sx={{ mt: 4, display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/dashboard')}
          startIcon={<Home />}
        >
          Retour au tableau de bord
        </Button>
        
        <Button
          variant="outlined"
          size="large"
          onClick={() => navigate('/user/mes-reservations')}
        >
          Mes réservations
        </Button>

        {reservation.contract?.contractUrl && (
          <Button
            variant="outlined"
            size="large"
            href={reservation.contract.contractUrl}
            target="_blank"
            startIcon={<Download />}
          >
            Télécharger le contrat
          </Button>
        )}
      </Box>

      {/* Informations importantes */}
      <Card sx={{ mt: 4, bgcolor: 'warning.50', border: '1px solid', borderColor: 'warning.200' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom color="warning.main">
            📋 Informations importantes
          </Typography>
          <Typography variant="body2" component="div">
            • Veuillez vous présenter à l'agence 15 minutes avant l'heure de récupération<br/>
            • N'oubliez pas d'apporter votre permis de conduire et une pièce d'identité<br/>
            • Un email de confirmation détaillé vous a été envoyé<br/>
            • Pour toute question, contactez-nous au 01 23 45 67 89
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ReservationConfirmationPage; 