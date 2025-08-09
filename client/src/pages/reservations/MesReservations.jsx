import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert
} from '@mui/material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import apiService from '../../services/api.service';
import { API_ENDPOINTS } from '../../config/api';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { getStatusColorMUI } from '../../utils/statusUtils';

const MesReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const response = await apiService.get(API_ENDPOINTS.RESERVATIONS.MES_RESERVATIONS);
      setReservations(response.data.data);
    } catch (error) {
      setError('Erreur lors du chargement des réservations');
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!selectedReservation) return;

    setCancelLoading(true);
    try {
      await apiService.put(`${API_ENDPOINTS.RESERVATIONS.ANNULER}/${selectedReservation._id}`);
      setReservations(prevReservations =>
        prevReservations.map(res =>
          res._id === selectedReservation._id
            ? { ...res, status: 'annulée' }
            : res
        )
      );
      setOpenDialog(false);
    } catch (error) {
      setError('Erreur lors de l\'annulation de la réservation');
      console.error('Erreur:', error);
    } finally {
      setCancelLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return getStatusColorMUI(status);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4, px: { xs: 2, sm: 4 } }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Mes Réservations
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Gérez vos réservations de voitures NASCAR
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {reservations.map((reservation) => (
          <Grid item xs={12} sm={6} md={4} key={reservation._id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                '&:hover': {
                  boxShadow: 6,
                },
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ mb: 2 }}>
                  <Chip
                    label={reservation.status}
                    color={getStatusColor(reservation.status)}
                    size="small"
                    sx={{ mb: 1 }}
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <DirectionsCarIcon sx={{ mr: 1 }} />
                  <Typography variant="h6" component="h2">
                    {reservation.carId.marque} {reservation.carId.modele}
                  </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" paragraph>
                  Du {format(new Date(reservation.startDate), 'dd MMMM yyyy', { locale: fr })}
                  {' '}au{' '}
                  {format(new Date(reservation.endDate), 'dd MMMM yyyy', { locale: fr })}
                </Typography>

                <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                  {reservation.carId.prixParJour} € / jour
                </Typography>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={() => {
                      setSelectedReservation(reservation);
                      // Navigation vers les détails
                    }}
                  >
                    Détails
                  </Button>
                  {reservation.status === 'à venir' && (
                    <Button
                      variant="contained"
                      color="error"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        setOpenDialog(true);
                      }}
                    >
                      Annuler
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Confirmer l'annulation</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir annuler cette réservation ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Non</Button>
          <Button
            onClick={handleCancelReservation}
            color="error"
            disabled={cancelLoading}
          >
            {cancelLoading ? <CircularProgress size={24} /> : 'Oui, annuler'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MesReservations; 