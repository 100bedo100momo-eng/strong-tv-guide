import { NextResponse } from 'next/server';
import zlib from 'node:zlib';

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function buildPng(size: number): Buffer {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x++) {
      const nx = x / size, ny = y / size;
      let r = 0xe5, g = 0x09, b = 0x14;
      const inBar1 = nx >= 0.18 && nx <= 0.82 && ny >= 0.28 && ny <= 0.38;
      const inBar2 = nx >= 0.18 && nx <= 0.62 && ny >= 0.46 && ny <= 0.56;
      const inBar3 = nx >= 0.18 && nx <= 0.82 && ny >= 0.64 && ny <= 0.74;
      const dx = nx - 0.74, dy = ny - 0.51;
      const inDot = dx * dx + dy * dy <= 0.06 * 0.06;
      if (inBar1 || inBar2 || inBar3) { r = 255; g = 255; b = 255; }
      else if (inDot) { r = 255; g = 218; b = 213; }
      const p = row + 1 + x * 4;
      raw[p] = r; raw[p + 1] = g; raw[p + 2] = b; raw[p + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawSize = Number(url.searchParams.get('size') || 192);
  const size = rawSize === 512 ? 512 : 192;
  const png = buildPng(size);
  return new NextResponse(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400, immutable',
    },
  });
}
