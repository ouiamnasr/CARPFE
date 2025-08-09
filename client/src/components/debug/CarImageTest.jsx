import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Button, Alert } from '@mui/material';
import { carService } from '../../services/api.service';
import CarImageCarousel from '../cars/CarImageCarousel';
import { getStatusColor, getStatusText } from '../../utils/statusUtils';

const CarImageTest = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await carService.getAllCars();
      if (response.data?.success) {
        setCars(response.data.data || []);
        console.log('Test - Voitures reçues:', response.data.data);
      } else {
        setError('Erreur lors du chargement');
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Typography>Chargement...</Typography>;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        Test des Images et Statuts des Voitures
      </Typography>
      
      {cars.map((car) => (
        <Card key={car._id} sx={{ mb: 4, p: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {car.brand} {car.model} - Images: {car.images?.length || 0}
            </Typography>
            
            {/* Statut avec couleur */}
            <Button
              variant="contained"
              size="small"
              sx={{
                backgroundColor: getStatusColor(car.status),
                color: 'white',
                mb: 2,
                '&:hover': {
                  backgroundColor: getStatusColor(car.status),
                  opacity: 0.8
                }
              }}
            >
              {getStatusText(car.status)}
            </Button>
            
            {/* Carrousel d'images */}
            <Box sx={{ height: 200, mb: 2 }}>
              <CarImageCarousel 
                images={car.images || []}
                variant="large"
                carName={`${car.brand} ${car.model}`}
                autoPlay={true}
                autoPlayDelay={3000}
                sx={{ height: '100%', pb: 0 }}
              />
            </Box>
            
            {/* Infos de debug */}
            <Typography variant="caption" color="text.secondary">
              Debug - Images: {JSON.stringify(car.images?.map(img => img.url || img) || [])}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default CarImageTest; 