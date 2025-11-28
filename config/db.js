const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
    try {
        // Lấy URI từ biến môi trường .env
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log(`MongoDB đã kết nối thành công: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Lỗi kết nối DB: ${error.message}`);
        process.exit(1); // Thoát quá trình với lỗi
    }
};

module.exports = connectDB;
