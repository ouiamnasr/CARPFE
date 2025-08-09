import React, { useEffect, useState } from "react";
import {
  Typography,
  Box,
  Card,
  CardContent,
  CardMedia,
  Button,
  useTheme,
  Grid,
  Container,
  CircularProgress,
  ImageList,
  ImageListItem,
  Chip,
  Avatar,
  Stack,
  Paper,
  Divider,
  Alert,
  Fade,
  Grow,
  Slide,
  Zoom,
  Fab,
  IconButton,
  useMediaQuery,
} from "@mui/material";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import StarIcon from '@mui/icons-material/Star';
import SpeedIcon from '@mui/icons-material/Speed';
import SecurityIcon from '@mui/icons-material/Security';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import VerifiedIcon from '@mui/icons-material/Verified';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import BugReportIcon from '@mui/icons-material/BugReport';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import CarCard from '../components/cars/CarCard';
import { fetchCars } from '../features/cars/carsSlice';
import { getImageUrl } from '../utils/imageUtils';

const HomePage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { cars, loading: carsLoading } = useSelector((state) => state.cars);
  const [scrollY, setScrollY] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const handleImageError = (e) => {
    const target = e?.currentTarget;
    if (target) {
      // Empêcher boucle infinie
      // @ts-ignore
      target.onerror = null;
      target.src = '/placeholder-car.svg';
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Charger les voitures pour la section populaire et la galerie
  useEffect(() => {
    if (!cars || cars.length === 0) {
      dispatch(fetchCars());
    }
  }, [dispatch]);

  const carsWithImages = (cars || []).filter((c) => Array.isArray(c.images) && c.images.length > 0);
  const popularCars = carsWithImages.slice(0, isMobile ? 4 : 6);
  const galleryImages = carsWithImages
    .flatMap((c) => (c.images || []).slice(0, 2).map((img) => {
      const url = typeof img === 'object' && img?.url ? img.url : img;
      return getImageUrl(url);
    }))
    .slice(0, isMobile ? 8 : 16);

  const features = [
    {
      title: "Flotte Premium NASCAR",
      description: "Découvrez notre collection exclusive de voitures NASCAR authentiques, méticuleusement entretenues et prêtes pour l'action.",
      icon: DirectionsCarIcon,
      color: theme.palette.primary.main,
      gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
      stats: "50+ Véhicules",
      delay: 0
    },
    {
      title: "Tarifs Transparents",
      description: "Profitez de notre politique tarifaire claire, sans frais cachés, avec des options flexibles adaptées à tous les budgets.",
      icon: AttachMoneyIcon,
      color: theme.palette.secondary.main,
      gradient: "linear-gradient(135deg, #ec4899 0%, #f97316 100%)",
      image: "https://images.unsplash.com/photo-1454179083322-198bb4daae1b?auto=format&fit=crop&w=1200&q=80",
      stats: "Prix fixe",
      delay: 200
    },
    {
      title: "Excellence Service",
      description: "Notre équipe d'experts NASCAR vous accompagne 24/7 pour garantir une expérience de conduite exceptionnelle.",
      icon: StarIcon,
      color: theme.palette.warning.main,
      gradient: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
      image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80",
      stats: "Support 24/7",
      delay: 400
    }
  ];

  const benefits = [
    { 
      icon: SpeedIcon, 
      title: "Performance Ultime", 
      desc: "Vivez l'adrénaline pure",
      color: "#6366f1",
      delay: 0
    },
    { 
      icon: SecurityIcon, 
      title: "Sécurité Maximale", 
      desc: "Équipements de sécurité premium",
      color: "#ec4899",
      delay: 100
    },
    { 
      icon: SupportAgentIcon, 
      title: "Accompagnement Pro", 
      desc: "Conseils d'experts inclus",
      color: "#06b6d4",
      delay: 200
    },
    { 
      icon: VerifiedIcon, 
      title: "Qualité Certifiée", 
      desc: "Véhicules authentiques NASCAR",
      color: "#10b981",
      delay: 300
    }
  ];

  const stats = [
    { value: "1000+", label: "Clients Satisfaits", icon: EmojiEventsIcon, color: "#6366f1" },
    { value: "50+", label: "Véhicules NASCAR", icon: DirectionsCarIcon, color: "#ec4899" },
    { value: "98%", label: "Taux Satisfaction", icon: StarIcon, color: "#06b6d4" },
    { value: "24/7", label: "Support Client", icon: SupportAgentIcon, color: "#10b981" }
  ];

  const testimonials = [
    {
      name: "Jean Dupont",
      role: "Pilote Amateur",
      content: "Une expérience incroyable ! Les voitures sont en parfait état et l'équipe est très professionnelle.",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      rating: 5
    },
    {
      name: "Marie Martin",
      role: "Passionnée NASCAR",
      content: "J'ai enfin pu réaliser mon rêve de conduire une vraie voiture NASCAR. Service exceptionnel !",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      rating: 5
    },
    {
      name: "Pierre Durand",
      role: "Client Régulier",
      content: "La qualité du service et l'état des véhicules dépassent toutes mes attentes. Je recommande !",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      rating: 5
    }
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'var(--background-gradient)' }}>
      {/* 🔧 DIAGNOSTIC EN MODE DÉVELOPPEMENT */}
      {/* bandeau diagnostic retiré pour Prod */}

      {/* Hero Section */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          py: { xs: 8, md: 12 },
        }}
      >
        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Fade in timeout={1000}>
                <Box>
                  <Chip
                    label="🏁 NASCAR EXPERIENCE"
                    color="primary"
                    sx={{
                      mb: 3,
                      bgcolor: 'primary.main',
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                    }}
                  />
                  <Typography
                    variant="h1"
                    sx={{
                      color: 'text.primary',
                      mb: 3,
                      fontWeight: 800,
                    }}
                  >
                     Vivez l'Adrénaline NASCAR
                  </Typography>
                  <Typography variant="h5" color="text.secondary" sx={{ mb: 4, lineHeight: 1.6 }}>
                    Une flotte entretenue avec soin, un accueil premium, et des sensations garanties. Montez à bord, on s'occupe du reste.
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={() => navigate('/cars')}
                      sx={{
                        px: 4,
                        py: 1.5,
                        fontSize: '1.125rem',
                        fontWeight: 600,
                      }}
                    >
                      Découvrir nos véhicules
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      onClick={() => navigate('/mes-reservations')}
                      sx={{
                        px: 4,
                        py: 1.5,
                        fontSize: '1.125rem',
                        fontWeight: 600,
                      }}
                    >
                      Mes réservations
                    </Button>
                  </Stack>
                </Box>
              </Fade>
            </Grid>
            <Grid item xs={12} md={6}>
              <Grow in timeout={1500}>
                <Box sx={{ position: 'relative' }}>
                   <Card
                    sx={{
                      borderRadius: 4,
                      overflow: 'hidden',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="420"
                      image="https://images.unsplash.com/photo-1601933470714-6d4b9a1f83bc?auto=format&fit=crop&w=1400&q=80"
                      alt="Voiture NASCAR"
                      loading="lazy"
                      onError={handleImageError}
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent sx={{ p: 3 }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <PlayArrowIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            Expérience Immersive
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Plongez dans l'univers NASCAR
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Box>
              </Grow>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Image Gallery Section */}
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="xl">
          <Box textAlign="center" mb={6}>
            <Fade in timeout={1000}>
              <Typography variant="h2" sx={{ color: 'text.primary', fontWeight: 700 }}>
                Galerie d'images
              </Typography>
            </Fade>
            <Fade in timeout={1200}>
              <Typography variant="h6" color="text.secondary">
                Jetez un coup d'œil à notre flotte en images
              </Typography>
            </Fade>
          </Box>

          {galleryImages && galleryImages.length > 0 ? (
            <ImageList variant="masonry" cols={isMobile ? 2 : 4} gap={12}>
              {galleryImages.map((img, idx) => (
                <ImageListItem key={`${img}-${idx}`}>
                  <img
                    src={img}
                    loading="lazy"
                    alt={`Car ${idx + 1}`}
                    onError={handleImageError}
                    style={{ borderRadius: 12, width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </ImageListItem>
              ))}
            </ImageList>
          ) : (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="body1" color="text.secondary">
                Les photos se chargent...
              </Typography>
            </Box>
          )}
        </Container>
      </Box>

      {/* Popular Cars Section */}
      <Container maxWidth="xl" sx={{ py: { xs: 8, md: 12 } }}>
        <Box textAlign="center" mb={6}>
          <Fade in timeout={1000}>
            <Typography variant="h2" sx={{ color: 'text.primary', fontWeight: 700 }}>
              Nos véhicules populaires
            </Typography>
          </Fade>
          <Fade in timeout={1200}>
            <Typography variant="h6" color="text.secondary">
              Une sélection de nos meilleures voitures, prêtes à réserver
            </Typography>
          </Fade>
        </Box>

        {carsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {popularCars.map((car) => (
              <Grid item xs={12} sm={6} md={4} key={car._id}>
                <CarCard car={car} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Features Section - 3 colonnes, placeholders si image absente */}
      <Container maxWidth="xl" sx={{ py: { xs: 8, md: 12 } }}>
        <Box textAlign="center" mb={8}>
          <Fade in timeout={1000}>
            <Typography variant="h2" sx={{ color: 'text.primary', mb: 2, fontWeight: 700 }}>
              Pourquoi nous choisir ?
            </Typography>
          </Fade>
          <Fade in timeout={1200}>
            <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
              Une expérience unique combinant performance, sécurité et service premium
            </Typography>
          </Fade>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Grow in timeout={1000 + feature.delay}>
                <Card
                  sx={{
                    height: '100%',
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    }
                  }}
                >
                  <CardMedia
                    component="img"
                    height="220"
                      image={feature.image || '/placeholder-car.svg'}
                    alt={feature.title}
                    loading="lazy"
                    onError={handleImageError}
                    sx={{ objectFit: 'cover' }}
                  />
                  <CardContent sx={{ p: 4 }}>
                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        background: feature.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 3,
                        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
                      }}
                    >
                      <feature.icon sx={{ color: 'white', fontSize: 28 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={600} mb={2}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary" mb={3}>
                      {feature.description}
                    </Typography>
                    <Chip
                      label={feature.stats}
                      sx={{
                        bgcolor: feature.color,
                        color: 'white',
                        fontWeight: 600,
                      }}
                    />
                  </CardContent>
                </Card>
              </Grow>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Benefits Section */}
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="xl">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Fade in timeout={1000}>
                <Box>
                  <Typography variant="h2" sx={{ color: 'text.primary', mb: 3, fontWeight: 700 }}>
                    Avantages Incomparables
                  </Typography>
                  <Typography variant="h6" color="text.secondary" mb={4}>
                    Découvrez ce qui fait de nous le leader de l'expérience NASCAR
                  </Typography>
                  <Grid container spacing={3}>
                    {benefits.map((benefit, index) => (
                      <Grid item xs={12} sm={6} key={index}>
                        <Slide direction="up" in timeout={1000 + benefit.delay}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              p: 2,
                              borderRadius: 2,
                              background: 'rgba(255, 255, 255, 0.8)',
                              backdropFilter: 'blur(10px)',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'translateX(8px)',
                                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                              }
                            }}
                          >
                            <Box
                              sx={{
                                width: 50,
                                height: 50,
                                borderRadius: '50%',
                                background: benefit.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 2,
                                boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)',
                              }}
                            >
                              <benefit.icon sx={{ color: 'white', fontSize: 24 }} />
                            </Box>
                            <Box>
                              <Typography variant="h6" fontWeight={600} mb={0.5}>
                                {benefit.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {benefit.desc}
                              </Typography>
                            </Box>
                          </Box>
                        </Slide>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Fade>
            </Grid>
            <Grid item xs={12} md={6}>
              <Zoom in timeout={1500}>
                <Box sx={{ position: 'relative' }}>
                  <Card
                    sx={{
                      borderRadius: 4,
                      overflow: 'hidden',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="500"
                      image="https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=1200&q=80"
                      alt="Service premium"
                      loading="lazy"
                      onError={handleImageError}
                      sx={{ objectFit: 'cover' }}
                    />
                  </Card>
                </Box>
              </Zoom>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats Section */}
      <Container maxWidth="xl" sx={{ py: { xs: 8, md: 12 } }}>
        <Grid container spacing={4}>
          {stats.map((stat, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Fade in timeout={1000 + index * 200}>
                <Box
                  sx={{
                    textAlign: 'center',
                    p: 4,
                    borderRadius: 4,
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
                    }
                  }}
                >
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: stat.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 3,
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
                    }}
                  >
                    <stat.icon sx={{ color: 'white', fontSize: 36 }} />
                  </Box>
                  <Typography variant="h3" fontWeight={700} mb={1} sx={{ color: stat.color }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="h6" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </Fade>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Testimonials Section */}
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="xl">
          <Box textAlign="center" mb={8}>
            <Fade in timeout={1000}>
              <Typography variant="h2" sx={{ color: 'text.primary', mb: 2, fontWeight: 700 }}>
                Ce que disent nos clients
              </Typography>
            </Fade>
            <Fade in timeout={1200}>
              <Typography variant="h6" color="text.secondary">
                Découvrez les témoignages de nos clients satisfaits
              </Typography>
            </Fade>
          </Box>

          <Grid container spacing={4}>
            {testimonials.map((testimonial, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Grow in timeout={1000 + index * 200}>
                  <Card
                    sx={{
                      height: '100%',
                      background: 'rgba(255, 255, 255, 0.9)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                      }
                    }}
                  >
                    <CardContent sx={{ p: 4 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                        <Avatar
                          src={testimonial.avatar}
                          sx={{ width: 60, height: 60, mr: 2 }}
                        />
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            {testimonial.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {testimonial.role}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="body1" color="text.secondary" mb={3}>
                        "{testimonial.content}"
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <StarIcon key={i} sx={{ color: '#fbbf24', fontSize: 20 }} />
                        ))}
                      </Box>
                    </CardContent>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="xl" sx={{ py: { xs: 8, md: 12 } }}>
        <Fade in timeout={1000}>
          <Box
            sx={{
              textAlign: 'center',
              p: { xs: 4, md: 8 },
              borderRadius: 4,
              bgcolor: 'primary.main',
              color: 'white',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Typography variant="h2" fontWeight={700} mb={3}>
                Prêt à vivre l'expérience ?
              </Typography>
              <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
                Rejoignez des milliers de passionnés qui ont déjà découvert l'adrénaline NASCAR
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate('/cars')}
                  sx={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    px: 4,
                    py: 1.5,
                    fontSize: '1.125rem',
                    fontWeight: 600,
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.3)',
                    }
                  }}
                >
                  Réserver maintenant
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate('/contact')}
                  sx={{
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    color: 'white',
                    px: 4,
                    py: 1.5,
                    fontSize: '1.125rem',
                    fontWeight: 600,
                    '&:hover': {
                      borderColor: 'white',
                      background: 'rgba(255, 255, 255, 0.1)',
                    }
                  }}
                >
                  Nous contacter
                </Button>
              </Stack>
            </Box>
          </Box>
        </Fade>
      </Container>

      {/* Scroll to top button */}
      <Zoom in={showScrollTop}>
        <Fab
          color="primary"
          size="large"
          onClick={scrollToTop}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            bgcolor: 'primary.main',
            boxShadow: '0 10px 25px rgba(99, 102, 241, 0.3)',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 15px 35px rgba(99, 102, 241, 0.4)',
            }
          }}
        >
          <KeyboardArrowUpIcon />
        </Fab>
      </Zoom>
    </Box>
  );
};

export default HomePage; 