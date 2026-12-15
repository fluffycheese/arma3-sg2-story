/**
 * Loads, validates, and renders (or dry-run previews) a declarative video timeline plan.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { assertLiveRenderConfirmed, estimateVideoRenderCost } from '../live-guardrail.ts';
import { resolveDraftOutputPath } from '../render-art.ts';
import { computeSha256, DEFAULT_VAULT_DIR } from '../vault.ts';
import { buildFfmpegFilterGraph } from './filter-graph.ts';
import { discoverFfmpegBinary, resolveVaultOrDraftAssetPath } from './io.ts';
import { validateVideoPlan } from './plan.ts';
import { generateHorizontalEdgeFeatherMaskPngBuffer, generateSpotlightMaskPngBuffer } from './png.ts';
import { applyOutSuffix, formatNum, parseResolution } from './shared.ts';
import { computeShotTimingPlan } from './timing.ts';
import {
  DEFAULT_VIDEO_PLAN_FILE,
  EDGE_FEATHER_MASK_FILENAME,
  SPOTLIGHT_MASK_FILENAME,
  type RenderedVariantSummary,
  type RenderVideoPlanOptions,
  type RenderVideoPlanResult,
} from './types.ts';

/**
 * Loads, validates, and renders (or dry-run previews) a declarative video timeline plan.
 */
export async function renderVideoPlan(
  options: RenderVideoPlanOptions = {},
): Promise<RenderVideoPlanResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const env = options.env ?? process.env;

  const planPath = path.resolve(rootDir, options.planFile ?? DEFAULT_VIDEO_PLAN_FILE);
  if (!fs.existsSync(planPath) || !fs.statSync(planPath).isFile()) {
    throw new Error(`Video plan file not found: ${planPath}`);
  }
  const rawPlan = JSON.parse(fs.readFileSync(planPath, 'utf8')) as unknown;
  const plan = validateVideoPlan(rawPlan);

  const resolution = options.resolution
    ? parseResolution(options.resolution)
    : { width: plan.width, height: plan.height };
  const fps = options.fps ?? plan.fps;
  if (fps !== 30 && fps !== 60) {
    throw new Error(`Invalid --fps "${fps}": expected 30 or 60`);
  }

  const variantFlag = (options.variant ?? 'all').trim();
  const availableVariants = Object.keys(plan.variants);
  const selectedVariants =
    variantFlag === 'all'
      ? availableVariants
      : availableVariants.includes(variantFlag)
        ? [variantFlag]
        : (() => {
            throw new Error(
              `Unknown --variant "${variantFlag}": expected one of ${availableVariants.join(', ')}, or all`,
            );
          })();

  const live = Boolean(options.live);
  const timing = computeShotTimingPlan(plan, fps);
  if (live && options.confirm === false) {
    assertLiveRenderConfirmed({
      tool: 'video:render',
      confirm: false,
      env,
      estimate: estimateVideoRenderCost({
        variantCount: selectedVariants.length,
        totalDurationSec: timing.totalDurationSec,
        totalFrames: timing.totalFrames,
      }),
    });
  }
  const ffmpegBin = discoverFfmpegBinary({ env });
  if (live && !ffmpegBin) {
    throw new Error(
      'Unable to locate ffmpeg binary for --live render (checked FFMPEG_BIN, PATH, and /nix/store/*-ffmpeg-*-bin)',
    );
  }

  const audioResolved = resolveVaultOrDraftAssetPath(vaultDir, plan.audioTrack);
  const spotlightMaskPath = resolveDraftOutputPath(vaultDir, SPOTLIGHT_MASK_FILENAME);
  const edgeFeatherMaskPath = resolveDraftOutputPath(vaultDir, EDGE_FEATHER_MASK_FILENAME);

  const variantSummaries: RenderedVariantSummary[] = [];

  for (const variantName of selectedVariants) {
    const variantSpec = plan.variants[variantName];
    const outName = applyOutSuffix(variantSpec.defaultOut, options.outSuffix);
    const outputPath = resolveDraftOutputPath(vaultDir, outName);

    const shotImageResolved = plan.shots.map((shot) => {
      const rel =
        shot.image === '$VARIANT_FINAL_IMAGE' ? variantSpec.finalImage : shot.image;
      return {
        shotId: shot.id,
        asset: resolveVaultOrDraftAssetPath(vaultDir, rel),
      };
    });

    const missingAssets: string[] = [];
    if (audioResolved.source === 'missing') {
      missingAssets.push(audioResolved.relPath);
    }
    for (const s of shotImageResolved) {
      if (s.asset.source === 'missing') {
        missingAssets.push(s.asset.relPath);
      }
    }

    if (live && missingAssets.length > 0) {
      throw new Error(
        `Missing required vault/draft media assets for --live render [${variantName}]: ${missingAssets.join(', ')}`,
      );
    }

    const built = buildFfmpegFilterGraph({
      plan,
      timing,
      width: resolution.width,
      height: resolution.height,
      shotImagePaths: shotImageResolved.map((s) => s.asset.resolvedPath),
      audioPath: audioResolved.resolvedPath,
      spotlightMaskPath,
      edgeFeatherMaskPath,
    });

    const summary: RenderedVariantSummary = {
      variant: variantName,
      outputPath,
      width: resolution.width,
      height: resolution.height,
      fps,
      totalFrames: timing.totalFrames,
      totalDurationSec: timing.totalDurationSec,
      audio: audioResolved,
      shots: shotImageResolved.map((s, idx) => ({
        shotId: s.shotId,
        image: s.asset,
        startFrame: timing.shots[idx].startFrame,
        endFrame: timing.shots[idx].endFrame,
        renderFrames: timing.shots[idx].renderFrames,
        xfadeOffsetSec: timing.shots[idx].xfadeOffsetSec,
      })),
      filterComplexPreviewChars: built.filterComplex.length,
      written: false,
    };

    if (live) {
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      if (built.inputs.some((inp) => inp.kind === 'spotlight')) {
        fs.mkdirSync(path.dirname(spotlightMaskPath), { recursive: true });
        fs.writeFileSync(spotlightMaskPath, generateSpotlightMaskPngBuffer(512));
      }
      const edgeFeatherShot = plan.shots.find((s) => (s.camera.stagePad?.edgeFeatherPx ?? 0) > 0);
      if (edgeFeatherShot && built.inputs.some((inp) => inp.kind === 'edgeFeather')) {
        const featherRatio =
          (edgeFeatherShot.camera.stagePad?.edgeFeatherPx ?? 0) /
          (edgeFeatherShot.sourceWidth ?? 1);
        fs.mkdirSync(path.dirname(edgeFeatherMaskPath), { recursive: true });
        fs.writeFileSync(
          edgeFeatherMaskPath,
          generateHorizontalEdgeFeatherMaskPngBuffer(512, 16, featherRatio),
        );
      }

      const ffmpegArgs: string[] = ['-y', '-hide_banner', '-loglevel', 'warning'];
      for (const inp of built.inputs) {
        if (inp.framerate) {
          ffmpegArgs.push('-framerate', String(inp.framerate));
        }
        ffmpegArgs.push('-i', inp.path);
      }
      ffmpegArgs.push(
        '-filter_complex',
        built.filterComplex,
        '-map',
        `[${built.outputVideoLabel}]`,
        '-map',
        `${built.audioInputIndex}:a`,
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '18',
        '-preset',
        'medium',
        '-r',
        String(fps),
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-t',
        formatNum(timing.totalDurationSec, 6),
        '-movflags',
        '+faststart',
        outputPath,
      );

      const proc = spawnSync(ffmpegBin as string, ffmpegArgs, { encoding: 'utf8' });
      if (proc.error) {
        throw new Error(`ffmpeg execution failed for variant "${variantName}": ${proc.error.message}`);
      }
      if (proc.status !== 0) {
        throw new Error(
          `ffmpeg exited with code ${proc.status} for variant "${variantName}": ${(proc.stderr || proc.stdout || '').trim()}`,
        );
      }

      const outBuf = fs.readFileSync(outputPath);
      summary.written = true;
      summary.bytes = outBuf.byteLength;
      summary.sha256 = computeSha256(outBuf);
    }

    variantSummaries.push(summary);
  }

  return {
    mode: live ? 'live' : 'dry-run',
    planId: plan.id,
    planPath,
    ffmpegBin,
    variants: variantSummaries,
  };
}
