import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Paper,
  InputAdornment,
  Tooltip,
  Container,
  Fade,
  Grow,
  Zoom,
  Slide,
  Fab,
  Avatar,
  Badge,
  useMediaQuery,
  useTheme,
  CardMedia,
  CardActions,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Settings as SettingsIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  ExpandMore as ExpandMoreIcon,
  Sort as SortIcon,
  DirectionsCar as CarIcon,
  Star as StarIcon,
  Speed as SpeedIcon,
  LocalGasStation as FuelIcon,
  Settings as TransmissionIcon,
  Category as CategoryIcon,
  ArrowUpward as ArrowUpIcon,
  ArrowDownward as ArrowDownIcon,
} from '@mui/icons-material';
import { carService } from '../../services/api.service';
import { getStatusColor, getStatusColorMUI } from '../../utils/statusUtils';
import { getImageUrl, getTestImageUrl } from '../../utils/imageUtils';
import CarStatusModal from '../../components/cars/CarStatusModal';
import CarImageCarousel from '../../components/cars/CarImageCarousel';
import AdminPageShell from '../../components/ui/AdminPageShell';
import PageHeader from '../../components/ui/PageHeader';

const CarsListPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [cars, setCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // États pour les filtres
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedTransmission, setSelectedTransmission] = useState('');
  const [selectedFuel, setSelectedFuel] = useState('');
  const [priceRange, setPriceRange] = useState([0, 3000]);
  const [yearRange, setYearRange] = useState([2010, 2025]);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showFilters, setShowFilters] = useState(false);

  // Données pour les filtres
  const categories = [
    'Citadine', 'Berline', 'SUV', 'Cabriolet', 'Voiture de luxe',
    'Utilitaire léger', '4x4 / Tout-terrain', 'Électrique', 'Hybride', 'Minibus'
  ];
  
  const statuses = ['disponible', 'indisponible', 'réservé', 'maintenance'];
  const transmissions = ['manuelle', 'automatique', 'hybride'];
    const fuels = ['essence', 'diesel', 'électrique', 'hybride'];

  // Fonction pour obtenir l'URL de l'image avec fallback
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
      console.log('❌ [CAR-LIST] Erreur dans getCarImageUrl:', error);
      return '/placeholder-car.svg';
    }
  };



  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [cars, searchTerm, selectedCategory, selectedStatus, selectedTransmission, selectedFuel, priceRange, yearRange, sortBy, sortOrder]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchCars = async () => {
    try {
      setLoading(true);
      console.log('🔍 [CAR-LIST] Récupération des voitures...');
      const response = await carService.getAllCars();
      console.log('📥 [CAR-LIST] Réponse reçue:', response);
      
      if (response.data?.success) {
        console.log('✅ [CAR-LIST] Voitures récupérées:', response.data.data?.length || 0);
        setCars(response.data.data || []);
        setError('');
      } else {
        console.error('❌ [CAR-LIST] Erreur dans la réponse:', response);
        setError('Erreur lors du chargement des voitures');
      }
    } catch (error) {
      console.error('❌ [CAR-LIST] Erreur lors de la récupération:', error);
      setError('Erreur lors du chargement des voitures');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...cars];

    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(car =>
        car.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtre par catégorie
    if (selectedCategory) {
      filtered = filtered.filter(car => car.category === selectedCategory);
    }

    // Filtre par statut
    if (selectedStatus) {
      filtered = filtered.filter(car => car.status?.toLowerCase() === selectedStatus.toLowerCase());
    }

    // Filtre par transmission
    if (selectedTransmission) {
      filtered = filtered.filter(car => car.transmission?.toLowerCase() === selectedTransmission.toLowerCase());
    }

    // Filtre par carburant
    if (selectedFuel) {
      filtered = filtered.filter(car => car.fuelType?.toLowerCase() === selectedFuel.toLowerCase());
    }

    // Filtre par prix
    filtered = filtered.filter(car => 
      car.pricePerDay >= priceRange[0] && car.pricePerDay <= priceRange[1]
    );

    // Filtre par année
    filtered = filtered.filter(car => 
      car.year >= yearRange[0] && car.year <= yearRange[1]
    );

    // Tri
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'name':
          aValue = `${a.brand} ${a.model}`.toLowerCase();
          bValue = `${b.brand} ${b.model}`.toLowerCase();
          break;
        case 'price':
          aValue = a.pricePerDay;
          bValue = b.pricePerDay;
          break;
        case 'year':
          aValue = a.year;
          bValue = b.year;
          break;
        case 'status':
          aValue = a.status?.toLowerCase();
          bValue = b.status?.toLowerCase();
          break;
        default:
          aValue = a[sortBy];
          bValue = b[sortBy];
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredCars(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedStatus('');
    setSelectedTransmission('');
    setSelectedFuel('');
    setPriceRange([0, 3000]);
    setYearRange([2010, 2025]);
    setSortBy('name');
    setSortOrder('asc');
  };

  const handleDelete = async () => {
    if (!selectedCar) return;
    
    try {
      setDeleteLoading(true);
      await carService.deleteCar(selectedCar._id);
      setCars(cars.filter(car => car._id !== selectedCar._id));
      setDeleteDialogOpen(false);
      setSelectedCar(null);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      setError('Erreur lors de la suppression de la voiture');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleStatusUpdate = async (carId, statusData) => {
    try {
      await carService.updateCarStatus(carId, statusData);
      setCars(cars.map(car => 
        car._id === carId 
          ? { ...car, status: statusData.status }
          : car
      ));
      setStatusModalOpen(false);
      setSelectedCar(null);
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      setError('Erreur lors de la mise à jour du statut');
    }
  };

  const openStatusModal = (car) => {
    setSelectedCar(car);
    setStatusModalOpen(true);
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: '50vh',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <Zoom in={true}>
            <CircularProgress size={60} sx={{ color: 'primary.main' }} />
          </Zoom>
          <Typography variant="h6" color="text.secondary">
            Chargement des voitures...
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <AdminPageShell>
      <Fade in={true}>
        <PageHeader title="Gestion des voitures" subtitle="Gérez votre flotte de véhicules et leurs disponibilités" />
      </Fade>

      {/* Error Alert */}
      {error && (
        <Fade in={true}>
          <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>
            {error}
          </Alert>
        </Fade>
      )}

      {/* Actions Bar */}
      <Slide direction="up" in={true} timeout={400}>
        <Card
          sx={{
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.1)',
          }}
        >
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/admin/cars/add')}
                  sx={{
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Ajouter une voiture
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  onClick={() => setShowFilters(!showFilters)}
                  sx={{
                    borderRadius: 3,
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Filtres
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={clearFilters}
                  sx={{
                    borderRadius: 3,
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Effacer
                </Button>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {filteredCars.length} voiture{filteredCars.length !== 1 ? 's' : ''} trouvée{filteredCars.length !== 1 ? 's' : ''}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Slide>

      {/* Search and Filters */}
      <Slide direction="up" in={true} timeout={600}>
        <Card sx={{ mb: 4, borderRadius: 4 }}>
          <CardContent>
            <Grid container spacing={3}>
              {/* Search */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Rechercher une voiture..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                    },
                  }}
                />
              </Grid>

              {/* Sort */}
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <FormControl fullWidth sx={{ minWidth: 120 }}>
                    <InputLabel>Trier par</InputLabel>
                    <Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      label="Trier par"
                      sx={{ borderRadius: 3 }}
                    >
                      <MenuItem value="name">Nom</MenuItem>
                      <MenuItem value="price">Prix</MenuItem>
                      <MenuItem value="year">Année</MenuItem>
                      <MenuItem value="status">Statut</MenuItem>
                    </Select>
                  </FormControl>
                  <IconButton
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(99, 102, 241, 0.1)',
                      '&:hover': {
                        background: 'rgba(99, 102, 241, 0.2)',
                      },
                    }}
                  >
                    {sortOrder === 'asc' ? <ArrowUpIcon /> : <ArrowDownIcon />}
                  </IconButton>
                </Box>
              </Grid>

              {/* Advanced Filters */}
              {showFilters && (
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Catégorie</InputLabel>
                        <Select
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          label="Catégorie"
                          sx={{ borderRadius: 3 }}
                        >
                          <MenuItem value="">Toutes</MenuItem>
                          {categories.map((category) => (
                            <MenuItem key={category} value={category}>
                              {category}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Statut</InputLabel>
                        <Select
                          value={selectedStatus}
                          onChange={(e) => setSelectedStatus(e.target.value)}
                          label="Statut"
                          sx={{ borderRadius: 3 }}
                        >
                          <MenuItem value="">Tous</MenuItem>
                          {statuses.map((status) => (
                            <MenuItem key={status} value={status}>
                              {status}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Transmission</InputLabel>
                        <Select
                          value={selectedTransmission}
                          onChange={(e) => setSelectedTransmission(e.target.value)}
                          label="Transmission"
                          sx={{ borderRadius: 3 }}
                        >
                          <MenuItem value="">Toutes</MenuItem>
                          {transmissions.map((transmission) => (
                            <MenuItem key={transmission} value={transmission}>
                              {transmission}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Carburant</InputLabel>
                        <Select
                          value={selectedFuel}
                          onChange={(e) => setSelectedFuel(e.target.value)}
                          label="Carburant"
                          sx={{ borderRadius: 3 }}
                        >
                          <MenuItem value="">Tous</MenuItem>
                          {fuels.map((fuel) => (
                            <MenuItem key={fuel} value={fuel}>
                              {fuel}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography gutterBottom>Prix par jour (€)</Typography>
                      <Slider
                        value={priceRange}
                        onChange={(e, newValue) => setPriceRange(newValue)}
                        valueLabelDisplay="auto"
                        min={0}
                        max={3000}
                        sx={{ color: 'primary.main' }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography gutterBottom>Année</Typography>
                      <Slider
                        value={yearRange}
                        onChange={(e, newValue) => setYearRange(newValue)}
                        valueLabelDisplay="auto"
                        min={2010}
                        max={2025}
                        sx={{ color: 'primary.main' }}
                      />
                    </Grid>
                  </Grid>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>
      </Slide>

      {/* Cars Grid */}
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {filteredCars.map((car, index) => (
          <Grid item xs={12} sm={6} md={4} lg={4} key={car._id}>
            <Grow in={true} timeout={index * 100}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  position: 'relative',
                  overflow: 'hidden',
                  background: 'rgba(255, 255, 255, 0.98)',
                  border: '1px solid #f1f5f9',
                  transition: 'box-shadow 0.2s ease',
                  '&:hover': {
                    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.08)',
                  },
                }}
              >
                {/* Pro gallery with arrows/dots */}
                <Box sx={{ borderBottom: '1px solid #f1f5f9' }}>
                  <CarImageCarousel
                    images={Array.isArray(car.images) ? car.images : (car.images ? [car.images] : [])}
                    variant="large"
                    autoPlay={true}
                    autoPlayDelay={3500}
                    carName={`${car.brand} ${car.model}`}
                  />
                </Box>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          fontWeight: 700, 
                          mb: 0.5,
                          color: 'text.primary',
                        }}
                      >
                        {car.brand} {car.model}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {car.year} • {car.fuelType}
                      </Typography>
                    </Box>
                    <Chip
                      label={car.status}
                      color={getStatusColorMUI(car.status)}
                      size="small"
                      sx={{ 
                        borderRadius: 2, 
                        fontWeight: 600,
                      }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <SpeedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {car.engineSize || '—'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <TransmissionIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {car.transmission}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <FuelIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {car.fuelType}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography 
                    variant="h5" 
                    sx={{ 
                      fontWeight: 800,
                      color: 'text.primary',
                      letterSpacing: '-0.02em',
                      mb: 2,
                    }}
                  >
                    {car.pricePerDay}€/jour
                  </Typography>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {car.description?.substring(0, 100)}...
                  </Typography>
                </CardContent>
                <CardActions sx={{ p: 3, pt: 0 }}>
                  <Box sx={{ display: 'flex', gap: 1, width: '100%', flexWrap: 'wrap' }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<VisibilityIcon />}
                      onClick={() => navigate(`/admin/cars/${car._id}`)}
                      sx={{ borderRadius: 2, borderWidth: 2, flex: 1, minWidth: '120px' }}
                    >
                      Détails
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<EditIcon />}
                      onClick={() => navigate(`/admin/cars/${car._id}/edit`)}
                      sx={{ borderRadius: 2, borderWidth: 2, flex: 1, minWidth: '120px' }}
                    >
                      Modifier
                    </Button>
                    <IconButton
                      size="small"
                      onClick={() => openStatusModal(car)}
                      sx={{ borderRadius: 2, background: 'rgba(99, 102, 241, 0.08)', minWidth: 40, height: 40 }}
                    >
                      <SettingsIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelectedCar(car);
                        setDeleteDialogOpen(true);
                      }}
                      sx={{ borderRadius: 2, background: 'rgba(239, 68, 68, 0.08)', minWidth: 40, height: 40 }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardActions>
              </Card>
            </Grow>
          </Grid>
        ))}
      </Grid>

      {/* Empty State */}
      {filteredCars.length === 0 && !loading && (
        <Fade in={true}>
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <CarIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" color="text.secondary" sx={{ mb: 2 }}>
              Aucune voiture trouvée
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Essayez de modifier vos filtres ou ajoutez une nouvelle voiture
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/admin/cars/add')}
              sx={{
                borderRadius: 3,
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Ajouter une voiture
            </Button>
          </Box>
        </Fade>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: { borderRadius: 4 }
        }}
      >
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer la voiture "{selectedCar?.brand} {selectedCar?.model}" ?
            Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ borderRadius: 2 }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleDelete}
            color="error"
            disabled={deleteLoading}
            sx={{ borderRadius: 2 }}
          >
            {deleteLoading ? <CircularProgress size={20} /> : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Status Modal */}
      <CarStatusModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        car={selectedCar}
        onStatusUpdate={handleStatusUpdate}
      />

      {/* Scroll to Top Button */}
      <Zoom in={showScrollTop}>
        <Fab
          color="primary"
          size="large"
          onClick={handleScrollToTop}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              transform: 'scale(1.1)',
            },
          }}
        >
          <ArrowUpIcon />
        </Fab>
      </Zoom>
    </AdminPageShell>
  );
};

export default CarsListPage; 