import React from 'react';
import { Box, Typography } from '@mui/material';

const PageHeader = React.forwardRef(function PageHeader({ title, subtitle, actionsRight = null }, ref) {
  return (
    <Box ref={ref} sx={{ mb: 4, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
      <Box>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontWeight: 700,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 0.5,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="h6" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {actionsRight && <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{actionsRight}</Box>}
    </Box>
  );
});

export default PageHeader;


