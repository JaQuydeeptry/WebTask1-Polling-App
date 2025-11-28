const mongoose = require('mongoose');

const PollSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, 'Câu hỏi thăm dò là bắt buộc'],
        trim: true,
        maxlength: [200, 'Câu hỏi không được quá 200 ký tự']
    },
    options: [{
        text: {
            type: String,
            required: [true, 'Tùy chọn thăm dò là bắt buộc']
        },
        votes: {
            type: Number,
            default: 0
        }
    }],
    likes: {
        type: Number,
        default: 0
    },
    // Trong một ứng dụng đầy đủ, bạn sẽ lưu trữ User ID ở đây.
    // userVotes: [{ userId: String, optionIndex: Number }], 
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Poll', PollSchema);
