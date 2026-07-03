import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import Login from './components/Login.js';
import Chat from './components/Chat.js';

const SOCKET_URL = 'https://chatterly-6o6e.onrender.com';

const App = () => {
  const [socket, setSocket] = useState(null);
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const handleLogin = (name) => {
    setUsername(name);
    setIsLoggedIn(true);
    if (socket) {
      socket.emit('user-login', name);
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Chat socket={socket} username={username} />
    </div>
  );
};

export default App;