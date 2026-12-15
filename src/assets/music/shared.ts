/**
 * Shared hygiene checks, option validation, env merging, and error sanitizing for music rendering (ADR-0010).
 */

import { loadRepoEnv } from '../vault.ts';

export const ELEVENLABS_OUTPUT_FORMAT_RE = /^[a-z0-9_]+$/i;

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

export const FORBIDDEN_AUDIO_REF_EXTS = new Set([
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

export const REF_IMAGE_MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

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

export function sanitizeErrorSnippet(rawText: string, apiKey?: string): string {
  let clean = rawText.trim();
  if (apiKey) {
    clean = clean.split(apiKey).join('[REDACTED]');
  }
  return clean.slice(0, 240);
}
