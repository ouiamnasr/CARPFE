import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Alert,
  MenuItem,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  IconButton,
} from '@mui/material';
import { PhotoCamera as PhotoCameraIcon } from '@mui/icons-material';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import carService from '../../services/carService';
import { categoryService } from '../../services/api.service';

// 🔧 FONCTION HELPER POUR CORRIGER LE PROBLÈME DE CATÉGORIE
const getCategoryId = (category) => {
  console.log('🏷️ [HELPER] Analyse de la catégorie:', category);
  
  // Si c'est déjà un string (ID), on le retourne
  if (typeof category === 'string') {
    console.log('✅ [HELPER] Catégorie est déjà un string ID:', category);
    return category;
  }
  
  // Si c'est un objet avec _id
  if (category && typeof category === 'object' && category._id) {
    console.log('✅ [HELPER] Extraction de l\'ID de l\'objet:', category._id);
    return category._id;
  }
  
  // Si c'est un objet avec id
  if (category && typeof category === 'object' && category.id) {
    console.log('✅ [HELPER] Extraction de l\'id de l\'objet:', category.id);
    return category.id;
  }
  
  console.warn('⚠️ [HELPER] Format de catégorie non reconnu, retour chaîne vide');
  return '';
};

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

const statusOptions = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'réservé', label: 'Réservé' },
  { value: 'maintenance', label: 'En maintenance' },
  { value: 'indisponible', label: 'Indisponible' }
];

const getValidationSchema = (categories) => Yup.object({
  brand: Yup.string()
    .required('La marque est requise')
    .min(2, 'La marque doit contenir au moins 2 caractères')
    .max(50, 'La marque ne peut pas dépasser 50 caractères'),
  model: Yup.string()
    .required('Le modèle est requis')
    .min(2, 'Le modèle doit contenir au moins 2 caractères')
    .max(50, 'Le modèle ne peut pas dépasser 50 caractères'),
  year: Yup.number()
    .required('L\'année est requise')
    .min(1900, 'L\'année doit être supérieure à 1900')
    .max(new Date().getFullYear(), 'L\'année ne peut pas être dans le futur'),
  pricePerDay: Yup.number()
    .required('Le prix par jour est requis')
    .min(1, 'Le prix par jour doit être supérieur à 0')
    .max(1000000, 'Le prix par jour ne peut pas dépasser 1,000,000'),
  price: Yup.number()
    .required('Le prix est requis')
    .min(1, 'Le prix doit être supérieur à 0')
    .max(10000000, 'Le prix ne peut pas dépasser 10,000,000'),
  mileage: Yup.number()
    .required('Le kilométrage est requis')
    .min(0, 'Le kilométrage doit être positif')
    .max(1000000, 'Le kilométrage ne peut pas dépasser 1,000,000'),
  transmission: Yup.string()
    .required('La transmission est requise')
    .oneOf(['automatique', 'manuelle', 'hybride'], 'Type de transmission invalide'),
  fuelType: Yup.string()
    .required('Le type de carburant est requis')
    .oneOf(['essence', 'diesel', 'électrique', 'hybride'], 'Type de carburant invalide'),
  category: Yup.string()
    .required('La catégorie est requise')
    .oneOf(categories.map(cat => cat._id), 'Catégorie invalide'),
  description: Yup.string()
    .required('La description est requise')
    .min(10, 'La description doit contenir au moins 10 caractères')
    .max(1000, 'La description ne peut pas dépasser 1000 caractères'),
  color: Yup.string()
    .required('La couleur est requise')
    .min(2, 'La couleur doit contenir au moins 2 caractères')
    .max(30, 'La couleur ne peut pas dépasser 30 caractères'),
  licensePlate: Yup.string()
    .required('L\'immatriculation est requise')
    .min(2, 'L\'immatriculation doit contenir au moins 2 caractères')
    .max(20, 'L\'immatriculation ne peut pas dépasser 20 caractères')
    .matches(/^[A-Za-z0-9-]*$/, 'L\'immatriculation ne peut contenir que des lettres, chiffres et tirets'),
  power: Yup.number()
    .required('La puissance est requise')
    .min(1, 'La puissance doit être supérieure à 0')
    .max(2000, 'La puissance ne peut pas dépasser 2000'),
  location: Yup.string()
    .required('La localisation est requise')
    .min(2, 'La localisation doit contenir au moins 2 caractères')
    .max(100, 'La localisation ne peut pas dépasser 100 caractères'),
  status: Yup.string()
    .required('Le statut est requis')
    .oneOf(['disponible', 'réservé', 'maintenance', 'indisponible'], 'Statut invalide'),
  images: Yup.array()
    .min(1, 'Au moins une image est requise')
});

const initialValues = {
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  pricePerDay: '',
  price: '',
  mileage: '',
  transmission: '',
  fuelType: '',
  category: '',
  description: '',
  color: '',
  licensePlate: '',
  power: '',
  location: '',
  status: 'disponible',
  images: [],
};

const CarFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const isEditMode = Boolean(id);

  useEffect(() => {
    fetchCategories();
    if (isEditMode) {
      fetchCar();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      console.log('🔍 [CAR-FORM] Récupération des catégories...');
      
      const response = await categoryService.getAllCategories();
      console.log('📋 [CAR-FORM] Réponse des catégories:', response);
      
      // Gérer différentes structures de réponse possibles
      let categoriesData = [];
      
      if (response.data?.success) {
        categoriesData = response.data.data || [];
        console.log('✅ [CAR-FORM] Structure: response.data.data');
      } else if (response.data?.data) {
        categoriesData = response.data.data;
        console.log('✅ [CAR-FORM] Structure: response.data.data (pas de success)');
      } else if (response.success && response.data) {
        categoriesData = response.data;
        console.log('✅ [CAR-FORM] Structure: response.data');
      } else if (Array.isArray(response.data)) {
        categoriesData = response.data;
        console.log('✅ [CAR-FORM] Structure: response.data (array direct)');
      } else if (Array.isArray(response)) {
        categoriesData = response;
        console.log('✅ [CAR-FORM] Structure: response (array direct)');
      }
      
      console.log('🗂️ [CAR-FORM] Catégories trouvées:', categoriesData);
      setCategories(categoriesData);
      console.log(`✅ [CAR-FORM] ${categoriesData.length} catégories chargées`);
      
    } catch (error) {
      console.error('❌ [CAR-FORM] Erreur lors du chargement des catégories:', error);
      setError('Impossible de charger les catégories');
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchCar = async () => {
    try {
      setLoading(true);
      console.log('🔍 [CAR-FORM] Récupération des données pour la voiture ID:', id);
      
      const response = await carService.getCarById(id);
      console.log('📋 [CAR-FORM] Réponse du service:', response);
      
      // Correction: carService retourne déjà une structure avec success et data
      if (response.success && response.data) {
        const carData = response.data;
        console.log('🚗 [CAR-FORM] Données voiture reçues:', carData);
        
        // 🔧 CORRECTION PRINCIPALE: Utiliser la fonction helper pour la catégorie
        const categoryId = getCategoryId(carData.categorieId || carData.category);
        console.log('🏷️ [CAR-FORM] ID catégorie extrait:', categoryId);
        
        // Transformer les données du serveur vers le format du formulaire
        const transformedCar = {
          brand: carData.marque || '',
          model: carData.modele || '',
          year: carData.annee || new Date().getFullYear(),
          color: carData.couleur || '',
          mileage: carData.kilometrage || 0,
          price: carData.prix || 0,
          pricePerDay: carData.prixParJour || 0,
          transmission: carData.transmission || '',
          power: carData.puissance || 0,
          fuelType: carData.carburant || '',
          // 🔧 IMPORTANT: Utiliser l'ID string, pas l'objet
          category: categoryId,
          licensePlate: carData.immatriculation || '',
          description: carData.description || '',
          location: carData.localisation || '',
          status: carData.statut || 'disponible',
          images: carData.images || [],
        };
        
        console.log('🗂️ [CAR-FORM] Données transformées:', transformedCar);
        setCar(transformedCar);
        setSelectedImages(carData.images || []);
        console.log('✅ [CAR-FORM] Formulaire rempli avec succès');
      } else {
        console.error('❌ [CAR-FORM] Structure de réponse invalide:', response);
        setError('Structure de données invalide reçue du serveur');
      }
    } catch (error) {
      console.error('❌ [CAR-FORM] Erreur fetchCar:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors du chargement de la voiture');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (event, setFieldValue) => {
    const files = Array.from(event.target.files);
    setSelectedImages(prevImages => [...prevImages, ...files]);
    setFieldValue('images', files);
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setError('');
      console.log('📤 [CAR-FORM] Valeurs du formulaire:', values);
      
      // Créer les données à envoyer (format attendu par le serveur)
      const carData = {
        // Utiliser les noms français pour le serveur
        marque: values.brand || '',
        modele: values.model || '',
        annee: values.year || new Date().getFullYear(),
        couleur: values.color || '',
        kilometrage: values.mileage || 0,
        prix: values.price || 0,
        prixParJour: values.pricePerDay || 0,
        transmission: values.transmission || '',
        puissance: values.power || 0,
        carburant: values.fuelType || '',
        // Important: envoyer l'ObjectId de la catégorie
        categorieId: values.category || '',
        immatriculation: values.licensePlate || '',
        description: values.description || '',
        localisation: values.location || '',
        statut: values.status || 'disponible',
        images: selectedImages
      };

      console.log('📤 [CAR-FORM] Données à envoyer:', carData);

      const response = isEditMode
        ? await carService.updateCar(id, carData)
        : await carService.createCar(carData);

      console.log('📥 [CAR-FORM] Réponse du serveur:', response);

      // Correction: carService retourne { success: true, data: ... }, pas { data: { success: true } }
      if (response.success) {
        console.log('✅ [CAR-FORM] Sauvegarde réussie !');
        navigate('/admin/cars');
      } else {
        console.error('❌ [CAR-FORM] Échec de la sauvegarde:', response.error);
        setError(response.error || 'Erreur lors de l\'enregistrement de la voiture');
      }
    } catch (error) {
      console.error('❌ [CAR-FORM] Erreur dans handleSubmit:', error);
      console.error('❌ [CAR-FORM] Error response:', error.response);
      setError(error.response?.data?.message || error.message || 'Erreur lors de l\'enregistrement de la voiture');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCategories || loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        {isEditMode ? 'Modifier une voiture' : 'Ajouter une voiture'}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <Formik
          initialValues={car || initialValues}
          validationSchema={getValidationSchema(categories)}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            isSubmitting,
            setFieldValue,
          }) => (
            <Form>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="brand"
                    label="Marque"
                    value={values.brand}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.brand && Boolean(errors.brand)}
                    helperText={touched.brand && errors.brand}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="model"
                    label="Modèle"
                    value={values.model}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.model && Boolean(errors.model)}
                    helperText={touched.model && errors.model}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="year"
                    label="Année"
                    type="number"
                    value={values.year}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.year && Boolean(errors.year)}
                    helperText={touched.year && errors.year}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="color"
                    label="Couleur"
                    value={values.color}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.color && Boolean(errors.color)}
                    helperText={touched.color && errors.color}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="licensePlate"
                    label="Immatriculation"
                    value={values.licensePlate}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.licensePlate && Boolean(errors.licensePlate)}
                    helperText={touched.licensePlate && errors.licensePlate}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="power"
                    label="Puissance (CV)"
                    type="number"
                    value={values.power}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.power && Boolean(errors.power)}
                    helperText={touched.power && errors.power}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="mileage"
                    label="Kilométrage"
                    type="number"
                    value={values.mileage}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.mileage && Boolean(errors.mileage)}
                    helperText={touched.mileage && errors.mileage}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="price"
                    label="Prix"
                    type="number"
                    value={values.price}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.price && Boolean(errors.price)}
                    helperText={touched.price && errors.price}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="pricePerDay"
                    label="Prix par jour"
                    type="number"
                    value={values.pricePerDay}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.pricePerDay && Boolean(errors.pricePerDay)}
                    helperText={touched.pricePerDay && errors.pricePerDay}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="location"
                    label="Localisation"
                    value={values.location}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.location && Boolean(errors.location)}
                    helperText={touched.location && errors.location}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={touched.transmission && Boolean(errors.transmission)}>
                    <InputLabel>Transmission</InputLabel>
                    <Select
                      name="transmission"
                      value={values.transmission}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      label="Transmission"
                    >
                      {transmissionOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={touched.fuelType && Boolean(errors.fuelType)}>
                    <InputLabel>Type de carburant</InputLabel>
                    <Select
                      name="fuelType"
                      value={values.fuelType}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      label="Type de carburant"
                    >
                      {carburantOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={touched.category && Boolean(errors.category)}>
                    <InputLabel>Catégorie</InputLabel>
                    <Select
                      name="category"
                      value={values.category}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      label="Catégorie"
                    >
                      {categories.map((category) => (
                        <MenuItem key={category._id} value={category._id}>
                          {category.name || category.nom}
                        </MenuItem>
                      ))}
                    </Select>
                    {touched.category && errors.category && (
                      <Typography variant="caption" color="error">
                        {errors.category}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={touched.status && Boolean(errors.status)}>
                    <InputLabel>Statut</InputLabel>
                    <Select
                      name="status"
                      value={values.status}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      label="Statut"
                    >
                      {statusOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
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
                    name="description"
                    label="Description"
                    value={values.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.description && Boolean(errors.description)}
                    helperText={touched.description && errors.description}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <input
                      accept="image/*"
                      style={{ display: 'none' }}
                      id="raised-button-file"
                      multiple
                      type="file"
                      onChange={(e) => handleImageChange(e, setFieldValue)}
                    />
                    <label htmlFor="raised-button-file">
                      <IconButton color="primary" aria-label="upload picture" component="span">
                        <PhotoCameraIcon />
                      </IconButton>
                    </label>
                    <Typography variant="body2">
                      {selectedImages.length > 0 ? `${selectedImages.length} image(s) sélectionnée(s)` : 'Aucune image sélectionnée'}
                    </Typography>
                  </Box>
                  {touched.images && errors.images && (
                    <Typography variant="caption" color="error">
                      {errors.images}
                    </Typography>
                  )}
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <Button
                      variant="outlined"
                      onClick={() => navigate('/admin/cars')}
                      disabled={isSubmitting}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Enregistrement...' : (isEditMode ? 'Modifier' : 'Ajouter')}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </Paper>
    </Box>
  );
};

export default CarFormPage; 