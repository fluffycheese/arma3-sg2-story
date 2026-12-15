/**
 * Audio container format detection from binary magic bytes (shared by music, voice, and inspect tooling).
 */

import type { AudioContainerFormat } from './types.ts';

/**
 * Detects audio container format from binary magic bytes.
 */
export function detectAudioFormat(buffer: Buffer): AudioContainerFormat {
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WAVE'
  ) {
    return 'wav';
  }
  if (buffer.length >= 4 && buffer.subarray(0, 4).toString('ascii') === 'OggS') {
    return 'ogg';
  }
  if (buffer.length >= 4 && buffer.subarray(0, 4).toString('ascii') === 'fLaC') {
    return 'flac';
  }
  if (buffer.length >= 3 && buffer.subarray(0, 3).toString('ascii') === 'ID3') {
    return 'mp3';
  }
  if (
    buffer.length >= 4 &&
    buffer[0] === 0xff &&
    (buffer[1] & 0xe0) === 0xe0 &&
    (buffer[1] & 0x18) !== 0x08 &&
    (buffer[1] & 0x06) !== 0x00 &&
    (buffer[2] & 0xf0) !== 0xf0 &&
    (buffer[2] & 0x0c) !== 0x0c
  ) {
    return 'mp3';
  }
  return 'unknown';
}
