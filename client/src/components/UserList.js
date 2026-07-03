import React, { useState } from 'react';

const UserList = ({ users, onPrivateMessage }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [privateMessage, setPrivateMessage] = useState('');

  const handlePrivateMessage = (e) => {
    e.preventDefault();
    if (privateMessage.trim() && selectedUser) {
      onPrivateMessage(selectedUser, privateMessage);
      setPrivateMessage('');
      setSelectedUser(null);
    }
  };

  return (
    <div className="user-list">
      <h4>Online Users ({users.length})</h4>
      {users.length === 0 ? (
        <p className="no-users">No other users online</p>
      ) : (
        <ul>
          {users.map(user => (
            <li key={user}>
              <span className="user-status online">●</span>
              <span className="user-name">{user}</span>
              <button
                className="private-chat-btn"
                onClick={() => setSelectedUser(user)}
              >
                💬
              </button>
            </li>
          ))}
        </ul>
      )}
      
      {selectedUser && (
        <div className="private-message-popup">
          <div className="popup-header">
            <span>Private message to {selectedUser}</span>
            <button onClick={() => setSelectedUser(null)}>✕</button>
          </div>
          <form onSubmit={handlePrivateMessage}>
            <input
              type="text"
              placeholder="Type private message..."
              value={privateMessage}
              onChange={(e) => setPrivateMessage(e.target.value)}
              className="private-input"
            />
            <button type="submit">Send</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default UserList;