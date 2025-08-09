import React from 'react';
import { Box, Container, Typography, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <Container maxWidth="md" sx={{ py: 10, textAlign: 'center' }}>
      <Typography variant="h2" fontWeight={800} sx={{ mb: 2 }}>
        Oups, page introuvable
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
        Le lien que vous avez suivi semble incorrect ou la page a été déplacée.
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
        <Button variant="contained" onClick={() => navigate('/')}>Retour à l'accueil</Button>
        <Button variant="outlined" onClick={() => navigate('/cars')}>Voir nos véhicules</Button>
      </Stack>
    </Container>
  );
};

export default NotFoundPage;


