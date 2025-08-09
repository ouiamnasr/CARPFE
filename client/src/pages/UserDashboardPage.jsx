import React from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/Person';
import ListAltIcon from '@mui/icons-material/ListAlt';

const UserDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const dashboardItems = [
    {
      title: 'Mes Réservations',
      description: 'Consultez et gérez vos réservations de voitures',
      icon: ListAltIcon,
      action: () => navigate('/mes-reservations'),
      color: '#2196f3'
    },
    {
      title: 'Catalogue de Voitures',
      description: 'Parcourez notre sélection de voitures disponibles',
      icon: DirectionsCarIcon,
      action: () => navigate('/cars'),
      color: '#4caf50'
    },
    {
      title: 'Mon Profil',
      description: 'Gérez vos informations personnelles',
      icon: PersonIcon,
      action: () => navigate('/profile'),
      color: '#ff9800'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Bienvenue, {user?.firstName} !
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Gérez vos réservations et accédez à nos services depuis votre tableau de bord.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {dashboardItems.map((item, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                },
              }}
            >
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', pt: 4 }}>
                <Box sx={{ mb: 2 }}>
                  <item.icon sx={{ fontSize: 48, color: item.color }} />
                </Box>
                <Typography variant="h6" component="h2" gutterBottom>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.description}
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', pb: 3 }}>
                <Button
                  variant="contained"
                  onClick={item.action}
                  sx={{
                    bgcolor: item.color,
                    '&:hover': {
                      bgcolor: item.color,
                      filter: 'brightness(0.9)',
                    },
                  }}
                >
                  Accéder
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default UserDashboardPage; 