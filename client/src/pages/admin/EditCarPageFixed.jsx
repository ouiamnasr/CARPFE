import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  IconButton
} from '@mui/material';
import { PhotoCamera as PhotoCameraIcon, Delete as DeleteIcon } from '@mui/icons-material';
import carService from '../../services/carService';
import { getImageUrl } from '../../utils/imageUtils';

const EditCarPageFixed = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: '',
    color: '',
    mileage: '',
    price: '',
    pricePerDay: '',
    transmission: '',
    power: '',
    fuelType: '',
    category: '',
    licensePlate: '',
    description: '',
    location: '',
    status: 'disponible',
    images: []
  });

  const transmissionOptions = [
    { value: 'manuelle', label: 'Manuelle' },
    { value: 'automatique', label: 'Automatique' },
    { value: 'cvt', label: 'CVT' }
  ];

  const carburantOptions = [
    { value: 'essence', label: 'Essence' },
    { value: 'diesel', label: 'Diesel' },
    { value: 'electrique', label: 'Électrique' },
    { value: 'hybride', label: 'Hybride' }
  ];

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
      
      console.log('🔍 [FIXED] Récupération des détails de la voiture ID:', id);
      const response = await carService.getCarById(id);
      
      console.log('📋 [FIXED] Réponse complète du service:', response);
      
      if (!response.success || !response.data) {
        throw new Error('Impossible de récupérer les données de la voiture');
      }
      
      const car = response.data;
      console.log('🚗 [FIXED] Données voiture reçues:', car);
      
      // Mapping des données API (français) vers les champs formulaire (anglais)
      const mappedData = {
        brand: car.marque || '',
        model: car.modele || '',
        year: car.annee || new Date().getFullYear(),
        color: car.couleur || '',
        mileage: car.kilometrage || 0,
        price: car.prix || 0,
        pricePerDay: car.prixParJour || 0,
        transmission: car.transmission || '',
        power: car.puissance || 0,
        fuelType: car.carburant || '',
        category: car.categorieId || '',
        licensePlate: car.immatriculation || '',
        description: car.description || '',
        location: car.localisation || '',
        status: car.statut || 'disponible',
        images: car.images || []
      };
      
      console.log('🗂️ [FIXED] Données mappées:', mappedData);
      setFormData(mappedData);
      console.log('✅ [FIXED] Formulaire rempli avec succès');
      
    } catch (error) {
      console.error('❌ [FIXED] Erreur lors du chargement:', error);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Mapper les données du formulaire (anglais) vers l'API (français)
    const apiData = {
      marque: formData.brand,
      modele: formData.model,
      annee: formData.year,
      couleur: formData.color,
      kilometrage: formData.mileage,
      prix: formData.price,
      prixParJour: formData.pricePerDay,
      transmission: formData.transmission,
      puissance: formData.power,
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
      console.log('📤 [FIXED] Données envoyées à l\'API:', filteredData);
      const response = await carService.updateCar(id, filteredData);
      if (response.success) {
        setSuccess('Voiture mise à jour avec succès');
        setTimeout(() => navigate('/admin/dashboard'), 1500);
      } else {
        setError('Erreur lors de la mise à jour de la voiture');
      }
    } catch (error) {
      console.error('❌ [FIXED] Erreur lors de la mise à jour:', error);
      setError('Erreur lors de la mise à jour de la voiture');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Chargement des données...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Modifier une voiture (Version corrigée)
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

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Marque"
              name="brand"
              value={formData.brand || ''}
              onChange={handleInputChange}
              required
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Modèle"
              name="model"
              value={formData.model || ''}
              onChange={handleInputChange}
              required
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
              required
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Couleur"
              name="color"
              value={formData.color || ''}
              onChange={handleInputChange}
              required
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Immatriculation"
              name="licensePlate"
              value={formData.licensePlate || ''}
              onChange={handleInputChange}
              required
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
              required
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Prix"
              name="price"
              type="number"
              value={formData.price || ''}
              onChange={handleInputChange}
              required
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
              required
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Puissance (ch)"
              name="power"
              type="number"
              value={formData.power || ''}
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

          {/* Images */}
          {formData.images && formData.images.length > 0 && (
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Images actuelles</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {formData.images.map((image, index) => (
                  <Avatar
                    key={index}
                    src={getImageUrl(image?.url || image)}
                    variant="rounded"
                    sx={{ width: 100, height: 100 }}
                  />
                ))}
              </Box>
            </Grid>
          )}

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/admin/dashboard')}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
              >
                Mettre à jour
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default EditCarPageFixed; 