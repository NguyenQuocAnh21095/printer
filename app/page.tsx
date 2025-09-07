// app/page.tsx (hoặc dùng ở `pages/index.tsx` nếu không dùng App Router)
'use client';
import { useState } from 'react';

export default function Home() {
  const [ip, setIp] = useState('192.168.1.10');
  const [content, setContent] = useState('In thử hóa đơn nè :D');
  const [status, setStatus] = useState('');

  const handlePrint = async () => {
    setStatus('Đang gửi...');
    try {
      const res = await fetch('/api/print', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip, content }),
      });

      const data = await res.json();
      if (res.ok) setStatus('✅ In thành công!');
      else setStatus(`❌ Lỗi: ${data.error}`);
    } catch (err) {
      setStatus('❌ Không gửi được request');
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 500 }}>
      <h2>🖨️ In hóa đơn đơn giản</h2>
      <input
        type="text"
        value={ip}
        onChange={(e) => setIp(e.target.value)}
        placeholder="Nhập IP máy in"
        style={{ width: '100%', marginBottom: 10 }}
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Nội dung cần in"
        rows={5}
        style={{ width: '100%', marginBottom: 10 }}
      />
      <button onClick={handlePrint}>In ngay</button>
      <p>{status}</p>
    </div>
  );
}
