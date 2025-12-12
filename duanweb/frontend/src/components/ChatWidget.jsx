import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const ChatWidget = () => {
  const { socket, isConnected, messages, currentChat, sendMessage, setMessages } = useSocket();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && socket && currentChat) {
      socket.emit('join-chat', currentChat.id);

      setUnreadCount(0);
    }
  }, [isOpen, socket, currentChat]);


  const lastSeenMessageId = useRef(null);


  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (message) => {

      if (message.senderId !== user.userId && message.senderRole === 'admin') {
    
        if (!isOpen && message.id !== lastSeenMessageId.current) {
          setUnreadCount(prev => prev + 1);
          lastSeenMessageId.current = message.id;
        }
      }
    };

    const handleNewMessageNotification = (data) => {

      if (data.message && data.message.senderRole === 'admin' && !isOpen) {
        if (data.message.id !== lastSeenMessageId.current) {
          setUnreadCount(prev => prev + 1);
          lastSeenMessageId.current = data.message.id;
        }
      }
    };

    socket.on('new-message', handleNewMessage);
    socket.on('new-message-notification', handleNewMessageNotification);

    return () => {
      socket.off('new-message', handleNewMessage);
      socket.off('new-message-notification', handleNewMessageNotification);
    };
  }, [socket, user, isOpen]);


  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage && lastMessage.id) {
        lastSeenMessageId.current = lastMessage.id;
      }
    }
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (inputMessage.trim() && currentChat) {
      sendMessage(inputMessage);
      setInputMessage('');
    }
  };

  // Chỉ hiển thị cho user thường, ẩn khi đăng nhập bằng tài khoản ADMIN
  if (!user || user.roleId === 'admin') return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg flex items-center gap-2 relative"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span className="hidden sm:inline">Chat với Admin</span>
          {/* Unread badge */}
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      ) : (
        <div className="bg-white rounded-lg shadow-2xl w-96 h-[600px] flex flex-col">
          {/* Header */}
          <div className="bg-blue-600 text-white p-4 rounded-t-lg flex justify-between items-center">
            <div>
              <h3 className="font-semibold">Chat với Admin</h3>
              <p className="text-xs text-blue-100">
                {isConnected ? 'Đã kết nối' : 'Đang kết nối...'}
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <p>Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!</p>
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
          <form onSubmit={handleSend} className="border-t p-4">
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
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;

