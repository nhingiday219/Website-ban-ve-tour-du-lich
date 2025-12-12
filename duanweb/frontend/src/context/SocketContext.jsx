import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { auth } from '../config/firebase';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [allChats, setAllChats] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) {
    
      if (socketRef.current) {
        socketRef.current.disconnect();
        setSocket(null);
        setIsConnected(false);
        setMessages([]);
        setCurrentChat(null);
        setAllChats([]);
      }
      return;
    }

 
    const initializeSocket = async () => {
      try {
        const token = await auth.currentUser?.getIdToken();
        if (!token) return;

      
        const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3003';
        const newSocket = io(socketUrl, {
          auth: {
            token: token
          },
          transports: ['websocket', 'polling']
        });

        newSocket.on('connect', () => {
          console.log('Socket connected');
          setIsConnected(true);
        });

        newSocket.on('disconnect', () => {
          console.log('Socket disconnected');
          setIsConnected(false);
        });

        newSocket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
          setIsConnected(false);
        });

       
        newSocket.on('chat-ready', (data) => {
          setCurrentChat(data.chat);
        });

        newSocket.on('messages', (msgs) => {
          setMessages(msgs || []);
        });

        newSocket.on('new-message', (message) => {
          setMessages(prev => {
         
            if (prev.some(m => m.id === message.id)) {
              return prev;
            }
            return [...prev, message];
          });
        });

        newSocket.on('all-chats', (chats) => {
          setAllChats(chats);
        });

        newSocket.on('new-message-notification', (data) => {
       
          setCurrentChat(prevChat => {
            if (prevChat && prevChat.id === data.chatId) {
              setMessages(prev => {
             
                if (prev.some(m => m.id === data.message.id)) {
                  return prev;
                }
                return [...prev, data.message];
              });
            }
            return prevChat;
          });
        });

        newSocket.on('error', (error) => {
          console.error('Socket error:', error);
        });

        setSocket(newSocket);
        socketRef.current = newSocket;

  
        newSocket.emit('get-chat');

     
        if (user.roleId === 'admin') {
          newSocket.emit('get-all-chats');
        }
      } catch (error) {
        console.error('Error initializing socket:', error);
      }
    };

    initializeSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  const sendMessage = (message, chatId = null) => {
    const targetChatId = chatId || currentChat?.id;
    if (socket && targetChatId && message.trim()) {
      socket.emit('send-message', {
        chatId: targetChatId,
        message: message.trim()
      });
    }
  };

  const joinChat = (chatId) => {
    if (socket) {
      
      setMessages([]);
      socket.emit('join-chat', chatId);
     
      const chat = allChats.find(c => c.id === chatId) || currentChat;
      if (chat && chat.id === chatId) {
        setCurrentChat(chat);
      }
    }
  };

  const markAsRead = (chatId) => {
    if (socket) {
      socket.emit('mark-read', chatId);
    }
  };

  const refreshChats = () => {
    if (socket && user?.roleId === 'admin') {
      socket.emit('get-all-chats');
    }
  };

  const value = {
    socket,
    isConnected,
    messages,
    currentChat,
    allChats,
    sendMessage,
    joinChat,
    markAsRead,
    refreshChats,
    setMessages
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

