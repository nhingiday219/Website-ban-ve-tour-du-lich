import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';

const AdminChat = () => {
  const { socket, isConnected, allChats, sendMessage, refreshChats } = useSocket();
  const { user } = useAuth();
  const [inputMessage, setInputMessage] = useState('');
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (socket && user?.roleId === 'admin') {
      console.log('Admin requesting all chats...');
      socket.emit('get-all-chats');
      

      const handleAllChats = (chats) => {
        console.log('Received all-chats event:', chats);
        setAllChats(chats || []);
      };
      
      socket.on('all-chats', handleAllChats);
      
      return () => {
        socket.off('all-chats', handleAllChats);
      };
    }
  }, [socket, user]);


  useEffect(() => {
    if (!socket) return;

    const handleMessages = (msgs) => {
      console.log('Received messages event:', msgs?.length, 'messages');
      if (selectedChat) {
        setMessages(msgs || []);
      }
    };

    const handleNewMessage = (message) => {
      console.log('Received new-message event:', message, 'Selected chat:', selectedChat?.id);

      if (selectedChat) {

        if (!message.chatId || message.chatId === selectedChat.id) {
          setMessages(prev => {

            if (prev.some(m => m.id === message.id)) {
              return prev;
            }
            return [...prev, message];
          });
        }
      }
    };

    const handleNewMessageNotification = (data) => {
      console.log('Received new-message-notification:', data);

      if (socket && user?.roleId === 'admin') {
        console.log('Refreshing chats list due to new message');
        socket.emit('get-all-chats');
      }
      

      if (selectedChat && data.chatId === selectedChat.id) {
        setMessages(prev => {
          if (prev.some(m => m.id === data.message.id)) {
            return prev;
          }
          return [...prev, data.message];
        });
      }
    };
    
    const handleRefreshChats = () => {
      console.log('Received refresh-chats event');
      if (socket && user?.roleId === 'admin') {
        socket.emit('get-all-chats');
      }
    };

    socket.on('messages', handleMessages);
    socket.on('new-message', handleNewMessage);
    socket.on('new-message-notification', handleNewMessageNotification);
    socket.on('refresh-chats', handleRefreshChats);

    return () => {
      socket.off('messages', handleMessages);
      socket.off('new-message', handleNewMessage);
      socket.off('new-message-notification', handleNewMessageNotification);
      socket.off('refresh-chats', handleRefreshChats);
    };
  }, [socket, selectedChat, user]);

  useEffect(() => {
    if (selectedChat && socket) {
 
      setMessages([]);
      console.log('Joining chat:', selectedChat.id);
      socket.emit('join-chat', selectedChat.id);
    }
  }, [selectedChat?.id, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectChat = (chat) => {
    setSelectedChat(chat);

  };

  const handleSend = (e) => {
    e.preventDefault();
    if (inputMessage.trim() && selectedChat) {
      sendMessage(inputMessage, selectedChat.id);
      setInputMessage('');
    }
  };

  if (user?.roleId !== 'admin') {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Quản lý Chat</h2>
        <button
          onClick={refreshChats}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          Làm mới
        </button>
      </div>

      <div className="flex gap-4 h-[600px]">
        {/* Chat List */}
        <div className="w-1/3 border-r overflow-y-auto">
          <div className="space-y-2">
            {allChats.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Chưa có cuộc trò chuyện nào</p>
            ) : (
              allChats.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => handleSelectChat(chat)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedChat?.id === chat.id
                      ? 'bg-blue-100 border-2 border-blue-500'
                      : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                  }`}
                >
                  <div className="font-semibold text-gray-800">{chat.userName || 'Unknown'}</div>
                  <div className="text-sm text-gray-600">{chat.userEmail}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {chat.updatedAt?.toDate?.() 
                      ? new Date(chat.updatedAt.toDate()).toLocaleString('vi-VN')
                      : 'Vừa xong'}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 flex flex-col">
          {selectedChat ? (
            <>
              {/* Chat Header */}
              <div className="border-b pb-3 mb-4">
                <h3 className="font-semibold text-lg text-gray-800">
                  {selectedChat.userName || 'Unknown User'}
                </h3>
                <p className="text-sm text-gray-600">{selectedChat.userEmail}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {isConnected ? 'Đã kết nối' : 'Đang kết nối...'}
                </p>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 mt-8">
                    <p>Chưa có tin nhắn nào trong cuộc trò chuyện này.</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isOwn = msg.senderId === user.userId;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-lg p-3 ${
                            isOwn
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-200 text-gray-800'
                          }`}
                        >
                          {!isOwn && (
                            <p className="text-xs font-semibold mb-1">{msg.senderName}</p>
                          )}
                          <p className="text-sm">{msg.message}</p>
                          <p className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
                            {(() => {
                              try {
                                let date;
                                const createdAt = msg.createdAt;
                                
                     
                                if (!createdAt) {
                                  console.warn('Message missing createdAt:', msg);
                                }
                                
                            
                                if (createdAt?.toDate && typeof createdAt.toDate === 'function') {
                                  date = createdAt.toDate();
                                } 
                            
                                else if (createdAt && typeof createdAt === 'object' && createdAt.seconds) {
                                  date = new Date(createdAt.seconds * 1000 + (createdAt.nanoseconds || 0) / 1000000);
                                }
                            
                                else if (typeof createdAt === 'string') {
                                  date = new Date(createdAt);
                                }
                            
                                else if (createdAt instanceof Date) {
                                  date = createdAt;
                                }
                              
                                else {
                                  console.warn('Unknown createdAt format:', createdAt, 'for message:', msg.id);
                                  date = new Date();
                                }
                                
                                if (isNaN(date.getTime())) {
                                  console.error('Invalid date:', date, 'from createdAt:', createdAt);
                                  date = new Date();
                                }
                                
                                const now = new Date();
                                const diffMs = now.getTime() - date.getTime();
                                const diffMins = Math.floor(diffMs / 60000);
                                
                                // show vua xong khi duoi 1 phut
                                if (diffMins < 1 && diffMs >= 0) {
                                  return 'Vừa xong';
                                }
                                
                               
                                if (date.toDateString() === now.toDateString()) {
                                  return date.toLocaleTimeString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  });
                                }
                                
                               
                                return date.toLocaleString('vi-VN', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                });
                              } catch (e) {
                                console.error('Error formatting date:', e, 'msg.createdAt:', msg.createdAt, 'full msg:', msg);
                                return new Date().toLocaleTimeString('vi-VN', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                });
                              }
                            })()}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="border-t pt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Nhập tin nhắn..."
                    className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!isConnected}
                  />
                  <button
                    type="submit"
                    disabled={!isConnected || !inputMessage.trim()}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    Gửi
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Chọn một cuộc trò chuyện để bắt đầu</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminChat;

