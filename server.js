const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require("socket.io");
require('dotenv').config();

const pollRoutes = require('./routes/pollRoutes');

const app = express();
const server = http.createServer(app);

// --- Cấu hình CORS (Quan trọng) ---
app.use(cors()); 
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "*", // Chấp nhận mọi kết nối
    methods: ["GET", "POST"]
  }
});

// Kết nối Database
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// Routes
app.use('/api/polls', pollRoutes);

// Socket.io
io.on('connection', (socket) => {
  console.log('New client connected: ' + socket.id);
  socket.on('vote-update', (updatedPoll) => {
    io.emit('poll-updated', updatedPoll);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
