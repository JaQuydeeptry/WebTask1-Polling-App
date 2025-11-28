// server.js
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();
const server = http.createServer(app);
// Thiết lập Socket.IO để cho phép kết nối từ mọi nguồn gốc (*)
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Kết nối DB và Middleware
const connectDB = require('./config/db');
connectDB();

app.use(cors());
app.use(express.json()); // Cho phép Express đọc body JSON

// Gán đối tượng io cho request để có thể phát sự kiện từ controller
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Routes
const pollRoutes = require('./routes/pollRoutes');
app.use('/api/polls', pollRoutes);

// Socket.IO Connection Logic
io.on('connection', (socket) => {
    console.log('Người dùng mới đã kết nối qua Socket.IO:', socket.id);

    // Lắng nghe sự kiện ngắt kết nối
    socket.on('disconnect', () => {
        console.log('Người dùng đã ngắt kết nối:', socket.id);
    });
});

// Khởi động Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Máy chủ đang chạy trên cổng ${PORT}`));
