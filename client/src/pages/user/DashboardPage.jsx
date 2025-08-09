import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Button,
  useTheme,
  Container,
  Fade,
  Grow,
  Zoom,
  Slide,
  Fab,
  Avatar,
  Badge,
  useMediaQuery,
  Divider,
  Chip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  DirectionsCar as CarIcon,
  BookOnline as BookingIcon,
  Star as StarIcon,
  Person as PersonIcon,
  Payment as PaymentIcon,
  ArrowUpward as ArrowUpIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  Favorite as FavoriteIcon,
  Notifications as NotificationsIcon,
  Speed as SpeedIcon,
  LocalGasStation as FuelIcon,
  Settings as TransmissionIcon,
} from '@mui/icons-material';
import { statsService } from '../../services/api.service';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
dayjs.locale('fr');

const DashboardPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [stats, setStats] = useState({
    totalReservations: 0,
    activeReservations: 0,
    favoritesCars: 0,
    lastReservation: null,
  });

  useEffect(() => {
    fetchUserStats();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchUserStats = async () => {
    try {
      setLoading(true);
      const response = await statsService.getUserStats();
      if (response?.data?.success) {
        const data = response.data.data || {};
        setStats({
          totalReservations: data.totalReservations || 0,
          activeReservations: data.activeReservations || 0,
          favoritesCars: data.favoritesCars || 0,
          lastReservation: data.lastReservation || null,
        });
      } else {
        setError('Erreur lors du chargement des statistiques');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = dayjs(dateStr);
    if (!d.isValid()) return '';
    return d.format('DD MMM YYYY');
  };

  const statsCards = [
    {
      title: "Réservations totales",
      value: stats.totalReservations,
      icon: <BookingIcon />,
      color: 'primary',
      gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
      trend: '+12%',
      trendUp: true,
      action: () => navigate('/mes-reservations'),
    },
    {
      title: "Réservations actives",
      value: stats.activeReservations,
      icon: <CarIcon />,
      color: 'success',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      trend: '+8%',
      trendUp: true,
      action: () => navigate('/mes-reservations'),
    },
    {
      title: "Voitures favorites",
      value: stats.favoritesCars,
      icon: <StarIcon />,
      color: 'warning',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      trend: '+15%',
      trendUp: true,
      action: () => navigate('/cars'),
    },
  ];

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: '50vh',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <Zoom in={true}>
            <CircularProgress size={60} sx={{ color: 'primary.main' }} />
          </Zoom>
          <Typography variant="h6" color="text.secondary">
            Chargement de votre tableau de bord...
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header Section */}
      <Fade in={true}>
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h3" 
            component="h1" 
            sx={{ 
              fontWeight: 700,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1
            }}
          >
            Mon tableau de bord
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
            Bienvenue, {user?.firstName || user?.name || 'Utilisateur'} ! Voici un aperçu de votre activité.
          </Typography>
        </Box>
      </Fade>

      {/* Error Alert */}
      {error && (
        <Fade in={true}>
          <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>
            {error}
          </Alert>
        </Fade>
      )}

      {/* Welcome Card */}
      <Slide direction="up" in={true} timeout={400}>
        <Card
          sx={{
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'url("https://images.unsplash.com/photo-1600712242805-5f78671b24da?auto=format&fit=crop&w=1920&q=80")',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.1,
              zIndex: 0,
            },
          }}
        >
          <CardContent sx={{ position: 'relative', zIndex: 1, py: 4 }}>
            <Grid container alignItems="center" spacing={3}>
              <Grid item xs={12} md={8}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
                  Bienvenue, {user?.firstName || user?.name || 'Utilisateur'} ! 👋
                </Typography>
                <Typography variant="h6" sx={{ opacity: 0.9, mb: 3 }}>
                  Découvrez nos véhicules et réservez votre prochaine aventure
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    startIcon={<CarIcon />}
                    size="large"
                    onClick={() => navigate('/cars')}
                    sx={{
                      borderRadius: 3,
                      background: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      color: 'white',
                      '&:hover': {
                        background: 'rgba(255, 255, 255, 0.3)',
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    Voir les voitures
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<BookingIcon />}
                    size="large"
                    onClick={() => navigate('/mes-reservations')}
                    sx={{
                      borderRadius: 3,
                      background: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      color: 'white',
                      '&:hover': {
                        background: 'rgba(255, 255, 255, 0.3)',
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    Mes réservations
                  </Button>
                </Box>
              </Grid>
              <Grid item xs={12} md={4} sx={{ textAlign: 'center' }}>
                <Avatar
                  sx={{
                    width: 120,
                    height: 120,
                    mx: 'auto',
                    mb: 2,
                    background: 'rgba(255, 255, 255, 0.22)',
                    backdropFilter: 'blur(10px)',
                    border: '3px solid rgba(255, 255, 255, 0.35)',
                    color: 'white'
                  }}
                >
                  <PersonIcon sx={{ fontSize: 60 }} />
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'white' }}>
                  {user?.email}
                </Typography>
                <Chip
                  label={user?.role === 'admin' ? 'Administrateur' : 'Client Premium'}
                  sx={{
                    mt: 1,
                    background: 'rgba(255, 255, 255, 0.22)',
                    color: 'white',
                    borderRadius: 2,
                    fontWeight: 600
                  }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Slide>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statsCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Grow in={true} timeout={index * 200}>
              <Card
                sx={{
                  background: card.gradient,
                  color: 'white',
                  borderRadius: 4,
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(255, 255, 255, 0.1)',
                    opacity: 0,
                    transition: 'opacity 0.3s ease',
                  },
                  '&:hover::before': {
                    opacity: 1,
                  },
                }}
                onClick={card.action}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 3,
                        background: 'rgba(255, 255, 255, 0.2)',
                        backdropFilter: 'blur(10px)',
                      }}
                    >
                      {card.icon}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <TrendingUpIcon sx={{ fontSize: 16 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {card.trend}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    {card.value}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    {card.title}
                  </Typography>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions */}
      <Slide direction="up" in={true} timeout={800}>
        <Card
          sx={{
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.1)',
          }}
        >
          <CardContent>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: 'primary.main' }}>
              Actions rapides
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  variant="contained"
                  startIcon={<CarIcon />}
                  onClick={() => navigate('/cars')}
                  fullWidth
                  sx={{
                    borderRadius: 3,
                    py: 1.5,
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Voir les voitures
                </Button>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  variant="outlined"
                  startIcon={<BookingIcon />}
                  onClick={() => navigate('/mes-reservations')}
                  fullWidth
                  sx={{
                    borderRadius: 3,
                    py: 1.5,
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Mes réservations
                </Button>
              </Grid>
              {/* Bouton Historique paiements retiré */}
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  variant="outlined"
                  startIcon={<NotificationsIcon />}
                  onClick={() => navigate('/chat')}
                  fullWidth
                  sx={{
                    borderRadius: 3,
                    py: 1.5,
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Support chat
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Slide>

      {/* Last Reservation */}
      {stats.lastReservation && (
        <Grow in={true} timeout={1000}>
          <Card sx={{ borderRadius: 4, border: '1px solid', borderColor: 'grey.100', backgroundColor: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  Dernière réservation
                </Typography>
                <Chip
                  label={
                    {
                      'en attente': 'En attente',
                      'confirmée': 'Confirmée',
                      'en cours': 'En cours',
                      'terminée': 'Terminée',
                      'annulée': 'Annulée',
                    }[stats.lastReservation.status] || stats.lastReservation.status
                  }
                  color={
                    stats.lastReservation.status === 'confirmée'
                      ? 'success'
                      : stats.lastReservation.status === 'en cours'
                        ? 'info'
                        : stats.lastReservation.status === 'en attente'
                          ? 'warning'
                          : stats.lastReservation.status === 'annulée'
                            ? 'error'
                            : 'default'
                  }
                  size="small"
                  variant="outlined"
                  sx={{ borderRadius: 2, fontWeight: 600 }}
                />
              </Box>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={8}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {stats.lastReservation.carBrand} {stats.lastReservation.carModel}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <ScheduleIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(stats.lastReservation.startDate)} - {formatDate(stats.lastReservation.endDate)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <PaymentIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {stats.lastReservation.totalPrice}€
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {stats.lastReservation.description}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={4} sx={{ textAlign: 'center' }}>
                  <Button
                    variant="contained"
                    onClick={() => navigate('/mes-reservations')}
                    sx={{
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    Voir les détails
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grow>
      )}

      {/* Scroll to Top Button */}
      <Zoom in={showScrollTop}>
        <Fab
          color="primary"
          size="large"
          onClick={handleScrollToTop}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              transform: 'scale(1.1)',
            },
          }}
        >
          <ArrowUpIcon />
        </Fab>
      </Zoom>
    </Container>
  );
};

export default DashboardPage;