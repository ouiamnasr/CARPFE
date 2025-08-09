import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import carService from '../../services/carService';
import { getImageUrl } from '../../utils/imageUtils';
import { getStatusColor } from '../../utils/statusUtils';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  IconButton,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import { 
  PhotoCamera as PhotoCameraIcon, 
  Delete as DeleteIcon,
  CalendarToday as CalendarIcon,
  Build as MaintenanceIcon,
  Block as BlockIcon,
  CheckCircle as AvailableIcon
} from '@mui/icons-material';
import CarImageCarousel from '../../components/cars/CarImageCarousel';

const transmissionOptions = [
  { value: 'automatique', label: 'Automatique' },
  { value: 'manuelle', label: 'Manuelle' },
  { value: 'hybride', label: 'Hybride' }
];

const carburantOptions = [
  { value: 'essence', label: 'Essence' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'électrique', label: 'Électrique' },
  { value: 'hybride', label: 'Hybride' }
];

const EditCarPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categories, setCategories] = useState([]);
  const [carData, setCarData] = useState(null); // Stocker les données complètes de la voiture
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: '',
    color: '',
    mileage: '',
    pricePerDay: '',
    transmission: '',
    fuelType: '',
    category: '',
    licensePlate: '',
    description: '',
    location: '',
    status: 'disponible',
    images: []
  });

  // États pour la gestion des statuts avec dates
  const [statusDateDebut, setStatusDateDebut] = useState(null);
  const [statusDateFin, setStatusDateFin] = useState(null);
  const [statusRaison, setStatusRaison] = useState('');

  useEffect(() => {
    fetchCarDetails();
    fetchCategories();
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.data || []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    }
  };

  const fetchCarDetails = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('🔍 Récupération des détails de la voiture ID:', id);
      const response = await carService.getCarById(id);
      
      if (!response.success || !response.data) {
        throw new Error('Impossible de récupérer les données de la voiture');
      }
      
      const car = response.data;
      setCarData(car); // Stocker les données complètes
      console.log('🚗 Données voiture reçues:', car);
      
      // Mapping des données API (français) vers les champs formulaire (anglais)
      setFormData({
        brand: car.marque || '',
        model: car.modele || '',
        year: car.annee || new Date().getFullYear(),
        color: car.couleur || '',
        mileage: car.kilometrage || 0,
        pricePerDay: car.prixParJour || 0,
        transmission: car.transmission || '',
        fuelType: car.carburant || '',
        category: car.categorieId || '',
        licensePlate: car.immatriculation || '',
        description: car.description || '',
        location: car.localisation || '',
        status: car.statut || 'disponible',
        images: car.images || []
      });
      
      console.log('✅ Formulaire rempli avec succès');
      
    } catch (error) {
      console.error('❌ Erreur lors du chargement:', error);
      setError(`Erreur lors du chargement: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Fonction pour obtenir l'icône du statut
  const getStatusIcon = (status) => {
    switch (status) {
      case 'disponible':
        return <AvailableIcon sx={{ color: getStatusColor('disponible') }} />;
      case 'maintenance':
        return <MaintenanceIcon sx={{ color: getStatusColor('maintenance') }} />;
      case 'indisponible':
        return <BlockIcon sx={{ color: getStatusColor('indisponible') }} />;
      default:
        return <CalendarIcon />;
    }
  };

  // Fonction pour formater les dates
  const formatDate = (date) => {
    if (!date) return 'Non définie';
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Générer la liste des périodes de restriction
  const getStatusPeriods = () => {
    if (!carData) return [];
    
    const periods = [];
    
    // Statut actuel
    const currentStatus = carData.statut || 'disponible';
    periods.push({
      statut: currentStatus,
      type: 'actuel',
      dateDebut: null,
      dateFin: null,
      raison: `Statut actuel de la voiture`
    });

    // Maintenance
    if (carData.maintenanceInfo && (carData.maintenanceInfo.dateDebut || carData.maintenanceInfo.dateFin)) {
      periods.push({
        statut: 'maintenance',
        type: 'programmé',
        dateDebut: carData.maintenanceInfo.dateDebut,
        dateFin: carData.maintenanceInfo.dateFin,
        raison: carData.maintenanceInfo.raison || 'Maintenance programmée'
      });
    }

    // Indisponibilité
    if (carData.indisponibiliteInfo && (carData.indisponibiliteInfo.dateDebut || carData.indisponibiliteInfo.dateFin)) {
      periods.push({
        statut: 'indisponible',
        type: 'programmé',
        dateDebut: carData.indisponibiliteInfo.dateDebut,
        dateFin: carData.indisponibiliteInfo.dateFin,
        raison: carData.indisponibiliteInfo.raison || 'Période d\'indisponibilité'
      });
    }

    return periods;
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    try {
      const response = await carService.updateCar(id, { images: files });
      if (response.success) {
        // Recharger les détails de la voiture pour obtenir les nouvelles images
        await fetchCarDetails();
        setSuccess('Images mises à jour avec succès');
      } else {
        setError('Erreur lors de la mise à jour des images');
      }
    } catch (error) {
      console.error('Erreur lors de l\'upload des images:', error);
      setError('Erreur lors de l\'upload des images');
    }
  };

  const handleImageDelete = async (imageId) => {
    try {
      const updatedImages = formData.images.filter(img => img._id !== imageId);
      
      // Mettre à jour avec le tableau d'images modifié
      const updateData = {
        images: updatedImages
      };
      
      const response = await carService.updateCar(id, updateData);
      
      if (response.success) {
        // Recharger les détails de la voiture pour obtenir les nouvelles données
        await fetchCarDetails();
        setSuccess('Image supprimée avec succès');
      } else {
        setError('Erreur lors de la suppression de l\'image');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'image:', error);
      setError('Erreur lors de la suppression de l\'image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation des dates si statut nécessite des dates
    if ((formData.status === 'maintenance' || formData.status === 'indisponible') && 
        (!statusDateDebut || !statusDateFin)) {
      setError('Les dates de début et fin sont requises pour ce statut');
      return;
    }

    if (statusDateDebut && statusDateFin && statusDateDebut >= statusDateFin) {
      setError('La date de fin doit être après la date de début');
      return;
    }

    // Mapper les données du formulaire (anglais) vers l'API (français)
    const apiData = {
      marque: formData.brand,
      modele: formData.model,
      annee: formData.year,
      couleur: formData.color,
      kilometrage: formData.mileage,
      prixParJour: formData.pricePerDay,
      transmission: formData.transmission,
      carburant: formData.fuelType,
      categorieId: formData.category,
      immatriculation: formData.licensePlate,
      description: formData.description,
      localisation: formData.location,
      statut: formData.status || 'disponible'
    };

    // Filtrer les champs vides
    const filteredData = Object.fromEntries(
      Object.entries(apiData).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
    );

    try {
      console.log('Données envoyées à l\'API:', filteredData);
      const response = await carService.updateCar(id, filteredData);
      
      if (response.success) {
        // Si le statut nécessite des dates, mettre à jour le statut avec les dates
        if ((formData.status === 'maintenance' || formData.status === 'indisponible') && 
            statusDateDebut && statusDateFin) {
          
          const statusData = {
            statut: formData.status,
            dateDebut: statusDateDebut.toISOString(),
            dateFin: statusDateFin.toISOString(),
            raison: statusRaison || `${formData.status === 'maintenance' ? 'Maintenance' : 'Indisponibilité'} programmée`
          };

          console.log('Mise à jour du statut avec dates:', statusData);
          
          try {
            await carService.updateCarStatus(id, statusData);
            console.log('Statut mis à jour avec succès');
          } catch (statusError) {
            console.error('Erreur lors de la mise à jour du statut:', statusError);
            setError('Voiture mise à jour mais erreur lors de la sauvegarde des dates du statut');
            return;
          }
        }
        
        setSuccess('Voiture et statut mis à jour avec succès');
        setTimeout(() => navigate('/admin/cars'), 1500);
      } else {
        setError('Erreur lors de la mise à jour de la voiture');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      setError('Erreur lors de la mise à jour de la voiture');
    }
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
        Modifier la voiture
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Marque"
            name="brand"
            value={formData.brand || ''}
            onChange={handleInputChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Modèle"
            name="model"
            value={formData.model || ''}
            onChange={handleInputChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Année"
            name="year"
            type="number"
            value={formData.year || ''}
            onChange={handleInputChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Couleur"
            name="color"
            value={formData.color || ''}
            onChange={handleInputChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Immatriculation"
            name="licensePlate"
            value={formData.licensePlate || ''}
            onChange={handleInputChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Localisation"
            name="location"
            value={formData.location || ''}
            onChange={handleInputChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Kilométrage"
            name="mileage"
            type="number"
            value={formData.mileage || ''}
            onChange={handleInputChange}
          />
        </Grid>



        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Prix par jour (€)"
            name="pricePerDay"
            type="number"
            value={formData.pricePerDay || ''}
            onChange={handleInputChange}
          />
        </Grid>



        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Transmission</InputLabel>
            <Select
              name="transmission"
              value={formData.transmission || ''}
              onChange={handleInputChange}
              label="Transmission"
            >
              {transmissionOptions.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Carburant</InputLabel>
            <Select
              name="fuelType"
              value={formData.fuelType || ''}
              onChange={handleInputChange}
              label="Carburant"
            >
              {carburantOptions.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Catégorie</InputLabel>
            <Select
              name="category"
              value={formData.category || ''}
              onChange={handleInputChange}
              label="Catégorie"
            >
              {categories.map(option => (
                <MenuItem key={option._id} value={option._id}>
                  {option.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Description"
            name="description"
            value={formData.description || ''}
            onChange={handleInputChange}
          />
        </Grid>

        {/* Section de gestion des statuts avec photos et dates */}
        <Grid item xs={12}>
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                🔧 Gestion du statut et disponibilité
                <Chip 
                  label={formData.status || 'N/A'} 
                  sx={{ 
                    backgroundColor: getStatusColor(formData.status),
                    color: 'white',
                    fontWeight: 'bold'
                  }}
                />
              </Typography>
              
              <Grid container spacing={3}>
                {/* Section gauche - Photos et historique */}
                <Grid item xs={12} md={6}>
                  {/* Photos de la voiture */}
                  <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        📸 Photos de la voiture
                      </Typography>
                      {formData.images && formData.images.length > 0 ? (
                        <CarImageCarousel
                          images={formData.images}
                          variant="medium"
                          carName={`${formData.brand} ${formData.model}`}
                        />
                      ) : (
                        <Alert severity="info">
                          Aucune photo disponible. Ajoutez des images ci-dessous.
                        </Alert>
                      )}
                    </CardContent>
                  </Card>

                  {/* Historique des statuts et périodes */}
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        📅 Historique et périodes de restriction
                      </Typography>
                      <List dense>
                        {getStatusPeriods().map((period, index) => (
                          <ListItem key={index} sx={{ px: 0 }}>
                            <ListItemIcon>
                              {getStatusIcon(period.statut)}
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Typography variant="subtitle2" sx={{ textTransform: 'capitalize' }}>
                                    {period.statut}
                                  </Typography>
                                  <Chip 
                                    label={period.type} 
                                    size="small" 
                                    variant="outlined"
                                    color={period.type === 'actuel' ? 'primary' : 'default'}
                                  />
                                </Box>
                              }
                              secondary={
                                <Box>
                                  {period.dateDebut && period.dateFin ? (
                                    <>
                                      <Typography variant="body2">
                                        📅 <strong>Du :</strong> {formatDate(period.dateDebut)}
                                      </Typography>
                                      <Typography variant="body2">
                                        📅 <strong>Au :</strong> {formatDate(period.dateFin)}
                                      </Typography>
                                    </>
                                  ) : (
                                    <Typography variant="body2" color="text.secondary">
                                      Pas de dates spécifiques
                                    </Typography>
                                  )}
                                  <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                                    {period.raison}
                                  </Typography>
                                </Box>
                              }
                            />
                          </ListItem>
                        ))}
                      </List>
                      
                      {getStatusPeriods().some(p => p.dateDebut && p.dateFin) && (
                        <Alert severity="warning" sx={{ mt: 2 }}>
                          ⚠️ <strong>Important :</strong> Les clients ne pourront pas réserver cette voiture pendant les périodes marquées ci-dessus.
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Section droite - Modification du statut */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        🔧 Modifier le statut
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <FormControl fullWidth>
                          <InputLabel>Statut</InputLabel>
                          <Select
                            name="status"
                            value={formData.status || ''}
                            onChange={handleInputChange}
                            label="Statut"
                          >
                            <MenuItem value="disponible">
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AvailableIcon sx={{ color: getStatusColor('disponible') }} />
                                Disponible
                              </Box>
                            </MenuItem>
                            <MenuItem value="maintenance">
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <MaintenanceIcon sx={{ color: getStatusColor('maintenance') }} />
                                En maintenance
                              </Box>
                            </MenuItem>
                            <MenuItem value="indisponible">
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <BlockIcon sx={{ color: getStatusColor('indisponible') }} />
                                Indisponible
                              </Box>
                            </MenuItem>
                          </Select>
                        </FormControl>

                        {(formData.status === 'maintenance' || formData.status === 'indisponible') && (
                          <>
                            <Divider />
                            
                            <Alert severity="info" icon={<CalendarIcon />}>
                              <Typography variant="subtitle2" gutterBottom>
                                📅 Période de {formData.status === 'maintenance' ? 'maintenance' : 'indisponibilité'}
                              </Typography>
                              <Typography variant="body2">
                                Définissez les dates pour bloquer les réservations pendant cette période.
                              </Typography>
                            </Alert>

                            <Box sx={{ display: 'flex', gap: 2 }}>
                              <TextField
                                fullWidth
                                type="date"
                                label="Date de début"
                                value={statusDateDebut ? statusDateDebut.toISOString().split('T')[0] : ''}
                                onChange={(e) => setStatusDateDebut(e.target.value ? new Date(e.target.value) : null)}
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ min: new Date().toISOString().split('T')[0] }}
                                helperText="À partir de cette date"
                              />
                              <TextField
                                fullWidth
                                type="date"
                                label="Date de fin"
                                value={statusDateFin ? statusDateFin.toISOString().split('T')[0] : ''}
                                onChange={(e) => setStatusDateFin(e.target.value ? new Date(e.target.value) : null)}
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ min: statusDateDebut ? statusDateDebut.toISOString().split('T')[0] : new Date().toISOString().split('T')[0] }}
                                helperText="Jusqu'à cette date"
                              />
                            </Box>

                            <TextField
                              fullWidth
                              multiline
                              rows={3}
                              label={`Raison de ${formData.status === 'maintenance' ? 'la maintenance' : 'l\'indisponibilité'}`}
                              value={statusRaison}
                              onChange={(e) => setStatusRaison(e.target.value)}
                              placeholder={`Décrivez la raison ${formData.status === 'maintenance' ? 'de la maintenance (ex: révision, réparation...)' : 'de l\'indisponibilité (ex: accident, contrôle technique...)'}`}
                              helperText="Cette information sera visible dans l'historique"
                            />
                          </>
                        )}

                        {formData.status === 'disponible' && (
                          <Alert severity="success" icon={<AvailableIcon />}>
                            <Typography variant="subtitle2" gutterBottom>
                              ✅ Voiture disponible
                            </Typography>
                            <Typography variant="body2">
                              Cette voiture est disponible pour les réservations. 
                              Les clients peuvent la réserver aux dates souhaitées.
                            </Typography>
                          </Alert>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <input
            accept="image/*"
            style={{ display: 'none' }}
            id="images-upload"
            multiple
            type="file"
            onChange={handleImageUpload}
          />
          <label htmlFor="images-upload">
            <Button
              variant="outlined"
              component="span"
              startIcon={<PhotoCameraIcon />}
            >
              Ajouter des images
            </Button>
          </label>
          {formData.images && formData.images.length > 0 && (
            <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {formData.images.map((image, index) => (
                <Box key={index} sx={{ position: 'relative' }}>
                  <Avatar
                    src={getImageUrl(image?.url || image)}
                    variant="rounded"
                    sx={{ width: 100, height: 100 }}
                    onError={(e) => {
                      console.error('❌ [ADMIN EDIT] Avatar image error for image:', image);
                      console.error('❌ [ADMIN EDIT] Failed URL:', e.target.src);
                      e.target.src = '/placeholder-car.svg';
                    }}
                  />
                  <IconButton
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: -8,
                      right: -8,
                      backgroundColor: 'error.main',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: 'error.dark',
                      }
                    }}
                    onClick={() => handleImageDelete(image._id || index)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSubmit}
            >
              Enregistrer les modifications
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/admin/cars')}
            >
              Annuler
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EditCarPage; 