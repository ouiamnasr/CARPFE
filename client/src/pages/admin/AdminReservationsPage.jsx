import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Container,
  Snackbar,
} from '@mui/material';
import {
  Search,
  ExpandMore,
  Person,
  CalendarToday,
  Visibility,
  CheckCircle,
  Cancel,
  Warning,
  Info,
  DirectionsCar,
  ConfirmationNumber,
  LocationOn,
  NotificationImportant,
  Edit,
  AccountBox,
  SaveAlt,
} from '@mui/icons-material';
import { formatDate } from '../../utils/dateUtils';
import { reservationService } from '../../services/api.service';
import { getStatusColorMUI } from '../../utils/statusUtils';
import AdminPageShell from '../../components/ui/AdminPageShell';
import PageHeader from '../../components/ui/PageHeader';

const AdminReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [clientProfiles, setClientProfiles] = useState([]);
  const [profileCreationDialog, setProfileCreationDialog] = useState(false);
  const [selectedClientInfo, setSelectedClientInfo] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchReservations();
    loadClientProfiles();
  }, []);

  const loadClientProfiles = () => {
    // Charger les profils clients depuis localStorage
    const savedProfiles = localStorage.getItem('clientProfiles');
    if (savedProfiles) {
      setClientProfiles(JSON.parse(savedProfiles));
    }
  };

  const saveClientProfile = (clientInfo) => {
    const newProfile = {
      id: `profile_${Date.now()}`,
      email: clientInfo.email,
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      usageCount: 1,
      clientInfo: {
        // Informations personnelles
        prenom: clientInfo.prenom,
        nom: clientInfo.nom,
        email: clientInfo.email,
        telephone: clientInfo.telephone,
        dateNaissance: clientInfo.dateNaissance,
        lieuNaissance: clientInfo.lieuNaissance,
        nationalite: clientInfo.nationalite,
        
        // Adresse
        adresse: clientInfo.adresse,
        codePostal: clientInfo.codePostal,
        ville: clientInfo.ville,
        pays: clientInfo.pays,
        
        // Permis de conduire
        numeroPermis: clientInfo.numeroPermis,
        dateObtentionPermis: clientInfo.dateObtentionPermis,
        categoriePermis: clientInfo.categoriePermis,
        lieuDelivrancePermis: clientInfo.lieuDelivrancePermis,
        
        // Préférences de livraison par défaut
        livraisonType: clientInfo.livraisonType,
        adresseLivraison: clientInfo.adresseLivraison,
        codePostalLivraison: clientInfo.codePostalLivraison,
        villeLivraison: clientInfo.villeLivraison,
        paysLivraison: clientInfo.paysLivraison,
        

      }
    };

    // Vérifier si le profil existe déjà (par email)
    const existingProfileIndex = clientProfiles.findIndex(profile => profile.email === clientInfo.email);
    
    let updatedProfiles;
    if (existingProfileIndex !== -1) {
      // Mettre à jour le profil existant
      updatedProfiles = [...clientProfiles];
      updatedProfiles[existingProfileIndex] = {
        ...updatedProfiles[existingProfileIndex],
        lastUsed: new Date().toISOString(),
        usageCount: updatedProfiles[existingProfileIndex].usageCount + 1,
        clientInfo: newProfile.clientInfo
      };
    } else {
      // Ajouter un nouveau profil
      updatedProfiles = [...clientProfiles, newProfile];
    }

    setClientProfiles(updatedProfiles);
    localStorage.setItem('clientProfiles', JSON.stringify(updatedProfiles));
    
    setSnackbar({
      open: true,
      message: existingProfileIndex !== -1 ? 
        '✅ Profil client mis à jour avec succès!' : 
        '✅ Nouveau profil client créé avec succès!',
      severity: 'success'
    });
  };

  const handleCreateClientProfile = (clientInfo) => {
    if (!clientInfo || !clientInfo.email) {
      setSnackbar({
        open: true,
        message: '❌ Impossible de créer le profil - informations client manquantes',
        severity: 'error'
      });
      return;
    }

    setSelectedClientInfo(clientInfo);
    setProfileCreationDialog(true);
  };

  const confirmCreateProfile = () => {
    saveClientProfile(selectedClientInfo);
    setProfileCreationDialog(false);
    setSelectedClientInfo(null);
  };

  const handleEditReservation = (reservation) => {
    // TODO: Ouvrir un formulaire d'édition de réservation
    setSnackbar({
      open: true,
      message: '🚧 Fonction d\'édition en cours de développement',
      severity: 'info'
    });
  };

  const getClientProfileSummary = () => {
    const totalProfiles = clientProfiles.length;
    const totalUsage = clientProfiles.reduce((sum, profile) => sum + profile.usageCount, 0);
    const averageUsage = totalProfiles > 0 ? (totalUsage / totalProfiles).toFixed(1) : 0;
    
    return { totalProfiles, totalUsage, averageUsage };
  };

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await reservationService.getAllReservations();
      
      // Gestion de la structure de réponse de l'API
      let reservationsData = [];
      if (response.data) {
        if (Array.isArray(response.data)) {
          reservationsData = response.data;
        } else if (response.data.success && Array.isArray(response.data.data)) {
          reservationsData = response.data.data;
        } else if (response.data.data && Array.isArray(response.data.data.data)) {
          reservationsData = response.data.data.data;
        }
      }
      
      console.log('Réservations récupérées:', reservationsData);
      setReservations(reservationsData);
    } catch (error) {
      console.error('Erreur lors de la récupération des réservations:', error);
      setError('Erreur lors de la récupération des réservations');
      setReservations([]); // S'assurer que c'est un tableau même en cas d'erreur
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

  const filteredReservations = Array.isArray(reservations) ? reservations.filter(reservation => {
    const matchesSearch = !searchTerm || 
      reservation.clientInfo?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.clientInfo?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.clientInfo?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.carId?.marque?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.carId?.modele?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation._id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !filterStatus || reservation.statut === filterStatus;

    return matchesSearch && matchesStatus;
  }) : [];

  const handleViewDetails = (reservation) => {
    setSelectedReservation(reservation);
    setDetailsOpen(true);
  };

  const ReservationCard = ({ reservation }) => (
    <Card 
      elevation={2} 
      sx={{ 
        mb: 3, 
        borderLeft: `4px solid ${getStatusColor(reservation.statut) === 'success' ? '#4caf50' : 
                                   getStatusColor(reservation.statut) === 'warning' ? '#ff9800' : 
                                   getStatusColor(reservation.statut) === 'error' ? '#f44336' : '#2196f3'}`,
        '&:hover': { elevation: 4 }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* En-tête avec statut et ID */}
          <Grid item xs={12}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {getStatusIcon(reservation.statut)}
                Réservation #{reservation._id.slice(-8)}
              </Typography>
              <Stack direction="row" spacing={1}>
                <Chip
                  label={reservation.statut}
                  color={getStatusColor(reservation.statut)}
                  icon={getStatusIcon(reservation.statut)}
                  size="small"
                />
                <Chip
                  label={formatDate(reservation.createdAt, true)}
                  variant="outlined"
                  size="small"
                />
              </Stack>
            </Stack>
          </Grid>

          {/* SECTION 1: Informations Client */}
          <Grid item xs={12} lg={6}>
            <Paper elevation={1} sx={{ p: 2, bgcolor: 'primary.50', height: '100%' }}>
              <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main', fontWeight: 'bold' }}>
                <Person color="primary" />
                INFORMATIONS CLIENT COMPLÈTES
              </Typography>
              
              {/* Informations personnelles */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary', mb: 1 }}>👤 Identité</Typography>
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Nom complet:</strong> {reservation.clientInfo?.prenom} {reservation.clientInfo?.nom}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Nationalité:</strong> {reservation.clientInfo?.nationalite}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Date naissance:</strong> {reservation.clientInfo?.dateNaissance ? formatDate(reservation.clientInfo.dateNaissance) : 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Lieu naissance:</strong> {reservation.clientInfo?.lieuNaissance || 'N/A'}</Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Contact */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary', mb: 1 }}>📞 Contact</Typography>
                <Grid container spacing={1}>
                  <Grid item xs={12}>
                    <Typography variant="body2"><strong>Email:</strong> {reservation.clientInfo?.email}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2"><strong>Téléphone:</strong> {reservation.clientInfo?.telephone}</Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Adresse */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary', mb: 1 }}>🏠 Adresse</Typography>
                <Typography variant="body2">
                  {reservation.clientInfo?.adresse}<br/>
                  {reservation.clientInfo?.codePostal} {reservation.clientInfo?.ville}<br/>
                  {reservation.clientInfo?.pays}
                </Typography>
              </Box>

              {/* Permis de conduire */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary', mb: 1 }}>🚗 Permis de conduire</Typography>
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>N°:</strong> {reservation.clientInfo?.numeroPermis}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Catégorie:</strong> {reservation.clientInfo?.categoriePermis}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Obtenu le:</strong> {reservation.clientInfo?.dateObtentionPermis ? formatDate(reservation.clientInfo.dateObtentionPermis) : 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Lieu délivrance:</strong> {reservation.clientInfo?.lieuDelivrancePermis || 'N/A'}</Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Conducteur secondaire */}
              {reservation.clientInfo?.conducteurSecondaire && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary', mb: 1 }}>👥 Conducteur secondaire</Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Typography variant="body2"><strong>Nom:</strong> {reservation.clientInfo?.prenomConducteur2} {reservation.clientInfo?.nomConducteur2}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2"><strong>Téléphone:</strong> {reservation.clientInfo?.telephoneConducteur2}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2"><strong>Email:</strong> {reservation.clientInfo?.emailConducteur2}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2"><strong>Permis:</strong> {reservation.clientInfo?.numeroPermis2}</Typography>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {/* Paiement */}
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary', mb: 1 }}>💳 Paiement & Options</Typography>
                <Grid container spacing={1}>

                </Grid>
              </Box>
            </Paper>
          </Grid>

          {/* SECTION 2: Véhicule & Réservation */}
          <Grid item xs={12} lg={6}>
            <Stack spacing={2} sx={{ height: '100%' }}>
              {/* Informations véhicule */}
              <Paper elevation={1} sx={{ p: 2, bgcolor: 'success.50' }}>
                <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main', fontWeight: 'bold' }}>
                  <DirectionsCar color="success" />
                  VÉHICULE RÉSERVÉ
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Marque:</strong> {reservation.carId?.marque}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Modèle:</strong> {reservation.carId?.modele}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Année:</strong> {reservation.carId?.annee}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Prix/jour:</strong> {reservation.carId?.pricePerDay}€</Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* Dates et montant */}
              <Paper elevation={1} sx={{ p: 2, bgcolor: 'warning.50' }}>
                <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'warning.main', fontWeight: 'bold' }}>
                  <CalendarToday color="warning" />
                  PÉRIODE & MONTANT
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Début:</strong><br />{formatDate(reservation.dateDebut)}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Fin:</strong><br />{formatDate(reservation.dateFin)}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Durée:</strong> {Math.ceil((new Date(reservation.dateFin) - new Date(reservation.dateDebut)) / (1000 * 60 * 60 * 24)) + 1} jours</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="h6" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                      💰 {reservation.montantTotal}€
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* Livraison et instructions */}
              <Paper elevation={1} sx={{ p: 2, bgcolor: 'info.50' }}>
                <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'info.main', fontWeight: 'bold' }}>
                  <LocationOn color="info" />
                  LIVRAISON & INSTRUCTIONS
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={12}>
                    <Typography variant="body2"><strong>Type:</strong> {getDeliveryTypeDisplay(reservation.clientInfo?.livraisonType)}</Typography>
                  </Grid>
                  {reservation.clientInfo?.livraisonType !== 'agence' && (
                    <>
                      <Grid item xs={12}>
                        <Typography variant="body2"><strong>Adresse livraison:</strong><br/>
                          {reservation.clientInfo?.adresseLivraison}<br/>
                          {reservation.clientInfo?.codePostalLivraison} {reservation.clientInfo?.villeLivraison}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2"><strong>Heure préférée:</strong> {reservation.clientInfo?.heurePrefereetLivraison || 'Non spécifiée'}</Typography>
                      </Grid>
                    </>
                  )}
                  <Grid item xs={12}>
                    <Typography variant="body2"><strong>Instructions:</strong> {reservation.clientInfo?.instructionsLivraison || 'Aucune'}</Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* Notifications */}
              {reservation.notifications && (
                <Paper elevation={1} sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <NotificationImportant color="action" />
                    NOTIFICATIONS ENVOYÉES
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Typography variant="body2">📧 Email: {reservation.notifications.emailEnvoye ? '✅ Envoyé' : '❌ Échec'}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2">📱 SMS: {reservation.notifications.smsEnvoye ? '✅ Envoyé' : '❌ Échec'}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2"><strong>Date envoi:</strong> {reservation.notifications.dateEnvoi ? formatDate(reservation.notifications.dateEnvoi, true) : 'N/A'}</Typography>
                    </Grid>
                  </Grid>
                </Paper>
              )}
            </Stack>
          </Grid>

          {/* Actions en bas */}
          <Grid item xs={12}>
            <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ pt: 2, borderTop: '1px solid #eee' }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<Person />}
                onClick={() => handleCreateClientProfile(reservation.clientInfo)}
                color="primary"
              >
                💾 Créer profil client
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<Visibility />}
                onClick={() => handleViewDetails(reservation)}
              >
                🔍 Voir plus
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<Edit />}
                onClick={() => handleEditReservation(reservation)}
                color="warning"
              >
                ✏️ Modifier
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

            {/* Paiement */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">💳 Paiement</Typography>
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
    <>
      <AdminPageShell maxWidth="xl">
        <PageHeader title="Administration des réservations" subtitle="Gestion complète des réservations avec tous les détails clients" />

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
      </AdminPageShell>

      {/* Section Statistiques des Profils Clients */}
      <Container maxWidth="lg" sx={{ py: 2 }}>
        <Card elevation={1} sx={{ mb: 3, bgcolor: 'gradient.light' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccountBox color="primary" />
              💾 Base de Données Client - Réutilisation des Informations
            </Typography>
            
            {(() => {
              const stats = getClientProfileSummary();
              return (
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3}>
                    <Paper elevation={1} sx={{ p: 2, bgcolor: 'info.50', textAlign: 'center' }}>
                      <Typography variant="h4" color="info.main">{stats.totalProfiles}</Typography>
                      <Typography variant="body2">Profils clients sauvegardés</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Paper elevation={1} sx={{ p: 2, bgcolor: 'success.50', textAlign: 'center' }}>
                      <Typography variant="h4" color="success.main">{stats.totalUsage}</Typography>
                      <Typography variant="body2">Réservations totales</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Paper elevation={1} sx={{ p: 2, bgcolor: 'warning.50', textAlign: 'center' }}>
                      <Typography variant="h4" color="warning.main">{stats.averageUsage}</Typography>
                      <Typography variant="body2">Réservations / Client</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Paper elevation={1} sx={{ p: 2, bgcolor: 'purple', color: 'white', textAlign: 'center' }}>
                      <Typography variant="h4">
                        {stats.totalProfiles > 0 ? Math.round((stats.totalUsage - stats.totalProfiles) / stats.totalProfiles * 100) : 0}%
                      </Typography>
                      <Typography variant="body2">Données réutilisées</Typography>
                    </Paper>
                  </Grid>
                </Grid>
              );
            })()}
            
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>🎯 Objectif :</strong> Pour les clients existants, ils n'auront besoin de remplir que :
                <br />• 📅 Dates de location • ⏰ Durée de location • 👥 Modification du 2ème conducteur (optionnel)
                <br />Toutes les autres informations seront automatiquement pré-remplies !
              </Typography>
            </Alert>
          </CardContent>
        </Card>
      </Container>

      {/* Dialog de confirmation de création de profil */}
      <Dialog open={profileCreationDialog} onClose={() => setProfileCreationDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SaveAlt color="primary" />
            Créer un profil client réutilisable
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedClientInfo && (
            <Box>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Avantages du profil client :</strong><br/>
                  • Réservations futures simplifiées<br/>
                  • Pré-remplissage automatique des données<br/>
                  • Gain de temps considérable pour le client<br/>
                  • Historique et préférences sauvegardées
                </Typography>
              </Alert>
              
              <Typography variant="body1" gutterBottom>
                <strong>Client :</strong> {selectedClientInfo.prenom} {selectedClientInfo.nom}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Email :</strong> {selectedClientInfo.email}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Téléphone :</strong> {selectedClientInfo.telephone}
              </Typography>
              
              <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
                Un profil sera créé avec toutes les informations renseignées (identité, adresse, permis, préférences de livraison et paiement).
                Le client pourra faire de nouvelles réservations en quelques clics !
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProfileCreationDialog(false)}>
            Annuler
          </Button>
          <Button variant="contained" onClick={confirmCreateProfile} color="primary">
            💾 Créer le profil
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog des détails complets (garde l'ancien système) */}
      <ReservationDetailsDialog 
        reservation={selectedReservation} 
        open={detailsOpen} 
        onClose={() => setDetailsOpen(false)} 
      />

      {/* Snackbar pour les notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AdminReservationsPage; 