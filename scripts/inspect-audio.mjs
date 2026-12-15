/**
 * Zero-Dependency Local Audio QA Inspector ($0 API cost, no ffmpeg/ffprobe required).
 * Supports WAV (PCM 8/16/24/32 & IEEE float32), MP3 (ID3v2 + MPEG1/2/2.5 Layer III),
 * OGG Vorbis, and FLAC container metadata.
 * Usage: npm run music:inspect -- <audio-file>
 *        npm run voice:inspect -- <audio-file>
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { detectAudioFormat } from '../src/assets/music/audio-format.ts';
import { VALID_PACING_MODES } from '../src/schema/manifest.ts';

const MIN_DBFS = -120;
const SILENCE_LINEAR_THRESHOLD = 0.001; // -60 dBFS
export const VALID_INSPECT_MODES = ['music', 'voice'];
const DEFAULT_MIN_DURATION_BY_MODE = {
  music: 5,
  voice: 0.4,
};

const MP3_BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const MP3_BITRATES_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
const MP3_SAMPLE_RATES = {
  3: [44100, 48000, 32000], // MPEG 1
  2: [22050, 24000, 16000], // MPEG 2
  0: [11025, 12000, 8000],  // MPEG 2.5
};

function roundTo(value, decimals) {
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function linearToDbfs(linear) {
  if (!Number.isFinite(linear) || linear <= 1e-6) {
    return MIN_DBFS;
  }
  return roundTo(20 * Math.log10(linear), 3);
}

function inspectWav(buf, warnings) {
  let offset = 12;
  let audioFormat = null;
  let channels = null;
  let sampleRate = null;
  let bitsPerSample = null;
  let dataStart = -1;
  let dataEnd = -1;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.subarray(offset, offset + 4).toString('ascii');
    const chunkSize = buf.readUInt32LE(offset + 4);
    const chunkDataStart = offset + 8;
    const chunkDataEnd = Math.min(buf.length, chunkDataStart + chunkSize);

    if (chunkId === 'fmt ' && chunkSize >= 16 && chunkDataStart + 16 <= buf.length) {
      let fmtCode = buf.readUInt16LE(chunkDataStart);
      channels = buf.readUInt16LE(chunkDataStart + 2);
      sampleRate = buf.readUInt32LE(chunkDataStart + 4);
      bitsPerSample = buf.readUInt16LE(chunkDataStart + 14);
      if (fmtCode === 0xfffe && chunkSize >= 40 && chunkDataStart + 40 <= buf.length) {
        fmtCode = buf.readUInt16LE(chunkDataStart + 24);
      }
      audioFormat = fmtCode;
    } else if (chunkId === 'data' && dataStart === -1) {
      dataStart = chunkDataStart;
      dataEnd = chunkDataEnd;
    }

    const paddedSize = chunkSize + (chunkSize % 2);
    const nextOffset = chunkDataStart + paddedSize;
    if (nextOffset <= offset) break;
    offset = nextOffset;
  }

  if (audioFormat === null || channels === null || sampleRate === null || bitsPerSample === null || dataStart === -1) {
    warnings.push('WAV container is missing a valid fmt or data chunk');
    return {
      durationSec: null,
      sampleRate,
      channels,
      bitsPerSample,
      bitrateKbps: null,
      peakDbfs: null,
      rmsDbfs: null,
      clippingSamples: null,
      leadingSilenceSec: null,
      trailingSilenceSec: null,
      energyBuckets5s: [],
    };
  }

  const supportedPcm = audioFormat === 1 && (bitsPerSample === 8 || bitsPerSample === 16 || bitsPerSample === 24 || bitsPerSample === 32);
  const supportedFloat = audioFormat === 3 && bitsPerSample === 32;
  if ((!supportedPcm && !supportedFloat) || channels <= 0 || sampleRate <= 0) {
    warnings.push(
      `Unsupported WAV encoding (format=${audioFormat}, bitsPerSample=${bitsPerSample}, channels=${channels}, sampleRate=${sampleRate})`,
    );
    return {
      durationSec: null,
      sampleRate,
      channels,
      bitsPerSample,
      bitrateKbps: null,
      peakDbfs: null,
      rmsDbfs: null,
      clippingSamples: null,
      leadingSilenceSec: null,
      trailingSilenceSec: null,
      energyBuckets5s: [],
    };
  }

  const bytesPerSample = bitsPerSample / 8;
  const frameSize = channels * bytesPerSample;
  const totalFrames = Math.floor((dataEnd - dataStart) / frameSize);
  const durationSec = roundTo(totalFrames / sampleRate, 4);
  const bitrateKbps = roundTo((sampleRate * channels * bitsPerSample) / 1000, 1);

  if (totalFrames === 0) {
    return {
      durationSec: 0,
      sampleRate,
      channels,
      bitsPerSample,
      bitrateKbps,
      peakDbfs: MIN_DBFS,
      rmsDbfs: MIN_DBFS,
      clippingSamples: 0,
      leadingSilenceSec: 0,
      trailingSilenceSec: 0,
      energyBuckets5s: [],
    };
  }

  const bucketFrames = sampleRate * 5;
  const bucketCount = Math.ceil(totalFrames / bucketFrames);
  const bucketSumSq = new Float64Array(bucketCount);
  const bucketSampleCounts = new Uint32Array(bucketCount);

  let maxPeakAbs = 0;
  let totalSumSq = 0;
  let clippingSamples = 0;
  let firstNonSilentFrame = -1;
  let lastNonSilentFrame = -1;

  for (let f = 0; f < totalFrames; f += 1) {
    const frameBase = dataStart + f * frameSize;
    const bucketIdx = Math.floor(f / bucketFrames);
    let frameMaxAbs = 0;

    for (let ch = 0; ch < channels; ch += 1) {
      const pos = frameBase + ch * bytesPerSample;
      let sample = 0;
      let isClip = false;

      if (audioFormat === 3) {
        const rawFloat = buf.readFloatLE(pos);
        sample = Number.isFinite(rawFloat) ? rawFloat : 0;
        isClip = !Number.isFinite(rawFloat) || Math.abs(sample) >= 1.0;
      } else if (bitsPerSample === 8) {
        const raw = buf[pos];
        sample = (raw - 128) / 128;
        isClip = raw === 0 || raw === 255;
      } else if (bitsPerSample === 16) {
        const raw = buf.readInt16LE(pos);
        sample = raw / 32768;
        isClip = raw === 32767 || raw === -32768;
      } else if (bitsPerSample === 24) {
        let raw = buf[pos] | (buf[pos + 1] << 8) | (buf[pos + 2] << 16);
        if (raw & 0x800000) raw -= 0x1000000;
        sample = raw / 8388608;
        isClip = raw >= 8388607 || raw <= -8388608;
      } else {
        const raw = buf.readInt32LE(pos);
        sample = raw / 2147483648;
        isClip = raw >= 2147483647 || raw <= -2147483648;
      }

      const absS = Math.abs(sample);
      if (absS > maxPeakAbs) maxPeakAbs = absS;
      if (absS > frameMaxAbs) frameMaxAbs = absS;
      if (isClip) clippingSamples += 1;

      const sq = sample * sample;
      totalSumSq += sq;
      bucketSumSq[bucketIdx] += sq;
      bucketSampleCounts[bucketIdx] += 1;
    }

    if (frameMaxAbs >= SILENCE_LINEAR_THRESHOLD) {
      if (firstNonSilentFrame === -1) firstNonSilentFrame = f;
      lastNonSilentFrame = f;
    }
  }

  const totalSamples = totalFrames * channels;
  const peakDbfs = linearToDbfs(maxPeakAbs);
  const rmsDbfs = linearToDbfs(Math.sqrt(totalSumSq / totalSamples));

  const leadingSilenceSec =
    firstNonSilentFrame === -1 ? durationSec : roundTo(firstNonSilentFrame / sampleRate, 4);
  const trailingSilenceSec =
    firstNonSilentFrame === -1
      ? durationSec
      : roundTo((totalFrames - 1 - lastNonSilentFrame) / sampleRate, 4);

  const energyBuckets5s = [];
  for (let b = 0; b < bucketCount; b += 1) {
    const startSec = roundTo((b * bucketFrames) / sampleRate, 3);
    const endSec = roundTo(Math.min(totalFrames, (b + 1) * bucketFrames) / sampleRate, 3);
    const count = bucketSampleCounts[b];
    const bucketRms = count > 0 ? Math.sqrt(bucketSumSq[b] / count) : 0;
    energyBuckets5s.push({
      startSec,
      endSec,
      rmsDbfs: linearToDbfs(bucketRms),
    });
  }

  return {
    durationSec,
    sampleRate,
    channels,
    bitsPerSample,
    bitrateKbps,
    peakDbfs,
    rmsDbfs,
    clippingSamples,
    leadingSilenceSec,
    trailingSilenceSec,
    energyBuckets5s,
  };
}

function parseMp3FrameHeader(buf, offset) {
  if (offset + 4 > buf.length) return null;
  if (buf[offset] !== 0xff || (buf[offset + 1] & 0xe0) !== 0xe0) return null;

  const b1 = buf[offset + 1];
  const b2 = buf[offset + 2];
  const b3 = buf[offset + 3];

  const versionBits = (b1 >> 3) & 0x03;
  const layerBits = (b1 >> 1) & 0x03;
  if (versionBits === 1 || layerBits !== 1) return null; // Layer III only

  const bitrateIdx = (b2 >> 4) & 0x0f;
  const sampleRateIdx = (b2 >> 2) & 0x03;
  const padding = (b2 >> 1) & 0x01;
  if (bitrateIdx === 0 || bitrateIdx === 15 || sampleRateIdx === 3) return null;

  const bitrateKbps =
    versionBits === 3 ? MP3_BITRATES_V1_L3[bitrateIdx] : MP3_BITRATES_V2_L3[bitrateIdx];
  const sampleRate = MP3_SAMPLE_RATES[versionBits]?.[sampleRateIdx];
  if (!bitrateKbps || !sampleRate) return null;

  const samplesPerFrame = versionBits === 3 ? 1152 : 576;
  const multiplier = versionBits === 3 ? 144 : 72;
  const frameBytes = Math.floor((multiplier * bitrateKbps * 1000) / sampleRate) + padding;
  const channelMode = (b3 >> 6) & 0x03;
  const channels = channelMode === 3 ? 1 : 2;

  return {
    sampleRate,
    channels,
    bitrateKbps,
    samplesPerFrame,
    frameBytes,
  };
}

function inspectMp3(buf, warnings) {
  let offset = 0;
  if (buf.length >= 10 && buf.subarray(0, 3).toString('ascii') === 'ID3') {
    const tagSize =
      ((buf[6] & 0x7f) << 21) |
      ((buf[7] & 0x7f) << 14) |
      ((buf[8] & 0x7f) << 7) |
      (buf[9] & 0x7f);
    const hasFooter = (buf[5] & 0x10) !== 0;
    offset = 10 + tagSize + (hasFooter ? 10 : 0);
  }

  let firstHeader = null;
  let firstFrameOffset = -1;
  let frameCount = 0;
  let totalDurationSec = 0;
  let bitrateSum = 0;

  while (offset + 4 <= buf.length) {
    if (offset + 128 === buf.length && buf.subarray(offset, offset + 3).toString('ascii') === 'TAG') {
      break;
    }

    const header = parseMp3FrameHeader(buf, offset);
    if (!header) {
      if (frameCount > 0) {
        // Resync scan if minor padding/garbage exists between frames
        offset += 1;
        continue;
      }
      offset += 1;
      continue;
    }

    if (!firstHeader) {
      firstHeader = header;
      firstFrameOffset = offset;
    }

    if (header.frameBytes < 4 || offset + header.frameBytes > buf.length) {
      break;
    }

    frameCount += 1;
    totalDurationSec += header.samplesPerFrame / header.sampleRate;
    bitrateSum += header.bitrateKbps;
    offset += header.frameBytes;
  }

  if (!firstHeader) {
    warnings.push('No valid MPEG Layer III frame header found in MP3 buffer');
    return {
      durationSec: null,
      sampleRate: null,
      channels: null,
      bitsPerSample: null,
      bitrateKbps: null,
      peakDbfs: null,
      rmsDbfs: null,
      clippingSamples: null,
      leadingSilenceSec: null,
      trailingSilenceSec: null,
      energyBuckets5s: [],
    };
  }

  const avgBitrateKbps =
    frameCount > 0 ? Math.round(bitrateSum / frameCount) : firstHeader.bitrateKbps;
  const durationSec =
    frameCount > 0
      ? roundTo(totalDurationSec, 4)
      : roundTo(((buf.length - firstFrameOffset) * 8) / (firstHeader.bitrateKbps * 1000), 4);

  return {
    durationSec,
    sampleRate: firstHeader.sampleRate,
    channels: firstHeader.channels,
    bitsPerSample: null,
    bitrateKbps: avgBitrateKbps,
    peakDbfs: null,
    rmsDbfs: null,
    clippingSamples: null,
    leadingSilenceSec: null,
    trailingSilenceSec: null,
    energyBuckets5s: [],
  };
}

function inspectOggVorbis(buf, warnings) {
  let channels = null;
  let sampleRate = null;
  let bitrateKbps = null;
  let vorbisSerial = null;
  let lastGranule = null;

  let offset = 0;
  while (offset + 27 <= buf.length && buf.subarray(offset, offset + 4).toString('ascii') === 'OggS') {
    const version = buf[offset + 4];
    if (version !== 0) break;

    const granule = buf.readBigInt64LE(offset + 6);
    const serial = buf.readUInt32LE(offset + 14);
    const segCount = buf[offset + 26];
    const tableStart = offset + 27;
    if (tableStart + segCount > buf.length) {
      if (granule >= 0n && (vorbisSerial === null || serial === vorbisSerial)) {
        lastGranule = granule;
      }
      break;
    }

    let payloadBytes = 0;
    for (let s = 0; s < segCount; s += 1) {
      payloadBytes += buf[tableStart + s];
    }
    const payloadStart = tableStart + segCount;

    if (
      sampleRate === null &&
      payloadStart + 30 <= buf.length &&
      buf.subarray(payloadStart, payloadStart + 7).toString('latin1') === '\x01vorbis'
    ) {
      vorbisSerial = serial;
      channels = buf[payloadStart + 11];
      sampleRate = buf.readUInt32LE(payloadStart + 12);
      const bitrateNominal = buf.readInt32LE(payloadStart + 20);
      bitrateKbps = bitrateNominal > 0 ? Math.round(bitrateNominal / 1000) : null;
    }

    if (granule >= 0n && (vorbisSerial === null || serial === vorbisSerial)) {
      lastGranule = granule;
    }

    const nextOffset = payloadStart + payloadBytes;
    if (nextOffset <= offset || nextOffset > buf.length) break;
    offset = nextOffset;
  }

  // Fallback backward scan for final OggS page granule if earlier pages had truncated payload
  if (lastGranule === null || lastGranule === 0n) {
    let searchEnd = buf.length;
    while (searchEnd >= 27) {
      const idx = buf.lastIndexOf('OggS', searchEnd - 1);
      if (idx < 0) break;
      if (idx + 27 <= buf.length && buf[idx + 4] === 0) {
        const granule = buf.readBigInt64LE(idx + 6);
        const serial = buf.readUInt32LE(idx + 14);
        if (granule >= 0n && (vorbisSerial === null || serial === vorbisSerial)) {
          lastGranule = granule;
          break;
        }
      }
      searchEnd = idx;
    }
  }

  if (sampleRate === null || channels === null) {
    warnings.push('OGG stream is missing a Vorbis identification header');
  }

  const durationSec =
    sampleRate && sampleRate > 0 && lastGranule !== null && lastGranule >= 0n
      ? roundTo(Number(lastGranule) / sampleRate, 4)
      : null;

  return {
    durationSec,
    sampleRate,
    channels,
    bitsPerSample: null,
    bitrateKbps,
    peakDbfs: null,
    rmsDbfs: null,
    clippingSamples: null,
    leadingSilenceSec: null,
    trailingSilenceSec: null,
    energyBuckets5s: [],
  };
}

function inspectFlac(buf, warnings) {
  if (buf.length < 42 || (buf[4] & 0x7f) !== 0) {
    warnings.push('FLAC stream missing STREAMINFO block');
    return {
      durationSec: null,
      sampleRate: null,
      channels: null,
      bitsPerSample: null,
      bitrateKbps: null,
      peakDbfs: null,
      rmsDbfs: null,
      clippingSamples: null,
      leadingSilenceSec: null,
      trailingSilenceSec: null,
      energyBuckets5s: [],
    };
  }
  const sampleRate = (buf[18] << 12) | (buf[19] << 4) | (buf[20] >> 4);
  const channels = ((buf[20] >> 1) & 0x07) + 1;
  const bitsPerSample = (((buf[20] & 0x01) << 4) | (buf[21] >> 4)) + 1;
  const totalSamples = (BigInt(buf[21] & 0x0f) << 32n) | BigInt(buf.readUInt32BE(22));
  const durationSec =
    sampleRate > 0 && totalSamples > 0n ? roundTo(Number(totalSamples) / sampleRate, 4) : null;

  return {
    durationSec,
    sampleRate,
    channels,
    bitsPerSample,
    bitrateKbps: null,
    peakDbfs: null,
    rmsDbfs: null,
    clippingSamples: null,
    leadingSilenceSec: null,
    trailingSilenceSec: null,
    energyBuckets5s: [],
  };
}

function parsePositiveWordCount(rawValue) {
  if (typeof rawValue === 'number') {
    if (!Number.isInteger(rawValue) || rawValue <= 0) {
      throw new Error(`Invalid wordCount "${String(rawValue)}": expected a positive integer`);
    }
    return rawValue;
  }
  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new Error(`Invalid wordCount "${rawValue}": expected a positive integer`);
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      throw new Error(`Invalid wordCount "${rawValue}": expected a positive integer`);
    }
    return parsed;
  }
  throw new Error(`Invalid wordCount "${String(rawValue)}": expected a positive integer`);
}

function resolveInspectOptions(options = {}) {
  const mode = options.mode ?? 'music';
  if (!VALID_INSPECT_MODES.includes(mode)) {
    throw new Error(
      `Invalid inspect mode "${String(mode)}": expected one of ${VALID_INSPECT_MODES.join(', ')}`,
    );
  }
  const minDurationSec =
    options.minDurationSec !== undefined
      ? options.minDurationSec
      : DEFAULT_MIN_DURATION_BY_MODE[mode];
  if (typeof minDurationSec !== 'number' || !Number.isFinite(minDurationSec) || minDurationSec < 0) {
    throw new Error(
      `Invalid minDurationSec "${String(options.minDurationSec)}": expected a finite non-negative number`,
    );
  }
  const wordCount =
    options.wordCount !== undefined ? parsePositiveWordCount(options.wordCount) : undefined;
  let pacingMode;
  if (options.pacingMode !== undefined) {
    if (
      typeof options.pacingMode !== 'string' ||
      !VALID_PACING_MODES.includes(options.pacingMode)
    ) {
      throw new Error(
        `Invalid pacingMode "${String(options.pacingMode)}": expected one of ${VALID_PACING_MODES.join(', ')}`,
      );
    }
    pacingMode = options.pacingMode;
  }
  if (options.allowLongPreview !== undefined && typeof options.allowLongPreview !== 'boolean') {
    throw new Error(
      `Invalid allowLongPreview "${String(options.allowLongPreview)}": expected a boolean`,
    );
  }
  const allowLongPreview = Boolean(options.allowLongPreview);
  return { mode, minDurationSec, wordCount, pacingMode, allowLongPreview };
}

/**
 * Inspects an audio buffer without external binaries and returns deterministic QA metrics and warnings.
 */
export function inspectAudioBuffer(buffer, filename = 'audio', options = {}) {
  const { mode, minDurationSec, wordCount, pacingMode, allowLongPreview } =
    resolveInspectOptions(options);
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  const warnings = [];

  if (buf.byteLength === 0) {
    warnings.push('Audio buffer is empty (0 bytes)');
    return {
      filename,
      bytes: 0,
      format: 'unknown',
      durationSec: 0,
      sampleRate: null,
      channels: null,
      bitsPerSample: null,
      bitrateKbps: null,
      peakDbfs: null,
      rmsDbfs: null,
      clippingSamples: null,
      leadingSilenceSec: null,
      trailingSilenceSec: null,
      energyBuckets5s: [],
      spokenWpm: null,
      warnings,
    };
  }

  const format = detectAudioFormat(buf);
  let metrics;
  if (format === 'wav') {
    metrics = inspectWav(buf, warnings);
  } else if (format === 'mp3') {
    metrics = inspectMp3(buf, warnings);
  } else if (format === 'ogg') {
    metrics = inspectOggVorbis(buf, warnings);
  } else if (format === 'flac') {
    metrics = inspectFlac(buf, warnings);
  } else {
    warnings.push('Unrecognized audio container format');
    metrics = {
      durationSec: null,
      sampleRate: null,
      channels: null,
      bitsPerSample: null,
      bitrateKbps: null,
      peakDbfs: null,
      rmsDbfs: null,
      clippingSamples: null,
      leadingSilenceSec: null,
      trailingSilenceSec: null,
      energyBuckets5s: [],
    };
  }

  if (metrics.durationSec !== null) {
    if (metrics.durationSec === 0) {
      warnings.push('Audio duration is 0s (empty audio)');
    } else if (metrics.durationSec < minDurationSec) {
      warnings.push(`Duration is under ${minDurationSec}s (${metrics.durationSec.toFixed(2)}s)`);
    }
  }

  if (
    metrics.peakDbfs !== null &&
    metrics.rmsDbfs !== null &&
    (metrics.peakDbfs <= -60 || metrics.rmsDbfs <= -60)
  ) {
    warnings.push(
      `Audio appears silent or near-silent (peak ${metrics.peakDbfs} dBFS, rms ${metrics.rmsDbfs} dBFS)`,
    );
  }

  if (
    (metrics.peakDbfs !== null && metrics.peakDbfs >= -0.1) ||
    (metrics.clippingSamples !== null && metrics.clippingSamples > 0)
  ) {
    warnings.push(
      `Clipping risk detected (peak ${metrics.peakDbfs} dBFS, clippingSamples=${metrics.clippingSamples})`,
    );
  }

  const spokenWpm =
    Number.isFinite(wordCount) &&
    wordCount > 0 &&
    metrics.durationSec !== null &&
    metrics.durationSec > 0
      ? roundTo((wordCount / metrics.durationSec) * 60, 1)
      : null;

  if (mode === 'voice') {
    if (spokenWpm !== null && pacingMode !== 'reflective' && spokenWpm < 155) {
      warnings.push(`Sluggish spoken pacing detected (${spokenWpm} WPM < 155 WPM target)`);
    }
    if (!allowLongPreview && metrics.durationSec !== null && metrics.durationSec > 8.5) {
      warnings.push(
        `Dialogue bubble duration exceeds 8.5s RPG reading target (${metrics.durationSec}s)`,
      );
    }
  }

  return {
    filename,
    bytes: buf.byteLength,
    format,
    ...metrics,
    spokenWpm,
    warnings,
  };
}

/**
 * Reads an audio file from disk and runs inspectAudioBuffer on its contents.
 */
export function inspectAudioFile(filePath, options = {}) {
  const resolved = resolveInspectOptions(options);
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
    throw new Error(`Audio file not found: ${absPath}`);
  }
  const buf = fs.readFileSync(absPath);
  return inspectAudioBuffer(buf, path.basename(absPath), resolved);
}

/**
 * Parses CLI arguments for scripts/inspect-audio.mjs.
 */
export function parseInspectAudioCliArgs(argv) {
  let mode = 'music';
  let filePath;
  let wordCount;
  let pacingMode;
  let allowLongPreview = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--mode') {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) {
        throw new Error('Missing value for CLI flag "--mode"');
      }
      mode = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--mode=')) {
      mode = arg.slice('--mode='.length);
    } else if (arg === '--word-count') {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) {
        throw new Error('Missing value for CLI flag "--word-count"');
      }
      wordCount = parsePositiveWordCount(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--word-count=')) {
      wordCount = parsePositiveWordCount(arg.slice('--word-count='.length));
    } else if (arg === '--pacing') {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) {
        throw new Error('Missing value for CLI flag "--pacing"');
      }
      pacingMode = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--pacing=')) {
      pacingMode = arg.slice('--pacing='.length);
    } else if (arg === '--allow-long-preview') {
      allowLongPreview = true;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown inspect-audio argument "${arg}"`);
    } else if (filePath === undefined) {
      filePath = arg;
    } else {
      throw new Error(`Unexpected extra positional argument "${arg}"`);
    }
  }

  if (!VALID_INSPECT_MODES.includes(mode)) {
    throw new Error(
      `Invalid inspect mode "${String(mode)}": expected one of ${VALID_INSPECT_MODES.join(', ')}`,
    );
  }
  if (pacingMode !== undefined && !VALID_PACING_MODES.includes(pacingMode)) {
    throw new Error(
      `Invalid pacingMode "${String(pacingMode)}": expected one of ${VALID_PACING_MODES.join(', ')}`,
    );
  }

  if (!help && !filePath) {
    throw new Error('Missing required <audio-file> path');
  }

  return {
    mode,
    filePath,
    help,
    ...(wordCount !== undefined ? { wordCount } : {}),
    ...(pacingMode !== undefined ? { pacingMode } : {}),
    ...(allowLongPreview ? { allowLongPreview: true } : {}),
  };
}

function formatSummaryLine(report, mode = 'music') {
  const prefix = mode === 'voice' ? '[voice:inspect]' : '[music:inspect]';
  const parts = [
    `${prefix} ${report.filename}`,
    `format=${report.format}`,
    `duration=${report.durationSec !== null ? `${report.durationSec}s` : 'unknown'}`,
    `sr=${report.sampleRate ?? 'unknown'}Hz`,
    `ch=${report.channels ?? 'unknown'}`,
  ];
  if (report.bitrateKbps !== null) {
    parts.push(`bitrate=${report.bitrateKbps}kbps`);
  }
  if (report.peakDbfs !== null) {
    parts.push(`peak=${report.peakDbfs}dBFS`);
  }
  if (report.rmsDbfs !== null) {
    parts.push(`rms=${report.rmsDbfs}dBFS`);
  }
  if (report.clippingSamples !== null) {
    parts.push(`clip=${report.clippingSamples}`);
  }
  if (report.spokenWpm !== null && report.spokenWpm !== undefined) {
    parts.push(`wpm=${report.spokenWpm}`);
  }
  parts.push(`warnings=${report.warnings.length}`);
  return parts.join(' | ');
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(
      'Usage: npm run music:inspect -- [--mode <music|voice>] [--word-count <n>] [--pacing <mode>] [--allow-long-preview] <audio-file>',
    );
    console.log(
      '       npm run voice:inspect -- [--word-count <n>] [--pacing <high_octane|standard_banter|reflective>] [--allow-long-preview] <audio-file>',
    );
    process.exit(args.length === 0 ? 1 : 0);
  }
  try {
    const parsed = parseInspectAudioCliArgs(args);
    const report = inspectAudioFile(parsed.filePath, {
      mode: parsed.mode,
      ...(parsed.wordCount !== undefined ? { wordCount: parsed.wordCount } : {}),
      ...(parsed.pacingMode !== undefined ? { pacingMode: parsed.pacingMode } : {}),
      ...(parsed.allowLongPreview !== undefined
        ? { allowLongPreview: parsed.allowLongPreview }
        : {}),
    });
    console.log(JSON.stringify(report, null, 2));
    console.log(formatSummaryLine(report, parsed.mode));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[audio:inspect] ERROR: ${message}`);
    process.exit(1);
  }
}
