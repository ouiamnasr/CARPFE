import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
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
  Dialog,
  DialogContent,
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
  Chat as ChatIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import AdminPageShell from '../../components/ui/AdminPageShell';
import PageHeader from '../../components/ui/PageHeader';
import { messageService } from '../../services/messageService';
import { userService } from '../../services/api.service';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

dayjs.locale('fr');

const MessagesPage = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const { user } = useSelector((state) => state.auth);
  const [newOpen, setNewOpen] = useState(false);
  const [allClients, setAllClients] = useState([]);
  const [clientsLoading, setClientsLoading] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [firstMessage, setFirstMessage] = useState('');

  useEffect(() => {
    loadConversations();
  }, []);

  // Auto-scroll vers le bas quand les messages changent
  useEffect(() => {
    try {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch {}
  }, [messages, selectedConversation]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await messageService.getAdminConversations();
      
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

  const openNewConversation = async () => {
    try {
      setNewOpen(true);
      setClientsLoading(true);
      const resp = await userService.getAllUsers();
      if (resp.data?.success) {
        setAllClients(resp.data.data || []);
      }
    } catch (e) {
      console.error('Erreur chargement clients:', e);
    } finally {
      setClientsLoading(false);
    }
  };

  const startConversation = async () => {
    if (!selectedClient?._id) return;
    try {
      const content = firstMessage.trim() || 'Bonjour';
      const resp = await messageService.sendMessage(selectedClient._id, content);
      if (resp.data?.success) {
        const conversationId = resp.data.data?.conversationId;
        setNewOpen(false);
        setSelectedClient(null);
        setFirstMessage('');
        await loadConversations();
        if (conversationId) {
          await loadMessages(conversationId);
        }
      }
    } catch (e) {
      console.error('Erreur création conversation:', e);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      setLoading(true);
      const response = await messageService.getMessages(conversationId);
      
      if (response.data?.success) {
        setMessages(response.data.data);
        setSelectedConversation(conversationId);
        try { await messageService.markAsRead(conversationId); } catch {}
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
      const conversation = conversations.find(c => (c.conversationId === selectedConversation) || (c._id === selectedConversation));
      const lastSender = conversation?.lastMessage?.sender;
      const lastReceiver = conversation?.lastMessage?.receiver;
      let otherUser = conversation?.otherUser;
      if (!otherUser && lastSender && lastReceiver) {
        otherUser = (lastSender?._id === user?._id) ? lastReceiver : lastSender;
      }
      if (!otherUser?._id || otherUser?._id === user?._id) {
        setError("Impossible d'envoyer un message à vous-même.");
        return;
      }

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

  const handleDeleteMessage = async (messageId) => {
    try {
      await messageService.deleteMessage(messageId);
      // Si le dernier message de la conversation est supprimé,
      // le backend ne trouve plus la conversation (404). Gérer ce cas.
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
    const sender = conversation.lastMessage.sender;
    const receiver = conversation.lastMessage.receiver;
    return sender.role === 'admin' ? receiver : sender;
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
    <AdminPageShell maxWidth="lg">
      <PageHeader title="Messagerie Admin" />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button variant="contained" onClick={openNewConversation}>Nouvelle conversation</Button>
      </Box>
      <Grid container spacing={3} sx={{ height: { xs: '70vh', md: '72vh' } }}>
        {/* Liste des conversations */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ height: '100%', overflow: 'hidden', borderRadius: 3 }}>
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
                </Box>
              ) : (
                <List>
                  {conversations.map((conversation, index) => {
                    const otherUser = getOtherUser(conversation);
                    const isSelected = selectedConversation === conversation.conversationId;
                    
                    return (
                      <React.Fragment key={conversation.conversationId}>
                        <ListItem
                          button
                          selected={isSelected}
                          onClick={() => loadMessages(conversation.conversationId)}
                          sx={{
                            borderRadius: 2,
                            mx: 1,
                            my: 0.5,
                            '&.Mui-selected': {
                              backgroundColor: 'primary.50',
                            },
                            '&:hover': { backgroundColor: 'grey.50' },
                          }}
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
                                    sx={{ height: 20, borderRadius: 1 }}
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
          <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
            {selectedConversation ? (
              <>
                {/* En-tête de la conversation */}
                <CardHeader
                  title={
                    (() => {
                      const conversation = conversations.find(c => c.conversationId === selectedConversation);
                      const otherUser = conversation ? getOtherUser(conversation) : null;
                      return otherUser ? `${otherUser.firstName} ${otherUser.lastName}` : 'Conversation';
                    })()
                  }
                  subheader={`${messages.length} message(s)`}
                />

                {/* Messages */}
                <Box flex={1} overflow="auto" p={{ xs: 1.5, md: 2 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                  {messages.map((message, index) => {
                    const isOwnMessage = message?.sender?._id === user?._id;
                    const showDate = index === 0 || 
                      !dayjs(message.createdAt).isSame(messages[index - 1].createdAt, 'day');

                    return (
                      <Box key={message._id || index}>
                        {showDate && (
                          <Box textAlign="center" my={1}>
                            <Chip label={formatDate(message.createdAt)} size="small" variant="outlined" sx={{ bgcolor: 'grey.50' }} />
                          </Box>
                        )}
                        
                        <Box
                          display="flex"
                          justifyContent={isOwnMessage ? 'flex-end' : 'flex-start'}
                          mb={1.25}
                        >
                          <Paper
                            elevation={0}
                            sx={{
                              px: 1.5,
                              py: 1,
                              maxWidth: '70%',
                              backgroundColor: isOwnMessage ? 'primary.50' : 'grey.50',
                              color: isOwnMessage ? 'text.primary' : 'text.primary',
                              border: '1px solid',
                              borderColor: isOwnMessage ? 'primary.100' : 'grey.200',
                              borderRadius: 2,
                              whiteSpace: 'pre-wrap',
                            }}
                          >
                            <Typography variant="body2">
                              {message.content}
                            </Typography>
                            <Typography
                              variant="caption"
                              color={'text.secondary'}
                              display="block"
                              textAlign="right"
                              mt={0.5}
                            >
                              {formatTime(message.createdAt)}
                            </Typography>
                            {isOwnMessage && (
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
                                <IconButton size="small" onClick={() => handleDeleteMessage(message._id)} aria-label="Supprimer le message">
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            )}
                          </Paper>
                        </Box>
                      </Box>
                    );
                  })}
                  {/* ancre de scroll */}
                  <div ref={bottomRef} />
                </Box>

                {/* Zone de saisie */}
                <Box p={{ xs: 1.5, md: 2 }} borderTop={1} borderColor="divider" sx={{ backgroundColor: 'background.paper' }}>
                  <Box display="flex" gap={1} alignItems="center">
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={async () => {
                        if (!selectedConversation) return;
                        if (!window.confirm('Supprimer toute la conversation ?')) return;
                        try {
                          await messageService.deleteConversation(selectedConversation);
                          setMessages([]);
                          setSelectedConversation(null);
                          await loadConversations();
                        } catch (e) {
                          console.error('Erreur suppression conversation:', e);
                        }
                      }}
                    >
                      Supprimer la conversation
                    </Button>
                    <TextField
                      fullWidth
                      variant="outlined"
                      placeholder="Tapez votre message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      size="small"
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    <IconButton
                      color="primary"
                      onClick={sendMessage}
                      disabled={!newMessage.trim()}
                      sx={{ bgcolor: 'primary.50', border: '1px solid', borderColor: 'primary.100', '&:hover': { bgcolor: 'primary.100' } }}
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

      {/* Dialog Nouvelle conversation */}
      <Dialog open={newOpen} onClose={() => setNewOpen(false)} maxWidth="sm" fullWidth>
        <CardHeader title="Nouvelle conversation" />
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <TextField
              fullWidth
              placeholder="Rechercher un client..."
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
            />
          </Box>
          <Box sx={{ maxHeight: 240, overflow: 'auto', mb: 2 }}>
            {clientsLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}><CircularProgress size={24} /></Box>
            ) : (
              <List>
                {allClients
                  .filter(c => `${c.firstName || ''} ${c.lastName || ''} ${c.email || ''}`
                    .toLowerCase().includes(clientSearch.toLowerCase()))
                  .map(c => (
                  <ListItem 
                    key={c._id} 
                    button 
                    selected={selectedClient?._id === c._id} 
                    onClick={() => setSelectedClient(c)}
                    sx={{ borderRadius: 2, '&.Mui-selected': { bgcolor: 'primary.50' } }}
                  >
                    <ListItemAvatar><Avatar>{(c.firstName?.[0] || '').toUpperCase()}</Avatar></ListItemAvatar>
                    <ListItemText primary={`${c.firstName || ''} ${c.lastName || ''}`} secondary={c.email} />
                  </ListItem>
                ))}
                {allClients.length === 0 && (
                  <ListItem><ListItemText primary="Aucun client" /></ListItem>
                )}
              </List>
            )}
          </Box>
          {selectedClient && (
            <Box sx={{ mb: 1, color: 'text.secondary' }}>
              Client sélectionné: <strong>{selectedClient.firstName} {selectedClient.lastName}</strong>
            </Box>
          )}
          <TextField
            fullWidth
            label="Premier message"
            multiline
            minRows={2}
            value={firstMessage}
            onChange={(e) => setFirstMessage(e.target.value)}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, gap: 1 }}>
            <Button onClick={() => setNewOpen(false)}>Annuler</Button>
            <Button variant="contained" onClick={startConversation} disabled={!selectedClient}>
              Envoyer
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </AdminPageShell>
  );
};

export default MessagesPage; 