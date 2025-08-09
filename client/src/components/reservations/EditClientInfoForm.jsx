import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Box,
  Typography,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  Person,
  Home,
  DriveEta,
  LocalShipping,
  ExpandMore,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { reservationService } from '../../services/api.service';

import { safeISOString } from '../../utils/dateUtils';
import { NATIONALITIES, getPhoneCodeByNationality, formatPhoneByCountry, getPostalCodeFormatByNationality } from '../../config/constants';

const EditClientInfoForm = ({ 
  open, 
  onClose, 
  reservation, 
  onSuccess 
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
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
    
    // Livraison
    livraisonType: 'agence',
    adresseLivraison: '',
    codePostalLivraison: '',
    villeLivraison: '',
    paysLivraison: 'France',
    heurePrefereetLivraison: '',
    instructionsLivraison: '',
    

  });

  const [errors, setErrors] = useState({});

  const steps = [
    { label: 'Informations personnelles', icon: Person },
    { label: 'Adresse', icon: Home },
    { label: 'Permis de conduire', icon: DriveEta },
    { label: 'Livraison', icon: LocalShipping },
  ];

  useEffect(() => {
    if (reservation && reservation.clientInfo) {
      const clientInfo = reservation.clientInfo;
      setFormData({
        prenom: clientInfo.prenom || '',
        nom: clientInfo.nom || '',
        email: clientInfo.email || '',
        telephone: clientInfo.telephone || '',
        dateNaissance: clientInfo.dateNaissance ? dayjs(clientInfo.dateNaissance) : null,
        lieuNaissance: clientInfo.lieuNaissance || '',
        nationalite: clientInfo.nationalite || 'Française',
        
        adresse: clientInfo.adresse || '',
        codePostal: clientInfo.codePostal || '',
        ville: clientInfo.ville || '',
        pays: clientInfo.pays || 'France',
        
        numeroPermis: clientInfo.numeroPermis || '',
        dateObtentionPermis: clientInfo.dateObtentionPermis ? dayjs(clientInfo.dateObtentionPermis) : null,
        categoriePermis: clientInfo.categoriePermis || 'B',
        lieuDelivrancePermis: clientInfo.lieuDelivrancePermis || '',
        
        livraisonType: clientInfo.livraisonType || 'agence',
        adresseLivraison: clientInfo.adresseLivraison || '',
        codePostalLivraison: clientInfo.codePostalLivraison || '',
        villeLivraison: clientInfo.villeLivraison || '',
        paysLivraison: clientInfo.paysLivraison || 'France',
        heurePrefereetLivraison: clientInfo.heurePrefereetLivraison || '',
        instructionsLivraison: clientInfo.instructionsLivraison || '',
        

      });
    }
  }, [reservation]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Effacer l'erreur si le champ est maintenant valide
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateStep = (stepIndex) => {
    const newErrors = {};
    
    switch (stepIndex) {
      case 0: // Informations personnelles
        if (!formData.prenom.trim()) newErrors.prenom = 'Le prénom est requis';
        if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
        if (!formData.email.trim()) newErrors.email = 'L\'email est requis';
        if (!formData.telephone.trim()) newErrors.telephone = 'Le téléphone est requis';
        if (!formData.dateNaissance) newErrors.dateNaissance = 'La date de naissance est requise';
        if (!formData.lieuNaissance.trim()) newErrors.lieuNaissance = 'Le lieu de naissance est requis';
        break;
        
      case 1: // Adresse
        if (!formData.adresse.trim()) newErrors.adresse = 'L\'adresse est requise';
        if (!formData.codePostal.trim()) newErrors.codePostal = 'Le code postal est requis';
        if (!formData.ville.trim()) newErrors.ville = 'La ville est requise';
        break;
        
      case 2: // Permis de conduire
        if (!formData.numeroPermis.trim()) newErrors.numeroPermis = 'Le numéro de permis est requis';
        if (!formData.dateObtentionPermis) newErrors.dateObtentionPermis = 'La date d\'obtention du permis est requise';
        if (!formData.lieuDelivrancePermis.trim()) newErrors.lieuDelivrancePermis = 'Le lieu de délivrance du permis est requis';
        break;
        
      case 3: // Livraison
        if (formData.livraisonType === 'domicile') {
          if (!formData.adresseLivraison.trim()) newErrors.adresseLivraison = 'L\'adresse de livraison est requise';
          if (!formData.codePostalLivraison.trim()) newErrors.codePostalLivraison = 'Le code postal de livraison est requis';
          if (!formData.villeLivraison.trim()) newErrors.villeLivraison = 'La ville de livraison est requise';
        }
        break;
        
      case 4: // Livraison
        if (formData.livraisonType !== 'agence') {
          if (!formData.adresseLivraison) newErrors.adresseLivraison = 'Adresse de livraison requise';
          if (!formData.codePostalLivraison) newErrors.codePostalLivraison = 'Code postal requis';
          if (!formData.villeLivraison) newErrors.villeLivraison = 'Ville requise';
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    
    setLoading(true);
    setError('');
    
    try {
      const clientInfoData = {
        ...formData,
        dateNaissance: formData.dateNaissance ? safeISOString(formData.dateNaissance) : null,
        dateObtentionPermis: formData.dateObtentionPermis ? safeISOString(formData.dateObtentionPermis) : null,
        dateNaissanceConducteur2: formData.dateNaissanceConducteur2 ? safeISOString(formData.dateNaissanceConducteur2) : null,
        dateObtentionPermisConducteur2: formData.dateObtentionPermisConducteur2 ? safeISOString(formData.dateObtentionPermisConducteur2) : null,
      };
      
      const response = await reservationService.updateReservationClientInfo(reservation._id, clientInfoData);
      
      if (response.success) {
        onSuccess();
        onClose();
      } else {
        setError(response.message || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      setError('Erreur lors de la mise à jour des informations');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Informations personnelles
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Prénom *"
                  value={formData.prenom}
                  onChange={(e) => handleInputChange('prenom', e.target.value)}
                  error={!!errors.prenom}
                  helperText={errors.prenom}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Nom *"
                  value={formData.nom}
                  onChange={(e) => handleInputChange('nom', e.target.value)}
                  error={!!errors.nom}
                  helperText={errors.nom}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email *"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  error={!!errors.email}
                  helperText={errors.email}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={`Téléphone * ${getPhoneCodeByNationality(formData.nationalite) ? `(${getPhoneCodeByNationality(formData.nationalite)})` : ''}`}
                  value={formData.telephone}
                  onChange={(e) => {
                    let phoneValue = e.target.value;
                    
                    // Si l'utilisateur tape un numéro sans code pays, l'ajouter automatiquement
                    if (phoneValue && !phoneValue.startsWith('+') && getPhoneCodeByNationality(formData.nationalite)) {
                      phoneValue = formatPhoneByCountry(phoneValue, formData.nationalite);
                    }
                    
                    handleInputChange('telephone', phoneValue);
                  }}
                  error={!!errors.telephone}
                  helperText={errors.telephone || `Format: ${getPhoneCodeByNationality(formData.nationalite) || ''} X XX XX XX XX`}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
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
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Lieu de naissance *"
                  value={formData.lieuNaissance}
                  onChange={(e) => handleInputChange('lieuNaissance', e.target.value)}
                  error={!!errors.lieuNaissance}
                  helperText={errors.lieuNaissance}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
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
          </Box>
        );
        
      case 1:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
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
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={`Code postal * ${getPostalCodeFormatByNationality(formData.nationalite) ? `(${getPostalCodeFormatByNationality(formData.nationalite).example})` : ''}`}
                  value={formData.codePostal}
                  onChange={(e) => handleInputChange('codePostal', e.target.value)}
                  error={!!errors.codePostal}
                  helperText={errors.codePostal || `Format: ${getPostalCodeFormatByNationality(formData.nationalite)?.description || '5 chiffres'}`}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Ville *"
                  value={formData.ville}
                  onChange={(e) => handleInputChange('ville', e.target.value)}
                  error={!!errors.ville}
                  helperText={errors.ville}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Pays</InputLabel>
                  <Select
                    value={formData.pays}
                    onChange={(e) => handleInputChange('pays', e.target.value)}
                    label="Pays"
                  >
                    <MenuItem value="France">France</MenuItem>
                    <MenuItem value="Allemagne">Allemagne</MenuItem>
                    <MenuItem value="Espagne">Espagne</MenuItem>
                    <MenuItem value="Italie">Italie</MenuItem>
                    <MenuItem value="Autre">Autre</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        );
        
      case 2:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Permis de conduire
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Numéro de permis *"
                  value={formData.numeroPermis}
                  onChange={(e) => handleInputChange('numeroPermis', e.target.value)}
                  error={!!errors.numeroPermis}
                  helperText={errors.numeroPermis}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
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
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Catégorie</InputLabel>
                  <Select
                    value={formData.categoriePermis}
                    onChange={(e) => handleInputChange('categoriePermis', e.target.value)}
                    label="Catégorie"
                  >
                    <MenuItem value="B">B (Voiture)</MenuItem>
                    <MenuItem value="A">A (Moto)</MenuItem>
                    <MenuItem value="C">C (Poids lourd)</MenuItem>
                    <MenuItem value="D">D (Transport en commun)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Lieu de délivrance *"
                  value={formData.lieuDelivrancePermis}
                  onChange={(e) => handleInputChange('lieuDelivrancePermis', e.target.value)}
                  error={!!errors.lieuDelivrancePermis}
                  helperText={errors.lieuDelivrancePermis}
                />
              </Grid>
            </Grid>
          </Box>
        );
        
      case 3:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Informations de livraison
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Type de livraison</InputLabel>
                  <Select
                    value={formData.livraisonType}
                    onChange={(e) => handleInputChange('livraisonType', e.target.value)}
                    label="Type de livraison"
                  >
                    <MenuItem value="agence">Récupération en agence</MenuItem>
                    <MenuItem value="domicile">Livraison à domicile</MenuItem>
                    <MenuItem value="aeroport">Livraison à l'aéroport</MenuItem>
                    <MenuItem value="gare">Livraison à la gare</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              {formData.livraisonType === 'domicile' && (
                <>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Adresse de livraison *"
                      value={formData.adresseLivraison}
                      onChange={(e) => handleInputChange('adresseLivraison', e.target.value)}
                      error={!!errors.adresseLivraison}
                      helperText={errors.adresseLivraison}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={`Code postal de livraison * ${getPostalCodeFormatByNationality(formData.nationalite) ? `(${getPostalCodeFormatByNationality(formData.nationalite).example})` : ''}`}
                      value={formData.codePostalLivraison}
                      onChange={(e) => handleInputChange('codePostalLivraison', e.target.value)}
                      error={!!errors.codePostalLivraison}
                      helperText={errors.codePostalLivraison || `Format: ${getPostalCodeFormatByNationality(formData.nationalite)?.description || '5 chiffres'}`}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Ville de livraison *"
                      value={formData.villeLivraison}
                      onChange={(e) => handleInputChange('villeLivraison', e.target.value)}
                      error={!!errors.villeLivraison}
                      helperText={errors.villeLivraison}
                    />
                  </Grid>
                </>
              )}
              
              <Grid item xs={12} sm={6}>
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
                  multiline
                  rows={3}
                  value={formData.instructionsLivraison}
                  onChange={(e) => handleInputChange('instructionsLivraison', e.target.value)}
                  placeholder="Instructions particulières pour la livraison..."
                />
              </Grid>
            </Grid>
          </Box>
        );
        
      case 4:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Livraison
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Les informations de livraison ont été configurées à l'étape précédente.
                </Typography>
              </Grid>
            </Grid>
          </Box>
        );
        
      default:
        return null;
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        scroll="body"
      >
        <DialogTitle>
          <Typography variant="h5">
            Modifier les informations de réservation
          </Typography>
          <Typography variant="subtitle2" color="text.secondary">
            Réservation #{reservation?._id?.slice(-6)}
          </Typography>
        </DialogTitle>
        
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Stepper activeStep={currentStep} sx={{ mb: 3 }}>
            {steps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel
                  icon={React.createElement(step.icon)}
                  optional={index === steps.length - 1 ? (
                    <Typography variant="caption">Dernière étape</Typography>
                  ) : null}
                >
                  {step.label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
          
          {renderStepContent(currentStep)}
        </DialogContent>
        
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={onClose} 
            disabled={loading}
          >
            Annuler
          </Button>
          
          <Box sx={{ flex: 1 }} />
          
          {currentStep > 0 && (
            <Button 
              onClick={handleBack}
              disabled={loading}
            >
              Précédent
            </Button>
          )}
          
          {currentStep < steps.length - 1 ? (
            <Button 
              onClick={handleNext}
              variant="contained"
              disabled={loading}
            >
              Suivant
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit}
              variant="contained"
              disabled={loading}
            >
              {loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                'Enregistrer'
              )}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default EditClientInfoForm; 