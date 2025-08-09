import React from 'react';
import { Card, CardContent, Box, Typography } from '@mui/material';
import { ArrowUpward, ArrowDownward } from '@mui/icons-material';

const StatCard = ({
  icon = null,
  value = '-',
  title = '',
  gradient = 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
  trend = null,
  trendUp = true,
  onClick,
}) => {
  return (
    <Card
      role="group"
      onClick={onClick}
      sx={{
        background: gradient,
        color: 'white',
        borderRadius: 4,
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(255, 255, 255, 0.1)',
          opacity: 0,
          transition: 'opacity 0.3s ease',
        },
        '&:hover::before': {
          opacity: 1,
        },
      }}
    >
      <CardContent sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box
            aria-hidden
            sx={{
              p: 1.5,
              borderRadius: 3,
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              display: 'inline-flex',
            }}
          >
            {icon}
          </Box>
          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {trendUp ? (
                <ArrowUpward sx={{ fontSize: 16 }} aria-label="tendance en hausse" />
              ) : (
                <ArrowDownward sx={{ fontSize: 16 }} aria-label="tendance en baisse" />
              )}
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                {trend}
              </Typography>
            </Box>
          )}
        </Box>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          {value}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          {title}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default StatCard;


