/**
 * Zero-dependency 8-bit RGB/RGBA PNG alpha-over compositor for local visual review.
 * Usage: node scripts/composite-preview.mjs [--flip-bg] <bg.png> <fg.png> <out.png>
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const USAGE = 'Usage: node scripts/composite-preview.mjs [--flip-bg] <bg.png> <fg.png> <out.png>';
const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngRgba(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.subarray(0, 8).compare(PNG_SIG) !== 0) {
    throw new Error(`Not a valid PNG file: ${filePath}`);
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buf.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      const interlace = data[12];
      if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6) || interlace !== 0) {
        throw new Error(
          `Unsupported PNG format in ${filePath}: bitDepth=${bitDepth}, colorType=${colorType}, interlace=${interlace}`,
        );
      }
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }

  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const recon = Buffer.alloc(height * stride);
  const rgba = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (1 + stride)];
    const srcRow = y * (1 + stride) + 1;
    const dstRow = y * stride;
    const priorRow = (y - 1) * stride;

    for (let x = 0; x < stride; x += 1) {
      const val = raw[srcRow + x];
      const left = x >= bpp ? recon[dstRow + x - bpp] : 0;
      const up = y > 0 ? recon[priorRow + x] : 0;
      const upLeft = y > 0 && x >= bpp ? recon[priorRow + x - bpp] : 0;
      let out = val;
      if (filter === 1) out = (val + left) & 0xff;
      else if (filter === 2) out = (val + up) & 0xff;
      else if (filter === 3) out = (val + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) out = (val + paeth(left, up, upLeft)) & 0xff;
      else if (filter !== 0) throw new Error(`Unsupported PNG filter ${filter} at row ${y}`);
      recon[dstRow + x] = out;
    }

    for (let px = 0; px < width; px += 1) {
      const sIdx = dstRow + px * bpp;
      const dIdx = (y * width + px) * 4;
      rgba[dIdx] = recon[sIdx];
      rgba[dIdx + 1] = recon[sIdx + 1];
      rgba[dIdx + 2] = recon[sIdx + 2];
      rgba[dIdx + 3] = bpp === 4 ? recon[sIdx + 3] : 255;
    }
  }

  return { width, height, rgba };
}

function encodeRgbPng(width, height, rgba) {
  const rowBytes = width * 3;
  const raw = Buffer.alloc(height * (1 + rowBytes));
  for (let y = 0; y < height; y += 1) {
    const rawRow = y * (1 + rowBytes);
    raw[rawRow] = 0;
    for (let px = 0; px < width; px += 1) {
      const sIdx = (y * width + px) * 4;
      const dIdx = rawRow + 1 + px * 3;
      raw[dIdx] = rgba[sIdx];
      raw[dIdx + 1] = rgba[sIdx + 1];
      raw[dIdx + 2] = rgba[sIdx + 2];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2; // RGB opaque
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    PNG_SIG,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function parseArgs(argv) {
  let flipBg = false;
  const positional = [];

  for (const arg of argv) {
    if (arg === '--flip-bg') {
      flipBg = true;
    } else if (arg.startsWith('--')) {
      console.error(`Unknown option: ${arg}`);
      console.error(USAGE);
      process.exit(1);
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 3) {
    console.error(USAGE);
    process.exit(1);
  }

  const [bgPath, fgPath, outPath] = positional;
  return { flipBg, bgPath, fgPath, outPath };
}

const { flipBg, bgPath, fgPath, outPath } = parseArgs(process.argv.slice(2));

const bg = decodePngRgba(bgPath);
const fg = decodePngRgba(fgPath);
if (bg.width !== fg.width || bg.height !== fg.height) {
  throw new Error(`Dimension mismatch: bg=${bg.width}x${bg.height}, fg=${fg.width}x${fg.height}`);
}

const { width, height } = bg;
const out = Buffer.alloc(bg.rgba.length);
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const xBg = flipBg ? width - 1 - x : x;
    const fgIdx = (y * width + x) * 4;
    const bgIdx = (y * width + xBg) * 4;
    const alpha = fg.rgba[fgIdx + 3] / 255;
    const inv = 1 - alpha;
    out[fgIdx] = Math.round(fg.rgba[fgIdx] * alpha + bg.rgba[bgIdx] * inv);
    out[fgIdx + 1] = Math.round(fg.rgba[fgIdx + 1] * alpha + bg.rgba[bgIdx + 1] * inv);
    out[fgIdx + 2] = Math.round(fg.rgba[fgIdx + 2] * alpha + bg.rgba[bgIdx + 2] * inv);
    out[fgIdx + 3] = 255;
  }
}

fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
fs.writeFileSync(outPath, encodeRgbPng(width, height, out));
console.log(`Composited ${outPath} (${width}x${height}${flipBg ? ', flip-bg' : ''})`);
