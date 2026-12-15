import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  inspectAudioBuffer,
  inspectAudioFile,
  parseInspectAudioCliArgs,
} from '../scripts/inspect-audio.mjs';

function buildPcm16WavBuffer(sampleRate: number, channels: number, frameAmplitudes: number[]): Buffer {
  const bytesPerSample = 2;
  const dataBytes = frameAmplitudes.length * channels * bytesPerSample;
  const buf = Buffer.alloc(44 + dataBytes);

  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(channels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * channels * bytesPerSample, 28);
  buf.writeUInt16LE(channels * bytesPerSample, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(dataBytes, 40);

  let offset = 44;
  for (let f = 0; f < frameAmplitudes.length; f += 1) {
    const sampleVal = frameAmplitudes[f];
    for (let ch = 0; ch < channels; ch += 1) {
      buf.writeInt16LE(sampleVal, offset);
      offset += 2;
    }
  }
  return buf;
}

function buildFloat32WavBuffer(sampleRate: number, channels: number, samples: number[]): Buffer {
  const bytesPerSample = 4;
  const dataBytes = samples.length * channels * bytesPerSample;
  const buf = Buffer.alloc(44 + dataBytes);

  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(3, 20); // IEEE float
  buf.writeUInt16LE(channels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * channels * bytesPerSample, 28);
  buf.writeUInt16LE(channels * bytesPerSample, 32);
  buf.writeUInt16LE(32, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(dataBytes, 40);

  let offset = 44;
  for (const val of samples) {
    for (let ch = 0; ch < channels; ch += 1) {
      buf.writeFloatLE(val, offset);
      offset += 4;
    }
  }
  return buf;
}

function buildOggVorbisBuffer(
  sampleRate: number,
  channels: number,
  nominalBitrateBps: number,
  finalGranule: bigint,
): Buffer {
  // Page 0: Vorbis identification packet (30 bytes)
  const vorbisId = Buffer.alloc(30);
  vorbisId.write('\x01vorbis', 0, 'latin1');
  vorbisId.writeUInt32LE(0, 7);
  vorbisId[11] = channels;
  vorbisId.writeUInt32LE(sampleRate, 12);
  vorbisId.writeInt32LE(0, 16);
  vorbisId.writeInt32LE(nominalBitrateBps, 20);
  vorbisId.writeInt32LE(0, 24);
  vorbisId[28] = 0xb8;
  vorbisId[29] = 1;

  const page0 = Buffer.alloc(27 + 1 + vorbisId.length);
  page0.write('OggS', 0, 'ascii');
  page0[4] = 0; // stream version
  page0[5] = 0x02; // BOS
  page0.writeBigInt64LE(0n, 6);
  page0.writeUInt32LE(0x11223344, 14);
  page0.writeUInt32LE(0, 18);
  page0.writeUInt32LE(0, 22);
  page0[26] = 1; // 1 segment
  page0[27] = vorbisId.length;
  vorbisId.copy(page0, 28);

  // Page 1: Final page with EOS flag and final granule position
  const payload1 = Buffer.from([0xaa, 0xbb, 0xcc, 0xdd]);
  const page1 = Buffer.alloc(27 + 1 + payload1.length);
  page1.write('OggS', 0, 'ascii');
  page1[4] = 0;
  page1[5] = 0x04; // EOS
  page1.writeBigInt64LE(finalGranule, 6);
  page1.writeUInt32LE(0x11223344, 14);
  page1.writeUInt32LE(1, 18);
  page1.writeUInt32LE(0, 22);
  page1[26] = 1;
  page1[27] = payload1.length;
  payload1.copy(page1, 28);

  return Buffer.concat([page0, page1]);
}

describe('inspectAudioBuffer WAV 16-bit stereo PCM ramp & QA checks', () => {
  it('computes exact duration, sampleRate, channels, peak/RMS dBFS, silence bounds, and crescendo energy buckets', () => {
    const sampleRate = 8000;
    const channels = 2;
    const durationSec = 12;
    const totalFrames = sampleRate * durationSec;
    const frames = new Array<number>(totalFrames);

    // 0.0s .. 0.5s leading silence
    // 0.5s .. 5.0s quiet intro (amplitude +-1024 -> 1/32 full scale -> ~ -30.103 dBFS)
    // 5.0s .. 10.0s mid build (amplitude +-4096 -> 1/8 full scale -> ~ -18.062 dBFS)
    // 10.0s .. 11.75s loud climax (amplitude +-16384 -> 1/2 full scale -> ~ -6.021 dBFS)
    // 11.75s .. 12.0s trailing silence
    const leadFrames = Math.round(0.5 * sampleRate);
    const bucket1End = 5 * sampleRate;
    const bucket2End = 10 * sampleRate;
    const trailStart = Math.round(11.75 * sampleRate);

    for (let f = 0; f < totalFrames; f += 1) {
      const sign = f % 2 === 0 ? 1 : -1;
      if (f < leadFrames || f >= trailStart) {
        frames[f] = 0;
      } else if (f < bucket1End) {
        frames[f] = sign * 1024;
      } else if (f < bucket2End) {
        frames[f] = sign * 4096;
      } else {
        frames[f] = sign * 16384;
      }
    }

    const wavBuffer = buildPcm16WavBuffer(sampleRate, channels, frames);
    const report = inspectAudioBuffer(wavBuffer, 'crescendo.wav');

    assert.equal(report.filename, 'crescendo.wav');
    assert.equal(report.format, 'wav');
    assert.equal(report.durationSec, 12);
    assert.equal(report.sampleRate, 8000);
    assert.equal(report.channels, 2);
    assert.equal(report.bitsPerSample, 16);
    assert.equal(report.clippingSamples, 0);
    assert.equal(report.leadingSilenceSec, 0.5);
    assert.equal(report.trailingSilenceSec, 0.25);

    // Peak = 16384 / 32768 = 0.5 -> -6.021 dBFS
    assert.ok(report.peakDbfs !== null);
    assert.ok(Math.abs(report.peakDbfs - -6.021) < 0.01);
    assert.ok(report.rmsDbfs !== null && report.rmsDbfs < report.peakDbfs);

    assert.equal(report.energyBuckets5s.length, 3);
    assert.equal(report.energyBuckets5s[0].startSec, 0);
    assert.equal(report.energyBuckets5s[0].endSec, 5);
    assert.equal(report.energyBuckets5s[1].startSec, 5);
    assert.equal(report.energyBuckets5s[1].endSec, 10);
    assert.equal(report.energyBuckets5s[2].startSec, 10);
    assert.equal(report.energyBuckets5s[2].endSec, 12);
    assert.ok(
      report.energyBuckets5s[0].rmsDbfs < report.energyBuckets5s[1].rmsDbfs &&
        report.energyBuckets5s[1].rmsDbfs < report.energyBuckets5s[2].rmsDbfs,
      `Expected crescendo buckets, got ${JSON.stringify(report.energyBuckets5s)}`,
    );
    assert.deepEqual(report.warnings, []);
  });

  it('flags clipping, short duration (< 5s), silent audio, and IEEE float32 WAV cleanly', () => {
    const clippedWav = buildPcm16WavBuffer(8000, 1, [32767, -32768, 16000, -16000]);
    const clippedReport = inspectAudioBuffer(clippedWav, 'clipped.wav');
    assert.equal(clippedReport.format, 'wav');
    assert.equal(clippedReport.clippingSamples, 2);
    assert.ok(clippedReport.peakDbfs !== null && clippedReport.peakDbfs >= -0.1);
    assert.ok(clippedReport.warnings.some((w) => w.includes('under 5s')));
    assert.ok(clippedReport.warnings.some((w) => w.includes('Clipping')));

    const silentFrames = new Array<number>(8000 * 6).fill(0);
    const silentWav = buildPcm16WavBuffer(8000, 1, silentFrames);
    const silentReport = inspectAudioBuffer(silentWav, 'silent.wav');
    assert.equal(silentReport.durationSec, 6);
    assert.ok(silentReport.warnings.some((w) => w.includes('silent')));

    const floatSamples = new Array<number>(8000 * 5).fill(0).map((_, i) => (i % 2 === 0 ? 0.25 : -0.25));
    const floatWav = buildFloat32WavBuffer(8000, 2, floatSamples);
    const floatReport = inspectAudioBuffer(floatWav, 'float32.wav');
    assert.equal(floatReport.format, 'wav');
    assert.equal(floatReport.bitsPerSample, 32);
    assert.equal(floatReport.durationSec, 5);
    assert.equal(floatReport.clippingSamples, 0);
    assert.deepEqual(floatReport.warnings, []);
  });
});

describe('inspectAudioBuffer MP3 & OGG Vorbis & inspectAudioFile', () => {
  it('parses ID3v2 + MPEG1 Layer III frames for MP3 sampleRate, channels, bitrateKbps, and durationSec', () => {
    // 10-byte ID3v2.3 header announcing 6-byte tag body (syncsafe = 6)
    const id3 = Buffer.alloc(16);
    id3.write('ID3', 0, 'ascii');
    id3[3] = 3;
    id3[4] = 0;
    id3[5] = 0;
    id3[9] = 6; // 6-byte tag payload

    // MPEG 1 Layer III, 128 kbps (idx 9), 44100 Hz (idx 0), padding=0, stereo (mode 0)
    // Header bytes: 0xff, 0xfb, 0x90, 0x00 -> frameBytes = floor(144 * 128000 / 44100) = 417 bytes
    const singleFrame = Buffer.alloc(417);
    singleFrame[0] = 0xff;
    singleFrame[1] = 0xfb;
    singleFrame[2] = 0x90;
    singleFrame[3] = 0x00;

    // 10 frames -> 10 * 1152 / 44100 = 0.2612s
    const frames = Buffer.concat(Array.from({ length: 10 }, () => singleFrame));
    const mp3Buf = Buffer.concat([id3, frames]);
    const report = inspectAudioBuffer(mp3Buf, 'pilot.mp3');

    assert.equal(report.format, 'mp3');
    assert.equal(report.sampleRate, 44100);
    assert.equal(report.channels, 2);
    assert.equal(report.bitrateKbps, 128);
    assert.ok(report.durationSec !== null && Math.abs(report.durationSec - 0.2612) < 0.001);
    assert.ok(report.warnings.some((w) => w.includes('under 5s')));
  });

  it('parses OGG Vorbis identification header and final page granule position', () => {
    const oggBuf = buildOggVorbisBuffer(48000, 2, 192000, 480000n);
    const report = inspectAudioBuffer(oggBuf, 'theme.ogg');

    assert.equal(report.format, 'ogg');
    assert.equal(report.channels, 2);
    assert.equal(report.sampleRate, 48000);
    assert.equal(report.bitrateKbps, 192);
    assert.equal(report.durationSec, 10);
    assert.deepEqual(report.warnings, []);
  });

  it('inspects files from disk via inspectAudioFile and flags empty or unknown buffers', () => {
    const emptyReport = inspectAudioBuffer(Buffer.alloc(0), 'empty.wav');
    assert.equal(emptyReport.format, 'unknown');
    assert.ok(emptyReport.warnings.some((w) => w.includes('empty')));

    const unknownReport = inspectAudioBuffer(Buffer.from('not-audio-at-all', 'utf8'), 'blob.bin');
    assert.equal(unknownReport.format, 'unknown');
    assert.ok(unknownReport.warnings.some((w) => w.includes('Unrecognized')));

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-inspect-file-'));
    try {
      const oggPath = path.join(tmpDir, 'master.ogg');
      fs.writeFileSync(oggPath, buildOggVorbisBuffer(44100, 2, 160000, 264600n));
      const fileReport = inspectAudioFile(oggPath);
      assert.equal(fileReport.filename, 'master.ogg');
      assert.equal(fileReport.format, 'ogg');
      assert.equal(fileReport.durationSec, 6);
      assert.deepEqual(fileReport.warnings, []);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('inspectAudioBuffer voice mode (--mode voice) and CLI arg parsing', () => {
  it('accepts spoken lines >= 0.4s without false < 5s warnings while rejecting < 0.4s and invalid modes', () => {
    const sampleRate = 24000;
    const halfSecFrames = Array.from({ length: Math.round(sampleRate * 0.5) }, (_, i) =>
      i % 2 === 0 ? 4096 : -4096,
    );
    const halfSecWav = buildPcm16WavBuffer(sampleRate, 1, halfSecFrames);

    // Default music mode still warns (< 5s)
    const musicReport = inspectAudioBuffer(halfSecWav, 'spoken.wav');
    assert.ok(musicReport.warnings.some((w) => w.includes('under 5s')));

    // Voice mode (default minDurationSec = 0.4) passes cleanly
    const voiceReport = inspectAudioBuffer(halfSecWav, 'spoken.wav', { mode: 'voice' });
    assert.equal(voiceReport.durationSec, 0.5);
    assert.deepEqual(voiceReport.warnings, []);

    // Under 0.4s triggers voice duration warning
    const shortFrames = Array.from({ length: Math.round(sampleRate * 0.2) }, (_, i) =>
      i % 2 === 0 ? 4096 : -4096,
    );
    const shortWav = buildPcm16WavBuffer(sampleRate, 1, shortFrames);
    const shortVoiceReport = inspectAudioBuffer(shortWav, 'clip.wav', { mode: 'voice' });
    assert.ok(shortVoiceReport.warnings.some((w) => w.includes('under 0.4s')));

    // Custom minDurationSec override works
    const customReport = inspectAudioBuffer(halfSecWav, 'spoken.wav', {
      mode: 'voice',
      minDurationSec: 1.0,
    });
    assert.ok(customReport.warnings.some((w) => w.includes('under 1s')));

    // Disk file inspection with { mode: 'voice' }
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-inspect-voice-'));
    try {
      const wavPath = path.join(tmpDir, 'line_mercer.wav');
      fs.writeFileSync(wavPath, halfSecWav);
      const diskVoiceReport = inspectAudioFile(wavPath, { mode: 'voice' });
      assert.equal(diskVoiceReport.filename, 'line_mercer.wav');
      assert.equal(diskVoiceReport.durationSec, 0.5);
      assert.deepEqual(diskVoiceReport.warnings, []);

      assert.throws(
        () => inspectAudioFile(wavPath, { mode: 'podcast' }),
        /Invalid inspect mode/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    assert.throws(
      () => inspectAudioBuffer(halfSecWav, 'spoken.wav', { mode: 'bogus' }),
      /Invalid inspect mode/,
    );
  });

  it('parses --mode <music|voice> CLI arguments cleanly and rejects invalid flags or modes', () => {
    assert.deepEqual(parseInspectAudioCliArgs(['track.mp3']), {
      mode: 'music',
      filePath: 'track.mp3',
      help: false,
    });

    assert.deepEqual(parseInspectAudioCliArgs(['--mode', 'voice', 'take.wav']), {
      mode: 'voice',
      filePath: 'take.wav',
      help: false,
    });

    assert.deepEqual(parseInspectAudioCliArgs(['take.wav', '--mode', 'voice']), {
      mode: 'voice',
      filePath: 'take.wav',
      help: false,
    });

    assert.deepEqual(parseInspectAudioCliArgs(['--mode=voice', 'take.wav']), {
      mode: 'voice',
      filePath: 'take.wav',
      help: false,
    });

    assert.throws(
      () => parseInspectAudioCliArgs(['--mode', 'invalid', 'take.wav']),
      /Invalid inspect mode/,
    );
    assert.throws(() => parseInspectAudioCliArgs(['--mode']), /Missing value/);
    assert.throws(() => parseInspectAudioCliArgs(['--mode', 'voice']), /Missing required/);
    assert.throws(
      () => parseInspectAudioCliArgs(['--unknown', 'take.wav']),
      /Unknown inspect-audio argument/,
    );
  });

  it('computes spokenWpm, enforces 155 WPM & 8.5s voice QA targets, and supports --word-count/--pacing/--allow-long-preview', () => {
    const sampleRate = 8000;
    const threeSecFrames = Array.from({ length: sampleRate * 3 }, (_, i) =>
      i % 2 === 0 ? 4096 : -4096,
    );
    const threeSecWav = buildPcm16WavBuffer(sampleRate, 1, threeSecFrames);

    // Omitted wordCount leaves spokenWpm null
    const noWordsReport = inspectAudioBuffer(threeSecWav, 'no_words.wav', { mode: 'voice' });
    assert.equal(noWordsReport.spokenWpm, null);
    assert.deepEqual(noWordsReport.warnings, []);

    // 10 words in 3.0s = 200 WPM (passes >= 155 target)
    const crispReport = inspectAudioBuffer(threeSecWav, 'crisp.wav', {
      mode: 'voice',
      wordCount: 10,
      pacingMode: 'standard_banter',
    });
    assert.equal(crispReport.spokenWpm, 200);
    assert.deepEqual(crispReport.warnings, []);

    // 6 words in 3.0s = 120 WPM (< 155 target -> warns on standard_banter / high_octane, suppressed on reflective)
    const sluggishBanter = inspectAudioBuffer(threeSecWav, 'sluggish.wav', {
      mode: 'voice',
      wordCount: 6,
      pacingMode: 'standard_banter',
    });
    assert.equal(sluggishBanter.spokenWpm, 120);
    assert.ok(
      sluggishBanter.warnings.includes('Sluggish spoken pacing detected (120 WPM < 155 WPM target)'),
    );

    const sluggishHighOctane = inspectAudioBuffer(threeSecWav, 'sluggish_fast.wav', {
      mode: 'voice',
      wordCount: 6,
      pacingMode: 'high_octane',
    });
    assert.ok(
      sluggishHighOctane.warnings.includes(
        'Sluggish spoken pacing detected (120 WPM < 155 WPM target)',
      ),
    );

    const reflectiveReport = inspectAudioBuffer(threeSecWav, 'reflective.wav', {
      mode: 'voice',
      wordCount: 6,
      pacingMode: 'reflective',
    });
    assert.equal(reflectiveReport.spokenWpm, 120);
    assert.deepEqual(reflectiveReport.warnings, []);

    // 9.0s voice line triggers > 8.5s warning unless allowLongPreview: true
    const nineSecFrames = Array.from({ length: sampleRate * 9 }, (_, i) =>
      i % 2 === 0 ? 4096 : -4096,
    );
    const nineSecWav = buildPcm16WavBuffer(sampleRate, 1, nineSecFrames);

    const longBubbleReport = inspectAudioBuffer(nineSecWav, 'long_bubble.wav', {
      mode: 'voice',
      wordCount: 27,
      pacingMode: 'standard_banter',
    });
    assert.equal(longBubbleReport.spokenWpm, 180);
    assert.ok(
      longBubbleReport.warnings.includes(
        'Dialogue bubble duration exceeds 8.5s RPG reading target (9s)',
      ),
    );

    const allowedLongPreviewReport = inspectAudioBuffer(nineSecWav, 'long_preview.wav', {
      mode: 'voice',
      wordCount: 27,
      pacingMode: 'standard_banter',
      allowLongPreview: true,
    });
    assert.equal(allowedLongPreviewReport.spokenWpm, 180);
    assert.deepEqual(allowedLongPreviewReport.warnings, []);

    // Invalid option checks
    assert.throws(
      () => inspectAudioBuffer(threeSecWav, 'bad.wav', { mode: 'voice', wordCount: 0 }),
      /Invalid wordCount/,
    );
    assert.throws(
      () =>
        inspectAudioBuffer(threeSecWav, 'bad.wav', {
          mode: 'voice',
          pacingMode: 'frantic',
        }),
      /Invalid pacingMode/,
    );

    // CLI args parsing & inspectAudioFile forwarding
    assert.deepEqual(
      parseInspectAudioCliArgs([
        '--mode',
        'voice',
        '--word-count',
        '18',
        '--pacing',
        'reflective',
        '--allow-long-preview',
        'take.wav',
      ]),
      {
        mode: 'voice',
        filePath: 'take.wav',
        help: false,
        wordCount: 18,
        pacingMode: 'reflective',
        allowLongPreview: true,
      },
    );
    assert.deepEqual(
      parseInspectAudioCliArgs([
        '--mode=voice',
        '--word-count=12',
        '--pacing=high_octane',
        'take.wav',
      ]),
      {
        mode: 'voice',
        filePath: 'take.wav',
        help: false,
        wordCount: 12,
        pacingMode: 'high_octane',
      },
    );

    assert.throws(
      () => parseInspectAudioCliArgs(['--word-count', '0', 'take.wav']),
      /Invalid wordCount/,
    );
    assert.throws(
      () => parseInspectAudioCliArgs(['--word-count', '-4', 'take.wav']),
      /Invalid wordCount/,
    );
    assert.throws(
      () => parseInspectAudioCliArgs(['--word-count']),
      /Missing value/,
    );
    assert.throws(
      () => parseInspectAudioCliArgs(['--pacing', 'bogus', 'take.wav']),
      /Invalid pacingMode/,
    );
    assert.throws(
      () => parseInspectAudioCliArgs(['--pacing']),
      /Missing value/,
    );

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-inspect-wpm-file-'));
    try {
      const wavPath = path.join(tmpDir, 'long_take.wav');
      fs.writeFileSync(wavPath, nineSecWav);
      const diskWarnReport = inspectAudioFile(wavPath, {
        mode: 'voice',
        wordCount: 18,
        pacingMode: 'standard_banter',
      });
      assert.equal(diskWarnReport.spokenWpm, 120);
      assert.ok(diskWarnReport.warnings.some((w) => w.includes('Sluggish spoken pacing')));
      assert.ok(diskWarnReport.warnings.some((w) => w.includes('8.5s RPG reading target')));

      const diskSuppressedReport = inspectAudioFile(wavPath, {
        mode: 'voice',
        wordCount: 18,
        pacingMode: 'reflective',
        allowLongPreview: true,
      });
      assert.equal(diskSuppressedReport.spokenWpm, 120);
      assert.deepEqual(diskSuppressedReport.warnings, []);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
