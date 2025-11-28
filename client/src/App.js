import React, { useState, useEffect } from 'react';
import axios from 'axios';

// --- Link Server của bạn ---
const API_URL = 'https://webtask1-polling-app.onrender.com';

function App() {
  const [dataFromServer, setDataFromServer] = useState('Đang tải...');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // Thử gọi API
    axios.get(`${API_URL}/api/polls`)
      .then(res => {
        console.log("Server trả về:", res.data);
        // Lưu dữ liệu thô để hiển thị lên màn hình kiểm tra
        setDataFromServer(res.data);
      })
      .catch(err => {
        console.error("Lỗi:", err);
        setErrorMsg(err.message);
        if (err.response) {
            setDataFromServer(err.response.data);
        } else {
            setDataFromServer("Không kết nối được với Server");
        }
      });
  }, []);

  return (
    <div style={{ padding: 40, fontFamily: 'Arial', lineHeight: 1.6 }}>
      <h1 style={{ color: '#d32f2f' }}>🛠️ CHẾ ĐỘ KIỂM TRA LỖI</h1>
      
      <div style={{ marginBottom: 20 }}>
        <strong>Trạng thái kết nối: </strong>
        {errorMsg ? <span style={{color: 'red'}}>THẤT BẠI - {errorMsg}</span> : <span style={{color: 'green'}}>THÀNH CÔNG</span>}
      </div>

      <div style={{ background: '#f5f5f5', padding: 20, borderRadius: 10, border: '1px solid #ccc' }}>
        <h3>🔍 Dữ liệu Server trả về là:</h3>
        {/* Hiển thị nguyên văn dữ liệu JSON để xem nó là cái gì */}
        <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', color: '#0066cc' }}>
          {typeof dataFromServer === 'object' ? JSON.stringify(dataFromServer, null, 2) : dataFromServer}
        </pre>
      </div>

      <p style={{ marginTop: 20, fontStyle: 'italic', color: '#666' }}>
        *Hãy chụp ảnh màn hình này gửi lại cho tôi để tôi biết cách sửa code chính thức nhé!
      </p>
    </div>
  );
}

export default App;