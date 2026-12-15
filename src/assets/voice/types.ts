/**
 * Shared TypeScript contracts for multi-provider voice rendering.
 */

import type { PhoneticRegister } from '../../cast/phonetics.ts';
import type { PacingMode } from '../../schema/manifest.ts';

export const VALID_VOICE_PROVIDERS = [
  'openai',
  'openrouter',
  'elevenlabs-design',
  'elevenlabs',
] as const;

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

export const VALID_ELEVENLABS_V3_STABILITIES = [0, 0.5, 1] as const;

export type VoiceProvider = (typeof VALID_VOICE_PROVIDERS)[number];
export type OpenAiVoice = (typeof VALID_OPENAI_VOICES)[number];
export type GptAudioVoice = (typeof VALID_GPT_AUDIO_VOICES)[number];
export type ElevenLabsV3Stability = (typeof VALID_ELEVENLABS_V3_STABILITIES)[number];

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

export interface VoicePostProcessPassOptions {
  tempo?: number;
  maxPauseSec?: number;
  env?: Record<string, string | undefined>;
  execFfmpegImpl?: FfmpegVoiceExecImpl;
}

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
  confirm?: boolean;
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
  confirm?: boolean;
  list?: boolean;
  help: boolean;
}
