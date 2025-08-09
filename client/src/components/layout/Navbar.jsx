import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Avatar,
  Chip,
  Badge,
  Stack,
  Paper,
  Fade,
  Grow,
  Slide,
  Container,
  Tooltip,
  useScrollTrigger,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Person as PersonIcon,
  Dashboard as DashboardIcon,
  DirectionsCar as CarIcon,
  Assessment as StatsIcon,
  ExitToApp as LogoutIcon,
  Home as HomeIcon,
  BookOnline as ReservationIcon,
  Category as CategoryIcon,
  Notifications as NotificationsIcon,
  Close as CloseIcon,
  AdminPanelSettings as AdminIcon,
  Payment as PaymentIcon,
  Chat as ChatIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  KeyboardArrowDown as ArrowDownIcon,
  KeyboardArrowUp as ArrowUpIcon,
} from '@mui/icons-material';
import { logout } from '../../features/auth/authSlice';
import { messageService } from '../../services/messageService';

const Navbar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Détecter le scroll pour changer le style de la navbar
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 100,
  });

  useEffect(() => {
    setScrolled(trigger);
  }, [trigger]);

  // Charger le compteur de notifications (messages non lus)
  useEffect(() => {
    let intervalId;
    const loadUnread = async () => {
      if (!isAuthenticated) {
        setUnreadCount(0);
        return;
      }
      try {
        const resp = await messageService.getUnreadCount();
        const count = resp?.data?.data?.unreadCount ?? 0;
        setUnreadCount(count);
      } catch (e) {
        // Ne pas spammer la console; garder silencieux
      }
    };

    loadUnread();
    intervalId = setInterval(loadUnread, 30000);
    return () => clearInterval(intervalId);
  }, [isAuthenticated]);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    sessionStorage.clear();
    handleMenuClose();
    window.location.href = '/login';
  };

  const userMenuItems = [
    { 
      label: 'Dashboard', 
      path: '/dashboard', 
      icon: DashboardIcon,
      color: '#6366f1',
      description: 'Vue d\'ensemble de votre compte'
    },
    { 
      label: 'Véhicules', 
      path: '/cars', 
      icon: CarIcon,
      color: '#ec4899',
      description: 'Découvrez notre flotte'
    },
    { 
      label: 'Réservations', 
      path: '/mes-reservations', 
      icon: ReservationIcon,
      color: '#06b6d4',
      description: 'Gérez vos réservations'
    },
    // Paiements (historique) retiré du menu utilisateur
    { 
      label: 'Mon Profil', 
      path: '/profile', 
      icon: PersonIcon,
      color: '#8b5cf6',
      description: 'Gérez votre profil'
    },
    { 
      label: 'Chat', 
      path: '/chat', 
      icon: ChatIcon,
      color: '#ef4444',
      description: 'Support en ligne'
    },
  ];

  const adminMenuItems = [
    { 
      label: 'Dashboard', 
      path: '/admin/dashboard', 
      icon: DashboardIcon,
      color: '#6366f1',
      description: 'Gestion administrative'
    },
    { 
      label: 'Véhicules', 
      path: '/admin/cars', 
      icon: CarIcon,
      color: '#ec4899',
      description: 'Gestion de la flotte'
    },
    { 
      label: 'Catégories', 
      path: '/admin/categories', 
      icon: CategoryIcon,
      color: '#06b6d4',
      description: 'Organisation des catégories'
    },
    { 
      label: 'Réservations', 
      path: '/admin/reservations', 
      icon: ReservationIcon,
      color: '#10b981',
      description: 'Suivi des réservations'
    },
    { 
      label: 'Récap. jour', 
      path: '/admin/reservations-summary', 
      icon: ReservationIcon,
      color: '#22c55e',
      description: 'Tableau récapitulatif journalier'
    },
    { 
      label: 'Clients', 
      path: '/admin/clients', 
      icon: PersonIcon,
      color: '#f59e0b',
      description: 'Gestion des clients'
    },
    { 
      label: 'Chat', 
      path: '/admin/messages', 
      icon: ChatIcon,
      color: '#ef4444',
      description: 'Support client'
    },
  ];

  const publicMenuItems = [
    { 
      label: 'Accueil', 
      path: '/', 
      icon: HomeIcon,
      color: '#6366f1'
    },
    { 
      label: 'Nos Véhicules', 
      path: '/cars', 
      icon: CarIcon,
      color: '#ec4899'
    },
  ];

  const menuItems = isAuthenticated
    ? user?.role === 'admin'
      ? adminMenuItems
      : userMenuItems
    : publicMenuItems;

  const renderMobileMenu = () => (
    <Drawer
      anchor="right"
      open={mobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 320 },
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          border: 'none',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        }
      }}
    >
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography
            variant="h5"
            sx={{
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 700,
            }}
          >
            NASCAR
          </Typography>
          <IconButton
            onClick={() => setMobileMenuOpen(false)}
            sx={{
              color: 'text.primary',
              '&:hover': {
                background: 'rgba(99, 102, 241, 0.1)',
              }
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        <List sx={{ pt: 2 }}>
          {menuItems.map((item, index) => (
            <Slide direction="left" in timeout={200 + index * 100} key={item.path}>
              <ListItem
                component={RouterLink}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                sx={{
                  mb: 1,
                  borderRadius: 2,
                  background: location.pathname === item.path 
                    ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)'
                    : 'transparent',
                  border: location.pathname === item.path 
                    ? '1px solid rgba(99, 102, 241, 0.2)'
                    : '1px solid transparent',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: 'rgba(99, 102, 241, 0.05)',
                    transform: 'translateX(8px)',
                  }
                }}
              >
                <ListItemIcon>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    }}
                  >
                    <item.icon sx={{ color: 'white', fontSize: 20 }} />
                  </Box>
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  secondary={item.description}
                  primaryTypographyProps={{
                    fontWeight: location.pathname === item.path ? 600 : 500,
                    color: location.pathname === item.path ? 'primary.main' : 'text.primary',
                  }}
                  secondaryTypographyProps={{
                    fontSize: '0.75rem',
                    color: 'text.secondary',
                  }}
                />
              </ListItem>
            </Slide>
          ))}
        </List>

        {isAuthenticated && (
          <>
            <Divider sx={{ my: 3 }} />
            <Box sx={{ p: 2, borderRadius: 2, background: 'rgba(99, 102, 241, 0.05)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar
                  src={user?.avatar}
                  sx={{ 
                    width: 48, 
                    height: 48, 
                    mr: 2,
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  }}
                >
                  {user?.name?.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {user?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user?.email}
                  </Typography>
                </Box>
              </Box>
              <Button
                fullWidth
                variant="outlined"
                onClick={handleLogout}
                startIcon={<LogoutIcon />}
                sx={{
                  borderColor: '#ef4444',
                  color: '#ef4444',
                  '&:hover': {
                    borderColor: '#dc2626',
                    background: 'rgba(239, 68, 68, 0.05)',
                  }
                }}
              >
                Se déconnecter
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(0,0,0,0.06)',
          transition: 'all 0.3s ease',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.06)'
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ px: { xs: 0 } }}>
            {/* Logo */}
            <Fade in timeout={1000}>
              <Box
                component={RouterLink}
                to="/"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  textDecoration: 'none',
                  mr: { xs: 2, md: 4 },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 6px 18px rgba(79, 70, 229, 0.35)',
                    }}
                  >
                    <SpeedIcon sx={{ color: 'white', fontSize: 20 }} />
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{
                      color: '#0f172a',
                      fontWeight: 800,
                      letterSpacing: 0.4,
                    }}
                  >
                    NASCAR
                  </Typography>
                </Box>
                
              </Box>
            </Fade>

            {/* Navigation Desktop */}
            {!isMobile && (
              <Grow in timeout={1200}>
                <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                  {menuItems.map((item) => (
                    <Tooltip
                      key={item.path}
                      title={item.description || item.label}
                      placement="bottom"
                      arrow
                    >
                      <Button
                        component={RouterLink}
                        to={item.path}
                        sx={{
                          mx: 0.5,
                          px: 1.75,
                          py: 0.75,
                          borderRadius: 999,
                          color: location.pathname.startsWith(item.path) 
                            ? 'primary.main' 
                            : 'text.primary',
                          background: location.pathname.startsWith(item.path) 
                            ? 'rgba(15, 23, 42, 0.06)'
                            : 'transparent',
                          fontWeight: 600,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: 'rgba(15, 23, 42, 0.06)',
                            transform: 'translateY(-1px)',
                          }
                        }}
                      >
                        {item.label}
                      </Button>
                    </Tooltip>
                  ))}
                </Box>
              </Grow>
            )}

            {/* Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {isAuthenticated ? (
                <>
                  {/* Notifications */}
                  <Tooltip title="Messages non lus" arrow>
                    <IconButton
                      sx={{
                        color: '#0f172a',
                        '&:hover': {
                          background: 'rgba(15, 23, 42, 0.06)',
                        }
                      }}
                      onClick={() => {
                        if (user?.role === 'admin') {
                          navigate('/admin/messages');
                        } else {
                          navigate('/chat');
                        }
                      }}
                    >
                      <Badge badgeContent={unreadCount} color="error" overlap="circular">
                        <NotificationsIcon />
                      </Badge>
                    </IconButton>
                  </Tooltip>

                  {/* User Menu */}
                  <Tooltip title="Menu utilisateur" arrow>
                    <IconButton
                      onClick={handleProfileMenuOpen}
                      sx={{
                        color: '#0f172a',
                        '&:hover': {
                          background: 'rgba(15, 23, 42, 0.06)',
                        }
                      }}
                    >
                      <Avatar
                        src={user?.avatar}
                        sx={{
                          width: 36,
                          height: 36,
                          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                        }}
                      >
                        {user?.name?.charAt(0)}
                      </Avatar>
                    </IconButton>
                  </Tooltip>

                  {/* User Dropdown Menu */}
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    PaperProps={{
                      sx: {
                        mt: 1,
                        minWidth: 280,
                        borderRadius: 3,
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                      }
                    }}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  >
                    {/* User Info */}
                    <Box sx={{ p: 2, borderBottom: '1px solid rgba(0, 0, 0, 0.1)' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Avatar
                          src={user?.avatar}
                          sx={{
                            width: 48,
                            height: 48,
                            mr: 2,
                            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                          }}
                        >
                          {user?.name?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" fontWeight={600}>
                            {user?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {user?.email}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={user?.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                        size="small"
                        sx={{
                          background: user?.role === 'admin' 
                            ? 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)'
                            : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                          color: 'white',
                          fontWeight: 600,
                        }}
                      />
                    </Box>

                    {/* Menu Items */}
                    {menuItems.map((item) => (
                      <MenuItem
                        key={item.path}
                        component={RouterLink}
                        to={item.path}
                        onClick={handleMenuClose}
                        sx={{
                          py: 1.5,
                          px: 2,
                          mx: 1,
                          borderRadius: 2,
                          mb: 0.5,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            background: 'rgba(99, 102, 241, 0.1)',
                            transform: 'translateX(8px)',
                          }
                        }}
                      >
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: item.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mr: 2,
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                          }}
                        >
                          <item.icon sx={{ color: 'white', fontSize: 16 }} />
                        </Box>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {item.label}
                          </Typography>
                          {item.description && (
                            <Typography variant="caption" color="text.secondary">
                              {item.description}
                            </Typography>
                          )}
                        </Box>
                      </MenuItem>
                    ))}

                    <Divider sx={{ my: 1 }} />

                    {/* Logout */}
                    <MenuItem
                      onClick={handleLogout}
                      sx={{
                        py: 1.5,
                        px: 2,
                        mx: 1,
                        borderRadius: 2,
                        color: '#ef4444',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          background: 'rgba(239, 68, 68, 0.1)',
                          transform: 'translateX(8px)',
                        }
                      }}
                    >
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: '#ef4444',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mr: 2,
                          boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                        }}
                      >
                        <LogoutIcon sx={{ color: 'white', fontSize: 16 }} />
                      </Box>
                      <Typography variant="body2" fontWeight={500}>
                        Se déconnecter
                      </Typography>
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <>
                  <Button
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    sx={{
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: 'primary.dark',
                        background: 'rgba(99, 102, 241, 0.05)',
                      }
                    }}
                  >
                    Se connecter
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/register"
                    variant="contained"
                    sx={{
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      fontWeight: 600,
                      '&:hover': {
                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                      }
                    }}
                  >
                    S'inscrire
                  </Button>
                </>
              )}

              {/* Mobile Menu Button */}
              {isMobile && (
                <IconButton
                  onClick={() => setMobileMenuOpen(true)}
                  sx={{
                    color: 'text.primary',
                    '&:hover': {
                      background: 'rgba(99, 102, 241, 0.1)',
                    }
                  }}
                >
                  <MenuIcon />
                </IconButton>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Spacer pour le contenu */}
      <Toolbar />

      {/* Mobile Menu */}
      {renderMobileMenu()}
    </>
  );
};

export default Navbar; 