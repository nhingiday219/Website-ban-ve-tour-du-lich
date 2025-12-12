const Chat = require('../models/Chat');
const User = require('../models/User');

module.exports = (io, ChatModel = Chat, UserModel = User) => {
  io.on('connection', async (socket) => {
    console.log('🔌 Client connected:', socket.id, `User: ${socket.username} (${socket.userId}) - Role: ${socket.roleId}`);


    socket.join(socket.userId);


    if (socket.roleId === 'admin') {
      socket.join('admin-room');
      // tu dong them cac chat khi admin vao
      try {
        const chats = await ChatModel.getAllActiveChats();
        chats.forEach(chat => {
          socket.join(`chat-${chat.id}`);
        });
        console.log(`Admin ${socket.username} joined ${chats.length} chat rooms`);
        
        // gui toan bo chat cho admin
        const chatsWithUserInfo = await Promise.all(
          chats.map(async (chat) => {
            try {
              const user = await UserModel.findById(chat.userId);
              return {
                ...chat,
                userName: user?.username || 'Unknown',
                userEmail: user?.email || ''
              };
            } catch (err) {
              return {
                ...chat,
                userName: 'Unknown',
                userEmail: ''
              };
            }
          })
        );
        socket.emit('all-chats', chatsWithUserInfo);
        console.log(`Auto-sent ${chatsWithUserInfo.length} chats to admin ${socket.username}`);
      } catch (err) {
        console.error('Error joining admin to chat rooms:', err);
      }
    }

    // gui hoac tao chat cho user
    socket.on('get-chat', async () => {
      try {
        const chat = await ChatModel.getOrCreateChat(socket.userId);
        socket.emit('chat-ready', { chatId: chat.id, chat });
        
        // Load existing messages
        const messages = await ChatModel.getMessages(chat.id);
        socket.emit('messages', messages);
        console.log(`Sent ${messages.length} messages to ${socket.username} for chat ${chat.id}`);
      } catch (error) {
        console.error('Error getting chat:', error);
        socket.emit('error', { message: 'Lỗi khi lấy chat' });
      }
    });

    // admin lay toan bo chat
    socket.on('get-all-chats', async () => {
      if (socket.roleId !== 'admin') {
        socket.emit('error', { message: 'Không có quyền' });
        return;
      }

      try {
        console.log(`Admin ${socket.username} requested all chats`);
        const chats = await ChatModel.getAllActiveChats();
        console.log(`Found ${chats.length} active chats`);
        
        const chatsWithUserInfo = await Promise.all(
          chats.map(async (chat) => {
            try {
              const user = await UserModel.findById(chat.userId);
              return {
                ...chat,
                userName: user?.username || 'Unknown',
                userEmail: user?.email || ''
              };
            } catch (err) {
              console.error(`Error getting user info for chat ${chat.id}:`, err);
              return {
                ...chat,
                userName: 'Unknown',
                userEmail: ''
              };
            }
          })
        );
        
        console.log(`Sending ${chatsWithUserInfo.length} chats to admin ${socket.username}`);
        socket.emit('all-chats', chatsWithUserInfo);
      } catch (error) {
        console.error('Error getting all chats:', error);
        socket.emit('error', { message: 'Lỗi khi lấy danh sách chat', error: error.message });
      }
    });

    // tham gia vao chat
    socket.on('join-chat', async (chatId) => {
      try {
        const chat = await ChatModel.getChatById(chatId);
        if (!chat) {
          socket.emit('error', { message: 'Chat không tồn tại' });
          return;
        }

        // kiem tra quyen truy cap
        if (socket.roleId !== 'admin' && chat.userId !== socket.userId) {
          socket.emit('error', { message: 'Không có quyền truy cập' });
          return;
        }

        socket.join(`chat-${chatId}`);
        console.log(`User ${socket.username} (${socket.userId}) joined chat ${chatId}`);
        
        // load tin nhan
        const messages = await ChatModel.getMessages(chatId);
        console.log(`Sending ${messages.length} messages to ${socket.username} for chat ${chatId}`);
        socket.emit('messages', messages);

        // danh dau tin nhan da doc
        await ChatModel.markAsRead(chatId, socket.userId);
      } catch (error) {
        console.error('Error joining chat:', error);
        socket.emit('error', { message: 'Lỗi khi tham gia chat' });
      }
    });

    // gui tin nhan
    socket.on('send-message', async (data) => {
      try {
        const { chatId, message } = data;
        
        if (!message || !message.trim()) {
          socket.emit('error', { message: 'Tin nhắn không được để trống' });
          return;
        }

        let chat = await ChatModel.getChatById(chatId);
        
        // neu chat khong ton tai va la user thi tao chat moi
        if (!chat && socket.roleId !== 'admin') {
          console.log(`Chat ${chatId} not found, creating new chat for user ${socket.userId}`);
          chat = await ChatModel.getOrCreateChat(socket.userId);
          // cap nhat chatId de su dung
          if (chat.id !== chatId) {
            console.log(`Created new chat ${chat.id} instead of ${chatId}`);
          }
        }
        
        if (!chat) {
          socket.emit('error', { message: 'Chat không tồn tại' });
          return;
        }

        // kiem tra nguoi dung co quyen gui tin nhan
        if (socket.roleId !== 'admin' && chat.userId !== socket.userId) {
          socket.emit('error', { message: 'Không có quyền' });
          return;
        }
        
        // su dung chatid thật
        const actualChatId = chat.id || chatId;

        // luu tin nhan
        const messageData = {
          chatId: actualChatId,
          senderId: socket.userId,
          senderName: socket.username,
          senderRole: socket.roleId,
          message: message.trim(),
          read: false
        };

        const messageId = await ChatModel.saveMessage(actualChatId, messageData);
        console.log(`Message saved: ${messageId} in chat ${actualChatId} by ${socket.username}`);

        // Tạo đối tượng tin nhắn đầy đủ với dấu thời gian chính xác.
        // chuyen doi ngay thang sang ISO
        const createdAtDate = new Date();
        const fullMessage = {
          id: messageId,
          ...messageData,
          createdAt: createdAtDate.toISOString()
        };

        // gui tin nhan den cac thanh vien trong phong chat
        io.to(`chat-${actualChatId}`).emit('new-message', fullMessage);
        console.log(`Emitted new-message to chat-${actualChatId} room`);

        // thong bao nguoi nhan
        if (socket.roleId !== 'admin') {
          // nguoi dung gui tin nhan thong bao den admin
          io.to('admin-room').emit('new-message-notification', {
            chatId: actualChatId,
            message: fullMessage
          });
          console.log(`Emitted new-message-notification to admin-room for chat ${actualChatId}`);
          

          io.to(chat.userId).emit('new-message', fullMessage);
          

          io.to('admin-room').emit('refresh-chats');
        } else {

          io.to(chat.userId).emit('new-message', fullMessage);
          console.log(`Emitted new-message to user ${chat.userId}`);
        }
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Lỗi khi gửi tin nhắn' });
      }
    });

    // danh dau tin nhan
    socket.on('mark-read', async (chatId) => {
      try {
        await ChatModel.markAsRead(chatId, socket.userId);
        socket.emit('read-confirmed', { chatId });
      } catch (error) {
        console.error('Error marking as read:', error);
      }
    });


    socket.on('disconnect', () => {
      console.log('❌ Client disconnected:', socket.id, `User: ${socket.username}`);
    });
  });
};

