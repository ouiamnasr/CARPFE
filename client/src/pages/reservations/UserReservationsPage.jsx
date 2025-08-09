import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  TextField,
  MenuItem,
  IconButton,
  Menu,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Cancel as CancelIcon,
  Download as DownloadIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { fetchUserReservations, cancelReservation } from '../../features/reservations/reservationsSlice';
import { getImageUrl } from '../../utils/imageUtils';
import documentService from '../../services/documentService';
import carService from '../../services/carService';
import { reservationService } from '../../services/api.service';
import { useNavigate } from 'react-router-dom';
import EditClientInfoForm from '../../components/reservations/EditClientInfoForm';
import { safeISOString } from '../../utils/dateUtils';
import { getStatusColorMUI } from '../../utils/statusUtils';

const UserReservationsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userReservations, loading, error } = useSelector((state) => state.reservations);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [downloadingContract, setDownloadingContract] = useState(null);
  const [downloadError, setDownloadError] = useState('');
  
  // États pour les menus d'actions
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuReservationId, setMenuReservationId] = useState(null);
  
  // États pour la modification
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState(null);
  const [editFormData, setEditFormData] = useState({
    startDate: null,
    endDate: null,
    totalPrice: 0
  });
  const [editLoading, setEditLoading] = useState(false);
  
  // États pour la suppression
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingReservation, setDeletingReservation] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  // États pour la prévisualisation du contrat
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [previewingReservation, setPreviewingReservation] = useState(null);
  const [contractPreview, setContractPreview] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  
  // États pour la modification des informations client
  const [editClientInfoDialogOpen, setEditClientInfoDialogOpen] = useState(false);
  const [editingClientInfoReservation, setEditingClientInfoReservation] = useState(null);

  useEffect(() => {
    console.log('[DEBUG] UserReservationsPage: Chargement des réservations...');
    dispatch(fetchUserReservations());
  }, [dispatch]);

  // Ajouter un effet pour surveiller les changements d'état
  useEffect(() => {
    console.log('[DEBUG] UserReservationsPage: État mis à jour:', {
      loading,
      error,
      reservationsCount: userReservations?.length || 0
    });
  }, [loading, error, userReservations]);

  // Effet pour recalculer le prix lors de la modification des dates
  useEffect(() => {
    if (editFormData.startDate && editFormData.endDate && editingReservation) {
      calculateNewPrice(editFormData.startDate, editFormData.endDate, editingReservation.carId._id)
        .then(newPrice => {
          if (newPrice > 0) {
            setEditFormData(prev => ({ ...prev, totalPrice: newPrice }));
          }
        });
    }
  }, [editFormData.startDate, editFormData.endDate, editingReservation]);

  // Fonction pour gérer les erreurs d'authentification
  const handleAuthError = (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      setDownloadError('Session expirée. Redirection vers la connexion...');
      setTimeout(() => {
        navigate('/auth/login');
      }, 2000);
      return true;
    }
    return false;
  };

  const getStatusColor = (status) => {
    return getStatusColorMUI(status);
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmée':
        return 'Confirmée';
      case 'en_attente':
      case 'en attente':
        return 'En attente';
      case 'annulée':
        return 'Annulée';
      case 'terminée':
        return 'Terminée';
      default:
        return status || 'Statut inconnu';
    }
  };

  const handleCancelReservation = async () => {
    if (selectedReservation) {
      try {
        await dispatch(cancelReservation(selectedReservation._id)).unwrap();
        setCancelDialogOpen(false);
        setSelectedReservation(null);
        // Recharger les réservations
        dispatch(fetchUserReservations());
      } catch (error) {
        console.error('Erreur lors de l\'annulation:', error);
      }
    }
  };

  const canCancelReservation = (reservation) => {
    const now = new Date();
    const startDate = new Date(reservation.dateDebut || reservation.startDate);
    const status = reservation.statut || reservation.status;
    const canCancel = ['confirmée', 'en attente', 'en_attente', 'En attente'].includes(status) && startDate > now;
    return canCancel;
  };

  // Déterminer si une réservation peut être modifiée
  const canEditReservation = (reservation) => {
    const now = new Date();
    const startDate = new Date(reservation.dateDebut || reservation.startDate);
    const status = reservation.statut || reservation.status;
    
    // Peut être modifiée si elle est confirmée ou en attente et qu'elle n'a pas commencé
    const daysDiff = (startDate - now) / (1000 * 60 * 60 * 24);
    const canEdit = ['confirmée', 'en attente', 'en_attente', 'En attente'].includes(status) && daysDiff > 0;
    return canEdit;
  };

  // Déterminer si une réservation peut être supprimée
  const canDeleteReservation = (reservation) => {
    const status = reservation.statut || reservation.status;
    // Peut être supprimée si elle est annulée ou terminée
    return ['annulée', 'terminée'].includes(status);
  };

  // Gérer l'ouverture du menu d'actions
  const handleMenuOpen = (event, reservationId) => {
    setAnchorEl(event.currentTarget);
    setMenuReservationId(reservationId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuReservationId(null);
  };

  // Ouvrir le dialog de modification
  const handleEditReservation = (reservation) => {
    setEditingReservation(reservation);
    setEditFormData({
      startDate: dayjs(reservation.dateDebut || reservation.startDate),
      endDate: dayjs(reservation.dateFin || reservation.endDate),
      totalPrice: reservation.montantTotal || reservation.totalPrice
    });
    setEditDialogOpen(true);
    handleMenuClose();
  };

  // Calculer le nouveau prix lors du changement de dates
  const calculateNewPrice = async (startDate, endDate, carId) => {
    if (startDate && endDate && carId) {
      try {
        const car = await carService.getCarById(carId);
        if (car.success) {
          const days = endDate.diff(startDate, 'day') + 1;
          return days * (car.data.prixParJour || car.data.pricePerDay);
        }
      } catch (error) {
        console.error('Erreur calcul prix:', error);
      }
    }
    return 0;
  };

  // Soumettre la modification
  const handleSubmitEdit = async () => {
    if (!editingReservation || !editFormData.startDate || !editFormData.endDate) {
      setDownloadError('Veuillez sélectionner des dates valides');
      return;
    }

    if (editFormData.startDate.isAfter(editFormData.endDate)) {
      setDownloadError('La date de fin doit être après la date de début');
      return;
    }

    if (editFormData.startDate.isBefore(dayjs(), 'day')) {
      setDownloadError('La date de début ne peut pas être dans le passé');
      return;
    }

    setEditLoading(true);
    try {
      const updateData = {
        dateDebut: safeISOString(editFormData.startDate),
        dateFin: safeISOString(editFormData.endDate),
        montantTotal: editFormData.totalPrice
      };

      const response = await reservationService.updateReservation(editingReservation._id, updateData);

      if (response.data.success) {
        setEditDialogOpen(false);
        setEditingReservation(null);
        dispatch(fetchUserReservations()); // Recharger les réservations
        setDownloadError(''); // Reset error
      } else {
        setDownloadError(response.data.message || 'Erreur lors de la modification');
      }
    } catch (error) {
      console.error('Erreur modification réservation:', error);
      if (!handleAuthError(error)) {
        setDownloadError(error.response?.data?.message || 'Erreur lors de la modification');
      }
    } finally {
      setEditLoading(false);
    }
  };

  // Ouvrir le dialog de suppression
  const handleDeleteReservation = (reservation) => {
    setDeletingReservation(reservation);
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  // Confirmer la suppression
  const handleConfirmDelete = async () => {
    if (!deletingReservation) return;

    setDeleteLoading(true);
    try {
      const response = await reservationService.deleteReservation(deletingReservation._id);
      
      if (response.data.success) {
        setDeleteDialogOpen(false);
        setDeletingReservation(null);
        dispatch(fetchUserReservations()); // Recharger les réservations
        setDownloadError(''); // Reset error
      } else {
        setDownloadError(response.data.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur suppression réservation:', error);
      if (!handleAuthError(error)) {
        setDownloadError(error.response?.data?.message || 'Erreur lors de la suppression');
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDownloadContract = async (reservationId) => {
    setDownloadingContract(reservationId);
    setDownloadError(''); // Reset error
    try {
      console.log('[CONTRACT-DOWNLOAD] Début téléchargement pour réservation:', reservationId);
      
      const result = await documentService.downloadContract(reservationId);
      console.log('[CONTRACT-DOWNLOAD] Résultat:', result);
      
      if (!result.success) {
        console.error('[CONTRACT-DOWNLOAD] Erreur:', result.error);
        setDownloadError(result.error || 'Erreur lors du téléchargement du contrat');
      } else {
        console.log('[CONTRACT-DOWNLOAD] Téléchargement réussi');
      }
    } catch (error) {
      console.error('[CONTRACT-DOWNLOAD] Erreur exception:', error);
      setDownloadError(error.response?.data?.message || error.message || 'Erreur lors du téléchargement du contrat');
    } finally {
      setDownloadingContract(null);
    }
  };

  const handlePreviewContract = async (reservation) => {
    try {
      setPreviewLoading(true);
      setPreviewingReservation(reservation);
      console.log('[CONTRACT-PREVIEW] Début prévisualisation:', reservation._id);
      
      // Générer un contrat simulé
      const mockContract = generateMockContract(reservation);
      setContractPreview(mockContract);
      setPreviewDialogOpen(true);
      console.log('[CONTRACT-PREVIEW] Prévisualisation réussie');
    } catch (error) {
      console.error('[CONTRACT-PREVIEW] Erreur:', error);
      setDownloadError(error.message || 'Erreur lors de la prévisualisation du contrat');
    } finally {
      setPreviewLoading(false);
    }
  };

  const generateMockContract = (reservation) => {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6;">
        <h1 style="text-align: center; color: #1976d2; margin-bottom: 30px; border-bottom: 3px solid #1976d2; padding-bottom: 10px;">
          CONTRAT DE LOCATION DE VÉHICULE
        </h1>
        
        <p style="text-align: center; margin-bottom: 30px; font-size: 18px;">
          <strong>Contrat N°: CAR-${Date.now()}</strong>
        </p>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px;">
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px;">
            <h3 style="color: #1976d2; border-bottom: 2px solid #1976d2; padding-bottom: 5px; margin-top: 0;">
              👤 LOCATAIRE
            </h3>
            <p><strong>Nom:</strong> ${reservation.clientInfo?.lastName || 'N/A'}</p>
            <p><strong>Prénom:</strong> ${reservation.clientInfo?.firstName || 'N/A'}</p>
            <p><strong>Email:</strong> ${reservation.clientInfo?.email || 'N/A'}</p>
            <p><strong>Téléphone:</strong> ${reservation.clientInfo?.phone || 'N/A'}</p>
            <p><strong>Adresse:</strong> ${reservation.clientInfo?.address?.street || 'N/A'}</p>
            <p><strong>Ville:</strong> ${reservation.clientInfo?.address?.city || 'N/A'}</p>
            <p><strong>Code postal:</strong> ${reservation.clientInfo?.address?.zipCode || 'N/A'}</p>
            <p><strong>Pays:</strong> ${reservation.clientInfo?.address?.country || 'N/A'}</p>
          </div>
          
          <div style="background: #e3f2fd; padding: 20px; border-radius: 8px;">
            <h3 style="color: #1976d2; border-bottom: 2px solid #1976d2; padding-bottom: 5px; margin-top: 0;">
              🏢 LOUEUR
            </h3>
            <p><strong>Société:</strong> CarPFE</p>
            <p><strong>Adresse:</strong> 123 Rue de la Location</p>
            <p><strong>Ville:</strong> Nice, France</p>
            <p><strong>Téléphone:</strong> +33 4 93 XX XX XX</p>
            <p><strong>Email:</strong> contact@carpfe.com</p>
            <p><strong>SIRET:</strong> 12345678901234</p>
          </div>
        </div>

        <div style="margin-bottom: 30px; background: #fff3e0; padding: 20px; border-radius: 8px; border-left: 5px solid #ff9800;">
          <h3 style="color: #1976d2; border-bottom: 2px solid #1976d2; padding-bottom: 5px; margin-top: 0;">
            🚗 VÉHICULE LOUÉ
          </h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                            <p><strong>Marque:</strong> ${reservation.carId?.marque || 'N/A'}</p>
                <p><strong>Modèle:</strong> ${reservation.carId?.modele || 'N/A'}</p>
                <p><strong>Année:</strong> ${reservation.carId?.annee || 'N/A'}</p>
            <p><strong>Immatriculation:</strong> ${reservation.carId?.registration || reservation.carId?.immatriculation || 'N/A'}</p>
            <p><strong>Couleur:</strong> ${reservation.carId?.color || reservation.carId?.couleur || 'N/A'}</p>
            <p><strong>Carburant:</strong> ${reservation.carId?.fuelType || reservation.carId?.carburant || 'N/A'}</p>
            <p><strong>Transmission:</strong> ${reservation.carId?.transmission || 'N/A'}</p>
            <p><strong>Kilométrage:</strong> ${(reservation.carId?.mileage || reservation.carId?.kilometrage || 0).toLocaleString()} km</p>
            <p><strong>Catégorie:</strong> ${reservation.carId?.category?.name || 'N/A'}</p>
            <p><strong>Sièges:</strong> ${reservation.carId?.seats || 'N/A'}</p>
          </div>
        </div>

        <div style="margin-bottom: 30px; background: #e8f5e8; padding: 20px; border-radius: 8px; border-left: 5px solid #4caf50;">
          <h3 style="color: #1976d2; border-bottom: 2px solid #1976d2; padding-bottom: 5px; margin-top: 0;">
            📅 DURÉE ET TARIFICATION
          </h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
            <p><strong>Date de début:</strong> ${formatDate(reservation.dateDebut || reservation.startDate)}</p>
            <p><strong>Date de fin:</strong> ${formatDate(reservation.dateFin || reservation.endDate)}</p>
            <p><strong>Durée:</strong> ${Math.ceil((new Date(reservation.dateFin || reservation.endDate) - new Date(reservation.dateDebut || reservation.startDate)) / (1000 * 60 * 60 * 24))} jours</p>
                            <p><strong>Prix par jour:</strong> ${reservation.carId?.prixParJour || 'N/A'}€</p>
          </div>
          <div style="background: white; padding: 15px; border-radius: 5px; margin-top: 15px; text-align: center;">
            <p style="font-size: 20px; color: #1976d2; margin: 0;"><strong>💰 MONTANT TOTAL: ${reservation.montantTotal || reservation.totalPrice || 'N/A'}€</strong></p>
          </div>
        </div>

        <div style="margin-bottom: 30px; background: #fce4ec; padding: 20px; border-radius: 8px; border-left: 5px solid #e91e63;">
          <h3 style="color: #1976d2; border-bottom: 2px solid #1976d2; padding-bottom: 5px; margin-top: 0;">
            📋 DOCUMENTS FOURNIS
          </h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
            <div>
              <p><strong>Pièce d'identité:</strong> ${reservation.clientInfo?.identityDocument?.type || 'N/A'}</p>
              <p><strong>Numéro:</strong> ${reservation.clientInfo?.identityDocument?.number || 'N/A'}</p>
              <p><strong>Date d'expiration:</strong> ${formatDate(reservation.clientInfo?.identityDocument?.expiryDate) || 'N/A'}</p>
            </div>
            <div>
              <p><strong>Permis de conduire:</strong> ${reservation.clientInfo?.drivingLicense?.number || 'N/A'}</p>
              <p><strong>Catégorie:</strong> ${reservation.clientInfo?.drivingLicense?.category || 'N/A'}</p>
              <p><strong>Validité:</strong> ${formatDate(reservation.clientInfo?.drivingLicense?.expiryDate) || 'N/A'}</p>
            </div>
          </div>
        </div>

        <div style="margin-bottom: 30px;">
          <h3 style="color: #1976d2; border-bottom: 2px solid #1976d2; padding-bottom: 5px;">
            ⚖️ CONDITIONS GÉNÉRALES
          </h3>
          <ul style="line-height: 1.8; padding-left: 20px;">
            <li>Le locataire s'engage à utiliser le véhicule de manière responsable et conforme au code de la route</li>
            <li>Toute dégradation, accident ou vol sera facturé au locataire selon le barème en vigueur</li>
            <li>Le véhicule doit être rendu avec le même niveau de carburant qu'à la prise en charge</li>
            <li>Le locataire doit être en possession d'un permis de conduire valide pendant toute la durée de location</li>
            <li>L'âge minimum requis est de 21 ans avec 2 ans de permis minimum</li>
            <li>Toute contravention sera à la charge du locataire</li>
            <li>Le véhicule est assuré tous risques avec franchise de 500€</li>
          </ul>
        </div>

        <div style="margin-top: 50px; display: grid; grid-template-columns: 1fr 1fr; gap: 50px; border-top: 2px solid #1976d2; padding-top: 30px;">
          <div style="text-align: center;">
            <p><strong>Date:</strong> ${formatDate(new Date())}</p>
            <div style="margin-top: 60px; border-top: 1px solid #000; padding-top: 10px; width: 200px; margin-left: auto; margin-right: auto;">
              <strong>Signature du locataire</strong><br/>
              <em>${reservation.clientInfo?.firstName} ${reservation.clientInfo?.lastName}</em>
            </div>
          </div>
          <div style="text-align: center;">
            <p><strong>Date:</strong> ${formatDate(new Date())}</p>
            <div style="margin-top: 60px; border-top: 1px solid #000; padding-top: 10px; width: 200px; margin-left: auto; margin-right: auto;">
              <strong>Signature du loueur</strong><br/>
              <em>CarPFE</em>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date non définie';
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return 'Date invalide';
      return format(date, 'dd MMMM yyyy', { locale: fr });
    } catch (error) {
      console.error('Erreur formatage date:', error);
      return 'Erreur de date';
    }
  };

  const formatDateTime = (dateValue) => {
    if (!dateValue) return 'Date non définie';
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return 'Date invalide';
      return format(date, 'dd/MM/yyyy à HH:mm', { locale: fr });
    } catch (error) {
      console.error('Erreur formatage date/heure:', error);
      return 'Erreur de date';
    }
  };

  // Fonction pour ouvrir le dialogue d'édition des informations client
  const handleEditClientInfo = (reservation) => {
    setEditingClientInfoReservation(reservation);
    setEditClientInfoDialogOpen(true);
  };
  
  // Fonction pour fermer le dialogue d'édition des informations client
  const handleCloseEditClientInfo = () => {
    setEditingClientInfoReservation(null);
    setEditClientInfoDialogOpen(false);
  };
  
  // Fonction pour confirmer la mise à jour des informations client
  const handleClientInfoUpdateSuccess = () => {
    dispatch(fetchUserReservations()); // Rafraîchir les réservations
    handleCloseEditClientInfo();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Mes Réservations
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {downloadError && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setDownloadError('')}>
          {downloadError}
        </Alert>
      )}

      {userReservations && userReservations.length > 0 ? (
        <Grid container spacing={3}>
          {userReservations.map((reservation) => (
            <Grid item xs={12} md={6} lg={4} key={reservation._id}>
              <Card 
                sx={{ 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: 3,
                  },
                }}
              >
                <Box sx={{ position: 'relative' }}>
                  <img
                    src={getImageUrl(reservation.carId?.images?.[0]?.url)}
                    alt={`${reservation.carId?.marque} ${reservation.carId?.modele}`}
                    style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover',
                    }}
                    onError={(e) => {
                      e.target.src = '/placeholder-car.svg';
                    }}
                  />
                  <Chip
                    label={getStatusText(reservation.status || reservation.statut)}
                    color={getStatusColor(reservation.status || reservation.statut)}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                    }}
                  />
                  {/* Menu d'actions */}
                  <IconButton
                    sx={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      bgcolor: 'rgba(255,255,255,0.9)',
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,1)',
                      },
                    }}
                    onClick={(e) => handleMenuOpen(e, reservation._id)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom>
                                              {reservation.carId?.marque} {reservation.carId?.modele} ({reservation.carId?.annee})
                  </Typography>

                  {/* Détails de la voiture */}
                  <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="subtitle2" color="primary">
                        🚗 Détails du véhicule
                      </Typography>
                      <Button
                        size="small"
                        variant="text"
                        onClick={() => navigate(`/cars/${reservation.carId?._id}`)}
                        sx={{ minWidth: 'auto', p: 0.5 }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </Button>
                    </Box>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Catégorie:</strong> {reservation.carId?.categorieId?.name || reservation.carId?.categorieId?.nom || 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Couleur:</strong> {reservation.carId?.couleur || 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Carburant:</strong> {reservation.carId?.carburant || 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Transmission:</strong> {reservation.carId?.transmission || 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Kilométrage:</strong> {(reservation.carId?.kilometrage || 0).toLocaleString()} km
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Immatriculation:</strong> {reservation.carId?.immatriculation || 'N/A'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>

                  {/* Période de location */}
                  <Box sx={{ mb: 2, p: 2, bgcolor: 'primary.50', borderRadius: 1 }}>
                    <Typography variant="subtitle2" color="primary" gutterBottom>
                      📅 Période de location
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <strong>Du:</strong> {formatDate(reservation.dateDebut || reservation.startDate)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <strong>Au:</strong> {formatDate(reservation.dateFin || reservation.endDate)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Durée:</strong> {Math.ceil((new Date(reservation.dateFin || reservation.endDate) - new Date(reservation.dateDebut || reservation.startDate)) / (1000 * 60 * 60 * 24))} jours
                    </Typography>
                  </Box>

                  {/* Informations client (si disponibles) */}
                  {reservation.clientInfo && (
                    <Box sx={{ mb: 2, p: 2, bgcolor: 'success.50', borderRadius: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="subtitle2" color="primary">
                          👤 Informations client
                        </Typography>
                        <Button
                          size="small"
                          variant="text"
                          onClick={() => handleEditClientInfo(reservation)}
                          sx={{ minWidth: 'auto', p: 0.5 }}
                        >
                          <EditIcon fontSize="small" />
                        </Button>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Client:</strong> {reservation.clientInfo.firstName || reservation.clientInfo.prenom} {reservation.clientInfo.lastName || reservation.clientInfo.nom}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Email:</strong> {reservation.clientInfo.email}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Téléphone:</strong> {reservation.clientInfo.phone || reservation.clientInfo.telephone}
                      </Typography>
                    </Box>
                  )}

                  <Divider sx={{ my: 2 }} />

                  {/* Prix et informations financières */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, p: 2, bgcolor: 'warning.50', borderRadius: 1 }}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Prix par jour: {reservation.carId?.prixParJour || 'N/A'}€
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Prix total:</strong>
                      </Typography>
                    </Box>
                    <Typography variant="h6" color="primary">
                      {reservation.montantTotal || reservation.totalPrice}€
                    </Typography>
                  </Box>

                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    📝 Réservé le {formatDateTime(reservation.createdAt)}
                  </Typography>

                  <Box sx={{ mt: 'auto', pt: 2 }}>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Button
                          variant="outlined"
                          size="small"
                          fullWidth
                          onClick={(e) => handleMenuOpen(e, reservation._id)}
                          endIcon={<MoreVertIcon />}
                        >
                          Actions
                        </Button>
                      </Grid>
                      <Grid item xs={6}>
                        <Button
                          variant="contained"
                          size="small"
                          fullWidth
                          onClick={() => handleEditReservation(reservation)}
                          disabled={!canEditReservation(reservation)}
                          startIcon={<EditIcon />}
                        >
                          Modifier
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Aucune réservation trouvée
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Vous n'avez pas encore effectué de réservation.
          </Typography>
          <Button
            variant="contained"
            href="/cars"
            sx={{ mt: 2 }}
          >
            Découvrir nos voitures
          </Button>
        </Box>
      )}

      {/* Menu d'actions pour chaque réservation */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* Option télécharger contrat */}
        <MenuItem 
          onClick={() => {
            const reservation = userReservations.find(r => r._id === menuReservationId);
            if (reservation) {
              handleDownloadContract(reservation._id);
              handleMenuClose();
            }
          }}
          disabled={downloadingContract === menuReservationId}
        >
          <ListItemIcon>
            {downloadingContract === menuReservationId ? (
              <CircularProgress size={20} />
            ) : (
              <DownloadIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText>Télécharger le contrat</ListItemText>
        </MenuItem>

        {/* Option prévisualiser contrat */}
        <MenuItem 
          onClick={() => {
            const reservation = userReservations.find(r => r._id === menuReservationId);
            if (reservation) {
              handlePreviewContract(reservation);
              handleMenuClose();
            }
          }}
          disabled={previewLoading}
        >
          <ListItemIcon>
            {previewLoading ? (
              <CircularProgress size={20} />
            ) : (
              <VisibilityIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText>Prévisualiser le contrat</ListItemText>
        </MenuItem>

        {/* Option modifier les informations client */}
        <MenuItem 
          onClick={() => {
            const reservation = userReservations.find(r => r._id === menuReservationId);
            if (reservation) {
              handleEditClientInfo(reservation);
              handleMenuClose();
            }
          }}
        >
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Modifier mes informations</ListItemText>
        </MenuItem>

        {/* Option modifier si possible */}
        {(() => {
          const reservation = userReservations.find(r => r._id === menuReservationId);
          const canEdit = reservation && canEditReservation(reservation);
          return canEdit;
        })() && (
          <MenuItem 
            onClick={() => {
              const reservation = userReservations.find(r => r._id === menuReservationId);
              if (reservation) handleEditReservation(reservation);
            }}
          >
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Modifier la réservation</ListItemText>
          </MenuItem>
        )}

        {/* Option annuler si possible */}
        {(() => {
          const reservation = userReservations.find(r => r._id === menuReservationId);
          const canCancel = reservation && canCancelReservation(reservation);
          return canCancel;
        })() && (
          <MenuItem 
            onClick={() => {
              const reservation = userReservations.find(r => r._id === menuReservationId);
              if (reservation) {
                setSelectedReservation(reservation);
                setCancelDialogOpen(true);
                handleMenuClose();
              }
            }}
          >
            <ListItemIcon>
              <CancelIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Annuler la réservation</ListItemText>
          </MenuItem>
        )}

        {/* Option supprimer si possible */}
        {(() => {
          const reservation = userReservations.find(r => r._id === menuReservationId);
          const canDelete = reservation && canDeleteReservation(reservation);
          return canDelete;
        })() && (
          <MenuItem 
            onClick={() => {
              const reservation = userReservations.find(r => r._id === menuReservationId);
              if (reservation) handleDeleteReservation(reservation);
            }}
          >
            <ListItemIcon>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Supprimer la réservation</ListItemText>
          </MenuItem>
        )}
      </Menu>

      {/* Dialog de confirmation d'annulation */}
      <Dialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Confirmer l'annulation
        </DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir annuler cette réservation ?
          </Typography>
          {selectedReservation && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                                  {selectedReservation.carId?.marque} {selectedReservation.carId?.modele}
              </Typography>
                              <Typography variant="body2" color="text.secondary">
                  Du {formatDate(selectedReservation.dateDebut || selectedReservation.startDate)} 
                  au {formatDate(selectedReservation.dateFin || selectedReservation.endDate)}
                </Typography>
              <Typography variant="body2" color="text.secondary">
                Prix: {selectedReservation.totalPrice}€
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>
            Fermer
          </Button>
          <Button 
            onClick={handleCancelReservation}
            color="error"
            variant="contained"
          >
            Confirmer l'annulation
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de modification de réservation */}
      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Modifier la réservation
        </DialogTitle>
        <DialogContent>
          {editingReservation && (
            <Box>
              <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="h6" gutterBottom>
                                        {editingReservation.carId?.marque} {editingReservation.carId?.modele}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                                      {editingReservation.carId?.annee} • {editingReservation.carId?.couleur}
                </Typography>
              </Box>

              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={12} md={6}>
                    <DatePicker
                      label="Date de début"
                      value={editFormData.startDate}
                      onChange={(newValue) => 
                        setEditFormData(prev => ({ ...prev, startDate: newValue }))
                      }
                      minDate={dayjs()}
                      slotProps={{
                        textField: { fullWidth: true }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <DatePicker
                      label="Date de fin"
                      value={editFormData.endDate}
                      onChange={(newValue) => 
                        setEditFormData(prev => ({ ...prev, endDate: newValue }))
                      }
                      minDate={editFormData.startDate || dayjs()}
                      slotProps={{
                        textField: { fullWidth: true }
                      }}
                    />
                  </Grid>
                </Grid>
              </LocalizationProvider>

              <TextField
                label="Prix total"
                value={`${editFormData.totalPrice}€`}
                fullWidth
                disabled
                sx={{ mt: 2 }}
                helperText="Le prix est calculé automatiquement selon les dates"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>
            Annuler
          </Button>
          <Button 
            onClick={handleSubmitEdit}
            variant="contained"
            disabled={editLoading}
          >
            {editLoading ? <CircularProgress size={20} /> : 'Sauvegarder'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de confirmation de suppression */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Confirmer la suppression
        </DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Êtes-vous sûr de vouloir supprimer définitivement cette réservation ?
          </Typography>
          <Alert severity="warning" sx={{ mt: 2 }}>
            Cette action est irréversible. Toutes les données liées à cette réservation seront perdues.
          </Alert>
          {deletingReservation && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                                  {deletingReservation.carId?.marque} {deletingReservation.carId?.modele}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Du {formatDate(deletingReservation.dateDebut || deletingReservation.startDate)} 
                au {formatDate(deletingReservation.dateFin || deletingReservation.endDate)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Prix: {deletingReservation.montantTotal || deletingReservation.totalPrice}€
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Annuler
          </Button>
          <Button 
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleteLoading}
          >
            {deleteLoading ? <CircularProgress size={20} /> : 'Supprimer définitivement'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Dialog de prévisualisation du contrat */}
      <Dialog
        open={previewDialogOpen}
        onClose={() => setPreviewDialogOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { minHeight: '80vh' }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            📋 Prévisualisation du contrat
          </Typography>
          <IconButton onClick={() => setPreviewDialogOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          {previewingReservation && contractPreview && (
            <Box sx={{ height: '100%' }}>
              <div dangerouslySetInnerHTML={{ __html: contractPreview }} />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: 'grey.50' }}>
          <Button
            variant="outlined"
            onClick={() => setPreviewDialogOpen(false)}
          >
            Fermer
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              if (previewingReservation) {
                handleDownloadContract(previewingReservation._id);
              }
            }}
            disabled={downloadingContract === previewingReservation?._id}
            startIcon={downloadingContract === previewingReservation?._id ? (
              <CircularProgress size={20} />
            ) : (
              <DownloadIcon />
            )}
          >
            {downloadingContract === previewingReservation?._id ? 'Téléchargement...' : 'Télécharger le contrat'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de modification des informations client */}
      <EditClientInfoForm
        open={editClientInfoDialogOpen}
        onClose={handleCloseEditClientInfo}
        reservation={editingClientInfoReservation}
        onSuccess={handleClientInfoUpdateSuccess}
      />
    </Container>
  );
};

export default UserReservationsPage; 