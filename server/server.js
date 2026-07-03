import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Message from './models/Message.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Store online users
const onlineUsers = new Map();
const userRooms = new Map();

// Socket.io connection
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Handle user login
  socket.on('user-login', (username) => {
    socket.username = username;
    onlineUsers.set(socket.id, username);
    
    // Broadcast online users to all clients
    io.emit('online-users', Array.from(onlineUsers.values()));
    
    // Join default room
    socket.join('general');
    userRooms.set(socket.id, 'general');
    
    console.log(`${username} logged in`);
  });

  // Handle joining a room
  socket.on('join-room', async (room) => {
    const previousRoom = userRooms.get(socket.id);
    if (previousRoom) {
      socket.leave(previousRoom);
    }
    
    socket.join(room);
    userRooms.set(socket.id, room);
    
    // Send previous messages for this room
    try {
      const messages = await Message.find({ room })
        .sort({ timestamp: 1 })
        .limit(50);
      
      // Format messages for client
      const formattedMessages = messages.map(msg => ({
        id: msg._id,
        username: msg.username,
        text: msg.text,
        room: msg.room,
        timestamp: msg.timestamp // MongoDB will handle the date conversion
      }));
      
      socket.emit('room-messages', formattedMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  });

  // Handle sending messages
  socket.on('send-message', async (data) => {
    const { text, room } = data;
    const username = socket.username;
    
    if (!username || !text) return;
    
    try {
      const message = new Message({
        username,
        text,
        room
      });
      
      await message.save();
      
      // Broadcast message to room with proper timestamp
      io.to(room).emit('receive-message', {
        id: message._id,
        username: message.username,
        text: message.text,
        timestamp: message.timestamp // This will be a proper Date object
      });
    } catch (error) {
      console.error('Error saving message:', error);
    }
  });

  // Handle private messages
  socket.on('private-message', (data) => {
    const { to, text } = data;
    const from = socket.username;
    
    // Find the recipient's socket ID
    let recipientSocketId = null;
    for (const [id, username] of onlineUsers) {
      if (username === to) {
        recipientSocketId = id;
        break;
      }
    }
    
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('private-message', {
        from,
        text,
        timestamp: new Date()
      });
      
      // Also send to sender for confirmation
      socket.emit('private-message-sent', {
        to,
        text,
        timestamp: new Date()
      });
    }
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    const { room, isTyping } = data;
    socket.to(room).emit('user-typing', {
      username: socket.username,
      isTyping
    });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    if (socket.username) {
      onlineUsers.delete(socket.id);
      io.emit('online-users', Array.from(onlineUsers.values()));
      console.log(`${socket.username} disconnected`);
    }
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});