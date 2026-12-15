/**
 * Zero-Dependency Stateless Multi-Provider Music Draft Renderer CLI (OpenRouter & ElevenLabs, ADR-0010).
 * Compatible with Node.js v26 native TypeScript type-stripping.
 * Thin entrypoint re-exporting modular helpers under src/assets/music/.
 */

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { runMusicRenderCli } from './music/cli.ts';

export * from './music/types.ts';
export { checkMusicPromptHygiene, FORBIDDEN_MUSIC_HYGIENE_PATTERNS } from './music/shared.ts';
export { resolveElevenLabsMusicConfig, resolveOpenRouterMusicConfig } from './music/config.ts';
export { buildOpenRouterMusicRequest } from './music/openrouter-request.ts';
export { validateAndCheckCompositionPlan } from './music/composition-plan.ts';
export { buildElevenLabsMusicRequest } from './music/elevenlabs-request.ts';
export { detectAudioFormat } from './music/audio-format.ts';
export {
  extractAudioFromOpenRouterResponse,
  extractAudioFromOpenRouterSseStream,
} from './music/openrouter-response.ts';
export { renderMusicAsset } from './music/render.ts';
export { parseMusicRenderCliArgs, runMusicRenderCli } from './music/cli.ts';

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
