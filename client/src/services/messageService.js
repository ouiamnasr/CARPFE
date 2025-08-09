import axios from '../utils/axiosConfig';

export const messageService = {
  // Envoyer un message
  sendMessage: (receiverId, content, messageType = 'text') => 
    axios.post('/messages/send', { receiverId, content, messageType }),

  // Démarrer une conversation avec un admin (client)
  startConversationWithAdmin: (content, messageType = 'text') => 
    axios.post('/messages/start-with-admin', { content, messageType }),

  // Récupérer les conversations
  getConversations: () => 
    axios.get('/messages/conversations'),

  // Récupérer les messages d'une conversation
  getMessages: (conversationId) => 
    axios.get(`/messages/conversations/${conversationId}/messages`),

  // Marquer comme lu
  markAsRead: (conversationId) => 
    axios.put(`/messages/conversations/${conversationId}/read`),

  // Récupérer le nombre de messages non lus
  getUnreadCount: () => 
    axios.get('/messages/unread-count'),

  // Récupérer les conversations admin
  getAdminConversations: () => 
    axios.get('/messages/admin/conversations'),

  // Supprimer un message
  deleteMessage: (messageId) => axios.delete(`/messages/${messageId}`),

  // Supprimer une conversation complète
  deleteConversation: (conversationId) => axios.delete(`/messages/conversations/${conversationId}`),
}; 