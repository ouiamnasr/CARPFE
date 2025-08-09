import React, { useState, useEffect } from 'react';
import {
  Box,
  IconButton,
  Typography,
  Avatar,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { getImageUrl } from '../../utils/imageUtils';

const CarImageCarousel = ({ 
  images = [], 
  variant = 'large', // 'large' ou 'small'
  autoPlay = false,
  autoPlayDelay = 3000,
  carName = '',
  sx = {},
  ...props 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-play logic
  useEffect(() => {
    if (!autoPlay || images.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, autoPlayDelay);

    return () => clearInterval(interval);
  }, [autoPlay, autoPlayDelay, images.length, isHovered]);

  const handlePrevious = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handleDotClick = (index, e) => {
    e.stopPropagation();
    setCurrentIndex(index);
  };

  // Fonction pour obtenir l'URL de l'image
  const getCarImageUrl = (image) => {
    try {
      if (image && typeof image === 'object' && image.url) {
        return getImageUrl(image.url);
      }
      if (typeof image === 'string') {
        return getImageUrl(image);
      }
      return '/placeholder-car.svg';
    } catch (error) {
      return '/placeholder-car.svg';
    }
  };

  // Si pas d'images, afficher placeholder
  if (!images || images.length === 0) {
    return variant === 'large' ? (
      <Box sx={{ position: 'relative', pb: '60%', ...sx }}>
        <Box
          component="img"
          src="/placeholder-car.svg"
          alt="Aucune image"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: 1,
          }}
        />
      </Box>
    ) : (
      <Avatar
        src="/placeholder-car.svg"
        variant="rounded"
        sx={{ width: 60, height: 60, ...sx }}
      />
    );
  }

  // Variante petite (pour Dashboard)
  if (variant === 'small') {
    return (
      <Box
        sx={{ position: 'relative', ...sx }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        {...props}
      >
        <Avatar
          src={getCarImageUrl(images[currentIndex])}
          variant="rounded"
          sx={{ width: 60, height: 60 }}
          onError={(e) => {
            e.target.src = '/placeholder-car.svg';
          }}
        />
        
        {images.length > 1 && (
          <>
            {/* Navigation arrows */}
            <IconButton
              onClick={handlePrevious}
              size="small"
              sx={{
                position: 'absolute',
                left: -2,
                top: '50%',
                transform: 'translateY(-50%)',
                bgcolor: 'rgba(0,0,0,0.5)',
                color: 'white',
                width: 20,
                height: 20,
                opacity: isHovered ? 1 : 0,
                transition: 'opacity 0.3s',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
              }}
            >
              <ChevronLeftIcon sx={{ fontSize: 14 }} />
            </IconButton>
            
            <IconButton
              onClick={handleNext}
              size="small"
              sx={{
                position: 'absolute',
                right: -2,
                top: '50%',
                transform: 'translateY(-50%)',
                bgcolor: 'rgba(0,0,0,0.5)',
                color: 'white',
                width: 20,
                height: 20,
                opacity: isHovered ? 1 : 0,
                transition: 'opacity 0.3s',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
              }}
            >
              <ChevronRightIcon sx={{ fontSize: 14 }} />
            </IconButton>

            {/* Indicateur du nombre d'images */}
            <Typography
              variant="caption"
              sx={{
                position: 'absolute',
                bottom: -16,
                left: '50%',
                transform: 'translateX(-50%)',
                bgcolor: 'rgba(0,0,0,0.7)',
                color: 'white',
                px: 0.5,
                py: 0.2,
                borderRadius: 0.5,
                fontSize: '10px',
              }}
            >
              {currentIndex + 1}/{images.length}
            </Typography>
          </>
        )}
      </Box>
    );
  }

  // Variante grande (pour CarsListPage)
  return (
    <Box
      sx={{ position: 'relative', pb: '60%', ...sx }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      {/* Image principale */}
      <Box
        component="img"
        src={getCarImageUrl(images[currentIndex])}
        alt={`${carName} ${currentIndex + 1}/${images.length}`}
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: 1,
        }}
        onError={(e) => {
          e.target.src = '/placeholder-car.svg';
        }}
      />

      {images.length > 1 && (
        <>
          {/* Navigation arrows */}
          <IconButton
            onClick={handlePrevious}
            sx={{
              position: 'absolute',
              left: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.3s',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
            }}
          >
            <ChevronLeftIcon />
          </IconButton>
          
          <IconButton
            onClick={handleNext}
            sx={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.3s',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
            }}
          >
            <ChevronRightIcon />
          </IconButton>

          {/* Indicateurs en points */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 8,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 0.5,
            }}
          >
            {images.map((_, index) => (
              <Box
                key={index}
                onClick={(e) => handleDotClick(index, e)}
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: index === currentIndex ? 'white' : 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': { bgcolor: 'white' }
                }}
              />
            ))}
          </Box>

          {/* Compteur d'images */}
          <Typography
            variant="caption"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'rgba(0,0,0,0.7)',
              color: 'white',
              px: 1,
              py: 0.5,
              borderRadius: 1,
              fontSize: '12px',
            }}
          >
            {currentIndex + 1}/{images.length}
          </Typography>
        </>
      )}
    </Box>
  );
};

export default CarImageCarousel; 