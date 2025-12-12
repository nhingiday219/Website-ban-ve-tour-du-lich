
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const admin = require('firebase-admin');
const path = require('path');
const Chat = require('./models/Chat');
const User = require('./models/User');

const app = express();
const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/api/images/static', express.static(path.join(__dirname, 'images')));


const authRoutes = require('./routes/auth');
const tourRoutes = require('./routes/tour');
const hotelRoutes = require('./routes/hotel');
const comboRoutes = require('./routes/combo');
const bookingRoutes = require('./routes/booking');
const regionRoutes = require('./routes/region');
const guideRoutes = require('./routes/guide');
const feedbackRoutes = require('./routes/feedback');
const imageRoutes = require('./routes/image');
const uploadRoutes = require('./routes/upload');
const chatRoutes = require('./routes/chat');
const userRoutes = require('./routes/users');

app.use('/api/auth', authRoutes);
app.use('/api/tours', tourRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/combos', comboRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/regions', regionRoutes);
app.use('/api/guides', guideRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/users', userRoutes);

// Socket.io authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    const user = await User.findById(decodedToken.uid);
    
    socket.userId = decodedToken.uid;
    socket.userEmail = decodedToken.email;
    socket.roleId = user?.roleId || 'user';
    socket.username = user?.username || decodedToken.email?.split('@')[0] || 'User';
    
    next();
  } catch (error) {
    console.error('Socket authentication error:', error);
    next(new Error('Authentication error'));
  }
});

// Socket.io connection handling
io.on('connection', async (socket) => {
  console.log(`User connected: ${socket.username} (${socket.userId}) - Role: ${socket.roleId}`);

  // Join user's personal room
  socket.join(socket.userId);

  // If admin, join admin room and all active chat rooms
  if (socket.roleId === 'admin') {
    socket.join('admin-room');
    // Join all active chat rooms so admin receives messages
    Chat.getAllActiveChats().then(chats => {
      chats.forEach(chat => {
        socket.join(`chat-${chat.id}`);
      });
    }).catch(err => {
      console.error('Error joining admin to chat rooms:', err);
    });
    // Notify admins about new connection
    io.to('admin-room').emit('admin-connected', {
      userId: socket.userId,
      username: socket.username
    });
  }

  // Get or create chat for user
  socket.on('get-chat', async () => {
    try {
      const chat = await Chat.getOrCreateChat(socket.userId);
      socket.emit('chat-ready', { chatId: chat.id, chat });
      
      // Load existing messages
      const messages = await Chat.getMessages(chat.id);
      socket.emit('messages', messages);
    } catch (error) {
      console.error('Error getting chat:', error);
      socket.emit('error', { message: 'Lỗi khi lấy chat' });
    }
  });

  // Admin gets all chats
  socket.on('get-all-chats', async () => {
    if (socket.roleId !== 'admin') {
      socket.emit('error', { message: 'Không có quyền' });
      return;
    }

    try {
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
      socket.emit('all-chats', chatsWithUserInfo);
    } catch (error) {
      console.error('Error getting all chats:', error);
      socket.emit('error', { message: 'Lỗi khi lấy danh sách chat' });
    }
  });

  // Join a specific chat room
  socket.on('join-chat', async (chatId) => {
    try {
      const chat = await Chat.getChatById(chatId);
      if (!chat) {
        socket.emit('error', { message: 'Chat không tồn tại' });
        return;
      }

      // Verify user has access
      if (socket.roleId !== 'admin' && chat.userId !== socket.userId) {
        socket.emit('error', { message: 'Không có quyền truy cập' });
        return;
      }

      socket.join(`chat-${chatId}`);
      console.log(`User ${socket.username} (${socket.userId}) joined chat ${chatId}`);
      
      // Load messages
      const messages = await Chat.getMessages(chatId);
      console.log(`Sending ${messages.length} messages to ${socket.username} for chat ${chatId}`);
      socket.emit('messages', messages);

      // Mark as read
      await Chat.markAsRead(chatId, socket.userId);
    } catch (error) {
      console.error('Error joining chat:', error);
      socket.emit('error', { message: 'Lỗi khi tham gia chat' });
    }
  });

  // Send message
  socket.on('send-message', async (data) => {
    try {
      const { chatId, message } = data;
      
      if (!message || !message.trim()) {
        socket.emit('error', { message: 'Tin nhắn không được để trống' });
        return;
      }

      const chat = await Chat.getChatById(chatId);
      if (!chat) {
        socket.emit('error', { message: 'Chat không tồn tại' });
        return;
      }

      // Verify user has access
      if (socket.roleId !== 'admin' && chat.userId !== socket.userId) {
        socket.emit('error', { message: 'Không có quyền' });
        return;
      }

      // Save message
      const messageData = {
        chatId,
        senderId: socket.userId,
        senderName: socket.username,
        senderRole: socket.roleId,
        message: message.trim(),
        read: false
      };

      const messageId = await Chat.saveMessage(chatId, messageData);
      console.log(`Message saved: ${messageId} in chat ${chatId} by ${socket.username}`);

      // Emit to all users in the chat room
      const fullMessage = {
        id: messageId,
        ...messageData,
        createdAt: new Date()
      };

      // Emit to all users in the chat room (including admin if they're viewing)
      io.to(`chat-${chatId}`).emit('new-message', fullMessage);
      console.log(`Emitted new-message to chat-${chatId} room`);

      // Also emit to admin-room for notifications
      if (socket.roleId !== 'admin') {
        // User sent message, notify all admins
        io.to('admin-room').emit('new-message-notification', {
          chatId,
          message: fullMessage
        });
        console.log(`Emitted new-message-notification to admin-room`);
        // Also notify the user's personal room
        io.to(chat.userId).emit('new-message', fullMessage);
      } else {
        // Admin sent message, notify user
        io.to(chat.userId).emit('new-message', fullMessage);
        console.log(`Emitted new-message to user ${chat.userId}`);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('error', { message: 'Lỗi khi gửi tin nhắn' });
    }
  });

  // Mark messages as read
  socket.on('mark-read', async (chatId) => {
    try {
      await Chat.markAsRead(chatId, socket.userId);
      socket.emit('read-confirmed', { chatId });
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.username} (${socket.userId})`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Socket.io is ready for connections`);
});

