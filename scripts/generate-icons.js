import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function crc32(buf) {
  let table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
  }
  return (crc ^ -1) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData), 0);
  return Buffer.concat([len, typeAndData, crc]);
}

function createPng(size, primaryColor, secondaryColor) {
  const width = size;
  const height = size;
  
  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(height * rowSize);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // filter byte: none

    const ratio = y / height;
    const r = Math.round(primaryColor[0] * (1 - ratio) + secondaryColor[0] * ratio);
    const g = Math.round(primaryColor[1] * (1 - ratio) + secondaryColor[1] * ratio);
    const b = Math.round(primaryColor[2] * (1 - ratio) + secondaryColor[2] * ratio);

    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      
      // Rounded corner radius
      const radius = size * 0.22;
      const dx = Math.min(x, width - 1 - x);
      const dy = Math.min(y, height - 1 - y);
      
      let alpha = 255;
      if (dx < radius && dy < radius) {
        const dist = Math.sqrt((radius - dx) ** 2 + (radius - dy) ** 2);
        if (dist > radius) {
          alpha = 0;
        }
      }

      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = alpha;
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// College Brand Colors: Indigo (79, 70, 229) to Sky/Dark Slate (17, 24, 39)
const indigo = [79, 70, 229];
const darkBlue = [15, 23, 42];

fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), createPng(192, indigo, darkBlue));
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), createPng(512, indigo, darkBlue));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), createPng(180, indigo, darkBlue));
fs.writeFileSync(path.join(publicDir, 'maskable-icon-512x512.png'), createPng(512, indigo, darkBlue));

console.log('PWA PNG Icons generated successfully!');

