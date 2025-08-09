import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Stack,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Divider,
  Avatar,
  Chip,
  Paper,
} from '@mui/material';
import {
  Person,
  CalendarToday,
  Speed,
  CheckCircle,
  Group,
  Edit,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { createCompleteReservation } from '../../features/reservations/reservationsSlice';
import { safeISOString } from '../../utils/dateUtils';

const QuickReservationForm = ({ 
  car, 
  clientProfile, 
  onSuccess, 
  onCancel 
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.reservations);

  const [formData, setFormData] = useState({
    dateDebut: null,
    dateFin: null,
    modifierConducteur2: false,
    
    // Informations du 2ème conducteur (modifiables)
    conducteurSecondaire: clientProfile?.clientInfo?.conducteurSecondaire || false,
    prenomConducteur2: clientProfile?.clientInfo?.prenomConducteur2 || '',
    nomConducteur2: clientProfile?.clientInfo?.nomConducteur2 || '',
    telephoneConducteur2: clientProfile?.clientInfo?.telephoneConducteur2 || '',
    numeroPermis2: clientProfile?.clientInfo?.numeroPermis2 || '',
  });

  const [errors, setErrors] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (formData.dateDebut && formData.dateFin && car?.pricePerDay) {
      const days = dayjs(formData.dateFin).diff(dayjs(formData.dateDebut), 'day') + 1;
      setDuration(days);
      
      let price = days * car.pricePerDay;
      
      // Ajouter le coût du conducteur supplémentaire
      if (formData.conducteurSecondaire) {
        price += days * 20; // 20€/jour pour le conducteur supplémentaire
      }
      
      setTotalPrice(price);
    }
  }, [formData.dateDebut, formData.dateFin, formData.conducteurSecondaire, car?.pricePerDay]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Effacer l'erreur si elle existe
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.dateDebut) newErrors.dateDebut = 'Date de début requise';
    if (!formData.dateFin) newErrors.dateFin = 'Date de fin requise';
    if (formData.dateDebut && formData.dateFin && dayjs(formData.dateDebut).isAfter(dayjs(formData.dateFin))) {
      newErrors.dateFin = 'La date de fin doit être après la date de début';
    }

    // Validation du conducteur supplémentaire si modifié
    if (formData.modifierConducteur2 && formData.conducteurSecondaire) {
      if (!formData.prenomConducteur2) newErrors.prenomConducteur2 = 'Prénom requis';
      if (!formData.nomConducteur2) newErrors.nomConducteur2 = 'Nom requis';
      if (!formData.telephoneConducteur2) newErrors.telephoneConducteur2 = 'Téléphone requis';
      if (!formData.numeroPermis2) newErrors.numeroPermis2 = 'Numéro de permis requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      // Préparer les données de réservation en utilisant le profil existant
      const reservationData = {
        carId: car._id,
      dateDebut: safeISOString(formData.dateDebut),
      dateFin: safeISOString(formData.dateFin),
        montantTotal: totalPrice,
        clientInfo: {
          // Réutiliser toutes les informations du profil
          ...clientProfile.clientInfo,
          
          // Mettre à jour les informations du conducteur supplémentaire si modifiées
          conducteurSecondaire: formData.conducteurSecondaire,
          prenomConducteur2: formData.modifierConducteur2 ? formData.prenomConducteur2 : clientProfile.clientInfo.prenomConducteur2,
          nomConducteur2: formData.modifierConducteur2 ? formData.nomConducteur2 : clientProfile.clientInfo.nomConducteur2,
          telephoneConducteur2: formData.modifierConducteur2 ? formData.telephoneConducteur2 : clientProfile.clientInfo.telephoneConducteur2,
          numeroPermis2: formData.modifierConducteur2 ? formData.numeroPermis2 : clientProfile.clientInfo.numeroPermis2,
        }
      };

      console.log('🚀 Réservation rapide avec profil existant:', reservationData);

      const result = await dispatch(createCompleteReservation(reservationData));
      
      if (!result.error) {
        // Mettre à jour le profil avec usage
        const profiles = JSON.parse(localStorage.getItem('clientProfiles') || '[]');
        const profileIndex = profiles.findIndex(p => p.id === clientProfile.id);
        if (profileIndex !== -1) {
          profiles[profileIndex].usageCount += 1;
          profiles[profileIndex].lastUsed = safeISOString(new Date());
          localStorage.setItem('clientProfiles', JSON.stringify(profiles));
        }

        navigate(`/reservation-confirmation/${result.payload._id}`);
      }
    } catch (error) {
      console.error('Erreur lors de la réservation rapide:', error);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ maxWidth: 800, margin: '0 auto', p: 3 }}>
        {/* En-tête avec profil client */}
        <Paper elevation={2} sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)', color: 'white' }}>
          <Typography variant="h4" gutterBottom>
            🚀 Réservation Express
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Profil client reconnu - Processus simplifié !
          </Typography>
          
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: 'white', color: 'primary.main' }}>
              <Person />
            </Avatar>
            <Box>
              <Typography variant="h6">
                {clientProfile?.clientInfo?.prenom} {clientProfile?.clientInfo?.nom}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {clientProfile?.clientInfo?.email} • Utilisé {clientProfile?.usageCount} fois
              </Typography>
            </Box>
          </Stack>
        </Paper>

        {/* Véhicule sélectionné */}
        <Card elevation={2} sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Speed color="primary" />
              Véhicule sélectionné
            </Typography>
            <Typography variant="h5" color="primary">
              {car?.marque} {car?.modele} ({car?.annee})
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {car?.pricePerDay}€/jour
            </Typography>
          </CardContent>
        </Card>

        {/* Formulaire simplifié */}
        <Card elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CalendarToday color="primary" />
              Sélection des dates (seulement 3 champs à remplir !)
            </Typography>

            <Grid container spacing={3} sx={{ mt: 1 }}>
              {/* Dates */}
              <Grid item xs={12} md={6}>
                <DatePicker
                  label="Date de début *"
                  value={formData.dateDebut}
                  onChange={(date) => handleInputChange('dateDebut', date)}
                  minDate={dayjs()}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.dateDebut,
                      helperText: errors.dateDebut
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <DatePicker
                  label="Date de fin *"
                  value={formData.dateFin}
                  onChange={(date) => handleInputChange('dateFin', date)}
                  minDate={formData.dateDebut || dayjs()}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.dateFin,
                      helperText: errors.dateFin
                    }
                  }}
                />
              </Grid>

              {/* Conducteur supplémentaire */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Group color="primary" />
                  Conducteur supplémentaire (+20€/jour)
                </Typography>

                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.conducteurSecondaire}
                      onChange={(e) => handleInputChange('conducteurSecondaire', e.target.checked)}
                    />
                  }
                  label="Ajouter un conducteur supplémentaire"
                />

                {formData.conducteurSecondaire && (
                  <Box sx={{ mt: 2 }}>
                    {clientProfile?.clientInfo?.conducteurSecondaire ? (
                      <Alert severity="info" sx={{ mb: 2 }}>
                        <Typography variant="body2">
                          <strong>Conducteur enregistré :</strong> {clientProfile.clientInfo.prenomConducteur2} {clientProfile.clientInfo.nomConducteur2}
                          <br />
                          <Button
                            size="small"
                            startIcon={<Edit />}
                            onClick={() => handleInputChange('modifierConducteur2', !formData.modifierConducteur2)}
                            sx={{ mt: 1 }}
                          >
                            {formData.modifierConducteur2 ? 'Garder les infos' : 'Modifier les informations'}
                          </Button>
                        </Typography>
                      </Alert>
                    ) : (
                      <Alert severity="warning" sx={{ mb: 2 }}>
                        <Typography variant="body2">
                          Aucun conducteur supplémentaire enregistré. Veuillez remplir les informations ci-dessous.
                        </Typography>
                      </Alert>
                    )}

                    {(formData.modifierConducteur2 || !clientProfile?.clientInfo?.conducteurSecondaire) && (
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Prénom *"
                            value={formData.prenomConducteur2}
                            onChange={(e) => handleInputChange('prenomConducteur2', e.target.value)}
                            error={!!errors.prenomConducteur2}
                            helperText={errors.prenomConducteur2}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Nom *"
                            value={formData.nomConducteur2}
                            onChange={(e) => handleInputChange('nomConducteur2', e.target.value)}
                            error={!!errors.nomConducteur2}
                            helperText={errors.nomConducteur2}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Téléphone *"
                            value={formData.telephoneConducteur2}
                            onChange={(e) => handleInputChange('telephoneConducteur2', e.target.value)}
                            error={!!errors.telephoneConducteur2}
                            helperText={errors.telephoneConducteur2}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Numéro de permis *"
                            value={formData.numeroPermis2}
                            onChange={(e) => handleInputChange('numeroPermis2', e.target.value)}
                            error={!!errors.numeroPermis2}
                            helperText={errors.numeroPermis2}
                          />
                        </Grid>
                      </Grid>
                    )}
                  </Box>
                )}
              </Grid>
            </Grid>

            {/* Récapitulatif */}
            {duration > 0 && (
              <Alert severity="success" sx={{ mt: 3 }}>
                <Typography variant="body1">
                  <strong>📋 Récapitulatif :</strong><br/>
                  • Durée : {duration} jour{duration > 1 ? 's' : ''}<br/>
                  • Prix total : <strong>{totalPrice}€</strong><br/>
                  • Toutes vos autres informations sont pré-remplies ! 🎉
                </Typography>
              </Alert>
            )}

            {/* Actions */}
            <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
              <Button variant="outlined" onClick={onCancel} disabled={loading}>
                Annuler
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading || !formData.dateDebut || !formData.dateFin}
                size="large"
                startIcon={<CheckCircle />}
              >
                {loading ? 'Création...' : '🚀 Confirmer la réservation express'}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </LocalizationProvider>
  );
};

export default QuickReservationForm; 