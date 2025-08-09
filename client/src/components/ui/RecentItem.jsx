import React from 'react';
import { Box, Avatar, Typography, Chip } from '@mui/material';

const RecentItem = ({
  avatarSrc,
  avatarFallback,
  title,
  subtitle,
  statusColor = 'default',
  statusLabel,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 2,
        borderRadius: 3,
        background: 'rgba(99, 102, 241, 0.05)',
        transition: 'all 0.3s ease',
        '&:hover': {
          background: 'rgba(99, 102, 241, 0.1)',
          transform: 'translateX(8px)',
        },
      }}
    >
      <Avatar src={avatarSrc} sx={{ width: 48, height: 48, borderRadius: 2 }}>
        {avatarFallback}
      </Avatar>
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </Box>
      {statusLabel && (
        <Chip label={statusLabel} color={statusColor} size="small" sx={{ borderRadius: 2 }} />
      )}
    </Box>
  );
};

export default RecentItem;


