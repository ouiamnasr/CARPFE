import React, { useState, useEffect } from 'react';
import {
  Snackbar,
  Alert,
  AlertTitle,
  Slide,
  Stack,
  Box,
  IconButton,
  LinearProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Chip,
} from '@mui/material';
import {
  Close,
  CheckCircle,
  Error,
  Warning,
  Info,
  HourglassEmpty,
  Notifications,
} from '@mui/icons-material';
import notificationSystem from '../../utils/notificationSystem';

// Composant pour une notification individuelle
const NotificationItem = ({ notification, onClose, onAction }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle />;
      case 'error':
        return <Error />;
      case 'warning':
        return <Warning />;
      case 'info':
        return <Info />;
      case 'loading':
        return <HourglassEmpty />;
      case 'progress':
        return <HourglassEmpty />;
      default:
        return <Info />;
    }
  };

  const getSeverity = (type) => {
    switch (type) {
      case 'success':
        return 'success';
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'loading':
      case 'progress':
      case 'info':
      default:
        return 'info';
    }
  };

  if (notification.type === 'confirm') {
    return (
      <Dialog open onClose={() => onClose(notification.id)}>
        <DialogTitle>{notification.title}</DialogTitle>
        <DialogContent>
          <Typography>{notification.message}</Typography>
        </DialogContent>
        <DialogActions>
          {notification.actions?.map((action, index) => (
            <Button
              key={index}
              variant={action.primary ? 'contained' : 'outlined'}
              onClick={() => {
                action.action();
                onClose(notification.id);
              }}
            >
              {action.label}
            </Button>
          ))}
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <Alert
      severity={getSeverity(notification.type)}
      icon={getIcon(notification.type)}
      action={
        <IconButton
          size="small"
          onClick={() => onClose(notification.id)}
          sx={{ color: 'inherit' }}
        >
          <Close fontSize="small" />
        </IconButton>
      }
      sx={{
        mb: 1,
        minWidth: 350,
        maxWidth: 500,
        '& .MuiAlert-message': {
          width: '100%'
        }
      }}
    >
      <AlertTitle>{notification.title}</AlertTitle>
      <Typography variant="body2">{notification.message}</Typography>
      
      {notification.details && (
        <Typography variant="caption" display="block" sx={{ mt: 1, opacity: 0.8 }}>
          {notification.details}
        </Typography>
      )}

      {notification.type === 'progress' && typeof notification.progress === 'number' && (
        <Box sx={{ mt: 1 }}>
          <LinearProgress
            variant="determinate"
            value={notification.progress}
            sx={{ height: 6, borderRadius: 3 }}
          />
          <Typography variant="caption" sx={{ mt: 0.5 }}>
            {notification.progress}%
          </Typography>
        </Box>
      )}

      {notification.actions && notification.actions.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          {notification.actions.map((action, index) => (
            <Button
              key={index}
              size="small"
              variant={action.primary ? 'contained' : 'outlined'}
              onClick={() => {
                action.action();
                if (!action.keepOpen) {
                  onClose(notification.id);
                }
              }}
            >
              {action.label}
            </Button>
          ))}
        </Stack>
      )}
    </Alert>
  );
};

// Transition pour les notifications
function SlideTransition(props) {
  return <Slide {...props} direction="left" />;
}

// Provider principal des notifications
const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const unsubscribe = notificationSystem.subscribe(setNotifications);
    return unsubscribe;
  }, []);

  const handleClose = (id) => {
    notificationSystem.removeNotification(id);
  };

  const handleAction = (action) => {
    if (typeof action === 'function') {
      action();
    }
  };

  return (
    <>
      {children}
      
      {/* Container pour les notifications */}
      <Box
        sx={{
          position: 'fixed',
          top: 16,
          right: 16,
          zIndex: 9999,
          maxHeight: 'calc(100vh - 32px)',
          overflow: 'auto',
          pointerEvents: 'none',
          '& > *': {
            pointerEvents: 'auto'
          }
        }}
      >
        <Stack spacing={1}>
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onClose={handleClose}
              onAction={handleAction}
            />
          ))}
        </Stack>
      </Box>

      {/* Notifications flottantes pour les types spéciaux */}
      {notifications
        .filter(n => n.type === 'toast')
        .map((notification) => (
          <Snackbar
            key={notification.id}
            open={true}
            autoHideDuration={notification.duration}
            onClose={() => handleClose(notification.id)}
            TransitionComponent={SlideTransition}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Alert
              onClose={() => handleClose(notification.id)}
              severity={getSeverity(notification.type)}
            >
              {notification.message}
            </Alert>
          </Snackbar>
        ))}
    </>
  );
};

export default NotificationProvider; 