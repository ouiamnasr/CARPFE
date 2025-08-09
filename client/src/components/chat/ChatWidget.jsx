import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Paper,
  IconButton,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  Badge,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  Avatar,
  CircularProgress
} from '@mui/material';
import {
  Chat as ChatIcon,
  Send as SendIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { messageService } from '../../services/messageService';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

dayjs.locale('fr');

const ChatWidget = ({ isAdmin = false }) => {
  console.log('ChatWidget rendered, isAdmin:', isAdmin);
  const { user } = useSelector((state) => state.auth);
  
  const [open, setOpen] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [newConversationMessage, setNewConversationMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Vérifier l'authentification au montage
  useEffect(() => {
    const token = sessionStorage.getItem('accessToken');
    setIsAuthenticated(!!token);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (open && selectedConversation) {
      scrollToBottom();
    }
  }, [messages, open, selectedConversation]);

  // Charger les conversations seulement si authentifié
  const loadConversations = async () => {
    if (!isAuthenticated) return;
    
    const token = sessionStorage.getItem('accessToken');
    if (!token) return;
    
    try {
      setLoading(true);
      const response = isAdmin 
        ? await messageService.getAdminConversations()
        : await messageService.getConversations();
      
      console.log('Conversations response:', response.data);
      
      if (response.data?.success) {
        setConversations(response.data.data);
        console.log('Conversations loaded:', response.data.data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Charger les messages seulement si authentifié
  const loadMessages = async (conversationId) => {
    if (!isAuthenticated) return;
    
    const token = sessionStorage.getItem('accessToken');
    if (!token) return;
    
    try {
      setLoading(true);
      console.log('Loading messages for conversation:', conversationId);
      const response = await messageService.getMessages(conversationId);
      
      console.log('Messages response:', response.data);
      
      if (response.data?.success) {
        setMessages(response.data.data);
        setSelectedConversation(conversationId);
        
        // Marquer comme lu
        try {
          await messageService.markAsRead(conversationId);
          // Recharger le compteur de messages non lus
          await loadUnreadCount();
        } catch (error) {
          console.error('Erreur lors du marquage comme lu:', error);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des messages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Charger le compteur de messages non lus seulement si authentifié
  const loadUnreadCount = async () => {
    if (!isAuthenticated) return;
    
    const token = sessionStorage.getItem('accessToken');
    if (!token) return;
    
    try {
      const response = await messageService.getUnreadCount();
      if (response.data?.success) {
        setUnreadCount(response.data.data.unreadCount);
      }
    } catch (error) {
      console.error('Erreur lors du chargement du compteur:', error);
    }
  };

  // Charger les données au montage seulement si authentifié
  useEffect(() => {
    if (isAuthenticated) {
      loadConversations();
      loadUnreadCount();
    }
  }, [isAuthenticated]);

  // Rafraîchir périodiquement seulement si authentifié
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      loadUnreadCount();
      if (selectedConversation) {
        loadMessages(selectedConversation);
      }
    }, 30000); // Rafraîchir toutes les 30 secondes

    return () => clearInterval(interval);
  }, [selectedConversation, isAuthenticated]);

  const sendMessage = async () => {
    if (!isAuthenticated) return;
    
    const token = sessionStorage.getItem('accessToken');
    if (!token) return;
    
    console.log('sendMessage called, newMessage:', newMessage, 'selectedConversation:', selectedConversation);
    
    if (!newMessage.trim()) return;

    // Si aucune conversation sélectionnée (client) → démarrer avec admin
    if (!selectedConversation && !isAdmin) {
      try {
        const resp = await messageService.startConversationWithAdmin(newMessage.trim());
        if (resp.data?.success) {
          setNewMessage('');
          const conversationId = resp.data.data?.conversationId;
          await loadConversations();
          if (conversationId) {
            await loadMessages(conversationId);
          }
        }
      } catch (err) {
        console.error('Erreur démarrage conversation avec admin:', err);
      }
      return;
    }

    try {
      // Trouver l'autre utilisateur dans la conversation
      const conversation = conversations.find(c => c._id === selectedConversation || c.conversationId === selectedConversation);
      console.log('Found conversation:', conversation);
      
      const otherUser = conversation?.otherUser || conversation?.lastMessage?.sender;
      console.log('Other user:', otherUser);

      if (!otherUser?._id) {
        console.error('No other user found in conversation');
        return;
      }

      // Empêcher l'admin de s'envoyer un message à lui-même
      if (isAdmin && (otherUser?._id === user?._id || otherUser?.role === 'admin')) {
        console.warn('Blocked self messaging');
        return;
      }

      const response = await messageService.sendMessage(
        otherUser._id,
        newMessage.trim()
      );

      console.log('Send message response:', response.data);

      if (response.data?.success) {
        setNewMessage('');
        // Recharger les messages
        await loadMessages(selectedConversation);
        // Recharger les conversations pour mettre à jour le dernier message
        await loadConversations();
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
    }
  };

  const startConversationWithAdmin = async () => {
    if (!isAuthenticated || !newConversationMessage.trim()) return;
    try {
      const resp = await messageService.startConversationWithAdmin(newConversationMessage.trim());
      if (resp.data?.success) {
        setNewConversationMessage('');
        const conversationId = resp.data.data?.conversationId;
        await loadConversations();
        if (conversationId) {
          await loadMessages(conversationId);
        }
      }
    } catch (e) {
      console.error('Erreur démarrage conversation admin:', e);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      await messageService.deleteMessage(messageId);
      try {
        await loadMessages(selectedConversation);
      } catch (e) {
        setMessages([]);
        setSelectedConversation(null);
        await loadConversations();
      }
    } catch (e) {
      console.error('Erreur suppression message:', e);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getOtherUser = (conversation) => {
    if (isAdmin) {
      // Pour l'admin, afficher les deux utilisateurs
      const sender = conversation.lastMessage?.sender;
      const receiver = conversation.lastMessage?.receiver;
      return sender?.role === 'admin' ? receiver : sender;
    }
    return conversation.otherUser;
  };

  const formatTime = (date) => {
    return dayjs(date).format('HH:mm');
  };

  return (
    <>
      {/* Bouton flottant toujours visible */}
      <Fab
        color="primary"
        aria-label="chat"
        onClick={() => setOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 1000,
          boxShadow: 3,
          width: 60,
          height: 60,
          backgroundColor: '#1976d2',
          '&:hover': {
            backgroundColor: '#1565c0',
          },
        }}
      >
        <Badge badgeContent={unreadCount} color="error">
          <ChatIcon sx={{ fontSize: 24 }} />
        </Badge>
      </Fab>

      {/* Dialog de chat */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            height: '70vh',
            maxHeight: '600px',
          }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              {isAdmin ? 'Messages Admin' : 'Chat'}
            </Typography>
            <IconButton onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Box sx={{ display: 'flex', height: '100%' }}>
              {/* Liste des conversations */}
              <Box sx={{ width: '40%', borderRight: 1, borderColor: 'divider' }}>
                <List sx={{ p: 0 }}>
                  {conversations.length === 0 ? (
                    <Box p={2}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Aucune conversation
                      </Typography>
                      {!isAdmin && (
                        <>
                          <Typography variant="caption" color="text.secondary">
                            Envoyez un premier message à l'administrateur
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                            <TextField
                              fullWidth
                              size="small"
                              placeholder="Votre message pour l'admin..."
                              value={newConversationMessage}
                              onChange={(e) => setNewConversationMessage(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  startConversationWithAdmin();
                                }
                              }}
                            />
                            <IconButton 
                              color="primary" 
                              onClick={startConversationWithAdmin}
                              disabled={!newConversationMessage.trim()}
                            >
                              <SendIcon />
                            </IconButton>
                          </Box>
                        </>
                      )}
                    </Box>
                  ) : (
                    conversations.map((conversation) => {
                      const otherUser = getOtherUser(conversation);
                      return (
                        <ListItem
                          key={conversation._id || conversation.conversationId}
                          button
                          selected={selectedConversation === (conversation._id || conversation.conversationId)}
                          onClick={() => {
                            console.log('Clicked conversation:', conversation);
                            const conversationId = conversation._id || conversation.conversationId;
                            loadMessages(conversationId);
                          }}
                          sx={{ 
                            borderBottom: 1, borderColor: 'divider',
                            borderRadius: 2,
                            mx: 1,
                            my: 0.5,
                            '&.Mui-selected': { bgcolor: 'primary.50' },
                            '&:hover': { bgcolor: 'grey.50' }
                          }}
                        >
                                                     <ListItemText
                             primary={
                               <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                                 <Avatar sx={{ width: 32, height: 32 }}>
                                   {otherUser?.role === 'admin' ? <AdminIcon /> : <PersonIcon />}
                                 </Avatar>
                                 <Typography variant="body2" noWrap sx={{ flex: 1 }}>
                                   {otherUser?.firstName} {otherUser?.lastName}
                                 </Typography>
                                 {conversation.unreadCount > 0 && (
                                   <Badge 
                                     badgeContent={conversation.unreadCount} 
                                     color="error"
                                     sx={{ ml: 'auto' }}
                                   />
                                 )}
                               </Box>
                             }
                             secondary={
                               <Typography 
                                 variant="caption" 
                                 color="text.secondary"
                                 sx={{ 
                                   fontWeight: conversation.unreadCount > 0 ? 'bold' : 'normal',
                                   color: conversation.unreadCount > 0 ? 'primary.main' : 'text.secondary'
                                 }}
                               >
                                 {conversation.lastMessage?.content || 'Aucun message'}
                               </Typography>
                             }
                           />
                        </ListItem>
                      );
                    })
                  )}
                </List>
              </Box>

              {/* Zone des messages */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {selectedConversation ? (
                  <>
                    {/* Messages */}
                    <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                      {messages.map((message) => (
                        <Box
                          key={message._id}
                          sx={{
                            display: 'flex',
                            justifyContent: message.sender._id === user?._id ? 'flex-end' : 'flex-start',
                            mb: 1.25,
                          }}
                        >
                          <Paper
                            sx={{
                              px: 1.5,
                              py: 1,
                              maxWidth: '70%',
                              bgcolor: message.sender._id === user?._id ? 'primary.50' : 'grey.50',
                              color: 'text.primary',
                              border: '1px solid',
                              borderColor: message.sender._id === user?._id ? 'primary.100' : 'grey.200',
                              borderRadius: 2,
                            }}
                          >
                            <Typography variant="body2">{message.content}</Typography>
                            <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', textAlign: 'right', mt: 0.5 }}>
                              {formatTime(message.createdAt)}
                            </Typography>
                            {message.sender._id === user?._id && (
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
                                <IconButton size="small" onClick={() => handleDeleteMessage(message._id)} aria-label="Supprimer le message">
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            )}
                          </Paper>
                        </Box>
                      ))}
                      <div ref={messagesEndRef} />
                    </Box>

                    {/* Zone de saisie */}
                    <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="Tapez votre message..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                        />
                        <IconButton 
                          color="primary" 
                          onClick={() => {
                            console.log('Send button clicked');
                            sendMessage();
                          }}
                          disabled={!newMessage.trim()}
                        >
                          <SendIcon />
                        </IconButton>
                      </Box>
                    </Box>
                  </>
                ) : (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <Typography color="text.secondary">
                      Sélectionnez une conversation pour commencer
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ChatWidget; 