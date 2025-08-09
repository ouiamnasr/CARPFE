import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { ThemeProvider } from '@mui/material';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import theme from './theme';
import store from './app/store';
import MainLayout from './layouts/MainLayout';
import { checkAuth } from './features/auth/authSlice';

// Import du module de test auth (pour debug)
import './utils/testAuth';
import './utils/testCars';

const AppContent = () => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  useEffect(() => {
    // Vérifier l'authentification seulement si on a un token
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      dispatch(checkAuth());
    }
  }, [dispatch]);

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <AppContent />
        </LocalizationProvider>
      </ThemeProvider>
    </Provider>
  );
};

export default App;
