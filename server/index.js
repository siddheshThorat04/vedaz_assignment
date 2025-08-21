const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // For development. Change this in production!
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json()); // Parses incoming JSON requests

// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);

// Socket.IO logic will go here
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // User joins their own room for private messages
  socket.on('user_online', (userId) => {
    socket.join(userId);
    // Broadcast to others that this user is online
    socket.broadcast.emit('user_online', userId);
  });

  socket.on('message:send', (data) => {
    // 1. Save message to DB
    // 2. Emit the message to the recipient's room
    io.to(data.receiverId).emit('message:new', data);
    // 3. Also emit back to sender for confirmation/UI update
    io.to(data.senderId).emit('message:new', data);
  });

  socket.on('typing:start', (data) => {
    socket.to(data.receiverId).emit('typing:start', data);
  });

  socket.on('typing:stop', (data) => {
    socket.to(data.receiverId).emit('typing:stop', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    // Logic to mark user as offline
  });
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB', err));

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => { // <-- Add '0.0.0.0' as the second argument
  console.log(`Server is running on port ${PORT} and is accessible from your network`);
  console.log(`Local: http://localhost:${PORT}`);
  console.log(`Network: http://10.103.152.188:${PORT}`); // You will see your actual IP in the terminal
});