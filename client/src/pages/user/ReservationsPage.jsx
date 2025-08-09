import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { useSelector } from 'react-redux';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import CancelIcon from '@mui/icons-material/Cancel';
import { reservationService } from '../../services/api.service';
import { getStatusColorMUI } from '../../utils/statusUtils';

const ReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await reservationService.getUserReservations();
      if (response.success) {
        setReservations(response.data);
      } else {
        setError('Erreur lors du chargement des réservations');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur lors du chargement des réservations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!selectedReservation) return;

    try {
      const response = await reservationService.cancelReservation(selectedReservation._id);
      if (response.success) {
        setReservations(reservations.map(res => 
          res._id === selectedReservation._id 
            ? { ...res, statut: 'annulée' }
            : res
        ));
        setCancelDialogOpen(false);
        setSelectedReservation(null);
      } else {
        setError('Erreur lors de l\'annulation de la réservation');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur lors de l\'annulation de la réservation');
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
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Mes Réservations
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {reservations.length > 0 ? (
          reservations.map((reservation) => (
            <Grid item xs={12} md={6} key={reservation._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <DirectionsCarIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
                    <Box>
                      <Typography variant="h6">
                        {reservation.car.marque} {reservation.car.modele}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Réservation #{reservation._id.slice(-6)}
                      </Typography>
                    </Box>
                  </Box>

                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Date de début
                      </Typography>
                      <Typography variant="body1">
                        {new Date(reservation.dateDebut).toLocaleDateString()}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Date de fin
                      </Typography>
                      <Typography variant="body1">
                        {new Date(reservation.dateFin).toLocaleDateString()}
                      </Typography>
                    </Grid>
                  </Grid>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Chip
                      label={reservation.statut}
                      color={getStatusColor(reservation.statut)}
                      size="small"
                    />
                    <Typography variant="h6" color="primary">
                      {reservation.montantTotal.toLocaleString()} €
                    </Typography>
                  </Box>

                  {reservation.statut.toLowerCase() === 'confirmée' && (
                    <Box sx={{ mt: 2, textAlign: 'right' }}>
                      <Button
                        variant="outlined"
                        color="error"
                        startIcon={<CancelIcon />}
                        onClick={() => {
                          setSelectedReservation(reservation);
                          setCancelDialogOpen(true);
                        }}
                        size="small"
                      >
                        Annuler
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Alert severity="info">
              Vous n'avez pas encore de réservations.
            </Alert>
          </Grid>
        )}
      </Grid>

      <Dialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
      >
        <DialogTitle>Confirmer l'annulation</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir annuler cette réservation ? Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>
            Non, garder
          </Button>
          <Button
            onClick={handleCancelReservation}
            color="error"
            variant="contained"
          >
            Oui, annuler
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReservationsPage; 