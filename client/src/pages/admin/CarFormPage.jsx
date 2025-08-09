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
  Avatar,
  ImageList,
  ImageListItem,
  Card,
  CardContent,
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
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import carService from '../../services/carService';
import { categoryService } from '../../services/api.service';
import { getImageUrl } from '../../utils/imageUtils';
import { getStatusColor } from '../../utils/statusUtils';
import CarImageCarousel from '../../components/cars/CarImageCarousel';

// 🔧 FONCTION HELPER POUR OBTENIR L'URL D'UNE IMAGE (VERSION ROBUSTE)
const getCarImageUrl = (image) => {
  try {
    // Débogage détaillé
    console.log('🔍 [CAR-FORM] Analyse d\'image:', {
      type: typeof image,
      isFile: image instanceof File,
      constructor: image?.constructor?.name,
      keys: image && typeof image === 'object' ? Object.keys(image).slice(0, 10) : 'N/A'
    });
    
    // Si c'est un File object (nouvelle image)
    if (image instanceof File) {
      console.log('✅ [CAR-FORM] File object détecté');
      return URL.createObjectURL(image);
    }
    
    // Si c'est un objet avec des propriétés d'image
    if (image && typeof image === 'object') {
      
      // Tentative 1: Accès direct à url
      if (image.url && typeof image.url === 'string') {
        console.log('✅ [CAR-FORM] URL directe trouvée:', image.url);
        return getImageUrl(image.url);
      }
      
      // Tentative 2: Accès via _doc pour objets Mongoose
      if (image._doc && image._doc.url && typeof image._doc.url === 'string') {
        console.log('✅ [CAR-FORM] URL dans _doc trouvée:', image._doc.url);
        return getImageUrl(image._doc.url);
      }
      
      // Tentative 3: Conversion toObject() pour Mongoose
      if (image.toObject && typeof image.toObject === 'function') {
        try {
          const plainObj = image.toObject();
          if (plainObj && plainObj.url && typeof plainObj.url === 'string') {
            console.log('✅ [CAR-FORM] URL via toObject() trouvée:', plainObj.url);
            return getImageUrl(plainObj.url);
          }
        } catch (e) {
          console.warn('⚠️ [CAR-FORM] Erreur toObject():', e);
        }
      }
      
      // Tentative 4: Conversion JSON puis parse pour extraire url
      try {
        const jsonStr = JSON.stringify(image);
        const parsed = JSON.parse(jsonStr);
        if (parsed && parsed.url && typeof parsed.url === 'string') {
          console.log('✅ [CAR-FORM] URL via JSON trouvée:', parsed.url);
          return getImageUrl(parsed.url);
        }
      } catch (e) {
        console.warn('⚠️ [CAR-FORM] Erreur JSON stringify/parse:', e);
      }
      
      // Tentative 5: Autres propriétés possibles
      const possibleProps = ['filename', 'path', 'src', 'originalName', 'name'];
      for (const prop of possibleProps) {
        if (image[prop] && typeof image[prop] === 'string') {
          console.log(`✅ [CAR-FORM] URL via ${prop} trouvée:`, image[prop]);
          return getImageUrl(image[prop]);
        }
      }
      
      // Si rien ne fonctionne, log détaillé
      console.error('❌ [CAR-FORM] Aucune URL trouvée dans l\'objet:', {
        type: typeof image,
        constructor: image?.constructor?.name,
        keys: Object.keys(image),
        hasUrl: !!image.url,
        urlType: typeof image.url,
        hasDoc: !!image._doc,
        docKeys: image._doc ? Object.keys(image._doc) : null,
        value: image
      });
    }
    
    // Si c'est directement une chaîne
    if (typeof image === 'string') {
      console.log('✅ [CAR-FORM] String URL directe:', image);
      return getImageUrl(image);
    }
    
    console.warn('❌ [CAR-FORM] Type d\'image non supporté:', typeof image, image);
    return '/placeholder-car.svg';
  } catch (error) {
    console.error('❌ [CAR-FORM] Erreur critique dans getCarImageUrl:', error);
    return '/placeholder-car.svg';
  }
};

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
  mileage: '',
  transmission: '',
  fuelType: '',
  category: '',
  description: '',
  color: '',
  licensePlate: '',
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
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const isEditMode = Boolean(id);

  // États pour la gestion des statuts avec dates
  const [statusDateDebut, setStatusDateDebut] = useState(null);
  const [statusDateFin, setStatusDateFin] = useState(null);
  const [statusRaison, setStatusRaison] = useState('');

  useEffect(() => {
    fetchCategories();
    if (isEditMode) {
      fetchCar();
    }
  }, [id]);

  // Fonction pour obtenir l'icône du statut
  const getStatusIcon = (status) => {
    switch (status) {
      case 'disponible':
        return <AvailableIcon sx={{ color: getStatusColor('disponible') }} />;
      case 'maintenance':
        return <MaintenanceIcon sx={{ color: getStatusColor('maintenance') }} />;
      case 'indisponible':
        return <BlockIcon sx={{ color: getStatusColor('indisponible') }} />;
      case 'réservé':
        return <CalendarIcon sx={{ color: getStatusColor('réservé') }} />;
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
    if (!car) return [];
    
    const periods = [];
    
    // Statut actuel
    const currentStatus = car.statut || 'disponible';
    periods.push({
      statut: currentStatus,
      type: 'actuel',
      dateDebut: null,
      dateFin: null,
      raison: `Statut actuel de la voiture`
    });

    // Maintenance
    if (car.maintenanceInfo && (car.maintenanceInfo.dateDebut || car.maintenanceInfo.dateFin)) {
      periods.push({
        statut: 'maintenance',
        type: 'programmé',
        dateDebut: car.maintenanceInfo.dateDebut,
        dateFin: car.maintenanceInfo.dateFin,
        raison: car.maintenanceInfo.raison || 'Maintenance programmée'
      });
    }

    // Indisponibilité
    if (car.indisponibiliteInfo && (car.indisponibiliteInfo.dateDebut || car.indisponibiliteInfo.dateFin)) {
      periods.push({
        statut: 'indisponible',
        type: 'programmé',
        dateDebut: car.indisponibiliteInfo.dateDebut,
        dateFin: car.indisponibiliteInfo.dateFin,
        raison: car.indisponibiliteInfo.raison || 'Période d\'indisponibilité'
      });
    }

    // Réservation
    if (car.reservationInfo && (car.reservationInfo.dateDebut || car.reservationInfo.dateFin)) {
      periods.push({
        statut: 'réservé',
        type: 'programmé',
        dateDebut: car.reservationInfo.dateDebut,
        dateFin: car.reservationInfo.dateFin,
        raison: car.reservationInfo.raison || 'Période de réservation'
      });
    }

    return periods;
  };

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
          pricePerDay: carData.prixParJour || 0,
          transmission: carData.transmission || '',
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
        //  CORRECTION: Séparer images existantes et nouvelles
        const existingImgs = carData.images || [];
        setExistingImages(existingImgs);
        setNewImages([]);
        setSelectedImages(existingImgs);
        console.log('🖼️ [CAR-FORM] Images existantes chargées:', existingImgs.length);
        console.log('🖼️ [CAR-FORM] Structure des images:', existingImgs.map((img, i) => ({
          index: i,
          type: typeof img,
          keys: img && typeof img === 'object' ? Object.keys(img) : null,
          value: img
        })));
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
    console.log('🖼️ [CAR-FORM] Nouvelles images sélectionnées:', files.length);
    
    // 🔧 CORRECTION: Stocker les nouvelles images séparément
    setNewImages(files);
    
    // Combiner pour l'affichage
    const allImages = [...existingImages, ...files];
    setSelectedImages(allImages);
    
    // 🔧 CORRECTION FINALE: Formik reçoit toutes les images (existantes + nouvelles)
    // carService les triera automatiquement
    setFieldValue('images', allImages);
    
    console.log('📊 [CAR-FORM] Images existantes:', existingImages.length);
    console.log('📊 [CAR-FORM] Nouvelles images:', files.length);
    console.log('📊 [CAR-FORM] Total images (affichage):', allImages.length);
  };

  const handleImageDelete = (imageIndex, setFieldValue) => {
    console.log('🗑️ [CAR-FORM] Suppression de l\'image à l\'index:', imageIndex);
    
    const imageToDelete = selectedImages[imageIndex];
    
    // Déterminer si c'est une image existante ou nouvelle
    const isExistingImage = existingImages.includes(imageToDelete);
    
    if (isExistingImage) {
      // Supprimer de existingImages
      const newExistingImages = existingImages.filter((_, index) => 
        existingImages.indexOf(imageToDelete) !== index
      );
      setExistingImages(newExistingImages);
      console.log('🔄 [CAR-FORM] Image existante supprimée');
    } else {
      // Supprimer de newImages
      const newImagesUpdated = newImages.filter((_, index) => 
        newImages.indexOf(imageToDelete) !== index
      );
      setNewImages(newImagesUpdated);
      console.log('🔄 [CAR-FORM] Nouvelle image supprimée');
    }
    
    // Mettre à jour selectedImages (retirer l'image à l'index donné)
    const updatedSelectedImages = selectedImages.filter((_, index) => index !== imageIndex);
    setSelectedImages(updatedSelectedImages);
    
    // Mettre à jour Formik
    setFieldValue('images', updatedSelectedImages);
    
    console.log('📊 [CAR-FORM] Images après suppression:', updatedSelectedImages.length);
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setError('');
      console.log('📤 [CAR-FORM] Valeurs du formulaire:', values);
      
      // 🔧 CORRECTION: Validation des dates NON BLOQUANTE
      // On avertit mais on n'empêche pas la sauvegarde
      let statusWarning = '';
      if (isEditMode && (values.status === 'maintenance' || values.status === 'indisponible' || values.status === 'réservé') && 
          (!statusDateDebut || !statusDateFin)) {
        statusWarning = 'Attention: Les dates de période ne sont pas définies pour ce statut';
        console.warn('⚠️ [CAR-FORM] ' + statusWarning);
      }

      if (isEditMode && statusDateDebut && statusDateFin && statusDateDebut >= statusDateFin) {
        statusWarning = 'Attention: La date de fin doit être après la date de début';
        console.warn('⚠️ [CAR-FORM] ' + statusWarning);
      }
      
      // Créer les données à envoyer (format attendu par le serveur)
      const carData = {
        // Utiliser les noms français pour le serveur
        marque: values.brand || '',
        modele: values.model || '',
        annee: values.year || new Date().getFullYear(),
        couleur: values.color || '',
        kilometrage: values.mileage || 0,
        prixParJour: values.pricePerDay || 0,
        transmission: values.transmission || '',
        carburant: values.fuelType || '',
        // Important: envoyer l'ObjectId de la catégorie
        categorieId: values.category || '',
        immatriculation: values.licensePlate || '',
        description: values.description || '',
        localisation: values.location || '',
        statut: values.status || 'disponible',
        // 🔧 CORRECTION CRITIQUE: En mode édition, envoyer les nouvelles images
        // ET les images existantes à conserver séparément
        images: isEditMode ? newImages : selectedImages,
        // 🔧 NOUVEAU: Envoyer les images existantes à conserver
        imagesToKeep: isEditMode ? existingImages : undefined
      };

      console.log('📤 [CAR-FORM] Données à envoyer:', carData);
      console.log('🔧 [CAR-FORM] Mode:', isEditMode ? 'ÉDITION' : 'CRÉATION');
      console.log('🔧 [CAR-FORM] ID voiture:', id);

      let response;
      if (isEditMode) {
        console.log('🔄 [CAR-FORM] Appel carService.updateCar...');
        response = await carService.updateCar(id, carData);
      } else {
        console.log('🆕 [CAR-FORM] Appel carService.createCar...');
        response = await carService.createCar(carData);
      }

      console.log('📥 [CAR-FORM] Réponse du serveur:', response);
      console.log('📥 [CAR-FORM] Response.success:', response.success);
      console.log('📥 [CAR-FORM] Response.error:', response.error);

      // Correction: carService retourne { success: true, data: ... }, pas { data: { success: true } }
      if (response.success) {
        console.log('✅ [CAR-FORM] Sauvegarde réussie !');
        
        // 🔧 CORRECTION: Mise à jour du statut NON BLOQUANTE
        // Si la mise à jour du statut échoue, on continue quand même
        if (isEditMode && (values.status === 'maintenance' || values.status === 'indisponible' || values.status === 'réservé') && 
            statusDateDebut && statusDateFin && statusDateDebut < statusDateFin) {
          
          const statusData = {
            statut: values.status,
            dateDebut: statusDateDebut.toISOString(),
            dateFin: statusDateFin.toISOString(),
            raison: statusRaison || `${
              values.status === 'maintenance' ? 'Maintenance' : 
              values.status === 'indisponible' ? 'Indisponibilité' : 
              'Réservation'
            } programmée`
          };

          console.log('📅 [CAR-FORM] Mise à jour du statut avec dates:', statusData);
          
          try {
            await carService.updateCarStatus(id, statusData);
            console.log('✅ [CAR-FORM] Statut mis à jour avec succès');
          } catch (statusError) {
            console.error('❌ [CAR-FORM] Erreur lors de la mise à jour du statut:', statusError);
            console.warn('⚠️ [CAR-FORM] Voiture sauvegardée mais statut avec dates non mis à jour');
            // On ne fait pas de return, on continue
          }
        }
        
        // Afficher l'avertissement s'il y en a un
        if (statusWarning) {
          console.warn('⚠️ [CAR-FORM] Navigation avec avertissement:', statusWarning);
        }
        
        console.log('🎯 [CAR-FORM] Navigation vers /admin/cars');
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
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {getStatusIcon(option.value)}
                          {option.label}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Section de gestion des statuts avec photos et dates */}
                {isEditMode && (
                  <Grid item xs={12}>
                    <Card sx={{ mt: 3 }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          🔧 Gestion du statut et disponibilité
                          <Chip 
                            label={values.status || 'N/A'} 
                            sx={{ 
                              backgroundColor: getStatusColor(values.status),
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
                                {selectedImages && selectedImages.length > 0 ? (
                                  <CarImageCarousel
                                    images={selectedImages}
                                    variant="medium"
                                    carName={`${values.brand} ${values.model}`}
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
                                          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ textTransform: 'capitalize', fontWeight: 500 }}>
                                              {period.statut}
                                            </span>
                                            <Chip 
                                              label={period.type} 
                                              size="small" 
                                              variant="outlined"
                                              color={period.type === 'actuel' ? 'primary' : 'default'}
                                            />
                                          </span>
                                        }
                                        secondary={
                                          <span>
                                            {period.dateDebut && period.dateFin ? (
                                              <>
                                                <span style={{ fontSize: '0.875rem', margin: '4px 0', display: 'block' }}>
                                                  📅 <strong>Du :</strong> {formatDate(period.dateDebut)}
                                                </span>
                                                <span style={{ fontSize: '0.875rem', margin: '4px 0', display: 'block' }}>
                                                  📅 <strong>Au :</strong> {formatDate(period.dateFin)}
                                                </span>
                                              </>
                                            ) : (
                                              <span style={{ fontSize: '0.875rem', color: '#757575', margin: '4px 0', display: 'block' }}>
                                                Pas de dates spécifiques
                                              </span>
                                            )}
                                            <span style={{ fontSize: '0.875rem', marginTop: '4px', fontStyle: 'italic', display: 'block' }}>
                                              {period.raison}
                                            </span>
                                          </span>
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
                                  📅 Définir les dates pour ce statut
                                </Typography>
                                
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                  {(values.status === 'maintenance' || values.status === 'indisponible' || values.status === 'réservé') && (
                                    <>
                                      <Alert severity="info" icon={<CalendarIcon />}>
                                        <Typography variant="subtitle2" gutterBottom>
                                          📅 Période de {
                                            values.status === 'maintenance' ? 'maintenance' : 
                                            values.status === 'indisponible' ? 'indisponibilité' : 
                                            'réservation'
                                          }
                                        </Typography>
                                        <Typography variant="body2">
                                          Définissez les dates pour {
                                            values.status === 'réservé' ? 
                                            'cette réservation' : 
                                            'bloquer les réservations pendant cette période'
                                          }.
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
                                        label={`${
                                          values.status === 'maintenance' ? 'Raison de la maintenance' : 
                                          values.status === 'indisponible' ? 'Raison de l\'indisponibilité' : 
                                          'Détails de la réservation'
                                        }`}
                                        value={statusRaison}
                                        onChange={(e) => setStatusRaison(e.target.value)}
                                        placeholder={`${
                                          values.status === 'maintenance' ? 'Décrivez la raison de la maintenance (ex: révision, réparation...)' : 
                                          values.status === 'indisponible' ? 'Décrivez la raison de l\'indisponibilité (ex: accident, contrôle technique...)' : 
                                          'Détails de la réservation (ex: client, numéro de réservation...)'
                                        }`}
                                        helperText="Cette information sera visible dans l'historique"
                                      />
                                    </>
                                  )}

                                  {values.status === 'disponible' && (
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
                )}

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
                  
                  {/* 🖼️ AFFICHAGE VISUEL DES IMAGES */}
                  {selectedImages.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Aperçu des images :
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        {selectedImages.map((image, index) => (
                          <Box key={index} sx={{ position: 'relative' }}>
                            <Avatar
                              src={getCarImageUrl(image)}
                              variant="rounded"
                              sx={{ 
                                width: 100, 
                                height: 100,
                                border: existingImages.includes(image) 
                                  ? '2px solid #4caf50' 
                                  : '2px solid #2196f3'
                              }}
                              onError={(e) => {
                                const attemptedUrl = getCarImageUrl(image);
                                console.error('❌ [CAR-FORM] Erreur affichage image:');
                                console.error('   Type:', typeof image);
                                console.error('   Constructeur:', image?.constructor?.name);
                                console.error('   Clés:', image && typeof image === 'object' ? Object.keys(image) : 'N/A');
                                console.error('   Valeur complète:', image);
                                console.error('   URL tentée:', attemptedUrl);
                                console.error('   Source img actuelle:', e.target.src);
                                
                                // 🔧 DIAGNOSTIC AVANCÉ: Analyser l'objet image en détail
                                if (image && typeof image === 'object') {
                                  console.error('📊 [CAR-FORM] Analyse détaillée de l\'objet image:');
                                  console.error('   image.url:', image.url);
                                  console.error('   image._doc?.url:', image._doc?.url);
                                  console.error('   image.filename:', image.filename);
                                  console.error('   image.path:', image.path);
                                  console.error('   JSON.stringify:', JSON.stringify(image));
                                }
                                
                                e.target.src = '/placeholder-car.svg';
                              }}
                            />
                            
                            {/* 🗑️ BOUTON DE SUPPRESSION */}
                            <IconButton
                              size="small"
                              onClick={() => handleImageDelete(index, setFieldValue)}
                              sx={{
                                position: 'absolute',
                                top: -8,
                                right: -8,
                                backgroundColor: 'error.main',
                                color: 'white',
                                width: 24,
                                height: 24,
                                '&:hover': {
                                  backgroundColor: 'error.dark',
                                  transform: 'scale(1.1)'
                                },
                                transition: 'all 0.2s ease-in-out'
                              }}
                              title="Supprimer cette image"
                            >
                              <DeleteIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                            
                            <Typography 
                              variant="caption" 
                              sx={{ 
                                position: 'absolute',
                                bottom: -16,
                                left: 0,
                                right: 0,
                                textAlign: 'center',
                                fontSize: '10px',
                                color: existingImages.includes(image) ? '#4caf50' : '#2196f3'
                              }}
                            >
                              {existingImages.includes(image) ? 'Existante' : 'Nouvelle'}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}
                  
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