import React, { useState, useEffect, useRef } from 'react';
import MessageList from './MessageList.js';
import MessageInput from './MessageInput.js';
import UserList from './UserList.js';

const Chat = ({ socket, username }) => {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);

  // Only one room - 'general'
  const currentRoom = 'general';

  useEffect(() => {
    if (!socket) return;

    // Listen for online users
    socket.on('online-users', (usersList) => {
      setUsers(usersList.filter(u => u !== username));
    });

    // Listen for room messages
    socket.on('room-messages', (roomMessages) => {
      setMessages(roomMessages);
    });

    // Listen for new messages
    socket.on('receive-message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    // Listen for private messages
    socket.on('private-message', (message) => {
      setMessages(prev => [...prev, {
        ...message,
        isPrivate: true,
        from: message.from
      }]);
    });

    // Listen for typing indicators
    socket.on('user-typing', ({ username: typingUser, isTyping }) => {
      setTypingUsers(prev => ({
        ...prev,
        [typingUser]: isTyping
      }));
    });

    // Join default room
    socket.emit('join-room', 'general');

    return () => {
      socket.off('online-users');
      socket.off('room-messages');
      socket.off('receive-message');
      socket.off('private-message');
      socket.off('user-typing');
    };
  }, [socket]);

  useEffect(() => {
    // Auto-scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (text) => {
    if (!text.trim() || !socket) return;
    
    socket.emit('send-message', {
      text: text.trim(),
      room: currentRoom
    });
  };

  const handlePrivateMessage = (toUser, text) => {
    if (!text.trim() || !socket) return;
    
    socket.emit('private-message', {
      to: toUser,
      text: text.trim()
    });
  };

  const handleTyping = (isTyping) => {
    socket.emit('typing', {
      room: currentRoom,
      isTyping
    });
  };

  const onlineUsersList = users.filter(u => u !== username);

  return (
    <div className="chat-container">
      <div className="sidebar">
        <div className="user-info">
          <h3>Welcome, {username}!</h3>
        </div>
        <div className="rooms">
          <h4>Room</h4>
          <button className="room-button active">
            # general
          </button>
        </div>
        <UserList users={onlineUsersList} onPrivateMessage={handlePrivateMessage} />
      </div>
      <div className="chat-main">
        <div className="chat-header">
          <h2>general</h2>
          <span>{onlineUsersList.length} users online</span>
        </div>
        <MessageList 
          messages={messages} 
          currentUser={username}
          typingUsers={typingUsers}
        />
        <div ref={messagesEndRef} />
        <MessageInput 
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
        />
      </div>
    </div>
  );
};

export default Chat;