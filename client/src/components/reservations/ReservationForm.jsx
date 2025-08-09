import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  Chip,
  Card,
  CardContent,
  Grid,
  Stack,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import { createReservation, checkAvailability, clearAvailabilityCheck } from '../../features/reservations/reservationsSlice';
import { fetchCarReservations } from '../../features/reservations/reservationsSlice';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import EuroIcon from '@mui/icons-material/Euro';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import InfoIcon from '@mui/icons-material/Info';
import { safeISOString } from '../../utils/dateUtils';

const ReservationForm = ({ car, onReservationSuccess, onDateSelectionComplete, showDateSelection = true }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAvailable, reservations } = useSelector((state) => state.reservations);
  
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [totalPrice, setTotalPrice] = useState(0);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [localAvailability, setLocalAvailability] = useState(null);
  const [showAvailabilityInfo, setShowAvailabilityInfo] = useState(false);

  // Fonction pour recharger les périodes indisponibles
  const refreshUnavailableDates = () => {
    if (car?._id) {
      dispatch(fetchCarReservations(car._id)).then((action) => {
        if (action.payload && Array.isArray(action.payload)) {
          const reservationDates = action.payload.map((reservation, index) => ({
            id: `reservation-${reservation._id || index}`,
            start: dayjs(reservation.dateDebut || reservation.startDate),
            end: dayjs(reservation.dateFin || reservation.endDate),
            type: 'Réservation client',
            reason: 'Réservé par un autre client'
          }));
          
          const adminPeriods = getAdminRestrictedPeriods();
          const allPeriods = [...reservationDates, ...adminPeriods];
          const uniquePeriods = removeDuplicatePeriods(allPeriods);
          
          setUnavailableDates(uniquePeriods);
        } else {
          const adminPeriods = getAdminRestrictedPeriods();
          setUnavailableDates(adminPeriods);
        }
      }).catch((error) => {
        const adminPeriods = getAdminRestrictedPeriods();
        setUnavailableDates(adminPeriods);
      });
    }
  };

  // Charger les données au montage et quand la voiture change
  useEffect(() => {
    if (car?._id) {
      refreshUnavailableDates();
    } else if (car) {
      const adminPeriods = getAdminRestrictedPeriods();
      setUnavailableDates(adminPeriods);
    }
  }, [car?._id, dispatch]);

  // Fonction pour obtenir les périodes restreintes définies par l'admin
  const getAdminRestrictedPeriods = () => {
    if (!car) return [];
    
    const periods = [];
    
    // Période de réservation admin
    if (car.reservationInfo?.dateDebut && car.reservationInfo?.dateFin) {
      periods.push({
        id: `admin-reservation-${car._id}`,
        start: dayjs(car.reservationInfo.dateDebut),
        end: dayjs(car.reservationInfo.dateFin),
        type: 'Réservé',
        reason: car.reservationInfo.raison || 'Période réservée par l\'admin'
      });
    }
    
    // Période de maintenance
    if (car.maintenanceInfo?.dateDebut && car.maintenanceInfo?.dateFin) {
      periods.push({
        id: `admin-maintenance-${car._id}`,
        start: dayjs(car.maintenanceInfo.dateDebut),
        end: dayjs(car.maintenanceInfo.dateFin),
        type: 'Maintenance',
        reason: car.maintenanceInfo.raison || 'Maintenance programmée'
      });
    }
    
    // Période d'indisponibilité
    if (car.indisponibiliteInfo?.dateDebut && car.indisponibiliteInfo?.dateFin) {
      periods.push({
        id: `admin-indisponible-${car._id}`,
        start: dayjs(car.indisponibiliteInfo.dateDebut),
        end: dayjs(car.indisponibiliteInfo.dateFin),
        type: 'Indisponible',
        reason: car.indisponibiliteInfo.raison || 'Période indisponible'
      });
    }
    
    return periods;
  };

  // Fonction pour éliminer les doublons de périodes
  const removeDuplicatePeriods = (periods) => {
    const unique = [];
    const seen = new Set();
    
    for (const period of periods) {
      const key = `${period.start.format('YYYY-MM-DD')}-${period.end.format('YYYY-MM-DD')}-${period.type}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(period);
      }
    }
    
    return unique.sort((a, b) => a.start.valueOf() - b.start.valueOf());
  };

  useEffect(() => {
    // Calculer le prix total quand les dates changent
    if (startDate && endDate) {
      const days = endDate.diff(startDate, 'day') + 1;
      setTotalPrice(days * car.pricePerDay);
    } else {
      setTotalPrice(0);
    }
  }, [startDate, endDate, car.pricePerDay]);

  useEffect(() => {
    return () => {
      dispatch(clearAvailabilityCheck());
      setLocalAvailability(null);
    };
  }, [dispatch]);

  const handleStartDateChange = (date) => {
    setStartDate(date);
    setAvailabilityChecked(false);
    setLocalAvailability(null);
    if (endDate && date > endDate) {
      setEndDate(null);
    }
  };

  const handleEndDateChange = (date) => {
    setEndDate(date);
    setAvailabilityChecked(false);
    setLocalAvailability(null);
  };

  // NOUVELLE LOGIQUE : Permettre la sélection de dates même si la voiture a un statut restrictif
  const isDateDisabled = (date) => {
    // Empêcher la sélection de dates dans le passé
    const today = dayjs().startOf('day');
    if (date.isBefore(today, 'day')) {
      return true;
    }
    
    if (!unavailableDates || unavailableDates.length === 0) return false;
    
    // Vérifier seulement les conflits de dates, pas le statut global de la voiture
    return unavailableDates.some(period => {
      if (!period || !period.start || !period.end) return false;
      
      return (date.isAfter(period.start, 'day') && date.isBefore(period.end, 'day')) ||
             date.isSame(period.start, 'day') || 
             date.isSame(period.end, 'day');
    });
  };

  // Vérification locale des dates (fallback si serveur non disponible)
  const checkLocalAvailability = (startDate, endDate) => {
    if (!startDate || !endDate) return false;
    
    const start = startDate.startOf('day');
    const end = endDate.startOf('day');
    
    // Fonction pour vérifier si deux périodes se chevauchent
    const periodsOverlap = (start1, end1, start2, end2) => {
      return start1.isSameOrBefore(end2) && start2.isSameOrBefore(end1);
    };
    
    // Vérifier chaque période restreinte
    for (const period of unavailableDates) {
      const periodStart = period.start.startOf('day');
      const periodEnd = period.end.startOf('day');
      
      if (periodsOverlap(start, end, periodStart, periodEnd)) {
        return false; // Conflit détecté
      }
    }
    
    return true; // Aucun conflit
  };

  const handleCheckAvailability = async () => {
    if (startDate && endDate) {
      try {
        // Essayer d'abord l'API serveur
        const result = await dispatch(checkAvailability({
        carId: car._id,
        startDate: safeISOString(startDate),
        endDate: safeISOString(endDate),
      }));
        
        setAvailabilityChecked(true);
        setLocalAvailability(null); // Réinitialiser car on utilise l'API
        
        // Si l'API échoue, utiliser la vérification locale
        if (result.error) {
          throw new Error('API non disponible');
        }
      } catch (error) {
        console.log('Serveur non accessible, utilisation de la vérification locale');
        
        // Vérification locale des dates
        const localAvailability = checkLocalAvailability(startDate, endDate);
        
        // Mettre à jour l'état local directement
      setAvailabilityChecked(true);
        
                 // Mettre à jour l'état local avec le résultat
         setLocalAvailability(localAvailability);
         
         // Log pour debug
         if (localAvailability) {
           console.log('✅ Dates disponibles selon la vérification locale');
         } else {
           console.log('❌ Dates non disponibles selon la vérification locale');
         }
      }
    }
  };

  const handleDateSubmit = () => {
    if (onDateSelectionComplete) {
      onDateSelectionComplete(startDate, endDate, totalPrice);
    }
  };

  const handleSubmit = async () => {
    if (startDate && endDate && isAvailable) {
      const reservationData = {
        carId: car._id,
        startDate: safeISOString(startDate),
        endDate: safeISOString(endDate),
        totalPrice,
      };

      const result = await dispatch(createReservation(reservationData));
      if (!result.error) {
        if (onReservationSuccess) {
          onReservationSuccess(result.payload._id);
        } else {
        navigate('/mes-reservations');
        }
      }
    }
  };

  const getChipColor = (type) => {
    switch (type) {
      case 'available':
        return 'success';
      case 'unavailable':
        return 'error';
      case 'existing':
        return 'warning';
      default:
        return 'default';
    }
  };

  // NOUVELLE FONCTION : Vérifier si la voiture a un statut restrictif
  const hasRestrictiveStatus = () => {
    return car.statut === 'indisponible' || car.statut === 'réservé' || car.statut === 'maintenance';
  };

  // NOUVELLE FONCTION : Obtenir le message d'information sur le statut
  const getStatusInfoMessage = () => {
    if (!hasRestrictiveStatus()) return null;
    
    const statusMessages = {
      'indisponible': 'Cette voiture est actuellement marquée comme indisponible, mais vous pouvez choisir d\'autres dates si elles sont libres.',
      'réservé': 'Cette voiture est actuellement réservée, mais vous pouvez choisir d\'autres dates si elles sont libres.',
      'maintenance': 'Cette voiture est actuellement en maintenance, mais vous pouvez choisir d\'autres dates si elles sont libres.'
    };
    
    return statusMessages[car.statut] || 'Cette voiture a un statut restrictif, mais vous pouvez choisir d\'autres dates.';
  };

  if (!showDateSelection) {
    return (
      <Box sx={{ maxWidth: 600, margin: '0 auto' }}>
        {/* Affichage des périodes non disponibles seulement */}
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <EventBusyIcon color="warning" />
            Périodes non disponibles
            <Chip label="Réservations existantes" size="small" color="warning" variant="outlined" />
          </Typography>
          
          {unavailableDates.length > 0 ? (
            <>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Cette voiture est déjà réservée ou indisponible pendant {unavailableDates.length} période{unavailableDates.length > 1 ? 's' : ''}. 
                <strong>Évitez ces dates</strong> et choisissez d'autres créneaux pour votre réservation.
              </Typography>
              
              <Typography variant="caption" color="info.main" sx={{ mb: 2, display: 'block', fontStyle: 'italic' }}>
                💡 Ces dates se mettent à jour automatiquement quand de nouvelles réservations sont créées
              </Typography>
              
              <Stack spacing={2}>
                {unavailableDates.map((period, index) => {
                  const duration = period.end.diff(period.start, 'day') + 1;
                  return (
                    <Card key={period.id || `period-${index}`} sx={{ border: '1px solid', borderColor: 'grey.300' }}>
                      <CardContent sx={{ py: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Chip 
                            label={period.type} 
                            size="small" 
                            color={getChipColor(period.type)}
                            sx={{ fontWeight: 'bold' }}
                          />
                          <Chip 
                            label={`${duration} jour${duration > 1 ? 's' : ''}`} 
                            size="small" 
                            variant="outlined"
                            sx={{ fontWeight: 'bold' }}
                          />
                        </Box>
                        <Typography variant="body1" fontWeight="bold">
                          📅 Du {period.start.format('DD/MM/YYYY')} au {period.end.format('DD/MM/YYYY')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {period.reason}
                        </Typography>
                      </CardContent>
                    </Card>
                  );
                })}
              </Stack>
            </>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CheckCircleIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
              <Typography variant="h6" color="success.main">
                Aucune restriction !
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Cette voiture est disponible pour toutes les dates.
              </Typography>
            </Box>
          )}
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, margin: '0 auto' }}>
      {/* En-tête du formulaire */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <CalendarTodayIcon sx={{ fontSize: 40 }} />
          <Box>
            <Typography variant="h4" gutterBottom sx={{ mb: 1 }}>
              Réserver cette voiture
            </Typography>
            <Typography variant="body1">
              Sélectionnez vos dates et profitez de votre voyage !
      </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* NOUVEAU : Message d'information sur le statut restrictif */}
      {hasRestrictiveStatus() && (
        <Alert 
          severity="info" 
          sx={{ mb: 3 }}
          action={
            <Button 
              color="inherit" 
              size="small"
              onClick={() => setShowAvailabilityInfo(!showAvailabilityInfo)}
            >
              {showAvailabilityInfo ? 'Masquer' : 'Plus d\'info'}
            </Button>
          }
        >
          <Typography variant="body2">
            <InfoOutlinedIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            {getStatusInfoMessage()}
          </Typography>
          
          {showAvailabilityInfo && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Comment ça fonctionne :</strong>
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • Le statut actuel de la voiture indique sa disponibilité générale
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                • Vous pouvez choisir n'importe quelle date qui n'est pas dans les périodes rouges ci-dessous
              </Typography>
              <Typography variant="body2">
                • La vérification de disponibilité confirmera si vos dates sont vraiment libres
              </Typography>
            </Box>
          )}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Colonne de gauche - Sélection des dates */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, height: 'fit-content' }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EventAvailableIcon color="primary" />
              Choisir les dates
            </Typography>

            <Stack spacing={3}>
        <DatePicker
                label="📅 Date de début"
          value={startDate}
          onChange={handleStartDateChange}
          minDate={dayjs()}
          shouldDisableDate={isDateDisabled}
          disabled={loading}
          slotProps={{
            textField: {
              fullWidth: true,
                    variant: 'outlined',
                    helperText: 'Choisissez votre date de début'
            }
          }}
        />

        <DatePicker
                label="📅 Date de fin"
          value={endDate}
          onChange={handleEndDateChange}
          minDate={startDate || dayjs()}
          shouldDisableDate={isDateDisabled}
          disabled={!startDate || loading}
          slotProps={{
            textField: {
              fullWidth: true,
                    variant: 'outlined',
                    helperText: 'Choisissez votre date de fin'
            }
          }}
        />

              {/* Résumé de la réservation */}
      {startDate && endDate && (
                <Card sx={{ bgcolor: 'success.50', border: '1px solid', borderColor: 'success.200' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EuroIcon color="success" />
                      Résumé de votre réservation
                    </Typography>
                    <Stack spacing={1}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body1">Durée :</Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {endDate.diff(startDate, 'day') + 1} jour{endDate.diff(startDate, 'day') > 0 ? 's' : ''}
            </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body1">Prix par jour :</Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {car.pricePerDay}€
            </Typography>
                      </Box>
                      <Divider />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="h6" color="primary">Prix total :</Typography>
                        <Typography variant="h6" color="primary" fontWeight="bold">
                          {totalPrice}€
            </Typography>
          </Box>
                    </Stack>
                  </CardContent>
                </Card>
              )}

              {/* Boutons d'action */}
              {startDate && endDate && (
                <Stack spacing={2}>
          <Button
            variant="outlined"
                    size="large"
            onClick={handleCheckAvailability}
            disabled={loading}
                    sx={{ py: 1.5 }}
          >
            {loading ? <CircularProgress size={24} /> : 'Vérifier la disponibilité'}
          </Button>

          {availabilityChecked && (
            <Alert
                      severity={(localAvailability !== null ? localAvailability : isAvailable) ? 'success' : 'error'}
                      icon={(localAvailability !== null ? localAvailability : isAvailable) ? <CheckCircleIcon /> : <EventBusyIcon />}
                    >
                      {(localAvailability !== null ? localAvailability : isAvailable)
                        ? 'Parfait ! La voiture est disponible pour vos dates 🎉'
                        : 'Désolé, la voiture n\'est pas disponible pour ces dates 😞'}
                      {localAvailability !== null && (
                        <Typography variant="caption" display="block" sx={{ mt: 1, opacity: 0.8 }}>
                          ℹ️ Vérification locale (serveur non accessible)
                        </Typography>
                      )}
            </Alert>
          )}

                  {onDateSelectionComplete ? (
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handleDateSubmit}
                      disabled={loading || !(localAvailability !== null ? localAvailability : isAvailable)}
                      sx={{ py: 1.5, fontSize: '1.1rem' }}
                    >
                      📝 Continuer vers les informations personnelles
                    </Button>
                  ) : (
          <Button
            variant="contained"
                      size="large"
            onClick={handleSubmit}
                      disabled={loading || !(localAvailability !== null ? localAvailability : isAvailable)}
                      sx={{ py: 1.5, fontSize: '1.1rem' }}
          >
                      {loading ? <CircularProgress size={24} /> : '🚗 Réserver maintenant'}
          </Button>
                  )}
                </Stack>
              )}
            </Stack>
          </Paper>
        </Grid>

        {/* Colonne de droite - Périodes non disponibles */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, height: 'fit-content' }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EventBusyIcon color="warning" />
              Périodes non disponibles
              <Chip label="Réservations existantes" size="small" color="warning" variant="outlined" />
            </Typography>
            
            {unavailableDates.length > 0 ? (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Cette voiture est déjà réservée ou indisponible pendant {unavailableDates.length} période{unavailableDates.length > 1 ? 's' : ''}. 
                  <strong>Évitez ces dates</strong> et choisissez d'autres créneaux pour votre réservation.
                </Typography>
                
                <Typography variant="caption" color="info.main" sx={{ mb: 2, display: 'block', fontStyle: 'italic' }}>
                  💡 Ces dates se mettent à jour automatiquement quand de nouvelles réservations sont créées
                </Typography>
                
                <Stack spacing={2}>
                  {unavailableDates.map((period, index) => {
                    const duration = period.end.diff(period.start, 'day') + 1;
                    return (
                      <Card key={period.id || `grid-period-${index}`} sx={{ border: '1px solid', borderColor: 'grey.300' }}>
                        <CardContent sx={{ py: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Chip 
                              label={period.type} 
                              size="small" 
                              color={getChipColor(period.type)}
                              sx={{ fontWeight: 'bold' }}
                            />
                            <Chip 
                              label={`${duration} jour${duration > 1 ? 's' : ''}`} 
                              size="small" 
                              variant="outlined"
                              sx={{ fontWeight: 'bold' }}
                            />
                          </Box>
                          <Typography variant="body1" fontWeight="bold">
                            📅 Du {period.start.format('DD/MM/YYYY')} au {period.end.format('DD/MM/YYYY')}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {period.reason}
                          </Typography>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Stack>
              </>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <CheckCircleIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
                <Typography variant="h6" color="success.main">
                  Aucune restriction !
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Cette voiture est disponible pour toutes les dates.
                </Typography>
              </Box>
      )}
    </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReservationForm; 