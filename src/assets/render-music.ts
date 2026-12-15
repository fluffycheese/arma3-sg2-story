/**
 * Zero-Dependency Stateless Multi-Provider Music Draft Renderer CLI (OpenRouter & ElevenLabs, ADR-0010).
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { assertLiveRenderConfirmed, estimateMusicRenderCost } from './live-guardrail.ts';
import {
  listAllMusicCueIds,
  loadMusicRegistry,
  resolveMusicCueSpec,
} from './music-registry.ts';
import { resolveDraftOutputPath } from './render-art.ts';
import { computeSha256, DEFAULT_VAULT_DIR, loadRepoEnv } from './vault.ts';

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
const ELEVENLABS_OUTPUT_FORMAT_RE = /^[a-z0-9_]+$/i;

export type MusicProvider = (typeof VALID_MUSIC_PROVIDERS)[number];
export type MusicTier = (typeof VALID_MUSIC_TIERS)[number];
export type AudioContainerFormat = 'wav' | 'mp3' | 'ogg' | 'flac' | 'unknown';

export const FORBIDDEN_MUSIC_HYGIENE_PATTERNS: readonly RegExp[] = [
  /\bdavid\s+arnold\b/i,
  /\bjoel\s+goldsmith\b/i,
  /\bjohn\s+williams\b/i,
  /\bhans\s+zimmer\b/i,
  /\bjerry\s+goldsmith\b/i,
  /\bbear\s+mccreary\b/i,
  /\bhoward\s+shore\b/i,
  /\bjames\s+horner\b/i,
  /\bstargate\b/i,
  /\bsg-1\b/i,
  /\bsg1\b/i,
  /\bdisney\b/i,
  /\bpixar\b/i,
  /\bsounds\s+like\b/i,
  /\bimpersonate\b/i,
  /\bin\s+the\s+style\s+of\b/i,
  /\bcover\s+of\b/i,
  /\bcopy\s+of\b/i,
  /\bremix\s+of\b/i,
];

const FORBIDDEN_AUDIO_REF_EXTS = new Set([
  '.mp3',
  '.wav',
  '.ogg',
  '.flac',
  '.m4a',
  '.aac',
  '.wma',
  '.aiff',
  '.opus',
]);

const REF_IMAGE_MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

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

/**
 * Checks a music prompt for forbidden composer names, franchise titles, or mimicry phrasing.
 * Returns a descriptive error string on violation, or null when clean.
 */
export function checkMusicPromptHygiene(prompt: string): string | null {
  for (const pattern of FORBIDDEN_MUSIC_HYGIENE_PATTERNS) {
    const match = prompt.match(pattern);
    if (match) {
      return `Forbidden composer, franchise title, or mimicry phrase "${match[0]}" found in music prompt`;
    }
  }
  return null;
}

/**
 * Resolves OpenRouter music tier/model and optional API key from repo-local .env and runtime env.
 * Never reads sibling repositories' .env files and only requires OPENROUTER_API_KEY when live=true.
 */
export function resolveOpenRouterMusicConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  tier?: string;
  model?: string;
  live?: boolean;
}): OpenRouterMusicConfig {
  const tier = assertValidOption(options?.tier ?? 'pilot', VALID_MUSIC_TIERS, 'tier');
  const rootDir = options?.rootDir ?? process.cwd();
  const merged = resolveMergedEnv(rootDir, options?.env);

  const tierDefaultModel =
    tier === 'master'
      ? (merged.OPENROUTER_MUSIC_MASTER_MODEL ?? '').trim() || DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL
      : (merged.OPENROUTER_MUSIC_PILOT_MODEL ?? '').trim() || DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL;

  const model = options?.model?.trim() || tierDefaultModel;
  const apiKey = (merged.OPENROUTER_API_KEY ?? '').trim();

  if (options?.live === true && !apiKey) {
    throw new Error('Missing OPENROUTER_API_KEY in .env or environment for --live rendering');
  }

  return {
    tier,
    model,
    apiKey: apiKey || undefined,
  };
}

/**
 * Resolves ElevenLabs music model and optional API key from repo-local .env and runtime env.
 * Precedence: explicit model -> runtime ELEVENLABS_MUSIC_MODEL -> repo .env ELEVENLABS_MUSIC_MODEL -> music_v2_5.
 */
export function resolveElevenLabsMusicConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): ElevenLabsMusicConfig {
  const rootDir = options?.rootDir ?? process.cwd();
  const merged = resolveMergedEnv(rootDir, options?.env);

  const envModel = (merged.ELEVENLABS_MUSIC_MODEL ?? '').trim();
  const model = options?.model?.trim() || envModel || DEFAULT_ELEVENLABS_MUSIC_MODEL;
  const apiKey = (merged.ELEVENLABS_API_KEY ?? '').trim();

  if (options?.live === true && !apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }

  return {
    model,
    apiKey: apiKey || undefined,
  };
}

/**
 * Validates parameters and builds a stateless OpenRouter Chat Completions JSON request
 * with text+image -> text+audio modalities (never sending audio.voice or audio reference files).
 */
export function buildOpenRouterMusicRequest(
  options: BuildOpenRouterMusicRequestOptions,
): BuiltOpenRouterMusicRequest {
  if (typeof options.prompt !== 'string' || options.prompt.trim().length === 0) {
    throw new Error('Music prompt must be a non-empty string');
  }
  const hygieneViolation = checkMusicPromptHygiene(options.prompt);
  if (hygieneViolation) {
    throw new Error(hygieneViolation);
  }

  const tier = assertValidOption(options.tier ?? 'pilot', VALID_MUSIC_TIERS, 'tier');
  const fallbackModel =
    tier === 'master' ? DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL : DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL;
  const model = (options.model ?? fallbackModel).trim();
  if (!model) {
    throw new Error('OpenRouter music model must be a non-empty string');
  }

  if (
    options.seed !== undefined &&
    (typeof options.seed !== 'number' || !Number.isInteger(options.seed))
  ) {
    throw new Error(`Invalid seed "${String(options.seed)}": expected an integer`);
  }

  const refPaths = options.refPaths ?? [];
  const rootDir = options.rootDir ?? process.cwd();

  let messageContent:
    | string
    | Array<
        | { type: 'text'; text: string }
        | { type: 'image_url'; image_url: { url: string } }
      >;

  if (refPaths.length === 0) {
    messageContent = options.prompt;
  } else {
    const contentParts: Array<
      | { type: 'text'; text: string }
      | { type: 'image_url'; image_url: { url: string } }
    > = [{ type: 'text', text: options.prompt }];

    for (const rawRefPath of refPaths) {
      const absRefPath = path.resolve(rootDir, rawRefPath);
      const ext = path.extname(absRefPath).toLowerCase();
      if (FORBIDDEN_AUDIO_REF_EXTS.has(ext)) {
        throw new Error(
          `Audio reference files (${ext}) are forbidden for copyright hygiene and modality rules; --ref accepts visual keyframe images only (.png, .jpg, .jpeg, .webp)`,
        );
      }
      const mimeType = REF_IMAGE_MIME_BY_EXT[ext];
      if (!mimeType) {
        throw new Error(
          `Unsupported reference image format "${ext || '(none)'}" for "${rawRefPath}": expected .png, .jpg, .jpeg, or .webp`,
        );
      }
      if (!fs.existsSync(absRefPath) || !fs.statSync(absRefPath).isFile()) {
        throw new Error(`Reference image file not found: ${rawRefPath}`);
      }
      const base64 = fs.readFileSync(absRefPath).toString('base64');
      contentParts.push({
        type: 'image_url',
        image_url: {
          url: `data:${mimeType};base64,${base64}`,
        },
      });
    }
    messageContent = contentParts;
  }

  const payload: Record<string, unknown> = {
    model,
    modalities: ['text', 'audio'],
    stream: true,
    messages: [
      {
        role: 'user',
        content: messageContent,
      },
    ],
  };

  if (options.seed !== undefined) {
    payload.seed = options.seed;
  }

  return {
    url: OPENROUTER_CHAT_COMPLETIONS_URL,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
  };
}

function assertCleanCompositionPlanText(value: string, fieldPath: string): void {
  const violation = checkMusicPromptHygiene(value);
  if (violation) {
    throw new Error(`${violation} (in ${fieldPath})`);
  }
}

function validatePlanStringArray(
  value: unknown,
  fieldPath: string,
  options?: { requireNonEmptyArray?: boolean; requireNonEmptyItems?: boolean; maxItems?: number },
): string[] {
  if (!Array.isArray(value)) {
    throw new Error(`${fieldPath} must be an array of strings`);
  }
  if (options?.requireNonEmptyArray && value.length === 0) {
    throw new Error(`${fieldPath} must be a non-empty array of strings`);
  }
  if (options?.maxItems !== undefined && value.length > options.maxItems) {
    throw new Error(`${fieldPath} must have at most ${options.maxItems} items`);
  }
  const out: string[] = [];
  for (let i = 0; i < value.length; i += 1) {
    const item = value[i];
    if (typeof item !== 'string') {
      throw new Error(`${fieldPath}[${i}] must be a string`);
    }
    if (options?.requireNonEmptyItems && item.trim().length === 0) {
      throw new Error(`${fieldPath}[${i}] must be a non-empty string`);
    }
    assertCleanCompositionPlanText(item, `${fieldPath}[${i}]`);
    out.push(item);
  }
  return out;
}

function assertValidTotalPlanDuration(totalDurationMs: number): void {
  if (
    totalDurationMs < MIN_ELEVENLABS_MUSIC_LENGTH_MS ||
    totalDurationMs > MAX_ELEVENLABS_MUSIC_LENGTH_MS
  ) {
    throw new Error(
      `composition_plan total duration ${totalDurationMs}ms must be between ${MIN_ELEVENLABS_MUSIC_LENGTH_MS} and ${MAX_ELEVENLABS_MUSIC_LENGTH_MS}ms`,
    );
  }
}

function validateV1CompositionPlan(
  planObj: Record<string, unknown>,
): ValidatedElevenLabsCompositionPlan {
  const positiveGlobalStyles = validatePlanStringArray(
    planObj.positive_global_styles,
    'composition_plan.positive_global_styles',
    { requireNonEmptyArray: true, requireNonEmptyItems: true },
  );

  let negativeGlobalStyles: string[] | undefined;
  if (planObj.negative_global_styles !== undefined) {
    negativeGlobalStyles = validatePlanStringArray(
      planObj.negative_global_styles,
      'composition_plan.negative_global_styles',
    );
  }

  if (
    !Array.isArray(planObj.sections) ||
    planObj.sections.length < 1 ||
    planObj.sections.length > MAX_ELEVENLABS_PLAN_SECTIONS
  ) {
    throw new Error(
      `composition_plan.sections must be an array of 1 to ${MAX_ELEVENLABS_PLAN_SECTIONS} section objects`,
    );
  }

  const sections: ElevenLabsCompositionSection[] = [];
  let totalDurationMs = 0;

  for (let i = 0; i < planObj.sections.length; i += 1) {
    const rawSection = planObj.sections[i];
    const sectionPrefix = `composition_plan.sections[${i}]`;
    if (!rawSection || typeof rawSection !== 'object' || Array.isArray(rawSection)) {
      throw new Error(`${sectionPrefix} must be an object`);
    }
    const sec = rawSection as Record<string, unknown>;

    if (typeof sec.section_name !== 'string' || sec.section_name.trim().length === 0) {
      throw new Error(`${sectionPrefix}.section_name must be a non-empty string`);
    }
    assertCleanCompositionPlanText(sec.section_name, `${sectionPrefix}.section_name`);

    const positiveLocalStyles = validatePlanStringArray(
      sec.positive_local_styles,
      `${sectionPrefix}.positive_local_styles`,
    );
    const negativeLocalStyles = validatePlanStringArray(
      sec.negative_local_styles,
      `${sectionPrefix}.negative_local_styles`,
    );
    const lines = validatePlanStringArray(sec.lines, `${sectionPrefix}.lines`);

    if (
      typeof sec.duration_ms !== 'number' ||
      !Number.isInteger(sec.duration_ms) ||
      sec.duration_ms < MIN_ELEVENLABS_SECTION_DURATION_MS
    ) {
      throw new Error(
        `${sectionPrefix}.duration_ms must be an integer >= ${MIN_ELEVENLABS_SECTION_DURATION_MS}`,
      );
    }

    totalDurationMs += sec.duration_ms;
    sections.push({
      section_name: sec.section_name,
      positive_local_styles: positiveLocalStyles,
      negative_local_styles: negativeLocalStyles,
      duration_ms: sec.duration_ms,
      lines,
    });
  }

  assertValidTotalPlanDuration(totalDurationMs);

  return {
    plan: {
      positive_global_styles: positiveGlobalStyles,
      ...(negativeGlobalStyles !== undefined
        ? { negative_global_styles: negativeGlobalStyles }
        : {}),
      sections,
    },
    sectionCount: sections.length,
    totalDurationMs,
    planSchema: 'v1',
  };
}

function validateV2CompositionPlan(
  planObj: Record<string, unknown>,
): ValidatedElevenLabsCompositionPlan {
  if (
    !Array.isArray(planObj.chunks) ||
    planObj.chunks.length < 1 ||
    planObj.chunks.length > MAX_ELEVENLABS_PLAN_CHUNKS
  ) {
    throw new Error(
      `composition_plan.chunks must be an array of 1 to ${MAX_ELEVENLABS_PLAN_CHUNKS} chunk objects`,
    );
  }

  const chunks: ElevenLabsGenerationChunk[] = [];
  let totalDurationMs = 0;

  for (let i = 0; i < planObj.chunks.length; i += 1) {
    const rawChunk = planObj.chunks[i];
    const chunkPrefix = `composition_plan.chunks[${i}]`;
    if (!rawChunk || typeof rawChunk !== 'object' || Array.isArray(rawChunk)) {
      throw new Error(`${chunkPrefix} must be an object`);
    }
    const chunk = rawChunk as Record<string, unknown>;

    if (typeof chunk.text !== 'string' || chunk.text.trim().length === 0) {
      throw new Error(`${chunkPrefix}.text must be a non-empty string`);
    }
    const textLines = chunk.text.split(/\r?\n/);
    for (let lineIdx = 0; lineIdx < textLines.length; lineIdx += 1) {
      const line = textLines[lineIdx];
      if (line.length > MAX_ELEVENLABS_CHUNK_LINE_CHARS) {
        throw new Error(
          `${chunkPrefix}.text line ${lineIdx + 1} exceeds maximum ${MAX_ELEVENLABS_CHUNK_LINE_CHARS} characters (got ${line.length})`,
        );
      }
    }
    assertCleanCompositionPlanText(chunk.text, `${chunkPrefix}.text`);

    if (
      typeof chunk.duration_ms !== 'number' ||
      !Number.isInteger(chunk.duration_ms) ||
      chunk.duration_ms < MIN_ELEVENLABS_CHUNK_DURATION_MS ||
      chunk.duration_ms > MAX_ELEVENLABS_CHUNK_DURATION_MS
    ) {
      throw new Error(
        `${chunkPrefix}.duration_ms must be an integer between ${MIN_ELEVENLABS_CHUNK_DURATION_MS} and ${MAX_ELEVENLABS_CHUNK_DURATION_MS}`,
      );
    }

    const positiveStyles = validatePlanStringArray(
      chunk.positive_styles,
      `${chunkPrefix}.positive_styles`,
      {
        requireNonEmptyArray: true,
        requireNonEmptyItems: true,
        maxItems: MAX_ELEVENLABS_CHUNK_STYLES,
      },
    );

    let negativeStyles: string[] | undefined;
    if (chunk.negative_styles !== undefined) {
      negativeStyles = validatePlanStringArray(
        chunk.negative_styles,
        `${chunkPrefix}.negative_styles`,
        {
          requireNonEmptyArray: false,
          requireNonEmptyItems: true,
          maxItems: MAX_ELEVENLABS_CHUNK_STYLES,
        },
      );
    }

    let contextAdherence: ElevenLabsContextAdherence | undefined;
    if (chunk.context_adherence !== undefined) {
      if (
        typeof chunk.context_adherence !== 'string' ||
        !(VALID_ELEVENLABS_CONTEXT_ADHERENCE as readonly string[]).includes(chunk.context_adherence)
      ) {
        throw new Error(
          `Invalid ${chunkPrefix}.context_adherence "${String(chunk.context_adherence)}": expected one of ${VALID_ELEVENLABS_CONTEXT_ADHERENCE.join(', ')}`,
        );
      }
      contextAdherence = chunk.context_adherence as ElevenLabsContextAdherence;
    }

    totalDurationMs += chunk.duration_ms;
    chunks.push({
      text: chunk.text,
      duration_ms: chunk.duration_ms,
      positive_styles: positiveStyles,
      ...(negativeStyles !== undefined ? { negative_styles: negativeStyles } : {}),
      ...(contextAdherence !== undefined ? { context_adherence: contextAdherence } : {}),
    });
  }

  assertValidTotalPlanDuration(totalDurationMs);

  return {
    plan: { chunks },
    sectionCount: chunks.length,
    totalDurationMs,
    planSchema: 'v2',
  };
}

/**
 * Validates an ElevenLabs Music composition_plan object (v1 sections or v2 chunks)
 * against API bounds, optional model compatibility, and checkMusicPromptHygiene.
 */
export function validateAndCheckCompositionPlan(
  rawPlan: unknown,
  model?: string,
): ValidatedElevenLabsCompositionPlan {
  if (!rawPlan || typeof rawPlan !== 'object' || Array.isArray(rawPlan)) {
    throw new Error('composition_plan must be a JSON object');
  }
  const planObj = rawPlan as Record<string, unknown>;
  const hasChunks = Object.prototype.hasOwnProperty.call(planObj, 'chunks') && planObj.chunks !== undefined;
  const hasSections =
    Object.prototype.hasOwnProperty.call(planObj, 'sections') && planObj.sections !== undefined;

  if (hasChunks && hasSections) {
    throw new Error('composition_plan cannot mix v2 "chunks" and v1 "sections" schemas');
  }
  if (
    hasChunks &&
    (planObj.positive_global_styles !== undefined || planObj.negative_global_styles !== undefined)
  ) {
    throw new Error(
      'composition_plan v2 "chunks" schema cannot include v1 global style fields (positive_global_styles / negative_global_styles)',
    );
  }

  const normalizedModel = model?.trim();
  if (normalizedModel && normalizedModel.startsWith('music_v2')) {
    if (hasSections) {
      throw new Error(
        `Composition plan uses v1 "sections" schema, which is incompatible with model "${normalizedModel}" (requires v2 "chunks" schema)`,
      );
    }
    if (!hasChunks) {
      throw new Error(
        `Model "${normalizedModel}" requires a v2 composition_plan with a "chunks" array`,
      );
    }
  } else if (normalizedModel === 'music_v1') {
    if (hasChunks) {
      throw new Error(
        'Composition plan uses v2 "chunks" schema, which is incompatible with model "music_v1" (requires v1 "sections" schema)',
      );
    }
    if (
      !hasSections &&
      planObj.positive_global_styles === undefined &&
      planObj.negative_global_styles === undefined
    ) {
      throw new Error('Model "music_v1" requires a v1 composition_plan with a "sections" array');
    }
  }

  if (hasChunks) {
    return validateV2CompositionPlan(planObj);
  }
  if (
    hasSections ||
    planObj.positive_global_styles !== undefined ||
    planObj.negative_global_styles !== undefined
  ) {
    return validateV1CompositionPlan(planObj);
  }

  throw new Error(
    'composition_plan must define either "chunks" (music_v2/music_v2_5) or "sections" (music_v1)',
  );
}

/**
 * Validates parameters and builds a stateless ElevenLabs Music API (POST /v1/music) JSON request
 * supporting mutually exclusive Prompt Mode and Composition Plan Mode.
 */
export function buildElevenLabsMusicRequest(
  options: BuildElevenLabsMusicRequestOptions,
): BuiltElevenLabsMusicRequest {
  if (options.refPaths && options.refPaths.length > 0) {
    throw new Error('--ref visual keyframes are supported only for --provider openrouter');
  }

  const model = (options.model ?? DEFAULT_ELEVENLABS_MUSIC_MODEL).trim();
  if (!model) {
    throw new Error('ElevenLabs music model must be a non-empty string');
  }

  if (
    options.seed !== undefined &&
    (typeof options.seed !== 'number' || !Number.isInteger(options.seed))
  ) {
    throw new Error(`Invalid seed "${String(options.seed)}": expected an integer`);
  }

  let outputFormat: string | undefined;
  if (options.outputFormat !== undefined) {
    if (
      typeof options.outputFormat !== 'string' ||
      !ELEVENLABS_OUTPUT_FORMAT_RE.test(options.outputFormat)
    ) {
      throw new Error(
        `Invalid outputFormat "${String(options.outputFormat)}": expected a non-empty token matching ${ELEVENLABS_OUTPUT_FORMAT_RE.source}`,
      );
    }
    outputFormat = options.outputFormat;
  }

  const url = outputFormat
    ? `${ELEVENLABS_MUSIC_URL}?output_format=${encodeURIComponent(outputFormat)}`
    : ELEVENLABS_MUSIC_URL;

  const hasPrompt = options.prompt !== undefined;
  const hasPlan = options.plan !== undefined;
  const hasPlanFile = options.planFile !== undefined;

  if (hasPlan && hasPlanFile) {
    throw new Error('Specify either plan or planFile, not both');
  }

  const isPlanMode = hasPlan || hasPlanFile;
  if (hasPrompt && isPlanMode) {
    throw new Error('Specify either prompt/promptFile or plan/planFile, not both');
  }
  if (!hasPrompt && !isPlanMode) {
    throw new Error('ElevenLabs music request requires either prompt or plan/planFile');
  }

  if (isPlanMode) {
    if (options.lengthMs !== undefined) {
      throw new Error(
        'Specify either lengthMs (prompt mode) or plan/planFile (composition plan mode), not both',
      );
    }

    let rawPlan: unknown = options.plan;
    if (hasPlanFile) {
      if (typeof options.planFile !== 'string' || options.planFile.trim().length === 0) {
        throw new Error('Composition plan file path must be a non-empty string');
      }
      const rootDir = options.rootDir ?? process.cwd();
      const absPlanPath = path.resolve(rootDir, options.planFile);
      if (!fs.existsSync(absPlanPath) || !fs.statSync(absPlanPath).isFile()) {
        throw new Error(`Composition plan file not found: ${options.planFile}`);
      }
      const rawJsonText = fs.readFileSync(absPlanPath, 'utf8');
      try {
        rawPlan = JSON.parse(rawJsonText) as unknown;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new Error(`Invalid JSON in composition plan file "${options.planFile}": ${msg}`);
      }
    }

    const validated = validateAndCheckCompositionPlan(rawPlan, model);
    const isV1 = validated.planSchema === 'v1';
    const respectSectionsDurations = isV1
      ? (options.respectSectionsDurations ?? true)
      : undefined;

    const payload: Record<string, unknown> = {
      model_id: model,
      composition_plan: validated.plan,
      ...(isV1 ? { respect_sections_durations: respectSectionsDurations } : {}),
      ...(options.seed !== undefined ? { seed: options.seed } : {}),
    };

    return {
      url,
      kind: 'json',
      body: JSON.stringify(payload),
      contentType: 'application/json',
      inputMode: 'composition_plan',
      model,
      planSchema: validated.planSchema,
      ...(outputFormat !== undefined ? { outputFormat } : {}),
      ...(respectSectionsDurations !== undefined ? { respectSectionsDurations } : {}),
      sectionCount: validated.sectionCount,
      totalDurationMs: validated.totalDurationMs,
    };
  }

  const prompt = options.prompt ?? '';
  if (typeof prompt !== 'string' || prompt.trim().length === 0) {
    throw new Error('Music prompt must be a non-empty string');
  }
  const hygieneViolation = checkMusicPromptHygiene(prompt);
  if (hygieneViolation) {
    throw new Error(hygieneViolation);
  }

  if (
    options.lengthMs !== undefined &&
    (typeof options.lengthMs !== 'number' ||
      !Number.isInteger(options.lengthMs) ||
      options.lengthMs < MIN_ELEVENLABS_MUSIC_LENGTH_MS ||
      options.lengthMs > MAX_ELEVENLABS_MUSIC_LENGTH_MS)
  ) {
    throw new Error(
      `Invalid lengthMs "${String(options.lengthMs)}": expected an integer between ${MIN_ELEVENLABS_MUSIC_LENGTH_MS} and ${MAX_ELEVENLABS_MUSIC_LENGTH_MS}`,
    );
  }

  const forceInstrumental = options.forceInstrumental ?? true;
  const payload: Record<string, unknown> = {
    model_id: model,
    prompt,
    force_instrumental: forceInstrumental,
  };
  if (options.lengthMs !== undefined) {
    payload.music_length_ms = options.lengthMs;
  }

  return {
    url,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    inputMode: 'prompt',
    model,
    ...(outputFormat !== undefined ? { outputFormat } : {}),
    forceInstrumental,
    ...(options.lengthMs !== undefined ? { lengthMs: options.lengthMs } : {}),
  };
}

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

function decodeAudioSourceValue(raw: unknown): { audioBuffer?: Buffer; audioUrl?: string } | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const dataUriMatch = trimmed.match(/^data:audio\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=\s]+)$/i);
  if (dataUriMatch) {
    const buf = Buffer.from(dataUriMatch[1].replace(/\s+/g, ''), 'base64');
    return buf.byteLength > 0 ? { audioBuffer: buf } : null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return { audioUrl: trimmed };
  }

  const compact = trimmed.replace(/\s+/g, '');
  if (/^[A-Za-z0-9+/=]+$/.test(compact)) {
    const buf = Buffer.from(compact, 'base64');
    return buf.byteLength > 0 ? { audioBuffer: buf } : null;
  }

  return null;
}

function extractAudioPartCandidates(rawPart: unknown): unknown[] | null {
  if (!rawPart || typeof rawPart !== 'object') return null;
  const part = rawPart as {
    type?: unknown;
    audio?: { data?: unknown; url?: unknown };
    input_audio?: { data?: unknown; url?: unknown };
    data?: unknown;
    audio_url?: unknown;
    url?: unknown;
  };
  if (
    part.type !== 'audio' &&
    part.type !== 'output_audio' &&
    part.type !== 'input_audio'
  ) {
    return null;
  }

  const audioUrlField =
    typeof part.audio_url === 'string'
      ? part.audio_url
      : (part.audio_url as { url?: unknown } | undefined)?.url;

  return [
    part.audio?.data,
    part.audio?.url,
    part.input_audio?.data,
    part.input_audio?.url,
    part.data,
    audioUrlField,
    part.url,
  ];
}

const INLINE_AUDIO_DATA_URI_GLOBAL_RE = /data:audio\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=]+)/gi;

function recordObservedKeys(container: unknown, targetSet: Set<string>): void {
  if (!container || typeof container !== 'object' || Array.isArray(container)) {
    return;
  }
  const record = container as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    targetSet.add(key);
    const val = record[key];
    if (key === 'audio' && val && typeof val === 'object' && !Array.isArray(val)) {
      for (const audioKey of Object.keys(val as Record<string, unknown>)) {
        targetSet.add(`audio.${audioKey}`);
      }
    }
  }
}

function collectSseAudioCandidate(
  raw: unknown,
  base64Chunks: string[],
  setAudioUrl: (url: string) => void,
): void {
  if (typeof raw !== 'string') return;
  const trimmed = raw.trim();
  if (!trimmed) return;

  if (/^https?:\/\//i.test(trimmed)) {
    setAudioUrl(trimmed);
    return;
  }

  const strippedPrefix = trimmed.replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, '');
  const compact = strippedPrefix.replace(/\s+/g, '');
  if (compact && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    base64Chunks.push(compact);
  }
}

interface SseChoiceContainer {
  audio?: { data?: unknown; url?: unknown; transcript?: unknown };
  content?: unknown;
}

/**
 * Defensively extracts audio buffer or downloadable URL and optional assistant text
 * from an OpenRouter response across non-streaming JSON shapes.
 */
export function extractAudioFromOpenRouterResponse(payload: unknown): ExtractedOpenRouterAudio {
  const root = payload as {
    error?: { message?: string };
    choices?: Array<{
      message?: SseChoiceContainer;
    }>;
  };

  if (root?.error?.message && (!root.choices || root.choices.length === 0)) {
    throw new Error(`OpenRouter response error: ${root.error.message}`);
  }

  const message = root?.choices?.[0]?.message;
  if (!message || typeof message !== 'object') {
    throw new Error('OpenRouter response missing choices[0].message');
  }

  const textSegments: string[] = [];
  if (typeof message.content === 'string') {
    const stripped = message.content
      .replace(/data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=\s]+/gi, '')
      .trim();
    if (stripped) {
      textSegments.push(stripped);
    }
  } else if (Array.isArray(message.content)) {
    for (const part of message.content) {
      if (part && typeof part === 'object') {
        const record = part as { type?: unknown; text?: unknown };
        if (record.type === 'text' && typeof record.text === 'string' && record.text.trim()) {
          textSegments.push(record.text.trim());
        }
      }
    }
  }
  if (textSegments.length === 0 && typeof message.audio?.transcript === 'string') {
    const transcript = message.audio.transcript.trim();
    if (transcript) {
      textSegments.push(transcript);
    }
  }
  const assistantText = textSegments.length > 0 ? textSegments.join('\n') : undefined;

  let extracted: { audioBuffer?: Buffer; audioUrl?: string } | null = null;

  // 1. choices[0].message.audio.data or .url
  if (message.audio && typeof message.audio === 'object') {
    extracted =
      decodeAudioSourceValue(message.audio.data) ?? decodeAudioSourceValue(message.audio.url);
  }

  // 2. choices[0].message.content array parts
  if (!extracted && Array.isArray(message.content)) {
    for (const rawPart of message.content) {
      const candidates = extractAudioPartCandidates(rawPart);
      if (!candidates) continue;
      for (const candidate of candidates) {
        const decoded = decodeAudioSourceValue(candidate);
        if (decoded) {
          extracted = decoded;
          break;
        }
      }
      if (extracted) break;
    }
  }

  // 3. choices[0].message.content string with embedded data:audio/...;base64,... URI
  if (!extracted && typeof message.content === 'string') {
    const inlineMatch = message.content.match(
      /data:audio\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=]+)/i,
    );
    if (inlineMatch) {
      const buf = Buffer.from(inlineMatch[1], 'base64');
      if (buf.byteLength > 0) {
        extracted = { audioBuffer: buf };
      }
    }
  }

  if (!extracted || (!extracted.audioBuffer && !extracted.audioUrl)) {
    throw new Error('OpenRouter response missing audio data or URL in choices[0].message');
  }

  return {
    ...(extracted.audioBuffer ? { audioBuffer: extracted.audioBuffer } : {}),
    ...(extracted.audioUrl ? { audioUrl: extracted.audioUrl } : {}),
    ...(assistantText ? { assistantText } : {}),
  };
}

/**
 * Extracts streamed audio buffer or URL and assistant text from an OpenRouter SSE response body.
 */
export function extractAudioFromOpenRouterSseStream(sseText: string): ExtractedOpenRouterAudio {
  const base64Chunks: string[] = [];
  const textChunks: string[] = [];
  let audioUrl: string | undefined;
  let chunkCount = 0;
  const observedDeltaKeys = new Set<string>();
  const observedMessageKeys = new Set<string>();

  const setAudioUrl = (url: string): void => {
    if (!audioUrl) {
      audioUrl = url;
    }
  };

  const extractFromContainer = (container: SseChoiceContainer): void => {
    if (typeof container.content === 'string') {
      for (const match of container.content.matchAll(INLINE_AUDIO_DATA_URI_GLOBAL_RE)) {
        if (match[1]) {
          base64Chunks.push(match[1]);
        }
      }
      const textOnly = container.content.replace(INLINE_AUDIO_DATA_URI_GLOBAL_RE, '');
      if (textOnly.length > 0) {
        textChunks.push(textOnly);
      }
    } else if (Array.isArray(container.content)) {
      for (const rawPart of container.content) {
        if (!rawPart || typeof rawPart !== 'object') continue;
        const record = rawPart as { type?: unknown; text?: unknown };
        if (record.type === 'text' && typeof record.text === 'string') {
          const textOnly = record.text.replace(INLINE_AUDIO_DATA_URI_GLOBAL_RE, '');
          if (textOnly.length > 0) {
            textChunks.push(textOnly);
          }
          continue;
        }
        const candidates = extractAudioPartCandidates(rawPart);
        if (candidates) {
          for (const candidate of candidates) {
            collectSseAudioCandidate(candidate, base64Chunks, setAudioUrl);
          }
        }
      }
    }

    if (container.audio && typeof container.audio === 'object') {
      if (typeof container.audio.transcript === 'string' && container.audio.transcript.length > 0) {
        textChunks.push(container.audio.transcript);
      }
      collectSseAudioCandidate(container.audio.data, base64Chunks, setAudioUrl);
      collectSseAudioCandidate(container.audio.url, base64Chunks, setAudioUrl);
    }
  };

  const lines = sseText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trimStart();
    if (line.trim().length === 0 || line.startsWith(':')) {
      continue;
    }
    if (!line.startsWith('data:')) {
      continue;
    }

    const afterPrefix = line.slice('data:'.length);
    const dataPayload = (afterPrefix.startsWith(' ') ? afterPrefix.slice(1) : afterPrefix).trim();
    if (!dataPayload) {
      continue;
    }
    if (dataPayload === '[DONE]') {
      break;
    }

    let chunk: {
      error?: { message?: string };
      choices?: Array<{
        delta?: SseChoiceContainer;
        message?: SseChoiceContainer;
      }>;
    };
    try {
      chunk = JSON.parse(dataPayload) as typeof chunk;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`OpenRouter SSE stream invalid JSON in chunk ${chunkCount + 1}: ${msg}`);
    }

    chunkCount += 1;

    if (chunk?.error?.message) {
      throw new Error(`OpenRouter stream error: ${chunk.error.message}`);
    }

    const choice = chunk?.choices?.[0];
    if (!choice || typeof choice !== 'object') {
      continue;
    }

    recordObservedKeys(choice.delta, observedDeltaKeys);
    recordObservedKeys(choice.message, observedMessageKeys);

    const hasDeltaKeys =
      Boolean(choice.delta) &&
      typeof choice.delta === 'object' &&
      Object.keys(choice.delta as object).length > 0;

    if (hasDeltaKeys && choice.delta) {
      extractFromContainer(choice.delta);
      if (
        choice.message &&
        typeof choice.message === 'object' &&
        choice.message.audio &&
        !choice.delta.audio
      ) {
        extractFromContainer({ audio: choice.message.audio });
      }
    } else if (choice.message && typeof choice.message === 'object') {
      extractFromContainer(choice.message);
    }
  }

  let audioBuffer: Buffer | undefined;
  if (base64Chunks.length > 0) {
    const hasNonFinalPadding = base64Chunks.slice(0, -1).some((c) => c.includes('='));
    const decoded = hasNonFinalPadding
      ? Buffer.concat(base64Chunks.map((c) => Buffer.from(c, 'base64')))
      : Buffer.from(base64Chunks.join(''), 'base64');
    if (decoded.byteLength > 0) {
      audioBuffer = decoded;
    }
  }

  if (!audioBuffer && !audioUrl) {
    const deltaKeys =
      observedDeltaKeys.size > 0 ? Array.from(observedDeltaKeys).join(', ') : '(none)';
    const messageKeys =
      observedMessageKeys.size > 0 ? Array.from(observedMessageKeys).join(', ') : '(none)';
    throw new Error(
      `OpenRouter SSE stream missing audio data or URL (chunks: ${chunkCount}, delta keys: [${deltaKeys}], message keys: [${messageKeys}])`,
    );
  }

  const joinedText = textChunks.join('').trim();
  const assistantText = joinedText.length > 0 ? joinedText : undefined;

  return {
    ...(audioBuffer ? { audioBuffer } : {}),
    ...(audioUrl ? { audioUrl } : {}),
    ...(assistantText ? { assistantText } : {}),
  };
}

function sanitizeErrorSnippet(rawText: string, apiKey?: string): string {
  let clean = rawText.trim();
  if (apiKey) {
    clean = clean.split(apiKey).join('[REDACTED]');
  }
  return clean.slice(0, 240);
}

interface RenderProviderContext {
  rootDir: string;
  outputPath: string;
  live: boolean;
  refPaths: string[];
}

async function renderOpenRouterMusicAsset(
  options: RenderMusicAssetOptions,
  ctx: RenderProviderContext,
): Promise<RenderMusicAssetResult> {
  if (options.plan !== undefined || options.planFile !== undefined) {
    throw new Error('--plan-file / composition plan is supported only for --provider elevenlabs');
  }
  if (options.lengthMs !== undefined) {
    throw new Error('--length-ms is supported only for --provider elevenlabs');
  }
  if (options.outputFormat !== undefined) {
    throw new Error('--output-format is supported only for --provider elevenlabs');
  }
  if (options.forceInstrumental !== undefined) {
    throw new Error(
      '--force-instrumental / --no-force-instrumental are supported only for --provider elevenlabs',
    );
  }
  if (options.respectSectionsDurations !== undefined) {
    throw new Error(
      '--respect-sections-durations / --no-respect-sections-durations are supported only for --provider elevenlabs',
    );
  }

  const config = resolveOpenRouterMusicConfig({
    rootDir: ctx.rootDir,
    env: options.env,
    tier: options.tier,
    model: options.model,
    live: ctx.live,
  });

  const prompt = options.prompt ?? '';
  const req = buildOpenRouterMusicRequest({
    prompt,
    model: config.model,
    tier: config.tier,
    refPaths: ctx.refPaths,
    seed: options.seed,
    rootDir: ctx.rootDir,
  });

  if (!ctx.live) {
    return {
      mode: 'dry-run',
      written: false,
      provider: 'openrouter',
      endpoint: req.url,
      tier: config.tier,
      model: config.model,
      ...(options.seed !== undefined ? { seed: options.seed } : {}),
      refPaths: ctx.refPaths,
      outputPath: ctx.outputPath,
      promptChars: prompt.length,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing OPENROUTER_API_KEY in .env or environment for --live rendering');
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(req.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-Title': 'Stargate SG-2 Music Director',
      },
      body: req.body,
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `OpenRouter music request failed: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const snippet = sanitizeErrorSnippet(errText, apiKey);
    throw new Error(
      `OpenRouter music API failed: HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
    );
  }

  const rawBody = await response.text();
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  const isSse =
    contentType.includes('text/event-stream') || /^(:|data:)/m.test(rawBody.trimStart());
  const extracted = isSse
    ? extractAudioFromOpenRouterSseStream(rawBody)
    : extractAudioFromOpenRouterResponse(JSON.parse(rawBody) as unknown);

  let audioBuffer: Buffer;
  if (extracted.audioBuffer) {
    audioBuffer = extracted.audioBuffer;
  } else if (extracted.audioUrl) {
    const downloadResponse = await fetchImpl(extracted.audioUrl);
    if (!downloadResponse.ok) {
      throw new Error(`Failed downloading generated audio URL: HTTP ${downloadResponse.status}`);
    }
    audioBuffer = Buffer.from(await downloadResponse.arrayBuffer());
  } else {
    throw new Error('OpenRouter response missing audio data or URL');
  }

  if (audioBuffer.byteLength === 0) {
    throw new Error('OpenRouter audio payload decoded to 0 bytes');
  }

  fs.mkdirSync(path.dirname(ctx.outputPath), { recursive: true });
  fs.writeFileSync(ctx.outputPath, audioBuffer);
  const sha256 = computeSha256(audioBuffer);
  const detectedFormat = detectAudioFormat(audioBuffer);

  return {
    mode: 'live',
    written: true,
    provider: 'openrouter',
    outputPath: ctx.outputPath,
    sha256,
    bytes: audioBuffer.byteLength,
    detectedFormat,
    endpoint: req.url,
    tier: config.tier,
    model: config.model,
    ...(options.seed !== undefined ? { seed: options.seed } : {}),
    refPaths: ctx.refPaths,
    promptChars: prompt.length,
    ...(extracted.assistantText ? { assistantText: extracted.assistantText } : {}),
  };
}

async function renderElevenLabsMusicAsset(
  options: RenderMusicAssetOptions,
  ctx: RenderProviderContext,
): Promise<RenderMusicAssetResult> {
  if (ctx.refPaths.length > 0) {
    throw new Error('--ref visual keyframes are supported only for --provider openrouter');
  }

  const config = resolveElevenLabsMusicConfig({
    rootDir: ctx.rootDir,
    env: options.env,
    model: options.model,
    live: ctx.live,
  });

  const req = buildElevenLabsMusicRequest({
    prompt: options.prompt,
    plan: options.plan,
    planFile: options.planFile,
    model: config.model,
    lengthMs: options.lengthMs,
    outputFormat: options.outputFormat,
    forceInstrumental: options.forceInstrumental,
    respectSectionsDurations: options.respectSectionsDurations,
    seed: options.seed,
    refPaths: ctx.refPaths,
    rootDir: ctx.rootDir,
  });

  const metadataFields = {
    ...(req.inputMode === 'prompt' && options.prompt !== undefined
      ? { promptChars: options.prompt.length }
      : {}),
    ...(req.forceInstrumental !== undefined
      ? { forceInstrumental: req.forceInstrumental }
      : {}),
    ...(req.lengthMs !== undefined ? { lengthMs: req.lengthMs } : {}),
    ...(req.outputFormat !== undefined ? { outputFormat: req.outputFormat } : {}),
    ...(req.respectSectionsDurations !== undefined
      ? { respectSectionsDurations: req.respectSectionsDurations }
      : {}),
    ...(req.sectionCount !== undefined ? { sectionCount: req.sectionCount } : {}),
    ...(req.totalDurationMs !== undefined ? { totalDurationMs: req.totalDurationMs } : {}),
    ...(options.seed !== undefined && req.inputMode === 'composition_plan'
      ? { seed: options.seed }
      : {}),
  };

  if (!ctx.live) {
    return {
      mode: 'dry-run',
      written: false,
      provider: 'elevenlabs',
      endpoint: req.url,
      model: config.model,
      refPaths: [],
      outputPath: ctx.outputPath,
      ...metadataFields,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(req.url, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg, audio/*, application/json',
      },
      body: req.body,
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `ElevenLabs music request failed: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const snippet = sanitizeErrorSnippet(errText, apiKey);
    throw new Error(
      `ElevenLabs music API failed: HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
    );
  }

  const audioBuffer = Buffer.from(await response.arrayBuffer());
  if (audioBuffer.byteLength === 0) {
    throw new Error('ElevenLabs music API returned empty audio payload (0 bytes)');
  }

  fs.mkdirSync(path.dirname(ctx.outputPath), { recursive: true });
  fs.writeFileSync(ctx.outputPath, audioBuffer);
  const sha256 = computeSha256(audioBuffer);
  const detectedFormat = detectAudioFormat(audioBuffer);

  return {
    mode: 'live',
    written: true,
    provider: 'elevenlabs',
    outputPath: ctx.outputPath,
    sha256,
    bytes: audioBuffer.byteLength,
    detectedFormat,
    endpoint: req.url,
    model: config.model,
    refPaths: [],
    ...metadataFields,
  };
}

/**
 * Validates and optionally executes a music render to .sg2-vault/drafts/<outName>.
 * Defaults to provider='openrouter' and live=false (credential-free dry-run with zero network calls or file writes).
 */
export async function renderMusicAsset(
  options: RenderMusicAssetOptions,
): Promise<RenderMusicAssetResult> {
  const provider = assertValidOption(
    options.provider ?? 'openrouter',
    VALID_MUSIC_PROVIDERS,
    'provider',
  );
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);
  const refPaths = options.refPaths ? [...options.refPaths] : [];
  const outputPath = resolveDraftOutputPath(vaultDir, options.outName);

  const ctx: RenderProviderContext = {
    rootDir,
    outputPath,
    live,
    refPaths,
  };

  if (live && options.confirm === false) {
    const dryCtx: RenderProviderContext = { ...ctx, live: false };
    const dryPreview =
      provider === 'elevenlabs'
        ? await renderElevenLabsMusicAsset(options, dryCtx)
        : await renderOpenRouterMusicAsset(options, dryCtx);
    assertLiveRenderConfirmed({
      tool: 'music:render',
      confirm: false,
      env: options.env ?? process.env,
      estimate: estimateMusicRenderCost({
        provider: dryPreview.provider,
        model: dryPreview.model,
        tier: dryPreview.tier,
        promptChars: dryPreview.promptChars,
        durationMs: dryPreview.totalDurationMs ?? dryPreview.lengthMs,
        sectionCount: dryPreview.sectionCount,
      }),
    });
  }

  if (provider === 'elevenlabs') {
    return renderElevenLabsMusicAsset(options, ctx);
  }
  return renderOpenRouterMusicAsset(options, ctx);
}

function requireArgValue(args: string[], index: number, flag: string): string {
  if (index + 1 >= args.length || args[index + 1].startsWith('--')) {
    throw new Error(`Missing value for CLI flag "${flag}"`);
  }
  return args[index + 1];
}

/**
 * Parses CLI arguments for src/assets/render-music.ts.
 */
export function parseMusicRenderCliArgs(argv: string[]): ParsedMusicRenderCliArgs {
  let providerRaw = 'openrouter';
  let prompt: string | undefined;
  let promptFile: string | undefined;
  let planFile: string | undefined;
  let cueId: string | undefined;
  let outName = '';
  let tierRaw = 'pilot';
  let model: string | undefined;
  const refPaths: string[] = [];
  let seed: number | undefined;
  let lengthMs: number | undefined;
  let outputFormat: string | undefined;
  let sawForceInstrumental = false;
  let sawNoForceInstrumental = false;
  let sawRespectSectionsDurations = false;
  let sawNoRespectSectionsDurations = false;
  let live = false;
  let sawDryRun = false;
  let confirm = false;
  let list = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--list') {
      list = true;
    } else if (arg === '--provider') {
      providerRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--prompt') {
      prompt = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--prompt-file') {
      promptFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--plan-file') {
      planFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--cue') {
      cueId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--out') {
      outName = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--tier') {
      tierRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--model') {
      model = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--ref') {
      refPaths.push(requireArgValue(argv, i, arg));
      i += 1;
    } else if (arg === '--seed') {
      const rawSeed = requireArgValue(argv, i, arg);
      if (!/^-?\d+$/.test(rawSeed)) {
        throw new Error(`Invalid --seed "${rawSeed}": expected an integer`);
      }
      const parsedSeed = Number(rawSeed);
      if (!Number.isSafeInteger(parsedSeed)) {
        throw new Error(`Invalid --seed "${rawSeed}": integer out of safe range`);
      }
      seed = parsedSeed;
      i += 1;
    } else if (arg === '--length-ms') {
      const rawLengthMs = requireArgValue(argv, i, arg);
      if (!/^-?\d+$/.test(rawLengthMs)) {
        throw new Error(
          `Invalid --length-ms "${rawLengthMs}": expected an integer between ${MIN_ELEVENLABS_MUSIC_LENGTH_MS} and ${MAX_ELEVENLABS_MUSIC_LENGTH_MS}`,
        );
      }
      const parsedLengthMs = Number(rawLengthMs);
      if (
        !Number.isSafeInteger(parsedLengthMs) ||
        parsedLengthMs < MIN_ELEVENLABS_MUSIC_LENGTH_MS ||
        parsedLengthMs > MAX_ELEVENLABS_MUSIC_LENGTH_MS
      ) {
        throw new Error(
          `Invalid --length-ms "${rawLengthMs}": expected an integer between ${MIN_ELEVENLABS_MUSIC_LENGTH_MS} and ${MAX_ELEVENLABS_MUSIC_LENGTH_MS}`,
        );
      }
      lengthMs = parsedLengthMs;
      i += 1;
    } else if (arg === '--output-format') {
      const rawFormat = requireArgValue(argv, i, arg);
      if (!ELEVENLABS_OUTPUT_FORMAT_RE.test(rawFormat)) {
        throw new Error(
          `Invalid --output-format "${rawFormat}": expected a non-empty token matching ${ELEVENLABS_OUTPUT_FORMAT_RE.source}`,
        );
      }
      outputFormat = rawFormat;
      i += 1;
    } else if (arg === '--force-instrumental') {
      sawForceInstrumental = true;
    } else if (arg === '--no-force-instrumental') {
      sawNoForceInstrumental = true;
    } else if (arg === '--respect-sections-durations') {
      sawRespectSectionsDurations = true;
    } else if (arg === '--no-respect-sections-durations') {
      sawNoRespectSectionsDurations = true;
    } else if (arg === '--live') {
      live = true;
    } else if (arg === '--dry-run') {
      sawDryRun = true;
    } else if (arg === '--confirm') {
      confirm = true;
    } else {
      throw new Error(`Unknown music:render argument "${arg}"`);
    }
  }

  if (live && sawDryRun) {
    throw new Error('Specify either --live or --dry-run, not both');
  }
  if (sawForceInstrumental && sawNoForceInstrumental) {
    throw new Error('Specify either --force-instrumental or --no-force-instrumental, not both');
  }
  if (sawRespectSectionsDurations && sawNoRespectSectionsDurations) {
    throw new Error(
      'Specify either --respect-sections-durations or --no-respect-sections-durations, not both',
    );
  }

  const provider = assertValidOption(providerRaw, VALID_MUSIC_PROVIDERS, 'provider');
  const tier = assertValidOption(tierRaw, VALID_MUSIC_TIERS, 'tier');
  const forceInstrumental = sawForceInstrumental
    ? true
    : sawNoForceInstrumental
      ? false
      : undefined;
  const respectSectionsDurations = sawRespectSectionsDurations
    ? true
    : sawNoRespectSectionsDurations
      ? false
      : undefined;

  if (!help && !list) {
    if (provider === 'openrouter') {
      if (planFile !== undefined) {
        throw new Error('--plan-file is supported only for --provider elevenlabs');
      }
      if (lengthMs !== undefined) {
        throw new Error('--length-ms is supported only for --provider elevenlabs');
      }
      if (outputFormat !== undefined) {
        throw new Error('--output-format is supported only for --provider elevenlabs');
      }
      if (forceInstrumental !== undefined) {
        throw new Error(
          '--force-instrumental / --no-force-instrumental are supported only for --provider elevenlabs',
        );
      }
      if (respectSectionsDurations !== undefined) {
        throw new Error(
          '--respect-sections-durations / --no-respect-sections-durations are supported only for --provider elevenlabs',
        );
      }
    } else if (refPaths.length > 0) {
      throw new Error('--ref visual keyframes are supported only for --provider openrouter');
    }

    if (cueId !== undefined && cueId.trim().length === 0) {
      throw new Error('Invalid --cue: cue ID must be non-empty');
    }
    if (planFile !== undefined && planFile.trim().length === 0) {
      throw new Error('Invalid --plan-file: path must be non-empty');
    }
    const sourceCount =
      Number(prompt !== undefined) +
      Number(promptFile !== undefined) +
      Number(planFile !== undefined) +
      Number(cueId !== undefined);
    if (sourceCount > 1) {
      if (prompt !== undefined && promptFile !== undefined && planFile === undefined && cueId === undefined) {
        throw new Error('Specify either --prompt or --prompt-file, not both');
      }
      if (planFile !== undefined && cueId === undefined) {
        throw new Error('Specify either --plan-file or --prompt/--prompt-file, not both');
      }
      throw new Error('Specify only one of --prompt, --prompt-file, --plan-file, or --cue');
    }
    if (planFile !== undefined && lengthMs !== undefined) {
      throw new Error('Specify either --plan-file or --length-ms, not both');
    }

    if (provider === 'elevenlabs') {
      if (sourceCount === 0) {
        throw new Error('Missing required --prompt, --prompt-file, --plan-file, or --cue');
      }
    } else if (sourceCount === 0) {
      throw new Error('Missing required --prompt, --prompt-file, or --cue');
    }

    if (!outName && cueId === undefined) {
      throw new Error('Missing required --out <filename>');
    }
  }

  return {
    provider,
    prompt,
    promptFile,
    ...(planFile !== undefined ? { planFile } : {}),
    ...(cueId !== undefined ? { cueId: cueId.trim() } : {}),
    outName,
    tier,
    model,
    refPaths,
    seed,
    ...(lengthMs !== undefined ? { lengthMs } : {}),
    ...(outputFormat !== undefined ? { outputFormat } : {}),
    ...(forceInstrumental !== undefined ? { forceInstrumental } : {}),
    ...(respectSectionsDurations !== undefined ? { respectSectionsDurations } : {}),
    live,
    ...(confirm ? { confirm: true } : {}),
    ...(list ? { list: true } : {}),
    help,
  };
}

function printMusicRenderHelp(): void {
  console.log(
    [
      'Usage: npm run music:render -- --cue <id> [options]',
      '       npm run music:render -- --prompt <text> --out <filename> [options]',
      '       npm run music:render -- --prompt-file <path> --out <filename> [options]',
      '       npm run music:render -- --provider elevenlabs --plan-file <path> --out <filename> [options]',
      '       npm run music:render -- --list',
      '',
      'Options:',
      `  --provider <name>               ${VALID_MUSIC_PROVIDERS.join(' | ')} (default: openrouter)`,
      '  --cue <id>                      Resolve planFile or promptFallback from docs/music/cues/*.yaml',
      '  --list                          List all registered Score Cues in docs/music/cues/*.yaml',
      '  --prompt <text>                 Inline score cue prompt text',
      '  --prompt-file <path>            Read score cue prompt text from file',
      '  --plan-file <path>              Read ElevenLabs composition_plan JSON file (elevenlabs only)',
      '  --out <filename>                Relative output path inside .sg2-vault/drafts/',
      `  --tier <tier>                   OpenRouter tier: ${VALID_MUSIC_TIERS.join(' | ')} (default: pilot)`,
      `  --model <id>                    Override model (openrouter pilot=${DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL}, master=${DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL}; elevenlabs=${DEFAULT_ELEVENLABS_MUSIC_MODEL})`,
      '  --ref <imagePath>               Visual keyframe image (.png/.jpg/.jpeg/.webp), openrouter only (no audio files)',
      '  --seed <int>                    Optional integer seed for reproducible renders',
      `  --length-ms <int>               Target music length in ms (${MIN_ELEVENLABS_MUSIC_LENGTH_MS}..${MAX_ELEVENLABS_MUSIC_LENGTH_MS}), elevenlabs prompt mode only`,
      '  --output-format <fmt>           ElevenLabs output_format query token (e.g. mp3_44100_128)',
      '  --force-instrumental            Enforce instrumental-only prompt rendering (default for elevenlabs prompt mode)',
      '  --no-force-instrumental         Allow vocals in elevenlabs prompt mode',
      '  --respect-sections-durations    Preserve exact section durations in elevenlabs plan mode (default)',
      '  --no-respect-sections-durations Allow ElevenLabs flexibility around section durations',
      '  --dry-run                       Preview request without API call or file write (default)',
      '  --live                          Call provider API and write file (requires --confirm or SG2_ALLOW_LIVE=1)',
      '  --confirm                       Explicitly authorize --live paid API execution',
      '  --help, -h                      Show this help message',
    ].join('\n'),
  );
}

export async function runMusicRenderCli(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
  rootDir: string = process.cwd(),
): Promise<void> {
  const parsed = parseMusicRenderCliArgs(argv);
  if (parsed.help) {
    printMusicRenderHelp();
    return;
  }

  if (parsed.list) {
    const registry = loadMusicRegistry(rootDir);
    const cues = listAllMusicCueIds(rootDir).map((id) => {
      const entry = registry.cuesById.get(id)!;
      return {
        id: entry.cue.id,
        kind: entry.cue.kind,
        mode: entry.cue.mode,
        status: entry.cue.status,
        r2Key: entry.cue.r2Key,
        planFile: entry.cue.planFile,
        hasPromptFallback: Boolean(entry.cue.promptFallback),
        sourceFile: entry.filePath,
      };
    });
    console.log(JSON.stringify({ count: cues.length, cues }, null, 2));
    return;
  }

  let promptText = parsed.promptFile
    ? fs.readFileSync(path.resolve(rootDir, parsed.promptFile), 'utf8')
    : parsed.prompt;
  let planFile = parsed.planFile;
  let outName = parsed.outName;

  if (parsed.cueId !== undefined) {
    const resolved = resolveMusicCueSpec(parsed.cueId, rootDir);
    if (!resolved) {
      throw new Error(`Unknown or unrenderable music cue "${parsed.cueId}" (run with --list)`);
    }
    if (parsed.provider === 'elevenlabs' && parsed.lengthMs === undefined && resolved.planFile) {
      planFile = resolved.planFile;
    } else if (resolved.promptFallback) {
      promptText = resolved.promptFallback;
    } else {
      throw new Error(
        `Music cue "${parsed.cueId}" does not define a compatible promptFallback or planFile for --provider ${parsed.provider}`,
      );
    }
    if (!outName) {
      outName = resolved.r2Key
        ? path.posix.basename(resolved.r2Key)
        : `${resolved.id}.${parsed.provider === 'elevenlabs' ? 'mp3' : 'wav'}`;
    }
  }

  const baseOptions: RenderMusicAssetOptions = {
    provider: parsed.provider,
    prompt: promptText,
    planFile,
    outName,
    tier: parsed.tier,
    model: parsed.model,
    refPaths: parsed.refPaths,
    seed: parsed.seed,
    lengthMs: parsed.lengthMs,
    outputFormat: parsed.outputFormat,
    forceInstrumental: parsed.forceInstrumental,
    respectSectionsDurations: parsed.respectSectionsDurations,
    rootDir,
    env,
  };

  if (parsed.live) {
    const dryPreview = await renderMusicAsset({ ...baseOptions, live: false });
    assertLiveRenderConfirmed({
      tool: 'music:render',
      confirm: parsed.confirm,
      env,
      estimate: estimateMusicRenderCost({
        provider: dryPreview.provider,
        model: dryPreview.model,
        tier: dryPreview.tier,
        promptChars: dryPreview.promptChars,
        durationMs: dryPreview.totalDurationMs ?? dryPreview.lengthMs,
        sectionCount: dryPreview.sectionCount,
      }),
    });
  }

  const result = await renderMusicAsset({
    ...baseOptions,
    live: parsed.live,
    ...(parsed.confirm !== undefined ? { confirm: parsed.confirm } : {}),
  });

  if (result.mode === 'dry-run') {
    console.log('[music:render] DRY-RUN (no API call, no file written)');
  } else {
    console.log(`[music:render] LIVE -> ${result.outputPath}`);
  }
  console.log(JSON.stringify(result, null, 2));
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  runMusicRenderCli(process.argv.slice(2)).catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[music:render] ERROR: ${message}`);
    process.exit(1);
  });
}
