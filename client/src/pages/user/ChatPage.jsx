import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Badge,
  Chip,
  Divider,
  TextField,
  IconButton,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Send as SendIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  Chat as ChatIcon
} from '@mui/icons-material';
import { messageService } from '../../services/messageService';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

dayjs.locale('fr');

const ChatPage = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await messageService.getConversations();
      
      if (response.data?.success) {
        setConversations(response.data.data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des conversations:', error);
      setError('Erreur lors du chargement des conversations');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      setLoading(true);
      const response = await messageService.getMessages(conversationId);
      
      if (response.data?.success) {
        setMessages(response.data.data);
        setSelectedConversation(conversationId);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des messages:', error);
      setError('Erreur lors du chargement des messages');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      // Trouver l'autre utilisateur dans la conversation
      const conversation = conversations.find(c => c.conversationId === selectedConversation);
      const otherUser = conversation?.otherUser;

      const response = await messageService.sendMessage(
        otherUser._id,
        newMessage.trim()
      );

      if (response.data?.success) {
        setNewMessage('');
        // Recharger les messages
        await loadMessages(selectedConversation);
        // Recharger les conversations
        await loadConversations();
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
      setError('Erreur lors de l\'envoi du message');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (date) => {
    return dayjs(date).format('HH:mm');
  };

  const formatDate = (date) => {
    const now = dayjs();
    const messageDate = dayjs(date);
    
    if (now.isSame(messageDate, 'day')) {
      return 'Aujourd\'hui';
    } else if (now.subtract(1, 'day').isSame(messageDate, 'day')) {
      return 'Hier';
    } else {
      return messageDate.format('DD/MM/YYYY');
    }
  };

  if (loading && conversations.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
        <ChatIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
        Messagerie
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ height: '70vh' }}>
        {/* Liste des conversations */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ height: '100%', overflow: 'hidden' }}>
            <CardHeader
              title="Conversations"
              titleTypographyProps={{ variant: 'h6' }}
            />
            <Box sx={{ height: 'calc(100% - 70px)', overflow: 'auto' }}>
              {conversations.length === 0 ? (
                <Box p={3} textAlign="center">
                  <Typography variant="body2" color="text.secondary">
                    Aucune conversation
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    Utilisez le bouton de chat flottant pour commencer une conversation
                  </Typography>
                </Box>
              ) : (
                <List>
                  {conversations.map((conversation, index) => {
                    const otherUser = conversation.otherUser;
                    const isSelected = selectedConversation === conversation.conversationId;
                    
                    return (
                      <React.Fragment key={conversation.conversationId}>
                        <ListItem
                          button
                          selected={isSelected}
                          onClick={() => loadMessages(conversation.conversationId)}
                        >
                          <ListItemAvatar>
                            <Badge
                              badgeContent={conversation.unreadCount}
                              color="error"
                              invisible={conversation.unreadCount === 0}
                            >
                              <Avatar>
                                {otherUser.role === 'admin' ? <AdminIcon /> : <PersonIcon />}
                              </Avatar>
                            </Badge>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Box display="flex" alignItems="center" gap={1}>
                                <Typography variant="body2" fontWeight="medium">
                                  {otherUser.firstName} {otherUser.lastName}
                                </Typography>
                                {conversation.unreadCount > 0 && (
                                  <Chip
                                    label={conversation.unreadCount}
                                    size="small"
                                    color="error"
                                  />
                                )}
                              </Box>
                            }
                            secondary={
                              <Typography variant="caption" color="text.secondary" noWrap>
                                {conversation.lastMessage.content}
                              </Typography>
                            }
                          />
                        </ListItem>
                        {index < conversations.length - 1 && <Divider />}
                      </React.Fragment>
                    );
                  })}
                </List>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Zone de messages */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {selectedConversation ? (
              <>
                {/* En-tête de la conversation */}
                <CardHeader
                  title={
                    (() => {
                      const conversation = conversations.find(c => c.conversationId === selectedConversation);
                      const otherUser = conversation ? conversation.otherUser : null;
                      return otherUser ? `${otherUser.firstName} ${otherUser.lastName}` : 'Conversation';
                    })()
                  }
                  subheader={`${messages.length} message(s)`}
                />

                {/* Messages */}
                <Box flex={1} overflow="auto" p={2}>
                  {messages.map((message, index) => {
                    const isOwnMessage = message.sender._id === localStorage.getItem('userId');
                    const showDate = index === 0 || 
                      !dayjs(message.createdAt).isSame(messages[index - 1].createdAt, 'day');

                    return (
                      <Box key={message._id}>
                        {showDate && (
                          <Box textAlign="center" my={1}>
                            <Chip
                              label={formatDate(message.createdAt)}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        )}
                        
                        <Box
                          display="flex"
                          justifyContent={isOwnMessage ? 'flex-end' : 'flex-start'}
                          mb={1}
                        >
                          <Paper
                            sx={{
                              p: 1,
                              maxWidth: '70%',
                              backgroundColor: isOwnMessage ? 'primary.main' : 'grey.100',
                              color: isOwnMessage ? 'white' : 'text.primary'
                            }}
                          >
                            <Typography variant="body2">
                              {message.content}
                            </Typography>
                            <Typography
                              variant="caption"
                              color={isOwnMessage ? 'rgba(255,255,255,0.7)' : 'text.secondary'}
                              display="block"
                              textAlign="right"
                              mt={0.5}
                            >
                              {formatTime(message.createdAt)}
                            </Typography>
                          </Paper>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>

                {/* Zone de saisie */}
                <Box p={2} borderTop={1} borderColor="divider">
                  <Box display="flex" gap={1}>
                    <TextField
                      fullWidth
                      variant="outlined"
                      placeholder="Tapez votre message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      size="small"
                    />
                    <IconButton
                      color="primary"
                      onClick={sendMessage}
                      disabled={!newMessage.trim()}
                    >
                      <SendIcon />
                    </IconButton>
                  </Box>
                </Box>
              </>
            ) : (
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                height="100%"
                color="text.secondary"
              >
                <Typography variant="body2">
                  Sélectionnez une conversation pour commencer
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ChatPage; 