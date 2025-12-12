const Chat = require('../models/Chat');
const User = require('../models/User');


const getOrCreateChat = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { adminId } = req.body;

    const chat = await Chat.getOrCreateChat(userId, adminId);
    res.json({ success: true, chat });
  } catch (error) {
    console.error('Error getting/creating chat:', error);
    res.status(500).json({ success: false, message: 'Lỗi khi tạo/lấy chat' });
  }
};


const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.userId;
    const userRole = req.user.roleId;

    
    const chat = await Chat.getChatById(chatId);
    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat không tồn tại' });
    }

    if (userRole !== 'admin' && chat.userId !== userId) {
      return res.status(403).json({ success: false, message: 'Không có quyền truy cập' });
    }

    const messages = await Chat.getMessages(chatId);
    res.json({ success: true, messages });
  } catch (error) {
    console.error('Error getting messages:', error);
    res.status(500).json({ success: false, message: 'Lỗi khi lấy tin nhắn' });
  }
};


const getAllChats = async (req, res) => {
  try {
    const userRole = req.user.roleId;
    
    if (userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Chỉ admin mới có quyền' });
    }

    const chats = await Chat.getAllActiveChats();
    
    
    const chatsWithUserInfo = await Promise.all(
      chats.map(async (chat) => {
        const user = await User.findById(chat.userId);
        return {
          ...chat,
          userName: user?.username || 'Unknown',
          userEmail: user?.email || ''
        };
      })
    );

    res.json({ success: true, chats: chatsWithUserInfo });
  } catch (error) {
    console.error('Error getting all chats:', error);
    res.status(500).json({ success: false, message: 'Lỗi khi lấy danh sách chat' });
  }
};


const getUserChats = async (req, res) => {
  try {
    const userId = req.user.userId;
    const chats = await Chat.getChatsByUser(userId);
    res.json({ success: true, chats });
  } catch (error) {
    console.error('Error getting user chats:', error);
    res.status(500).json({ success: false, message: 'Lỗi khi lấy danh sách chat' });
  }
};


const markAsRead = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.userId;

    await Chat.markAsRead(chatId, userId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking as read:', error);
    res.status(500).json({ success: false, message: 'Lỗi khi đánh dấu đã đọc' });
  }
};

module.exports = {
  getOrCreateChat,
  getMessages,
  getAllChats,
  getUserChats,
  markAsRead
};

