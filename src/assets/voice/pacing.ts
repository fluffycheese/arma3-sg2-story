/**
 * Voice pacing controls, ElevenLabs v3 audio tag injection, FFmpeg post-processing,
 * and local WAV/MP3 QA inspection helpers.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inspectAudioBuffer } from '../../../scripts/inspect-audio.mjs';
import { VALID_PACING_MODES, type PacingMode } from '../../schema/manifest.ts';
import { discoverFfmpegBinary } from '../render-video.ts';
import { computeSha256 } from '../vault.ts';
import { assertValidOption, checkVoicePromptHygiene } from './shared.ts';
import {
  VALID_ELEVENLABS_V3_STABILITIES,
  type PostProcessVoiceAudioOptions,
  type PostProcessVoiceAudioResult,
  type VoiceAudioQaSummary,
} from './types.ts';

export const DEFAULT_ELEVENLABS_TTS_MODEL = 'eleven_v3';
export const MIN_ELEVENLABS_SPEED = 0.7;
export const MAX_ELEVENLABS_SPEED = 1.2;
export const MIN_VOICE_TEMPO = 0.8;
export const MAX_VOICE_TEMPO = 1.5;
export const MIN_VOICE_MAX_PAUSE_SEC = 0.15;
export const MAX_VOICE_MAX_PAUSE_SEC = 1.5;
export const ELEVENLABS_VOICE_TAG_RE = /^\[[^\[\]\r\n]{2,80}\]$/;

export interface ProfilePacingModePreset {
  voiceTag?: string;
  stability?: number;
  maxPauseSec?: number;
  tempo?: number;
}

export const DEFAULT_PROFILE_PACING_OVERRIDES: Record<
  string,
  Partial<Record<PacingMode, ProfilePacingModePreset>>
> = {
  vp_hammond: {
    standard_banter: {
      voiceTag: '[brisk, matter-of-fact]',
      maxPauseSec: 0.22,
      tempo: 1.22,
    },
    reflective: {
      maxPauseSec: 0.3,
      tempo: 1.12,
    },
  },
};

export interface VoiceQaInspectOptions {
  wordCount?: number;
  pacingMode?: PacingMode;
  allowLongPreview?: boolean;
}

export function validateElevenLabsVoiceTag(rawTag: string): string {
  if (typeof rawTag !== 'string') {
    throw new Error('ElevenLabs voiceTag must be a non-empty string matching [tag]');
  }
  const trimmed = rawTag.trim();
  if (!ELEVENLABS_VOICE_TAG_RE.test(trimmed)) {
    throw new Error(
      `Invalid ElevenLabs voiceTag "${rawTag}": expected bracketed tag matching ${ELEVENLABS_VOICE_TAG_RE.source}`,
    );
  }
  const violation = checkVoicePromptHygiene(trimmed);
  if (violation) {
    throw new Error(`${violation} (in voiceTag)`);
  }
  return trimmed;
}

export function validateElevenLabsVoiceSpeedRange(rawSpeed: number): number {
  if (
    typeof rawSpeed !== 'number' ||
    !Number.isFinite(rawSpeed) ||
    rawSpeed < MIN_ELEVENLABS_SPEED ||
    rawSpeed > MAX_ELEVENLABS_SPEED
  ) {
    throw new Error(
      `Invalid ElevenLabs speed "${String(rawSpeed)}": expected a finite number between ${MIN_ELEVENLABS_SPEED} and ${MAX_ELEVENLABS_SPEED}`,
    );
  }
  return rawSpeed;
}

export function validateElevenLabsVoiceSpeed(rawSpeed: number, model: string): number {
  const validated = validateElevenLabsVoiceSpeedRange(rawSpeed);
  if (model === DEFAULT_ELEVENLABS_TTS_MODEL) {
    throw new Error(
      `--speed is not supported for model ${DEFAULT_ELEVENLABS_TTS_MODEL} (use --tempo / --max-pause-sec or a non-v3 model such as eleven_multilingual_v2)`,
    );
  }
  return validated;
}

export function validateElevenLabsVoiceStability(rawStability: number, model: string): number {
  if (
    typeof rawStability !== 'number' ||
    !Number.isFinite(rawStability) ||
    rawStability < 0 ||
    rawStability > 1
  ) {
    throw new Error(
      `Invalid ElevenLabs stability "${String(rawStability)}": expected a finite number between 0 and 1`,
    );
  }
  if (
    model === DEFAULT_ELEVENLABS_TTS_MODEL &&
    !(VALID_ELEVENLABS_V3_STABILITIES as readonly number[]).includes(rawStability)
  ) {
    throw new Error(
      `Invalid ElevenLabs ${DEFAULT_ELEVENLABS_TTS_MODEL} stability "${String(rawStability)}": expected one of ${VALID_ELEVENLABS_V3_STABILITIES.join(', ')}`,
    );
  }
  return rawStability;
}

export function validateVoiceTempo(rawTempo: number): number {
  if (
    typeof rawTempo !== 'number' ||
    !Number.isFinite(rawTempo) ||
    rawTempo < MIN_VOICE_TEMPO ||
    rawTempo > MAX_VOICE_TEMPO
  ) {
    throw new Error(
      `Invalid voice tempo "${String(rawTempo)}": expected a finite number between ${MIN_VOICE_TEMPO} and ${MAX_VOICE_TEMPO}`,
    );
  }
  return rawTempo;
}

export function validateVoiceMaxPauseSec(rawMaxPauseSec: number): number {
  if (
    typeof rawMaxPauseSec !== 'number' ||
    !Number.isFinite(rawMaxPauseSec) ||
    rawMaxPauseSec < MIN_VOICE_MAX_PAUSE_SEC ||
    rawMaxPauseSec > MAX_VOICE_MAX_PAUSE_SEC
  ) {
    throw new Error(
      `Invalid maxPauseSec "${String(rawMaxPauseSec)}": expected a finite number between ${MIN_VOICE_MAX_PAUSE_SEC} and ${MAX_VOICE_MAX_PAUSE_SEC}`,
    );
  }
  return rawMaxPauseSec;
}

export function buildVoiceAudioPostProcessFilters(options: {
  tempo?: number;
  maxPauseSec?: number;
}): { tempo?: number; maxPauseSec?: number; filtersApplied: string[] } {
  const tempo = options.tempo !== undefined ? validateVoiceTempo(options.tempo) : undefined;
  const maxPauseSec =
    options.maxPauseSec !== undefined ? validateVoiceMaxPauseSec(options.maxPauseSec) : undefined;
  const filtersApplied: string[] = [];
  if (maxPauseSec !== undefined) {
    filtersApplied.push(
      `silenceremove=stop_periods=-1:stop_duration=${maxPauseSec}:stop_threshold=-42dB:window=0.02`,
    );
  }
  if (tempo !== undefined && Math.abs(tempo - 1) > 1e-6) {
    filtersApplied.push(`atempo=${tempo}`);
  }
  return { tempo, maxPauseSec, filtersApplied };
}

export function resolveEffectiveVoicePacing(options: {
  profilePacing?: boolean;
  voiceProfileId?: string;
  pacingMode?: PacingMode;
  voiceTag?: string;
  stability?: number;
  maxPauseSec?: number;
  tempo?: number;
}): ProfilePacingModePreset {
  if (options.profilePacing !== true || !options.voiceProfileId) {
    return {
      voiceTag: options.voiceTag,
      stability: options.stability,
      maxPauseSec: options.maxPauseSec,
      tempo: options.tempo,
    };
  }
  const trimmedProfileId = options.voiceProfileId.trim();
  const profilePresets = Object.prototype.hasOwnProperty.call(
    DEFAULT_PROFILE_PACING_OVERRIDES,
    trimmedProfileId,
  )
    ? DEFAULT_PROFILE_PACING_OVERRIDES[trimmedProfileId]
    : undefined;
  const mode: PacingMode = options.pacingMode ?? 'standard_banter';
  const modePreset =
    profilePresets && Object.prototype.hasOwnProperty.call(profilePresets, mode)
      ? profilePresets[mode]
      : undefined;
  if (!modePreset) {
    return {
      voiceTag: options.voiceTag,
      stability: options.stability,
      maxPauseSec: options.maxPauseSec,
      tempo: options.tempo,
    };
  }
  return {
    voiceTag: options.voiceTag !== undefined ? options.voiceTag : modePreset.voiceTag,
    stability: options.stability !== undefined ? options.stability : modePreset.stability,
    maxPauseSec:
      options.maxPauseSec !== undefined ? options.maxPauseSec : modePreset.maxPauseSec,
    tempo: options.tempo !== undefined ? options.tempo : modePreset.tempo,
  };
}

/**
 * Injects spoken-only eleven_v3 pacing tag (or optional standard_banter voiceTag) into already
 * phoneticized spokenText without mutating source subtitle text or doubling bracketed tags.
 * Non-eleven_v3 models (e.g. eleven_multilingual_v2) never receive square-bracket audio tags.
 */
export function applyElevenLabsPacingTag(
  spokenText: string,
  pacingMode: PacingMode = 'standard_banter',
  model: string = DEFAULT_ELEVENLABS_TTS_MODEL,
  voiceTag?: string,
): string {
  const validatedMode = assertValidOption(pacingMode, VALID_PACING_MODES, 'pacingMode');
  const validatedTag = voiceTag !== undefined ? validateElevenLabsVoiceTag(voiceTag) : undefined;
  if (model !== DEFAULT_ELEVENLABS_TTS_MODEL) {
    return spokenText;
  }
  if (spokenText.trimStart().startsWith('[')) {
    return spokenText;
  }
  if (validatedMode === 'high_octane') {
    return `[tense] [rushed] ${spokenText}`;
  }
  if (validatedMode === 'reflective') {
    return `[quietly] ${spokenText}`;
  }
  if (validatedTag !== undefined) {
    return `${validatedTag} ${spokenText}`;
  }
  return spokenText;
}

export function countSpokenWords(text: string): number {
  const withoutTags = text.replace(/\[[^\]]+\]/g, ' ').trim();
  if (!withoutTags) return 0;
  return withoutTags.split(/\s+/).length;
}

export function normalizeOutputPathExtension(
  targetPath: string,
  detectedFormat: 'wav' | 'mp3' | 'ogg' | 'flac' | 'unknown',
): string {
  if (detectedFormat === 'unknown') {
    return targetPath;
  }
  const expectedExt = `.${detectedFormat}`;
  const currentExt = path.extname(targetPath);
  if (currentExt.toLowerCase() === expectedExt) {
    return targetPath;
  }
  const stem = currentExt ? targetPath.slice(0, -currentExt.length) : targetPath;
  return `${stem}${expectedExt}`;
}

export function formatPostProcessMetaFields(
  tempo: number | undefined,
  maxPauseSec: number | undefined,
  filtersApplied: string[],
): {
  tempo?: number;
  maxPauseSec?: number;
  filtersApplied?: string[];
} {
  const hasPostProcessOpt = tempo !== undefined || maxPauseSec !== undefined;
  return {
    ...(tempo !== undefined ? { tempo } : {}),
    ...(maxPauseSec !== undefined ? { maxPauseSec } : {}),
    ...(hasPostProcessOpt ? { filtersApplied } : {}),
  };
}

export function summarizeVoiceQa(
  audioBuffer: Buffer,
  filename: string,
  inspectOptions?: VoiceQaInspectOptions,
): VoiceAudioQaSummary {
  const report = inspectAudioBuffer(audioBuffer, filename, {
    mode: 'voice',
    ...(inspectOptions?.wordCount !== undefined ? { wordCount: inspectOptions.wordCount } : {}),
    ...(inspectOptions?.pacingMode !== undefined ? { pacingMode: inspectOptions.pacingMode } : {}),
    ...(inspectOptions?.allowLongPreview !== undefined
      ? { allowLongPreview: inspectOptions.allowLongPreview }
      : {}),
  });
  return {
    durationSec: report.durationSec,
    sampleRate: report.sampleRate,
    peakDbfs: report.peakDbfs,
    rmsDbfs: report.rmsDbfs,
    clippingSamples: report.clippingSamples,
    spokenWpm: report.spokenWpm,
    warnings: [...report.warnings],
  };
}

export function writeDraftAudioAndQa(
  outputPath: string,
  audioBuffer: Buffer,
  inspectOptions?: VoiceQaInspectOptions,
): { sha256: string; bytes: number; qa: VoiceAudioQaSummary } {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, audioBuffer);
  return {
    sha256: computeSha256(audioBuffer),
    bytes: audioBuffer.byteLength,
    qa: summarizeVoiceQa(audioBuffer, path.basename(outputPath), inspectOptions),
  };
}

/**
 * Optionally tightens pauses (silenceremove) and/or speeds up voice delivery (atempo) via FFmpeg,
 * outputting 24kHz mono PCM16 WAV when any filter is active. Returns input untouched when inactive.
 */
export function postProcessVoiceAudioBuffer(
  options: PostProcessVoiceAudioOptions,
): PostProcessVoiceAudioResult {
  if (!Buffer.isBuffer(options.audioBuffer) || options.audioBuffer.byteLength === 0) {
    throw new Error('postProcessVoiceAudioBuffer requires a non-empty audioBuffer');
  }

  const { filtersApplied } = buildVoiceAudioPostProcessFilters({
    tempo: options.tempo,
    maxPauseSec: options.maxPauseSec,
  });

  if (filtersApplied.length === 0) {
    return {
      buffer: options.audioBuffer,
      detectedFormat: options.detectedFormat,
      filtersApplied: [],
    };
  }

  const ffmpegBin = discoverFfmpegBinary({ env: options.env });
  if (!ffmpegBin) {
    throw new Error(
      'Unable to locate ffmpeg binary for voice post-processing (checked FFMPEG_BIN, PATH, and /nix/store/*-ffmpeg-*-bin)',
    );
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-voice-pp-'));
  try {
    const inExt = options.detectedFormat === 'unknown' ? 'bin' : options.detectedFormat;
    const inPath = path.join(tmpDir, `input.${inExt}`);
    const outPath = path.join(tmpDir, 'output.wav');
    fs.writeFileSync(inPath, options.audioBuffer);

    const args = [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      inPath,
      '-af',
      filtersApplied.join(','),
      '-c:a',
      'pcm_s16le',
      '-ar',
      '24000',
      '-ac',
      '1',
      outPath,
    ];

    const proc = options.execFfmpegImpl
      ? options.execFfmpegImpl(ffmpegBin, args)
      : (() => {
          const res = spawnSync(ffmpegBin, args, { encoding: 'utf8' });
          if (res.error) {
            throw new Error(`ffmpeg voice post-processing failed: ${res.error.message}`);
          }
          return { status: res.status, stderr: res.stderr };
        })();

    if (proc.status !== 0) {
      throw new Error(
        `ffmpeg voice post-processing exited with code ${proc.status}: ${(proc.stderr ?? '').trim()}`,
      );
    }
    if (!fs.existsSync(outPath)) {
      throw new Error('ffmpeg voice post-processing did not produce output.wav');
    }
    const outBuffer = fs.readFileSync(outPath);
    if (outBuffer.byteLength === 0) {
      throw new Error('ffmpeg voice post-processing produced empty output (0 bytes)');
    }

    return {
      buffer: outBuffer,
      detectedFormat: 'wav',
      filtersApplied,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
