const Message = require('../models/Message');
const User = require('../models/User');
const responseHandler = require('../utils/response.utils');

class MessageController {
  // Démarrer une conversation avec un admin (client -> admin)
  async startConversationWithAdmin(req, res) {
    try {
      const { content, messageType = 'text' } = req.body;
      const senderId = req.user._id;

      if (!content || !content.trim()) {
        return responseHandler.badRequest
          ? responseHandler.badRequest(res, null, 'Contenu requis')
          : res.status(400).json({ success: false, message: 'Contenu requis' });
      }

      // Trouver un admin disponible
      const adminUser = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
      if (!adminUser) {
        return responseHandler.notFound(res, null, 'Aucun administrateur disponible');
      }

      const receiverId = adminUser._id;

      // Créer l'ID de conversation
      const conversationId = Message.getConversationId(senderId, receiverId);

      // Créer le premier message
      const message = new Message({
        sender: senderId,
        receiver: receiverId,
        content: content.trim(),
        messageType,
        conversationId
      });

      await message.save();

      await message
        .populate('sender', 'firstName lastName email role')
        .populate('receiver', 'firstName lastName email role');

      return responseHandler.success(res, {
        conversationId,
        message
      }, 'Conversation démarrée avec un administrateur');
    } catch (error) {
      console.error('Erreur lors du démarrage de la conversation avec admin:', error);
      return responseHandler.error(res, error);
    }
  }
  // Envoyer un message
  async sendMessage(req, res) {
    try {
      const { receiverId, content, messageType = 'text' } = req.body;
      const senderId = req.user._id;

      // Vérifier que le destinataire existe
      const receiver = await User.findById(receiverId);
      if (!receiver) {
        return responseHandler.notFound(res, null, 'Destinataire non trouvé');
      }

      // Créer l'ID de conversation
      const conversationId = Message.getConversationId(senderId, receiverId);

      // Créer le message
      const message = new Message({
        sender: senderId,
        receiver: receiverId,
        content,
        messageType,
        conversationId
      });

      await message.save();

      // Populate les informations de l'expéditeur
      await message.populate('sender', 'firstName lastName email');

      return responseHandler.success(res, message, 'Message envoyé avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
      return responseHandler.error(res, error);
    }
  }

  // Récupérer les conversations d'un utilisateur
  async getConversations(req, res) {
    try {
      const userId = req.user._id;

      // Récupérer toutes les conversations de l'utilisateur
      const conversations = await Message.aggregate([
        {
          $match: {
            $or: [
              { sender: userId },
              { receiver: userId }
            ]
          }
        },
        {
          $sort: { createdAt: -1 }
        },
        {
          $group: {
            _id: '$conversationId',
            lastMessage: { $first: '$$ROOT' },
            unreadCount: {
              $sum: {
                $cond: [
                  { $and: [{ $eq: ['$receiver', userId] }, { $eq: ['$isRead', false] }] },
                  1,
                  0
                ]
              }
            }
          }
        },
        {
          $sort: { 'lastMessage.createdAt': -1 }
        }
      ]);

      // Populate les informations des utilisateurs
      const populatedConversations = await Promise.all(
        conversations.map(async (conv) => {
          const message = await Message.findById(conv.lastMessage._id)
            .populate('sender', 'firstName lastName email')
            .populate('receiver', 'firstName lastName email');

          // Vérifier que le message et ses utilisateurs existent
          if (!message || !message.sender || !message.receiver) {
            console.log('⚠️ [MESSAGE] Message ou utilisateurs manquants:', {
              messageId: conv.lastMessage._id,
              hasMessage: !!message,
              hasSender: !!message?.sender,
              hasReceiver: !!message?.receiver
            });
            return null;
          }

          // Déterminer l'autre utilisateur dans la conversation
          const otherUser = message.sender._id.toString() === userId.toString() 
            ? message.receiver 
            : message.sender;

          return {
            conversationId: conv._id,
            lastMessage: message,
            unreadCount: conv.unreadCount,
            otherUser
          };
        })
      );

      // Filtrer les conversations null
      const validConversations = populatedConversations.filter(conv => conv !== null);

      return responseHandler.success(res, validConversations);
    } catch (error) {
      console.error('Erreur lors de la récupération des conversations:', error);
      return responseHandler.error(res, error);
    }
  }

  // Récupérer les messages d'une conversation
  async getMessages(req, res) {
    try {
      const { conversationId } = req.params;
      const userId = req.user._id;
      const isAdmin = req.user.role === 'admin';

      let conversationExists = null;

      if (isAdmin) {
        // L'admin peut consulter n'importe quelle conversation
        conversationExists = await Message.exists({ conversationId });
      } else {
        // Vérifier que l'utilisateur fait partie de la conversation
        conversationExists = await Message.findOne({
          conversationId,
          $or: [
            { sender: userId },
            { receiver: userId }
          ]
        });
      }

      if (!conversationExists) {
        return responseHandler.notFound(res, null, 'Conversation non trouvée');
      }

      // Récupérer tous les messages de la conversation
      const messages = await Message.find({ conversationId })
        .populate('sender', 'firstName lastName email role')
        .populate('receiver', 'firstName lastName email role')
        .sort({ createdAt: 1 });

      // Marquer les messages comme lus (uniquement pour le destinataire courant)
      await Message.updateMany(
        {
          conversationId,
          receiver: userId,
          isRead: false
        },
        {
          isRead: true,
          readAt: new Date()
        }
      );

      return responseHandler.success(res, messages);
    } catch (error) {
      console.error('Erreur lors de la récupération des messages:', error);
      return responseHandler.error(res, error);
    }
  }

  // Marquer les messages comme lus
  async markAsRead(req, res) {
    try {
      const { conversationId } = req.params;
      const userId = req.user._id;

      const result = await Message.updateMany(
        {
          conversationId,
          receiver: userId,
          isRead: false
        },
        {
          isRead: true,
          readAt: new Date()
        }
      );

      return responseHandler.success(res, { updatedCount: result.modifiedCount });
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error);
      return responseHandler.error(res, error);
    }
  }

  // Récupérer le nombre de messages non lus
  async getUnreadCount(req, res) {
    try {
      const userId = req.user._id;

      const unreadCount = await Message.countDocuments({
        receiver: userId,
        isRead: false
      });

      return responseHandler.success(res, { unreadCount });
    } catch (error) {
      console.error('Erreur lors du comptage des messages non lus:', error);
      return responseHandler.error(res, error);
    }
  }

  // Récupérer les conversations pour l'admin (toutes les conversations)
  async getAdminConversations(req, res) {
    try {
      // Vérifier que l'utilisateur est admin
      if (req.user.role !== 'admin') {
        return responseHandler.forbidden(res, null, 'Accès refusé - Admin requis');
      }

      // Récupérer toutes les conversations
      const conversations = await Message.aggregate([
        {
          $sort: { createdAt: -1 }
        },
        {
          $group: {
            _id: '$conversationId',
            lastMessage: { $first: '$$ROOT' },
            messageCount: { $sum: 1 },
            unreadCount: {
              $sum: {
                $cond: [
                  { $eq: ['$isRead', false] },
                  1,
                  0
                ]
              }
            }
          }
        },
        {
          $sort: { 'lastMessage.createdAt': -1 }
        }
      ]);

      // Populate les informations des utilisateurs
      const populatedConversations = await Promise.all(
        conversations.map(async (conv) => {
          const message = await Message.findById(conv.lastMessage._id)
            .populate('sender', 'firstName lastName email')
            .populate('receiver', 'firstName lastName email');

          // Vérifier que le message et ses utilisateurs existent
          if (!message || !message.sender || !message.receiver) {
            console.log('⚠️ [MESSAGE-ADMIN] Message ou utilisateurs manquants:', {
              messageId: conv.lastMessage._id,
              hasMessage: !!message,
              hasSender: !!message?.sender,
              hasReceiver: !!message?.receiver
            });
            return null;
          }

          return {
            conversationId: conv._id,
            lastMessage: message,
            messageCount: conv.messageCount,
            unreadCount: conv.unreadCount
          };
        })
      );

      // Filtrer les conversations null
      const validConversations = populatedConversations.filter(conv => conv !== null);

      return responseHandler.success(res, validConversations);
    } catch (error) {
      console.error('Erreur lors de la récupération des conversations admin:', error);
      return responseHandler.error(res, error);
    }
  }

  // Supprimer un message (auteur ou admin)
  async deleteMessage(req, res) {
    try {
      const { messageId } = req.params;
      const userId = req.user._id?.toString();
      const isAdmin = req.user.role === 'admin';

      const message = await Message.findById(messageId);
      if (!message) {
        return responseHandler.notFound(res, null, 'Message non trouvé');
      }

      // Autoriser l'admin ou l'auteur du message
      if (!isAdmin && message.sender.toString() !== userId) {
        return responseHandler.forbidden(res, null, 'Vous ne pouvez supprimer que vos propres messages');
      }

      await Message.deleteOne({ _id: messageId });
      return responseHandler.success(res, { deleted: true });
    } catch (error) {
      console.error('Erreur suppression message:', error);
      return responseHandler.error(res, error);
    }
  }

  // Supprimer une conversation complète (participant ou admin)
  async deleteConversation(req, res) {
    try {
      const { conversationId } = req.params;
      const userId = req.user._id?.toString();
      const isAdmin = req.user.role === 'admin';

      // Vérifier que l'utilisateur est participant, sauf admin
      if (!isAdmin) {
        const exists = await Message.exists({
          conversationId,
          $or: [{ sender: userId }, { receiver: userId }],
        });
        if (!exists) {
          return responseHandler.forbidden(res, null, 'Accès interdit à cette conversation');
        }
      }

      const result = await Message.deleteMany({ conversationId });
      return responseHandler.success(res, { deletedCount: result.deletedCount });
    } catch (error) {
      console.error('Erreur suppression conversation:', error);
      return responseHandler.error(res, error);
    }
  }
}

module.exports = new MessageController(); 