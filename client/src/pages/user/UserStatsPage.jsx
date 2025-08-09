import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  CircularProgress,
  Alert,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Chip,
} from '@mui/material';
import {
  TrendingUp,
  DirectionsCar,
  Euro,
  CalendarToday,
  Speed,
  Star,
  Timeline,
  Assessment,
} from '@mui/icons-material';
import { format, parseISO, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { statsService } from '../../services/api.service';
import { getStatusColorMUI } from '../../utils/statusUtils';

const UserStatsPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalReservations: 0,
    totalSpent: 0,
    averageRentalDuration: 0,
    favoriteCarBrand: '',
    totalDaysRented: 0,
    monthlyStats: [],
    recentReservations: [],
    carCategories: [],
  });

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      setLoading(true);
      const response = await statsService.getUserDetailedStats();
      if (response?.data?.success) {
        setStats(response.data.data);
      } else {
        setError('Erreur lors du chargement des statistiques');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur lors du chargement des statistiques');
      // Données de démonstration en cas d'erreur
      setStats({
        totalReservations: 8,
        totalSpent: 1250,
        averageRentalDuration: 3.5,
        favoriteCarBrand: 'Toyota',
        totalDaysRented: 28,
        monthlyStats: [
          { month: 'Jan', reservations: 2, spent: 280 },
          { month: 'Fév', reservations: 1, spent: 150 },
          { month: 'Mar', reservations: 3, spent: 420 },
          { month: 'Avr', reservations: 2, spent: 400 },
        ],
        recentReservations: [
          {
            carBrand: 'Toyota',
            carModel: 'Corolla',
            startDate: '2024-01-15',
            endDate: '2024-01-18',
            price: 150,
            status: 'terminée'
          },
          {
            carBrand: 'Renault',
            carModel: 'Clio',
            startDate: '2024-01-10',
            endDate: '2024-01-12',
            price: 100,
            status: 'terminée'
          },
        ],
        carCategories: [
          { category: 'Économique', count: 4 },
          { category: 'Compacte', count: 3 },
          { category: 'SUV', count: 1 },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return getStatusColorMUI(status);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Mes Statistiques
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Découvrez vos habitudes de location et votre historique détaillé
      </Typography>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistiques principales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DirectionsCar sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Réservations</Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {stats.totalReservations}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total des réservations
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Euro sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="h6">Dépenses</Typography>
              </Box>
              <Typography variant="h4" color="success.main">
                {stats.totalSpent}€
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total dépensé
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CalendarToday sx={{ mr: 1, color: 'warning.main' }} />
                <Typography variant="h6">Jours</Typography>
              </Box>
              <Typography variant="h4" color="warning.main">
                {stats.totalDaysRented}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Jours de location
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Speed sx={{ mr: 1, color: 'info.main' }} />
                <Typography variant="h6">Moyenne</Typography>
              </Box>
              <Typography variant="h4" color="info.main">
                {stats.averageRentalDuration}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Jours par location
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Graphique des réservations par mois */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Timeline sx={{ mr: 1 }} />
                Évolution mensuelle
              </Typography>
              
              {stats.monthlyStats.map((month, index) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">{month.month}</Typography>
                    <Typography variant="body2">
                      {month.reservations} réservations - {month.spent}€
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(month.reservations / Math.max(...stats.monthlyStats.map(m => m.reservations))) * 100}
                    sx={{ height: 8, borderRadius: 1 }}
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Informations supplémentaires */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Star sx={{ mr: 1 }} />
                Marque favorite
              </Typography>
              <Typography variant="h4" color="primary" gutterBottom>
                {stats.favoriteCarBrand}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Marque la plus louée
              </Typography>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Assessment sx={{ mr: 1 }} />
                Catégories louées
              </Typography>
              <List dense>
                {stats.carCategories.map((category, index) => (
                  <ListItem key={index} sx={{ px: 0 }}>
                    <ListItemText
                      primary={category.category}
                      secondary={`${category.count} fois`}
                    />
                    <Chip 
                      label={category.count} 
                      size="small" 
                      color="primary"
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Réservations récentes */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Réservations récentes
              </Typography>
              
              <List>
                {stats.recentReservations.map((reservation, index) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemIcon>
                        <DirectionsCar />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${reservation.carBrand} ${reservation.carModel}`}
                        secondary={
                          `Du ${format(parseISO(reservation.startDate), 'dd MMM yyyy', { locale: fr })} au ${format(parseISO(reservation.endDate), 'dd MMM yyyy', { locale: fr })}`
                        }
                      />
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="h6" color="primary">
                          {reservation.price}€
                        </Typography>
                        <Chip
                          label={reservation.status}
                          size="small"
                          color={getStatusColor(reservation.status)}
                        />
                      </Box>
                    </ListItem>
                    {index < stats.recentReservations.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default UserStatsPage; 