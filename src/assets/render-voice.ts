/**
 * Zero-Dependency Stateless Multi-Provider Voice Audition & Synthesis CLI
 * (OpenAI gpt-4o-mini-tts, OpenRouter openai/gpt-audio, ElevenLabs Voice Design eleven_ttv_v3 & TTS eleven_v3).
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspectAudioBuffer } from '../../scripts/inspect-audio.mjs';
import { VALID_PACING_MODES, type AudioEffect, type PacingMode } from '../schema/manifest.ts';
import { resolveDraftOutputPath } from './render-art.ts';
import {
  detectAudioFormat,
  extractAudioFromOpenRouterResponse,
  extractAudioFromOpenRouterSseStream,
  OPENROUTER_CHAT_COMPLETIONS_URL,
} from './render-music.ts';
import { discoverFfmpegBinary } from './render-video.ts';
import {
  computeSha256,
  DEFAULT_VAULT_DIR,
  loadLocalEpisodeManifest,
  loadRepoEnv,
} from './vault.ts';

export { VALID_PACING_MODES, type PacingMode };

export const VALID_VOICE_PROVIDERS = [
  'openai',
  'openrouter',
  'elevenlabs-design',
  'elevenlabs',
] as const;
export const OPENAI_SPEECH_URL = 'https://api.openai.com/v1/audio/speech';
export const DEFAULT_OPENAI_TTS_MODEL = 'gpt-4o-mini-tts';
export const VALID_OPENAI_VOICES = [
  'alloy',
  'ash',
  'ballad',
  'cedar',
  'coral',
  'echo',
  'fable',
  'marin',
  'nova',
  'onyx',
  'sage',
  'shimmer',
  'verse',
] as const;

export const DEFAULT_OPENROUTER_VOICE_MODEL = 'openai/gpt-audio';
export const VALID_GPT_AUDIO_VOICES = [
  'alloy',
  'ash',
  'ballad',
  'cedar',
  'coral',
  'echo',
  'marin',
  'sage',
  'shimmer',
  'verse',
] as const;

export const ELEVENLABS_VOICE_DESIGN_URL = 'https://api.elevenlabs.io/v1/text-to-voice/design';
export const ELEVENLABS_TEXT_TO_SPEECH_BASE_URL = 'https://api.elevenlabs.io/v1/text-to-speech';
export const ELEVENLABS_SAVE_VOICE_URL = 'https://api.elevenlabs.io/v1/text-to-voice';
export const ELEVENLABS_VOICES_BASE_URL = 'https://api.elevenlabs.io/v1/voices';
export const ELEVENLABS_SHARED_VOICES_URL = 'https://api.elevenlabs.io/v1/shared-voices';
export const ELEVENLABS_ADD_SHARED_VOICE_BASE_URL = 'https://api.elevenlabs.io/v1/voices/add';
export const ELEVENLABS_DICTIONARIES_URL =
  'https://api.elevenlabs.io/v1/pronunciation-dictionaries';
export const ELEVENLABS_ADD_DICTIONARY_URL =
  'https://api.elevenlabs.io/v1/pronunciation-dictionaries/add-from-rules';
export const DEFAULT_ELEVENLABS_DICTIONARIES_PATH = 'elevenlabs-dictionaries.json';
export const VALID_ELEVENLABS_V3_STABILITIES = [0, 0.5, 1] as const;
export const MIN_ELEVENLABS_SPEED = 0.7;
export const MAX_ELEVENLABS_SPEED = 1.2;
export const MIN_VOICE_TEMPO = 0.8;
export const MAX_VOICE_TEMPO = 1.5;
export const MIN_VOICE_MAX_PAUSE_SEC = 0.15;
export const MAX_VOICE_MAX_PAUSE_SEC = 1.5;
export const ELEVENLABS_VOICE_TAG_RE = /^\[[^\[\]\r\n]{2,80}\]$/;
export const DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL = 'eleven_ttv_v3';
export const DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY = 1.0;
export const DEFAULT_ELEVENLABS_VOICE_DESIGN_GUIDANCE_SCALE = 4.5;
export const DEFAULT_ELEVENLABS_TTS_MODEL = 'eleven_v3';
export const ELEVENLABS_FORMAT_TIERS = ['pcm_24000', 'mp3_44100_192', 'mp3_44100_128'] as const;
const ELEVENLABS_OUTPUT_FORMAT_RE = /^[a-z0-9_]+$/i;
const ELEVENLABS_FORMAT_FALLBACK_RE = /(?:output_format|tier|plan|subscription|pcm)/i;
export const MIN_ELEVENLABS_VOICE_DESCRIPTION_CHARS = 20;
export const MAX_ELEVENLABS_VOICE_DESCRIPTION_CHARS = 1000;
export const MIN_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS = 100;
export const MAX_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS = 1000;

export const VALID_PHONETIC_REGISTERS = [
  'scholarly_or_native',
  'colloquial_earth_military',
] as const;

export const SHOOTOUT_VOICE_PROFILE_IDS = ['vp_mercer', 'vp_boone', 'vp_talia'] as const;
export const DEFAULT_VOICE_AUDITION_OUT_DIR = 'voice-auditions';
export const DEFAULT_EPISODE_VOICE_REPORT_FILENAME = 'episode-voice-report.json';
export const DRY_CLOSE_MIC_RULE =
  'Dry close-mic recording with no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.';

export type VoiceProvider = (typeof VALID_VOICE_PROVIDERS)[number];
export type OpenAiVoice = (typeof VALID_OPENAI_VOICES)[number];
export type GptAudioVoice = (typeof VALID_GPT_AUDIO_VOICES)[number];
export type PhoneticRegister = (typeof VALID_PHONETIC_REGISTERS)[number];
export type ElevenLabsV3Stability = (typeof VALID_ELEVENLABS_V3_STABILITIES)[number];

export const ELEVENLABS_DICTIONARY_NAMES: Record<PhoneticRegister, string> = {
  colloquial_earth_military: 'sg2_colloquial_military',
  scholarly_or_native: 'sg2_scholarly_native',
};

export const FORBIDDEN_VOICE_HYGIENE_PATTERNS: readonly RegExp[] = [
  /\bdon\s+s\.?\s+davis\b/i,
  /\brichard\s+dean\s+anderson\b/i,
  /\bamanda\s+tapping\b/i,
  /\bmichael\s+shanks\b/i,
  /\bteryl\s+rothery\b/i,
  /\bchristopher\s+judge\b/i,
  /\bsuanne\s+braun\b/i,
  /\bpeter\s+williams\b/i,
  /\btom\s+mcbeath\b/i,
  /\bkurt\s+russell\b/i,
  /\bjames\s+spader\b/i,
  /\bsounds\s+like\b/i,
  /\bimpersonate\b/i,
  /\bin\s+the\s+style\s+of\b/i,
  /\bvoice\s+of\b/i,
  /\u2014/,
  new RegExp('&' + 'mdash;', 'i'),
];

export interface PhoneticGlossaryEntry {
  term: string;
  scholarly_or_native: string;
  colloquial_earth_military: string;
}

export const PHONETIC_GLOSSARY: readonly PhoneticGlossaryEntry[] = [
  {
    term: "Chappa'ai",
    scholarly_or_native: 'chah-pah-EYE',
    colloquial_earth_military: 'chah-pah-EYE (Earth usually says Stargate)',
  },
  {
    term: "Goa'uld",
    scholarly_or_native: 'go-ah-OOLD',
    colloquial_earth_military: 'GOO-ald',
  },
  {
    term: 'Naquadah',
    scholarly_or_native: 'nah-KWAH-dah',
    colloquial_earth_military: 'nuh-KWAH-duh',
  },
  {
    term: 'Jaffa',
    scholarly_or_native: 'JAH-fah',
    colloquial_earth_military: 'JAH-fuh',
  },
  {
    term: 'Kree',
    scholarly_or_native: 'KREE',
    colloquial_earth_military: 'kree',
  },
  {
    term: "Shol'va",
    scholarly_or_native: 'SHOHL-vah',
    colloquial_earth_military: 'SHOHL-vuh',
  },
  {
    term: 'Khnum',
    scholarly_or_native: 'kuh-NOOM',
    colloquial_earth_military: 'NOOM',
  },
  {
    term: "Sha're",
    scholarly_or_native: 'shah-RAY',
    colloquial_earth_military: 'shuh-RAY',
  },
  {
    term: "Bak'en",
    scholarly_or_native: 'bahk-EN',
    colloquial_earth_military: 'BAH-ken',
  },
  {
    term: "Pel'kesh",
    scholarly_or_native: 'pel-KESH',
    colloquial_earth_military: 'PEL-kesh',
  },
  {
    term: "Ha'tak",
    scholarly_or_native: 'hah-TAHK',
    colloquial_earth_military: 'HAH-tak',
  },
  {
    term: 'Abydos',
    scholarly_or_native: 'ah-BYE-dohs',
    colloquial_earth_military: 'uh-BYE-duhs',
  },
  {
    term: 'Nagada',
    scholarly_or_native: 'nah-GAH-dah',
    colloquial_earth_military: 'nuh-GAH-duh',
  },
  {
    term: 'Skaara',
    scholarly_or_native: 'SKAH-rah',
    colloquial_earth_military: 'SKAR-uh',
  },
  {
    term: "Ma'tok",
    scholarly_or_native: 'mah-TOHK',
    colloquial_earth_military: 'MAH-tok',
  },
  {
    term: 'DHD',
    scholarly_or_native: 'D-H-D',
    colloquial_earth_military: 'D-H-D',
  },
  {
    term: 'GDO',
    scholarly_or_native: 'G-D-O',
    colloquial_earth_military: 'G-D-O',
  },
  {
    term: 'MALP',
    scholarly_or_native: 'malp',
    colloquial_earth_military: 'malp',
  },
  {
    term: 'CSAR',
    scholarly_or_native: 'see-sar',
    colloquial_earth_military: 'see-sar',
  },
  {
    term: 'ROE',
    scholarly_or_native: 'R-O-E',
    colloquial_earth_military: 'R-O-E',
  },
] as const;

export const SPOKEN_INPUT_GLOSSARY: readonly PhoneticGlossaryEntry[] = [
  { term: 'MALP', scholarly_or_native: 'malp', colloquial_earth_military: 'malp' },
  { term: 'CSAR', scholarly_or_native: 'see-sar', colloquial_earth_military: 'see-sar' },
  { term: 'DHD', scholarly_or_native: 'D H D', colloquial_earth_military: 'D H D' },
  { term: 'GDO', scholarly_or_native: 'G D O', colloquial_earth_military: 'G D O' },
  { term: 'ROE', scholarly_or_native: 'R O E', colloquial_earth_military: 'R O E' },
  { term: 'SGC', scholarly_or_native: 'S G C', colloquial_earth_military: 'S G C' },
  { term: 'SG-2', scholarly_or_native: 'S G two', colloquial_earth_military: 'S G two' },
  { term: 'SG-1', scholarly_or_native: 'S G one', colloquial_earth_military: 'S G one' },
  {
    term: 'all-SG-leaders',
    scholarly_or_native: 'all S G leaders',
    colloquial_earth_military: 'all S G leaders',
  },
  { term: "Goa'uld", scholarly_or_native: 'go ah oold', colloquial_earth_military: 'Gould' },
  { term: 'Khnum', scholarly_or_native: 'Kuh-noom', colloquial_earth_military: 'Noom' },
  { term: 'Naquadah', scholarly_or_native: 'nah-kwah-duh', colloquial_earth_military: 'nah-kwah-duh' },
  { term: "Bak'en", scholarly_or_native: 'Bahk-en', colloquial_earth_military: 'Bahken' },
  { term: "Pel'kesh", scholarly_or_native: 'Pel-kesh', colloquial_earth_military: 'Pelkesh' },
  { term: "Ha'tak", scholarly_or_native: 'Hah-tahk', colloquial_earth_military: 'Hahtak' },
  { term: 'Abydonian', scholarly_or_native: 'ab-ih-doh-nee-uhn', colloquial_earth_military: 'ab-ih-doh-nee-uhn' },
  { term: 'Abydos', scholarly_or_native: 'ah-buy-doss', colloquial_earth_military: 'ah-buy-doss' },
  { term: "Chappa'ai", scholarly_or_native: 'Chah-pah-eye', colloquial_earth_military: 'Chappa-eye' },
  { term: "Shol'va", scholarly_or_native: 'Shohl-vah', colloquial_earth_military: 'Sholvuh' },
  { term: "Sha're", scholarly_or_native: 'Shah-ray', colloquial_earth_military: 'Shah-ray' },
  { term: 'Nagada', scholarly_or_native: 'Nah-gah-dah', colloquial_earth_military: 'Nagahduh' },
  { term: 'Skaara', scholarly_or_native: 'Skah-rah', colloquial_earth_military: 'Skaruh' },
  { term: 'Jaffa', scholarly_or_native: 'Jah-fah', colloquial_earth_military: 'Jaffa' },
  { term: 'Kree', scholarly_or_native: 'Kree', colloquial_earth_military: 'kree' },
  { term: 'DEVGRU', scholarly_or_native: 'dev-groo', colloquial_earth_military: 'dev-groo' },
  {
    term: '0800 hours',
    scholarly_or_native: 'oh eight hundred hours',
    colloquial_earth_military: 'oh eight hundred hours',
  },
  { term: "Teal'c", scholarly_or_native: 'tee-ulk', colloquial_earth_military: 'tee-ulk' },
  { term: "Ma'tok", scholarly_or_native: 'Mah-tohk', colloquial_earth_military: 'Mahtok' },
  {
    term: "Zat'nik'tel",
    scholarly_or_native: 'zat-nik-tel',
    colloquial_earth_military: 'zat-nik-tel',
  },
  { term: 'Chulak', scholarly_or_native: 'choo-lahk', colloquial_earth_military: 'choo-lahk' },
  { term: "Shak'l", scholarly_or_native: 'shack-ul', colloquial_earth_military: 'shack-ul' },
  { term: 'Kasuf', scholarly_or_native: 'kah-soof', colloquial_earth_military: 'kah-soof' },
  { term: "Tek'ma'te", scholarly_or_native: 'tek-mah-tay', colloquial_earth_military: 'tek-mah-tay' },
  {
    term: 'Naquadria',
    scholarly_or_native: 'nah-kwah-dree-uh',
    colloquial_earth_military: 'nah-kwah-dree-uh',
  },
] as const;

export interface OpenAiVoiceConfig {
  model: string;
  apiKey?: string;
}

export interface OpenRouterVoiceConfig {
  model: string;
  apiKey?: string;
}

export interface ElevenLabsVoiceDesignConfig {
  model: string;
  apiKey?: string;
}

export interface ElevenLabsVoiceConfig {
  model: string;
  apiKey?: string;
}

export interface ComposeDirectorInstructionsOptions {
  actorPrompt?: string;
  toneInstruction?: string;
  text?: string;
  phoneticRegister?: PhoneticRegister;
  includePhoneticHint?: boolean;
}

export interface BuildOpenAiVoiceRequestOptions {
  voice: string;
  text: string;
  model?: string;
  actorPrompt?: string;
  toneInstruction?: string;
  instructions?: string;
  phoneticRegister?: PhoneticRegister;
  voiceProfileId?: string;
  cultureVoiceId?: string;
}

export interface BuiltOpenAiVoiceRequest {
  url: string;
  kind: 'json';
  body: string;
  contentType: 'application/json';
  model: string;
  voice: OpenAiVoice;
  phoneticRegister: PhoneticRegister;
  phoneticHint: string;
  spokenText: string;
  instructions: string;
}

export interface BuildOpenRouterVoiceRequestOptions {
  voice: string;
  text: string;
  model?: string;
  actorPrompt?: string;
  toneInstruction?: string;
  instructions?: string;
  phoneticRegister?: PhoneticRegister;
  voiceProfileId?: string;
  cultureVoiceId?: string;
}

export interface BuiltOpenRouterVoiceRequest {
  url: string;
  kind: 'json';
  body: string;
  contentType: 'application/json';
  model: string;
  voice: GptAudioVoice;
  phoneticRegister: PhoneticRegister;
  phoneticHint: string;
  spokenText: string;
  instructions: string;
  systemPrompt: string;
}

export interface BuildElevenLabsVoiceDesignRequestOptions {
  voiceDescription?: string;
  actorPrompt?: string;
  text: string;
  model?: string;
  quality?: number;
  guidanceScale?: number;
  outputFormat?: string;
  phoneticRegister?: PhoneticRegister;
  voiceProfileId?: string;
  cultureVoiceId?: string;
}

export interface BuiltElevenLabsVoiceDesignRequest {
  baseUrl: string;
  url: string;
  kind: 'json';
  body: string;
  contentType: 'application/json';
  model: string;
  voiceDescription: string;
  quality?: number;
  guidanceScale?: number;
  outputFormat: string;
  explicitOutputFormat: boolean;
  phoneticRegister: PhoneticRegister;
  phoneticHint: string;
  spokenText: string;
}

export interface ElevenLabsDictionaryPhonemeRule {
  string_to_replace: string;
  type: 'phoneme';
  phoneme: string;
  alphabet: 'ipa';
}

export interface ElevenLabsDictionaryAliasRule {
  string_to_replace: string;
  type: 'alias';
  alias: string;
}

export type ElevenLabsDictionaryRule =
  | ElevenLabsDictionaryPhonemeRule
  | ElevenLabsDictionaryAliasRule;

export interface ElevenLabsDictionaryLocator {
  pronunciation_dictionary_id: string;
  version_id: string;
}

export interface ElevenLabsSyncedDictionaryEntry extends ElevenLabsDictionaryLocator {
  name: string;
}

export type ElevenLabsDictionariesRegistry = Record<
  PhoneticRegister,
  ElevenLabsSyncedDictionaryEntry
>;

export interface ElevenLabsDictionaryPlannedPayload {
  register: PhoneticRegister;
  name: string;
  description: string;
  rules: ElevenLabsDictionaryRule[];
}

export interface SyncElevenLabsDictionariesOptions {
  live?: boolean;
  outPath?: string;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface SyncElevenLabsDictionariesDryRunResult {
  mode: 'dry-run';
  synced: false;
  provider: 'elevenlabs';
  listEndpoint: string;
  createEndpoint: string;
  outputPath: string;
  payloads: ElevenLabsDictionaryPlannedPayload[];
}

export interface SyncElevenLabsDictionariesLiveResult {
  mode: 'live';
  synced: true;
  provider: 'elevenlabs';
  listEndpoint: string;
  createEndpoint: string;
  outputPath: string;
  dictionaries: ElevenLabsDictionariesRegistry;
  actions: Record<PhoneticRegister, 'updated' | 'created'>;
}

export type SyncElevenLabsDictionariesResult =
  | SyncElevenLabsDictionariesDryRunResult
  | SyncElevenLabsDictionariesLiveResult;

export interface BuildElevenLabsVoiceRequestOptions {
  voice: string;
  text: string;
  model?: string;
  pacingMode?: PacingMode;
  outputFormat?: string;
  phoneticRegister?: PhoneticRegister;
  voiceProfileId?: string;
  cultureVoiceId?: string;
  actorPrompt?: string;
  toneInstruction?: string;
  pronunciationDictionaryLocators?: readonly ElevenLabsDictionaryLocator[];
  stability?: number;
  speed?: number;
  voiceTag?: string;
}

export interface BuiltElevenLabsVoiceRequest {
  baseUrl: string;
  url: string;
  kind: 'json';
  body: string;
  contentType: 'application/json';
  model: string;
  voice: string;
  pacingMode: PacingMode;
  outputFormat: string;
  explicitOutputFormat: boolean;
  phoneticRegister: PhoneticRegister;
  phoneticHint: string;
  baseSpokenText: string;
  spokenText: string;
  pronunciationDictionaryLocators?: ElevenLabsDictionaryLocator[];
  stability?: number;
  speed?: number;
  voiceTag?: string;
}

export interface VoiceAudioQaSummary {
  durationSec: number | null;
  sampleRate: number | null;
  peakDbfs: number | null;
  rmsDbfs: number | null;
  clippingSamples: number | null;
  spokenWpm: number | null;
  warnings: string[];
}

export interface ElevenLabsVoicePreviewResult {
  previewIndex: number;
  generatedVoiceId: string;
  outputPath: string;
  sha256: string;
  bytes: number;
  detectedFormat: 'wav' | 'mp3';
  qa: VoiceAudioQaSummary;
}

export type FfmpegVoiceExecImpl = (
  ffmpegBin: string,
  args: string[],
) => { status: number | null; stderr?: string };

export interface PostProcessVoiceAudioOptions {
  audioBuffer: Buffer;
  detectedFormat: 'wav' | 'mp3' | 'ogg' | 'flac' | 'unknown';
  tempo?: number;
  maxPauseSec?: number;
  env?: Record<string, string | undefined>;
  execFfmpegImpl?: FfmpegVoiceExecImpl;
}

export interface PostProcessVoiceAudioResult {
  buffer: Buffer;
  detectedFormat: 'wav' | 'mp3' | 'ogg' | 'flac' | 'unknown';
  filtersApplied: string[];
}

export interface RenderVoiceAssetOptions {
  provider?: string;
  voice?: string;
  text: string;
  outName: string;
  actorPrompt?: string;
  voiceDescription?: string;
  voiceDescriptionFile?: string;
  toneInstruction?: string;
  phoneticRegister?: string;
  voiceProfileId?: string;
  cultureVoiceId?: string;
  model?: string;
  outputFormat?: string;
  quality?: number;
  guidanceScale?: number;
  pacingMode?: string;
  pronunciationDictionaryLocators?: readonly ElevenLabsDictionaryLocator[];
  dictId?: string;
  dictVersion?: string;
  noDictionary?: boolean;
  stability?: number;
  speed?: number;
  voiceTag?: string;
  tempo?: number;
  maxPauseSec?: number;
  profilePacing?: boolean;
  live?: boolean;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  execFfmpegImpl?: FfmpegVoiceExecImpl;
}

export interface RenderVoiceDryRunResult {
  mode: 'dry-run';
  written: false;
  provider: VoiceProvider;
  voice?: string;
  model: string;
  endpoint: string;
  phoneticRegister: PhoneticRegister;
  phoneticHint: string;
  spokenText: string;
  pacingMode?: PacingMode;
  outputFormat?: string;
  pronunciationDictionaryLocators?: ElevenLabsDictionaryLocator[];
  stability?: number;
  speed?: number;
  voiceTag?: string;
  tempo?: number;
  maxPauseSec?: number;
  filtersApplied?: string[];
  instructionsChars: number;
  textChars: number;
  outputPath: string;
}

export interface RenderVoiceLiveResult {
  mode: 'live';
  written: true;
  provider: VoiceProvider;
  voice?: string;
  model: string;
  endpoint: string;
  phoneticRegister: PhoneticRegister;
  phoneticHint: string;
  spokenText: string;
  pacingMode?: PacingMode;
  outputFormat?: string;
  pronunciationDictionaryLocators?: ElevenLabsDictionaryLocator[];
  stability?: number;
  speed?: number;
  voiceTag?: string;
  tempo?: number;
  maxPauseSec?: number;
  filtersApplied?: string[];
  detectedFormat?: 'wav' | 'mp3';
  instructionsChars: number;
  textChars: number;
  outputPath: string;
  sha256: string;
  bytes: number;
  qa: VoiceAudioQaSummary;
  transcript?: string;
  previews?: ElevenLabsVoicePreviewResult[];
}

export type RenderVoiceAssetResult = RenderVoiceDryRunResult | RenderVoiceLiveResult;

export interface SaveElevenLabsVoiceOptions {
  generatedVoiceId: string;
  voiceName: string;
  voiceDescription: string;
  live?: boolean;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface SaveElevenLabsVoiceDryRunResult {
  mode: 'dry-run';
  saved: false;
  provider: 'elevenlabs';
  endpoint: string;
  generatedVoiceId: string;
  voiceName: string;
  voiceDescriptionChars: number;
}

export interface SaveElevenLabsVoiceLiveResult {
  mode: 'live';
  saved: true;
  provider: 'elevenlabs';
  endpoint: string;
  generatedVoiceId: string;
  voiceId: string;
  name: string;
}

export type SaveElevenLabsVoiceResult =
  | SaveElevenLabsVoiceDryRunResult
  | SaveElevenLabsVoiceLiveResult;

export interface DeleteElevenLabsVoiceOptions {
  voiceId: string;
  live?: boolean;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface DeleteElevenLabsVoiceDryRunResult {
  mode: 'dry-run';
  deleted: false;
  provider: 'elevenlabs';
  endpoint: string;
  voiceId: string;
}

export interface DeleteElevenLabsVoiceLiveResult {
  mode: 'live';
  deleted: true;
  provider: 'elevenlabs';
  endpoint: string;
  voiceId: string;
  status: string;
}

export type DeleteElevenLabsVoiceResult =
  | DeleteElevenLabsVoiceDryRunResult
  | DeleteElevenLabsVoiceLiveResult;

export interface AddElevenLabsSharedVoiceOptions {
  voiceId: string;
  voiceName: string;
  publicOwnerId?: string;
  live?: boolean;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface AddElevenLabsSharedVoiceDryRunResult {
  mode: 'dry-run';
  added: false;
  provider: 'elevenlabs';
  sharedVoiceId: string;
  publicOwnerId: string | null;
  name: string;
  lookupEndpoint: string;
  addEndpoint: string;
}

export interface AddElevenLabsSharedVoiceLiveResult {
  mode: 'live';
  added: true;
  provider: 'elevenlabs';
  sharedVoiceId: string;
  publicOwnerId: string;
  voiceId: string;
  name: string;
}

export type AddElevenLabsSharedVoiceResult =
  | AddElevenLabsSharedVoiceDryRunResult
  | AddElevenLabsSharedVoiceLiveResult;

export interface AuditionPlanLine {
  id: string;
  label: string;
  text: string;
  toneInstruction: string;
  phoneticRegister?: PhoneticRegister;
}

export interface AuditionPlanCharacter {
  voiceProfileId: string;
  characterName: string;
  groupId?: string;
  cultureVoiceId: string;
  phoneticRegister: PhoneticRegister;
  actorPrompt: string;
  candidates: {
    openai: OpenAiVoice[];
    openrouter?: GptAudioVoice[];
  };
  lines: AuditionPlanLine[];
}

export interface AuditionPlan {
  schemaVersion: string;
  title?: string;
  description?: string;
  groups: unknown;
  characters: AuditionPlanCharacter[];
}

export interface ValidatedAuditionPlan {
  plan: AuditionPlan;
  groupMembers: Map<string, Set<string>>;
}

export interface RenderVoicePlanOptions {
  plan?: unknown;
  planFile?: string;
  provider?: string;
  group?: string;
  voiceProfiles?: string[];
  lines?: string[];
  primaryOnly?: boolean;
  shootout?: boolean;
  outDir?: string;
  model?: string;
  live?: boolean;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export type AuditionTakeResult = RenderVoiceAssetResult & {
  voiceProfileId: string;
  characterName: string;
  lineId: string;
  lineLabel: string;
  candidateRank: number;
};

export interface RenderVoicePlanResult {
  mode: 'dry-run' | 'live';
  written: boolean;
  schemaVersion: string;
  provider: VoiceProvider;
  outDir: string;
  filters: {
    group?: string;
    voiceProfiles?: string[];
    lines?: string[];
    primaryOnly: boolean;
    shootout: boolean;
  };
  totalTakes: number;
  takes: AuditionTakeResult[];
}

export interface RenderEpisodeManifestVoicesOptions {
  episode: string;
  provider?: string;
  voiceProfiles?: string[];
  lines?: string[];
  outDir?: string;
  skipExisting?: boolean;
  model?: string;
  outputFormat?: string;
  dictId?: string;
  dictVersion?: string;
  noDictionary?: boolean;
  stability?: number;
  speed?: number;
  voiceTag?: string;
  tempo?: number;
  maxPauseSec?: number;
  profilePacing?: boolean;
  live?: boolean;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  execFfmpegImpl?: FfmpegVoiceExecImpl;
}

export interface EpisodeVoiceLineMeta {
  episodeId: string;
  nodeId: string;
  lineId: string;
  voiceProfileId: string;
  speakerName: string;
  text: string;
  toneInstruction: string;
  audioEffect: AudioEffect;
  ttsCacheKey: string;
  skippedExisting: boolean;
}

export type EpisodeVoiceLineResult =
  | (RenderVoiceDryRunResult & EpisodeVoiceLineMeta)
  | (Omit<RenderVoiceLiveResult, 'written'> & { written: boolean } & EpisodeVoiceLineMeta);

export interface RenderEpisodeManifestVoicesResult {
  mode: 'dry-run' | 'live';
  written: boolean;
  episodeId: string;
  episodeTitle: string;
  schemaVersion: string;
  provider: VoiceProvider;
  outDir: string;
  reportPath: string;
  skipExisting: boolean;
  filters: {
    voiceProfiles?: string[];
    lines?: string[];
  };
  totalLines: number;
  renderedCount: number;
  skippedExistingCount: number;
  qaWarningLineCount: number;
  lines: EpisodeVoiceLineResult[];
}

export interface ParsedVoiceRenderCliArgs {
  mode:
    | 'single'
    | 'plan'
    | 'episode'
    | 'save-voice'
    | 'delete-voice'
    | 'add-shared-voice'
    | 'sync-dictionaries';
  provider: VoiceProvider;
  planFile?: string;
  episode?: string;
  group?: string;
  voiceProfiles?: string[];
  lines?: string[];
  primaryOnly: boolean;
  shootout: boolean;
  skipExisting: boolean;
  outDir?: string;
  voice?: string;
  text?: string;
  actorPrompt?: string;
  voiceDescription?: string;
  voiceDescriptionFile?: string;
  toneInstruction?: string;
  phoneticRegister?: PhoneticRegister;
  voiceProfileId?: string;
  cultureVoiceId?: string;
  model?: string;
  outputFormat?: string;
  quality?: number;
  guidanceScale?: number;
  pacingMode?: PacingMode;
  dictId?: string;
  dictVersion?: string;
  noDictionary?: boolean;
  stability?: number;
  speed?: number;
  voiceTag?: string;
  tempo?: number;
  maxPauseSec?: number;
  profilePacing?: boolean;
  saveVoiceId?: string;
  deleteVoiceId?: string;
  addSharedVoiceId?: string;
  publicOwnerId?: string;
  voiceName?: string;
  outName: string;
  live: boolean;
  help: boolean;
}

const SAFE_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/;
const OPENAI_VOICE_MAP = new Map<string, OpenAiVoice>(
  VALID_OPENAI_VOICES.map((voice) => [voice.toLowerCase(), voice]),
);
const GPT_AUDIO_VOICE_MAP = new Map<string, GptAudioVoice>(
  VALID_GPT_AUDIO_VOICES.map((voice) => [voice.toLowerCase(), voice]),
);
const SCHOLARLY_OR_NATIVE_PROFILES = new Set([
  'vp_sterling',
  'vp_talia',
  'vp_hale',
  'vp_baken',
  'vp_kasuf',
  'vp_khnum',
  'vp_hathor',
  'vp_rebel_warlord',
]);
const COLLOQUIAL_EARTH_PROFILES = new Set(['vp_mercer', 'vp_boone', 'vp_hammond', 'vp_fraiser']);
const SCHOLARLY_OR_NATIVE_CULTURES = new Set([
  'culture_abydonian',
  'culture_jaffa',
  'culture_goauld',
]);
const COLLOQUIAL_EARTH_CULTURES = new Set([
  'culture_sgc_usaf',
  'culture_sgc_civilian_academic',
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildApostropheSafeBoundaryPattern(
  bodyPattern: string,
  flags: string,
): RegExp {
  return new RegExp(
    `(?<![A-Za-z0-9])(?<![A-Za-z0-9]['\\u2019])${bodyPattern}(?![A-Za-z0-9])(?!['\\u2019][A-Za-z0-9])`,
    flags,
  );
}

const PHONETIC_TERM_PATTERNS: ReadonlyArray<{
  entry: PhoneticGlossaryEntry;
  regex: RegExp;
}> = PHONETIC_GLOSSARY.map((entry) => {
  const apostropheAware = escapeRegExp(entry.term).replace(/'/g, "['\\u2019]");
  const regex = buildApostropheSafeBoundaryPattern(
    `${apostropheAware}(?:'s|\\u2019s|s)?`,
    'i',
  );
  return { entry, regex };
});

const SPOKEN_INPUT_MAP = new Map<string, PhoneticGlossaryEntry>(
  SPOKEN_INPUT_GLOSSARY.map((entry) => [entry.term.toLowerCase(), entry]),
);

const SPOKEN_ALTERNATION = [...SPOKEN_INPUT_GLOSSARY]
  .sort((a, b) => b.term.length - a.term.length)
  .map((entry) => escapeRegExp(entry.term).replace(/'/g, "['\\u2019]"))
  .join('|');

const SPOKEN_REPLACE_RE = buildApostropheSafeBoundaryPattern(
  `(${SPOKEN_ALTERNATION})('s|\\u2019s|s)?`,
  'gi',
);

function assertValidOption<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string,
): T {
  if (!(allowed as readonly string[]).includes(value)) {
    throw new Error(`Invalid ${label} "${value}": expected one of ${allowed.join(', ')}`);
  }
  return value as T;
}

function resolveMergedEnv(
  rootDir: string,
  env?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  const repoEnv = loadRepoEnv(rootDir);
  const runtimeEnv = env ?? process.env;

  const merged: Record<string, string | undefined> = { ...repoEnv };
  for (const [k, v] of Object.entries(runtimeEnv)) {
    if (v !== undefined) {
      merged[k] = v;
    }
  }
  return merged;
}

function resolveProviderVoiceConfig(options: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
  envModelKey: string;
  defaultModel: string;
  envApiKey: string;
}): { model: string; apiKey?: string } {
  const rootDir = options.rootDir ?? process.cwd();
  const merged = resolveMergedEnv(rootDir, options.env);

  const model =
    options.model?.trim() ||
    (merged[options.envModelKey] ?? '').trim() ||
    options.defaultModel;

  const apiKey = (merged[options.envApiKey] ?? '').trim();
  if (options.live === true && !apiKey) {
    throw new Error(`Missing ${options.envApiKey} in .env or environment for --live rendering`);
  }

  return {
    model,
    apiKey: apiKey || undefined,
  };
}

function normalizeVoiceFromMap<T extends string>(
  voice: string,
  voiceMap: ReadonlyMap<string, T>,
  allowed: readonly T[],
  label: string,
): T {
  if (typeof voice !== 'string' || voice.trim().length === 0) {
    throw new Error(
      `Invalid ${label} "${String(voice)}": expected one of ${allowed.join(', ')}`,
    );
  }
  const normalized = voiceMap.get(voice.trim().toLowerCase());
  if (!normalized) {
    throw new Error(
      `Invalid ${label} "${voice}": expected one of ${allowed.join(', ')}`,
    );
  }
  return normalized;
}

function sanitizeErrorSnippet(rawText: string, apiKey?: string): string {
  let clean = rawText.trim();
  if (apiKey) {
    clean = clean.split(apiKey).join('[REDACTED]');
  }
  return clean.slice(0, 240);
}

function hasDryStudioRule(text: string): boolean {
  return /\bclose-?mic(?:ked)?\b|\broom-neutral\b|\bno room echo\b/i.test(text);
}

/**
 * Checks voice prompt or line text for forbidden real-world actor names,
 * mimicry phrasing, or em-dashes. Returns an error string on violation, or null when clean.
 */
export function checkVoicePromptHygiene(text: string): string | null {
  for (const pattern of FORBIDDEN_VOICE_HYGIENE_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      return `Forbidden likeness, mimicry phrase, or em-dash "${match[0]}" found in voice prompt`;
    }
  }
  return null;
}

function assertCleanVoiceText(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${label} must be a non-empty string`);
  }
  const violation = checkVoicePromptHygiene(value);
  if (violation) {
    throw new Error(`${violation} (in ${label})`);
  }
  return value;
}

/**
 * Normalizes and validates an OpenAI TTS voice name.
 */
export function normalizeOpenAiVoice(voice: string): OpenAiVoice {
  return normalizeVoiceFromMap(voice, OPENAI_VOICE_MAP, VALID_OPENAI_VOICES, 'OpenAI voice');
}

/**
 * Normalizes and validates an OpenRouter gpt-audio voice name.
 */
export function normalizeGptAudioVoice(voice: string): GptAudioVoice {
  return normalizeVoiceFromMap(
    voice,
    GPT_AUDIO_VOICE_MAP,
    VALID_GPT_AUDIO_VOICES,
    'OpenRouter gpt-audio voice',
  );
}

/**
 * Resolves OpenAI TTS model and optional API key from repo-local .env and runtime env.
 * Requires OPENAI_API_KEY only when live=true.
 */
export function resolveOpenAiVoiceConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): OpenAiVoiceConfig {
  return resolveProviderVoiceConfig({
    rootDir: options?.rootDir,
    env: options?.env,
    model: options?.model,
    live: options?.live,
    envModelKey: 'OPENAI_TTS_MODEL',
    defaultModel: DEFAULT_OPENAI_TTS_MODEL,
    envApiKey: 'OPENAI_API_KEY',
  });
}

/**
 * Resolves OpenRouter voice model and optional API key from repo-local .env and runtime env.
 * Requires OPENROUTER_API_KEY only when live=true.
 */
export function resolveOpenRouterVoiceConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): OpenRouterVoiceConfig {
  return resolveProviderVoiceConfig({
    rootDir: options?.rootDir,
    env: options?.env,
    model: options?.model,
    live: options?.live,
    envModelKey: 'OPENROUTER_VOICE_MODEL',
    defaultModel: DEFAULT_OPENROUTER_VOICE_MODEL,
    envApiKey: 'OPENROUTER_API_KEY',
  });
}

/**
 * Resolves ElevenLabs Voice Design model and optional API key from repo-local .env and runtime env.
 * Requires ELEVENLABS_API_KEY only when live=true.
 */
export function resolveElevenLabsVoiceDesignConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): ElevenLabsVoiceDesignConfig {
  return resolveProviderVoiceConfig({
    rootDir: options?.rootDir,
    env: options?.env,
    model: options?.model,
    live: options?.live,
    envModelKey: 'ELEVENLABS_VOICE_DESIGN_MODEL',
    defaultModel: DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL,
    envApiKey: 'ELEVENLABS_API_KEY',
  });
}

/**
 * Resolves ElevenLabs TTS model (eleven_v3) and optional API key from repo-local .env and runtime env.
 * Requires ELEVENLABS_API_KEY only when live=true.
 */
export function resolveElevenLabsVoiceConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): ElevenLabsVoiceConfig {
  return resolveProviderVoiceConfig({
    rootDir: options?.rootDir,
    env: options?.env,
    model: options?.model,
    live: options?.live,
    envModelKey: 'ELEVENLABS_TTS_MODEL',
    defaultModel: DEFAULT_ELEVENLABS_TTS_MODEL,
    envApiKey: 'ELEVENLABS_API_KEY',
  });
}

/**
 * Resolves the speaker-aware two-register phonetic pronunciation setting.
 */
export function resolvePhoneticRegister(options?: {
  voiceProfileId?: string;
  cultureVoiceId?: string;
  explicitRegister?: string;
}): PhoneticRegister {
  if (options?.explicitRegister !== undefined) {
    return assertValidOption(
      options.explicitRegister,
      VALID_PHONETIC_REGISTERS,
      'phoneticRegister',
    );
  }

  const vpId = options?.voiceProfileId?.trim().toLowerCase();
  if (vpId) {
    if (SCHOLARLY_OR_NATIVE_PROFILES.has(vpId)) {
      return 'scholarly_or_native';
    }
    if (COLLOQUIAL_EARTH_PROFILES.has(vpId)) {
      return 'colloquial_earth_military';
    }
  }

  const cultureId = options?.cultureVoiceId?.trim().toLowerCase();
  if (cultureId) {
    if (SCHOLARLY_OR_NATIVE_CULTURES.has(cultureId)) {
      return 'scholarly_or_native';
    }
    if (COLLOQUIAL_EARTH_CULTURES.has(cultureId)) {
      return 'colloquial_earth_military';
    }
  }

  return 'colloquial_earth_military';
}

/**
 * Matches Stargate terms and SGC acronyms in text using apostrophe-safe boundaries
 * and formats a compact pronunciation instruction line for the target register.
 */
export function buildPhoneticInstructionHint(
  text: string,
  register: PhoneticRegister,
): string {
  assertValidOption(register, VALID_PHONETIC_REGISTERS, 'phoneticRegister');
  if (typeof text !== 'string' || text.trim().length === 0) {
    return '';
  }

  const matches: string[] = [];
  for (const { entry, regex } of PHONETIC_TERM_PATTERNS) {
    if (regex.test(text)) {
      matches.push(`${entry.term} = "${entry[register]}"`);
    }
  }

  if (matches.length === 0) {
    return '';
  }
  return `Pronunciation (${register}): ${matches.join('; ')}.`;
}

/**
 * Deterministically transforms dialogue text into TTS spoken input for the target phonetic register
 * while preserving source text untouched for subtitles. Handles apostrophes and possessives safely.
 */
export function renderSpokenInputText(
  text: string,
  register: PhoneticRegister = 'colloquial_earth_military',
): string {
  assertValidOption(register, VALID_PHONETIC_REGISTERS, 'phoneticRegister');
  if (typeof text !== 'string') {
    throw new Error('text must be a string');
  }
  if (text.trim().length === 0) {
    return text;
  }

  return text.replace(
    SPOKEN_REPLACE_RE,
    (_fullMatch: string, termMatch: string, suffixMatch?: string) => {
      const normalizedKey = termMatch.replace(/\u2019/g, "'").toLowerCase();
      const entry = SPOKEN_INPUT_MAP.get(normalizedKey);
      if (!entry) {
        return _fullMatch;
      }
      const suffix = (suffixMatch ?? '').toLowerCase();
      return `${entry[register]}${suffix}`;
    },
  );
}

/**
 * Validates voice hygiene and composes concise behavioral director instructions
 * combining actor prompt, delivery tone, and the anti-elocution dry close-mic rule.
 */
export function composeDirectorInstructions(
  options: ComposeDirectorInstructionsOptions,
): string {
  const text =
    options.text !== undefined ? assertCleanVoiceText(options.text, 'text') : undefined;
  const actorPrompt =
    options.actorPrompt !== undefined && options.actorPrompt.trim().length > 0
      ? assertCleanVoiceText(options.actorPrompt, 'actorPrompt').trim()
      : '';
  const toneInstruction =
    options.toneInstruction !== undefined && options.toneInstruction.trim().length > 0
      ? assertCleanVoiceText(options.toneInstruction, 'toneInstruction').trim()
      : '';

  const parts: string[] = [];
  if (actorPrompt) {
    parts.push(actorPrompt);
  }
  if (toneInstruction) {
    parts.push(`Delivery: ${toneInstruction}`);
  }
  if (options.includePhoneticHint === true && text !== undefined) {
    const register = resolvePhoneticRegister({ explicitRegister: options.phoneticRegister });
    const phoneticHint = buildPhoneticInstructionHint(text, register);
    if (phoneticHint) {
      parts.push(phoneticHint);
    }
  }

  const combinedSoFar = parts.join('\n');
  if (!hasDryStudioRule(combinedSoFar)) {
    parts.push(DRY_CLOSE_MIC_RULE);
  }

  const composed = parts.join('\n');
  const finalViolation = checkVoicePromptHygiene(composed);
  if (finalViolation) {
    throw new Error(finalViolation);
  }
  return composed;
}

/**
 * Wraps raw signed 16-bit little-endian PCM bytes in a standard 44-byte RIFF/WAVE header.
 */
export function wrapPcm16LeToWav(
  pcmBuffer: Buffer,
  sampleRate = 24000,
  channels = 1,
): Buffer {
  if (!Buffer.isBuffer(pcmBuffer) || pcmBuffer.byteLength === 0) {
    throw new Error('Cannot wrap empty PCM16 buffer to WAV');
  }
  if (!Number.isInteger(sampleRate) || sampleRate <= 0) {
    throw new Error(`Invalid WAV sampleRate "${String(sampleRate)}": expected a positive integer`);
  }
  if (!Number.isInteger(channels) || channels <= 0) {
    throw new Error(`Invalid WAV channels "${String(channels)}": expected a positive integer`);
  }
  const bitsPerSample = 16;
  const blockAlign = channels * (bitsPerSample / 8);
  if (pcmBuffer.byteLength % blockAlign !== 0) {
    throw new Error(
      `Invalid PCM16 buffer length ${pcmBuffer.byteLength}: expected a multiple of blockAlign (${blockAlign} bytes)`,
    );
  }
  const byteRate = sampleRate * blockAlign;
  const dataBytes = pcmBuffer.byteLength;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataBytes, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataBytes, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function prepareDirectedSpeechInputs(options: {
  text: string;
  actorPrompt?: string;
  toneInstruction?: string;
  instructions?: string;
  phoneticRegister?: PhoneticRegister;
  voiceProfileId?: string;
  cultureVoiceId?: string;
}): {
  text: string;
  phoneticRegister: PhoneticRegister;
  phoneticHint: string;
  spokenText: string;
  instructions: string;
} {
  const text = assertCleanVoiceText(options.text, 'text');
  const phoneticRegister = resolvePhoneticRegister({
    voiceProfileId: options.voiceProfileId,
    cultureVoiceId: options.cultureVoiceId,
    explicitRegister: options.phoneticRegister,
  });
  const phoneticHint = buildPhoneticInstructionHint(text, phoneticRegister);
  const spokenText = renderSpokenInputText(text, phoneticRegister);

  const instructions =
    options.instructions !== undefined
      ? assertCleanVoiceText(options.instructions, 'instructions')
      : composeDirectorInstructions({
          actorPrompt: options.actorPrompt,
          toneInstruction: options.toneInstruction,
          text,
          phoneticRegister,
        });

  return {
    text,
    phoneticRegister,
    phoneticHint,
    spokenText,
    instructions,
  };
}

/**
 * Builds a stateless OpenAI Audio Speech API request targeting WAV output.
 */
export function buildOpenAiVoiceRequest(
  options: BuildOpenAiVoiceRequestOptions,
): BuiltOpenAiVoiceRequest {
  const voice = normalizeOpenAiVoice(options.voice);
  const model = (options.model ?? DEFAULT_OPENAI_TTS_MODEL).trim();
  if (!model) {
    throw new Error('OpenAI TTS model must be a non-empty string');
  }

  const prepared = prepareDirectedSpeechInputs(options);

  const payload = {
    model,
    voice,
    input: prepared.spokenText,
    instructions: prepared.instructions,
    response_format: 'wav',
  };

  return {
    url: OPENAI_SPEECH_URL,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    model,
    voice,
    phoneticRegister: prepared.phoneticRegister,
    phoneticHint: prepared.phoneticHint,
    spokenText: prepared.spokenText,
    instructions: prepared.instructions,
  };
}

/**
 * Builds a stateless OpenRouter Chat Completions audio request targeting openai/gpt-audio (pcm16 SSE).
 */
export function buildOpenRouterVoiceRequest(
  options: BuildOpenRouterVoiceRequestOptions,
): BuiltOpenRouterVoiceRequest {
  const voice = normalizeGptAudioVoice(options.voice);
  const model = (options.model ?? DEFAULT_OPENROUTER_VOICE_MODEL).trim();
  if (!model) {
    throw new Error('OpenRouter voice model must be a non-empty string');
  }

  const prepared = prepareDirectedSpeechInputs(options);
  const systemPrompt = [
    'Perform ONLY the exact words inside <LINE>...</LINE> verbatim in spoken audio.',
    'Output zero greetings, zero commentary, zero explanations, and zero extra words.',
    'Sound like a real imperfect human talking offhand in a 1997 military sci-fi drama: natural breath, casual slurred contractions, uneven conversational speed, and zero announcer or audiobook polish.',
    '',
    'Character & Delivery Direction:',
    prepared.instructions,
  ].join('\n');

  const finalViolation = checkVoicePromptHygiene(systemPrompt);
  if (finalViolation) {
    throw new Error(finalViolation);
  }

  const payload = {
    model,
    stream: true,
    modalities: ['text', 'audio'],
    audio: {
      voice,
      format: 'pcm16',
    },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `<LINE>${prepared.spokenText}</LINE>` },
    ],
  };

  return {
    url: OPENROUTER_CHAT_COMPLETIONS_URL,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    model,
    voice,
    phoneticRegister: prepared.phoneticRegister,
    phoneticHint: prepared.phoneticHint,
    spokenText: prepared.spokenText,
    instructions: prepared.instructions,
    systemPrompt,
  };
}

function validateElevenLabsOutputFormat(outputFormat: string | undefined): string | undefined {
  if (outputFormat === undefined) return undefined;
  if (typeof outputFormat !== 'string' || !ELEVENLABS_OUTPUT_FORMAT_RE.test(outputFormat)) {
    throw new Error(
      `Invalid outputFormat "${String(outputFormat)}": expected a non-empty token matching ${ELEVENLABS_OUTPUT_FORMAT_RE.source}`,
    );
  }
  return outputFormat;
}

function validateElevenLabsDesignQuality(rawQuality: number): number {
  if (
    typeof rawQuality !== 'number' ||
    !Number.isFinite(rawQuality) ||
    rawQuality < -1 ||
    rawQuality > 1
  ) {
    throw new Error(
      `Invalid ElevenLabs Voice Design quality "${String(rawQuality)}": expected a finite number between -1 and 1`,
    );
  }
  return rawQuality;
}

function validateElevenLabsDesignGuidanceScale(rawGuidanceScale: number): number {
  if (
    typeof rawGuidanceScale !== 'number' ||
    !Number.isFinite(rawGuidanceScale) ||
    rawGuidanceScale < 0 ||
    rawGuidanceScale > 100
  ) {
    throw new Error(
      `Invalid ElevenLabs Voice Design guidanceScale "${String(rawGuidanceScale)}": expected a finite number between 0 and 100`,
    );
  }
  return rawGuidanceScale;
}

function validateElevenLabsVoiceTag(rawTag: string): string {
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

function validateElevenLabsVoiceSpeedRange(rawSpeed: number): number {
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

function validateElevenLabsVoiceSpeed(rawSpeed: number, model: string): number {
  const validated = validateElevenLabsVoiceSpeedRange(rawSpeed);
  if (model === DEFAULT_ELEVENLABS_TTS_MODEL) {
    throw new Error(
      `--speed is not supported for model ${DEFAULT_ELEVENLABS_TTS_MODEL} (use --tempo / --max-pause-sec or a non-v3 model such as eleven_multilingual_v2)`,
    );
  }
  return validated;
}

function validateVoiceTempo(rawTempo: number): number {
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

function validateVoiceMaxPauseSec(rawMaxPauseSec: number): number {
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

function buildVoiceAudioPostProcessFilters(options: {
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
  vp_kasuf: {
    standard_banter: {
      voiceTag: '[brisk, urgent]',
      stability: 0,
      maxPauseSec: 0.2,
      tempo: 1.3,
    },
    reflective: {
      maxPauseSec: 0.26,
      tempo: 1.2,
    },
    high_octane: {
      maxPauseSec: 0.18,
      tempo: 1.22,
    },
  },
};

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

function countSpokenWords(text: string): number {
  const withoutTags = text.replace(/\[[^\]]+\]/g, ' ').trim();
  if (!withoutTags) return 0;
  return withoutTags.split(/\s+/).length;
}

function parsePcmSampleRate(outputFormat: string): number {
  const match = outputFormat.match(/^pcm_(\d+)/i);
  if (!match) return 24000;
  const parsed = Number(match[1]);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 24000;
}

function normalizeElevenLabsAudioBuffer(
  rawBuf: Buffer,
  outputFormat: string,
): { buffer: Buffer; detectedFormat: 'wav' | 'mp3' } {
  let detected = detectAudioFormat(rawBuf);
  let buffer = rawBuf;
  const startsWithId3 =
    rawBuf.byteLength >= 3 && rawBuf[0] === 0x49 && rawBuf[1] === 0x44 && rawBuf[2] === 0x33;
  if (/^pcm_/i.test(outputFormat) && detected !== 'wav' && !startsWithId3) {
    const sampleRate = parsePcmSampleRate(outputFormat);
    buffer = wrapPcm16LeToWav(rawBuf, sampleRate, 1);
    detected = 'wav';
  }
  if (detected !== 'wav' && detected !== 'mp3') {
    throw new Error(
      `ElevenLabs returned unrecognized audio container for output_format "${outputFormat}" (detected="${detected}")`,
    );
  }
  return { buffer, detectedFormat: detected };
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

/**
 * Builds a stateless ElevenLabs Voice Design API request (eleven_ttv_v3) with length, model-gated
 * quality, optional guidance_scale, output_format & hygiene validation.
 */
export function buildElevenLabsVoiceDesignRequest(
  options: BuildElevenLabsVoiceDesignRequestOptions,
): BuiltElevenLabsVoiceDesignRequest {
  const model = (options.model ?? DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL).trim();
  if (!model) {
    throw new Error('ElevenLabs Voice Design model must be a non-empty string');
  }

  let quality: number | undefined;
  if (model === 'eleven_ttv_v3') {
    if (options.quality !== undefined) {
      throw new Error(
        '--quality is only supported for model eleven_multilingual_ttv_v2, not eleven_ttv_v3',
      );
    }
  } else if (model === 'eleven_multilingual_ttv_v2') {
    quality = validateElevenLabsDesignQuality(
      options.quality ?? DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY,
    );
  } else if (options.quality !== undefined) {
    quality = validateElevenLabsDesignQuality(options.quality);
  }

  const guidanceScale =
    options.guidanceScale !== undefined
      ? validateElevenLabsDesignGuidanceScale(options.guidanceScale)
      : undefined;
  const explicitOutputFormat = options.outputFormat !== undefined;
  const outputFormat =
    validateElevenLabsOutputFormat(options.outputFormat) ?? ELEVENLABS_FORMAT_TIERS[0];

  const rawDescription =
    options.voiceDescription !== undefined ? options.voiceDescription : options.actorPrompt;
  const voiceDescription = assertCleanVoiceText(rawDescription, 'voiceDescription').trim();
  if (
    voiceDescription.length < MIN_ELEVENLABS_VOICE_DESCRIPTION_CHARS ||
    voiceDescription.length > MAX_ELEVENLABS_VOICE_DESCRIPTION_CHARS
  ) {
    throw new Error(
      `voiceDescription must be between ${MIN_ELEVENLABS_VOICE_DESCRIPTION_CHARS} and ${MAX_ELEVENLABS_VOICE_DESCRIPTION_CHARS} characters (got ${voiceDescription.length})`,
    );
  }

  const text = assertCleanVoiceText(options.text, 'text').trim();
  const phoneticRegister = resolvePhoneticRegister({
    voiceProfileId: options.voiceProfileId,
    cultureVoiceId: options.cultureVoiceId,
    explicitRegister: options.phoneticRegister,
  });
  const phoneticHint = buildPhoneticInstructionHint(text, phoneticRegister);
  const spokenText = renderSpokenInputText(text, phoneticRegister);

  if (
    spokenText.length < MIN_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS ||
    spokenText.length > MAX_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS
  ) {
    throw new Error(
      `ElevenLabs Voice Design spokenText must be between ${MIN_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS} and ${MAX_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS} characters (got ${spokenText.length})`,
    );
  }

  const payload = {
    voice_description: voiceDescription,
    model_id: model,
    text: spokenText,
    ...(quality !== undefined ? { quality } : {}),
    ...(guidanceScale !== undefined ? { guidance_scale: guidanceScale } : {}),
  };

  return {
    baseUrl: ELEVENLABS_VOICE_DESIGN_URL,
    url: `${ELEVENLABS_VOICE_DESIGN_URL}?output_format=${encodeURIComponent(outputFormat)}`,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    model,
    voiceDescription,
    ...(quality !== undefined ? { quality } : {}),
    ...(guidanceScale !== undefined ? { guidanceScale } : {}),
    outputFormat,
    explicitOutputFormat,
    phoneticRegister,
    phoneticHint,
    spokenText,
  };
}

const ELEVENLABS_DICTIONARY_REGISTER_ORDER: readonly PhoneticRegister[] = [
  'colloquial_earth_military',
  'scholarly_or_native',
];

const ELEVENLABS_DICTIONARY_DESCRIPTIONS: Record<PhoneticRegister, string> = {
  colloquial_earth_military:
    'Stargate SG-2 colloquial Earth military alias pronunciation dictionary for SGC personnel.',
  scholarly_or_native:
    'Stargate SG-2 scholarly and native Abydonian, Jaffa, and Goa\'uld alias pronunciation dictionary.',
};

const ELEVENLABS_SHARED_DICTIONARY_RULES: readonly ElevenLabsDictionaryAliasRule[] = [
  { string_to_replace: 'MALPs', type: 'alias', alias: 'malps' },
  { string_to_replace: 'MALP', type: 'alias', alias: 'malp' },
  { string_to_replace: 'CSAR', type: 'alias', alias: 'see-sar' },
  { string_to_replace: "DHD's", type: 'alias', alias: "D H D's" },
  { string_to_replace: 'DHD', type: 'alias', alias: 'D H D' },
  { string_to_replace: "GDO's", type: 'alias', alias: "G D O's" },
  { string_to_replace: 'GDO', type: 'alias', alias: 'G D O' },
  { string_to_replace: 'ROE', type: 'alias', alias: 'R O E' },
  { string_to_replace: "SGC's", type: 'alias', alias: "S G C's" },
  { string_to_replace: 'SGC', type: 'alias', alias: 'S G C' },
  { string_to_replace: "SG-2's", type: 'alias', alias: "S G two's" },
  { string_to_replace: 'SG-2', type: 'alias', alias: 'S G two' },
  { string_to_replace: "SG-1's", type: 'alias', alias: "S G one's" },
  { string_to_replace: 'SG-1', type: 'alias', alias: 'S G one' },
  { string_to_replace: 'all-SG-leaders', type: 'alias', alias: 'all S G leaders' },
  { string_to_replace: 'DEVGRU', type: 'alias', alias: 'dev-groo' },
  { string_to_replace: '0800 hours', type: 'alias', alias: 'oh eight hundred hours' },
];

const ELEVENLABS_REGISTER_ALIAS_ENTRIES: readonly Array<{
  string_to_replace: string;
  colloquial_earth_military: string;
  scholarly_or_native: string;
}> = [
  {
    string_to_replace: "Goa'uld's",
    colloquial_earth_military: "Gould's",
    scholarly_or_native: "go ah oold's",
  },
  {
    string_to_replace: "Goa'uld",
    colloquial_earth_military: 'Gould',
    scholarly_or_native: 'go ah oold',
  },
  {
    string_to_replace: "Khnum's",
    colloquial_earth_military: "Noom's",
    scholarly_or_native: "kuh-noom's",
  },
  {
    string_to_replace: 'Khnum',
    colloquial_earth_military: 'Noom',
    scholarly_or_native: 'kuh-noom',
  },
  {
    string_to_replace: 'Naquadah',
    colloquial_earth_military: 'nah-kwah-duh',
    scholarly_or_native: 'nah-kwah-duh',
  },
  {
    string_to_replace: "Bak'en's",
    colloquial_earth_military: "Bah-ken's",
    scholarly_or_native: "bahk-en's",
  },
  {
    string_to_replace: "Bak'en",
    colloquial_earth_military: 'Bah-ken',
    scholarly_or_native: 'bahk-en',
  },
  {
    string_to_replace: "Pel'kesh",
    colloquial_earth_military: 'pel-kesh',
    scholarly_or_native: 'pel-kesh',
  },
  {
    string_to_replace: "Ha'taks",
    colloquial_earth_military: 'hah-tahks',
    scholarly_or_native: 'hah-tahks',
  },
  {
    string_to_replace: "Ha'tak",
    colloquial_earth_military: 'hah-tahk',
    scholarly_or_native: 'hah-tahk',
  },
  {
    string_to_replace: 'Abydonians',
    colloquial_earth_military: 'ab-ih-doh-nee-uhnz',
    scholarly_or_native: 'ab-ih-doh-nee-uhnz',
  },
  {
    string_to_replace: "Abydonian's",
    colloquial_earth_military: "ab-ih-doh-nee-uhn's",
    scholarly_or_native: "ab-ih-doh-nee-uhn's",
  },
  {
    string_to_replace: 'Abydonian',
    colloquial_earth_military: 'ab-ih-doh-nee-uhn',
    scholarly_or_native: 'ab-ih-doh-nee-uhn',
  },
  {
    string_to_replace: "Abydos's",
    colloquial_earth_military: "ah-buy-doss's",
    scholarly_or_native: "ah-buy-doss's",
  },
  {
    string_to_replace: 'Abydos',
    colloquial_earth_military: 'ah-buy-doss',
    scholarly_or_native: 'ah-buy-doss',
  },
  {
    string_to_replace: "Chappa'ai",
    colloquial_earth_military: 'chah-pah-eye',
    scholarly_or_native: 'chah-pah-eye',
  },
  {
    string_to_replace: "Shol'va",
    colloquial_earth_military: 'shohl-vuh',
    scholarly_or_native: 'shohl-vah',
  },
  {
    string_to_replace: "Sha're",
    colloquial_earth_military: 'shah-ray',
    scholarly_or_native: 'shah-ray',
  },
  {
    string_to_replace: 'Nagada',
    colloquial_earth_military: 'nuh-gah-duh',
    scholarly_or_native: 'nuh-gah-duh',
  },
  {
    string_to_replace: 'Skaara',
    colloquial_earth_military: 'skah-ruh',
    scholarly_or_native: 'skah-ruh',
  },
  {
    string_to_replace: 'Jaffa',
    colloquial_earth_military: 'jah-fuh',
    scholarly_or_native: 'juh-fah',
  },
  {
    string_to_replace: 'Kree',
    colloquial_earth_military: 'kree',
    scholarly_or_native: 'kree',
  },
  {
    string_to_replace: "Teal'c's",
    colloquial_earth_military: "tee-ulk's",
    scholarly_or_native: "tee-ulk's",
  },
  {
    string_to_replace: "Teal'c",
    colloquial_earth_military: 'tee-ulk',
    scholarly_or_native: 'tee-ulk',
  },
  {
    string_to_replace: "Ma'toks",
    colloquial_earth_military: 'mah-tohks',
    scholarly_or_native: 'mah-tohks',
  },
  {
    string_to_replace: "Ma'tok's",
    colloquial_earth_military: "mah-tohk's",
    scholarly_or_native: "mah-tohk's",
  },
  {
    string_to_replace: "Ma'tok",
    colloquial_earth_military: 'mah-tohk',
    scholarly_or_native: 'mah-tohk',
  },
  {
    string_to_replace: "Zat'nik'tels",
    colloquial_earth_military: 'zat-nik-tels',
    scholarly_or_native: 'zat-nik-tels',
  },
  {
    string_to_replace: "Zat'nik'tel",
    colloquial_earth_military: 'zat-nik-tel',
    scholarly_or_native: 'zat-nik-tel',
  },
  {
    string_to_replace: "Chulak's",
    colloquial_earth_military: "choo-lahk's",
    scholarly_or_native: "choo-lahk's",
  },
  {
    string_to_replace: 'Chulak',
    colloquial_earth_military: 'choo-lahk',
    scholarly_or_native: 'choo-lahk',
  },
  {
    string_to_replace: "Shak'l's",
    colloquial_earth_military: "shack-ul's",
    scholarly_or_native: "shack-ul's",
  },
  {
    string_to_replace: "Shak'l",
    colloquial_earth_military: 'shack-ul',
    scholarly_or_native: 'shack-ul',
  },
  {
    string_to_replace: "Kasuf's",
    colloquial_earth_military: "kah-soof's",
    scholarly_or_native: "kah-soof's",
  },
  {
    string_to_replace: 'Kasuf',
    colloquial_earth_military: 'kah-soof',
    scholarly_or_native: 'kah-soof',
  },
  {
    string_to_replace: "Tek'ma'te",
    colloquial_earth_military: 'tek-mah-tay',
    scholarly_or_native: 'tek-mah-tay',
  },
  {
    string_to_replace: 'Naquadria',
    colloquial_earth_military: 'nah-kwah-dree-uh',
    scholarly_or_native: 'nah-kwah-dree-uh',
  },
];

/**
 * Builds clean ElevenLabs alias pronunciation dictionary rules
 * for the target SG-2 phonetic register with zero unverified extra keys.
 */
export function buildSg2PronunciationDictionaryRules(
  register: PhoneticRegister,
): ElevenLabsDictionaryAliasRule[] {
  const validated = assertValidOption(register, VALID_PHONETIC_REGISTERS, 'phoneticRegister');
  const shared = ELEVENLABS_SHARED_DICTIONARY_RULES.map((rule) => ({ ...rule }));
  const registerRules: ElevenLabsDictionaryAliasRule[] = ELEVENLABS_REGISTER_ALIAS_ENTRIES.map(
    (entry) => ({
      string_to_replace: entry.string_to_replace,
      type: 'alias',
      alias: entry[validated],
    }),
  );
  return [...shared, ...registerRules];
}

function validateElevenLabsVoiceStability(rawStability: number, model: string): number {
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

function validateElevenLabsDictionaryLocators(
  rawLocators: readonly ElevenLabsDictionaryLocator[] | undefined,
): ElevenLabsDictionaryLocator[] | undefined {
  if (rawLocators === undefined) return undefined;
  if (!Array.isArray(rawLocators)) {
    throw new Error('pronunciationDictionaryLocators must be an array');
  }
  if (rawLocators.length === 0) {
    return undefined;
  }
  return rawLocators.map((loc, idx) => {
    if (!loc || typeof loc !== 'object' || Array.isArray(loc)) {
      throw new Error(`pronunciationDictionaryLocators[${idx}] must be an object`);
    }
    if (
      typeof loc.pronunciation_dictionary_id !== 'string' ||
      loc.pronunciation_dictionary_id.trim().length === 0
    ) {
      throw new Error(
        `pronunciationDictionaryLocators[${idx}].pronunciation_dictionary_id must be a non-empty string`,
      );
    }
    if (typeof loc.version_id !== 'string' || loc.version_id.trim().length === 0) {
      throw new Error(
        `pronunciationDictionaryLocators[${idx}].version_id must be a non-empty string`,
      );
    }
    return {
      pronunciation_dictionary_id: loc.pronunciation_dictionary_id.trim(),
      version_id: loc.version_id.trim(),
    };
  });
}

/**
 * Builds a stateless ElevenLabs TTS API request (eleven_v3) with pacing audio-tag injection,
 * optional IPA pronunciation dictionary locators (bypassing text respelling), and discrete stability.
 */
export function buildElevenLabsVoiceRequest(
  options: BuildElevenLabsVoiceRequestOptions,
): BuiltElevenLabsVoiceRequest {
  if (typeof options.voice !== 'string' || options.voice.trim().length === 0) {
    throw new Error('ElevenLabs voice ID (--voice) must be a non-empty string');
  }
  const voice = options.voice.trim();
  const model = (options.model ?? DEFAULT_ELEVENLABS_TTS_MODEL).trim();
  if (!model) {
    throw new Error('ElevenLabs TTS model must be a non-empty string');
  }
  const pacingMode = assertValidOption(
    options.pacingMode ?? 'standard_banter',
    VALID_PACING_MODES,
    'pacingMode',
  );
  const explicitOutputFormat = options.outputFormat !== undefined;
  const outputFormat =
    validateElevenLabsOutputFormat(options.outputFormat) ?? ELEVENLABS_FORMAT_TIERS[0];
  const stability =
    options.stability !== undefined
      ? validateElevenLabsVoiceStability(options.stability, model)
      : model === DEFAULT_ELEVENLABS_TTS_MODEL && pacingMode === 'high_octane'
        ? 0
        : undefined;
  const speed =
    options.speed !== undefined
      ? validateElevenLabsVoiceSpeed(options.speed, model)
      : undefined;
  const voiceTag =
    options.voiceTag !== undefined ? validateElevenLabsVoiceTag(options.voiceTag) : undefined;
  const pronunciationDictionaryLocators = validateElevenLabsDictionaryLocators(
    options.pronunciationDictionaryLocators,
  );

  if (options.actorPrompt !== undefined && options.actorPrompt.trim().length > 0) {
    assertCleanVoiceText(options.actorPrompt, 'actorPrompt');
  }
  if (options.toneInstruction !== undefined && options.toneInstruction.trim().length > 0) {
    assertCleanVoiceText(options.toneInstruction, 'toneInstruction');
  }

  const text = assertCleanVoiceText(options.text, 'text').trim();
  const phoneticRegister = resolvePhoneticRegister({
    voiceProfileId: options.voiceProfileId,
    cultureVoiceId: options.cultureVoiceId,
    explicitRegister: options.phoneticRegister,
  });
  const phoneticHint = buildPhoneticInstructionHint(text, phoneticRegister);
  // Keep clean canon spelling intact when ElevenLabs IPA dictionary locators are active.
  const baseSpokenText =
    pronunciationDictionaryLocators && pronunciationDictionaryLocators.length > 0
      ? text
      : renderSpokenInputText(text, phoneticRegister);
  const spokenText = applyElevenLabsPacingTag(baseSpokenText, pacingMode, model, voiceTag);

  const voiceSettings: { stability?: number; speed?: number } = {
    ...(stability !== undefined ? { stability } : {}),
    ...(speed !== undefined ? { speed } : {}),
  };
  const hasVoiceSettings = Object.keys(voiceSettings).length > 0;

  const baseUrl = `${ELEVENLABS_TEXT_TO_SPEECH_BASE_URL}/${encodeURIComponent(voice)}`;
  const payload = {
    text: spokenText,
    model_id: model,
    ...(pronunciationDictionaryLocators
      ? { pronunciation_dictionary_locators: pronunciationDictionaryLocators }
      : {}),
    ...(hasVoiceSettings ? { voice_settings: voiceSettings } : {}),
  };

  return {
    baseUrl,
    url: `${baseUrl}?output_format=${encodeURIComponent(outputFormat)}`,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    model,
    voice,
    pacingMode,
    outputFormat,
    explicitOutputFormat,
    phoneticRegister,
    phoneticHint,
    baseSpokenText,
    spokenText,
    ...(pronunciationDictionaryLocators ? { pronunciationDictionaryLocators } : {}),
    ...(stability !== undefined ? { stability } : {}),
    ...(speed !== undefined ? { speed } : {}),
    ...(voiceTag !== undefined ? { voiceTag } : {}),
  };
}

interface VoiceQaInspectOptions {
  wordCount?: number;
  pacingMode?: PacingMode;
  allowLongPreview?: boolean;
}

function summarizeVoiceQa(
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

function writeDraftAudioAndQa(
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

function buildElevenLabsPreviewOutName(
  outName: string,
  previewIndex: number,
  detectedFormat?: 'wav' | 'mp3',
): string {
  const ext = path.posix.extname(outName);
  const stem = ext ? outName.slice(0, -ext.length) : outName;
  const targetExt = detectedFormat ? (detectedFormat === 'wav' ? '.wav' : '.mp3') : ext || '.mp3';
  return `${stem}_p${previewIndex}${targetExt}`;
}

function assertSafeSlug(value: unknown, label: string): string {
  if (typeof value !== 'string' || !SAFE_ID_RE.test(value)) {
    throw new Error(`${label} "${String(value)}" must match ${SAFE_ID_RE.source}`);
  }
  return value;
}

function validatePlanGroups(
  rawGroups: unknown,
): { groupMembers: Map<string, Set<string>> } {
  const groupMembers = new Map<string, Set<string>>();

  const addMembers = (groupId: string, rawList: unknown, fieldPath: string): void => {
    if (rawList === undefined) return;
    if (!Array.isArray(rawList)) {
      throw new Error(`${fieldPath} must be an array of voiceProfileId strings`);
    }
    const members = groupMembers.get(groupId);
    for (let i = 0; i < rawList.length; i += 1) {
      const memberId = assertSafeSlug(rawList[i], `${fieldPath}[${i}]`);
      members?.add(memberId);
    }
  };

  if (Array.isArray(rawGroups)) {
    if (rawGroups.length === 0) {
      throw new Error('Audition plan "groups" must not be empty');
    }
    for (let i = 0; i < rawGroups.length; i += 1) {
      const item = rawGroups[i];
      const ctx = `groups[${i}]`;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new Error(`${ctx} must be an object`);
      }
      const groupObj = item as Record<string, unknown>;
      const id = assertSafeSlug(groupObj.id, `${ctx}.id`);
      if (groupMembers.has(id)) {
        throw new Error(`Duplicate group id "${id}" in audition plan`);
      }
      groupMembers.set(id, new Set<string>());
      for (const textKey of ['label', 'description', 'notes']) {
        if (groupObj[textKey] !== undefined) {
          assertCleanVoiceText(groupObj[textKey], `${ctx}.${textKey}`);
        }
      }
      addMembers(
        id,
        groupObj.voiceProfileIds ??
          groupObj.voiceProfiles ??
          groupObj.characters ??
          groupObj.members,
        `${ctx}.voiceProfileIds`,
      );
    }
    return { groupMembers };
  }

  if (rawGroups && typeof rawGroups === 'object') {
    const entries = Object.entries(rawGroups as Record<string, unknown>);
    if (entries.length === 0) {
      throw new Error('Audition plan "groups" must not be empty');
    }
    for (const [rawKey, val] of entries) {
      const groupId = assertSafeSlug(rawKey, `groups key "${rawKey}"`);
      groupMembers.set(groupId, new Set<string>());
      if (Array.isArray(val)) {
        addMembers(groupId, val, `groups["${groupId}"]`);
      } else if (val && typeof val === 'object') {
        const groupObj = val as Record<string, unknown>;
        for (const textKey of ['label', 'description', 'notes']) {
          if (groupObj[textKey] !== undefined) {
            assertCleanVoiceText(groupObj[textKey], `groups["${groupId}"].${textKey}`);
          }
        }
        addMembers(
          groupId,
          groupObj.voiceProfileIds ??
            groupObj.voiceProfiles ??
            groupObj.characters ??
            groupObj.members,
          `groups["${groupId}"].voiceProfileIds`,
        );
      } else {
        throw new Error(`groups["${groupId}"] must be an array or object`);
      }
    }
    return { groupMembers };
  }

  throw new Error('Audition plan must define a non-empty "groups" array or object');
}

function validateCandidateVoiceList<T extends string>(
  rawList: unknown,
  fieldPath: string,
  normalizer: (voice: string) => T,
): T[] {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    throw new Error(`${fieldPath} must be a non-empty array of voice names`);
  }
  const out: T[] = [];
  const seen = new Set<string>();
  for (let j = 0; j < rawList.length; j += 1) {
    const normalized = normalizer(rawList[j] as string);
    if (seen.has(normalized)) {
      throw new Error(`${fieldPath} contains duplicate voice "${normalized}"`);
    }
    seen.add(normalized);
    out.push(normalized);
  }
  return out;
}

/**
 * Strictly validates an AuditionPlan object against schema structure, voice names,
 * phonetic registers, and zero-likeness / zero-em-dash hygiene rules.
 */
export function validateAuditionPlan(rawPlan: unknown): ValidatedAuditionPlan {
  if (!rawPlan || typeof rawPlan !== 'object' || Array.isArray(rawPlan)) {
    throw new Error('Audition plan must be a JSON object');
  }
  const obj = rawPlan as Record<string, unknown>;

  if (typeof obj.schemaVersion !== 'string' || obj.schemaVersion.trim().length === 0) {
    throw new Error('Audition plan "schemaVersion" must be a non-empty string');
  }
  if (obj.title !== undefined) {
    assertCleanVoiceText(obj.title, 'title');
  }
  if (obj.description !== undefined) {
    assertCleanVoiceText(obj.description, 'description');
  }

  const { groupMembers } = validatePlanGroups(obj.groups);

  if (!Array.isArray(obj.characters) || obj.characters.length === 0) {
    throw new Error('Audition plan "characters" must be a non-empty array');
  }

  const seenProfileIds = new Set<string>();
  const characters: AuditionPlanCharacter[] = [];

  for (let i = 0; i < obj.characters.length; i += 1) {
    const rawChar = obj.characters[i];
    const ctx = `characters[${i}]`;
    if (!rawChar || typeof rawChar !== 'object' || Array.isArray(rawChar)) {
      throw new Error(`${ctx} must be an object`);
    }
    const ch = rawChar as Record<string, unknown>;

    const voiceProfileId = assertSafeSlug(ch.voiceProfileId, `${ctx}.voiceProfileId`);
    if (seenProfileIds.has(voiceProfileId)) {
      throw new Error(`Duplicate voiceProfileId "${voiceProfileId}" in audition plan`);
    }
    seenProfileIds.add(voiceProfileId);

    const characterName = assertCleanVoiceText(ch.characterName, `${ctx}.characterName`).trim();
    const cultureVoiceId = assertCleanVoiceText(ch.cultureVoiceId, `${ctx}.cultureVoiceId`).trim();
    const actorPrompt = assertCleanVoiceText(ch.actorPrompt, `${ctx}.actorPrompt`).trim();

    if (typeof ch.phoneticRegister !== 'string') {
      throw new Error(
        `${ctx}.phoneticRegister must be one of ${VALID_PHONETIC_REGISTERS.join(', ')}`,
      );
    }
    const phoneticRegister = assertValidOption(
      ch.phoneticRegister,
      VALID_PHONETIC_REGISTERS,
      `${ctx}.phoneticRegister`,
    );

    if (ch.groupId !== undefined && ch.group !== undefined && ch.groupId !== ch.group) {
      throw new Error(`${ctx}: conflicting groupId "${String(ch.groupId)}" and group "${String(ch.group)}"`);
    }
    const rawGroupId = ch.groupId ?? ch.group;
    let groupId: string | undefined;
    if (rawGroupId !== undefined) {
      groupId = assertSafeSlug(rawGroupId, `${ctx}.groupId`);
      if (!groupMembers.has(groupId)) {
        throw new Error(`${ctx}.groupId "${groupId}" is not declared in audition plan "groups"`);
      }
      groupMembers.get(groupId)?.add(voiceProfileId);
    }

    if (!ch.candidates || typeof ch.candidates !== 'object' || Array.isArray(ch.candidates)) {
      throw new Error(`${ctx}.candidates must be an object with an openai array`);
    }
    const candObj = ch.candidates as Record<string, unknown>;
    if (!Array.isArray(candObj.openai) || candObj.openai.length === 0) {
      throw new Error(`${ctx}.candidates.openai must be a non-empty array of OpenAI voice names`);
    }

    const openaiCandidates = validateCandidateVoiceList(
      candObj.openai,
      `${ctx}.candidates.openai`,
      normalizeOpenAiVoice,
    );

    let openrouterCandidates: GptAudioVoice[] | undefined;
    if (candObj.openrouter !== undefined) {
      openrouterCandidates = validateCandidateVoiceList(
        candObj.openrouter,
        `${ctx}.candidates.openrouter`,
        normalizeGptAudioVoice,
      );
    }

    if (!Array.isArray(ch.lines) || ch.lines.length === 0) {
      throw new Error(`${ctx}.lines must be a non-empty array`);
    }

    const seenLineIds = new Set<string>();
    const lines: AuditionPlanLine[] = [];
    for (let k = 0; k < ch.lines.length; k += 1) {
      const rawLine = ch.lines[k];
      const lineCtx = `${ctx}.lines[${k}]`;
      if (!rawLine || typeof rawLine !== 'object' || Array.isArray(rawLine)) {
        throw new Error(`${lineCtx} must be an object`);
      }
      const lineObj = rawLine as Record<string, unknown>;
      const lineId = assertSafeSlug(lineObj.id, `${lineCtx}.id`);
      if (seenLineIds.has(lineId)) {
        throw new Error(`${ctx}: duplicate line id "${lineId}"`);
      }
      seenLineIds.add(lineId);

      const label = assertCleanVoiceText(lineObj.label, `${lineCtx}.label`).trim();
      const text = assertCleanVoiceText(lineObj.text, `${lineCtx}.text`).trim();
      const toneInstruction = assertCleanVoiceText(
        lineObj.toneInstruction,
        `${lineCtx}.toneInstruction`,
      ).trim();

      let lineRegister: PhoneticRegister | undefined;
      if (lineObj.phoneticRegister !== undefined) {
        if (typeof lineObj.phoneticRegister !== 'string') {
          throw new Error(
            `${lineCtx}.phoneticRegister must be one of ${VALID_PHONETIC_REGISTERS.join(', ')}`,
          );
        }
        lineRegister = assertValidOption(
          lineObj.phoneticRegister,
          VALID_PHONETIC_REGISTERS,
          `${lineCtx}.phoneticRegister`,
        );
      }

      lines.push({
        id: lineId,
        label,
        text,
        toneInstruction,
        ...(lineRegister !== undefined ? { phoneticRegister: lineRegister } : {}),
      });
    }

    characters.push({
      voiceProfileId,
      characterName,
      ...(groupId !== undefined ? { groupId } : {}),
      cultureVoiceId,
      phoneticRegister,
      actorPrompt,
      candidates: {
        openai: openaiCandidates,
        ...(openrouterCandidates !== undefined ? { openrouter: openrouterCandidates } : {}),
      },
      lines,
    });
  }

  for (const [groupId, memberSet] of groupMembers.entries()) {
    for (const memberId of memberSet) {
      if (!seenProfileIds.has(memberId)) {
        throw new Error(
          `Audition plan group "${groupId}" references undeclared voiceProfileId "${memberId}"`,
        );
      }
    }
  }

  return {
    plan: {
      schemaVersion: obj.schemaVersion.trim(),
      ...(typeof obj.title === 'string' ? { title: obj.title.trim() } : {}),
      ...(typeof obj.description === 'string' ? { description: obj.description.trim() } : {}),
      groups: obj.groups,
      characters,
    },
    groupMembers,
  };
}

async function requestJsonChecked(
  method: 'GET' | 'POST' | 'DELETE',
  url: string,
  headers: Record<string, string>,
  body: string | undefined,
  apiKey: string,
  providerLabel: string,
  fetchImpl: typeof fetch,
): Promise<Response> {
  let response: Response;
  try {
    response = await fetchImpl(url, {
      method,
      headers,
      ...(body !== undefined ? { body } : {}),
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(`${providerLabel} request failed: ${sanitizeErrorSnippet(rawMsg, apiKey)}`);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const snippet = sanitizeErrorSnippet(errText, apiKey);
    throw new Error(
      `${providerLabel} API failed: HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
    );
  }

  return response;
}

async function postJsonChecked(
  url: string,
  headers: Record<string, string>,
  body: string,
  apiKey: string,
  providerLabel: string,
  fetchImpl: typeof fetch,
): Promise<Response> {
  return requestJsonChecked('POST', url, headers, body, apiKey, providerLabel, fetchImpl);
}

interface VoicePostProcessPassOptions {
  tempo?: number;
  maxPauseSec?: number;
  env?: Record<string, string | undefined>;
  execFfmpegImpl?: FfmpegVoiceExecImpl;
}

function formatPostProcessMetaFields(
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

async function executeOpenAiVoiceLive(
  req: BuiltOpenAiVoiceRequest,
  outputPath: string,
  apiKey: string,
  fetchImpl: typeof fetch,
  postProcess?: VoicePostProcessPassOptions,
): Promise<RenderVoiceLiveResult> {
  const response = await postJsonChecked(
    req.url,
    {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    req.body,
    apiKey,
    'OpenAI voice',
    fetchImpl,
  );

  const wavBuffer = Buffer.from(await response.arrayBuffer());
  if (wavBuffer.byteLength === 0) {
    throw new Error('OpenAI voice API returned empty audio payload (0 bytes)');
  }

  const detectedRaw = detectAudioFormat(wavBuffer);
  const processed = postProcessVoiceAudioBuffer({
    audioBuffer: wavBuffer,
    detectedFormat: detectedRaw === 'unknown' ? 'wav' : detectedRaw,
    tempo: postProcess?.tempo,
    maxPauseSec: postProcess?.maxPauseSec,
    env: postProcess?.env,
    execFfmpegImpl: postProcess?.execFfmpegImpl,
  });
  const finalOutputPath =
    processed.filtersApplied.length > 0
      ? normalizeOutputPathExtension(outputPath, 'wav')
      : outputPath;
  const { sha256, bytes, qa } = writeDraftAudioAndQa(finalOutputPath, processed.buffer);

  return {
    mode: 'live',
    written: true,
    provider: 'openai',
    voice: req.voice,
    model: req.model,
    endpoint: req.url,
    phoneticRegister: req.phoneticRegister,
    phoneticHint: req.phoneticHint,
    spokenText: req.spokenText,
    ...formatPostProcessMetaFields(
      postProcess?.tempo,
      postProcess?.maxPauseSec,
      processed.filtersApplied,
    ),
    instructionsChars: req.instructions.length,
    textChars: req.spokenText.length,
    outputPath: finalOutputPath,
    sha256,
    bytes,
    qa,
  };
}

async function executeOpenRouterVoiceLive(
  req: BuiltOpenRouterVoiceRequest,
  outputPath: string,
  apiKey: string,
  fetchImpl: typeof fetch,
  postProcess?: VoicePostProcessPassOptions,
): Promise<RenderVoiceLiveResult> {
  const response = await postJsonChecked(
    req.url,
    {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'Stargate SG-2 Voice Director',
    },
    req.body,
    apiKey,
    'OpenRouter voice',
    fetchImpl,
  );

  const rawBody = await response.text();
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  const isSse =
    contentType.includes('text/event-stream') || /^(:|data:)/m.test(rawBody.trimStart());

  let extracted;
  try {
    extracted = isSse
      ? extractAudioFromOpenRouterSseStream(rawBody)
      : extractAudioFromOpenRouterResponse(JSON.parse(rawBody) as unknown);
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(sanitizeErrorSnippet(rawMsg, apiKey));
  }

  let rawAudio: Buffer;
  if (extracted.audioBuffer) {
    rawAudio = extracted.audioBuffer;
  } else if (extracted.audioUrl) {
    const downloadResponse = await fetchImpl(extracted.audioUrl);
    if (!downloadResponse.ok) {
      throw new Error(
        `Failed downloading OpenRouter generated voice audio: HTTP ${downloadResponse.status}`,
      );
    }
    rawAudio = Buffer.from(await downloadResponse.arrayBuffer());
  } else {
    throw new Error('OpenRouter voice response missing audio data or URL');
  }

  if (rawAudio.byteLength === 0) {
    throw new Error('OpenRouter voice API returned empty audio payload (0 bytes)');
  }

  const detectedRaw = detectAudioFormat(rawAudio);
  const wavBuffer = detectedRaw === 'unknown' ? wrapPcm16LeToWav(rawAudio, 24000, 1) : rawAudio;
  const processed = postProcessVoiceAudioBuffer({
    audioBuffer: wavBuffer,
    detectedFormat: detectedRaw === 'unknown' ? 'wav' : detectedRaw,
    tempo: postProcess?.tempo,
    maxPauseSec: postProcess?.maxPauseSec,
    env: postProcess?.env,
    execFfmpegImpl: postProcess?.execFfmpegImpl,
  });
  const finalOutputPath =
    processed.filtersApplied.length > 0
      ? normalizeOutputPathExtension(outputPath, 'wav')
      : outputPath;
  const { sha256, bytes, qa } = writeDraftAudioAndQa(finalOutputPath, processed.buffer);

  return {
    mode: 'live',
    written: true,
    provider: 'openrouter',
    voice: req.voice,
    model: req.model,
    endpoint: req.url,
    phoneticRegister: req.phoneticRegister,
    phoneticHint: req.phoneticHint,
    spokenText: req.spokenText,
    ...formatPostProcessMetaFields(
      postProcess?.tempo,
      postProcess?.maxPauseSec,
      processed.filtersApplied,
    ),
    instructionsChars: req.instructions.length,
    textChars: req.spokenText.length,
    outputPath: finalOutputPath,
    sha256,
    bytes,
    qa,
    ...(extracted.assistantText ? { transcript: extracted.assistantText } : {}),
  };
}

interface RawElevenLabsPreview {
  audio_base_64?: unknown;
  generated_voice_id?: unknown;
  media_type?: unknown;
  duration_secs?: unknown;
}

async function fetchElevenLabsWithFormatNegotiation(options: {
  baseUrl: string;
  candidateFormats: readonly string[];
  apiKey: string;
  body: string;
  accept: string;
  providerLabel: string;
  fetchImpl: typeof fetch;
}): Promise<{ response: Response; outputFormat: string; endpoint: string }> {
  const { baseUrl, candidateFormats, apiKey, body, accept, providerLabel, fetchImpl } = options;

  for (let i = 0; i < candidateFormats.length; i += 1) {
    const format = candidateFormats[i];
    const endpoint = `${baseUrl}?output_format=${encodeURIComponent(format)}`;
    let response: Response;
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: accept,
        },
        body,
      });
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      throw new Error(`${providerLabel} request failed: ${sanitizeErrorSnippet(rawMsg, apiKey)}`);
    }

    if (response.ok) {
      return { response, outputFormat: format, endpoint };
    }

    const errText = await response.text().catch(() => '');
    const hasNextTier = i < candidateFormats.length - 1;
    const shouldFallback =
      hasNextTier &&
      (response.status === 400 || response.status === 403) &&
      ELEVENLABS_FORMAT_FALLBACK_RE.test(errText);

    if (shouldFallback) {
      continue;
    }

    const snippet = sanitizeErrorSnippet(errText, apiKey);
    throw new Error(
      `${providerLabel} API failed: HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
    );
  }

  throw new Error(`${providerLabel} API failed: no output formats succeeded`);
}

async function executeElevenLabsVoiceDesignLive(
  req: BuiltElevenLabsVoiceDesignRequest,
  vaultDir: string,
  outName: string,
  voiceOpt: string | undefined,
  pacingMode: PacingMode | undefined,
  apiKey: string,
  fetchImpl: typeof fetch,
  postProcess?: VoicePostProcessPassOptions,
): Promise<RenderVoiceLiveResult> {
  const candidateFormats = req.explicitOutputFormat
    ? [req.outputFormat]
    : [...ELEVENLABS_FORMAT_TIERS];
  const {
    response,
    outputFormat: negotiatedFormat,
    endpoint,
  } = await fetchElevenLabsWithFormatNegotiation({
    baseUrl: req.baseUrl,
    candidateFormats,
    apiKey,
    body: req.body,
    accept: 'application/json',
    providerLabel: 'ElevenLabs Voice Design',
    fetchImpl,
  });

  let payload: { previews?: RawElevenLabsPreview[] };
  try {
    payload = (await response.json()) as { previews?: RawElevenLabsPreview[] };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `ElevenLabs Voice Design API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    !Array.isArray(payload.previews) ||
    payload.previews.length === 0
  ) {
    throw new Error('ElevenLabs Voice Design API response missing non-empty "previews" array');
  }

  const wordCount = countSpokenWords(req.spokenText);
  const previews: ElevenLabsVoicePreviewResult[] = [];
  let appliedFilters: string[] = [];
  for (let i = 0; i < payload.previews.length; i += 1) {
    const item = payload.previews[i];
    const previewIndex = i + 1;
    if (!item || typeof item !== 'object') {
      throw new Error(`ElevenLabs Voice Design preview ${previewIndex} must be an object`);
    }
    if (typeof item.audio_base_64 !== 'string' || item.audio_base_64.trim().length === 0) {
      throw new Error(
        `ElevenLabs Voice Design preview ${previewIndex} missing non-empty audio_base_64`,
      );
    }
    if (
      typeof item.generated_voice_id !== 'string' ||
      item.generated_voice_id.trim().length === 0
    ) {
      throw new Error(
        `ElevenLabs Voice Design preview ${previewIndex} missing non-empty generated_voice_id`,
      );
    }

    const strippedB64 = item.audio_base_64
      .replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, '')
      .replace(/\s+/g, '');
    const rawBuf = Buffer.from(strippedB64, 'base64');
    if (rawBuf.byteLength === 0) {
      throw new Error(`ElevenLabs Voice Design preview ${previewIndex} decoded to 0 bytes`);
    }

    const normalized = normalizeElevenLabsAudioBuffer(rawBuf, negotiatedFormat);
    const processed = postProcessVoiceAudioBuffer({
      audioBuffer: normalized.buffer,
      detectedFormat: normalized.detectedFormat,
      tempo: postProcess?.tempo,
      maxPauseSec: postProcess?.maxPauseSec,
      env: postProcess?.env,
      execFfmpegImpl: postProcess?.execFfmpegImpl,
    });
    appliedFilters = processed.filtersApplied;
    const finalFormat = processed.detectedFormat as 'wav' | 'mp3';
    const previewRelOut = buildElevenLabsPreviewOutName(outName, previewIndex, finalFormat);
    const previewOutputPath = resolveDraftOutputPath(vaultDir, previewRelOut);
    const { sha256, bytes, qa } = writeDraftAudioAndQa(previewOutputPath, processed.buffer, {
      allowLongPreview: true,
      wordCount,
      ...(pacingMode !== undefined ? { pacingMode } : {}),
    });

    previews.push({
      previewIndex,
      generatedVoiceId: item.generated_voice_id.trim(),
      outputPath: previewOutputPath,
      sha256,
      bytes,
      detectedFormat: finalFormat,
      qa,
    });
  }

  const primary = previews[0];
  return {
    mode: 'live',
    written: true,
    provider: 'elevenlabs-design',
    ...(voiceOpt ? { voice: voiceOpt } : {}),
    model: req.model,
    endpoint,
    phoneticRegister: req.phoneticRegister,
    phoneticHint: req.phoneticHint,
    spokenText: req.spokenText,
    ...(pacingMode !== undefined ? { pacingMode } : {}),
    outputFormat: negotiatedFormat,
    ...formatPostProcessMetaFields(postProcess?.tempo, postProcess?.maxPauseSec, appliedFilters),
    detectedFormat: primary.detectedFormat,
    instructionsChars: req.voiceDescription.length,
    textChars: req.spokenText.length,
    outputPath: primary.outputPath,
    sha256: primary.sha256,
    bytes: primary.bytes,
    qa: primary.qa,
    previews,
  };
}

async function executeElevenLabsVoiceLive(
  req: BuiltElevenLabsVoiceRequest,
  vaultDir: string,
  outName: string,
  apiKey: string,
  fetchImpl: typeof fetch,
  postProcess?: VoicePostProcessPassOptions,
): Promise<RenderVoiceLiveResult> {
  const candidateFormats = req.explicitOutputFormat
    ? [req.outputFormat]
    : [...ELEVENLABS_FORMAT_TIERS];
  const {
    response,
    outputFormat: negotiatedFormat,
    endpoint,
  } = await fetchElevenLabsWithFormatNegotiation({
    baseUrl: req.baseUrl,
    candidateFormats,
    apiKey,
    body: req.body,
    accept: 'audio/mpeg, audio/wav, audio/*, application/json',
    providerLabel: 'ElevenLabs voice',
    fetchImpl,
  });

  const rawAudio = Buffer.from(await response.arrayBuffer());
  if (rawAudio.byteLength === 0) {
    throw new Error('ElevenLabs voice API returned empty audio payload (0 bytes)');
  }

  const normalized = normalizeElevenLabsAudioBuffer(rawAudio, negotiatedFormat);
  const processed = postProcessVoiceAudioBuffer({
    audioBuffer: normalized.buffer,
    detectedFormat: normalized.detectedFormat,
    tempo: postProcess?.tempo,
    maxPauseSec: postProcess?.maxPauseSec,
    env: postProcess?.env,
    execFfmpegImpl: postProcess?.execFfmpegImpl,
  });
  const finalFormat = processed.detectedFormat as 'wav' | 'mp3';
  const normalizedRelOut = normalizeOutputPathExtension(outName, finalFormat);
  const finalOutputPath = resolveDraftOutputPath(vaultDir, normalizedRelOut);
  const { sha256, bytes, qa } = writeDraftAudioAndQa(finalOutputPath, processed.buffer, {
    wordCount: countSpokenWords(req.baseSpokenText),
    pacingMode: req.pacingMode,
  });

  return {
    mode: 'live',
    written: true,
    provider: 'elevenlabs',
    voice: req.voice,
    model: req.model,
    endpoint,
    phoneticRegister: req.phoneticRegister,
    phoneticHint: req.phoneticHint,
    spokenText: req.spokenText,
    pacingMode: req.pacingMode,
    outputFormat: negotiatedFormat,
    ...(req.pronunciationDictionaryLocators
      ? { pronunciationDictionaryLocators: req.pronunciationDictionaryLocators }
      : {}),
    ...(req.stability !== undefined ? { stability: req.stability } : {}),
    ...(req.speed !== undefined ? { speed: req.speed } : {}),
    ...(req.voiceTag !== undefined ? { voiceTag: req.voiceTag } : {}),
    ...formatPostProcessMetaFields(
      postProcess?.tempo,
      postProcess?.maxPauseSec,
      processed.filtersApplied,
    ),
    detectedFormat: finalFormat,
    instructionsChars: 0,
    textChars: req.spokenText.length,
    outputPath: finalOutputPath,
    sha256,
    bytes,
    qa,
  };
}

function isArchivedElevenLabsDictionary(entry: Record<string, unknown>): boolean {
  if (entry.archived === true) return true;
  const archivedAt = entry.archived_time_unix;
  return archivedAt !== undefined && archivedAt !== null;
}

function buildPlannedElevenLabsDictionaries(): ElevenLabsDictionaryPlannedPayload[] {
  return ELEVENLABS_DICTIONARY_REGISTER_ORDER.map((register) => ({
    register,
    name: ELEVENLABS_DICTIONARY_NAMES[register],
    description: ELEVENLABS_DICTIONARY_DESCRIPTIONS[register],
    rules: buildSg2PronunciationDictionaryRules(register),
  }));
}

function loadAutoDiscoveredElevenLabsDictionaryLocators(
  vaultDir: string,
  phoneticRegister: PhoneticRegister,
): ElevenLabsDictionaryLocator[] | undefined {
  const registryPath = resolveDraftOutputPath(vaultDir, DEFAULT_ELEVENLABS_DICTIONARIES_PATH);
  if (!fs.existsSync(registryPath)) {
    return undefined;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(registryPath, 'utf8')) as unknown;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Invalid ElevenLabs dictionaries registry at "${registryPath}": ${msg}`);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(
      `Invalid ElevenLabs dictionaries registry at "${registryPath}": expected a JSON object`,
    );
  }

  const entry = (parsed as Record<string, unknown>)[phoneticRegister];
  if (entry === undefined || entry === null) {
    return undefined;
  }
  if (typeof entry !== 'object' || Array.isArray(entry)) {
    throw new Error(
      `Invalid ElevenLabs dictionaries entry for "${phoneticRegister}" in "${registryPath}"`,
    );
  }

  const obj = entry as Record<string, unknown>;
  if (
    typeof obj.pronunciation_dictionary_id !== 'string' ||
    obj.pronunciation_dictionary_id.trim().length === 0 ||
    typeof obj.version_id !== 'string' ||
    obj.version_id.trim().length === 0
  ) {
    throw new Error(
      `Invalid ElevenLabs dictionaries entry for "${phoneticRegister}" in "${registryPath}": missing pronunciation_dictionary_id or version_id`,
    );
  }

  return [
    {
      pronunciation_dictionary_id: obj.pronunciation_dictionary_id.trim(),
      version_id: obj.version_id.trim(),
    },
  ];
}

async function parseElevenLabsDictionaryVersionResponse(
  res: Response,
  apiKey: string,
  label: string,
  dictionaryName: string,
): Promise<{ id: string; versionId: string }> {
  let data: { id?: unknown; version_id?: unknown };
  try {
    data = (await res.json()) as { id?: unknown; version_id?: unknown };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `${label} API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (
    !data ||
    typeof data.id !== 'string' ||
    data.id.trim().length === 0 ||
    typeof data.version_id !== 'string' ||
    data.version_id.trim().length === 0
  ) {
    throw new Error(
      `${label} API response missing "id" or "version_id" for "${dictionaryName}"`,
    );
  }

  return {
    id: data.id.trim(),
    versionId: data.version_id.trim(),
  };
}

/**
 * Syncs both SG-2 IPA pronunciation dictionaries (`sg2_colloquial_military`, `sg2_scholarly_native`)
 * with ElevenLabs and writes `.sg2-vault/drafts/elevenlabs-dictionaries.json`.
 * Defaults to live=false (dry-run returning planned payloads with zero network calls or writes).
 */
export async function syncElevenLabsPronunciationDictionaries(
  options: SyncElevenLabsDictionariesOptions = {},
): Promise<SyncElevenLabsDictionariesResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const outputPath = resolveDraftOutputPath(
    vaultDir,
    options.outPath ?? DEFAULT_ELEVENLABS_DICTIONARIES_PATH,
  );
  const live = Boolean(options.live);
  const config = resolveElevenLabsVoiceConfig({
    rootDir,
    env: options.env,
    live,
  });
  const payloads = buildPlannedElevenLabsDictionaries();

  if (!live) {
    return {
      mode: 'dry-run',
      synced: false,
      provider: 'elevenlabs',
      listEndpoint: ELEVENLABS_DICTIONARIES_URL,
      createEndpoint: ELEVENLABS_ADD_DICTIONARY_URL,
      outputPath,
      payloads,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }
  const fetchImpl = options.fetchImpl ?? fetch;

  const targetNames = new Set(payloads.map((p) => p.name));
  const existingByName = new Map<string, { id: string; versionId: string }>();
  let cursor: string | undefined;

  for (let page = 0; page < 20; page += 1) {
    const listUrl = cursor
      ? `${ELEVENLABS_DICTIONARIES_URL}?cursor=${encodeURIComponent(cursor)}`
      : ELEVENLABS_DICTIONARIES_URL;
    const listRes = await requestJsonChecked(
      'GET',
      listUrl,
      {
        'xi-api-key': apiKey,
        Accept: 'application/json',
      },
      undefined,
      apiKey,
      'ElevenLabs Pronunciation Dictionaries',
      fetchImpl,
    );

    let listData: {
      pronunciation_dictionaries?: unknown;
      has_more?: unknown;
      next_cursor?: unknown;
    };
    try {
      listData = (await listRes.json()) as typeof listData;
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      throw new Error(
        `ElevenLabs Pronunciation Dictionaries API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
      );
    }

    if (
      !listData ||
      typeof listData !== 'object' ||
      !Array.isArray(listData.pronunciation_dictionaries)
    ) {
      throw new Error(
        'ElevenLabs Pronunciation Dictionaries API response missing "pronunciation_dictionaries" array',
      );
    }

    for (const rawEntry of listData.pronunciation_dictionaries) {
      if (!rawEntry || typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
        continue;
      }
      const entry = rawEntry as Record<string, unknown>;
      if (isArchivedElevenLabsDictionary(entry)) {
        continue;
      }
      if (typeof entry.name !== 'string' || !targetNames.has(entry.name)) {
        continue;
      }
      if (existingByName.has(entry.name)) {
        continue;
      }
      if (
        typeof entry.id === 'string' &&
        entry.id.trim().length > 0 &&
        typeof entry.latest_version_id === 'string' &&
        entry.latest_version_id.trim().length > 0
      ) {
        existingByName.set(entry.name, {
          id: entry.id.trim(),
          versionId: entry.latest_version_id.trim(),
        });
      }
    }

    if (
      existingByName.size === targetNames.size ||
      listData.has_more !== true ||
      typeof listData.next_cursor !== 'string' ||
      listData.next_cursor.trim().length === 0
    ) {
      break;
    }
    cursor = listData.next_cursor.trim();
  }

  const dictionaries = {} as ElevenLabsDictionariesRegistry;
  const actions = {} as Record<PhoneticRegister, 'updated' | 'created'>;

  for (const planned of payloads) {
    const existing = existingByName.get(planned.name);
    if (existing) {
      const setRulesUrl = `${ELEVENLABS_DICTIONARIES_URL}/${encodeURIComponent(existing.id)}/set-rules`;
      const updateRes = await requestJsonChecked(
        'POST',
        setRulesUrl,
        {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        JSON.stringify({
          rules: planned.rules,
        }),
        apiKey,
        'ElevenLabs Pronunciation Dictionary Set Rules',
        fetchImpl,
      );

      const updated = await parseElevenLabsDictionaryVersionResponse(
        updateRes,
        apiKey,
        'ElevenLabs Pronunciation Dictionary Set Rules',
        planned.name,
      );

      dictionaries[planned.register] = {
        pronunciation_dictionary_id: updated.id,
        version_id: updated.versionId,
        name: planned.name,
      };
      actions[planned.register] = 'updated';
      continue;
    }

    const createRes = await requestJsonChecked(
      'POST',
      ELEVENLABS_ADD_DICTIONARY_URL,
      {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      JSON.stringify({
        name: planned.name,
        description: planned.description,
        rules: planned.rules,
      }),
      apiKey,
      'ElevenLabs Pronunciation Dictionary Create',
      fetchImpl,
    );

    const created = await parseElevenLabsDictionaryVersionResponse(
      createRes,
      apiKey,
      'ElevenLabs Pronunciation Dictionary Create',
      planned.name,
    );

    dictionaries[planned.register] = {
      pronunciation_dictionary_id: created.id,
      version_id: created.versionId,
      name: planned.name,
    };
    actions[planned.register] = 'created';
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(dictionaries, null, 2)}\n`, 'utf8');

  return {
    mode: 'live',
    synced: true,
    provider: 'elevenlabs',
    listEndpoint: ELEVENLABS_DICTIONARIES_URL,
    createEndpoint: ELEVENLABS_ADD_DICTIONARY_URL,
    outputPath,
    dictionaries,
    actions,
  };
}

/**
 * Promotes an ElevenLabs Voice Design preview (generated_voice_id) into a persistent voice
 * via POST https://api.elevenlabs.io/v1/text-to-voice. Defaults to live=false (dry-run).
 */
export async function saveElevenLabsDesignedVoice(
  options: SaveElevenLabsVoiceOptions,
): Promise<SaveElevenLabsVoiceResult> {
  if (typeof options.generatedVoiceId !== 'string' || options.generatedVoiceId.trim().length === 0) {
    throw new Error('generatedVoiceId must be a non-empty string');
  }
  const generatedVoiceId = options.generatedVoiceId.trim();
  const voiceName = assertCleanVoiceText(options.voiceName, 'voiceName').trim();
  const voiceDescription = assertCleanVoiceText(
    options.voiceDescription,
    'voiceDescription',
  ).trim();

  const rootDir = options.rootDir ?? process.cwd();
  const live = Boolean(options.live);
  const config = resolveElevenLabsVoiceConfig({
    rootDir,
    env: options.env,
    live,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      saved: false,
      provider: 'elevenlabs',
      endpoint: ELEVENLABS_SAVE_VOICE_URL,
      generatedVoiceId,
      voiceName,
      voiceDescriptionChars: voiceDescription.length,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }

  const payload = {
    voice_name: voiceName,
    voice_description: voiceDescription,
    generated_voice_id: generatedVoiceId,
  };

  const response = await postJsonChecked(
    ELEVENLABS_SAVE_VOICE_URL,
    {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    JSON.stringify(payload),
    apiKey,
    'ElevenLabs Voice Save',
    options.fetchImpl ?? fetch,
  );

  let data: { voice_id?: unknown; name?: unknown };
  try {
    data = (await response.json()) as { voice_id?: unknown; name?: unknown };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `ElevenLabs Voice Save API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (!data || typeof data.voice_id !== 'string' || data.voice_id.trim().length === 0) {
    throw new Error('ElevenLabs Voice Save API response missing non-empty "voice_id"');
  }

  const savedName =
    typeof data.name === 'string' && data.name.trim().length > 0 ? data.name.trim() : voiceName;

  return {
    mode: 'live',
    saved: true,
    provider: 'elevenlabs',
    endpoint: ELEVENLABS_SAVE_VOICE_URL,
    generatedVoiceId,
    voiceId: data.voice_id.trim(),
    name: savedName,
  };
}

/**
 * Deletes an ElevenLabs voice by ID via DELETE https://api.elevenlabs.io/v1/voices/{voiceId}.
 * Defaults to live=false (credential-free dry-run with zero network calls).
 */
export async function deleteElevenLabsVoice(
  options: DeleteElevenLabsVoiceOptions,
): Promise<DeleteElevenLabsVoiceResult> {
  if (typeof options.voiceId !== 'string' || options.voiceId.trim().length === 0) {
    throw new Error('voiceId must be a non-empty string');
  }
  const voiceId = options.voiceId.trim();
  const endpoint = `${ELEVENLABS_VOICES_BASE_URL}/${encodeURIComponent(voiceId)}`;

  const rootDir = options.rootDir ?? process.cwd();
  const live = Boolean(options.live);
  const config = resolveElevenLabsVoiceConfig({
    rootDir,
    env: options.env,
    live,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      deleted: false,
      provider: 'elevenlabs',
      endpoint,
      voiceId,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }

  const response = await requestJsonChecked(
    'DELETE',
    endpoint,
    {
      'xi-api-key': apiKey,
      Accept: 'application/json',
    },
    undefined,
    apiKey,
    'ElevenLabs Voice Delete',
    options.fetchImpl ?? fetch,
  );

  let status = 'ok';
  const rawBody = await response.text();
  if (rawBody.trim().length > 0) {
    let data: { status?: unknown };
    try {
      data = JSON.parse(rawBody) as { status?: unknown };
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      throw new Error(
        `ElevenLabs Voice Delete API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
      );
    }
    if (data && typeof data.status === 'string' && data.status.trim().length > 0) {
      status = data.status.trim();
    }
  }

  return {
    mode: 'live',
    deleted: true,
    provider: 'elevenlabs',
    endpoint,
    voiceId,
    status,
  };
}

/**
 * Imports a public voice from the ElevenLabs Shared Voice Library into the user's account via
 * optional GET /v1/shared-voices?search=<voiceId> lookup + POST /v1/voices/add/{owner}/{voiceId}.
 * Defaults to live=false (credential-free dry-run with zero network calls).
 */
export async function addElevenLabsSharedVoice(
  options: AddElevenLabsSharedVoiceOptions,
): Promise<AddElevenLabsSharedVoiceResult> {
  const voiceId = typeof options.voiceId === 'string' ? options.voiceId.trim() : '';
  assertSafeSlug(voiceId, 'voiceId');

  const voiceName = assertCleanVoiceText(options.voiceName, 'voiceName').trim();
  const publicOwnerId =
    options.publicOwnerId !== undefined
      ? assertSafeSlug(
          typeof options.publicOwnerId === 'string'
            ? options.publicOwnerId.trim()
            : options.publicOwnerId,
          'publicOwnerId',
        )
      : undefined;

  const lookupEndpoint = `${ELEVENLABS_SHARED_VOICES_URL}?search=${encodeURIComponent(voiceId)}`;
  const addEndpoint = publicOwnerId
    ? `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/${encodeURIComponent(publicOwnerId)}/${encodeURIComponent(voiceId)}`
    : `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/{publicOwnerId}/${encodeURIComponent(voiceId)}`;

  const rootDir = options.rootDir ?? process.cwd();
  const live = Boolean(options.live);
  const config = resolveElevenLabsVoiceConfig({
    rootDir,
    env: options.env,
    live,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      added: false,
      provider: 'elevenlabs',
      sharedVoiceId: voiceId,
      publicOwnerId: publicOwnerId ?? null,
      name: voiceName,
      lookupEndpoint,
      addEndpoint,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }
  const fetchImpl = options.fetchImpl ?? fetch;

  let resolvedOwnerId = publicOwnerId;
  if (!resolvedOwnerId) {
    const searchRes = await requestJsonChecked(
      'GET',
      lookupEndpoint,
      {
        'xi-api-key': apiKey,
        Accept: 'application/json',
      },
      undefined,
      apiKey,
      'ElevenLabs Shared Voices',
      fetchImpl,
    );

    let searchData: { voices?: unknown };
    try {
      searchData = (await searchRes.json()) as { voices?: unknown };
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      throw new Error(
        `ElevenLabs Shared Voices API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
      );
    }

    if (!searchData || typeof searchData !== 'object' || !Array.isArray(searchData.voices)) {
      throw new Error('ElevenLabs Shared Voices API response missing "voices" array');
    }

    const matched = searchData.voices.find(
      (entry) =>
        entry &&
        typeof entry === 'object' &&
        (entry as Record<string, unknown>).voice_id === voiceId,
    ) as Record<string, unknown> | undefined;

    if (
      !matched ||
      typeof matched.public_owner_id !== 'string' ||
      matched.public_owner_id.trim().length === 0
    ) {
      throw new Error(
        `ElevenLabs shared voice "${voiceId}" not found or missing public_owner_id`,
      );
    }
    resolvedOwnerId = matched.public_owner_id.trim();
  }

  const resolvedAddEndpoint = `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/${encodeURIComponent(resolvedOwnerId)}/${encodeURIComponent(voiceId)}`;
  const addRes = await postJsonChecked(
    resolvedAddEndpoint,
    {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    JSON.stringify({ new_name: voiceName }),
    apiKey,
    'ElevenLabs Add Shared Voice',
    fetchImpl,
  );

  let respJson: { voice_id?: unknown };
  try {
    respJson = (await addRes.json()) as { voice_id?: unknown };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `ElevenLabs Add Shared Voice API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (!respJson || typeof respJson.voice_id !== 'string' || respJson.voice_id.trim().length === 0) {
    throw new Error('ElevenLabs Add Shared Voice API response missing non-empty "voice_id"');
  }

  return {
    mode: 'live',
    added: true,
    provider: 'elevenlabs',
    sharedVoiceId: voiceId,
    publicOwnerId: resolvedOwnerId,
    voiceId: respJson.voice_id.trim(),
    name: voiceName,
  };
}

/**
 * Validates and optionally renders a single voice line to .sg2-vault/drafts/<outName>.
 * Defaults to live=false (credential-free dry-run with zero network calls or file writes).
 */
export async function renderVoiceAsset(
  options: RenderVoiceAssetOptions,
): Promise<RenderVoiceAssetResult> {
  const provider = assertValidOption(
    options.provider ?? 'openai',
    VALID_VOICE_PROVIDERS,
    'provider',
  );
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);
  const outputPath = resolveDraftOutputPath(vaultDir, options.outName);
  const explicitRegister =
    options.phoneticRegister !== undefined
      ? assertValidOption(
          options.phoneticRegister,
          VALID_PHONETIC_REGISTERS,
          'phoneticRegister',
        )
      : undefined;
  const pacingMode =
    options.pacingMode !== undefined
      ? assertValidOption(options.pacingMode, VALID_PACING_MODES, 'pacingMode')
      : undefined;

  if (options.voiceDescription !== undefined && options.voiceDescriptionFile !== undefined) {
    throw new Error('Specify either voiceDescription or voiceDescriptionFile, not both');
  }
  if (
    provider !== 'elevenlabs-design' &&
    (options.voiceDescription !== undefined || options.voiceDescriptionFile !== undefined)
  ) {
    throw new Error(
      'voiceDescription / voiceDescriptionFile are supported only for --provider elevenlabs-design',
    );
  }
  if (
    provider !== 'elevenlabs-design' &&
    (options.quality !== undefined || options.guidanceScale !== undefined)
  ) {
    throw new Error('quality / guidanceScale are supported only for --provider elevenlabs-design');
  }
  if (
    provider !== 'elevenlabs' &&
    provider !== 'elevenlabs-design' &&
    options.outputFormat !== undefined
  ) {
    throw new Error(
      'outputFormat is supported only for --provider elevenlabs or elevenlabs-design',
    );
  }
  if (
    provider !== 'elevenlabs' &&
    (options.pronunciationDictionaryLocators !== undefined ||
      options.dictId !== undefined ||
      options.dictVersion !== undefined ||
      options.noDictionary === true)
  ) {
    throw new Error(
      'pronunciationDictionaryLocators / dictId / dictVersion / noDictionary are supported only for --provider elevenlabs',
    );
  }
  if (provider !== 'elevenlabs' && options.stability !== undefined) {
    throw new Error('stability is supported only for --provider elevenlabs');
  }
  if (provider !== 'elevenlabs' && options.speed !== undefined) {
    throw new Error('speed is supported only for --provider elevenlabs');
  }
  if (provider !== 'elevenlabs' && options.voiceTag !== undefined) {
    throw new Error('voiceTag is supported only for --provider elevenlabs');
  }

  const effectivePacing = resolveEffectiveVoicePacing({
    profilePacing: options.profilePacing,
    voiceProfileId: options.voiceProfileId,
    pacingMode,
    voiceTag: options.voiceTag,
    stability: options.stability,
    maxPauseSec: options.maxPauseSec,
    tempo: options.tempo,
  });

  const { tempo, maxPauseSec, filtersApplied } = buildVoiceAudioPostProcessFilters({
    tempo: effectivePacing.tempo,
    maxPauseSec: effectivePacing.maxPauseSec,
  });
  const postProcessEnv = options.env
    ? { ...process.env, ...resolveMergedEnv(rootDir, options.env) }
    : resolveMergedEnv(rootDir, undefined);
  const postProcessPass: VoicePostProcessPassOptions = {
    tempo,
    maxPauseSec,
    env: postProcessEnv,
    execFfmpegImpl: options.execFfmpegImpl,
  };
  const dryOutputPath =
    filtersApplied.length > 0 ? normalizeOutputPathExtension(outputPath, 'wav') : outputPath;

  if (provider === 'elevenlabs-design') {
    let resolvedVoiceDescription = options.voiceDescription;
    if (options.voiceDescriptionFile !== undefined) {
      if (
        typeof options.voiceDescriptionFile !== 'string' ||
        options.voiceDescriptionFile.trim().length === 0
      ) {
        throw new Error('voiceDescriptionFile path must be a non-empty string');
      }
      const absDescPath = path.resolve(rootDir, options.voiceDescriptionFile);
      if (!fs.existsSync(absDescPath) || !fs.statSync(absDescPath).isFile()) {
        throw new Error(`Voice description file not found: ${options.voiceDescriptionFile}`);
      }
      resolvedVoiceDescription = fs.readFileSync(absDescPath, 'utf8');
    }

    if (options.toneInstruction !== undefined && options.toneInstruction.trim().length > 0) {
      assertCleanVoiceText(options.toneInstruction, 'toneInstruction');
    }

    const config = resolveElevenLabsVoiceDesignConfig({
      rootDir,
      env: options.env,
      model: options.model,
      live,
    });
    const req = buildElevenLabsVoiceDesignRequest({
      voiceDescription: resolvedVoiceDescription,
      actorPrompt: options.actorPrompt,
      text: options.text,
      model: config.model,
      quality: options.quality,
      guidanceScale: options.guidanceScale,
      outputFormat: options.outputFormat,
      phoneticRegister: explicitRegister,
      voiceProfileId: options.voiceProfileId,
      cultureVoiceId: options.cultureVoiceId,
    });

    const trimmedVoice = options.voice?.trim() || undefined;
    const previewOneOutputPath = resolveDraftOutputPath(
      vaultDir,
      buildElevenLabsPreviewOutName(
        options.outName,
        1,
        filtersApplied.length > 0 ? 'wav' : undefined,
      ),
    );

    if (!live) {
      return {
        mode: 'dry-run',
        written: false,
        provider: 'elevenlabs-design',
        ...(trimmedVoice ? { voice: trimmedVoice } : {}),
        model: req.model,
        endpoint: req.url,
        phoneticRegister: req.phoneticRegister,
        phoneticHint: req.phoneticHint,
        spokenText: req.spokenText,
        ...(pacingMode !== undefined ? { pacingMode } : {}),
        outputFormat: req.outputFormat,
        ...formatPostProcessMetaFields(tempo, maxPauseSec, filtersApplied),
        instructionsChars: req.voiceDescription.length,
        textChars: req.spokenText.length,
        outputPath: previewOneOutputPath,
      };
    }

    const apiKey = config.apiKey;
    if (!apiKey) {
      throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
    }
    return executeElevenLabsVoiceDesignLive(
      req,
      vaultDir,
      options.outName,
      trimmedVoice,
      pacingMode,
      apiKey,
      options.fetchImpl ?? fetch,
      postProcessPass,
    );
  }

  if (provider === 'elevenlabs') {
    if ((options.dictId !== undefined) !== (options.dictVersion !== undefined)) {
      throw new Error('Specify both dictId and dictVersion together');
    }
    if (options.dictId !== undefined && options.dictId.trim().length === 0) {
      throw new Error('dictId must be a non-empty string');
    }
    if (options.dictVersion !== undefined && options.dictVersion.trim().length === 0) {
      throw new Error('dictVersion must be a non-empty string');
    }
    if (
      options.noDictionary === true &&
      (options.dictId !== undefined ||
        options.dictVersion !== undefined ||
        (options.pronunciationDictionaryLocators !== undefined &&
          options.pronunciationDictionaryLocators.length > 0))
    ) {
      throw new Error(
        'Specify either noDictionary or pronunciationDictionaryLocators / dictId / dictVersion, not both',
      );
    }
    if (
      options.pronunciationDictionaryLocators !== undefined &&
      (options.dictId !== undefined || options.dictVersion !== undefined)
    ) {
      throw new Error(
        'Specify either pronunciationDictionaryLocators or dictId / dictVersion, not both',
      );
    }

    const phoneticRegister = resolvePhoneticRegister({
      voiceProfileId: options.voiceProfileId,
      cultureVoiceId: options.cultureVoiceId,
      explicitRegister,
    });
    const resolvedLocators =
      options.noDictionary === true
        ? undefined
        : options.pronunciationDictionaryLocators !== undefined
          ? options.pronunciationDictionaryLocators
          : options.dictId !== undefined && options.dictVersion !== undefined
            ? [
                {
                  pronunciation_dictionary_id: options.dictId,
                  version_id: options.dictVersion,
                },
              ]
            : loadAutoDiscoveredElevenLabsDictionaryLocators(vaultDir, phoneticRegister);

    const config = resolveElevenLabsVoiceConfig({
      rootDir,
      env: options.env,
      model: options.model,
      live,
    });
    const req = buildElevenLabsVoiceRequest({
      voice: options.voice as string,
      text: options.text,
      model: config.model,
      pacingMode,
      outputFormat: options.outputFormat,
      phoneticRegister,
      voiceProfileId: options.voiceProfileId,
      cultureVoiceId: options.cultureVoiceId,
      actorPrompt: options.actorPrompt,
      toneInstruction: options.toneInstruction,
      pronunciationDictionaryLocators: resolvedLocators,
      stability: effectivePacing.stability,
      speed: options.speed,
      voiceTag: effectivePacing.voiceTag,
    });

    if (!live) {
      return {
        mode: 'dry-run',
        written: false,
        provider: 'elevenlabs',
        voice: req.voice,
        model: req.model,
        endpoint: req.url,
        phoneticRegister: req.phoneticRegister,
        phoneticHint: req.phoneticHint,
        spokenText: req.spokenText,
        pacingMode: req.pacingMode,
        outputFormat: req.outputFormat,
        ...(req.pronunciationDictionaryLocators
          ? { pronunciationDictionaryLocators: req.pronunciationDictionaryLocators }
          : {}),
        ...(req.stability !== undefined ? { stability: req.stability } : {}),
        ...(req.speed !== undefined ? { speed: req.speed } : {}),
        ...(req.voiceTag !== undefined ? { voiceTag: req.voiceTag } : {}),
        ...formatPostProcessMetaFields(tempo, maxPauseSec, filtersApplied),
        instructionsChars: 0,
        textChars: req.spokenText.length,
        outputPath: dryOutputPath,
      };
    }

    const apiKey = config.apiKey;
    if (!apiKey) {
      throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
    }
    return executeElevenLabsVoiceLive(
      req,
      vaultDir,
      options.outName,
      apiKey,
      options.fetchImpl ?? fetch,
      postProcessPass,
    );
  }

  if (provider === 'openrouter') {
    const config = resolveOpenRouterVoiceConfig({
      rootDir,
      env: options.env,
      model: options.model,
      live,
    });
    const req = buildOpenRouterVoiceRequest({
      voice: options.voice as string,
      text: options.text,
      model: config.model,
      actorPrompt: options.actorPrompt,
      toneInstruction: options.toneInstruction,
      phoneticRegister: explicitRegister,
      voiceProfileId: options.voiceProfileId,
      cultureVoiceId: options.cultureVoiceId,
    });

    if (!live) {
      return {
        mode: 'dry-run',
        written: false,
        provider: 'openrouter',
        voice: req.voice,
        model: req.model,
        endpoint: req.url,
        phoneticRegister: req.phoneticRegister,
        phoneticHint: req.phoneticHint,
        spokenText: req.spokenText,
        ...formatPostProcessMetaFields(tempo, maxPauseSec, filtersApplied),
        instructionsChars: req.instructions.length,
        textChars: req.spokenText.length,
        outputPath: dryOutputPath,
      };
    }

    const apiKey = config.apiKey;
    if (!apiKey) {
      throw new Error('Missing OPENROUTER_API_KEY in .env or environment for --live rendering');
    }
    return executeOpenRouterVoiceLive(
      req,
      outputPath,
      apiKey,
      options.fetchImpl ?? fetch,
      postProcessPass,
    );
  }

  const config = resolveOpenAiVoiceConfig({
    rootDir,
    env: options.env,
    model: options.model,
    live,
  });
  const req = buildOpenAiVoiceRequest({
    voice: options.voice as string,
    text: options.text,
    model: config.model,
    actorPrompt: options.actorPrompt,
    toneInstruction: options.toneInstruction,
    phoneticRegister: explicitRegister,
    voiceProfileId: options.voiceProfileId,
    cultureVoiceId: options.cultureVoiceId,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      written: false,
      provider: 'openai',
      voice: req.voice,
      model: req.model,
      endpoint: req.url,
      phoneticRegister: req.phoneticRegister,
      phoneticHint: req.phoneticHint,
      spokenText: req.spokenText,
      ...formatPostProcessMetaFields(tempo, maxPauseSec, filtersApplied),
      instructionsChars: req.instructions.length,
      textChars: req.spokenText.length,
      outputPath: dryOutputPath,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing OPENAI_API_KEY in .env or environment for --live rendering');
  }
  return executeOpenAiVoiceLive(
    req,
    outputPath,
    apiKey,
    options.fetchImpl ?? fetch,
    postProcessPass,
  );
}

/**
 * Validates and optionally renders an audition plan (--plan) for openai or openrouter
 * inside .sg2-vault/drafts/<outDir>/. Defaults to live=false (credential-free dry-run).
 */
export async function renderVoiceAuditionPlan(
  options: RenderVoicePlanOptions,
): Promise<RenderVoicePlanResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);
  const shootout = Boolean(options.shootout);
  const outDir = options.outDir ?? DEFAULT_VOICE_AUDITION_OUT_DIR;

  if (options.plan !== undefined && options.planFile !== undefined) {
    throw new Error('Specify either plan or planFile, not both');
  }

  let rawPlan: unknown = options.plan;
  if (options.planFile !== undefined) {
    if (typeof options.planFile !== 'string' || options.planFile.trim().length === 0) {
      throw new Error('Audition plan file path must be a non-empty string');
    }
    const absPlanPath = path.resolve(rootDir, options.planFile);
    if (!fs.existsSync(absPlanPath) || !fs.statSync(absPlanPath).isFile()) {
      throw new Error(`Audition plan file not found: ${options.planFile}`);
    }
    const rawJsonText = fs.readFileSync(absPlanPath, 'utf8');
    try {
      rawPlan = JSON.parse(rawJsonText) as unknown;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Invalid JSON in audition plan file "${options.planFile}": ${msg}`);
    }
  } else if (rawPlan === undefined) {
    throw new Error('Audition plan mode requires either plan or planFile');
  }

  const { plan, groupMembers } = validateAuditionPlan(rawPlan);

  if (shootout && options.voiceProfiles && options.voiceProfiles.length > 0) {
    throw new Error('Specify either --shootout or --voice-profile, not both');
  }
  if (shootout && options.group !== undefined) {
    throw new Error('Specify either --shootout or --group, not both');
  }

  const providerMode = assertValidOption(
    options.provider ?? 'openai',
    VALID_VOICE_PROVIDERS,
    'provider',
  );
  if (providerMode === 'elevenlabs-design' || providerMode === 'elevenlabs') {
    throw new Error('--plan audition batch mode supports --provider openai or openrouter only');
  }

  const primaryOnly = shootout ? true : Boolean(options.primaryOnly);
  const effectiveVoiceProfileFilter = shootout
    ? [...SHOOTOUT_VOICE_PROFILE_IDS]
    : options.voiceProfiles && options.voiceProfiles.length > 0
      ? [...options.voiceProfiles]
      : undefined;

  const declaredProfiles = new Set(plan.characters.map((c) => c.voiceProfileId));
  if (options.group !== undefined && !groupMembers.has(options.group)) {
    throw new Error(`Unknown group "${options.group}" in audition plan`);
  }
  if (effectiveVoiceProfileFilter) {
    for (const vpId of effectiveVoiceProfileFilter) {
      if (!declaredProfiles.has(vpId)) {
        throw new Error(`Unknown voiceProfileId "${vpId}" in audition plan`);
      }
    }
  }

  const groupMemberSet = options.group ? groupMembers.get(options.group) : undefined;
  const profileSet = effectiveVoiceProfileFilter
    ? new Set(effectiveVoiceProfileFilter)
    : undefined;
  const lineSet =
    options.lines && options.lines.length > 0 ? new Set(options.lines) : undefined;

  const filteredCharacters = plan.characters.filter((char) => {
    if (groupMemberSet && !groupMemberSet.has(char.voiceProfileId)) {
      return false;
    }
    if (profileSet && !profileSet.has(char.voiceProfileId)) {
      return false;
    }
    return true;
  });

  if (filteredCharacters.length === 0) {
    throw new Error('Audition plan filters matched 0 characters');
  }

  if (lineSet) {
    const availableLineIds = new Set(
      filteredCharacters.flatMap((char) => char.lines.map((line) => line.id)),
    );
    for (const reqLineId of lineSet) {
      if (!availableLineIds.has(reqLineId)) {
        throw new Error(`Unknown line id "${reqLineId}" for filtered audition characters`);
      }
    }
  }

  const providerConfig =
    providerMode === 'openrouter'
      ? resolveOpenRouterVoiceConfig({
          rootDir,
          env: options.env,
          model: options.model,
          live,
        })
      : resolveOpenAiVoiceConfig({
          rootDir,
          env: options.env,
          model: options.model,
          live,
        });

  interface PlannedTake {
    character: AuditionPlanCharacter;
    line: AuditionPlanLine;
    voice: string;
    candidateRank: number;
    outputPath: string;
  }

  const plannedTakes: PlannedTake[] = [];
  for (const char of filteredCharacters) {
    const charLines = lineSet
      ? char.lines.filter((line) => lineSet.has(line.id))
      : char.lines;
    const candidates =
      providerMode === 'openrouter'
        ? (char.candidates.openrouter ?? char.candidates.openai)
        : char.candidates.openai;
    for (const line of charLines) {
      const selected = primaryOnly ? candidates.slice(0, 1) : candidates;
      for (let rankIdx = 0; rankIdx < selected.length; rankIdx += 1) {
        const voice = selected[rankIdx];
        const relOut = `${outDir}/${char.voiceProfileId}/${line.id}_${providerMode}_${voice.toLowerCase()}.wav`;
        const outputPath = resolveDraftOutputPath(vaultDir, relOut);
        plannedTakes.push({
          character: char,
          line,
          voice,
          candidateRank: rankIdx + 1,
          outputPath,
        });
      }
    }
  }

  if (plannedTakes.length === 0) {
    throw new Error('Audition plan filters matched 0 takes');
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const takes: AuditionTakeResult[] = [];

  for (const take of plannedTakes) {
    const register = take.line.phoneticRegister ?? take.character.phoneticRegister;
    let baseResult: RenderVoiceAssetResult;

    if (providerMode === 'openrouter') {
      const req = buildOpenRouterVoiceRequest({
        voice: take.voice,
        text: take.line.text,
        model: providerConfig.model,
        actorPrompt: take.character.actorPrompt,
        toneInstruction: take.line.toneInstruction,
        phoneticRegister: register,
        voiceProfileId: take.character.voiceProfileId,
        cultureVoiceId: take.character.cultureVoiceId,
      });

      baseResult = live
        ? await executeOpenRouterVoiceLive(
            req,
            take.outputPath,
            providerConfig.apiKey as string,
            fetchImpl,
          )
        : {
            mode: 'dry-run',
            written: false,
            provider: 'openrouter',
            voice: req.voice,
            model: req.model,
            endpoint: req.url,
            phoneticRegister: req.phoneticRegister,
            phoneticHint: req.phoneticHint,
            spokenText: req.spokenText,
            instructionsChars: req.instructions.length,
            textChars: req.spokenText.length,
            outputPath: take.outputPath,
          };
    } else {
      const req = buildOpenAiVoiceRequest({
        voice: take.voice,
        text: take.line.text,
        model: providerConfig.model,
        actorPrompt: take.character.actorPrompt,
        toneInstruction: take.line.toneInstruction,
        phoneticRegister: register,
        voiceProfileId: take.character.voiceProfileId,
        cultureVoiceId: take.character.cultureVoiceId,
      });

      baseResult = live
        ? await executeOpenAiVoiceLive(
            req,
            take.outputPath,
            providerConfig.apiKey as string,
            fetchImpl,
          )
        : {
            mode: 'dry-run',
            written: false,
            provider: 'openai',
            voice: req.voice,
            model: req.model,
            endpoint: req.url,
            phoneticRegister: req.phoneticRegister,
            phoneticHint: req.phoneticHint,
            spokenText: req.spokenText,
            instructionsChars: req.instructions.length,
            textChars: req.spokenText.length,
            outputPath: take.outputPath,
          };
    }

    takes.push({
      ...baseResult,
      voiceProfileId: take.character.voiceProfileId,
      characterName: take.character.characterName,
      lineId: take.line.id,
      lineLabel: take.line.label,
      candidateRank: take.candidateRank,
    });
  }

  return {
    mode: live ? 'live' : 'dry-run',
    written: live,
    schemaVersion: plan.schemaVersion,
    provider: providerMode,
    outDir,
    filters: {
      ...(options.group !== undefined ? { group: options.group } : {}),
      ...(effectiveVoiceProfileFilter !== undefined
        ? { voiceProfiles: effectiveVoiceProfileFilter }
        : {}),
      ...(options.lines && options.lines.length > 0 ? { lines: options.lines } : {}),
      primaryOnly,
      shootout,
    },
    totalTakes: takes.length,
    takes,
  };
}

function resolveExistingEpisodeLineAudioPath(
  vaultDir: string,
  relOutWav: string,
  provider: VoiceProvider,
  outputFormat?: string,
  hasAudioPostProcessing = false,
): string | undefined {
  const wavPath = resolveDraftOutputPath(vaultDir, relOutWav);
  const mp3Path = resolveDraftOutputPath(
    vaultDir,
    normalizeOutputPathExtension(relOutWav, 'mp3'),
  );
  const candidates: string[] = hasAudioPostProcessing
    ? [wavPath]
    : provider === 'elevenlabs'
      ? outputFormat && /^mp3_/i.test(outputFormat)
        ? [mp3Path]
        : outputFormat && /^pcm_/i.test(outputFormat)
          ? [wavPath]
          : [wavPath, mp3Path]
      : [wavPath];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return undefined;
}

function validateElevenLabsCliOptions(options: {
  provider: VoiceProvider;
  model?: string;
  outputFormat?: string;
  dictId?: string;
  dictVersion?: string;
  noDictionary?: boolean;
  stability?: number;
  speed?: number;
  voiceTag?: string;
}): void {
  const {
    provider,
    model,
    outputFormat,
    dictId,
    dictVersion,
    noDictionary,
    stability,
    speed,
    voiceTag,
  } = options;
  if (provider !== 'elevenlabs' && provider !== 'elevenlabs-design' && outputFormat !== undefined) {
    throw new Error(
      '--output-format is supported only for --provider elevenlabs or elevenlabs-design',
    );
  }
  if (
    provider !== 'elevenlabs' &&
    (dictId !== undefined || dictVersion !== undefined || noDictionary)
  ) {
    throw new Error(
      '--dict-id / --dict-version / --no-dictionary are supported only for --provider elevenlabs',
    );
  }
  if (provider !== 'elevenlabs' && stability !== undefined) {
    throw new Error('--stability is supported only for --provider elevenlabs');
  }
  if (provider !== 'elevenlabs' && speed !== undefined) {
    throw new Error('--speed is supported only for --provider elevenlabs');
  }
  if (provider !== 'elevenlabs' && voiceTag !== undefined) {
    throw new Error('--voice-tag is supported only for --provider elevenlabs');
  }
  if ((dictId !== undefined) !== (dictVersion !== undefined)) {
    throw new Error('Specify both --dict-id and --dict-version together');
  }
  if (dictId !== undefined && dictId.trim().length === 0) {
    throw new Error('Invalid --dict-id: must be non-empty');
  }
  if (dictVersion !== undefined && dictVersion.trim().length === 0) {
    throw new Error('Invalid --dict-version: must be non-empty');
  }
  if (noDictionary && (dictId !== undefined || dictVersion !== undefined)) {
    throw new Error('Specify either --no-dictionary or --dict-id/--dict-version, not both');
  }
  if (stability !== undefined) {
    validateElevenLabsVoiceStability(stability, model ?? DEFAULT_ELEVENLABS_TTS_MODEL);
  }
  if (speed !== undefined) {
    validateElevenLabsVoiceSpeed(speed, model ?? DEFAULT_ELEVENLABS_TTS_MODEL);
  }
  if (voiceTag !== undefined) {
    validateElevenLabsVoiceTag(voiceTag);
  }
}

/**
 * Validates and optionally synthesizes all targeted dialogue lines from a compiled Episode Manifest
 * inside .sg2-vault/drafts/<outDir>/ while enforcing the Dry Studio Master Rule (never baking
 * audioEffect into TTS DSP). Defaults to provider=elevenlabs and live=false.
 */
export async function renderEpisodeManifestVoices(
  options: RenderEpisodeManifestVoicesOptions,
): Promise<RenderEpisodeManifestVoicesResult> {
  if (typeof options.episode !== 'string' || options.episode.trim().length === 0) {
    throw new Error('Episode ID or manifest path (--episode) must be a non-empty string');
  }
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);
  const skipExisting = Boolean(options.skipExisting);

  const provider = assertValidOption(
    options.provider ?? 'elevenlabs',
    VALID_VOICE_PROVIDERS,
    'provider',
  );
  if (provider === 'elevenlabs-design') {
    throw new Error(
      '--episode manifest batch mode supports --provider elevenlabs, openai, or openrouter only',
    );
  }
  buildVoiceAudioPostProcessFilters({
    tempo: options.tempo,
    maxPauseSec: options.maxPauseSec,
  });
  const effectiveModel =
    provider === 'elevenlabs'
      ? resolveElevenLabsVoiceConfig({
          rootDir,
          env: options.env,
          model: options.model,
          live: false,
        }).model
      : options.model;
  validateElevenLabsCliOptions({
    provider,
    model: effectiveModel,
    outputFormat: options.outputFormat,
    dictId: options.dictId,
    dictVersion: options.dictVersion,
    noDictionary: options.noDictionary,
    stability: options.stability,
    speed: options.speed,
    voiceTag: options.voiceTag,
  });

  const manifest = loadLocalEpisodeManifest(options.episode.trim(), rootDir);
  const outDir = options.outDir ?? `episodes/${manifest.episodeId}`;
  resolveDraftOutputPath(vaultDir, outDir);
  const reportPath = resolveDraftOutputPath(
    vaultDir,
    path.posix.join(outDir, DEFAULT_EPISODE_VOICE_REPORT_FILENAME),
  );

  const profileFilter =
    options.voiceProfiles && options.voiceProfiles.length > 0
      ? [...options.voiceProfiles]
      : undefined;
  if (profileFilter) {
    for (const vpId of profileFilter) {
      if (!Object.prototype.hasOwnProperty.call(manifest.voiceProfiles, vpId)) {
        throw new Error(
          `Unknown voiceProfileId "${vpId}" in episode "${manifest.episodeId}" manifest`,
        );
      }
    }
  }
  const profileSet = profileFilter ? new Set(profileFilter) : undefined;
  const lineFilter =
    options.lines && options.lines.length > 0 ? [...options.lines] : undefined;
  const lineSet = lineFilter ? new Set(lineFilter) : undefined;

  const allNodes = Object.entries(manifest.dialogueGraph.nodes);
  const orderedLines = allNodes.flatMap(([nodeId, node]) =>
    node.lines.map((line) => ({ nodeId, line })),
  );

  const profileFilteredLines = profileSet
    ? orderedLines.filter((item) => profileSet.has(item.line.voiceProfile))
    : orderedLines;
  if (profileFilteredLines.length === 0) {
    throw new Error(`Episode "${manifest.episodeId}" filters matched 0 lines`);
  }

  if (lineSet) {
    const availableLineIds = new Set(profileFilteredLines.map((item) => item.line.id));
    for (const reqLineId of lineSet) {
      if (!availableLineIds.has(reqLineId)) {
        throw new Error(
          `Unknown line id "${reqLineId}" for filtered episode "${manifest.episodeId}" lines`,
        );
      }
    }
  }

  const targetedLines = lineSet
    ? profileFilteredLines.filter((item) => lineSet.has(item.line.id))
    : profileFilteredLines;
  if (targetedLines.length === 0) {
    throw new Error(`Episode "${manifest.episodeId}" filters matched 0 lines`);
  }

  const results: EpisodeVoiceLineResult[] = [];
  for (const item of targetedLines) {
    const line = item.line;
    const vp = manifest.voiceProfiles[line.voiceProfile];
    if (!vp) {
      throw new Error(
        `Dialogue line "${line.id}" references missing voiceProfile "${line.voiceProfile}" in episode "${manifest.episodeId}"`,
      );
    }

    const voice =
      provider === 'elevenlabs'
        ? (vp.elevenlabsVoiceId?.trim() ?? '')
        : (vp.openaiVoice?.trim() ?? '');
    if (!voice) {
      const missingField = provider === 'elevenlabs' ? 'elevenlabsVoiceId' : 'openaiVoice';
      throw new Error(
        `VoiceProfile "${vp.id}" in episode "${manifest.episodeId}" is missing ${missingField} for --provider ${provider}`,
      );
    }

    const pacingMode: PacingMode = line.pacingMode ?? 'standard_banter';
    const effectivePacing = resolveEffectiveVoicePacing({
      profilePacing: options.profilePacing,
      voiceProfileId: vp.id,
      pacingMode,
      voiceTag: options.voiceTag,
      stability: options.stability,
      maxPauseSec: options.maxPauseSec,
      tempo: options.tempo,
    });
    const {
      tempo: lineTempo,
      maxPauseSec: lineMaxPauseSec,
      filtersApplied: lineFiltersApplied,
    } = buildVoiceAudioPostProcessFilters({
      tempo: effectivePacing.tempo,
      maxPauseSec: effectivePacing.maxPauseSec,
    });
    // Dry Studio Master Rule: never forward audioEffect to TTS DSP; preserve only as metadata.
    const audioEffect: AudioEffect = line.audioEffect ?? 'none';
    const relOut = path.posix.join(outDir, `${line.id}.wav`);
    const renderOptions: RenderVoiceAssetOptions = {
      provider,
      voice,
      text: line.text,
      outName: relOut,
      voiceProfileId: vp.id,
      cultureVoiceId: vp.cultureVoiceId,
      actorPrompt: vp.actorPrompt,
      toneInstruction: line.toneInstruction,
      pacingMode,
      ...(options.model !== undefined ? { model: options.model } : {}),
      ...(provider === 'elevenlabs' && options.outputFormat !== undefined
        ? { outputFormat: options.outputFormat }
        : {}),
      ...(provider === 'elevenlabs' && options.dictId !== undefined
        ? { dictId: options.dictId }
        : {}),
      ...(provider === 'elevenlabs' && options.dictVersion !== undefined
        ? { dictVersion: options.dictVersion }
        : {}),
      ...(provider === 'elevenlabs' && options.noDictionary === true
        ? { noDictionary: true }
        : {}),
      ...(provider === 'elevenlabs' && effectivePacing.stability !== undefined
        ? { stability: effectivePacing.stability }
        : {}),
      ...(provider === 'elevenlabs' && options.speed !== undefined
        ? { speed: options.speed }
        : {}),
      ...(provider === 'elevenlabs' && effectivePacing.voiceTag !== undefined
        ? { voiceTag: effectivePacing.voiceTag }
        : {}),
      ...(lineTempo !== undefined ? { tempo: lineTempo } : {}),
      ...(lineMaxPauseSec !== undefined ? { maxPauseSec: lineMaxPauseSec } : {}),
      rootDir,
      vaultDir,
      env: options.env,
      fetchImpl: options.fetchImpl,
      ...(options.execFfmpegImpl !== undefined ? { execFfmpegImpl: options.execFfmpegImpl } : {}),
    };

    const lineMetaBase = {
      episodeId: manifest.episodeId,
      nodeId: item.nodeId,
      lineId: line.id,
      voiceProfileId: vp.id,
      speakerName: line.speakerName,
      text: line.text,
      toneInstruction: line.toneInstruction,
      audioEffect,
      ttsCacheKey: line.ttsCacheKey,
    };

    const existingPath =
      live && skipExisting
        ? resolveExistingEpisodeLineAudioPath(
            vaultDir,
            relOut,
            provider,
            options.outputFormat,
            lineFiltersApplied.length > 0,
          )
        : undefined;

    if (existingPath) {
      const dryMeta = await renderVoiceAsset({ ...renderOptions, live: false });
      if (dryMeta.mode !== 'dry-run') {
        throw new Error(`Expected dry-run metadata for skipped line "${line.id}"`);
      }
      const audioBuffer = fs.readFileSync(existingPath);
      const detectedRaw = detectAudioFormat(audioBuffer);
      const detectedFormat =
        detectedRaw === 'wav' || detectedRaw === 'mp3' ? detectedRaw : undefined;
      const qa = summarizeVoiceQa(audioBuffer, path.basename(existingPath), {
        wordCount: countSpokenWords(dryMeta.spokenText),
        pacingMode,
      });

      results.push({
        ...dryMeta,
        mode: 'live',
        written: false,
        ...(detectedFormat ? { detectedFormat } : {}),
        outputPath: existingPath,
        sha256: computeSha256(audioBuffer),
        bytes: audioBuffer.byteLength,
        qa,
        ...lineMetaBase,
        skippedExisting: true,
      });
      continue;
    }

    const rendered = await renderVoiceAsset({ ...renderOptions, live });
    results.push({
      ...rendered,
      ...lineMetaBase,
      skippedExisting: false,
    });
  }

  const report: RenderEpisodeManifestVoicesResult = {
    mode: live ? 'live' : 'dry-run',
    written: live,
    episodeId: manifest.episodeId,
    episodeTitle: manifest.title,
    schemaVersion: manifest.schemaVersion,
    provider,
    outDir,
    reportPath,
    skipExisting,
    filters: {
      ...(profileFilter !== undefined ? { voiceProfiles: profileFilter } : {}),
      ...(lineFilter !== undefined ? { lines: lineFilter } : {}),
    },
    totalLines: results.length,
    renderedCount: results.filter((entry) => entry.written).length,
    skippedExistingCount: results.filter((entry) => entry.skippedExisting).length,
    qaWarningLineCount: results.filter((entry) => entry.mode === 'live' && entry.qa.warnings.length > 0)
      .length,
    lines: results,
  };

  if (live) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }

  return report;
}

function requireArgValue(args: string[], index: number, flag: string): string {
  if (index + 1 >= args.length || args[index + 1].startsWith('--')) {
    throw new Error(`Missing value for CLI flag "${flag}"`);
  }
  return args[index + 1];
}

function parseCsvList(rawValue: string, flag: string): string[] {
  const items = rawValue
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (items.length === 0) {
    throw new Error(`Flag "${flag}" requires at least one non-empty value`);
  }
  return items;
}

function parseFiniteCliNumber(rawValue: string, flag: string): number {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    throw new Error(`Invalid value for CLI flag "${flag}": expected a finite number`);
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid value "${rawValue}" for CLI flag "${flag}": expected a finite number`);
  }
  return parsed;
}

/**
 * Parses CLI arguments for src/assets/render-voice.ts across single-line, --plan, --episode, --save-voice, --delete-voice, --add-shared-voice, and --sync-dictionaries modes.
 */
export function parseVoiceRenderCliArgs(argv: string[]): ParsedVoiceRenderCliArgs {
  let planFile: string | undefined;
  let episode: string | undefined;
  let providerRaw: string | undefined;
  let group: string | undefined;
  const voiceProfileTokens: string[] = [];
  const lineTokens: string[] = [];
  let primaryOnly = false;
  let shootout = false;
  let skipExisting = false;
  let outDir: string | undefined;

  let voice: string | undefined;
  let text: string | undefined;
  let actorPrompt: string | undefined;
  let voiceDescription: string | undefined;
  let voiceDescriptionFile: string | undefined;
  let toneInstruction: string | undefined;
  let registerRaw: string | undefined;
  let cultureVoiceId: string | undefined;
  let model: string | undefined;
  let outputFormat: string | undefined;
  let quality: number | undefined;
  let guidanceScale: number | undefined;
  let pacingRaw: string | undefined;
  let dictId: string | undefined;
  let dictVersion: string | undefined;
  let noDictionary = false;
  let stability: number | undefined;
  let speed: number | undefined;
  let voiceTag: string | undefined;
  let tempo: number | undefined;
  let maxPauseSec: number | undefined;
  let profilePacing = false;
  let saveVoiceId: string | undefined;
  let deleteVoiceId: string | undefined;
  let addSharedVoiceId: string | undefined;
  let publicOwnerId: string | undefined;
  let voiceName: string | undefined;
  let syncDictionaries = false;
  let outName = '';
  let live = false;
  let sawDryRun = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--plan') {
      planFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--episode') {
      episode = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--provider') {
      providerRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--group') {
      group = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice-profile') {
      voiceProfileTokens.push(...parseCsvList(requireArgValue(argv, i, arg), arg));
      i += 1;
    } else if (arg === '--line') {
      lineTokens.push(...parseCsvList(requireArgValue(argv, i, arg), arg));
      i += 1;
    } else if (arg === '--primary-only') {
      primaryOnly = true;
    } else if (arg === '--shootout') {
      shootout = true;
    } else if (arg === '--skip-existing') {
      skipExisting = true;
    } else if (arg === '--out-dir') {
      outDir = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice') {
      voice = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--text') {
      text = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--actor-prompt') {
      actorPrompt = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice-description') {
      voiceDescription = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice-description-file') {
      voiceDescriptionFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--tone') {
      toneInstruction = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--register') {
      registerRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--culture') {
      cultureVoiceId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--model') {
      model = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--output-format') {
      outputFormat = requireArgValue(argv, i, arg);
      validateElevenLabsOutputFormat(outputFormat);
      i += 1;
    } else if (arg === '--quality') {
      quality = validateElevenLabsDesignQuality(
        parseFiniteCliNumber(requireArgValue(argv, i, arg), arg),
      );
      i += 1;
    } else if (arg === '--guidance-scale') {
      guidanceScale = validateElevenLabsDesignGuidanceScale(
        parseFiniteCliNumber(requireArgValue(argv, i, arg), arg),
      );
      i += 1;
    } else if (arg === '--pacing') {
      pacingRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--dict-id') {
      dictId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--dict-version') {
      dictVersion = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--no-dictionary') {
      noDictionary = true;
    } else if (arg === '--stability') {
      stability = parseFiniteCliNumber(requireArgValue(argv, i, arg), arg);
      if (stability < 0 || stability > 1) {
        throw new Error(
          `Invalid ElevenLabs stability "${String(stability)}": expected a finite number between 0 and 1`,
        );
      }
      i += 1;
    } else if (arg === '--speed') {
      speed = validateElevenLabsVoiceSpeedRange(
        parseFiniteCliNumber(requireArgValue(argv, i, arg), arg),
      );
      i += 1;
    } else if (arg === '--voice-tag') {
      voiceTag = validateElevenLabsVoiceTag(requireArgValue(argv, i, arg));
      i += 1;
    } else if (arg === '--tempo') {
      tempo = validateVoiceTempo(parseFiniteCliNumber(requireArgValue(argv, i, arg), arg));
      i += 1;
    } else if (arg === '--max-pause-sec') {
      maxPauseSec = validateVoiceMaxPauseSec(
        parseFiniteCliNumber(requireArgValue(argv, i, arg), arg),
      );
      i += 1;
    } else if (arg === '--profile-pacing') {
      profilePacing = true;
    } else if (arg === '--save-voice') {
      saveVoiceId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--delete-voice') {
      deleteVoiceId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--add-shared-voice') {
      addSharedVoiceId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--public-owner-id') {
      publicOwnerId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice-name') {
      voiceName = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--sync-dictionaries') {
      syncDictionaries = true;
    } else if (arg === '--out') {
      outName = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--live') {
      live = true;
    } else if (arg === '--dry-run') {
      sawDryRun = true;
    } else {
      throw new Error(`Unknown voice:render argument "${arg}"`);
    }
  }

  if (live && sawDryRun) {
    throw new Error('Specify either --live or --dry-run, not both');
  }
  const activeModes = [
    syncDictionaries ? '--sync-dictionaries' : null,
    saveVoiceId !== undefined ? '--save-voice' : null,
    deleteVoiceId !== undefined ? '--delete-voice' : null,
    addSharedVoiceId !== undefined ? '--add-shared-voice' : null,
    planFile !== undefined ? '--plan' : null,
    episode !== undefined ? '--episode' : null,
  ].filter((m): m is string => m !== null);
  if (activeModes.length > 1) {
    throw new Error(`Specify only one of ${activeModes.join(', ')}`);
  }

  const mode:
    | 'single'
    | 'plan'
    | 'episode'
    | 'save-voice'
    | 'delete-voice'
    | 'add-shared-voice'
    | 'sync-dictionaries' = syncDictionaries
    ? 'sync-dictionaries'
    : saveVoiceId !== undefined
      ? 'save-voice'
      : deleteVoiceId !== undefined
        ? 'delete-voice'
        : addSharedVoiceId !== undefined
          ? 'add-shared-voice'
          : planFile !== undefined
            ? 'plan'
            : episode !== undefined
              ? 'episode'
              : 'single';
  const provider = assertValidOption(
    providerRaw ??
      (mode === 'save-voice' ||
      mode === 'delete-voice' ||
      mode === 'add-shared-voice' ||
      mode === 'sync-dictionaries' ||
      mode === 'episode'
        ? 'elevenlabs'
        : 'openai'),
    VALID_VOICE_PROVIDERS,
    'provider',
  );
  const phoneticRegister =
    registerRaw !== undefined
      ? assertValidOption(registerRaw, VALID_PHONETIC_REGISTERS, 'register')
      : undefined;
  const pacingMode =
    pacingRaw !== undefined
      ? assertValidOption(pacingRaw, VALID_PACING_MODES, 'pacing')
      : undefined;

  if (mode === 'sync-dictionaries') {
    if (!help) {
      if (providerRaw !== undefined && provider !== 'elevenlabs') {
        throw new Error('--sync-dictionaries is supported only for --provider elevenlabs');
      }
      if (
        voice !== undefined ||
        text !== undefined ||
        actorPrompt !== undefined ||
        voiceDescription !== undefined ||
        voiceDescriptionFile !== undefined ||
        toneInstruction !== undefined ||
        registerRaw !== undefined ||
        cultureVoiceId !== undefined ||
        model !== undefined ||
        outputFormat !== undefined ||
        quality !== undefined ||
        guidanceScale !== undefined ||
        pacingRaw !== undefined ||
        dictId !== undefined ||
        dictVersion !== undefined ||
        noDictionary ||
        stability !== undefined ||
        speed !== undefined ||
        voiceTag !== undefined ||
        tempo !== undefined ||
        maxPauseSec !== undefined ||
        profilePacing ||
        publicOwnerId !== undefined ||
        group !== undefined ||
        voiceProfileTokens.length > 0 ||
        lineTokens.length > 0 ||
        primaryOnly ||
        shootout ||
        skipExisting ||
        outDir !== undefined ||
        voiceName !== undefined
      ) {
        throw new Error(
          'Single-line, batch, and --save-voice flags cannot be combined with --sync-dictionaries',
        );
      }
    }

    return {
      mode: 'sync-dictionaries',
      provider: 'elevenlabs',
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      outName,
      live,
      help,
    };
  }

  if (mode === 'save-voice') {
    if (!help) {
      if (providerRaw !== undefined && provider !== 'elevenlabs' && provider !== 'elevenlabs-design') {
        throw new Error('--save-voice is supported only for ElevenLabs');
      }
      if (!saveVoiceId || saveVoiceId.trim().length === 0) {
        throw new Error('Invalid --save-voice: generatedVoiceId must be non-empty');
      }
      if (
        voice !== undefined ||
        text !== undefined ||
        outName !== '' ||
        actorPrompt !== undefined ||
        voiceDescriptionFile !== undefined ||
        toneInstruction !== undefined ||
        registerRaw !== undefined ||
        cultureVoiceId !== undefined ||
        model !== undefined ||
        outputFormat !== undefined ||
        quality !== undefined ||
        guidanceScale !== undefined ||
        pacingRaw !== undefined ||
        dictId !== undefined ||
        dictVersion !== undefined ||
        noDictionary ||
        stability !== undefined ||
        speed !== undefined ||
        voiceTag !== undefined ||
        tempo !== undefined ||
        maxPauseSec !== undefined ||
        profilePacing ||
        publicOwnerId !== undefined ||
        group !== undefined ||
        voiceProfileTokens.length > 0 ||
        lineTokens.length > 0 ||
        primaryOnly ||
        shootout ||
        skipExisting ||
        outDir !== undefined
      ) {
        throw new Error(
          'Single-line and batch flags cannot be combined with --save-voice (use --voice-name and --voice-description)',
        );
      }
      if (!voiceName || voiceName.trim().length === 0) {
        throw new Error('Missing required --voice-name <name> for --save-voice');
      }
      if (!voiceDescription || voiceDescription.trim().length === 0) {
        throw new Error('Missing required --voice-description <desc> for --save-voice');
      }
    }

    return {
      mode: 'save-voice',
      provider: 'elevenlabs',
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      saveVoiceId: saveVoiceId?.trim(),
      ...(voiceName !== undefined ? { voiceName } : {}),
      ...(voiceDescription !== undefined ? { voiceDescription } : {}),
      outName: '',
      live,
      help,
    };
  }

  if (mode === 'delete-voice') {
    if (!help) {
      if (providerRaw !== undefined && provider !== 'elevenlabs' && provider !== 'elevenlabs-design') {
        throw new Error('--delete-voice is supported only for ElevenLabs');
      }
      if (!deleteVoiceId || deleteVoiceId.trim().length === 0) {
        throw new Error('Invalid --delete-voice: voiceId must be non-empty');
      }
      if (
        voice !== undefined ||
        text !== undefined ||
        outName !== '' ||
        actorPrompt !== undefined ||
        voiceDescription !== undefined ||
        voiceDescriptionFile !== undefined ||
        toneInstruction !== undefined ||
        registerRaw !== undefined ||
        cultureVoiceId !== undefined ||
        model !== undefined ||
        outputFormat !== undefined ||
        quality !== undefined ||
        guidanceScale !== undefined ||
        pacingRaw !== undefined ||
        dictId !== undefined ||
        dictVersion !== undefined ||
        noDictionary ||
        stability !== undefined ||
        speed !== undefined ||
        voiceTag !== undefined ||
        tempo !== undefined ||
        maxPauseSec !== undefined ||
        profilePacing ||
        publicOwnerId !== undefined ||
        group !== undefined ||
        voiceProfileTokens.length > 0 ||
        lineTokens.length > 0 ||
        primaryOnly ||
        shootout ||
        skipExisting ||
        outDir !== undefined ||
        voiceName !== undefined
      ) {
        throw new Error(
          'Single-line, batch, and --save-voice flags cannot be combined with --delete-voice',
        );
      }
    }

    return {
      mode: 'delete-voice',
      provider: 'elevenlabs',
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      deleteVoiceId: deleteVoiceId?.trim(),
      outName: '',
      live,
      help,
    };
  }

  if (mode === 'add-shared-voice') {
    const trimmedSharedId = addSharedVoiceId?.trim() ?? '';
    const trimmedOwnerId = publicOwnerId !== undefined ? publicOwnerId.trim() : undefined;
    if (!help) {
      if (providerRaw !== undefined && provider !== 'elevenlabs' && provider !== 'elevenlabs-design') {
        throw new Error('--add-shared-voice is supported only for ElevenLabs');
      }
      if (!trimmedSharedId) {
        throw new Error('Invalid --add-shared-voice: voiceId must be non-empty');
      }
      assertSafeSlug(trimmedSharedId, 'voiceId');
      if (trimmedOwnerId !== undefined) {
        if (!trimmedOwnerId) {
          throw new Error('Invalid --public-owner-id: ownerId must be non-empty');
        }
        assertSafeSlug(trimmedOwnerId, 'publicOwnerId');
      }
      if (
        voice !== undefined ||
        text !== undefined ||
        outName !== '' ||
        actorPrompt !== undefined ||
        voiceDescription !== undefined ||
        voiceDescriptionFile !== undefined ||
        toneInstruction !== undefined ||
        registerRaw !== undefined ||
        cultureVoiceId !== undefined ||
        model !== undefined ||
        outputFormat !== undefined ||
        quality !== undefined ||
        guidanceScale !== undefined ||
        pacingRaw !== undefined ||
        dictId !== undefined ||
        dictVersion !== undefined ||
        noDictionary ||
        stability !== undefined ||
        speed !== undefined ||
        voiceTag !== undefined ||
        tempo !== undefined ||
        maxPauseSec !== undefined ||
        profilePacing ||
        group !== undefined ||
        voiceProfileTokens.length > 0 ||
        lineTokens.length > 0 ||
        primaryOnly ||
        shootout ||
        skipExisting ||
        outDir !== undefined
      ) {
        throw new Error(
          'Single-line, batch, and --save-voice flags cannot be combined with --add-shared-voice (use --voice-name and optional --public-owner-id)',
        );
      }
      if (!voiceName || voiceName.trim().length === 0) {
        throw new Error('Missing required --voice-name <name> for --add-shared-voice');
      }
      assertCleanVoiceText(voiceName, 'voiceName');
    }

    return {
      mode: 'add-shared-voice',
      provider: 'elevenlabs',
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      addSharedVoiceId: trimmedSharedId,
      ...(trimmedOwnerId !== undefined ? { publicOwnerId: trimmedOwnerId } : {}),
      ...(voiceName !== undefined ? { voiceName: voiceName.trim() } : {}),
      outName: '',
      live,
      help,
    };
  }

  if (mode === 'plan') {
    if (shootout && voiceProfileTokens.length > 0) {
      throw new Error('Specify either --shootout or --voice-profile, not both');
    }
    if (shootout && group !== undefined) {
      throw new Error('Specify either --shootout or --group, not both');
    }

    if (!help) {
      if (provider === 'elevenlabs-design' || provider === 'elevenlabs') {
        throw new Error('--plan audition batch mode supports --provider openai or openrouter only');
      }
      if (planFile !== undefined && planFile.trim().length === 0) {
        throw new Error('Invalid --plan: file path must be non-empty');
      }
      if (skipExisting) {
        throw new Error('--skip-existing is supported only with --episode <idOrPath>');
      }
      if (
        voice !== undefined ||
        text !== undefined ||
        outName !== '' ||
        actorPrompt !== undefined ||
        voiceDescription !== undefined ||
        voiceDescriptionFile !== undefined ||
        toneInstruction !== undefined ||
        registerRaw !== undefined ||
        cultureVoiceId !== undefined ||
        outputFormat !== undefined ||
        quality !== undefined ||
        guidanceScale !== undefined ||
        pacingRaw !== undefined ||
        dictId !== undefined ||
        dictVersion !== undefined ||
        noDictionary ||
        stability !== undefined ||
        speed !== undefined ||
        voiceTag !== undefined ||
        tempo !== undefined ||
        maxPauseSec !== undefined ||
        profilePacing ||
        publicOwnerId !== undefined ||
        voiceName !== undefined
      ) {
        throw new Error(
          'Single-line flags (--voice, --text, --out, --actor-prompt, --voice-description, --voice-description-file, --tone, --register, --culture, --output-format, --quality, --guidance-scale, --pacing, --dict-id, --dict-version, --no-dictionary, --stability, --speed, --voice-tag, --tempo, --max-pause-sec, --profile-pacing, --public-owner-id, --voice-name) cannot be combined with --plan',
        );
      }
    }

    const effectiveVoiceProfiles = shootout
      ? [...SHOOTOUT_VOICE_PROFILE_IDS]
      : voiceProfileTokens.length > 0
        ? voiceProfileTokens
        : undefined;

    return {
      mode: 'plan',
      provider,
      planFile,
      ...(group !== undefined ? { group } : {}),
      ...(effectiveVoiceProfiles !== undefined ? { voiceProfiles: effectiveVoiceProfiles } : {}),
      ...(lineTokens.length > 0 ? { lines: lineTokens } : {}),
      primaryOnly: shootout ? true : primaryOnly,
      shootout,
      skipExisting: false,
      ...(outDir !== undefined ? { outDir } : {}),
      ...(model !== undefined ? { model } : {}),
      outName: '',
      live,
      help,
    };
  }

  if (mode === 'episode') {
    if (!help) {
      if (provider === 'elevenlabs-design') {
        throw new Error(
          '--episode manifest batch mode supports --provider elevenlabs, openai, or openrouter only',
        );
      }
      if (!episode || episode.trim().length === 0) {
        throw new Error('Invalid --episode: episode ID or manifest path must be non-empty');
      }
      if (group !== undefined || primaryOnly || shootout) {
        throw new Error(
          'Plan batch flags (--group, --primary-only, --shootout) cannot be combined with --episode',
        );
      }
      if (publicOwnerId !== undefined) {
        throw new Error('--public-owner-id is supported only with --add-shared-voice');
      }
      if (
        voice !== undefined ||
        text !== undefined ||
        outName !== '' ||
        actorPrompt !== undefined ||
        voiceDescription !== undefined ||
        voiceDescriptionFile !== undefined ||
        toneInstruction !== undefined ||
        registerRaw !== undefined ||
        cultureVoiceId !== undefined ||
        quality !== undefined ||
        guidanceScale !== undefined ||
        pacingRaw !== undefined ||
        voiceName !== undefined
      ) {
        throw new Error(
          'Single-line flags (--voice, --text, --out, --actor-prompt, --voice-description, --voice-description-file, --tone, --register, --culture, --quality, --guidance-scale, --pacing, --voice-name) cannot be combined with --episode',
        );
      }
      validateElevenLabsCliOptions({
        provider,
        model,
        outputFormat,
        dictId,
        dictVersion,
        noDictionary,
        stability,
        speed,
        voiceTag,
      });
    }

    return {
      mode: 'episode',
      provider,
      episode: episode?.trim(),
      ...(voiceProfileTokens.length > 0 ? { voiceProfiles: voiceProfileTokens } : {}),
      ...(lineTokens.length > 0 ? { lines: lineTokens } : {}),
      primaryOnly: false,
      shootout: false,
      skipExisting,
      ...(outDir !== undefined ? { outDir } : {}),
      ...(model !== undefined ? { model } : {}),
      ...(outputFormat !== undefined ? { outputFormat } : {}),
      ...(dictId !== undefined ? { dictId } : {}),
      ...(dictVersion !== undefined ? { dictVersion } : {}),
      ...(noDictionary ? { noDictionary: true } : {}),
      ...(stability !== undefined ? { stability } : {}),
      ...(speed !== undefined ? { speed } : {}),
      ...(voiceTag !== undefined ? { voiceTag } : {}),
      ...(tempo !== undefined ? { tempo } : {}),
      ...(maxPauseSec !== undefined ? { maxPauseSec } : {}),
      ...(profilePacing ? { profilePacing: true } : {}),
      outName: '',
      live,
      help,
    };
  }

  if (!help) {
    if (skipExisting) {
      throw new Error('--skip-existing requires --episode <idOrPath>');
    }
    if (group !== undefined || primaryOnly || shootout) {
      throw new Error(
        'Plan batch flags (--group, --primary-only, --shootout) require --plan <path>',
      );
    }
    if (lineTokens.length > 0 || outDir !== undefined) {
      throw new Error('Batch flags (--line, --out-dir) require --plan <path> or --episode <idOrPath>');
    }
    if (publicOwnerId !== undefined) {
      throw new Error('--public-owner-id is supported only with --add-shared-voice');
    }
    if (voiceName !== undefined) {
      throw new Error('--voice-name is supported only with --save-voice or --add-shared-voice');
    }
    if (voiceProfileTokens.length > 1) {
      throw new Error('--voice-profile accepts a single ID in single-line mode');
    }
    if (voiceDescription !== undefined && voiceDescriptionFile !== undefined) {
      throw new Error('Specify either --voice-description or --voice-description-file, not both');
    }
    if (voiceDescriptionFile !== undefined && voiceDescriptionFile.trim().length === 0) {
      throw new Error('Invalid --voice-description-file: file path must be non-empty');
    }
    if (
      provider !== 'elevenlabs-design' &&
      (voiceDescription !== undefined || voiceDescriptionFile !== undefined)
    ) {
      throw new Error(
        '--voice-description / --voice-description-file are supported only for --provider elevenlabs-design',
      );
    }
    if (
      provider !== 'elevenlabs-design' &&
      (quality !== undefined || guidanceScale !== undefined)
    ) {
      throw new Error(
        '--quality / --guidance-scale are supported only for --provider elevenlabs-design',
      );
    }
    validateElevenLabsCliOptions({
      provider,
      model,
      outputFormat,
      dictId,
      dictVersion,
      noDictionary,
      stability,
      speed,
      voiceTag,
    });

    if (provider === 'elevenlabs-design') {
      if (
        voiceDescription === undefined &&
        voiceDescriptionFile === undefined &&
        actorPrompt === undefined
      ) {
        throw new Error(
          'Missing required --voice-description, --voice-description-file, or --actor-prompt for --provider elevenlabs-design',
        );
      }
    } else if (!voice) {
      throw new Error('Missing required --voice <voiceName>');
    }

    if (!text) {
      throw new Error('Missing required --text <text>');
    }
    if (!outName) {
      throw new Error('Missing required --out <filename>');
    }
  }

  return {
    mode: 'single',
    provider,
    primaryOnly: false,
    shootout: false,
    skipExisting: false,
    ...(voice !== undefined ? { voice } : {}),
    text,
    ...(actorPrompt !== undefined ? { actorPrompt } : {}),
    ...(voiceDescription !== undefined ? { voiceDescription } : {}),
    ...(voiceDescriptionFile !== undefined ? { voiceDescriptionFile } : {}),
    ...(toneInstruction !== undefined ? { toneInstruction } : {}),
    ...(phoneticRegister !== undefined ? { phoneticRegister } : {}),
    ...(voiceProfileTokens.length === 1 ? { voiceProfileId: voiceProfileTokens[0] } : {}),
    ...(cultureVoiceId !== undefined ? { cultureVoiceId } : {}),
    ...(model !== undefined ? { model } : {}),
    ...(outputFormat !== undefined ? { outputFormat } : {}),
    ...(quality !== undefined ? { quality } : {}),
    ...(guidanceScale !== undefined ? { guidanceScale } : {}),
    ...(pacingMode !== undefined ? { pacingMode } : {}),
    ...(dictId !== undefined ? { dictId } : {}),
    ...(dictVersion !== undefined ? { dictVersion } : {}),
    ...(noDictionary ? { noDictionary: true } : {}),
    ...(stability !== undefined ? { stability } : {}),
    ...(speed !== undefined ? { speed } : {}),
    ...(voiceTag !== undefined ? { voiceTag } : {}),
    ...(tempo !== undefined ? { tempo } : {}),
    ...(maxPauseSec !== undefined ? { maxPauseSec } : {}),
    ...(profilePacing ? { profilePacing: true } : {}),
    outName,
    live,
    help,
  };
}

function printVoiceRenderHelp(): void {
  console.log(
    [
      'Usage: npm run voice:render -- --voice <name> --text <line> --out <file.wav> [options]',
      '       npm run voice:render -- --provider elevenlabs-design --voice-description <str> --text <line> --out <stem.wav> [options]',
      '       npm run voice:render -- --provider elevenlabs --voice <voiceId> --text <line> --out <file.wav> [options]',
      '       npm run voice:render -- --save-voice <generatedVoiceId> --voice-name <name> --voice-description <desc> [--live]',
      '       npm run voice:render -- --delete-voice <voiceId> [--live]',
      '       npm run voice:render -- --add-shared-voice <voiceId> --voice-name <name> [--public-owner-id <ownerId>] [--live]',
      '       npm run voice:render -- --sync-dictionaries [--live]',
      '       npm run voice:render -- --plan <path> [batch options]',
      '       npm run voice:render -- --episode <idOrPath> [episode batch options]',
      '',
      'Single-line options:',
      `  --provider <name>               ${VALID_VOICE_PROVIDERS.join(' | ')} (optional, default: openai)`,
      `  --voice <voiceName>             OpenAI (${VALID_OPENAI_VOICES.join(', ')}), OpenRouter gpt-audio (${VALID_GPT_AUDIO_VOICES.join(', ')}), or ElevenLabs voice ID; optional for elevenlabs-design`,
      '  --text <text>                   Source dialogue transcript (100..1000 chars after phonetic transform for elevenlabs-design)',
      '  --actor-prompt <str>            Likeness-safe acoustic Voice Profile prompt (fallback description for elevenlabs-design)',
      '  --voice-description <str>       Voice design prompt (20..1000 chars, elevenlabs-design only)',
      '  --voice-description-file <path> Read elevenlabs-design voice description from file',
      '  --tone <str>                    Line delivery toneInstruction',
      `  --register <mode>               ${VALID_PHONETIC_REGISTERS.join(' | ')}`,
      `  --pacing <mode>                 ${VALID_PACING_MODES.join(' | ')} (default: standard_banter; eleven_v3 injects [tense] [rushed]/[quietly] and defaults high_octane to stability=0)`,
      '  --voice-tag <tag>               Optional eleven_v3 square-bracket tag for standard_banter (e.g. "[briskly]"; elevenlabs only)',
      '  --voice-profile <vp_id>         Voice Profile ID for speaker-aware phonetic register',
      '  --culture <culture_id>          Culture Voice Guide ID for phonetic register fallback',
      `  --model <id>                    Override model (openai=${DEFAULT_OPENAI_TTS_MODEL}; openrouter=${DEFAULT_OPENROUTER_VOICE_MODEL}; elevenlabs-design=${DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL}; elevenlabs=${DEFAULT_ELEVENLABS_TTS_MODEL})`,
      '  --output-format <fmt>           ElevenLabs output_format token (default negotiates pcm_24000 -> mp3_44100_192 -> mp3_44100_128)',
      `  --quality <n>                   ElevenLabs Voice Design quality -1..1 (eleven_multilingual_ttv_v2 only; default: ${DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY})`,
      '  --guidance-scale <n>            ElevenLabs Voice Design guidance_scale 0..100 (optional; model default when omitted)',
      '  --dict-id <id>                  ElevenLabs pronunciation dictionary ID (elevenlabs only; requires --dict-version)',
      '  --dict-version <ver>            ElevenLabs pronunciation dictionary version ID (elevenlabs only; requires --dict-id)',
      '  --no-dictionary                 Disable auto-discovery of .sg2-vault/drafts/elevenlabs-dictionaries.json (elevenlabs only)',
      `  --stability <0|0.5|1>           ElevenLabs eleven_v3 discrete stability (${VALID_ELEVENLABS_V3_STABILITIES.join(' | ')}; elevenlabs only)`,
      `  --speed <0.7..1.2>              ElevenLabs voice_settings.speed for non-eleven_v3 models (elevenlabs only; rejected on eleven_v3)`,
      `  --tempo <0.8..1.5>              FFmpeg atempo audio multiplier in --live mode (writes 24kHz mono PCM WAV)`,
      `  --max-pause-sec <0.15..1.5>     FFmpeg silenceremove max internal pause cap in seconds in --live mode (writes 24kHz mono PCM WAV)`,
      '  --profile-pacing                Opt in to per-profile studio pacing presets (vp_hammond, vp_kasuf)',
      '  --out <filename>                Relative output path inside .sg2-vault/drafts/ (supports subdirs; container extension auto-matched on ElevenLabs live)',
      '',
      'Save Voice options (--save-voice):',
      '  --save-voice <genVoiceId>       Promote ElevenLabs Voice Design preview ID to persistent voice',
      '  --voice-name <name>             Display name for saved ElevenLabs voice',
      '  --voice-description <desc>      Voice description for saved ElevenLabs voice',
      '',
      'Delete Voice options (--delete-voice):',
      '  --delete-voice <voiceId>        Delete a saved or cloned ElevenLabs voice by ID',
      '',
      'Add Shared Voice options (--add-shared-voice):',
      '  --add-shared-voice <voiceId>    Import a voice from ElevenLabs Shared Voice Library into your account',
      '  --voice-name <name>             Display name for imported ElevenLabs voice',
      '  --public-owner-id <ownerId>     Optional shared-voice public_owner_id (auto-resolved via search if omitted)',
      '',
      'Dictionary Sync options (--sync-dictionaries):',
      '  --sync-dictionaries             Sync sg2_colloquial_military & sg2_scholarly_native IPA dictionaries to ElevenLabs',
      `  --out <filename>                Optional draft registry path (default: ${DEFAULT_ELEVENLABS_DICTIONARIES_PATH})`,
      '',
      'Plan batch options (--plan):',
      '  --plan <path>                   JSON audition plan file',
      '  --provider <name>               openai | openrouter (optional, default: openai)',
      '  --group <groupId>               Filter audition plan by register group ID',
      '  --voice-profile <ids>           Comma-separated Voice Profile IDs',
      '  --line <lineId>                 Filter to specific line ID(s)',
      '  --primary-only                  Render only first candidate voice per character',
      '  --shootout                      Shortcut: vp_mercer,vp_boone,vp_talia + --primary-only',
      `  --out-dir <subdir>              Output folder inside .sg2-vault/drafts/ (default: ${DEFAULT_VOICE_AUDITION_OUT_DIR})`,
      '',
      'Episode batch options (--episode):',
      '  --episode <idOrPath>            Compiled Episode ID (e.g. ep00) or manifest JSON path',
      '  --provider <name>               elevenlabs | openai | openrouter (optional, default: elevenlabs)',
      '  --voice-profile <ids>           Comma-separated Voice Profile IDs',
      '  --line <lineId>                 Filter to specific line ID(s)',
      '  --out-dir <subdir>              Output folder inside .sg2-vault/drafts/ (default: episodes/<episodeId>)',
      '  --skip-existing                 In --live mode, skip HTTP for existing .wav/.mp3 and run QA + sha256',
      '  --model <id>                    Override TTS model',
      '  --output-format <fmt>           ElevenLabs output_format token (elevenlabs only)',
      '  --dict-id <id>                  ElevenLabs pronunciation dictionary ID (elevenlabs only; requires --dict-version)',
      '  --dict-version <ver>            ElevenLabs pronunciation dictionary version ID (elevenlabs only; requires --dict-id)',
      '  --no-dictionary                 Disable auto-discovery of elevenlabs-dictionaries.json (elevenlabs only)',
      `  --stability <0|0.5|1>           ElevenLabs eleven_v3 discrete stability (${VALID_ELEVENLABS_V3_STABILITIES.join(' | ')}; elevenlabs only)`,
      `  --speed <0.7..1.2>              ElevenLabs voice_settings.speed for non-eleven_v3 models (elevenlabs only; rejected on eleven_v3)`,
      '  --voice-tag <tag>               Optional eleven_v3 square-bracket tag for standard_banter (elevenlabs only)',
      '  --tempo <0.8..1.5>              FFmpeg atempo audio multiplier in --live mode (writes 24kHz mono PCM WAV)',
      '  --max-pause-sec <0.15..1.5>     FFmpeg silenceremove max internal pause cap in seconds in --live mode (writes 24kHz mono PCM WAV)',
      '  --profile-pacing                Opt in to per-profile studio pacing presets (vp_hammond, vp_kasuf)',
      '',
      'Execution mode:',
      '  --dry-run                       Preview request(s) without API call or file write (default)',
      '  --live                          Call provider API, write audio, and run voice QA (requires confirmation)',
      '  --help, -h                      Show this help message',
    ].join('\n'),
  );
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  (async () => {
    const parsed = parseVoiceRenderCliArgs(process.argv.slice(2));
    if (parsed.help) {
      printVoiceRenderHelp();
      return;
    }

    if (parsed.mode === 'sync-dictionaries') {
      const result = await syncElevenLabsPronunciationDictionaries({
        ...(parsed.outName ? { outPath: parsed.outName } : {}),
        live: parsed.live,
      });

      if (result.mode === 'dry-run') {
        console.log('[voice:render] DRY-RUN sync-dictionaries (no API call, no file written)');
      } else {
        console.log(`[voice:render] LIVE sync-dictionaries -> ${result.outputPath}`);
      }
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (parsed.mode === 'save-voice') {
      const result = await saveElevenLabsDesignedVoice({
        generatedVoiceId: parsed.saveVoiceId as string,
        voiceName: parsed.voiceName as string,
        voiceDescription: parsed.voiceDescription as string,
        live: parsed.live,
      });

      if (result.mode === 'dry-run') {
        console.log('[voice:render] DRY-RUN save-voice (no API call)');
      } else {
        console.log(`[voice:render] LIVE save-voice -> ${result.voiceId} (${result.name})`);
      }
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (parsed.mode === 'delete-voice') {
      const result = await deleteElevenLabsVoice({
        voiceId: parsed.deleteVoiceId as string,
        live: parsed.live,
      });

      if (result.mode === 'dry-run') {
        console.log('[voice:render] DRY-RUN delete-voice (no API call)');
      } else {
        console.log(`[voice:render] LIVE delete-voice -> ${result.voiceId} (${result.status})`);
      }
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (parsed.mode === 'add-shared-voice') {
      const result = await addElevenLabsSharedVoice({
        voiceId: parsed.addSharedVoiceId as string,
        voiceName: parsed.voiceName as string,
        ...(parsed.publicOwnerId !== undefined ? { publicOwnerId: parsed.publicOwnerId } : {}),
        live: parsed.live,
      });

      if (result.mode === 'dry-run') {
        console.log('[voice:render] DRY-RUN add-shared-voice (no API call)');
      } else {
        console.log(`[voice:render] LIVE add-shared-voice -> ${result.voiceId} (${result.name})`);
      }
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (parsed.mode === 'plan') {
      const result = await renderVoiceAuditionPlan({
        planFile: parsed.planFile,
        provider: parsed.provider,
        group: parsed.group,
        // --shootout implies SHOOTOUT_VOICE_PROFILE_IDS inside renderVoiceAuditionPlan; omit parsed.voiceProfiles to avoid triggering the mutual-exclusion check.
        voiceProfiles: parsed.shootout ? undefined : parsed.voiceProfiles,
        lines: parsed.lines,
        primaryOnly: parsed.primaryOnly,
        shootout: parsed.shootout,
        outDir: parsed.outDir,
        model: parsed.model,
        live: parsed.live,
      });

      if (result.mode === 'dry-run') {
        console.log(
          `[voice:render] DRY-RUN plan (${result.totalTakes} take(s), no API call, no file written)`,
        );
      } else {
        console.log(`[voice:render] LIVE plan -> ${result.totalTakes} take(s) written`);
      }
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (parsed.mode === 'episode') {
      const result = await renderEpisodeManifestVoices({
        episode: parsed.episode as string,
        provider: parsed.provider,
        voiceProfiles: parsed.voiceProfiles,
        lines: parsed.lines,
        outDir: parsed.outDir,
        skipExisting: parsed.skipExisting,
        model: parsed.model,
        outputFormat: parsed.outputFormat,
        dictId: parsed.dictId,
        dictVersion: parsed.dictVersion,
        noDictionary: parsed.noDictionary,
        stability: parsed.stability,
        speed: parsed.speed,
        voiceTag: parsed.voiceTag,
        tempo: parsed.tempo,
        maxPauseSec: parsed.maxPauseSec,
        profilePacing: parsed.profilePacing,
        live: parsed.live,
      });

      if (result.mode === 'dry-run') {
        console.log(
          `[voice:render] DRY-RUN episode ${result.episodeId} (${result.totalLines} line(s), no API call, no file written)`,
        );
      } else {
        console.log(
          `[voice:render] LIVE episode ${result.episodeId} -> ${result.renderedCount} rendered, ${result.skippedExistingCount} skipped-existing (report: ${result.reportPath})`,
        );
      }
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    const result = await renderVoiceAsset({
      provider: parsed.provider,
      voice: parsed.voice,
      text: parsed.text as string,
      outName: parsed.outName,
      actorPrompt: parsed.actorPrompt,
      voiceDescription: parsed.voiceDescription,
      voiceDescriptionFile: parsed.voiceDescriptionFile,
      toneInstruction: parsed.toneInstruction,
      phoneticRegister: parsed.phoneticRegister,
      voiceProfileId: parsed.voiceProfileId,
      cultureVoiceId: parsed.cultureVoiceId,
      model: parsed.model,
      outputFormat: parsed.outputFormat,
      quality: parsed.quality,
      guidanceScale: parsed.guidanceScale,
      pacingMode: parsed.pacingMode,
      dictId: parsed.dictId,
      dictVersion: parsed.dictVersion,
      noDictionary: parsed.noDictionary,
      stability: parsed.stability,
      speed: parsed.speed,
      voiceTag: parsed.voiceTag,
      tempo: parsed.tempo,
      maxPauseSec: parsed.maxPauseSec,
      profilePacing: parsed.profilePacing,
      live: parsed.live,
    });

    if (result.mode === 'dry-run') {
      console.log('[voice:render] DRY-RUN (no API call, no file written)');
    } else if (result.previews && result.previews.length > 0) {
      console.log(
        `[voice:render] LIVE -> ${result.previews.length} preview(s) (first: ${result.outputPath})`,
      );
    } else {
      console.log(`[voice:render] LIVE -> ${result.outputPath}`);
    }
    console.log(JSON.stringify(result, null, 2));
  })().catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[voice:render] ERROR: ${message}`);
    process.exit(1);
  });
}
