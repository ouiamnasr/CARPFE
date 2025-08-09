import React from 'react';
import { Button, Box, CircularProgress } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledButton = styled(Button)(({ theme, variant, size, loading, glow }) => ({
  position: 'relative',
  overflow: 'hidden',
  borderRadius: '12px',
  fontWeight: 600,
  textTransform: 'none',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  border: 'none',
  
  // Variantes
  ...(variant === 'primary' && {
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    color: '#ffffff',
    '&:hover': {
      background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
      transform: 'translateY(-2px)',
      boxShadow: glow ? '0 0 20px rgba(99, 102, 241, 0.4)' : '0 8px 20px rgba(99, 102, 241, 0.3)',
    },
  }),
  ...(variant === 'secondary' && {
    background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
    color: '#ffffff',
    '&:hover': {
      background: 'linear-gradient(135deg, #db2777 0%, #ea580c 100%)',
      transform: 'translateY(-2px)',
      boxShadow: glow ? '0 0 20px rgba(236, 72, 153, 0.4)' : '0 8px 20px rgba(236, 72, 153, 0.3)',
    },
  }),
  ...(variant === 'info' && {
    background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    color: '#ffffff',
    '&:hover': {
      background: 'linear-gradient(135deg, #0891b2 0%, #0e7490 100%)',
      transform: 'translateY(-2px)',
      boxShadow: glow ? '0 0 20px rgba(6, 182, 212, 0.4)' : '0 8px 20px rgba(6, 182, 212, 0.3)',
    },
  }),
  ...(variant === 'outline' && {
    background: 'transparent',
    color: '#6366f1',
    border: '2px solid #6366f1',
    '&:hover': {
      background: 'rgba(99, 102, 241, 0.1)',
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 20px rgba(99, 102, 241, 0.2)',
    },
  }),
  ...(variant === 'ghost' && {
    background: 'transparent',
    color: '#6366f1',
    '&:hover': {
      background: 'rgba(99, 102, 241, 0.1)',
      transform: 'translateY(-2px)',
    },
  }),
  
  // Tailles
  ...(size === 'small' && {
    padding: '8px 16px',
    fontSize: '0.875rem',
  }),
  ...(size === 'medium' && {
    padding: '12px 24px',
    fontSize: '1rem',
  }),
  ...(size === 'large' && {
    padding: '16px 32px',
    fontSize: '1.125rem',
  }),
  
  // États
  ...(loading && {
    pointerEvents: 'none',
  }),
  
  '&:disabled': {
    opacity: 0.6,
    cursor: 'not-allowed',
    transform: 'none !important',
  },
  
  // Effet de brillance
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
    transition: 'left 0.5s',
  },
  
  '&:hover::before': {
    left: '100%',
  },
}));

const LoadingSpinner = ({ size, variant }) => (
  <CircularProgress
    size={size}
    sx={{
      color: variant === 'outline' || variant === 'ghost' ? '#6366f1' : '#ffffff',
    }}
  />
);

const ModernButton = ({ children, variant = 'primary', size = 'medium', loading = false, disabled = false, glow = false, startIcon, endIcon, onClick, fullWidth = false, type = 'button', ...props }) => {
  return (
    <StyledButton
      variant={variant}
      size={size}
      loading={loading}
      glow={glow}
      disabled={disabled || loading}
      onClick={onClick}
      fullWidth={fullWidth}
      type={type}
      startIcon={!loading ? startIcon : null}
      endIcon={!loading ? endIcon : null}
      {...props}
    >
      {loading && <LoadingSpinner size={24} variant={variant} />}
      <Box sx={{ opacity: loading ? 0 : 1, transition: 'opacity 0.2s ease' }}>
        {children}
      </Box>
    </StyledButton>
  );
};

export default ModernButton; 