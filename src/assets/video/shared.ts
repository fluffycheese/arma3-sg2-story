/**
 * Shared numeric/string assertions, hygiene checks, resolution parsing, and output suffix helpers.
 */

import path from 'node:path';
import { checkArtPromptHygiene } from '../render-art.ts';
import { FORBIDDEN_MUSIC_HYGIENE_PATTERNS } from '../music/shared.ts';

const EM_DASH = '\u2014';
const EM_DASH_ENTITY = '&' + 'mdash;';
const RESOLUTION_RE = /^(\d+)x(\d+)$/i;
export const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function assertFiniteNumber(value: unknown, context: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${context}: expected finite number`);
  }
  return value;
}

export function assertNonEmptyString(value: unknown, context: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${context}: expected non-empty string`);
  }
  return value;
}

export function formatNum(value: number, decimals = 6): string {
  return Number(value.toFixed(decimals)).toString();
}

/**
 * Checks a video plan JSON payload for forbidden likeness/composer/franchise phrasing or em-dashes.
 * Returns a descriptive error string on violation, or null when clean.
 */
export function checkVideoPlanHygiene(plan: unknown): string | null {
  const serialized = typeof plan === 'string' ? plan : JSON.stringify(plan);
  if (serialized.includes(EM_DASH) || serialized.includes(EM_DASH_ENTITY)) {
    return 'Video plan contains forbidden em-dash character or HTML entity';
  }
  const artErr = checkArtPromptHygiene(serialized);
  if (artErr) {
    return artErr.replace('art prompt', 'video plan');
  }
  for (const pattern of FORBIDDEN_MUSIC_HYGIENE_PATTERNS) {
    const match = serialized.match(pattern);
    if (match) {
      return `Forbidden composer, franchise title, or mimicry phrase "${match[0]}" found in video plan`;
    }
  }
  return null;
}

/**
 * Parses a WxH resolution string (requiring positive even integers).
 */
export function parseResolution(raw: string): { width: number; height: number } {
  const match = raw.trim().match(RESOLUTION_RE);
  if (!match) {
    throw new Error(`Invalid --resolution "${raw}": expected <width>x<height> (e.g. 1920x1080)`);
  }
  const width = Number.parseInt(match[1], 10);
  const height = Number.parseInt(match[2], 10);
  if (width < 64 || height < 64 || width % 2 !== 0 || height % 2 !== 0) {
    throw new Error(
      `Invalid --resolution "${raw}": width and height must be even integers >= 64`,
    );
  }
  return { width, height };
}

/**
 * Inserts an optional --out-suffix before the file extension (e.g. intro.mp4 + _draft -> intro_draft.mp4).
 */
export function applyOutSuffix(defaultOut: string, outSuffix?: string): string {
  const suffix = outSuffix ?? '';
  if (!suffix) return defaultOut;
  if (
    suffix !== suffix.trim() ||
    suffix.includes('/') ||
    suffix.includes('\\') ||
    suffix.includes('..') ||
    suffix.includes('\0')
  ) {
    throw new Error(`Unsafe --out-suffix "${suffix}": must be a safe filename suffix without path separators`);
  }
  const ext = path.extname(defaultOut);
  const stem = ext ? defaultOut.slice(0, -ext.length) : defaultOut;
  return `${stem}${suffix}${ext}`;
}
