const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const admin = require('firebase-admin');
const chatController = require("./controllers/chatSocketController");
const Chat = require('./models/Chat');
const User = require('./models/User');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // frontend React
    methods: ["GET", "POST"],
    credentials: true
  }
});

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

// Xử lý Socket.io trong controller
chatController(io, Chat, User);

// Cổng 3003 cho chat server
const PORT = process.env.CHAT_PORT || 3003;
server.listen(PORT, () => {
  console.log(`🚀 Chat Server running at http://localhost:${PORT}`);
});

