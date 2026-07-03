import React from 'react';

const MessageList = ({ messages, currentUser, typingUsers }) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    
    try {
      const date = new Date(timestamp);
      // Check if date is valid
      if (isNaN(date.getTime())) {
        return 'Just now';
      }
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return 'Just now';
    }
  };

  return (
    <div className="message-list">
      {messages.length === 0 ? (
        <div className="no-messages">
          <p>No messages yet. Start the conversation!</p>
        </div>
      ) : (
        messages.map((message, index) => {
          const isOwn = message.username === currentUser;
          const isPrivate = message.isPrivate;
          
          return (
            <div
              key={message.id || index}
              className={`message ${isOwn ? 'own' : 'other'} ${isPrivate ? 'private' : ''}`}
            >
              <div className="message-header">
                <span className="message-username">
                  {isPrivate ? `📨 ${message.from || message.username}` : message.username}
                </span>
                <span className="message-time">{formatTime(message.timestamp)}</span>
              </div>
              <div className="message-text">{message.text}</div>
            </div>
          );
        })
      )}
      {Object.entries(typingUsers).map(([user, isTyping]) => (
        isTyping && (
          <div key={user} className="typing-indicator">
            {user} is typing...
          </div>
        )
      ))}
    </div>
  );
};

export default MessageList;