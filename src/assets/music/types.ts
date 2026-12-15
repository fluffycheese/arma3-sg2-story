/**
 * Shared constants and type definitions for the multi-provider music draft renderer (ADR-0010).
 */

export const OPENROUTER_CHAT_COMPLETIONS_URL = 'https://openrouter.ai/api/v1/chat/completions';
export const DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL = 'google/lyria-3-clip-preview';
export const DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL = 'google/lyria-3-pro-preview';
export const ELEVENLABS_MUSIC_URL = 'https://api.elevenlabs.io/v1/music';
export const DEFAULT_ELEVENLABS_MUSIC_MODEL = 'music_v2_5';
export const VALID_MUSIC_PROVIDERS = ['openrouter', 'elevenlabs'] as const;
export const VALID_MUSIC_TIERS = ['pilot', 'master'] as const;

export const MIN_ELEVENLABS_MUSIC_LENGTH_MS = 3000;
export const MAX_ELEVENLABS_MUSIC_LENGTH_MS = 600000;
export const MIN_ELEVENLABS_SECTION_DURATION_MS = 1000;
export const MAX_ELEVENLABS_PLAN_SECTIONS = 30;
export const MIN_ELEVENLABS_CHUNK_DURATION_MS = 3000;
export const MAX_ELEVENLABS_CHUNK_DURATION_MS = 120000;
export const MAX_ELEVENLABS_PLAN_CHUNKS = 30;
export const MAX_ELEVENLABS_CHUNK_STYLES = 50;
export const MAX_ELEVENLABS_CHUNK_LINE_CHARS = 200;
export const VALID_ELEVENLABS_CONTEXT_ADHERENCE = ['low', 'medium', 'high'] as const;

export type MusicProvider = (typeof VALID_MUSIC_PROVIDERS)[number];
export type MusicTier = (typeof VALID_MUSIC_TIERS)[number];
export type AudioContainerFormat = 'wav' | 'mp3' | 'ogg' | 'flac' | 'unknown';

export interface OpenRouterMusicConfig {
  tier: MusicTier;
  model: string;
  apiKey?: string;
}

export interface ElevenLabsMusicConfig {
  model: string;
  apiKey?: string;
}

export type ElevenLabsContextAdherence = (typeof VALID_ELEVENLABS_CONTEXT_ADHERENCE)[number];

export interface ElevenLabsCompositionSection {
  section_name: string;
  positive_local_styles: string[];
  negative_local_styles: string[];
  duration_ms: number;
  lines: string[];
}

export interface ElevenLabsV1CompositionPlan {
  positive_global_styles: string[];
  negative_global_styles?: string[];
  sections: ElevenLabsCompositionSection[];
}

export interface ElevenLabsGenerationChunk {
  text: string;
  duration_ms: number;
  positive_styles: string[];
  negative_styles?: string[];
  context_adherence?: ElevenLabsContextAdherence;
}

export interface ElevenLabsV2CompositionPlan {
  chunks: ElevenLabsGenerationChunk[];
}

export type ElevenLabsCompositionPlan =
  | ElevenLabsV1CompositionPlan
  | ElevenLabsV2CompositionPlan;

export interface ValidatedElevenLabsCompositionPlan {
  plan: ElevenLabsCompositionPlan;
  sectionCount: number;
  totalDurationMs: number;
  planSchema: 'v1' | 'v2';
}

export interface BuildOpenRouterMusicRequestOptions {
  prompt: string;
  model?: string;
  tier?: string;
  refPaths?: string[];
  seed?: number;
  rootDir?: string;
}

export interface BuiltOpenRouterMusicRequest {
  url: string;
  kind: 'json';
  body: string;
  contentType: 'application/json';
}

export interface BuildElevenLabsMusicRequestOptions {
  prompt?: string;
  plan?: unknown;
  planFile?: string;
  model?: string;
  lengthMs?: number;
  outputFormat?: string;
  forceInstrumental?: boolean;
  respectSectionsDurations?: boolean;
  seed?: number;
  refPaths?: string[];
  rootDir?: string;
}

export interface BuiltElevenLabsMusicRequest {
  url: string;
  kind: 'json';
  body: string;
  contentType: 'application/json';
  inputMode: 'prompt' | 'composition_plan';
  model: string;
  planSchema?: 'v1' | 'v2';
  outputFormat?: string;
  forceInstrumental?: boolean;
  lengthMs?: number;
  respectSectionsDurations?: boolean;
  sectionCount?: number;
  totalDurationMs?: number;
}

export interface ExtractedOpenRouterAudio {
  audioBuffer?: Buffer;
  audioUrl?: string;
  assistantText?: string;
}

export interface RenderMusicAssetOptions {
  provider?: string;
  prompt?: string;
  plan?: unknown;
  planFile?: string;
  outName: string;
  tier?: string;
  model?: string;
  refPaths?: string[];
  seed?: number;
  lengthMs?: number;
  outputFormat?: string;
  forceInstrumental?: boolean;
  respectSectionsDurations?: boolean;
  live?: boolean;
  confirm?: boolean;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface RenderMusicDryRunResult {
  mode: 'dry-run';
  written: false;
  provider: MusicProvider;
  endpoint: string;
  tier?: MusicTier;
  model: string;
  seed?: number;
  refPaths: string[];
  outputPath: string;
  promptChars?: number;
  totalDurationMs?: number;
  sectionCount?: number;
  forceInstrumental?: boolean;
  lengthMs?: number;
  outputFormat?: string;
  respectSectionsDurations?: boolean;
}

export interface RenderMusicLiveResult {
  mode: 'live';
  written: true;
  provider: MusicProvider;
  outputPath: string;
  sha256: string;
  bytes: number;
  detectedFormat: AudioContainerFormat;
  endpoint: string;
  tier?: MusicTier;
  model: string;
  seed?: number;
  refPaths: string[];
  promptChars?: number;
  assistantText?: string;
  totalDurationMs?: number;
  sectionCount?: number;
  forceInstrumental?: boolean;
  lengthMs?: number;
  outputFormat?: string;
  respectSectionsDurations?: boolean;
}

export type RenderMusicAssetResult = RenderMusicDryRunResult | RenderMusicLiveResult;

export interface ParsedMusicRenderCliArgs {
  provider: MusicProvider;
  prompt?: string;
  promptFile?: string;
  planFile?: string;
  cueId?: string;
  outName: string;
  tier: MusicTier;
  model?: string;
  refPaths: string[];
  seed?: number;
  lengthMs?: number;
  outputFormat?: string;
  forceInstrumental?: boolean;
  respectSectionsDurations?: boolean;
  live: boolean;
  confirm?: boolean;
  list?: boolean;
  help: boolean;
}
