import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Avatar,
  Divider,
  CircularProgress,
  Alert,
  Paper,
  Stack,
  Button,
  TextField,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Search,
  ExpandMore,
  Person,
  Email,
  Phone,
  LocationOn,
  DriveEta,
  CalendarToday,
  Euro,
  Payment,
  Description,
  Visibility,
  Edit,
  Delete,
  CheckCircle,
  Cancel,
  Warning,
  Info,
  Car,
  Badge,
  Home,
  Business,
  Notifications,
  CreditCard,
  PaymentOutlined,
  DocumentScanner,
  FilePresent,
} from '@mui/icons-material';
import { formatDate } from '../utils/dateUtils';
import { reservationService } from '../services/api.service';
import { getStatusColorMUI } from './utils/statusUtils';

const AdminReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await reservationService.getAllReservations();
      setReservations(response.data || []);
    } catch (error) {
      console.error('Erreur lors de la récupération des réservations:', error);
      setError('Erreur lors de la récupération des réservations');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return getStatusColorMUI(status);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmée':
        return <CheckCircle />;
      case 'en attente':
        return <Warning />;
      case 'en cours':
        return <Info />;
      case 'terminée':
        return <CheckCircle />;
      case 'annulée':
        return <Cancel />;
      default:
        return <Info />;
    }
  };

  const getPaymentMethodDisplay = (method) => {
    const methods = {
      'carte': '💳 Carte bancaire',
      'paypal': '🅿️ PayPal',
      'apple_pay': '🍎 Apple Pay',
      'google_pay': '🟢 Google Pay',
      'virement': '🏦 Virement bancaire',
      'especes': '💰 Espèces',
      'cheque': '📝 Chèque'
    };
    return methods[method] || method;
  };

  const getDeliveryTypeDisplay = (type) => {
    const types = {
      'agence': '🏢 Récupération en agence',
      'domicile': '🏠 Livraison à domicile',
      'aeroport': '✈️ Livraison à l\'aéroport',
      'gare': '🚂 Livraison à la gare'
    };
    return types[type] || type;
  };

  const filteredReservations = reservations.filter(reservation => {
    const matchesSearch = !searchTerm || 
      reservation.clientInfo?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.clientInfo?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.clientInfo?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.carId?.marque?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.carId?.modele?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation._id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !filterStatus || reservation.statut === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const handleViewDetails = (reservation) => {
    setSelectedReservation(reservation);
    setDialogOpen(true);
  };

  const ReservationCard = ({ reservation }) => (
    <Card sx={{ mb: 2, '&:hover': { boxShadow: 6 } }}>
      <CardContent>
        <Grid container spacing={2}>
          {/* En-tête de la réservation */}
          <Grid item xs={12}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Badge color="primary" />
                Réservation #{reservation._id.slice(-6)}
              </Typography>
              <Chip
                icon={getStatusIcon(reservation.statut)}
                label={reservation.statut}
                color={getStatusColor(reservation.statut)}
                size="small"
              />
            </Stack>
          </Grid>

          {/* Informations client */}
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person color="primary" />
                Client
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2">
                  <strong>Nom:</strong> {reservation.clientInfo?.prenom} {reservation.clientInfo?.nom}
                </Typography>
                <Typography variant="body2">
                  <strong>Email:</strong> {reservation.clientInfo?.email}
                </Typography>
                <Typography variant="body2">
                  <strong>Téléphone:</strong> {reservation.clientInfo?.telephone}
                </Typography>
                <Typography variant="body2">
                  <strong>Nationalité:</strong> {reservation.clientInfo?.nationalite}
                </Typography>
              </Stack>
            </Paper>
          </Grid>

          {/* Informations véhicule */}
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Car color="primary" />
                Véhicule
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2">
                  <strong>Marque:</strong> {reservation.carId?.marque}
                </Typography>
                <Typography variant="body2">
                  <strong>Modèle:</strong> {reservation.carId?.modele}
                </Typography>
                <Typography variant="body2">
                  <strong>Année:</strong> {reservation.carId?.annee}
                </Typography>
                <Typography variant="body2">
                  <strong>Prix/jour:</strong> {reservation.carId?.pricePerDay}€
                </Typography>
              </Stack>
            </Paper>
          </Grid>

          {/* Informations de réservation */}
          <Grid item xs={12}>
            <Paper elevation={1} sx={{ p: 2, bgcolor: 'success.50' }}>
              <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarToday color="primary" />
                Détails de la réservation
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <Typography variant="body2">
                    <strong>Date début:</strong><br />
                    {formatDate(reservation.dateDebut)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="body2">
                    <strong>Date fin:</strong><br />
                    {formatDate(reservation.dateFin)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="body2">
                    <strong>Montant total:</strong><br />
                    <span style={{ color: 'green', fontWeight: 'bold' }}>{reservation.montantTotal}€</span>
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="body2">
                    <strong>Livraison:</strong><br />
                    {getDeliveryTypeDisplay(reservation.clientInfo?.livraisonType)}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Actions */}
          <Grid item xs={12}>
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button
                variant="outlined"
                size="small"
                startIcon={<Visibility />}
                onClick={() => handleViewDetails(reservation)}
              >
                Voir détails
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const ReservationDetailsDialog = ({ reservation, open, onClose }) => {
    if (!reservation) return null;

    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6">
            Détails de la réservation #{reservation._id.slice(-6)}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3}>
            {/* Informations personnelles complètes */}
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">👤 Informations personnelles</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Prénom:</strong> {reservation.clientInfo?.prenom}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Nom:</strong> {reservation.clientInfo?.nom}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Email:</strong> {reservation.clientInfo?.email}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Téléphone:</strong> {reservation.clientInfo?.telephone}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Date de naissance:</strong> {reservation.clientInfo?.dateNaissance ? formatDate(reservation.clientInfo.dateNaissance) : 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Lieu de naissance:</strong> {reservation.clientInfo?.lieuNaissance}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Nationalité:</strong> {reservation.clientInfo?.nationalite}</Typography>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* Adresse */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">🏠 Adresse</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="body2"><strong>Adresse:</strong> {reservation.clientInfo?.adresse}</Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="body2"><strong>Code postal:</strong> {reservation.clientInfo?.codePostal}</Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="body2"><strong>Ville:</strong> {reservation.clientInfo?.ville}</Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="body2"><strong>Pays:</strong> {reservation.clientInfo?.pays}</Typography>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* Permis de conduire */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">🚗 Permis de conduire</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Numéro:</strong> {reservation.clientInfo?.numeroPermis}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Date d'obtention:</strong> {reservation.clientInfo?.dateObtentionPermis ? formatDate(reservation.clientInfo.dateObtentionPermis) : 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Catégorie:</strong> {reservation.clientInfo?.categoriePermis}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Lieu de délivrance:</strong> {reservation.clientInfo?.lieuDelivrancePermis}</Typography>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* Conducteur secondaire */}
            {reservation.clientInfo?.conducteurSecondaire && (
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">👥 Conducteur secondaire</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2"><strong>Nom:</strong> {reservation.clientInfo?.prenomConducteur2} {reservation.clientInfo?.nomConducteur2}</Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2"><strong>Email:</strong> {reservation.clientInfo?.emailConducteur2}</Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2"><strong>Téléphone:</strong> {reservation.clientInfo?.telephoneConducteur2}</Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2"><strong>Permis:</strong> {reservation.clientInfo?.numeroPermis2}</Typography>
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            )}

            {/* Livraison */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">🚚 Livraison</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="body2"><strong>Type:</strong> {getDeliveryTypeDisplay(reservation.clientInfo?.livraisonType)}</Typography>
                  </Grid>
                  {reservation.clientInfo?.livraisonType !== 'agence' && (
                    <>
                      <Grid item xs={12}>
                        <Typography variant="body2"><strong>Adresse de livraison:</strong> {reservation.clientInfo?.adresseLivraison}</Typography>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="body2"><strong>Code postal:</strong> {reservation.clientInfo?.codePostalLivraison}</Typography>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="body2"><strong>Ville:</strong> {reservation.clientInfo?.villeLivraison}</Typography>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Typography variant="body2"><strong>Heure préférée:</strong> {reservation.clientInfo?.heurePrefereetLivraison}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2"><strong>Instructions:</strong> {reservation.clientInfo?.instructionsLivraison}</Typography>
                      </Grid>
                    </>
                  )}
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* Montant */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">💰 Montant</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Montant total:</strong> <span style={{ color: 'green', fontWeight: 'bold' }}>{reservation.montantTotal}€</span></Typography>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* Notifications */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">📧 Notifications</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>SMS envoyé:</strong> {reservation.notifications?.smsEnvoye ? '✅ Oui' : '❌ Non'}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2"><strong>Email envoyé:</strong> {reservation.notifications?.emailEnvoye ? '✅ Oui' : '❌ Non'}</Typography>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Fermer</Button>
        </DialogActions>
      </Dialog>
    );
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, margin: '0 auto', p: 3 }}>
      {/* En-tête */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Typography variant="h4" gutterBottom>
          📋 Administration des réservations
        </Typography>
        <Typography variant="body1">
          Gestion complète des réservations avec tous les détails clients
        </Typography>
      </Paper>

      {/* Filtres */}
      <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nom, email, voiture, ID..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Filtrer par statut</InputLabel>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                label="Filtrer par statut"
              >
                <MenuItem value="">Tous</MenuItem>
                <MenuItem value="en attente">En attente</MenuItem>
                <MenuItem value="confirmée">Confirmée</MenuItem>
                <MenuItem value="en cours">En cours</MenuItem>
                <MenuItem value="terminée">Terminée</MenuItem>
                <MenuItem value="annulée">Annulée</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Typography variant="body2" color="text.secondary">
              {filteredReservations.length} réservation(s)
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Liste des réservations */}
      <Box>
        {filteredReservations.length === 0 ? (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="h6" color="text.secondary">
                Aucune réservation trouvée
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Aucune réservation ne correspond à vos critères de recherche.
              </Typography>
            </CardContent>
          </Card>
        ) : (
          filteredReservations.map(reservation => (
            <ReservationCard key={reservation._id} reservation={reservation} />
          ))
        )}
      </Box>

      {/* Dialog des détails */}
      <ReservationDetailsDialog
        reservation={selectedReservation}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </Box>
  );
};

export default AdminReservations; 