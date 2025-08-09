import React from 'react';
import { Card, CardContent, Box, Typography, Chip } from '@mui/material';

const AnalyticsCard = ({ title, subtitle, chipLabel, height = 280, children }) => {
  return (
    <Card sx={{ borderRadius: 4 }}>
      <CardContent sx={{ height: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          {chipLabel && <Chip label={chipLabel} size="small" color="info" sx={{ borderRadius: 2 }} />}
        </Box>
        <Box sx={{ height }}>
          {children}
        </Box>
      </CardContent>
    </Card>
  );
};

export default AnalyticsCard;


