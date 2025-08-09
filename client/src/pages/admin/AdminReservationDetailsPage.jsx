import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Divider,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Menu,
  MenuItem,
  ListItemButton,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  DirectionsCar as CarIcon,
  CalendarToday as CalendarIcon,
  Euro as EuroIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Settings as SettingsIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  MoreVert as MoreVertIcon,
  Payment as PaymentIcon,
  Description as DescriptionIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { reservationService } from '../../services/api.service';
import { getImageUrl } from '../../utils/imageUtils';
import { getStatusColorMUI } from '../../utils/statusUtils';

const AdminReservationDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Action states
  const [anchorEl, setAnchorEl] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchReservationDetails();
  }, [id]);

  const fetchReservationDetails = async () => {
    try {
      setLoading(true);
      const response = await reservationService.getReservationById(id);
      if (response.data?.success) {
        setReservation(response.data.data);
      } else {
        setError('Erreur lors du chargement des détails de la réservation');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors du chargement des détails de la réservation');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return getStatusColorMUI(status);
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmée':
        return 'Confirmée';
      case 'en_attente':
        return 'En attente';
      case 'annulée':
        return 'Annulée';
      case 'terminée':
        return 'Terminée';
      default:
        return status || 'Statut inconnu';
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date invalide';
    try {
      const date = new Date(dateValue);
      return format(date, 'dd MMMM yyyy', { locale: fr });
    } catch (error) {
      return 'Date invalide';
    }
  };

  const formatDateTime = (dateValue) => {
    if (!dateValue) return 'Date invalide';
    try {
      const date = new Date(dateValue);
      return format(date, 'dd/MM/yyyy à HH:mm', { locale: fr });
    } catch (error) {
      return 'Date invalide';
    }
  };

  const calculateDuration = () => {
    if (!reservation?.dateDebut || !reservation?.dateFin) {
      return reservation?.nombreJours || 0;
    }
    const start = new Date(reservation.dateDebut || reservation.startDate);
    const end = new Date(reservation.dateFin || reservation.endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleConfirmReservation = async () => {
    setActionLoading(true);
    try {
      const response = await reservationService.updateReservationStatus(reservation._id, 'confirmée');
      if (response.data?.success) {
        await fetchReservationDetails();
        setConfirmDialogOpen(false);
      } else {
        setError(response.data?.message || 'Erreur lors de la confirmation');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors de la confirmation');
    } finally {
      setActionLoading(false);
      handleMenuClose();
    }
  };

  const handleCancelReservation = async () => {
    setActionLoading(true);
    try {
      const response = await reservationService.updateReservationStatus(reservation._id, 'annulée');
      if (response.data?.success) {
        await fetchReservationDetails();
        setCancelDialogOpen(false);
      } else {
        setError(response.data?.message || 'Erreur lors de l\'annulation');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors de l\'annulation');
    } finally {
      setActionLoading(false);
      handleMenuClose();
    }
  };

  const handleDeleteReservation = async () => {
    setActionLoading(true);
    try {
      const response = await reservationService.deleteReservation(reservation._id);
      if (response.data?.success) {
        navigate('/admin/reservations');
      } else {
        setError(response.data?.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors de la suppression');
    } finally {
      setActionLoading(false);
      handleMenuClose();
    }
  };

  const canConfirm = () => {
    const status = reservation?.statut || reservation?.status;
    return status === 'en_attente';
  };

  const canCancel = () => {
    const status = reservation?.statut || reservation?.status;
    return ['en_attente', 'confirmée'].includes(status);
  };

  const canDelete = () => {
    const status = reservation?.statut || reservation?.status;
    return ['annulée', 'terminée'].includes(status);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ py: 4, px: { xs: 2, sm: 4 } }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/admin/reservations')}
        >
          Retour à la liste
        </Button>
      </Box>
    );
  }

  if (!reservation) {
    return (
      <Box sx={{ py: 4, px: { xs: 2, sm: 4 } }}>
        <Alert severity="info" sx={{ mb: 3 }}>
          Réservation non trouvée
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/admin/reservations')}
        >
          Retour à la liste
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4, px: { xs: 2, sm: 4 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/admin/reservations')}
          >
            Retour
          </Button>
          <Box>
            <Typography variant="h4" component="h1">
              Réservation #{reservation._id?.slice(-8)}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
              <Chip 
                label={getStatusText(reservation.statut || reservation.status)} 
                color={getStatusColor(reservation.statut || reservation.status)}
                size="small"
              />
              <Typography variant="body2" color="text.secondary">
                Créée le {formatDateTime(reservation.createdAt)}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        <IconButton onClick={handleMenuOpen}>
          <MoreVertIcon />
        </IconButton>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={4}>
        {/* Informations client */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <PersonIcon color="primary" />
                <Typography variant="h6">Informations du client</Typography>
              </Box>
              
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <PersonIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Nom complet"
                    secondary={`${reservation.userId?.nom || ''} ${reservation.userId?.prenom || ''}`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <EmailIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Email"
                    secondary={reservation.userId?.email || 'Non renseigné'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Téléphone"
                    secondary={reservation.userId?.telephone || 'Non renseigné'}
                  />
                </ListItem>
                {reservation.userId?.adresse && (
                  <ListItem>
                    <ListItemIcon>
                      <LocationIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Adresse"
                      secondary={reservation.userId.adresse}
                    />
                  </ListItem>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Informations véhicule */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <CarIcon color="primary" />
                <Typography variant="h6">Véhicule loué</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                {reservation.carId?.images?.[0] && (
                  <Avatar
                    src={getImageUrl(reservation.carId.images[0])}
                    alt="Véhicule"
                    sx={{ width: 80, height: 80 }}
                    variant="rounded"
                  />
                )}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6">
                    {reservation.carId?.marque} {reservation.carId?.modele}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                                          {reservation.carId?.annee} • {reservation.carId?.transmission}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {reservation.carId?.fuelType || reservation.carId?.carburant}
                  </Typography>
                </Box>
              </Box>

              <Button
                variant="outlined"
                onClick={() => navigate(`/admin/cars/${reservation.carId?._id}`)}
                fullWidth
              >
                Voir les détails du véhicule
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Informations de la réservation */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <CalendarIcon color="primary" />
                <Typography variant="h6">Détails de la réservation</Typography>
              </Box>
              
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <CalendarIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Date de début"
                    secondary={formatDate(reservation.dateDebut || reservation.startDate)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CalendarIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Date de fin"
                    secondary={formatDate(reservation.dateFin || reservation.endDate)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <DescriptionIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Durée"
                    secondary={`${calculateDuration()} jour(s)`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <EuroIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Prix par jour"
                    secondary={`${(reservation.carId?.prixParJour || 0).toLocaleString()} €`}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Informations financières */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <PaymentIcon color="primary" />
                <Typography variant="h6">Informations financières</Typography>
              </Box>
              
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <EuroIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Prix total"
                    secondary={
                      <Box component="span" sx={{ fontWeight: 600, fontSize: '1.25rem', color: 'primary.main' }}>
                        {(reservation.prixTotal || reservation.totalPrice || 0).toLocaleString()} €
                      </Box>
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <PaymentIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Statut du paiement"
                    secondary={reservation.paymentStatus || 'En attente'}
                    secondaryTypographyProps={{
                      component: 'span',
                      sx: {
                        display: 'inline-flex',
                        alignItems: 'center',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        bgcolor: reservation.paymentStatus === 'paid' ? 'success.light' : 'warning.light',
                        color: reservation.paymentStatus === 'paid' ? 'success.contrastText' : 'warning.contrastText',
                      }
                    }}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Notes et commentaires */}
        {(reservation.notes || reservation.commentaires) && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Notes et commentaires
                </Typography>
                <Typography variant="body1">
                  {reservation.notes || reservation.commentaires}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Menu d'actions */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {canConfirm() && (
          <MenuItem onClick={() => {
            setConfirmDialogOpen(true);
            handleMenuClose();
          }}>
            <ListItemIcon>
              <CheckCircleIcon fontSize="small" />
            </ListItemIcon>
            Confirmer la réservation
          </MenuItem>
        )}
        
        {canCancel() && (
          <MenuItem onClick={() => {
            setCancelDialogOpen(true);
            handleMenuClose();
          }}>
            <ListItemIcon>
              <CancelIcon fontSize="small" />
            </ListItemIcon>
            Annuler la réservation
          </MenuItem>
        )}
        
        {canDelete() && (
          <>
            <Divider />
            <MenuItem onClick={() => {
              setDeleteDialogOpen(true);
              handleMenuClose();
            }} sx={{ color: 'error.main' }}>
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              Supprimer la réservation
            </MenuItem>
          </>
        )}
      </Menu>

      {/* Dialog de confirmation */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle>Confirmer la réservation</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir confirmer cette réservation ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>
            Annuler
          </Button>
          <Button 
            onClick={handleConfirmReservation} 
            variant="contained" 
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={20} /> : 'Confirmer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog d'annulation */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
        <DialogTitle>Annuler la réservation</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir annuler cette réservation ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>
            Non, garder
          </Button>
          <Button 
            onClick={handleCancelReservation} 
            variant="contained" 
            color="warning"
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={20} /> : 'Oui, annuler'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de suppression */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Supprimer la réservation</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer définitivement cette réservation ?
            Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Annuler
          </Button>
          <Button 
            onClick={handleDeleteReservation} 
            variant="contained" 
            color="error"
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={20} /> : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminReservationDetailsPage; 