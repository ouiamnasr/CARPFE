import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Paper,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Breadcrumbs,
  Link,
  Chip,
} from '@mui/material';
import { Home, DirectionsCar, Person, CheckCircle } from '@mui/icons-material';
import { fetchCarById } from '../features/cars/carsSlice';
import { createCompleteReservation, fetchUserReservations } from '../features/reservations/reservationsSlice';
import ReservationForm from '../components/reservations/ReservationForm';
import PersonalInfoForm from '../components/reservations/PersonalInfoForm';
import dayjs from 'dayjs';
import validationUtils from '../utils/validationUtils';

const ReservationPage = () => {
  const { carId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { selectedCar, loading: carLoading } = useSelector(state => state.cars);
  const { loading: reservationLoading, error: reservationError, userReservations } = useSelector(state => state.reservations);
  const { user, isAuthenticated } = useSelector(state => state.auth);
  
  const [currentStep, setCurrentStep] = useState('dates'); // 'dates' ou 'personal'
  const [reservationDetails, setReservationDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isFirstReservation, setIsFirstReservation] = useState(true);
  const [prefillData, setPrefillData] = useState(null);
  
  useEffect(() => {
    if (carId) {
      dispatch(fetchCarById(carId));
    }
  }, [carId, dispatch]);

  // Récupérer les réservations de l'utilisateur pour détecter s'il est nouveau
  useEffect(() => {
    if (isAuthenticated && user) {
      dispatch(fetchUserReservations());
    }
  }, [isAuthenticated, user, dispatch]);

  // Analyser les réservations pour déterminer si c'est un nouvel utilisateur
  useEffect(() => {
    if (userReservations && Array.isArray(userReservations)) {
      const hasReservations = userReservations.length > 0;
      setIsFirstReservation(!hasReservations);
      
      if (hasReservations) {
        // Prendre les informations de la dernière réservation (la plus récente)
        const lastReservation = [...userReservations]
          .sort((a, b) => new Date(b.createdAt || b.dateDebut) - new Date(a.createdAt || a.dateDebut))[0];
        
        if (lastReservation?.clientInfo) {
          setPrefillData(lastReservation.clientInfo);
        }
      } else {
        setPrefillData(null);
      }
    }
  }, [userReservations]);

  // Vérification d'authentification
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { 
        state: { 
          from: `/reservation/${carId}`,
          message: 'Vous devez être connecté pour faire une réservation' 
        }
      });
    }
  }, [isAuthenticated, navigate, carId]);

  const handleDateSelection = (startDate, endDate, totalPrice) => {
    setError(''); // Effacer l'erreur locale
    setReservationDetails({
      startDate,
      endDate, 
      totalPrice,
      startDateIso: startDate.format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
      endDateIso: endDate.format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
    });
    setCurrentStep('personal');
  };

  const handleBackToDates = () => {
    setError(''); // Effacer l'erreur locale
    setCurrentStep('dates');
  };

  // Fonction pour vérifier s'il y a des documents à uploader
  const hasDocumentsToUpload = (documents) => {
    return documents && (
      documents.permisRecto || documents.permisVerso ||
      documents.identiteRecto || documents.identiteVerso ||
      documents.permisRecto2 || documents.permisVerso2 ||
      documents.identiteRecto2 || documents.identiteVerso2
    );
  };

  // Fonction pour uploader les documents
  const uploadDocuments = async (reservationId, documents, hasConducteurSecondaire) => {
    const uploadFormData = new FormData();

    // Ajouter les documents du conducteur principal
    if (documents.permisRecto) {
      uploadFormData.append('licenseFront', documents.permisRecto);
    }
    if (documents.permisVerso) {
      uploadFormData.append('licenseBack', documents.permisVerso);
    }
    if (documents.identiteRecto) {
      uploadFormData.append('identityFront', documents.identiteRecto);
    }
    if (documents.identiteVerso) {
      uploadFormData.append('identityBack', documents.identiteVerso);
    }

    // Ajouter les documents du deuxième conducteur si nécessaire
    if (hasConducteurSecondaire) {
      if (documents.permisRecto2) {
        uploadFormData.append('licenseFront2', documents.permisRecto2);
      }
      if (documents.permisVerso2) {
        uploadFormData.append('licenseBack2', documents.permisVerso2);
      }
      if (documents.identiteRecto2) {
        uploadFormData.append('identityFront2', documents.identiteRecto2);
      }
      if (documents.identiteVerso2) {
        uploadFormData.append('identityBack2', documents.identiteVerso2);
      }
    }

    const token = localStorage.getItem('token');
    const response = await fetch(`/api/reservations/${reservationId}/upload-documents`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: uploadFormData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erreur lors de l\'upload des documents');
    }

    return await response.json();
  };

  const handleReservationSubmit = async (personalInfo) => {
    setError(''); // Effacer les erreurs précédentes
    
    if (!user) {
      setError('Vous devez être connecté pour effectuer une réservation');
      return;
    }
    
    try {
      // Préparer les données de réservation avec conversion sécurisée des dates
      const reservationData = {
        carId: selectedCar._id,
        dateDebut: reservationDetails.startDateIso,
        dateFin: reservationDetails.endDateIso,
        montantTotal: reservationDetails.totalPrice,
        clientInfo: {
          // Informations personnelles
          prenom: personalInfo.prenom?.trim() || '',
          nom: personalInfo.nom?.trim() || '',
          email: personalInfo.email?.trim() || '',
          telephone: personalInfo.telephone?.replace(/[\s.-]/g, '') || '',
          dateNaissance: validationUtils.safeISOString(personalInfo.dateNaissance),
          lieuNaissance: personalInfo.lieuNaissance?.trim() || '',
          nationalite: personalInfo.nationalite || 'Française',
          
          // Adresse
          adresse: personalInfo.adresse?.trim() || '',
          codePostal: personalInfo.codePostal?.trim() || '',
          ville: personalInfo.ville?.trim() || '',
          pays: personalInfo.pays || 'France',
          
          // Permis de conduire
          numeroPermis: personalInfo.numeroPermis?.trim() || '',
          dateObtentionPermis: validationUtils.safeISOString(personalInfo.dateObtentionPermis),
          categoriePermis: personalInfo.categoriePermis || 'B',
          lieuDelivrancePermis: personalInfo.lieuDelivrancePermis?.trim() || '',
          numeroPasseport: personalInfo.numeroPasseport?.trim() || '',
          
          // Informations de livraison
          livraisonType: personalInfo.livraisonType || 'agence',
          adresseLivraison: personalInfo.adresseLivraison?.trim() || '',
          codePostalLivraison: personalInfo.codePostalLivraison?.trim() || '',
          villeLivraison: personalInfo.villeLivraison?.trim() || '',
          paysLivraison: personalInfo.paysLivraison || 'France',
          heurePrefereetLivraison: personalInfo.heurePrefereetLivraison || '',
          instructionsLivraison: personalInfo.instructionsLivraison?.trim() || '',
          
          // Conducteur supplémentaire
          conducteurSecondaire: Boolean(personalInfo.conducteurSecondaire),
          prenomConducteur2: personalInfo.prenomConducteur2?.trim() || '',
          nomConducteur2: personalInfo.nomConducteur2?.trim() || '',
          dateNaissanceConducteur2: validationUtils.safeISOString(personalInfo.dateNaissanceConducteur2),
          numeroPermis2: personalInfo.numeroPermis2?.trim() || '',
          numeroPasseport2: personalInfo.numeroPasseport2?.trim() || '',
          dateObtentionPermis2: validationUtils.safeISOString(personalInfo.dateObtentionPermis2),
          categoriePermis2: personalInfo.categoriePermis2 || 'B',
          lieuDelivrancePermis2: personalInfo.lieuDelivrancePermis2?.trim() || '',
        }
      };

      // Validation côté client avant envoi
      const validationResult = validationUtils.validateReservationData(reservationData);
      if (!validationResult.isValid) {
        setError(`Erreurs de validation: ${validationResult.errors.join(', ')}`);
        setLoading(false);
        return;
      }
      
      // Créer la réservation
      setLoading(true);
      const result = await dispatch(createCompleteReservation(reservationData));
      
      if (result.error) {
        console.error('❌ [RESERVATION] Erreur création:', result.error);
        setError(result.error.message || 'Erreur lors de la création de la réservation');
        setLoading(false);
        return;
      }
      
      const reservationId = result.payload._id;
      
      // Vérifier s'il y a des documents à uploader
      const hasDocuments = hasDocumentsToUpload(personalInfo.documents);
      
      if (hasDocuments) {
        try {
          await uploadDocuments(reservationId, personalInfo.documents, personalInfo.conducteurSecondaire);
        } catch (uploadError) {
          console.error('❌ [RESERVATION] Erreur upload documents:', uploadError);
          // Ne pas bloquer la réservation si l'upload échoue
          setError('Réservation créée mais erreur lors de l\'upload des documents. Vous pouvez les envoyer plus tard.');
        }
      }
      
      // Rediriger vers la page de paiement
      setLoading(false);
      navigate(`/payment/${reservationId}`);
      
    } catch (error) {
      console.error('❌ [RESERVATION] Erreur générale:', error);
      setError(error.message || 'Erreur lors de la création de la réservation');
      setLoading(false);
    }
  };

  const getStepStatus = (step) => {
    if (step === 'dates' && currentStep === 'personal') return 'completed';
    if (step === currentStep) return 'active';
    return 'pending';
  };

  if (carLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (!selectedCar) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">
          Voiture non trouvée. Veuillez retourner à la liste des voitures.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          <Home sx={{ mr: 0.5 }} fontSize="inherit" />
          Accueil
        </Link>
        <Link
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => navigate('/voitures')}
        >
          <DirectionsCar sx={{ mr: 0.5 }} fontSize="inherit" />
          Voitures
        </Link>
        <Typography
          sx={{ display: 'flex', alignItems: 'center' }}
          color="text.primary"
        >
          <Person sx={{ mr: 0.5 }} fontSize="inherit" />
          Réservation
        </Typography>
      </Breadcrumbs>

      {/* Indicateur de progression */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          Réservation - {selectedCar.marque} {selectedCar.modele} ({selectedCar.annee})
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            icon={<DirectionsCar />}
            label="1. Sélection des dates"
            color={getStepStatus('dates') === 'completed' ? 'success' : 
                   getStepStatus('dates') === 'active' ? 'primary' : 'default'}
            variant={getStepStatus('dates') === 'active' ? 'filled' : 'outlined'}
          />
          
          <Chip
            icon={<Person />}
            label="2. Informations personnelles"
            color={getStepStatus('personal') === 'completed' ? 'success' : 
                   getStepStatus('personal') === 'active' ? 'primary' : 'default'}
            variant={getStepStatus('personal') === 'active' ? 'filled' : 'outlined'}
          />
          
          <Chip
            icon={<CheckCircle />}
            label="3. Confirmation"
            color="default"
            variant="outlined"
          />
        </Box>
      </Paper>

      {/* Affichage conditionnel du formulaire */}
      {currentStep === 'dates' && (
        <ReservationForm
          car={selectedCar}
          onDateSelectionComplete={handleDateSelection}
          showDateSelection={true}
        />
      )}

      {currentStep === 'personal' && (
        <PersonalInfoForm
          car={selectedCar}
          reservationDetails={reservationDetails}
          onSubmit={handleReservationSubmit}
          onBack={handleBackToDates}
          loading={loading || reservationLoading}
          isFirstReservation={isFirstReservation}
          prefillData={prefillData}
        />
      )}

      {/* Affichage des erreurs */}
      {(error || reservationError) && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error || reservationError}
        </Alert>
      )}
    </Container>
  );
};

export default ReservationPage; 