/**
 * Pure-Node RGBA PNG encoders for spotlight, edge-feather, and radial bloom sprites.
 */

import zlib from 'node:zlib';

function crc32(buffer: Buffer): number {
  let c = -1;
  for (let i = 0; i < buffer.length; i += 1) {
    c ^= buffer[i];
    for (let bit = 0; bit < 8; bit += 1) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ -1) >>> 0;
}

function makePngChunk(type: string, data: Buffer): Buffer {
  const chunk = Buffer.alloc(12 + data.length);
  chunk.writeUInt32BE(data.length, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const crc = crc32(chunk.subarray(4, 8 + data.length));
  chunk.writeUInt32BE(crc, 8 + data.length);
  return chunk;
}

function encodeRgbaPngBuffer(width: number, height: number, raw: Buffer): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Generates a pure-Node soft radial Gaussian RGBA PNG spotlight mask (white RGB, radial Gaussian alpha).
 */
export function generateSpotlightMaskPngBuffer(size = 512): Buffer {
  const rowStride = 1 + size * 4;
  const raw = Buffer.alloc(size * rowStride);
  const half = size / 2;

  for (let y = 0; y < size; y += 1) {
    const rowOffset = y * rowStride;
    raw[rowOffset] = 0;
    const dy = (y - half + 0.5) / half;
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half + 0.5) / half;
      const r2 = dx * dx + dy * dy;
      const alpha = r2 >= 1 ? 0 : Math.round(255 * Math.exp(-4.5 * r2) * (1 - r2));
      const pxOffset = rowOffset + 1 + x * 4;
      raw[pxOffset] = 255;
      raw[pxOffset + 1] = 255;
      raw[pxOffset + 2] = 255;
      raw[pxOffset + 3] = alpha;
    }
  }

  return encodeRgbaPngBuffer(size, size, raw);
}

/**
 * Generates a pure-Node horizontal edge-feather RGBA PNG mask (white RGB, smooth cosine alpha
 * ramping 0 -> 255 over [0 .. featherRatio*width) and 255 -> 0 over ((1 - featherRatio)*width .. width)).
 */
export function generateHorizontalEdgeFeatherMaskPngBuffer(
  width = 512,
  height = 16,
  featherRatio = 0.05,
): Buffer {
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new Error(`Invalid edge feather mask dimensions ${width}x${height}`);
  }
  const clampedRatio = Math.max(0, Math.min(0.5, Number.isFinite(featherRatio) ? featherRatio : 0));
  const featherWidth = clampedRatio * width;
  const rowStride = 1 + width * 4;
  const row = Buffer.alloc(rowStride);
  row[0] = 0;

  for (let x = 0; x < width; x += 1) {
    let alpha = 255;
    if (featherWidth > 0) {
      if (x < featherWidth) {
        const t = x / featherWidth;
        alpha = Math.round(255 * 0.5 * (1 - Math.cos(Math.PI * t)));
      } else if (x > width - 1 - featherWidth) {
        const t = (width - 1 - x) / featherWidth;
        alpha = Math.round(255 * 0.5 * (1 - Math.cos(Math.PI * Math.max(0, t))));
      }
    }
    const pxOffset = 1 + x * 4;
    row[pxOffset] = 255;
    row[pxOffset + 1] = 255;
    row[pxOffset + 2] = 255;
    row[pxOffset + 3] = alpha;
  }

  const raw = Buffer.alloc(height * rowStride);
  for (let y = 0; y < height; y += 1) {
    row.copy(raw, y * rowStride);
  }
  return encodeRgbaPngBuffer(width, height, raw);
}

interface RadialColorStop {
  stop: number;
  rgb: readonly [number, number, number];
}

function interpolateRgbStops(
  stops: readonly RadialColorStop[],
  t: number,
): readonly [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 1; i < stops.length; i += 1) {
    const prev = stops[i - 1];
    const next = stops[i];
    if (clamped <= next.stop) {
      const span = Math.max(1e-6, next.stop - prev.stop);
      const frac = (clamped - prev.stop) / span;
      return [
        Math.round(prev.rgb[0] + (next.rgb[0] - prev.rgb[0]) * frac),
        Math.round(prev.rgb[1] + (next.rgb[1] - prev.rgb[1]) * frac),
        Math.round(prev.rgb[2] + (next.rgb[2] - prev.rgb[2]) * frac),
      ];
    }
  }
  return stops[stops.length - 1].rgb;
}

function generateRadialPalettePngBuffer(
  size: number,
  stops: readonly RadialColorStop[],
): Buffer {
  if (!Number.isInteger(size) || size < 1) {
    throw new Error(`Invalid radial bloom PNG size ${size}`);
  }
  const rowStride = 1 + size * 4;
  const raw = Buffer.alloc(size * rowStride);
  const half = size / 2;

  for (let y = 0; y < size; y += 1) {
    const rowOffset = y * rowStride;
    raw[rowOffset] = 0;
    const dy = (y - half + 0.5) / half;
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half + 0.5) / half;
      const r2 = dx * dx + dy * dy;
      const r = Math.sqrt(r2);
      const [red, green, blue] = interpolateRgbStops(stops, r);
      const alpha = r >= 1 ? 0 : Math.round(255 * Math.pow(Math.max(0, 1 - r2), 1.6));
      const pxOffset = rowOffset + 1 + x * 4;
      raw[pxOffset] = red;
      raw[pxOffset + 1] = green;
      raw[pxOffset + 2] = blue;
      raw[pxOffset + 3] = alpha;
    }
  }

  return encodeRgbaPngBuffer(size, size, raw);
}

/**
 * Generates a pure-Node molten chevron radial RGBA PNG bloom sprite
 * (#fff6d2 core -> #f59e0b amber -> #ea580c chevron orange -> #9a1c0c crimson).
 */
export function generateMoltenBloomPngBuffer(size = 512): Buffer {
  return generateRadialPalettePngBuffer(size, [
    { stop: 0.0, rgb: [255, 246, 210] },
    { stop: 0.3, rgb: [245, 158, 11] },
    { stop: 0.65, rgb: [234, 88, 12] },
    { stop: 1.0, rgb: [154, 28, 12] },
  ]);
}

/**
 * Generates a pure-Node cyan Event Horizon radial RGBA PNG bloom sprite
 * (#f0fcff core -> #38bdf8 sky -> #0284c7 deep cyan).
 */
export function generateCyanBloomPngBuffer(size = 512): Buffer {
  return generateRadialPalettePngBuffer(size, [
    { stop: 0.0, rgb: [240, 252, 255] },
    { stop: 0.45, rgb: [56, 189, 248] },
    { stop: 1.0, rgb: [2, 132, 199] },
  ]);
}
