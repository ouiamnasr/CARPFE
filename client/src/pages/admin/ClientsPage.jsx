import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  TextField,
  InputAdornment,
  Alert,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Person,
  Email,
  Phone,
  LocationOn,
  CalendarToday,
  Description,
  Visibility,
  Download,
  Search,
  FilterList,
  AccountCircle,
  VerifiedUser,
  Warning,
  CheckCircle,
  Cancel,
  Edit,
  Delete,
  Add,
  PictureAsPdf,
  Image,
  Description as DocumentIcon,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import { userService } from '../../services/api.service';
import AdminPageShell from '../../components/ui/AdminPageShell';
import PageHeader from '../../components/ui/PageHeader';

dayjs.locale('fr');

const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  // Suppression du filtre par statut
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers();
      if (response.data?.success) {
        setClients(response.data.data);
      } else {
        setError(response.data?.message || 'Erreur lors du chargement des clients');
      }
    } catch (error) {
      console.error('Erreur lors du chargement des clients:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors du chargement des clients');
    } finally {
      setLoading(false);
    }
  };

  const handleViewClient = (client) => {
    setSelectedClient(client);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedClient(null);
  };

  const handleDownloadDocument = async (documentId, fileName) => {
    try {
      const response = await userService.downloadDocument(documentId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phoneNumber?.includes(searchTerm);

    const matchesFilter = true; // suppression du filtre par statut vérifié

    return matchesSearch && matchesFilter;
  });

  const getVerificationChip = () => null; // ne plus afficher le statut vérifié

  const getDocumentIcon = (documentType) => {
    switch (documentType) {
      case 'permis':
        return <Description color="primary" />;
      case 'passeport':
        return <Description color="secondary" />;
      case 'carte_identite':
        return <AccountCircle color="info" />;
      default:
        return <DocumentIcon />;
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  return (
    <AdminPageShell maxWidth="lg">
      <PageHeader title="Gestion des Clients" />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Filtres et recherche */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Rechercher un client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            {/* Filtre de statut supprimé */}
            {/* Bouton Actualiser supprimé */}
          </Grid>
        </CardContent>
      </Card>

      {/* Liste des clients */}
      <Grid container spacing={3}>
        {filteredClients.map((client) => (
          <Grid item xs={12} md={6} lg={4} key={client._id}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                    {client.firstName?.[0]}{client.lastName?.[0]}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6">
                      {client.firstName} {client.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {client.email}
                    </Typography>
                  </Box>
                  {/* Suppression du chip Non vérifié */}
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Phone sx={{ mr: 1, fontSize: 16 }} />
                    {client.phoneNumber || 'Non renseigné'}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <CalendarToday sx={{ mr: 1, fontSize: 16 }} />
                    Inscrit le {dayjs(client.createdAt).format('DD/MM/YYYY')}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                  {client.documents?.length > 0 && (
                    <Chip
                      label={`${client.documents.length} document(s)`}
                      color="info"
                      size="small"
                      icon={<Description />}
                    />
                  )}
                  {client.reservations?.length > 0 && (
                    <Chip
                      label={`${client.reservations.length} réservation(s)`}
                      color="secondary"
                      size="small"
                      icon={<CalendarToday />}
                    />
                  )}
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<Visibility />}
                  onClick={() => handleViewClient(client)}
                >
                  Voir les détails
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Dialog de détails client */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        {selectedClient && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  {selectedClient.firstName?.[0]}{selectedClient.lastName?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedClient.firstName} {selectedClient.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Client #{selectedClient._id.slice(-8)}
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>

            <DialogContent>
              <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
                <Tab label="Informations" />
                <Tab label="Documents" />
              </Tabs>

              {activeTab === 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Informations personnelles
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Nom complet
                      </Typography>
                      <Typography variant="body1">
                        {selectedClient.firstName} {selectedClient.lastName}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Email
                      </Typography>
                      <Typography variant="body1">
                        {selectedClient.email}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Téléphone
                      </Typography>
                      <Typography variant="body1">
                        {selectedClient.phoneNumber || 'Non renseigné'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Date d'inscription
                      </Typography>
                      <Typography variant="body1">
                        {dayjs(selectedClient.createdAt).format('DD/MM/YYYY à HH:mm')}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                  {/* Statut de vérification supprimé */}
                    </Grid>
                  </Grid>
                </Box>
              )}

              {activeTab === 1 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Documents du client
                  </Typography>
                  {selectedClient.documents && selectedClient.documents.length > 0 ? (
                    <Grid container spacing={2}>
                      {selectedClient.documents.map((doc, index) => (
                        <Grid item xs={12} sm={6} key={index}>
                          <Card variant="outlined" sx={{ borderRadius: 2 }}>
                            <CardContent>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                {getDocumentIcon(doc.type)}
                                <Typography variant="subtitle1" fontWeight={600}>
                                  {doc.originalName || `Document ${index + 1}`}
                                </Typography>
                              </Box>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                Type: {doc.type} • Taille: {(doc.size / 1024).toFixed(1)} KB
                              </Typography>
                              {doc.mimeType?.startsWith('image/') ? (
                                <Box component="img"
                                  src={doc.filePath?.startsWith('http') ? doc.filePath : `/uploads/${doc.fileName}`}
                                  alt={doc.originalName}
                                  sx={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 1, border: '1px solid #eef2ff', mb: 1 }}
                                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                />
                              ) : (
                                doc.mimeType === 'application/pdf' ? (
                                  <Box sx={{ height: 180, borderRadius: 1, border: '1px solid #eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                                    <PictureAsPdf fontSize="large" color="error" />
                                    <Typography variant="body2" sx={{ ml: 1 }}>Aperçu PDF</Typography>
                                  </Box>
                                ) : null
                              )}
                              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                <IconButton onClick={() => handleDownloadDocument(doc._id, doc.originalName)} color="primary">
                                  <Download />
                                </IconButton>
                              </Box>
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  ) : (
                    <Alert severity="info">Aucun document uploadé par ce client</Alert>
                  )}
                </Box>
              )}

              {/* Onglet Réservations supprimé */}
            </DialogContent>

            <DialogActions>
              <Button onClick={handleCloseDialog}>
                Fermer
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </AdminPageShell>
  );
};

export default ClientsPage; 