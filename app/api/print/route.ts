import { NextResponse } from 'next/server';
import net from 'net';
import path from 'path';
import fs from 'fs/promises';
import { PNG } from 'pngjs';
import escpos from 'escpos-buffer'; // ✅ default import

interface PrintRequest {
  ip: string;
}

export async function POST(req: Request) {
  try {
    const body: PrintRequest = await req.json();
    const { ip } = body;

    if (!ip) {
      return NextResponse.json({ error: 'Thiếu IP máy in' }, { status: 400 });
    }

    return new Promise(async (resolve) => {
      const client = new net.Socket();

      client.connect(9100, ip, async () => {
        const ESC = '\x1B';
        const GS = '\x1D';

        try {
          // 1. Đọc ảnh fb.png từ thư mục public
          const imagePath = path.join(process.cwd(), 'public', 'fb.png');
          const imageData = await fs.readFile(imagePath);
          const png = PNG.sync.read(imageData);

          // 2. Convert ảnh sang buffer ESC/POS
          const raster = escpos.imageToRaster(png, 'dhdw');

          // 3. Nội dung text sau ảnh
          const text = '\nThanh toán hóa đơn\n\n';

          // 4. Cắt giấy
          const cut = '\n\n\n' + GS + 'V' + 'A' + '\x00';

          // 5. Gộp tất cả lại thành buffer in
          const fullBuffer = Buffer.concat([
            Buffer.from(ESC + '@', 'ascii'), // Reset máy in
            raster,
            Buffer.from(text, 'ascii'),
            Buffer.from(cut, 'ascii'),
          ]);

          client.write(fullBuffer);
          client.end();

          resolve(NextResponse.json({ success: true }));
        } catch (err) {
          console.error('Lỗi xử lý ảnh:', err);
          resolve(NextResponse.json({ error: 'Lỗi xử lý ảnh' }, { status: 500 }));
        }
      });

      client.on('error', (err) => {
        console.error('Lỗi kết nối máy in:', err);
        resolve(
          NextResponse.json({ error: 'Không kết nối được máy in' }, { status: 500 })
        );
      });
    });
  } catch (err) {
    console.error('Lỗi server:', err);
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}
