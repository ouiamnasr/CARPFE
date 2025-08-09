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
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { carService } from '../../services/api.service';
import { getStatusColor } from '../../utils/statusUtils';
import CarStatusModal from '../../components/cars/CarStatusModal';
import CarImageCarousel from '../../components/cars/CarImageCarousel';

const CarDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusModalOpen, setStatusModalOpen] = useState(false);

  useEffect(() => {
    fetchCarDetails();
  }, [id]);

  const fetchCarDetails = async () => {
    try {
      setLoading(true);
      console.log('🔍 [CAR-DETAILS] Récupération détails voiture ID:', id);
      const response = await carService.getCarById(id);
      console.log('📥 [CAR-DETAILS] Réponse:', response);
      
      // 🔧 CORRECTION: carService depuis api.service.js retourne response.data qui contient { success, data }
      if (response.data?.success) {
        console.log('✅ [CAR-DETAILS] Détails récupérés');
        setCar(response.data.data);
      } else {
        console.log('❌ [CAR-DETAILS] Échec:', response.data?.message);
        setError(response.data?.message || 'Erreur lors du chargement des détails de la voiture');
      }
    } catch (error) {
      console.error('❌ [CAR-DETAILS] Erreur:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors du chargement des détails de la voiture');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (carId, statusData) => {
    try {
      console.log('🔧 [CAR-DETAILS-STATUS] Mise à jour statut:', { carId, statusData });
      const response = await carService.updateCarStatus(carId, statusData);
      console.log('📥 [CAR-DETAILS-STATUS] Réponse:', response);
      
      // 🔧 CORRECTION: carService depuis api.service.js retourne response.data qui contient { success, data }
      if (response.data?.success) {
        console.log('✅ [CAR-DETAILS-STATUS] Statut mis à jour avec succès');
        // Refresh car details
        await fetchCarDetails();
      } else {
        console.log('❌ [CAR-DETAILS-STATUS] Échec:', response.data?.message);
        throw new Error(response.data?.message || 'Erreur lors de la mise à jour du statut');
      }
    } catch (error) {
      console.error('❌ [CAR-DETAILS-STATUS] Erreur:', error);
      throw error;
    }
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
          onClick={() => navigate('/admin/cars')}
        >
          Retour à la liste
        </Button>
      </Box>
    );
  }

  if (!car) {
    return (
      <Box sx={{ py: 4, px: { xs: 2, sm: 4 } }}>
        <Alert severity="info" sx={{ mb: 3 }}>
          Voiture non trouvée
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/admin/cars')}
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
            onClick={() => navigate('/admin/cars')}
          >
            Retour
          </Button>
          <Typography variant="h4" component="h1">
            {car.brand || car.marque} {car.model || car.modele} ({car.year || car.annee})
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<SettingsIcon />}
            onClick={() => setStatusModalOpen(true)}
          >
            Changer le statut
          </Button>
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/admin/cars/${car._id}/edit`)}
          >
            Modifier
          </Button>
        </Box>
      </Box>

      <Grid container spacing={4}>
        {/* Images Section */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Images ({car.images?.length || 0})
              </Typography>
              
              <Box sx={{ height: 300, position: 'relative' }}>
                <CarImageCarousel 
                  images={car.images || []}
                  variant="large"
                  carName={`${car.brand || car.marque} ${car.model || car.modele}`}
                  autoPlay={true}
                  autoPlayDelay={5000}
                  sx={{ height: '100%', pb: 0 }}
                />
              </Box>
              
              {car.images && car.images.length > 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                  {car.images.length} image{car.images.length > 1 ? 's' : ''} disponible{car.images.length > 1 ? 's' : ''}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Details Section */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Informations générales
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Chip 
                  label={car.status || car.statut} 
                  size="medium"
                  sx={{ 
                    mr: 1, 
                    mb: 1,
                    backgroundColor: getStatusColor(car.status || car.statut),
                    color: 'white',
                    fontWeight: 'bold'
                  }}
                />
                <Chip 
                  label={car.transmission} 
                  color="secondary" 
                  size="medium"
                  sx={{ mr: 1, mb: 1 }}
                />
                <Chip 
                  label={car.fuelType || car.carburant} 
                  color="info" 
                  size="medium"
                  sx={{ mr: 1, mb: 1 }}
                />
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Immatriculation
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {car.licensePlate || car.immatriculation}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Couleur
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {car.color || car.couleur}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Kilométrage
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {(car.mileage || car.kilometrage)?.toLocaleString()} km
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Catégorie
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {car.category?.name || car.categorieId}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Localisation
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {car.location || car.localisation}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" gutterBottom>
                Tarification
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Prix par jour
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {(car.pricePerDay || car.prixParJour)?.toLocaleString()} € / jour
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" gutterBottom>
                Description
              </Typography>
              <Typography variant="body1">
                {car.description}
              </Typography>

              {/* Status Info */}
              {((car.status || car.statut) === 'maintenance' && car.maintenanceInfo) && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Typography variant="h6" gutterBottom color="warning.main">
                    Informations de maintenance
                  </Typography>
                  <Typography variant="body2">
                    <strong>Du:</strong> {new Date(car.maintenanceInfo.dateDebut).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Au:</strong> {new Date(car.maintenanceInfo.dateFin).toLocaleDateString()}
                  </Typography>
                  {car.maintenanceInfo.raison && (
                    <Typography variant="body2">
                      <strong>Raison:</strong> {car.maintenanceInfo.raison}
                    </Typography>
                  )}
                </>
              )}

              {((car.status || car.statut) === 'indisponible' && car.indisponibiliteInfo) && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Typography variant="h6" gutterBottom color="error.main">
                    Informations d'indisponibilité
                  </Typography>
                  <Typography variant="body2">
                    <strong>Du:</strong> {new Date(car.indisponibiliteInfo.dateDebut).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Au:</strong> {new Date(car.indisponibiliteInfo.dateFin).toLocaleDateString()}
                  </Typography>
                  {car.indisponibiliteInfo.raison && (
                    <Typography variant="body2">
                      <strong>Raison:</strong> {car.indisponibiliteInfo.raison}
                    </Typography>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <CarStatusModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        car={car}
        onStatusUpdate={handleStatusUpdate}
      />
    </Box>
  );
};

export default CarDetailsPage; 