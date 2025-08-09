import React from 'react';
import { Box, Typography, Button } from '@mui/material';

const EmptyState = ({ title = 'Aucune donnée', subtitle, actionLabel, onAction }) => {
  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Box
        aria-hidden
        sx={{
          width: 96,
          height: 96,
          borderRadius: '50%',
          mx: 'auto',
          mb: 2,
          background: 'linear-gradient(135deg, #eef2ff 0%, #fdf2f8 100%)',
          border: '1px dashed #e2e8f0',
        }}
      />
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {subtitle}
        </Typography>
      )}
      {actionLabel && (
        <Button onClick={onAction} variant="contained" size="small">
          {actionLabel}
        </Button>
      )}
    </Box>
  );
};

export default EmptyState;


