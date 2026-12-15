/**
 * Zero-Dependency Declarative FFmpeg Video Assembly CLI (ADR-0008 & ADR-0009).
 * Compatible with Node.js v26 native TypeScript type-stripping.
 * Thin entrypoint re-exporting modular helpers under src/assets/video/.
 */

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { runVideoRenderCli } from './video/cli.ts';

export * from './video/types.ts';
export { applyOutSuffix, checkVideoPlanHygiene, parseResolution } from './video/shared.ts';
export { discoverFfmpegBinary, resolveVaultOrDraftAssetPath } from './video/io.ts';
export { validateVideoPlan } from './video/plan.ts';
export { computeShotTimingPlan } from './video/timing.ts';
export {
  generateCyanBloomPngBuffer,
  generateHorizontalEdgeFeatherMaskPngBuffer,
  generateMoltenBloomPngBuffer,
  generateSpotlightMaskPngBuffer,
} from './video/png.ts';
export { buildFfmpegFilterGraph } from './video/filter-graph.ts';
export { renderVideoPlan } from './video/render-plan.ts';
export { parseVideoRenderCliArgs, runVideoRenderCli } from './video/cli.ts';

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  runVideoRenderCli(process.argv.slice(2)).catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[video:render] ERROR: ${message}`);
    process.exit(1);
  });
}
