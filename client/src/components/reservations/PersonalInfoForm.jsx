import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Stack,
  Divider,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Avatar,
  IconButton,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import {
  Person,
  ContactPhone,
  Email,
  LocationOn,
  DriveEta,
  Upload,
  Payment,
  CheckCircle,
  Info,
  Warning,
  ExpandMore,
  CloudUpload,
  Delete,
  Visibility,
  CalendarToday,
  Euro,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import { 
  getValidPaymentMethods, 
  formatPaymentMethodDisplay,
  getPaymentMethod 
} from '../../utils/paymentMethods';
import validationUtils from '../../utils/validationUtils';
import { NATIONALITIES, getPhoneCodeByNationality, formatPhoneByCountry, getPostalCodeFormatByNationality } from '../../config/constants';

const PersonalInfoForm = ({ 
  car, 
  reservationDetails, 
  onSubmit, 
  onBack, 
  loading = false,
  isFirstReservation = true,
  prefillData = null
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [validationErrors, setValidationErrors] = useState({});
  const [showValidationAlert, setShowValidationAlert] = useState(false);
  const [validationAlertMessage, setValidationAlertMessage] = useState('');
  const [wantsToEditInfo, setWantsToEditInfo] = useState(isFirstReservation);
  const [showEditButton, setShowEditButton] = useState(!isFirstReservation && prefillData);
  // Fonction pour initialiser les données du formulaire
  const getInitialFormData = () => {
    const defaultData = {
      // Informations personnelles
      prenom: '',
      nom: '',
      email: '',
      telephone: '',
      dateNaissance: null,
      lieuNaissance: '',
      nationalite: 'Française',
      
      // Adresse
      adresse: '',
      codePostal: '',
      ville: '',
      pays: 'France',
      
      // Permis de conduire
      numeroPermis: '',
      dateObtentionPermis: null,
      categoriePermis: 'B',
      lieuDelivrancePermis: '',
      numeroPasseport: '',
      
      // Informations de livraison
      livraisonType: 'agence', // agence ou domicile
      adresseLivraison: '',
      codePostalLivraison: '',
      villeLivraison: '',
      paysLivraison: 'France',
      heurePrefereetLivraison: '',
      instructionsLivraison: '',
      
      // Conducteur secondaire
      conducteurSecondaire: false,
      prenomConducteur2: '',
      nomConducteur2: '',
      dateNaissanceConducteur2: null,
      numeroPermis2: '',
      numeroPasseport2: '',
      dateObtentionPermis2: null,
    };

    // Si des données de pré-remplissage sont disponibles, les utiliser
    if (prefillData && !isFirstReservation) {
      return {
        ...defaultData,
        // Informations personnelles
        prenom: prefillData.prenom || '',
        nom: prefillData.nom || '',
        email: prefillData.email || '',
        telephone: prefillData.telephone || '',
        dateNaissance: prefillData.dateNaissance ? dayjs(prefillData.dateNaissance) : null,
        lieuNaissance: prefillData.lieuNaissance || '',
        nationalite: prefillData.nationalite || 'Française',
        
        // Adresse
        adresse: prefillData.adresse || '',
        codePostal: prefillData.codePostal || '',
        ville: prefillData.ville || '',
        pays: prefillData.pays || 'France',
        
        // Permis de conduire
        numeroPermis: prefillData.numeroPermis || '',
        dateObtentionPermis: prefillData.dateObtentionPermis ? dayjs(prefillData.dateObtentionPermis) : null,
        categoriePermis: prefillData.categoriePermis || 'B',
        lieuDelivrancePermis: prefillData.lieuDelivrancePermis || '',
        numeroPasseport: prefillData.numeroPasseport || '',
        
        // Informations de livraison
        livraisonType: prefillData.livraisonType || 'agence',
        adresseLivraison: prefillData.adresseLivraison || '',
        codePostalLivraison: prefillData.codePostalLivraison || '',
        villeLivraison: prefillData.villeLivraison || '',
        paysLivraison: prefillData.paysLivraison || 'France',
        heurePrefereetLivraison: prefillData.heurePrefereetLivraison || '',
        instructionsLivraison: prefillData.instructionsLivraison || '',
        
        // Conducteur secondaire
        conducteurSecondaire: false,
        prenomConducteur2: '',
        nomConducteur2: '',
        dateNaissanceConducteur2: null,
        numeroPermis2: '',
        numeroPasseport2: '',
        dateObtentionPermis2: null,
      };
    }

    return defaultData;
  };

  const [formData, setFormData] = useState(() => {
    const initialData = getInitialFormData();
    return {
      ...initialData,
      
      // Documents
      documents: {
        permisRecto: false,
        permisVerso: false,
        identiteRecto: false,
        identiteVerso: false,
      },
      
      // Options supplémentaires
      optionsSupplement: [],
      commentaires: '',
      

    };
  });

  const [errors, setErrors] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState({});

  // Fonction réutilisable pour la sélection de mode de paiement


  const steps = [
    {
      label: 'Informations personnelles',
      icon: <Person />,
      description: 'Vos informations de base'
    },
    {
      label: 'Adresse et permis',
      icon: <DriveEta />,
      description: 'Adresse et permis de conduire'
    },
    {
      label: 'Livraison et options',
      icon: <LocationOn />,
      description: 'Modalités de livraison et options'
    },
    {
      label: 'Documents',
      icon: <Upload />,
      description: 'Upload des documents'
    },
    {
      label: 'Confirmation',
      icon: <CheckCircle />,
      description: 'Vérification finale'
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Validation en temps réel
    validateField(field, value);
  };

  const validateField = (field, value) => {
    let errorMessage = '';
    
    switch (field) {
      case 'prenom':
        if (!value || value.trim().length < 2) {
          errorMessage = 'Le prénom doit contenir au moins 2 caractères';
        }
        break;
        
      case 'nom':
        if (!value || value.trim().length < 2) {
          errorMessage = 'Le nom doit contenir au moins 2 caractères';
        }
        break;
        
      case 'email':
        if (!value || !validationUtils.isValidEmail(value)) {
          errorMessage = 'Email valide requis';
        }
        break;
        
      case 'telephone':
        if (!value || !validationUtils.isValidPhoneNumber(value)) {
          errorMessage = 'Numéro de téléphone valide requis';
        }
        break;
        
      case 'dateNaissance':
        if (!value) {
          errorMessage = 'Date de naissance requise';
        } else if (!validationUtils.isValidAge(value, 18)) {
          errorMessage = 'Vous devez avoir au moins 18 ans pour réserver';
        }
        break;
        
      case 'codePostal':
        if (!value || !validationUtils.isValidPostalCode(value)) {
          errorMessage = 'Code postal valide requis';
        }
        break;
        
      case 'adresse':
        if (!value || value.trim().length < 5) {
          errorMessage = 'Adresse complète requise';
        }
        break;
        
      case 'ville':
        if (!value || value.trim().length < 2) {
          errorMessage = 'Ville requise';
        }
        break;
        
      case 'numeroPermis':
        if (!value || value.trim().length < 5) {
          errorMessage = 'Numéro de permis de conduire requis';
        }
        break;
        
      case 'dateObtentionPermis':
        if (!value) {
          errorMessage = 'Date d\'obtention du permis requise';
        } else if (!validationUtils.isValidLicenseDate(formData.dateNaissance, value)) {
          errorMessage = 'Date d\'obtention du permis incohérente avec la date de naissance';
        }
        break;
        
      default:
        break;
    }
    
    setErrors(prev => ({
      ...prev,
      [field]: errorMessage
    }));
  };

  const handleFileUpload = (documentType, file) => {
    if (file && file.size > 5 * 1024 * 1024) { // 5MB max
      setErrors(prev => ({
        ...prev,
        [documentType]: 'Fichier trop volumineux (max 5MB)'
      }));
      return;
    }

    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [documentType]: file
      }
    }));

    setUploadedFiles(prev => ({
      ...prev,
      [documentType]: file ? file.name : null
    }));
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    switch (step) {
      case 0: // Informations personnelles
        if (!formData.prenom) newErrors.prenom = 'Prénom requis';
        if (!formData.nom) newErrors.nom = 'Nom requis';
        if (!formData.email) newErrors.email = 'Email requis';
        if (!formData.telephone) newErrors.telephone = 'Téléphone requis';
        if (!formData.dateNaissance) newErrors.dateNaissance = 'Date de naissance requise';
        break;
        
      case 1: // Adresse et permis
        if (!formData.adresse) newErrors.adresse = 'Adresse requise';
        if (!formData.codePostal) newErrors.codePostal = 'Code postal requis';
        if (!formData.ville) newErrors.ville = 'Ville requise';
        if (!formData.numeroPermis) newErrors.numeroPermis = 'Numéro de permis requis';
        if (!formData.dateObtentionPermis) newErrors.dateObtentionPermis = 'Date d\'obtention requise';
        break;
        
      case 2: // Livraison et options
        if (formData.livraisonType !== 'agence') {
          if (!formData.adresseLivraison) newErrors.adresseLivraison = 'Adresse de livraison requise';
          if (!formData.codePostalLivraison) newErrors.codePostalLivraison = 'Code postal requis';
          if (!formData.villeLivraison) newErrors.villeLivraison = 'Ville requise';
        }
        break;
        
      case 3: // Documents
        // Validation des documents du conducteur principal
        if (!uploadedFiles.permisRecto) newErrors.permisRecto = 'Permis recto requis';
        if (!uploadedFiles.permisVerso) newErrors.permisVerso = 'Permis verso requis';
        if (!uploadedFiles.identiteRecto) newErrors.identiteRecto = 'Pièce d\'identité recto requise';
        if (!uploadedFiles.identiteVerso) newErrors.identiteVerso = 'Pièce d\'identité verso requise';
        
        // Validation des documents du 2ème conducteur si présent
        if (formData.conducteurSecondaire) {
          if (!uploadedFiles.permisRecto2) newErrors.permisRecto2 = 'Permis recto du 2ème conducteur requis';
          if (!uploadedFiles.permisVerso2) newErrors.permisVerso2 = 'Permis verso du 2ème conducteur requis';
          if (!uploadedFiles.identiteRecto2) newErrors.identiteRecto2 = 'Pièce d\'identité recto du 2ème conducteur requise';
          if (!uploadedFiles.identiteVerso2) newErrors.identiteVerso2 = 'Pièce d\'identité verso du 2ème conducteur requise';
        }
        break;
        
      case 4: // Confirmation
        // Pas de validation supplémentaire nécessaire ici
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(prev => prev - 1);
    } else {
      onBack();
    }
  };

  const handleSubmit = () => {
    console.log('🚀 [FORM] Tentative de soumission avec données:', formData);
    
    // Validation complète avant soumission
    const validationResult = validationUtils.validateClientInfo(formData);
    
    console.log('🔍 [FORM] Résultat validation:', validationResult);
    
    if (!validationResult.isValid) {
      console.warn('❌ [FORM] Validation échouée:', validationResult.errors);
      
      // Afficher les erreurs de validation
      const newErrors = {};
      validationResult.errors.forEach(error => {
        if (error.includes('prénom')) newErrors.prenom = error;
        if (error.includes('nom')) newErrors.nom = error;
        if (error.includes('Email')) newErrors.email = error;
        if (error.includes('téléphone')) newErrors.telephone = error;
        if (error.includes('18 ans')) newErrors.dateNaissance = error;
        if (error.includes('Code postal')) newErrors.codePostal = error;
        if (error.includes('Adresse')) newErrors.adresse = error;
        if (error.includes('Ville')) newErrors.ville = error;
        if (error.includes('permis de conduire')) newErrors.numeroPermis = error;
        if (error.includes('obtention du permis')) newErrors.dateObtentionPermis = error;
      });
      
      setErrors(newErrors);
      
      // Afficher une alerte de validation
      setValidationAlertMessage(`Veuillez corriger les erreurs suivantes : ${validationResult.errors.slice(0, 3).join(', ')}${validationResult.errors.length > 3 ? '...' : ''}`);
      setShowValidationAlert(true);
      
      // Retourner au premier step pour montrer les erreurs
      setActiveStep(0);
      return;
    }
    
    console.log('✅ [FORM] Validation réussie, envoi des données...');
    
    // Si toutes les validations passent, envoyer les données au parent
    onSubmit(formData);
  };

  const renderPersonalInfo = () => (
    <Card elevation={2}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Person color="primary" />
          Informations personnelles
        </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Prénom *"
            value={formData.prenom}
            onChange={(e) => handleInputChange('prenom', e.target.value)}
            error={!!errors.prenom}
            helperText={errors.prenom}
            InputProps={{
              startAdornment: <InputAdornment position="start">👤</InputAdornment>
            }}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Nom *"
            value={formData.nom}
            onChange={(e) => handleInputChange('nom', e.target.value)}
            error={!!errors.nom}
            helperText={errors.nom}
            InputProps={{
              startAdornment: <InputAdornment position="start">👤</InputAdornment>
            }}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Email *"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            error={!!errors.email}
            helperText={errors.email}
            InputProps={{
              startAdornment: <InputAdornment position="start">📧</InputAdornment>
            }}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label={`Téléphone * ${getPhoneCodeByNationality(formData.nationalite) ? `(${getPhoneCodeByNationality(formData.nationalite)})` : ''}`}
            value={formData.telephone}
            onChange={(e) => {
              let phoneValue = e.target.value;
              
              // Formatage optionnel seulement si l'utilisateur tape un numéro simple
              if (phoneValue && phoneValue.length <= 10 && !phoneValue.startsWith('+') && getPhoneCodeByNationality(formData.nationalite)) {
                phoneValue = formatPhoneByCountry(phoneValue, formData.nationalite);
              }
              
              handleInputChange('telephone', phoneValue);
            }}
            error={!!errors.telephone}
            helperText={errors.telephone || `Format libre (ex: ${getPhoneCodeByNationality(formData.nationalite) || ''} 6 12 34 56 78)`}
            InputProps={{
              startAdornment: <InputAdornment position="start">📞</InputAdornment>
            }}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <DatePicker
            label="Date de naissance *"
            value={formData.dateNaissance}
            onChange={(date) => handleInputChange('dateNaissance', date)}
            maxDate={dayjs().subtract(18, 'year')}
            slotProps={{
              textField: {
                fullWidth: true,
                error: !!errors.dateNaissance,
                helperText: errors.dateNaissance
              }
            }}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Lieu de naissance"
            value={formData.lieuNaissance}
            onChange={(e) => handleInputChange('lieuNaissance', e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start">🏙️</InputAdornment>
            }}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>Nationalité</InputLabel>
            <Select
              value={formData.nationalite}
              onChange={(e) => {
                const newNationality = e.target.value;
                handleInputChange('nationalite', newNationality);
                
                // Mettre à jour automatiquement le format téléphone
                if (formData.telephone) {
                  const formattedPhone = formatPhoneByCountry(formData.telephone, newNationality);
                  handleInputChange('telephone', formattedPhone);
                }
              }}
              label="Nationalité"
            >
              {NATIONALITIES.map((nationality) => (
                <MenuItem key={nationality.value} value={nationality.value}>
                  {nationality.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    </CardContent>
    </Card>
  );

  const renderAddressAndLicense = () => (
    <Stack spacing={4}>
      {/* Adresse */}
      <Box>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <LocationOn color="primary" />
          Adresse de résidence
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Adresse *"
              value={formData.adresse}
              onChange={(e) => handleInputChange('adresse', e.target.value)}
              error={!!errors.adresse}
              helperText={errors.adresse}
              InputProps={{
                startAdornment: <InputAdornment position="start">🏠</InputAdornment>
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label={`Code postal * ${getPostalCodeFormatByNationality(formData.nationalite) ? `(${getPostalCodeFormatByNationality(formData.nationalite).example})` : ''}`}
              value={formData.codePostal}
              onChange={(e) => handleInputChange('codePostal', e.target.value)}
              error={!!errors.codePostal}
              helperText={errors.codePostal || `Format: ${getPostalCodeFormatByNationality(formData.nationalite)?.description || '5 chiffres'}`}
              InputProps={{
                startAdornment: <InputAdornment position="start">📮</InputAdornment>
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              label="Ville *"
              value={formData.ville}
              onChange={(e) => handleInputChange('ville', e.target.value)}
              error={!!errors.ville}
              helperText={errors.ville}
              InputProps={{
                startAdornment: <InputAdornment position="start">🌍</InputAdornment>
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Pays"
              value={formData.pays}
              onChange={(e) => handleInputChange('pays', e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">🏳️</InputAdornment>
              }}
            />
          </Grid>
        </Grid>
      </Box>

      <Divider />

      {/* Permis de conduire */}
      <Box>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <DriveEta color="primary" />
          Permis de conduire
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Numéro de permis *"
              value={formData.numeroPermis}
              onChange={(e) => handleInputChange('numeroPermis', e.target.value)}
              error={!!errors.numeroPermis}
              helperText={errors.numeroPermis}
              InputProps={{
                startAdornment: <InputAdornment position="start">🆔</InputAdornment>
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <DatePicker
              label="Date d'obtention *"
              value={formData.dateObtentionPermis}
              onChange={(date) => handleInputChange('dateObtentionPermis', date)}
              maxDate={dayjs()}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!errors.dateObtentionPermis,
                  helperText: errors.dateObtentionPermis
                }
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Catégorie</InputLabel>
              <Select
                value={formData.categoriePermis}
                onChange={(e) => handleInputChange('categoriePermis', e.target.value)}
                label="Catégorie"
              >
                <MenuItem value="B">B - Voiture</MenuItem>
                <MenuItem value="A">A - Moto</MenuItem>
                <MenuItem value="C">C - Camion</MenuItem>
                <MenuItem value="D">D - Autobus</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Lieu de délivrance du permis"
              value={formData.lieuDelivrancePermis}
              onChange={(e) => handleInputChange('lieuDelivrancePermis', e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">🏛️</InputAdornment>
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Numéro de passeport"
              value={formData.numeroPasseport || ''}
              onChange={(e) => handleInputChange('numeroPasseport', e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">📋</InputAdornment>
              }}
            />
          </Grid>
        </Grid>
      </Box>
    </Stack>
  );

  const renderDeliveryAndOptions = () => (
    <Stack spacing={4}>
      {/* Livraison */}
      <Box>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <LocationOn color="primary" />
          Modalités de livraison
        </Typography>
        
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Type de livraison</InputLabel>
          <Select
            value={formData.livraisonType}
            onChange={(e) => handleInputChange('livraisonType', e.target.value)}
            label="Type de livraison"
          >
            <MenuItem value="agence">Récupération en agence (Gratuit)</MenuItem>
            <MenuItem value="domicile">Livraison à domicile (+50€)</MenuItem>
            <MenuItem value="aeroport">Livraison à l'aéroport (+30€)</MenuItem>
            <MenuItem value="gare">Livraison à la gare (+20€)</MenuItem>
          </Select>
        </FormControl>

        {formData.livraisonType !== 'agence' && (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Adresse de livraison *"
                value={formData.adresseLivraison}
                onChange={(e) => handleInputChange('adresseLivraison', e.target.value)}
                error={!!errors.adresseLivraison}
                helperText={errors.adresseLivraison}
                InputProps={{
                  startAdornment: <InputAdornment position="start">🚚</InputAdornment>
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label={`Code postal * ${getPostalCodeFormatByNationality(formData.nationalite) ? `(${getPostalCodeFormatByNationality(formData.nationalite).example})` : ''}`}
                value={formData.codePostalLivraison}
                onChange={(e) => handleInputChange('codePostalLivraison', e.target.value)}
                error={!!errors.codePostalLivraison}
                helperText={errors.codePostalLivraison || `Format: ${getPostalCodeFormatByNationality(formData.nationalite)?.description || '5 chiffres'}`}
              />
            </Grid>
            
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                label="Ville *"
                value={formData.villeLivraison}
                onChange={(e) => handleInputChange('villeLivraison', e.target.value)}
                error={!!errors.villeLivraison}
                helperText={errors.villeLivraison}
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Pays"
                value={formData.paysLivraison}
                onChange={(e) => handleInputChange('paysLivraison', e.target.value)}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Heure préférée"
                type="time"
                value={formData.heurePrefereetLivraison}
                onChange={(e) => handleInputChange('heurePrefereetLivraison', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Instructions spéciales"
                value={formData.instructionsLivraison}
                onChange={(e) => handleInputChange('instructionsLivraison', e.target.value)}
                multiline
                rows={2}
                placeholder="Instructions pour la livraison..."
              />
            </Grid>
          </Grid>
        )}
      </Box>

      <Divider />

      {/* Conducteur secondaire */}
      <Box>
        <FormControlLabel
          control={
            <Checkbox
              checked={formData.conducteurSecondaire || false}
              onChange={(e) => handleInputChange('conducteurSecondaire', e.target.checked)}
            />
          }
          label="Ajouter un conducteur secondaire"
        />
        {formData.conducteurSecondaire && (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Prénom du 2e conducteur *"
                value={formData.prenomConducteur2 || ''}
                onChange={(e) => handleInputChange('prenomConducteur2', e.target.value)}
                error={!!errors.prenomConducteur2}
                helperText={errors.prenomConducteur2}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nom du 2e conducteur *"
                value={formData.nomConducteur2 || ''}
                onChange={(e) => handleInputChange('nomConducteur2', e.target.value)}
                error={!!errors.nomConducteur2}
                helperText={errors.nomConducteur2}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DatePicker
                label="Date de naissance du 2e conducteur *"
                value={formData.dateNaissanceConducteur2 || null}
                onChange={(date) => handleInputChange('dateNaissanceConducteur2', date)}
                maxDate={dayjs().subtract(18, 'year')}
                slotProps={{ textField: { fullWidth: true, error: !!errors.dateNaissanceConducteur2, helperText: errors.dateNaissanceConducteur2 } }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Numéro de permis du 2e conducteur *"
                value={formData.numeroPermis2 || ''}
                onChange={(e) => handleInputChange('numeroPermis2', e.target.value)}
                error={!!errors.numeroPermis2}
                helperText={errors.numeroPermis2}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Numéro de passeport du 2e conducteur"
                value={formData.numeroPasseport2 || ''}
                onChange={(e) => handleInputChange('numeroPasseport2', e.target.value)}
                error={!!errors.numeroPasseport2}
                helperText={errors.numeroPasseport2}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DatePicker
                label="Date d'obtention du permis du 2e conducteur *"
                value={formData.dateObtentionPermis2 || null}
                onChange={(date) => handleInputChange('dateObtentionPermis2', date)}
                maxDate={dayjs()}
                slotProps={{ textField: { fullWidth: true, error: !!errors.dateObtentionPermis2, helperText: errors.dateObtentionPermis2 } }}
              />
            </Grid>
          </Grid>
        )}
      </Box>


    </Stack>
  );

  const renderDocuments = () => (
    <Stack spacing={3}>
      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Upload color="primary" />
        Documents requis
      </Typography>
      
      <Alert severity="info" sx={{ mb: 2 }}>
        <Typography variant="body2">
          📋 Veuillez télécharger des photos claires de vos documents. Formats acceptés: JPG, PNG, PDF (max 5MB)
        </Typography>
      </Alert>

      {/* Documents du conducteur principal */}
      <Box>
        <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
          Documents du conducteur principal
        </Typography>
        
        <Grid container spacing={3}>
          {[
            { key: 'permisRecto', label: 'Permis de conduire (Recto)', icon: '🆔' },
            { key: 'permisVerso', label: 'Permis de conduire (Verso)', icon: '🆔' },
            { key: 'identiteRecto', label: 'Pièce d\'identité (Recto)', icon: '📄' },
            { key: 'identiteVerso', label: 'Pièce d\'identité (Verso)', icon: '📄' }
          ].map(({ key, label, icon }) => (
            <Grid item xs={12} md={6} key={key}>
              <Card sx={{ border: errors[key] ? '2px solid red' : '1px solid #ddd' }}>
                <CardContent>
                  <Stack spacing={2} alignItems="center">
                    <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                      {icon}
                    </Avatar>
                    
                    <Typography variant="subtitle1" textAlign="center">
                      {label}
                    </Typography>
                    
                    {uploadedFiles[key] ? (
                      <Box sx={{ textAlign: 'center', width: '100%' }}>
                        <Chip
                          label={uploadedFiles[key]}
                          color="success"
                          onDelete={() => handleFileUpload(key, null)}
                          deleteIcon={<Delete />}
                          sx={{ mb: 1 }}
                        />
                        <Typography variant="caption" color="success.main">
                          ✓ Fichier téléchargé
                        </Typography>
                      </Box>
                    ) : (
                      <Button
                        variant="outlined"
                        component="label"
                        startIcon={<CloudUpload />}
                        fullWidth
                      >
                        Choisir un fichier
                        <input
                          type="file"
                          hidden
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => handleFileUpload(key, e.target.files[0])}
                        />
                      </Button>
                    )}
                    
                    {errors[key] && (
                      <Typography variant="caption" color="error">
                        {errors[key]}
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Documents du deuxième conducteur */}
      {formData.conducteurSecondaire && (
        <Box>
          <Typography variant="h6" sx={{ mb: 2, color: 'secondary.main' }}>
            Documents du deuxième conducteur
          </Typography>
          
          <Grid container spacing={3}>
            {[
              { key: 'permisRecto2', label: 'Permis de conduire (Recto)', icon: '🆔' },
              { key: 'permisVerso2', label: 'Permis de conduire (Verso)', icon: '🆔' },
              { key: 'identiteRecto2', label: 'Pièce d\'identité (Recto)', icon: '📄' },
              { key: 'identiteVerso2', label: 'Pièce d\'identité (Verso)', icon: '📄' }
            ].map(({ key, label, icon }) => (
              <Grid item xs={12} md={6} key={key}>
                <Card sx={{ border: errors[key] ? '2px solid red' : '1px solid #ddd', bgcolor: 'secondary.50' }}>
                  <CardContent>
                    <Stack spacing={2} alignItems="center">
                      <Avatar sx={{ bgcolor: 'secondary.main', width: 56, height: 56 }}>
                        {icon}
                      </Avatar>
                      
                      <Typography variant="subtitle1" textAlign="center">
                        {label}
                      </Typography>
                      
                      {uploadedFiles[key] ? (
                        <Box sx={{ textAlign: 'center', width: '100%' }}>
                          <Chip
                            label={uploadedFiles[key]}
                            color="success"
                            onDelete={() => handleFileUpload(key, null)}
                            deleteIcon={<Delete />}
                            sx={{ mb: 1 }}
                          />
                          <Typography variant="caption" color="success.main">
                            ✓ Fichier téléchargé
                          </Typography>
                        </Box>
                      ) : (
                        <Button
                          variant="outlined"
                          component="label"
                          startIcon={<CloudUpload />}
                          fullWidth
                        >
                          Choisir un fichier
                          <input
                            type="file"
                            hidden
                            accept=".jpg,.jpeg,.png,.pdf"
                            onChange={(e) => handleFileUpload(key, e.target.files[0])}
                          />
                        </Button>
                      )}
                      
                      {errors[key] && (
                        <Typography variant="caption" color="error">
                          {errors[key]}
                        </Typography>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}


    </Stack>
  );

  const renderConfirmation = () => (
    <Stack spacing={4}>
      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <CheckCircle color="primary" />
        Confirmation de votre réservation
      </Typography>
      
      <Alert severity="success" icon={<CheckCircle />}>
        <Typography variant="h6" gutterBottom>
          🎉 Parfait ! Votre réservation est prête à être finalisée.
        </Typography>
        <Typography variant="body2">
          Vérifiez vos informations et cliquez sur "Confirmer la réservation" pour procéder au paiement.
        </Typography>
      </Alert>

      {/* Résumé de la voiture */}
      <Card elevation={2}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🚗 Véhicule sélectionné
          </Typography>
          <Typography variant="body1" gutterBottom>
            <strong>{car?.marque} {car?.modele}</strong> ({car?.annee})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {car?.description}
          </Typography>
        </CardContent>
      </Card>

      {/* Résumé des dates et prix */}
      <Card elevation={2}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            📅 Détails de la réservation
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">Date de début</Typography>
              <Typography variant="body1">{reservationDetails?.startDate?.format('DD MMMM YYYY')}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">Date de fin</Typography>
              <Typography variant="body1">{reservationDetails?.endDate?.format('DD MMMM YYYY')}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">Total à payer</Typography>
                <Typography variant="h6" color="primary">{reservationDetails?.totalPrice}€</Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Résumé des informations personnelles */}
      <Card elevation={2}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            👤 Vos informations
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">Nom complet</Typography>
              <Typography variant="body1">{formData.prenom} {formData.nom}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">Email</Typography>
              <Typography variant="body1">{formData.email}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">Téléphone</Typography>
              <Typography variant="body1">{formData.telephone}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">Livraison</Typography>
              <Typography variant="body1">
                {formData.livraisonType === 'agence' ? 'Récupération en agence' : 'Livraison à domicile'}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  );

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return renderPersonalInfo();
      case 1:
        return renderAddressAndLicense();
      case 2:
        return renderDeliveryAndOptions();
      case 3:
        return renderDocuments();
      case 4:
        return renderConfirmation();
      default:
        return null;
    }
  };

  const isFormValid = () => {
    // Vérifie les champs obligatoires principaux
    if (!formData.prenom || !formData.nom || !formData.email || !formData.telephone || !formData.dateNaissance || !formData.adresse || !formData.codePostal || !formData.ville || !formData.numeroPermis || !formData.dateObtentionPermis) {
      return false;
    }
    // Si conducteur secondaire, vérifier ses champs aussi
    if (formData.conducteurSecondaire) {
      if (!formData.prenomConducteur2 || !formData.nomConducteur2 || !formData.dateNaissanceConducteur2 || !formData.numeroPermis2) {
        return false;
      }
    }
    return true;
  };

  return (
    <Box sx={{ maxWidth: 800, margin: '0 auto', p: 3 }}>
      {/* En-tête */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Typography variant="h4" gutterBottom>
          {isFirstReservation ? 'Bienvenue ! Créez votre première réservation' : 'Finaliser votre réservation'}
        </Typography>
        <Typography variant="body1">
          {isFirstReservation 
            ? 'Veuillez remplir vos informations pour votre première réservation' 
            : 'Vos informations ont été pré-remplies à partir de votre dernière réservation'}
        </Typography>
      </Paper>

      {/* Message pour utilisateurs existants */}
      {!isFirstReservation && showEditButton && (
        <Alert 
          severity="info" 
          sx={{ mb: 3 }}
          action={
            <Button 
              color="inherit" 
              size="small" 
              onClick={() => {
                setWantsToEditInfo(true);
                setShowEditButton(false);
              }}
            >
              Modifier mes informations
            </Button>
          }
        >
          <Typography variant="body2">
            🎉 <strong>Bonjour {prefillData?.prenom} !</strong> Vos informations sont déjà remplies. 
            Vous pouvez directement passer à la confirmation ou les modifier si nécessaire.
          </Typography>
        </Alert>
      )}

      {/* Résumé des informations pré-remplies */}
      {!isFirstReservation && !wantsToEditInfo && prefillData && (
        <Paper elevation={1} sx={{ p: 3, mb: 3, bgcolor: 'success.50' }}>
          <Typography variant="h6" gutterBottom color="success.main">
            ✅ Informations confirmées
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>Nom complet:</strong> {prefillData.prenom} {prefillData.nom}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>Email:</strong> {prefillData.email}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>Téléphone:</strong> {prefillData.telephone}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>Adresse:</strong> {prefillData.ville}, {prefillData.codePostal}
              </Typography>
            </Grid>
          </Grid>
          <Button 
            variant="outlined" 
            size="small" 
            sx={{ mt: 2 }}
            onClick={() => {
              setWantsToEditInfo(true);
              setShowEditButton(false);
            }}
          >
            Modifier ces informations
                     </Button>
         </Paper>
       )}

      {/* Bouton de confirmation rapide pour utilisateurs existants */}
      {!isFirstReservation && !wantsToEditInfo && prefillData && (
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
            🚀 Prêt à confirmer ?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
            Vos informations sont déjà complètes. Cliquez sur confirmer pour finaliser votre réservation.
          </Typography>

          <Stack direction="row" spacing={2} justifyContent="center">
            <Button
              variant="outlined"
              onClick={onBack}
              disabled={loading}
            >
              Retour aux dates
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={() => onSubmit(formData)}
              disabled={loading || !isFormValid()}
              sx={{ minWidth: 200 }}
            >
              {loading ? <CircularProgress size={24} /> : 'Confirmer la réservation'}
            </Button>
          </Stack>
        </Paper>
      )}

      {/* Alerte de validation */}
      {showValidationAlert && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          onClose={() => setShowValidationAlert(false)}
        >
          {validationAlertMessage}
        </Alert>
      )}

      {/* Stepper - Affiché seulement si première réservation ou si l'utilisateur veut modifier */}
      {(isFirstReservation || wantsToEditInfo) && (
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={index}>
              <StepLabel
                StepIconComponent={({ active, completed }) => (
                  <Avatar
                    sx={{
                      bgcolor: completed ? 'success.main' : active ? 'primary.main' : 'grey.300',
                      color: 'white',
                      width: 40,
                      height: 40
                    }}
                  >
                    {completed ? <CheckCircle /> : step.icon}
                  </Avatar>
                )}
              >
                <Typography variant="h6">{step.label}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {step.description}
                </Typography>
              </StepLabel>
              
              <StepContent>
                <Box sx={{ py: 2 }}>
                  {renderStepContent(index)}
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Stack direction="row" spacing={2}>
                    <Button
                      variant="outlined"
                      onClick={handleBack}
                      disabled={loading}
                    >
                      {index === 0 ? 'Retour aux dates' : 'Précédent'}
                    </Button>
                    
                    {index === steps.length - 1 ? (
                      <Button
                        variant="contained"
                        onClick={handleSubmit}
                        disabled={loading || !isFormValid()}
                        size="large"
                      >
                        {loading ? 'Traitement...' : 'Confirmer la réservation'}
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={handleNext}
                        disabled={loading}
                      >
                        Suivant
                      </Button>
                    )}
                  </Stack>
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>
      </Paper>
      )}
    </Box>
  );
};

export default PersonalInfoForm; 