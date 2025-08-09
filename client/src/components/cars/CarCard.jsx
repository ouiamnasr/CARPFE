import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Chip,
  Stack,
  IconButton,
  useTheme,
  useMediaQuery,
  Fade,
  Grow,
  Zoom,
  Tooltip,
  Avatar,
  Divider,
  Rating,
  Badge,
} from '@mui/material';
import {
  DirectionsCar as CarIcon,
  Speed as SpeedIcon,
  LocalGasStation as FuelIcon,
  Settings as GearIcon,
  Star as StarIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Visibility as ViewIcon,
  ShoppingCart as CartIcon,
  AccessTime as TimeIcon,
  LocationOn as LocationIcon,
  AttachMoney as PriceIcon,
  CheckCircle as AvailableIcon,
  Cancel as UnavailableIcon,
  Warning as MaintenanceIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getImageUrl, getTestImageUrl } from '../../utils/imageUtils';
import { getStatusColor, getStatusText, canBeReserved } from '../../utils/statusUtils';

const CarCard = ({ car, onFavoriteToggle, isFavorite = false }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Obtenir les informations de statut
  const getStatusInfo = (status) => {
    switch (status) {
      case 'disponible':
        return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', icon: CarIcon };
      case 'indisponible':
        return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', icon: CarIcon };
      case 'maintenance':
        return { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', icon: CarIcon };
      case 'réservé':
        return { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', icon: CarIcon };
      default:
        return { color: '#6b7280', bg: 'rgba(107, 114, 128, 0.1)', icon: CarIcon };
    }
  };

  const statusInfo = getStatusInfo(car.status);

  // Fonction pour obtenir l'URL de l'image (comme dans CarImageCarousel)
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
      console.log('❌ [CAR-CARD] Erreur dans getCarImageUrl:', error);
      return '/placeholder-car.svg';
    }
  };





  const handleReserve = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/reservation/${car._id}`);
  };

  const handleViewDetails = () => {
    navigate(`/cars/${car._id}`);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Grow in timeout={500}>
      <Card
        sx={{
          height: '100%',
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: 3,
          overflow: 'hidden',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            '& .car-image': {
              transform: 'scale(1.05)',
            },
            '& .car-overlay': {
              opacity: 1,
            },
          },
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Image Container */}
                 <Box sx={{ position: 'relative', overflow: 'hidden' }}>          
                                           <CardMedia
            component="img"
            height="220"
            image={getCarImageUrl(car.images?.[0])}
            alt={`${car.brand} ${car.model}`}
            className="car-image"
            sx={{
              transition: 'transform 0.4s ease',
              objectFit: 'cover',
            }}
            onLoad={() => {
              console.log('✅ [CAR-CARD] Image chargée avec succès');
              setImageLoaded(true);
            }}
            onError={(e) => {
              console.log('❌ [CAR-CARD] Erreur chargement image:', car.images?.[0]);
              console.log('❌ [CAR-CARD] URL qui a échoué:', e.target.src);
              console.log('❌ [CAR-CARD] Fallback vers placeholder');
              e.target.src = '/placeholder-car.svg';
            }}
          />
          
          {/* Overlay on hover */}
          <Box
            className="car-overlay"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.8) 0%, rgba(139, 92, 246, 0.8) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
              transition: 'opacity 0.3s ease',
            }}
          >
            <Stack direction="row" spacing={2}>
              <Tooltip title="Voir les détails" arrow>
                <IconButton
                  onClick={handleViewDetails}
                  sx={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.3)',
                      transform: 'scale(1.1)',
                    },
                  }}
                >
                  <ViewIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Réserver maintenant" arrow>
                <IconButton
                  onClick={handleReserve}
                  sx={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.3)',
                      transform: 'scale(1.1)',
                    },
                  }}
                >
                  <CartIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Box>

          {/* Status Badge */}
          <Box
            sx={{
              position: 'absolute',
              top: 12,
              left: 12,
              zIndex: 2,
            }}
          >
            <Chip
              icon={<statusInfo.icon />}
              label={getStatusText(car.status)}
              size="small"
              sx={{
                background: statusInfo.bg,
                color: statusInfo.color,
                fontWeight: 600,
                border: `1px solid ${statusInfo.color}20`,
                '& .MuiChip-icon': {
                  color: statusInfo.color,
                },
              }}
            />
          </Box>

          {/* Favorite Button */}
          <Box
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 2,
            }}
          >
            <IconButton
              onClick={() => onFavoriteToggle?.(car._id)}
              sx={{
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                color: isFavorite ? '#ef4444' : '#6b7280',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 1)',
                  transform: 'scale(1.1)',
                },
              }}
            >
              {isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
            </IconButton>
          </Box>

          {/* Price Badge */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 12,
              right: 12,
              zIndex: 2,
            }}
          >
            <Chip
              icon={<PriceIcon />}
              label={formatPrice(car.pricePerDay)}
              size="small"
              sx={{
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                color: 'white',
                fontWeight: 600,
                '& .MuiChip-icon': {
                  color: 'white',
                },
              }}
            />
          </Box>
        </Box>

        {/* Content */}
        <CardContent sx={{ p: 3 }}>
          {/* Car Name and Rating */}
          <Box sx={{ mb: 2 }}>
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1,
              }}
            >
              {car.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Rating
                value={car.rating || 4.5}
                precision={0.5}
                size="small"
                readOnly
                sx={{
                  '& .MuiRating-iconFilled': {
                    color: '#fbbf24',
                  },
                }}
              />
              <Typography variant="caption" color="text.secondary">
                ({car.rating || 4.5})
              </Typography>
            </Box>
          </Box>

          {/* Car Specs */}
          <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <SpeedIcon sx={{ fontSize: 16, color: '#6366f1' }} />
              <Typography variant="caption" color="text.secondary">
                {car.specifications?.engine || 'V8'}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <FuelIcon sx={{ fontSize: 16, color: '#ec4899' }} />
              <Typography variant="caption" color="text.secondary">
                {car.specifications?.fuelType || 'Essence'}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <GearIcon sx={{ fontSize: 16, color: '#06b6d4' }} />
              <Typography variant="caption" color="text.secondary">
                {car.specifications?.transmission || 'Manuelle'}
              </Typography>
            </Box>
          </Stack>

          {/* Description */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 3,
              lineHeight: 1.6,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {car.description || 'Véhicule NASCAR authentique pour une expérience de conduite exceptionnelle.'}
          </Typography>

          {/* Category and Location */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
            <Chip
              label={car.category?.name || 'NASCAR'}
              size="small"
              sx={{
                background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
                color: 'white',
                fontWeight: 600,
              }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <LocationIcon sx={{ fontSize: 16, color: '#6b7280' }} />
              <Typography variant="caption" color="text.secondary">
                {car.location || 'Circuit NASCAR'}
              </Typography>
            </Box>
          </Stack>

          {/* Action Buttons */}
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              size="small"
              onClick={handleViewDetails}
              startIcon={<ViewIcon />}
              fullWidth
              sx={{
                borderColor: 'primary.main',
                color: 'primary.main',
                fontWeight: 600,
                '&:hover': {
                  borderColor: 'primary.dark',
                  background: 'rgba(99, 102, 241, 0.05)',
                },
              }}
            >
              Détails
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={handleReserve}
              startIcon={<CartIcon />}
              fullWidth
              disabled={!canBeReserved(car.status)}
              sx={{
                background: canBeReserved(car.status) 
                  ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
                  : '#6b7280',
                fontWeight: 600,
                '&:hover': {
                  background: canBeReserved(car.status)
                    ? 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)'
                    : '#6b7280',
                },
              }}
            >
              {canBeReserved(car.status) ? 'Réserver' : 'Indisponible'}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Grow>
  );
};

export default CarCard; 