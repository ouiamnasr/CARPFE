import React from 'react';
import { Card, Box } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledCard = styled(Card)(({ variant, elevation, hover, glass, gradient }) => ({
  position: 'relative',
  overflow: 'hidden',
  borderRadius: '16px',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  
  // Variante par défaut
  ...(variant === 'default' && {
    background: '#ffffff',
    boxShadow: elevation === 'none' ? 'none' :
               elevation === 'light' ? '0 1px 3px rgba(0, 0, 0, 0.1)' :
               elevation === 'medium' ? '0 4px 6px rgba(0, 0, 0, 0.1)' :
               '0 10px 15px rgba(0, 0, 0, 0.1)',
  }),
  
  // Variante glass
  ...(glass && {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  }),
  
  // Gradients
  ...(gradient === 'primary' && {
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    color: '#ffffff',
  }),
  ...(gradient === 'secondary' && {
    background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
    color: '#ffffff',
  }),
  ...(gradient === 'info' && {
    background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(8, 145, 178, 0.1) 100%)',
    border: '1px solid rgba(6, 182, 212, 0.2)',
  }),
  
  // Effet hover
  ...(hover && {
    '&:hover': {
      transform: 'translateY(-8px)',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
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
    zIndex: 1,
  },
  
  '&:hover::before': {
    left: '100%',
  },
}));

const ModernCard = ({ children, variant = 'default', elevation = 'medium', hover = true, glass = false, gradient = null, sx = {}, ...props }) => {
  return (
    <StyledCard
      variant={variant}
      elevation={elevation}
      hover={hover}
      glass={glass}
      gradient={gradient}
      sx={sx}
      {...props}
    >
      <Box className="card-content" sx={{ position: 'relative', zIndex: 2 }}>
        {children}
      </Box>
    </StyledCard>
  );
};

export default ModernCard; 