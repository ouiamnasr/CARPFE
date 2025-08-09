import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Box,
  Typography,
  Alert,
  Card,
  CardContent,
  Chip,
  Grid,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  Build as MaintenanceIcon,
  Block as BlockIcon,
  CheckCircle as AvailableIcon
} from '@mui/icons-material';
import CarImageCarousel from './CarImageCarousel';
import { getStatusColor } from '../../utils/statusUtils';

const CarStatusModal = ({ open, onClose, car, onStatusUpdate }) => {
  const [statut, setStatut] = useState(car?.status || car?.statut || 'disponible');
  const [dateDebut, setDateDebut] = useState(null);
  const [dateFin, setDateFin] = useState(null);
  const [raison, setRaison] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      // Validation
      if ((statut === 'maintenance' || statut === 'indisponible') && (!dateDebut || !dateFin)) {
        setError('Les dates de début et fin sont requises');
        return;
      }

      if (dateDebut && dateFin && dateDebut >= dateFin) {
        setError('La date de fin doit être après la date de début');
        return;
      }

      const statusData = {
        statut: statut,
        dateDebut: dateDebut ? dateDebut.toISOString() : null,
        dateFin: dateFin ? dateFin.toISOString() : null,
        raison
      };

      await onStatusUpdate(car._id, statusData);
      onClose();
    } catch (error) {
      setError(error.message || 'Erreur lors de la mise à jour du statut');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStatut(car?.status || car?.statut || 'disponible');
    setDateDebut(null);
    setDateFin(null);
    setRaison('');
    setError('');
    onClose();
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
    const periods = [];
    
    // Statut actuel
    const currentStatus = car?.status || car?.statut || 'disponible';
    periods.push({
      statut: currentStatus,
      type: 'actuel',
      dateDebut: null,
      dateFin: null,
      raison: `Statut actuel de la voiture`
    });

    // Maintenance
    if (car?.maintenanceInfo && (car.maintenanceInfo.dateDebut || car.maintenanceInfo.dateFin)) {
      periods.push({
        statut: 'maintenance',
        type: 'programmé',
        dateDebut: car.maintenanceInfo.dateDebut,
        dateFin: car.maintenanceInfo.dateFin,
        raison: car.maintenanceInfo.raison || 'Maintenance programmée'
      });
    }

    // Indisponibilité
    if (car?.indisponibiliteInfo && (car.indisponibiliteInfo.dateDebut || car.indisponibiliteInfo.dateFin)) {
      periods.push({
        statut: 'indisponible',
        type: 'programmé',
        dateDebut: car.indisponibiliteInfo.dateDebut,
        dateFin: car.indisponibiliteInfo.dateFin,
        raison: car.indisponibiliteInfo.raison || 'Période d\'indisponibilité'
      });
    }

    return periods;
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Modifier le statut de {car?.brand || car?.marque} {car?.model || car?.modele}
          </Typography>
          <Chip 
            label={car?.status || car?.statut || 'N/A'} 
            sx={{ 
              backgroundColor: getStatusColor(car?.status || car?.statut),
              color: 'white',
              fontWeight: 'bold'
            }}
          />
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Section gauche - Photos et informations */}
          <Grid item xs={12} md={6}>
            {/* Photos de la voiture */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📸 Photos de la voiture
                </Typography>
                <CarImageCarousel
                  images={car?.images || []}
                  variant="medium"
                  carName={`${car?.brand || car?.marque} ${car?.model || car?.modele}`}
                />
                {(!car?.images || car.images.length === 0) && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Aucune photo disponible pour cette voiture
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Liste des statuts et périodes */}
            <Card>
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
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  🔧 Modifier le statut
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <FormControl fullWidth>
                    <InputLabel>Nouveau Statut</InputLabel>
                    <Select
                      value={statut}
                      onChange={(e) => setStatut(e.target.value)}
                      label="Nouveau Statut"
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

                  {(statut === 'maintenance' || statut === 'indisponible') && (
                    <>
                      <Divider />
                      
                      <Alert severity="info" icon={<CalendarIcon />}>
                        <Typography variant="subtitle2" gutterBottom>
                          📅 Période de {statut === 'maintenance' ? 'maintenance' : 'indisponibilité'}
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
                          value={dateDebut ? dateDebut.toISOString().split('T')[0] : ''}
                          onChange={(e) => setDateDebut(e.target.value ? new Date(e.target.value) : null)}
                          InputLabelProps={{ shrink: true }}
                          inputProps={{ min: new Date().toISOString().split('T')[0] }}
                          helperText="À partir de cette date"
                        />
                        <TextField
                          fullWidth
                          type="date"
                          label="Date de fin"
                          value={dateFin ? dateFin.toISOString().split('T')[0] : ''}
                          onChange={(e) => setDateFin(e.target.value ? new Date(e.target.value) : null)}
                          InputLabelProps={{ shrink: true }}
                          inputProps={{ min: dateDebut ? dateDebut.toISOString().split('T')[0] : new Date().toISOString().split('T')[0] }}
                          helperText="Jusqu'à cette date"
                        />
                      </Box>

                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label={`Raison de ${statut === 'maintenance' ? 'la maintenance' : 'l\'indisponibilité'}`}
                        value={raison}
                        onChange={(e) => setRaison(e.target.value)}
                        placeholder={`Décrivez la raison ${statut === 'maintenance' ? 'de la maintenance (ex: révision, réparation...)' : 'de l\'indisponibilité (ex: accident, contrôle technique...)'}`}
                        helperText="Cette information sera visible dans l'historique"
                      />
                    </>
                  )}

                  {statut === 'disponible' && (
                    <Alert severity="success" icon={<AvailableIcon />}>
                      <Typography variant="subtitle2" gutterBottom>
                        ✅ Remise en service
                      </Typography>
                      <Typography variant="body2">
                        La voiture sera marquée comme disponible et toutes les restrictions actuelles seront supprimées. 
                        Les clients pourront à nouveau la réserver.
                      </Typography>
                    </Alert>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={loading} variant="outlined">
          Annuler
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={loading}
          sx={{ minWidth: 120 }}
        >
          {loading ? 'Mise à jour...' : 'Mettre à jour'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CarStatusModal; 