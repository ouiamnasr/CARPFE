import React from 'react';
import { Box, Container, Typography, Grid, Link, Stack, Divider } from '@mui/material';
import Navbar from '../components/layout/Navbar';
import ChatWidget from '../components/chat/ChatWidget';
import { 
  DirectionsCar as CarIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  Instagram as InstagramIcon,
  LinkedIn as LinkedInIcon
} from '@mui/icons-material';

const MainLayout = ({ children }) => {
  // Vérifier si l'utilisateur est connecté avec sessionStorage
  const isAuthenticated = sessionStorage.getItem('accessToken');
  const userRole = sessionStorage.getItem('userRole');

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        minHeight: '100vh',
        width: '100%',
        position: 'relative',
        // Background global minimal, subtil et professionnel
        background: 'linear-gradient(180deg, #f7f9fc 0%, #f2f5fb 100%)',
      }}
    >
      <Navbar />

      <Box 
        component="main" 
        sx={{ 
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          position: 'relative',
          pt: 2,
        }}
      >
        <Container maxWidth="xl">
          {children}
        </Container>
      </Box>

      {/* Widget de chat seulement pour les utilisateurs connectés */}
      {isAuthenticated && <ChatWidget isAdmin={userRole === 'admin'} />}

      {/* Footer Professionnel */}
      <Box
        component="footer"
        sx={{
          background: 'linear-gradient(135deg, #1a202c 0%, #2d3748 100%)',
          color: 'white',
          mt: 8,
          pt: 6,
          pb: 3,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Éléments décoratifs de fond */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(56, 156, 236, 0.1) 0%, transparent 70%)',
            borderRadius: '50%',
            transform: 'translate(50%, -50%)',
          }}
        />
          <Box 
            sx={{ 
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '200px',
            height: '200px',
            background: 'radial-gradient(circle, rgba(156, 39, 176, 0.1) 0%, transparent 70%)',
            borderRadius: '50%',
            transform: 'translate(-50%, 50%)',
          }}
        />

        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={4}>
            {/* Informations de l'entreprise */}
            <Grid item xs={12} md={4}>
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <CarIcon sx={{ fontSize: 32, mr: 1, color: 'primary.light' }} />
                  <Typography variant="h5" fontWeight="700" color="white">
                    NASCAR Rental
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ mb: 3, opacity: 0.9, lineHeight: 1.6 }}>
                  Votre partenaire de confiance pour vivre l'expérience NASCAR authentique. 
                  Découvrez la puissance et l'adrénaline des véritables voitures de course.
                </Typography>
                
                {/* Réseaux sociaux */}
                <Stack direction="row" spacing={2}>
                  <Link 
                    href="#" 
                    sx={{ 
                      color: 'white', 
                      '&:hover': { color: 'primary.light', transform: 'translateY(-2px)' },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <FacebookIcon />
                  </Link>
                  <Link 
                    href="#" 
                    sx={{ 
                      color: 'white', 
                      '&:hover': { color: 'primary.light', transform: 'translateY(-2px)' },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <TwitterIcon />
                  </Link>
                  <Link 
                    href="#" 
                    sx={{ 
                      color: 'white', 
                      '&:hover': { color: 'primary.light', transform: 'translateY(-2px)' },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <InstagramIcon />
                  </Link>
                  <Link 
                    href="#" 
                    sx={{ 
                      color: 'white', 
                      '&:hover': { color: 'primary.light', transform: 'translateY(-2px)' },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <LinkedInIcon />
                  </Link>
                </Stack>
              </Box>
            </Grid>

            {/* Liens rapides */}
            <Grid item xs={12} sm={6} md={2}>
              <Typography variant="h6" fontWeight="600" sx={{ mb: 2, color: 'primary.light' }}>
                Navigation
              </Typography>
              <Stack spacing={1.5}>
                <Link href="/" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Accueil
                </Link>
                <Link href="/cars" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Nos Véhicules
                </Link>
                <Link href="/reservations" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Réservations
                </Link>
                <Link href="/profile" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Mon Profil
                </Link>
              </Stack>
            </Grid>

            {/* Services */}
            <Grid item xs={12} sm={6} md={2}>
              <Typography variant="h6" fontWeight="600" sx={{ mb: 2, color: 'primary.light' }}>
                Services
              </Typography>
              <Stack spacing={1.5}>
                <Link href="#" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Location NASCAR
                </Link>
                <Link href="#" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Formation Pilotage
                </Link>
                <Link href="#" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Événements Privés
                </Link>
                <Link href="#" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Support 24/7
                </Link>
              </Stack>
            </Grid>

            {/* Support */}
            <Grid item xs={12} sm={6} md={2}>
              <Typography variant="h6" fontWeight="600" sx={{ mb: 2, color: 'primary.light' }}>
                Support
              </Typography>
              <Stack spacing={1.5}>
                <Link href="#" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Centre d'aide
                </Link>
                <Link href="#" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  FAQ
                </Link>
                <Link href="#" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Conditions
                </Link>
                <Link href="#" sx={{ color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.light' } }}>
                  Confidentialité
                </Link>
              </Stack>
            </Grid>

            {/* Contact */}
            <Grid item xs={12} sm={6} md={2}>
              <Typography variant="h6" fontWeight="600" sx={{ mb: 2, color: 'primary.light' }}>
                Contact
              </Typography>
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <PhoneIcon sx={{ fontSize: 18, mr: 1, color: 'primary.light' }} />
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    +33 1 23 45 67 89
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <EmailIcon sx={{ fontSize: 18, mr: 1, color: 'primary.light' }} />
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    contact@nascarrental.fr
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                  <LocationIcon sx={{ fontSize: 18, mr: 1, mt: 0.5, color: 'primary.light' }} />
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    123 Avenue de la Course<br />
                    75001 Paris, France
                  </Typography>
                </Box>
              </Stack>
            </Grid>
          </Grid>

          {/* Divider */}
          <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.2)' }} />

          {/* Copyright */}
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
            © {new Date().getFullYear()} NASCAR Car Rental. Tous droits réservés.
              </Typography>
            </Grid>
            <Grid item xs={12} md={6} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Fait avec ❤️ pour les passionnés de course automobile
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default MainLayout; 