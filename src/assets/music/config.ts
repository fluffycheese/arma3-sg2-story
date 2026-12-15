/**
 * Provider config resolution (model, tier, API key) from repo-local .env and runtime env (ADR-0010).
 */

import { assertValidOption, resolveMergedEnv } from './shared.ts';
import {
  DEFAULT_ELEVENLABS_MUSIC_MODEL,
  DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL,
  DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL,
  VALID_MUSIC_TIERS,
} from './types.ts';
import type { ElevenLabsMusicConfig, OpenRouterMusicConfig } from './types.ts';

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
