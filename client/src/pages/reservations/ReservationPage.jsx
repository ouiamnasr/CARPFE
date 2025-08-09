import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Divider,
  Chip,
  Stepper,
  Step,
  StepLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import SpeedIcon from '@mui/icons-material/Speed';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import EventSeatIcon from '@mui/icons-material/EventSeat';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import SettingsIcon from '@mui/icons-material/Settings';
import dayjs from 'dayjs';
import { fetchCarById } from '../../features/cars/carsSlice';
import { createReservation } from '../../features/reservations/reservationsSlice';
import { getStatusColor, getStatusText } from '../../utils/statusUtils';
import CarImageCarousel from '../../components/cars/CarImageCarousel';
import ReservationForm from '../../components/reservations/ReservationForm';

const ReservationPage = () => {
  const { carId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { selectedCar, loading: carLoading } = useSelector((state) => state.cars);

  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  
  // Données du formulaire client
  const [clientData, setClientData] = useState({
    firstName: user?.firstName || user?.prenom || '',
    lastName: user?.lastName || user?.nom || '',
    email: user?.email || '',
    phone: '',
    dateOfBirth: '',
    placeOfBirth: '',
    nationality: 'Française',
    address: '',
    city: '',
    postalCode: '',
    country: 'France',
    // Document d'identité
    identityDocument: {
      type: 'carte_identite',
      number: '',
      issuedDate: '',
      expiryDate: '',
      issuedBy: '',
      frontImage: null,
      backImage: null
    },
    // Permis de conduire
    drivingLicense: {
      hasSeparateLicense: false,
      number: '',
      issuedDate: '',
      expiryDate: '',
      category: 'B',
      issuedBy: '',
      frontImage: null,
      backImage: null
    },
    // Contact d'urgence
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    },
    notes: '',
  });

  useEffect(() => {
    if (carId) {
      dispatch(fetchCarById(carId));
    }
  }, [carId, dispatch]);

  const handleClientDataChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setClientData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setClientData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleFileUpload = (field, file) => {
    const [parent, child] = field.split('.');
    setClientData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [child]: file
      }
    }));
  };

  // Callback quand la réservation est créée avec succès depuis ReservationForm
  const handleReservationSuccess = (reservationId) => {
    navigate(`/payment/${reservationId}`);
  };

  // Callback pour passer aux informations personnelles
  const handleDateSelectionComplete = (startDate, endDate, totalPrice) => {
    setCurrentStep(1);
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    
    // Validation des données client
    if (!clientData.firstName || !clientData.lastName || !clientData.email || 
        !clientData.phone || !clientData.dateOfBirth || !clientData.address || 
        !clientData.city || !clientData.postalCode || !clientData.identityDocument.number ||
        !clientData.identityDocument.expiryDate) {
      setError('Veuillez remplir tous les champs obligatoires et télécharger vos documents');
      return;
    }

    // Validation spécifique pour le permis de conduire
    if (clientData.identityDocument.type !== 'permis') {
      if (!clientData.drivingLicense.number || !clientData.drivingLicense.expiryDate) {
        setError('Vous devez fournir les informations de votre permis de conduire');
        return;
      }
    }

    // Vérification de l'âge minimum (18 ans)
    const birthDate = new Date(clientData.dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    if (age < 18 || (age === 18 && today < new Date(birthDate.setFullYear(birthDate.getFullYear() + 18)))) {
      setError('Vous devez avoir au moins 18 ans pour louer une voiture');
      return;
    }

    // Cette partie sera gérée par ReservationForm
    setError('');
  };

  const handleBackToDateSelection = () => {
    setCurrentStep(0);
    setError('');
  };

  if (carLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!selectedCar) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 4 }}>
          Voiture non trouvée
        </Alert>
      </Container>
    );
  }

  const steps = ['Sélection des dates', 'Informations personnelles', 'Paiement'];

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Réserver une voiture
        </Typography>

        {/* Stepper */}
        <Stepper activeStep={currentStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={4}>
          {/* Car Details */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box sx={{ height: 300, position: 'relative', mb: 3 }}>
                  <CarImageCarousel 
                    images={selectedCar.images || []}
                    variant="large"
                    carName={`${selectedCar.brand} ${selectedCar.model}`}
                    autoPlay={true}
                    autoPlayDelay={4000}
                    sx={{ height: '100%', pb: 0 }}
                  />
                </Box>

                <Typography variant="h5" gutterBottom>
                  {selectedCar.brand} {selectedCar.model} ({selectedCar.year})
                </Typography>
                
                <Box sx={{ mb: 3 }}>
                  <Chip
                    label={getStatusText(selectedCar.status)}
                    size="medium"
                    sx={{
                      backgroundColor: getStatusColor(selectedCar.status),
                      color: 'white',
                      fontWeight: 'bold',
                      mb: 1
                    }}
                  />
                  <Typography variant="h5" color="primary" sx={{ mt: 1 }}>
                    {selectedCar.pricePerDay}€ / jour
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Caractéristiques principales */}
                <Typography variant="h6" gutterBottom>
                  Caractéristiques principales
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <DirectionsCarIcon sx={{ mr: 1, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Catégorie
                        </Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {selectedCar.category?.name || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <SpeedIcon sx={{ mr: 1, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Transmission
                        </Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {selectedCar.transmission || selectedCar.transmission}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocalGasStationIcon sx={{ mr: 1, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Carburant
                        </Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {selectedCar.fuelType || selectedCar.carburant}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <EventSeatIcon sx={{ mr: 1, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Sièges
                        </Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {selectedCar.seats || 5}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <ColorLensIcon sx={{ mr: 1, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Couleur
                        </Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {selectedCar.color || selectedCar.couleur}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Formulaires selon l'étape */}
          <Grid item xs={12} md={6}>
            {currentStep === 0 && (
              <ReservationForm 
                car={selectedCar}
                onReservationSuccess={handleReservationSuccess}
                onDateSelectionComplete={handleDateSelectionComplete}
              />
            )}

            {currentStep === 1 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Vos informations personnelles
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Veuillez remplir toutes les informations obligatoires pour finaliser votre réservation.
                  </Typography>
                  


                  <Box component="form" onSubmit={handleFinalSubmit} sx={{ mt: 2 }}>
                    <Grid container spacing={3}>
                      {/* SECTION: Informations personnelles */}
                      <Grid item xs={12}>
                        <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                          📋 Informations personnelles
                        </Typography>
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Prénom *"
                          value={clientData.firstName}
                          onChange={(e) => handleClientDataChange('firstName', e.target.value)}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Nom *"
                          value={clientData.lastName}
                          onChange={(e) => handleClientDataChange('lastName', e.target.value)}
                          required
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Email *"
                          type="email"
                          value={clientData.email}
                          onChange={(e) => handleClientDataChange('email', e.target.value)}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Téléphone *"
                          value={clientData.phone}
                          onChange={(e) => handleClientDataChange('phone', e.target.value)}
                          required
                        />
                      </Grid>

                      <Grid item xs={12} sx={{ display: 'flex', gap: 2, mt: 2 }}>
                        <Button
                          variant="outlined"
                          onClick={handleBackToDateSelection}
                          sx={{ flex: 1 }}
                        >
                          Retour aux dates
                        </Button>
                        <Button
                          type="submit"
                          variant="contained"
                          size="large"
                          sx={{ flex: 2 }}
                        >
                          Procéder au paiement
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </Container>
    </LocalizationProvider>
  );
};

export default ReservationPage; 