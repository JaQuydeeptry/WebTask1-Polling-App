const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require("socket.io");
require('dotenv').config();

const pollRoutes = require('./routes/pollRoutes');

const app = express();
const server = http.createServer(app);

// --- 1. CẤU HÌNH CHO PHÉP TRUY CẬP (Sửa đoạn này) ---
// Chúng ta cho phép cả Localhost (để bạn test máy nhà) và Netlify (để chạy thật)
const allowedOrigins = ["https://duonggiahuy1.netlify.app", "http://localhost:3000"];

app.use(cors({
    origin: function (origin, callback) {
        // Cho phép request không có origin (như Postman hoặc truy cập trực tiếp trình duyệt)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'Lỗi CORS: Trang web này (' + origin + ') không được phép truy cập Server.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true // Cho phép gửi cookie/token nếu cần
}));

app.use(express.json());

// --- 2. CẤU HÌNH SOCKET.IO (Cũng cần sửa cho đồng bộ) ---
const io = new Server(server, {
  cors: {
    origin: allowedOrigins, // Chỉ cho phép các nguồn đã định nghĩa ở trên
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Kết nối Database
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.log('❌ MongoDB Error:', err));

// Log đơn giản để biết có request gọi đến (Giúp debug)
app.use((req, res, next) => {
    console.log(`👉 Có request gọi đến: ${req.method} ${req.url}`);
    next();
});

// Thêm route trang chủ để biết Server đang sống
app.get('/', (req, res) => {
    res.send("Server đang hoạt động bình thường!");
});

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
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));