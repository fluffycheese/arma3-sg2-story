/**
 * Stateless OpenRouter Chat Completions music request builder (text+image -> text+audio, ADR-0010).
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  assertValidOption,
  checkMusicPromptHygiene,
  FORBIDDEN_AUDIO_REF_EXTS,
  REF_IMAGE_MIME_BY_EXT,
} from './shared.ts';
import {
  DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL,
  DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL,
  OPENROUTER_CHAT_COMPLETIONS_URL,
  VALID_MUSIC_TIERS,
} from './types.ts';
import type { BuildOpenRouterMusicRequestOptions, BuiltOpenRouterMusicRequest } from './types.ts';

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
