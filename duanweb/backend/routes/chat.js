const express = require('express');
const router = express.Router();
const {
  getOrCreateChat,
  getMessages,
  getAllChats,
  getUserChats,
  markAsRead
} = require('../controllers/chatController');

// Middleware
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Không có token' });
    }

    const token = authHeader.split('Bearer ')[1];
    const admin = require('firebase-admin');
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    req.user = {
      userId: decodedToken.uid,
      email: decodedToken.email,
      roleId: decodedToken.roleId || 'user' 
    };

    // nhan user roleId tu database
    const User = require('../models/User');
    const user = await User.findById(decodedToken.uid);
    if (user) {
      req.user.roleId = user.roleId || 'user';
    }

    next();
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ success: false, message: 'Token không hợp lệ' });
  }
};

router.use(verifyToken);

router.post('/get-or-create', getOrCreateChat);
router.get('/:chatId/messages', getMessages);
router.get('/all', getAllChats);
router.get('/user/chats', getUserChats);
router.post('/:chatId/read', markAsRead);

module.exports = router;

