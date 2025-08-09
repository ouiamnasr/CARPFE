import React from 'react';
import { Button } from '@mui/material';

const QuickActionButton = ({ variant = 'contained', startIcon, children, onClick }) => {
  return (
    <Button
      variant={variant}
      startIcon={startIcon}
      onClick={onClick}
      fullWidth
      sx={{
        borderRadius: 3,
        py: 1.5,
        borderWidth: variant === 'outlined' ? 2 : undefined,
        background:
          variant === 'contained'
            ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
            : undefined,
        '&:hover':
          variant === 'contained'
            ? {
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                transform: 'translateY(-2px)',
              }
            : {
                borderWidth: 2,
                transform: 'translateY(-2px)',
              },
      }}
    >
      {children}
    </Button>
  );
};

export default QuickActionButton;


