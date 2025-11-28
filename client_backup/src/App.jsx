import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import Chart from 'chart.js/auto';
import './App.css';

// URL của Backend
const API_BASE_URL = 'http://localhost:5000/api/polls';
const SOCKET_URL = 'http://localhost:5000'; 

// Kết nối Socket.IO
const socket = io(SOCKET_URL);

// --- Component 1: Form Tạo Thăm dò ---
const PollForm = ({ setPolls }) => {
    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState(['', '']);
    const [loading, setLoading] = useState(false);

    const handleOptionChange = (index, value) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    const addOption = () => {
        setOptions([...options, '']);
    };

    const removeOption = (index) => {
        if (options.length > 2) {
            const newOptions = options.filter((_, i) => i !== index);
            setOptions(newOptions);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const validOptions = options.filter(opt => opt.trim() !== '');
            if (validOptions.length < 2) {
                alert('Vui lòng nhập ít nhất 2 tùy chọn hợp lệ.');
                setLoading(false);
                return;
            }

            const response = await axios.post(API_BASE_URL, {
                question,
                options: validOptions
            });

            // Cập nhật state cục bộ ngay lập tức
            setPolls(prev => [response.data, ...prev]);

            // Reset form
            setQuestion('');
            setOptions(['', '']);
        } catch (error) {
            console.error('Lỗi khi tạo thăm dò:', error);
            alert('Lỗi khi tạo thăm dò.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100 mb-8 w-full max-w-xl mx-auto">
            <h2 className="text-2xl font-bold text-indigo-700 mb-4">Tạo Thăm dò Mới</h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Câu hỏi:</label>
                    <input
                        type="text"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ví dụ: Bạn thích màu gì?"
                        required
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Các Tùy chọn:</h3>
                {options.map((option, index) => (
                    <div key={index} className="flex mb-3 space-x-2">
                        <input
                            type="text"
                            value={option}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                            placeholder={`Tùy chọn ${index + 1}`}
                            required
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-3 rounded-full transition duration-150 disabled:bg-gray-400"
                            disabled={options.length <= 2}
                        >
                            &times;
                        </button>
                    </div>
                ))}

                <div className="flex justify-between items-center mt-4">
                    <button type="button" onClick={addOption} className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-md">
                        + Thêm Tùy chọn
                    </button>
                    <button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-800 text-white font-bold py-2 px-6 rounded-lg shadow-lg disabled:bg-gray-400">
                        {loading ? 'Đang tạo...' : 'Tạo Thăm dò'}
                    </button>
                </div>
            </form>
        </div>
    );
};

// --- Component 2: Hiển thị Thăm dò (PollCard) ---
const PollCard = ({ poll, handleVote, handleLike }) => {
    const totalVotes = useMemo(() => poll.options.reduce((sum, opt) => sum + opt.votes, 0), [poll.options]);
    const chartRef = useRef(null);
    const chartInstanceRef = useRef(null);

    // Vẽ biểu đồ
    useEffect(() => {
        if (chartInstanceRef.current) chartInstanceRef.current.destroy();

        if (chartRef.current) {
            const ctx = chartRef.current.getContext('2d');
            chartInstanceRef.current = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: poll.options.map(opt => opt.text),
                    datasets: [{
                        label: 'Số phiếu',
                        data: poll.options.map(opt => opt.votes),
                        backgroundColor: ['rgba(255, 99, 132, 0.6)', 'rgba(54, 162, 235, 0.6)', 'rgba(255, 206, 86, 0.6)', 'rgba(75, 192, 192, 0.6)'],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } }
                }
            });
        }
        return () => { if (chartInstanceRef.current) chartInstanceRef.current.destroy(); };
    }, [poll.options]);

    return (
        <div className="bg-white p-6 rounded-xl shadow-2xl border-t-4 border-indigo-500 mb-8">
            <h3 className="text-xl font-extrabold text-gray-800 mb-4">{poll.question}</h3>
            
            <div className="space-y-3 mb-6">
                {poll.options.map((option, index) => {
                    const percentage = totalVotes === 0 ? 0 : ((option.votes / totalVotes) * 100).toFixed(1);
                    return (
                        <div key={index} className="relative bg-gray-100 rounded-lg overflow-hidden">
                            <div className="absolute top-0 left-0 h-full bg-indigo-400 opacity-70 transition-all duration-500" style={{ width: `${percentage}%` }}></div>
                            <div className="flex justify-between items-center p-3 relative z-10">
                                <span className="font-medium text-gray-800">{option.text}</span>
                                <div className="flex items-center space-x-3">
                                    <span className="text-sm font-semibold text-indigo-700">{percentage}%</span>
                                    <button onClick={() => handleVote(poll._id, index)} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1 px-3 rounded-full shadow-md">
                                        Bầu ({option.votes})
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-6 h-64"><canvas ref={chartRef}></canvas></div>

            <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
                <button onClick={() => handleLike(poll._id)} className="flex items-center space-x-1 text-red-500 hover:text-red-700">
                    <span>❤️ {poll.likes} Thích</span>
                </button>
            </div>
        </div>
    );
};

// --- Component 3: Ứng dụng Chính (App) ---
function App() {
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPolls = useCallback(async () => {
        try {
            const response = await axios.get(API_BASE_URL);
            setPolls(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Lỗi khi tải dữ liệu:', error);
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchPolls(); }, [fetchPolls]);

    // Socket.IO Events
    useEffect(() => {
        socket.on('pollUpdate', (updatedPoll) => {
            setPolls(prev => prev.map(p => p._id === updatedPoll._id ? updatedPoll : p));
        });
        socket.on('newPoll', (newPoll) => {
            setPolls(prev => [newPoll, ...prev]);
        });
        socket.on('likeUpdate', ({ pollId, likes }) => {
            setPolls(prev => prev.map(p => p._id === pollId ? { ...p, likes } : p));
        });
        return () => {
            socket.off('pollUpdate');
            socket.off('newPoll');
            socket.off('likeUpdate');
        };
    }, []);

    const handleVote = async (pollId, optionIndex) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/${pollId}/vote`, { optionIndex });
            setPolls(prev => prev.map(p => p._id === pollId ? response.data : p));
        } catch (error) { console.error(error); }
    };

    const handleLike = async (pollId) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/${pollId}/like`);
            setPolls(prev => prev.map(p => p._id === pollId ? response.data : p));
        } catch (error) { console.error(error); }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center font-bold">Đang tải dữ liệu...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-sans">
            <header className="text-center py-6 mb-8 border-b border-indigo-200">
                <h1 className="text-4xl font-extrabold text-indigo-700">Ứng dụng Thăm dò Ý kiến</h1>
            </header>

            <main className="max-w-4xl mx-auto">
                <PollForm setPolls={setPolls} />
                <h2 className="text-3xl font-bold text-gray-800 border-b pb-2 mb-6">Danh sách Thăm dò</h2>
                <div className="space-y-8">
                    {polls.length > 0 ? (
                        polls.map(poll => (
                            <PollCard key={poll._id} poll={poll} handleVote={handleVote} handleLike={handleLike} />
                        ))
                    ) : (
                        <div className="text-center py-10 text-gray-500">Chưa có cuộc thăm dò nào.</div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default App;