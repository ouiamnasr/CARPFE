import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Avatar,
  Stack,
  Divider,
} from '@mui/material';
import {
  DirectionsCar,
  CalendarToday,
  Person,
  LocationOn,
  Euro,
  CheckCircle,
  Warning,
  Error,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import { getStatusColorMUI } from '../../utils/statusUtils';

dayjs.locale('fr');

const ReservationSummary = ({ reservation, car, showActions = true }) => {
  const getStatusColor = (status) => {
    return getStatusColorMUI(status);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmée':
        return <CheckCircle />;
      case 'en attente':
        return <Warning />;
      case 'annulée':
        return <Error />;
      default:
        return <Warning />;
    }
  };

  const calculateDuration = () => {
    if (!reservation.dateDebut || !reservation.dateFin) return 0;
    return dayjs(reservation.dateFin).diff(dayjs(reservation.dateDebut), 'day') + 1;
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Stack spacing={3}>
        {/* En-tête avec statut */}
        <Card elevation={2}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Réservation #{reservation._id?.slice(-8)?.toUpperCase()}
              </Typography>
              <Chip
                icon={getStatusIcon(reservation.statut)}
                label={reservation.statut}
                color={getStatusColor(reservation.statut)}
                variant="filled"
              />
            </Box>
            
            <Typography variant="body2" color="text.secondary">
              Créée le {dayjs(reservation.createdAt).format('DD/MM/YYYY à HH:mm')}
            </Typography>
          </CardContent>
        </Card>

        {/* Détails de la voiture */}
        <Card elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <DirectionsCar color="primary" />
              Voiture
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                <Typography variant="h6" gutterBottom>
                  {car?.marque} {car?.modele} ({car?.annee})
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip label={car?.categorieId?.nom} size="small" />
                  <Chip label={car?.transmission} size="small" />
                  <Chip label={car?.carburant} size="small" />
                  <Chip label={`${car?.sieges} places`} size="small" />
                </Stack>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="body2" color="text.secondary">
                  Immatriculation
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {car?.immatriculation}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Dates et prix */}
        <Card elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CalendarToday color="primary" />
              Dates et tarification
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Date de début
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {dayjs(reservation.dateDebut).format('DD/MM/YYYY')}
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Date de fin
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {dayjs(reservation.dateFin).format('DD/MM/YYYY')}
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Durée
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {calculateDuration()} jour(s)
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <Typography variant="body2" color="text.secondary">
                  Prix total
                </Typography>
                <Typography variant="h6" color="primary" fontWeight="bold">
                  {reservation.montantTotal}€
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Informations client */}
        {reservation.clientInfo && (
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person color="primary" />
                Informations client
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Nom complet
                  </Typography>
                  <Typography variant="body1">
                    {reservation.clientInfo.prenom} {reservation.clientInfo.nom}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">
                    {reservation.clientInfo.email}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Téléphone
                  </Typography>
                  <Typography variant="body1">
                    {reservation.clientInfo.telephone}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Type de livraison
                  </Typography>
                  <Typography variant="body1">
                    {reservation.clientInfo.livraisonType === 'agence' 
                      ? 'Récupération en agence' 
                      : 'Livraison à domicile'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* Adresse de livraison si applicable */}
        {reservation.clientInfo?.livraisonType !== 'agence' && reservation.clientInfo?.adresseLivraison && (
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn color="primary" />
                Adresse de livraison
              </Typography>
              
              <Typography variant="body1">
                {reservation.clientInfo.adresseLivraison}
              </Typography>
              <Typography variant="body1">
                {reservation.clientInfo.codePostalLivraison} {reservation.clientInfo.villeLivraison}
              </Typography>
              <Typography variant="body1">
                {reservation.clientInfo.paysLivraison}
              </Typography>
              
              {reservation.clientInfo.heurePrefereetLivraison && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Heure préférée: {reservation.clientInfo.heurePrefereetLivraison}
                </Typography>
              )}
              
              {reservation.clientInfo.instructionsLivraison && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Instructions: {reservation.clientInfo.instructionsLivraison}
                </Typography>
              )}
            </CardContent>
          </Card>
        )}

        {/* Options supplémentaires */}
        {reservation.clientInfo?.conducteurSecondaire && (
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Options supplémentaires
              </Typography>
              
              <Stack spacing={1}>
                {reservation.clientInfo.conducteurSecondaire && (
                  <Chip 
                    label={`Conducteur supplémentaire: ${reservation.clientInfo.prenomConducteur2} ${reservation.clientInfo.nomConducteur2}`}
                    color="primary"
                    variant="outlined"
                  />
                )}
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Box>
  );
};

export default ReservationSummary; 