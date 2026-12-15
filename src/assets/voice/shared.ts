/**
 * Shared validation, hygiene, env resolution, and HTTP helpers for voice rendering.
 */

import { loadRepoEnv } from '../vault.ts';

export const SHOOTOUT_VOICE_PROFILE_IDS = ['vp_mercer', 'vp_boone', 'vp_talia'] as const;
export const DEFAULT_VOICE_AUDITION_OUT_DIR = 'voice-auditions';
export const DEFAULT_EPISODE_VOICE_REPORT_FILENAME = 'episode-voice-report.json';
export const DRY_CLOSE_MIC_RULE =
  'Dry close-mic recording with no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.';

export const FORBIDDEN_VOICE_ACTOR_PATTERNS: readonly RegExp[] = [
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
  /\berick\s+avari\b/i,
  /\balexis\s+cruz\b/i,
  /\bvaitiare\s+bandera\b/i,
  /\bjay\s+acovone\b/i,
  /\btony\s+amendola\b/i,
];

export const FORBIDDEN_VOICE_HYGIENE_PATTERNS: readonly RegExp[] = [
  ...FORBIDDEN_VOICE_ACTOR_PATTERNS,
  /\bsounds\s+like\b/i,
  /\bimpersonate\b/i,
  /\bin\s+the\s+style\s+of\b/i,
  /\bvoice\s+of\b/i,
  /\u2014/,
  new RegExp('&' + 'mdash;', 'i'),
];

const SAFE_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/;

export function assertValidOption<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string,
): T {
  if (!(allowed as readonly string[]).includes(value)) {
    throw new Error(`Invalid ${label} "${value}": expected one of ${allowed.join(', ')}`);
  }
  return value as T;
}

export function resolveMergedEnv(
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

export function resolveProviderVoiceConfig(options: {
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

export function normalizeVoiceFromMap<T extends string>(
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

export function sanitizeErrorSnippet(rawText: string, apiKey?: string): string {
  let clean = rawText.trim();
  if (apiKey) {
    clean = clean.split(apiKey).join('[REDACTED]');
  }
  return clean.slice(0, 240);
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

export function assertCleanVoiceText(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${label} must be a non-empty string`);
  }
  const violation = checkVoicePromptHygiene(value);
  if (violation) {
    throw new Error(`${violation} (in ${label})`);
  }
  return value;
}

export function assertSafeSlug(value: unknown, label: string): string {
  if (typeof value !== 'string' || !SAFE_ID_RE.test(value)) {
    throw new Error(`${label} "${String(value)}" must match ${SAFE_ID_RE.source}`);
  }
  return value;
}

export async function requestJsonChecked(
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

export async function postJsonChecked(
  url: string,
  headers: Record<string, string>,
  body: string,
  apiKey: string,
  providerLabel: string,
  fetchImpl: typeof fetch,
): Promise<Response> {
  return requestJsonChecked('POST', url, headers, body, apiKey, providerLabel, fetchImpl);
}
