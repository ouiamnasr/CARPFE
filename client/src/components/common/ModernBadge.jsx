import React from 'react';
import { Chip, Box } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledBadge = styled(Chip)(({ variant, size, glow, animated }) => ({
  position: 'relative',
  overflow: 'hidden',
  fontWeight: 600,
  textTransform: 'none',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  border: 'none',
  
  // Variantes
  ...(variant === 'primary' && {
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    color: '#ffffff',
    boxShadow: glow ? '0 0 20px rgba(99, 102, 241, 0.4)' : '0 2px 8px rgba(99, 102, 241, 0.3)',
  }),
  ...(variant === 'secondary' && {
    background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
    color: '#ffffff',
    boxShadow: glow ? '0 0 20px rgba(236, 72, 153, 0.4)' : '0 2px 8px rgba(236, 72, 153, 0.3)',
  }),
  ...(variant === 'info' && {
    background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    color: '#ffffff',
    boxShadow: glow ? '0 0 20px rgba(6, 182, 212, 0.4)' : '0 2px 8px rgba(6, 182, 212, 0.3)',
  }),
  ...(variant === 'success' && {
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: '#ffffff',
    boxShadow: glow ? '0 0 20px rgba(16, 185, 129, 0.4)' : '0 2px 8px rgba(16, 185, 129, 0.3)',
  }),
  ...(variant === 'warning' && {
    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    color: '#ffffff',
    boxShadow: glow ? '0 0 20px rgba(245, 158, 11, 0.4)' : '0 2px 8px rgba(245, 158, 11, 0.3)',
  }),
  ...(variant === 'error' && {
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: '#ffffff',
    boxShadow: glow ? '0 0 20px rgba(239, 68, 68, 0.4)' : '0 2px 8px rgba(239, 68, 68, 0.3)',
  }),
  ...(variant === 'outline' && {
    background: 'transparent',
    color: '#6366f1',
    border: '2px solid #6366f1',
    '&:hover': {
      background: 'rgba(99, 102, 241, 0.1)',
    },
  }),
  ...(variant === 'ghost' && {
    background: 'transparent',
    color: '#6366f1',
    '&:hover': {
      background: 'rgba(99, 102, 241, 0.1)',
    },
  }),
  
  // Tailles
  ...(size === 'small' && {
    height: '20px',
    fontSize: '0.75rem',
    '& .MuiChip-label': {
      fontSize: '0.75rem',
    },
  }),
  ...(size === 'medium' && {
    height: '24px',
    fontSize: '0.875rem',
    '& .MuiChip-label': {
      fontSize: '0.875rem',
    },
  }),
  ...(size === 'large' && {
    height: '32px',
    fontSize: '1rem',
    '& .MuiChip-label': {
      fontSize: '1rem',
    },
  }),
  
  // Animation
  ...(animated && {
    animation: 'pulse 2s infinite',
    '@keyframes pulse': {
      '0%, 100%': {
        transform: 'scale(1)',
      },
      '50%': {
        transform: 'scale(1.05)',
      },
    },
  }),
  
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
  
  // Styles pour l'icône et le label
  '& .MuiChip-icon': {
    color: 'inherit',
  },
  '& .MuiChip-label': {
    fontWeight: 600,
  },
}));

const ModernBadge = ({ label, variant = 'primary', size = 'medium', glow = false, animated = false, icon, onDelete, onClick, sx = {}, ...props }) => {
  return (
    <StyledBadge
      label={label}
      variant={variant}
      size={size}
      glow={glow}
      animated={animated}
      icon={icon}
      onDelete={onDelete}
      onClick={onClick}
      sx={sx}
      {...props}
    />
  );
};

export default ModernBadge; 