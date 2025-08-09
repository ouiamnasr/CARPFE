import React from 'react';
import { Box, Container, Typography, Card, CardContent } from '@mui/material';
import LoginForm from '../../components/auth/LoginForm';

const LoginPage = () => {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Container maxWidth="sm">
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: { xs: 4, md: 6 } }}>
          <Typography variant="h3" component="h1" align="center" gutterBottom sx={{ fontWeight: 700, fontSize: { xs: '2rem', md: '2.5rem' } }} color="text.primary">
            Connexion
          </Typography>
          <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: { xs: 3, md: 4 } }}>
            Accédez à votre compte NASCAR
          </Typography>
        </Box>

        <Card sx={{ borderRadius: 3, boxShadow: '0 8px 40px rgba(0,0,0,0.12)', overflow: 'hidden', position: 'relative', '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #6366f1, #ec4899)' } }}>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <LoginForm />
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default LoginPage; 