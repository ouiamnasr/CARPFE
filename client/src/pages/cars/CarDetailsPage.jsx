import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  Paper,
  Divider,
  Rating,
  Chip,
  CircularProgress,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import SpeedIcon from '@mui/icons-material/Speed';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import EventSeatIcon from '@mui/icons-material/EventSeat';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import SettingsIcon from '@mui/icons-material/Settings';
import { fetchCarById } from '../../features/cars/carsSlice';
import { getStatusColor, getStatusText, canBeReserved, getStatusInfo, hasRestrictedPeriods } from '../../utils/statusUtils';
import CarImageCarousel from '../../components/cars/CarImageCarousel';

const CarDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedCar: car, loading, error } = useSelector((state) => state.cars);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCarById(id));
  }, [dispatch, id]);

  // Fonction pour formater les dates
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Fonction pour obtenir les périodes restreintes
  const getRestrictedPeriods = () => {
    if (!car || !hasRestrictedPeriods(car.status)) return [];
    
    const periods = [];
    
    // Période de réservation
    if (car.reservationInfo?.dateDebut && car.reservationInfo?.dateFin) {
      periods.push({
        type: 'Réservé',
        dateDebut: car.reservationInfo.dateDebut,
        dateFin: car.reservationInfo.dateFin,
        raison: car.reservationInfo.raison || 'Période réservée'
      });
    }
    
    // Période de maintenance
    if (car.maintenanceInfo?.dateDebut && car.maintenanceInfo?.dateFin) {
      periods.push({
        type: 'Maintenance',
        dateDebut: car.maintenanceInfo.dateDebut,
        dateFin: car.maintenanceInfo.dateFin,
        raison: car.maintenanceInfo.raison || 'Maintenance programmée'
      });
    }
    
    // Période d'indisponibilité
    if (car.indisponibiliteInfo?.dateDebut && car.indisponibiliteInfo?.dateFin) {
      periods.push({
        type: 'Indisponible',
        dateDebut: car.indisponibiliteInfo.dateDebut,
        dateFin: car.indisponibiliteInfo.dateFin,
        raison: car.indisponibiliteInfo.raison || 'Période indisponible'
      });
    }
    
    return periods;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 4 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!car) {
    return null;
  }

  const isReservable = canBeReserved(car.status);
  const statusInfo = getStatusInfo(car.status, car);
  const restrictedPeriods = getRestrictedPeriods();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* En-tête avec navigation */}
      <Box sx={{ mb: 4 }}>
        <Button 
          onClick={() => navigate('/cars')} 
          variant="outlined" 
          sx={{ mb: 2 }}
        >
          ← Retour aux voitures
        </Button>
        <Typography variant="h3" component="h1" gutterBottom>
          {car.brand} {car.model} ({car.year})
        </Typography>
      </Box>

        <Grid container spacing={4}>
        {/* Section Images */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Photos ({car.images?.length || 0})
              </Typography>
              <Box sx={{ height: 400, position: 'relative' }}>
                <CarImageCarousel 
                  images={car.images || []}
                  variant="large"
                  carName={`${car.brand} ${car.model}`}
                  autoPlay={true}
                  autoPlayDelay={4000}
                  sx={{ height: '100%', pb: 0 }}
              />
            </Box>
            </CardContent>
          </Card>
          </Grid>

        {/* Section Informations */}
        <Grid item xs={12} md={5}>
          <Grid container spacing={3}>
            {/* Prix et Statut */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Rating value={4.5} readOnly precision={0.5} />
              <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                (Évaluation moyenne)
              </Typography>
            </Box>

                  <Typography variant="h4" color="primary" gutterBottom>
                    {car.pricePerDay}€ / jour
            </Typography>

                  <Chip
                    label={getStatusText(car.status)}
                    size="medium"
                    sx={{
                      backgroundColor: getStatusColor(car.status),
                      color: 'white',
                      fontWeight: 'bold',
                      mb: 2
                    }}
                  />

                  {/* Message d'information sur le statut */}
                  {statusInfo && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontStyle: 'italic' }}>
                      {statusInfo}
                    </Typography>
                  )}

                  {/* Affichage des périodes restreintes */}
                  {restrictedPeriods.length > 0 && (
                    <Box sx={{ mb: 2, p: 2, bgcolor: 'warning.50', borderRadius: 1, border: '1px solid', borderColor: 'warning.300' }}>
                      <Typography variant="subtitle2" color="warning.800" gutterBottom>
                        📅 Périodes non disponibles :
                      </Typography>
                      {restrictedPeriods.map((period, index) => {
                        const startDate = new Date(period.dateDebut);
                        const endDate = new Date(period.dateFin);
                        const duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
                        
                        return (
                          <Box key={index} sx={{ mb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                              <Typography variant="body2" color="text.secondary">
                                <strong>{period.type} :</strong> du {formatDate(period.dateDebut)} au {formatDate(period.dateFin)}
                              </Typography>
                              <Chip 
                                label={`${duration} jour${duration > 1 ? 's' : ''}`} 
                                size="small" 
                                variant="outlined"
                                color="warning"
                                sx={{ 
                                  fontSize: '0.75rem',
                                  height: 20,
                                  fontWeight: 'bold'
                                }}
                              />
                            </Box>
                            {period.raison && (
                              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', ml: 1 }}>
                                {period.raison}
                              </Typography>
                            )}
                          </Box>
                        );
                      })}
                    </Box>
                  )}

                  <Box sx={{ mt: 3 }}>
                    <Button
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={!isReservable}
                      onClick={() => navigate(`/reservation/${car._id}`)}
                      sx={{ mb: 1 }}
                    >
                      {isReservable ? 'Réserver maintenant' : 'Indisponible'}
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      fullWidth
                      onClick={() => navigate('/cars')}
                    >
                      Retour aux voitures
                    </Button>
            </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Caractéristiques principales */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Caractéristiques principales
                  </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <DirectionsCarIcon sx={{ mr: 1, color: 'primary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Catégorie
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {car.category?.name || 'N/A'}
                  </Typography>
                        </Box>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <SpeedIcon sx={{ mr: 1, color: 'primary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Année
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {car.year}
                  </Typography>
                        </Box>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <LocalGasStationIcon sx={{ mr: 1, color: 'primary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Carburant
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {car.fuelType || car.carburant}
                  </Typography>
                        </Box>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <SettingsIcon sx={{ mr: 1, color: 'primary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Transmission
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {car.transmission}
                  </Typography>
                        </Box>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <ColorLensIcon sx={{ mr: 1, color: 'primary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Couleur
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {car.color || car.couleur}
                  </Typography>
                        </Box>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <EventSeatIcon sx={{ mr: 1, color: 'primary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Sièges
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {car.seats || 5}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Informations détaillées */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Informations détaillées
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <ConfirmationNumberIcon sx={{ mr: 1, color: 'secondary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Immatriculation
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {car.registration || car.immatriculation || 'N/A'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <SpeedIcon sx={{ mr: 1, color: 'secondary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Kilométrage
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {(car.mileage || car.kilometrage)?.toLocaleString()} km
                          </Typography>
                        </Box>
                </Box>
              </Grid>
                    <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <LocationOnIcon sx={{ mr: 1, color: 'secondary.main' }} />
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Localisation
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {car.location || car.localisation || 'N/A'}
                    </Typography>
                  </Box>
                      </Box>
                    </Grid>
                </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Description complète */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Description
              </Typography>
              <Typography variant="body1" paragraph>
                {car.description || 'Aucune description disponible pour cette voiture.'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CarDetailsPage; 