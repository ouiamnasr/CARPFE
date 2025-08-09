const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { auth, isAdmin } = require('../middleware/auth.middleware');

// Routes protégées (utilisateur connecté)
router.post('/send', auth, messageController.sendMessage);
router.post('/start-with-admin', auth, messageController.startConversationWithAdmin);
router.get('/conversations', auth, messageController.getConversations);
router.get('/conversations/:conversationId/messages', auth, messageController.getMessages);
router.put('/conversations/:conversationId/read', auth, messageController.markAsRead);
router.get('/unread-count', auth, messageController.getUnreadCount);
router.delete('/:messageId', auth, messageController.deleteMessage);
router.delete('/conversations/:conversationId', auth, messageController.deleteConversation);

// Routes admin
router.get('/admin/conversations', auth, isAdmin, messageController.getAdminConversations);

module.exports = router; 