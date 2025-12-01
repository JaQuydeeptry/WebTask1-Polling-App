import React, { useState, useEffect } from 'react';
import axios from 'axios';

// --- Link Server của bạn ---
const API_URL = 'https://webtask1-polling-app.onrender.com';

function App() {
  const [status, setStatus] = useState('ĐANG_TẢI'); // 'ĐANG_TẢI', 'THÀNH_CÔNG', 'LỖI'
  const [logs, setLogs] = useState([]); // Lưu nhật ký hoạt động để hiện lên màn hình
  const [dataFromServer, setDataFromServer] = useState(null);

  // Hàm giúp ghi nhật ký lên màn hình
  const addLog = (message) => {
    const time = new Date().toLocaleTimeString();
    setLogs(prevLogs => [`[${time}] ${message}`, ...prevLogs]);
    console.log(`[${time}] ${message}`);
  };

  useEffect(() => {
    addLog("🚀 BẮT ĐẦU: Đang khởi tạo kết nối...");
    addLog(`🔗 Đang gọi đến: ${API_URL}/api/polls`);

    // Tạo bộ đếm: Nếu quá 15 giây mà chưa xong thì cảnh báo Server ngủ
    const timer = setTimeout(() => {
        addLog("⚠️ CẢNH BÁO: Server phản hồi quá lâu (>15s). Có thể server đang khởi động (Cold Start) trên Render.");
    }, 15000);

    // Gọi API
    axios.get(`${API_URL}/api/polls`)
      .then(res => {
        clearTimeout(timer); // Xóa bộ đếm vì đã xong
        addLog("✅ KẾT QUẢ: Server đã phản hồi 200 OK!");
        addLog(`📦 Dữ liệu nhận được: ${JSON.stringify(res.data).substring(0, 50)}...`); // Chỉ hiện 1 đoạn ngắn
        
        setDataFromServer(res.data);
        setStatus('THÀNH_CÔNG');
      })
      .catch(err => {
        clearTimeout(timer);
        setStatus('LỖI');
        
        if (err.response) {
          // Server trả về mã lỗi (404, 500...)
          addLog(`❌ LỖI TỪ SERVER: Mã ${err.response.status}`);
          addLog(`Chi tiết: ${JSON.stringify(err.response.data)}`);
        } else if (err.request) {
          // Gửi đi được nhưng không nhận được gì
          addLog("❌ LỖI MẠNG: Không nhận được phản hồi từ Server.");
          addLog("👉 Kiểm tra: Server có đang chạy không? URL có đúng không?");
        } else {
          // Lỗi code
          addLog(`❌ LỖI SETUP: ${err.message}`);
        }
      });
  }, []);

  // --- GIAO DIỆN ---
  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', backgroundColor: '#1e1e1e', minHeight: '100vh', color: '#fff' }}>
      <h2 style={{ color: '#61dafb', borderBottom: '1px solid #444', paddingBottom: '10px' }}>
        🛠️ BẢNG ĐIỀU KHIỂN DEBUG
      </h2>

      {/* KHU VỰC TRẠNG THÁI */}
      <div style={{ margin: '20px 0', padding: '15px', borderRadius: '8px', 
        backgroundColor: status === 'THÀNH_CÔNG' ? '#0f5132' : (status === 'LỖI' ? '#842029' : '#ffc107'),
        color: status === 'ĐANG_TẢI' ? '#000' : '#fff'
      }}>
        <strong>TRẠNG THÁI HIỆN TẠI: </strong> 
        {status === 'ĐANG_TẢI' && "⏳ ĐANG KẾT NỐI SERVER..."}
        {status === 'THÀNH_CÔNG' && "✅ KẾT NỐI THÀNH CÔNG"}
        {status === 'LỖI' && "❌ KẾT NỐI THẤT BẠI"}
      </div>

      {/* KHU VỰC NHẬT KÝ (LOGS) */}
      <div style={{ background: '#000', padding: '15px', borderRadius: '5px', border: '1px solid #333', marginBottom: '20px' }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#aaa' }}>📜 NHẬT KÝ HOẠT ĐỘNG:</h4>
        {logs.map((log, index) => (
          <div key={index} style={{ borderBottom: '1px solid #333', padding: '5px 0', fontSize: '14px' }}>
            {log}
          </div>
        ))}
      </div>

      {/* KHU VỰC DỮ LIỆU */}
      {dataFromServer && (
        <div style={{ background: '#2d2d2d', padding: '15px', borderRadius: '5px' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#aaa' }}>📦 DỮ LIỆU THÔ (RAW DATA):</h4>
          <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', color: '#9cdcfe' }}>
            {JSON.stringify(dataFromServer, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default App;