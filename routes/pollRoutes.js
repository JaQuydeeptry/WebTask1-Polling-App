const express = require('express');
const Poll = require('../models/Poll');

const router = express.Router();

// @route GET /api/polls
// @desc Lấy tất cả các cuộc thăm dò
router.get('/', async (req, res) => {
    try {
        const polls = await Poll.find().sort({ createdAt: -1 });
        res.json(polls);
    } catch (err) {
        res.status(500).json({ message: 'Lỗi máy chủ khi lấy thăm dò' });
    }
});

// @route POST /api/polls
// @desc Tạo thăm dò mới
router.post('/', async (req, res) => {
    const { question, options } = req.body;
    try {
        const newPoll = new Poll({
            question,
            options: options.map(opt => ({ text: opt, votes: 0 }))
        });
        const poll = await newPoll.save();
        // Thông báo cho tất cả client về thăm dò mới
        req.io.emit('newPoll', poll); 
        res.status(201).json(poll);
    } catch (err) {
        res.status(400).json({ message: 'Không thể tạo thăm dò: ' + err.message });
    }
});

// @route POST /api/polls/:id/vote
// @desc Bỏ phiếu
router.post('/:id/vote', async (req, res) => {
    const { optionIndex } = req.body;
    try {
        const poll = await Poll.findById(req.params.id);
        if (!poll) {
            return res.status(404).json({ message: 'Không tìm thấy thăm dò' });
        }

        if (optionIndex < 0 || optionIndex >= poll.options.length) {
            return res.status(400).json({ message: 'Chỉ mục tùy chọn không hợp lệ' });
        }

        // Tăng số phiếu bầu
        poll.options[optionIndex].votes += 1;
        const updatedPoll = await poll.save();

        // PHÁT SỰ KIỆN: Gửi kết quả cập nhật theo thời gian thực
        req.io.emit('pollUpdate', updatedPoll); 

        res.json(updatedPoll);
    } catch (err) {
        res.status(500).json({ message: 'Lỗi máy chủ khi bỏ phiếu' });
    }
});

// @route POST /api/polls/:id/like
// @desc Thích (Like) thăm dò
router.post('/:id/like', async (req, res) => {
    try {
        const poll = await Poll.findById(req.params.id);
        if (!poll) {
            return res.status(404).json({ message: 'Không tìm thấy thăm dò' });
        }
        
        // Tăng số lượt thích
        poll.likes += 1;
        const updatedPoll = await poll.save();

        // PHÁT SỰ KIỆN: Thông báo thay đổi lượt thích (nếu cần)
        req.io.emit('likeUpdate', { pollId: updatedPoll._id, likes: updatedPoll.likes }); 

        res.json(updatedPoll);
    } catch (err) {
        res.status(500).json({ message: 'Lỗi máy chủ khi thích' });
    }
});


module.exports = router;
