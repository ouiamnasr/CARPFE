import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { Container, Alert, CircularProgress, Box } from '@mui/material';

const AdminRoute = () => {
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);
  const location = useLocation();

  // Afficher un loader pendant la vérification d'auth
  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: '50vh' 
          }}
        >
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  // Rediriger vers login si pas authentifié
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Afficher un message d'erreur si pas admin
  if (user?.role !== 'admin') {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 3 }}>
          Accès refusé. Vous devez être administrateur pour accéder à cette page.
        </Alert>
      </Container>
    );
  }

  return <Outlet />;
};

export default AdminRoute; 