/**
 * Zero-Dependency Declarative FFmpeg Video Assembly CLI (ADR-0008 & ADR-0009).
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { assertLiveRenderConfirmed, estimateVideoRenderCost } from './live-guardrail.ts';
import { checkArtPromptHygiene, resolveDraftOutputPath } from './render-art.ts';
import { FORBIDDEN_MUSIC_HYGIENE_PATTERNS } from './render-music.ts';
import { computeSha256, DEFAULT_VAULT_DIR } from './vault.ts';
import { validateSafeRelativeR2Key } from '../schema/manifest.ts';

export const DEFAULT_VIDEO_PLAN_FILE = 'docs/video/intro_s01.plan.json';
export const DEFAULT_VIDEO_RESOLUTION = '1920x1080';
export const DEFAULT_VIDEO_FPS = 30;
export const VALID_VIDEO_FPS = [30, 60] as const;
export const SPOTLIGHT_MASK_FILENAME = '_spotlight_mask.png';
export const EDGE_FEATHER_MASK_FILENAME = '_edge_feather_mask.png';

const EM_DASH = '\u2014';
const EM_DASH_ENTITY = '&' + 'mdash;';
const RESOLUTION_RE = /^(\d+)x(\d+)$/i;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const NIX_FFMPEG_BIN_RE = /-ffmpeg-[^-]+-bin$/;

export interface VideoStagePadSpec {
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  color: string;
  edgeFeatherPx?: number;
}

export interface VideoCameraSpec {
  startX: number;
  endX: number;
  startY: number;
  endY: number;
  startZoom: number;
  endZoom: number;
  easing?: 'linear' | 'ease_out';
  zoomStartFrac?: number;
  anchorMode?: 'edge' | 'center';
  holdEndSec?: number;
  stagePad?: VideoStagePadSpec;
}

export interface VideoGradeSpec {
  brightness?: number;
  contrast?: number;
  gamma?: number;
  saturation?: number;
  vignetteAngle?: number;
  vignetteColor?: string;
}

export interface VideoMovingLuminanceSpec {
  startX: number;
  endX: number;
  startY: number;
  endY: number;
  radiusNorm?: number;
  startBrightness?: number;
  endBrightness?: number;
  peakAtSec?: number;
  peakBrightness?: number;
  swellStartSec?: number;
  swellEndSec?: number;
  swellBrightness?: number;
  contrast?: number;
  startGamma?: number;
  endGamma?: number;
  peakGamma?: number;
  swellGamma?: number;
  saturation?: number;
}

export interface VideoImpactHighlightSpec {
  startSec: number;
  endSec: number;
  peakBrightness: number;
  peakGamma?: number;
}

export interface VideoRadialBloomSpec {
  palette: 'molten_chevron' | 'cyan_horizon';
  originX: number;
  originY: number;
  startSec: number;
  endSec: number;
  startDiameterNorm: number;
  endDiameterNorm: number;
  growthPower?: number;
  peakOpacity?: number;
  fadeOut?: boolean;
  washColor?: string;
  washStartSec?: number;
}

export interface VideoFlashInSpec {
  durationSec: number;
  color: string;
  startOpacity?: number;
}

export interface VideoShotSpec {
  id: string;
  description?: string;
  startSec: number;
  endSec: number;
  transitionIn: 'cut' | 'dissolve';
  dissolveSec?: number;
  image: string;
  sourceWidth?: number;
  sourceHeight?: number;
  camera: VideoCameraSpec;
  grade?: VideoGradeSpec;
  movingLuminance?: VideoMovingLuminanceSpec;
  impactHighlight?: VideoImpactHighlightSpec;
  radialBloom?: VideoRadialBloomSpec;
  flashIn?: VideoFlashInSpec;
}

export interface VideoVariantSpec {
  finalImage: string;
  defaultOut: string;
}

export interface VideoPlanSpec {
  id: string;
  title?: string;
  audioTrack: string;
  durationSec: number;
  width: number;
  height: number;
  fps: number;
  fadeInSec: number;
  fadeOutStartSec: number;
  fadeOutDurationSec: number;
  variants: Record<string, VideoVariantSpec>;
  shots: VideoShotSpec[];
}

export interface ComputedShotTiming {
  shotId: string;
  index: number;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  nominalFrames: number;
  nominalDurationSec: number;
  transitionIn: 'cut' | 'dissolve';
  dissolveSec: number;
  dissolveFrames: number;
  outgoingDissolveFrames: number;
  outgoingDissolveSec: number;
  renderFrames: number;
  renderDurationSec: number;
  xfadeOffsetSec: number | null;
  xfadeDurationSec: number | null;
}

export interface TimelineSegmentGroup {
  segmentIndex: number;
  shotIndices: number[];
  startFrame: number;
  endFrame: number;
  frameCount: number;
}

export interface ComputedTimelinePlan {
  fps: number;
  totalFrames: number;
  totalDurationSec: number;
  shots: ComputedShotTiming[];
  segments: TimelineSegmentGroup[];
}

export interface ResolvedAssetPath {
  relPath: string;
  resolvedPath: string;
  source: 'vault' | 'draft' | 'missing';
}

export interface BuiltFfmpegInput {
  kind: 'image' | 'spotlight' | 'edgeFeather' | 'audio';
  path: string;
  framerate?: number;
}

export interface BuiltFfmpegFilterGraph {
  inputs: BuiltFfmpegInput[];
  filterComplex: string;
  outputVideoLabel: string;
  audioInputIndex: number;
}

export interface ParsedVideoRenderCliArgs {
  planFile: string;
  variant: string;
  outSuffix: string;
  resolution?: string;
  fps?: number;
  live: boolean;
  confirm?: boolean;
  help: boolean;
}

export interface RenderVideoPlanOptions {
  planFile?: string;
  variant?: string;
  outSuffix?: string;
  resolution?: string;
  fps?: number;
  live?: boolean;
  confirm?: boolean;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
}

export interface RenderedVariantSummary {
  variant: string;
  outputPath: string;
  width: number;
  height: number;
  fps: number;
  totalFrames: number;
  totalDurationSec: number;
  audio: ResolvedAssetPath;
  shots: Array<{
    shotId: string;
    image: ResolvedAssetPath;
    startFrame: number;
    endFrame: number;
    renderFrames: number;
    xfadeOffsetSec: number | null;
  }>;
  filterComplexPreviewChars: number;
  written: boolean;
  sha256?: string;
  bytes?: number;
}

export interface RenderVideoPlanResult {
  mode: 'dry-run' | 'live';
  planId: string;
  planPath: string;
  ffmpegBin: string | null;
  variants: RenderedVariantSummary[];
}

function assertFiniteNumber(value: unknown, context: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${context}: expected finite number`);
  }
  return value;
}

function assertNonEmptyString(value: unknown, context: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${context}: expected non-empty string`);
  }
  return value;
}

function formatNum(value: number, decimals = 6): string {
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

/**
 * Dynamically discovers the ffmpeg binary:
 * 1. Explicit env.FFMPEG_BIN (fails loudly if set to a missing path)
 * 2. PATH lookup for executable "ffmpeg"
 * 3. Dynamic scan of /nix/store matching *-ffmpeg-*-bin with bin/ffmpeg
 */
export function discoverFfmpegBinary(options?: {
  env?: Record<string, string | undefined>;
  nixStoreDir?: string;
}): string | null {
  const env = options?.env ?? process.env;
  const explicit = (env.FFMPEG_BIN ?? '').trim();
  if (explicit) {
    if (!fs.existsSync(explicit) || !fs.statSync(explicit).isFile()) {
      throw new Error(`Configured FFMPEG_BIN "${explicit}" does not exist or is not a file`);
    }
    return explicit;
  }

  const pathEnv = env.PATH ?? '';
  for (const dir of pathEnv.split(path.delimiter)) {
    if (!dir) continue;
    const candidate = path.join(dir, 'ffmpeg');
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        fs.accessSync(candidate, fs.constants.X_OK);
        return candidate;
      }
    } catch {
      // Ignore non-executable candidates
    }
  }

  const nixStoreDir = options?.nixStoreDir ?? '/nix/store';
  if (fs.existsSync(nixStoreDir)) {
    try {
      const entries = fs
        .readdirSync(nixStoreDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && NIX_FFMPEG_BIN_RE.test(entry.name))
        .map((entry) => entry.name)
        .sort()
        .reverse();
      for (const entryName of entries) {
        const candidate = path.join(nixStoreDir, entryName, 'bin', 'ffmpeg');
        try {
          if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
            fs.accessSync(candidate, fs.constants.X_OK);
            return candidate;
          }
        } catch {
          // Continue searching
        }
      }
    } catch {
      // Ignore unreadable nix store dir
    }
  }

  return null;
}

/**
 * Resolves a relative vault asset path by checking <vaultDir>/<relPath> first,
 * falling back to <vaultDir>/drafts/<basename> for low-cost draft piloting.
 */
export function resolveVaultOrDraftAssetPath(
  vaultDir: string,
  relPath: string,
): ResolvedAssetPath {
  const relErr = validateSafeRelativeR2Key(relPath);
  if (relErr) {
    throw new Error(`Unsafe video plan asset path: ${relErr}`);
  }
  const absVaultDir = path.resolve(vaultDir);
  const primaryPath = path.resolve(absVaultDir, relPath);
  if (fs.existsSync(primaryPath) && fs.statSync(primaryPath).isFile()) {
    return { relPath, resolvedPath: primaryPath, source: 'vault' };
  }
  const draftFallbackPath = path.resolve(absVaultDir, 'drafts', path.basename(relPath));
  if (fs.existsSync(draftFallbackPath) && fs.statSync(draftFallbackPath).isFile()) {
    return { relPath, resolvedPath: draftFallbackPath, source: 'draft' };
  }
  return { relPath, resolvedPath: primaryPath, source: 'missing' };
}

function validateCameraStagePad(
  rawStagePad: unknown,
  sourceWidth: number | undefined,
  sourceHeight: number | undefined,
  ctx: string,
): VideoStagePadSpec {
  if (typeof rawStagePad !== 'object' || rawStagePad === null || Array.isArray(rawStagePad)) {
    throw new Error(`${ctx}.camera.stagePad: must be an object`);
  }
  const sp = rawStagePad as Record<string, unknown>;
  const width = assertFiniteNumber(sp.width, `${ctx}.camera.stagePad.width`);
  const height = assertFiniteNumber(sp.height, `${ctx}.camera.stagePad.height`);
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 64 ||
    height < 64 ||
    width % 2 !== 0 ||
    height % 2 !== 0
  ) {
    throw new Error(
      `${ctx}.camera.stagePad: width and height must be positive even integers >= 64`,
    );
  }
  const offsetX = assertFiniteNumber(sp.offsetX, `${ctx}.camera.stagePad.offsetX`);
  const offsetY = assertFiniteNumber(sp.offsetY, `${ctx}.camera.stagePad.offsetY`);
  if (!Number.isInteger(offsetX) || !Number.isInteger(offsetY) || offsetX < 0 || offsetY < 0) {
    throw new Error(
      `${ctx}.camera.stagePad: offsetX and offsetY must be finite integers >= 0`,
    );
  }
  const color = assertNonEmptyString(sp.color, `${ctx}.camera.stagePad.color`);
  if (!HEX_COLOR_RE.test(color)) {
    throw new Error(
      `${ctx}.camera.stagePad.color: expected #RRGGBB hex color, got "${color}"`,
    );
  }
  let edgeFeatherPx: number | undefined;
  if (sp.edgeFeatherPx !== undefined) {
    edgeFeatherPx = assertFiniteNumber(sp.edgeFeatherPx, `${ctx}.camera.stagePad.edgeFeatherPx`);
    if (edgeFeatherPx < 0) {
      throw new Error(`${ctx}.camera.stagePad.edgeFeatherPx must be >= 0`);
    }
  }
  if (
    sourceWidth === undefined ||
    sourceHeight === undefined ||
    !Number.isInteger(sourceWidth) ||
    !Number.isInteger(sourceHeight) ||
    sourceWidth <= 0 ||
    sourceHeight <= 0 ||
    sourceWidth % 2 !== 0 ||
    sourceHeight % 2 !== 0
  ) {
    throw new Error(
      `${ctx}: sourceWidth and sourceHeight must be positive even integers when camera.stagePad is set`,
    );
  }
  if (offsetX + sourceWidth > width || offsetY + sourceHeight > height) {
    throw new Error(
      `${ctx}.camera.stagePad: offsetX+sourceWidth (${offsetX + sourceWidth}) and offsetY+sourceHeight (${offsetY + sourceHeight}) must fit within ${width}x${height}`,
    );
  }
  return {
    width,
    height,
    offsetX,
    offsetY,
    color,
    ...(edgeFeatherPx !== undefined ? { edgeFeatherPx } : {}),
  };
}

function validateRadialBloom(
  rawBloom: unknown,
  shotStartSec: number,
  shotEndSec: number,
  ctx: string,
): VideoRadialBloomSpec {
  if (typeof rawBloom !== 'object' || rawBloom === null || Array.isArray(rawBloom)) {
    throw new Error(`${ctx}.radialBloom: must be an object`);
  }
  const rb = rawBloom as Record<string, unknown>;
  if (rb.palette !== 'molten_chevron' && rb.palette !== 'cyan_horizon') {
    throw new Error(`${ctx}.radialBloom.palette: expected "molten_chevron" or "cyan_horizon"`);
  }
  const originX = assertFiniteNumber(rb.originX, `${ctx}.radialBloom.originX`);
  const originY = assertFiniteNumber(rb.originY, `${ctx}.radialBloom.originY`);
  if (originX < 0 || originX > 1 || originY < 0 || originY > 1) {
    throw new Error(`${ctx}.radialBloom: originX and originY must be within [0, 1]`);
  }
  const startSec = assertFiniteNumber(rb.startSec, `${ctx}.radialBloom.startSec`);
  const endSec = assertFiniteNumber(rb.endSec, `${ctx}.radialBloom.endSec`);
  if (startSec < shotStartSec - 1e-6 || endSec > shotEndSec + 1e-6) {
    throw new Error(
      `${ctx}.radialBloom: [${startSec}, ${endSec}] must lie within shot window [${shotStartSec}, ${shotEndSec}]`,
    );
  }
  if (endSec <= startSec) {
    throw new Error(`${ctx}.radialBloom: endSec (${endSec}) must be > startSec (${startSec})`);
  }
  const startDiameterNorm = assertFiniteNumber(
    rb.startDiameterNorm,
    `${ctx}.radialBloom.startDiameterNorm`,
  );
  const endDiameterNorm = assertFiniteNumber(
    rb.endDiameterNorm,
    `${ctx}.radialBloom.endDiameterNorm`,
  );
  if (startDiameterNorm <= 0 || endDiameterNorm <= 0) {
    throw new Error(`${ctx}.radialBloom: startDiameterNorm and endDiameterNorm must be > 0`);
  }

  let growthPower: number | undefined;
  if (rb.growthPower !== undefined) {
    growthPower = assertFiniteNumber(rb.growthPower, `${ctx}.radialBloom.growthPower`);
    if (growthPower < 1) {
      throw new Error(`${ctx}.radialBloom.growthPower (${growthPower}) must be >= 1`);
    }
  }

  let peakOpacity: number | undefined;
  if (rb.peakOpacity !== undefined) {
    peakOpacity = assertFiniteNumber(rb.peakOpacity, `${ctx}.radialBloom.peakOpacity`);
    if (peakOpacity < 0 || peakOpacity > 1) {
      throw new Error(`${ctx}.radialBloom.peakOpacity (${peakOpacity}) must be within [0, 1]`);
    }
  }

  let fadeOut: boolean | undefined;
  if (rb.fadeOut !== undefined) {
    if (typeof rb.fadeOut !== 'boolean') {
      throw new Error(`${ctx}.radialBloom.fadeOut: expected boolean`);
    }
    fadeOut = rb.fadeOut;
  }

  let washColor: string | undefined;
  if (rb.washColor !== undefined) {
    washColor = assertNonEmptyString(rb.washColor, `${ctx}.radialBloom.washColor`);
    if (!HEX_COLOR_RE.test(washColor)) {
      throw new Error(
        `${ctx}.radialBloom.washColor: expected #RRGGBB hex color, got "${washColor}"`,
      );
    }
  }

  let washStartSec: number | undefined;
  if (rb.washStartSec !== undefined) {
    washStartSec = assertFiniteNumber(rb.washStartSec, `${ctx}.radialBloom.washStartSec`);
    if (washStartSec < startSec || washStartSec >= endSec) {
      throw new Error(
        `${ctx}.radialBloom.washStartSec (${washStartSec}) must be within [${startSec}, ${endSec})`,
      );
    }
  }

  return {
    palette: rb.palette,
    originX,
    originY,
    startSec,
    endSec,
    startDiameterNorm,
    endDiameterNorm,
    ...(growthPower !== undefined ? { growthPower } : {}),
    ...(peakOpacity !== undefined ? { peakOpacity } : {}),
    ...(fadeOut !== undefined ? { fadeOut } : {}),
    ...(washColor !== undefined ? { washColor } : {}),
    ...(washStartSec !== undefined ? { washStartSec } : {}),
  };
}

function validateFlashIn(
  rawFlash: unknown,
  shotDurationSec: number,
  ctx: string,
): VideoFlashInSpec {
  if (typeof rawFlash !== 'object' || rawFlash === null || Array.isArray(rawFlash)) {
    throw new Error(`${ctx}.flashIn: must be an object`);
  }
  const fl = rawFlash as Record<string, unknown>;
  const durationSec = assertFiniteNumber(fl.durationSec, `${ctx}.flashIn.durationSec`);
  if (durationSec <= 0 || durationSec > shotDurationSec) {
    throw new Error(
      `${ctx}.flashIn.durationSec (${durationSec}) must be > 0 and <= shot duration (${shotDurationSec})`,
    );
  }
  const color = assertNonEmptyString(fl.color, `${ctx}.flashIn.color`);
  if (!HEX_COLOR_RE.test(color)) {
    throw new Error(`${ctx}.flashIn.color: expected #RRGGBB hex color, got "${color}"`);
  }
  let startOpacity: number | undefined;
  if (fl.startOpacity !== undefined) {
    startOpacity = assertFiniteNumber(fl.startOpacity, `${ctx}.flashIn.startOpacity`);
    if (startOpacity < 0 || startOpacity > 1) {
      throw new Error(`${ctx}.flashIn.startOpacity (${startOpacity}) must be within [0, 1]`);
    }
  }
  return {
    durationSec,
    color,
    ...(startOpacity !== undefined ? { startOpacity } : {}),
  };
}

/**
 * Validates a parsed video assembly plan JSON structure, timeline contiguity, and hygiene.
 */
export function validateVideoPlan(raw: unknown): VideoPlanSpec {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error('Video plan must be a JSON object');
  }
  const hygieneErr = checkVideoPlanHygiene(raw);
  if (hygieneErr) {
    throw new Error(hygieneErr);
  }

  const obj = raw as Record<string, unknown>;
  const id = assertNonEmptyString(obj.id, 'plan.id');
  const audioTrack = assertNonEmptyString(obj.audioTrack, 'plan.audioTrack');
  const audioPathErr = validateSafeRelativeR2Key(audioTrack);
  if (audioPathErr) {
    throw new Error(`plan.audioTrack: ${audioPathErr}`);
  }

  const durationSec = assertFiniteNumber(obj.durationSec, 'plan.durationSec');
  if (durationSec <= 0) {
    throw new Error('plan.durationSec must be > 0');
  }
  const width = assertFiniteNumber(obj.width, 'plan.width');
  const height = assertFiniteNumber(obj.height, 'plan.height');
  if (width < 64 || height < 64 || width % 2 !== 0 || height % 2 !== 0) {
    throw new Error('plan.width and plan.height must be even integers >= 64');
  }
  const fps = assertFiniteNumber(obj.fps, 'plan.fps');
  if (fps !== 30 && fps !== 60) {
    throw new Error(`plan.fps must be 30 or 60 (got ${fps})`);
  }

  const fadeInSec = assertFiniteNumber(obj.fadeInSec, 'plan.fadeInSec');
  const fadeOutStartSec = assertFiniteNumber(obj.fadeOutStartSec, 'plan.fadeOutStartSec');
  const fadeOutDurationSec = assertFiniteNumber(obj.fadeOutDurationSec, 'plan.fadeOutDurationSec');
  if (fadeInSec < 0 || fadeOutStartSec < 0 || fadeOutDurationSec < 0) {
    throw new Error('Fade timings must be >= 0');
  }
  if (fadeOutStartSec + fadeOutDurationSec > durationSec + 0.001) {
    throw new Error('plan.fadeOutStartSec + plan.fadeOutDurationSec exceeds plan.durationSec');
  }

  if (typeof obj.variants !== 'object' || obj.variants === null || Array.isArray(obj.variants)) {
    throw new Error('plan.variants must be a non-empty record');
  }
  const variantEntries = Object.entries(obj.variants as Record<string, unknown>);
  if (variantEntries.length === 0) {
    throw new Error('plan.variants must declare at least one variant');
  }
  const variants: Record<string, VideoVariantSpec> = {};
  for (const [variantKey, rawVar] of variantEntries) {
    if (typeof rawVar !== 'object' || rawVar === null || Array.isArray(rawVar)) {
      throw new Error(`plan.variants["${variantKey}"] must be an object`);
    }
    const vObj = rawVar as Record<string, unknown>;
    const finalImage = assertNonEmptyString(vObj.finalImage, `plan.variants["${variantKey}"].finalImage`);
    const imgErr = validateSafeRelativeR2Key(finalImage);
    if (imgErr) {
      throw new Error(`plan.variants["${variantKey}"].finalImage: ${imgErr}`);
    }
    const defaultOut = assertNonEmptyString(vObj.defaultOut, `plan.variants["${variantKey}"].defaultOut`);
    const outErr = validateSafeRelativeR2Key(defaultOut);
    if (outErr) {
      throw new Error(`plan.variants["${variantKey}"].defaultOut: ${outErr}`);
    }
    variants[variantKey] = { finalImage, defaultOut };
  }

  if (!Array.isArray(obj.shots) || obj.shots.length === 0) {
    throw new Error('plan.shots must be a non-empty array');
  }

  const shots: VideoShotSpec[] = [];
  const seenShotIds = new Set<string>();
  let expectedStartSec = 0;

  for (let i = 0; i < obj.shots.length; i += 1) {
    const rawShot = obj.shots[i];
    const ctx = `plan.shots[${i}]`;
    if (typeof rawShot !== 'object' || rawShot === null || Array.isArray(rawShot)) {
      throw new Error(`${ctx}: shot must be an object`);
    }
    const s = rawShot as Record<string, unknown>;
    const shotId = assertNonEmptyString(s.id, `${ctx}.id`);
    if (seenShotIds.has(shotId)) {
      throw new Error(`${ctx}: duplicate shot id "${shotId}"`);
    }
    seenShotIds.add(shotId);

    const startSec = assertFiniteNumber(s.startSec, `${ctx}.startSec`);
    const endSec = assertFiniteNumber(s.endSec, `${ctx}.endSec`);
    if (Math.abs(startSec - expectedStartSec) > 1e-6) {
      throw new Error(
        `${ctx} (${shotId}): non-contiguous startSec ${startSec} (expected ${expectedStartSec})`,
      );
    }
    if (endSec <= startSec) {
      throw new Error(`${ctx} (${shotId}): endSec (${endSec}) must be > startSec (${startSec})`);
    }
    expectedStartSec = endSec;

    const transitionIn = s.transitionIn;
    if (transitionIn !== 'cut' && transitionIn !== 'dissolve') {
      throw new Error(`${ctx} (${shotId}): invalid transitionIn "${String(transitionIn)}"`);
    }
    let dissolveSec: number | undefined;
    if (transitionIn === 'dissolve') {
      if (i === 0) {
        throw new Error(`${ctx} (${shotId}): first shot cannot use transitionIn "dissolve"`);
      }
      dissolveSec = assertFiniteNumber(s.dissolveSec, `${ctx}.dissolveSec`);
      if (dissolveSec <= 0 || dissolveSec >= endSec - startSec) {
        throw new Error(
          `${ctx} (${shotId}): dissolveSec (${dissolveSec}) must be > 0 and < shot duration`,
        );
      }
    }

    const image = assertNonEmptyString(s.image, `${ctx}.image`);
    if (image !== '$VARIANT_FINAL_IMAGE') {
      const imgErr = validateSafeRelativeR2Key(image);
      if (imgErr) {
        throw new Error(`${ctx}.image: ${imgErr}`);
      }
    }

    const sourceWidth =
      s.sourceWidth !== undefined
        ? assertFiniteNumber(s.sourceWidth, `${ctx}.sourceWidth`)
        : undefined;
    const sourceHeight =
      s.sourceHeight !== undefined
        ? assertFiniteNumber(s.sourceHeight, `${ctx}.sourceHeight`)
        : undefined;
    if (sourceWidth !== undefined && (!Number.isInteger(sourceWidth) || sourceWidth <= 0 || sourceWidth % 2 !== 0)) {
      throw new Error(`${ctx}.sourceWidth: must be a positive even integer`);
    }
    if (sourceHeight !== undefined && (!Number.isInteger(sourceHeight) || sourceHeight <= 0 || sourceHeight % 2 !== 0)) {
      throw new Error(`${ctx}.sourceHeight: must be a positive even integer`);
    }

    if (typeof s.camera !== 'object' || s.camera === null || Array.isArray(s.camera)) {
      throw new Error(`${ctx}.camera: must be an object`);
    }
    const cam = s.camera as Record<string, unknown>;
    const camera: VideoCameraSpec = {
      startX: assertFiniteNumber(cam.startX, `${ctx}.camera.startX`),
      endX: assertFiniteNumber(cam.endX, `${ctx}.camera.endX`),
      startY: assertFiniteNumber(cam.startY, `${ctx}.camera.startY`),
      endY: assertFiniteNumber(cam.endY, `${ctx}.camera.endY`),
      startZoom: assertFiniteNumber(cam.startZoom, `${ctx}.camera.startZoom`),
      endZoom: assertFiniteNumber(cam.endZoom, `${ctx}.camera.endZoom`),
    };
    if (camera.startZoom < 1 || camera.endZoom < 1) {
      throw new Error(`${ctx}.camera: startZoom and endZoom must be >= 1.0`);
    }

    if (cam.easing !== undefined) {
      if (cam.easing !== 'linear' && cam.easing !== 'ease_out') {
        throw new Error(`${ctx}.camera.easing: expected "linear" or "ease_out"`);
      }
      camera.easing = cam.easing;
    }

    if (cam.zoomStartFrac !== undefined) {
      const zoomStartFrac = assertFiniteNumber(cam.zoomStartFrac, `${ctx}.camera.zoomStartFrac`);
      if (zoomStartFrac < 0 || zoomStartFrac >= 1) {
        throw new Error(`${ctx}.camera.zoomStartFrac (${zoomStartFrac}) must be >= 0 and < 1`);
      }
      camera.zoomStartFrac = zoomStartFrac;
    }

    if (cam.anchorMode !== undefined) {
      if (cam.anchorMode !== 'edge' && cam.anchorMode !== 'center') {
        throw new Error(`${ctx}.camera.anchorMode: expected "edge" or "center"`);
      }
      camera.anchorMode = cam.anchorMode;
    }

    if (cam.holdEndSec !== undefined) {
      const holdEndSec = assertFiniteNumber(cam.holdEndSec, `${ctx}.camera.holdEndSec`);
      if (holdEndSec < 0 || holdEndSec >= endSec - startSec) {
        throw new Error(
          `${ctx}.camera.holdEndSec (${holdEndSec}) must be >= 0 and < shot duration (${endSec - startSec})`,
        );
      }
      camera.holdEndSec = holdEndSec;
    }

    if (cam.stagePad !== undefined) {
      camera.stagePad = validateCameraStagePad(cam.stagePad, sourceWidth, sourceHeight, ctx);
    }

    const radialBloom =
      s.radialBloom !== undefined
        ? validateRadialBloom(s.radialBloom, startSec, endSec, ctx)
        : undefined;
    const flashIn =
      s.flashIn !== undefined
        ? validateFlashIn(s.flashIn, endSec - startSec, ctx)
        : undefined;

    shots.push({
      id: shotId,
      description: typeof s.description === 'string' ? s.description : undefined,
      startSec,
      endSec,
      transitionIn,
      dissolveSec,
      image,
      sourceWidth,
      sourceHeight,
      camera,
      grade: (s.grade as VideoGradeSpec | undefined) ?? undefined,
      movingLuminance: (s.movingLuminance as VideoMovingLuminanceSpec | undefined) ?? undefined,
      impactHighlight: (s.impactHighlight as VideoImpactHighlightSpec | undefined) ?? undefined,
      ...(radialBloom ? { radialBloom } : {}),
      ...(flashIn ? { flashIn } : {}),
    });
  }

  if (Math.abs(expectedStartSec - durationSec) > 1e-6) {
    throw new Error(
      `plan.shots final endSec (${expectedStartSec}) must match plan.durationSec (${durationSec})`,
    );
  }

  return {
    id,
    title: typeof obj.title === 'string' ? obj.title : undefined,
    audioTrack,
    durationSec,
    width,
    height,
    fps,
    fadeInSec,
    fadeOutStartSec,
    fadeOutDurationSec,
    variants,
    shots,
  };
}

/**
 * Computes exact frame counts, outgoing dissolve extensions, xfade offsets, and cut segments
 * so dissolved chains and hard-cut slams incur zero cumulative drift.
 */
export function computeShotTimingPlan(plan: VideoPlanSpec, fps: number): ComputedTimelinePlan {
  if (fps !== 30 && fps !== 60) {
    throw new Error(`Invalid fps ${fps}: expected 30 or 60`);
  }

  const shots: ComputedShotTiming[] = plan.shots.map((shot, index) => {
    const nextShot = plan.shots[index + 1];
    const startFrame = Math.round(shot.startSec * fps);
    const endFrame = Math.round(shot.endSec * fps);
    const nominalFrames = endFrame - startFrame;
    if (nominalFrames <= 0) {
      throw new Error(`Shot "${shot.id}" has non-positive frame count (${nominalFrames}) at ${fps}fps`);
    }

    const dissolveSec = shot.transitionIn === 'dissolve' ? (shot.dissolveSec ?? 0) : 0;
    const dissolveFrames = shot.transitionIn === 'dissolve' ? Math.round(dissolveSec * fps) : 0;

    const outgoingDissolveFrames =
      nextShot && nextShot.transitionIn === 'dissolve'
        ? Math.round((nextShot.dissolveSec ?? 0) * fps)
        : 0;
    const outgoingDissolveSec = outgoingDissolveFrames / fps;
    const renderFrames = nominalFrames + outgoingDissolveFrames;

    return {
      shotId: shot.id,
      index,
      startSec: shot.startSec,
      endSec: shot.endSec,
      startFrame,
      endFrame,
      nominalFrames,
      nominalDurationSec: nominalFrames / fps,
      transitionIn: shot.transitionIn,
      dissolveSec,
      dissolveFrames,
      outgoingDissolveFrames,
      outgoingDissolveSec,
      renderFrames,
      renderDurationSec: renderFrames / fps,
      xfadeOffsetSec: shot.transitionIn === 'dissolve' ? startFrame / fps : null,
      xfadeDurationSec: shot.transitionIn === 'dissolve' ? dissolveFrames / fps : null,
    };
  });

  const segments: TimelineSegmentGroup[] = [];
  for (let i = 0; i < shots.length; i += 1) {
    const s = shots[i];
    if (s.transitionIn === 'cut' || segments.length === 0) {
      segments.push({
        segmentIndex: segments.length,
        shotIndices: [i],
        startFrame: s.startFrame,
        endFrame: s.endFrame,
        frameCount: s.nominalFrames,
      });
    } else {
      const current = segments[segments.length - 1];
      current.shotIndices.push(i);
      current.endFrame = s.endFrame;
      current.frameCount = current.endFrame - current.startFrame;
    }
  }

  const totalFrames = Math.round(plan.durationSec * fps);
  return {
    fps,
    totalFrames,
    totalDurationSec: totalFrames / fps,
    shots,
    segments,
  };
}

function crc32(buffer: Buffer): number {
  let c = -1;
  for (let i = 0; i < buffer.length; i += 1) {
    c ^= buffer[i];
    for (let bit = 0; bit < 8; bit += 1) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ -1) >>> 0;
}

function makePngChunk(type: string, data: Buffer): Buffer {
  const chunk = Buffer.alloc(12 + data.length);
  chunk.writeUInt32BE(data.length, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const crc = crc32(chunk.subarray(4, 8 + data.length));
  chunk.writeUInt32BE(crc, 8 + data.length);
  return chunk;
}

function encodeRgbaPngBuffer(width: number, height: number, raw: Buffer): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Generates a pure-Node soft radial Gaussian RGBA PNG spotlight mask (white RGB, radial Gaussian alpha).
 */
export function generateSpotlightMaskPngBuffer(size = 512): Buffer {
  const rowStride = 1 + size * 4;
  const raw = Buffer.alloc(size * rowStride);
  const half = size / 2;

  for (let y = 0; y < size; y += 1) {
    const rowOffset = y * rowStride;
    raw[rowOffset] = 0;
    const dy = (y - half + 0.5) / half;
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half + 0.5) / half;
      const r2 = dx * dx + dy * dy;
      const alpha = r2 >= 1 ? 0 : Math.round(255 * Math.exp(-4.5 * r2) * (1 - r2));
      const pxOffset = rowOffset + 1 + x * 4;
      raw[pxOffset] = 255;
      raw[pxOffset + 1] = 255;
      raw[pxOffset + 2] = 255;
      raw[pxOffset + 3] = alpha;
    }
  }

  return encodeRgbaPngBuffer(size, size, raw);
}

/**
 * Generates a pure-Node horizontal edge-feather RGBA PNG mask (white RGB, smooth cosine alpha
 * ramping 0 -> 255 over [0 .. featherRatio*width) and 255 -> 0 over ((1 - featherRatio)*width .. width)).
 */
export function generateHorizontalEdgeFeatherMaskPngBuffer(
  width = 512,
  height = 16,
  featherRatio = 0.05,
): Buffer {
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new Error(`Invalid edge feather mask dimensions ${width}x${height}`);
  }
  const clampedRatio = Math.max(0, Math.min(0.5, Number.isFinite(featherRatio) ? featherRatio : 0));
  const featherWidth = clampedRatio * width;
  const rowStride = 1 + width * 4;
  const row = Buffer.alloc(rowStride);
  row[0] = 0;

  for (let x = 0; x < width; x += 1) {
    let alpha = 255;
    if (featherWidth > 0) {
      if (x < featherWidth) {
        const t = x / featherWidth;
        alpha = Math.round(255 * 0.5 * (1 - Math.cos(Math.PI * t)));
      } else if (x > width - 1 - featherWidth) {
        const t = (width - 1 - x) / featherWidth;
        alpha = Math.round(255 * 0.5 * (1 - Math.cos(Math.PI * Math.max(0, t))));
      }
    }
    const pxOffset = 1 + x * 4;
    row[pxOffset] = 255;
    row[pxOffset + 1] = 255;
    row[pxOffset + 2] = 255;
    row[pxOffset + 3] = alpha;
  }

  const raw = Buffer.alloc(height * rowStride);
  for (let y = 0; y < height; y += 1) {
    row.copy(raw, y * rowStride);
  }
  return encodeRgbaPngBuffer(width, height, raw);
}

interface RadialColorStop {
  stop: number;
  rgb: readonly [number, number, number];
}

function interpolateRgbStops(
  stops: readonly RadialColorStop[],
  t: number,
): readonly [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 1; i < stops.length; i += 1) {
    const prev = stops[i - 1];
    const next = stops[i];
    if (clamped <= next.stop) {
      const span = Math.max(1e-6, next.stop - prev.stop);
      const frac = (clamped - prev.stop) / span;
      return [
        Math.round(prev.rgb[0] + (next.rgb[0] - prev.rgb[0]) * frac),
        Math.round(prev.rgb[1] + (next.rgb[1] - prev.rgb[1]) * frac),
        Math.round(prev.rgb[2] + (next.rgb[2] - prev.rgb[2]) * frac),
      ];
    }
  }
  return stops[stops.length - 1].rgb;
}

function generateRadialPalettePngBuffer(
  size: number,
  stops: readonly RadialColorStop[],
): Buffer {
  if (!Number.isInteger(size) || size < 1) {
    throw new Error(`Invalid radial bloom PNG size ${size}`);
  }
  const rowStride = 1 + size * 4;
  const raw = Buffer.alloc(size * rowStride);
  const half = size / 2;

  for (let y = 0; y < size; y += 1) {
    const rowOffset = y * rowStride;
    raw[rowOffset] = 0;
    const dy = (y - half + 0.5) / half;
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half + 0.5) / half;
      const r2 = dx * dx + dy * dy;
      const r = Math.sqrt(r2);
      const [red, green, blue] = interpolateRgbStops(stops, r);
      const alpha = r >= 1 ? 0 : Math.round(255 * Math.pow(Math.max(0, 1 - r2), 1.6));
      const pxOffset = rowOffset + 1 + x * 4;
      raw[pxOffset] = red;
      raw[pxOffset + 1] = green;
      raw[pxOffset + 2] = blue;
      raw[pxOffset + 3] = alpha;
    }
  }

  return encodeRgbaPngBuffer(size, size, raw);
}

/**
 * Generates a pure-Node molten chevron radial RGBA PNG bloom sprite
 * (#fff6d2 core -> #f59e0b amber -> #ea580c chevron orange -> #9a1c0c crimson).
 */
export function generateMoltenBloomPngBuffer(size = 512): Buffer {
  return generateRadialPalettePngBuffer(size, [
    { stop: 0.0, rgb: [255, 246, 210] },
    { stop: 0.3, rgb: [245, 158, 11] },
    { stop: 0.65, rgb: [234, 88, 12] },
    { stop: 1.0, rgb: [154, 28, 12] },
  ]);
}

/**
 * Generates a pure-Node cyan Event Horizon radial RGBA PNG bloom sprite
 * (#f0fcff core -> #38bdf8 sky -> #0284c7 deep cyan).
 */
export function generateCyanBloomPngBuffer(size = 512): Buffer {
  return generateRadialPalettePngBuffer(size, [
    { stop: 0.0, rgb: [240, 252, 255] },
    { stop: 0.45, rgb: [56, 189, 248] },
    { stop: 1.0, rgb: [2, 132, 199] },
  ]);
}

function parseHexColorRgb(hex: string): readonly [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function buildInterpolatedExpr(startVal: number, endVal: number, progressExpr: string): string {
  if (Math.abs(endVal - startVal) < 1e-6) {
    return formatNum(startVal);
  }
  const delta = endVal - startVal;
  const sign = delta >= 0 ? '+' : '-';
  return `${formatNum(startVal)}${sign}${formatNum(Math.abs(delta))}*(${progressExpr})`;
}

function buildLinearExpr(startVal: number, endVal: number, durSec: number): string {
  return buildInterpolatedExpr(startVal, endVal, `t/${formatNum(durSec)}`);
}

function buildZoompanCameraExprs(
  cam: VideoCameraSpec,
  nominalDurationSec: number,
  renderDurSec: number,
  fps: number,
): { panX: string; panY: string; zExpr: string } {
  const easing = cam.easing ?? 'linear';
  const holdEndSec = cam.holdEndSec ?? 0;
  const zoomStartFrac = cam.zoomStartFrac ?? 0;
  const tZp = `on/${fps}`;

  const moveDurSec =
    easing === 'linear' && holdEndSec === 0
      ? renderDurSec
      : Math.max(0.05, nominalDurationSec - holdEndSec);
  const pExpr =
    easing === 'linear' && holdEndSec === 0 && zoomStartFrac === 0
      ? `${tZp}/${formatNum(moveDurSec)}`
      : `min(1,(${tZp})/${formatNum(moveDurSec)})`;

  const uExpr = easing === 'ease_out' ? `(1-(1-${pExpr})*(1-${pExpr}))` : pExpr;
  let zProgExpr = uExpr;
  if (zoomStartFrac > 0) {
    const qExpr = `clip((${pExpr}-${formatNum(zoomStartFrac)})/${formatNum(1 - zoomStartFrac)},0,1)`;
    zProgExpr = `((${qExpr})*(${qExpr})*(3-2*(${qExpr})))`;
  }

  return {
    panX: buildInterpolatedExpr(cam.startX, cam.endX, uExpr),
    panY: buildInterpolatedExpr(cam.startY, cam.endY, uExpr),
    zExpr: buildInterpolatedExpr(cam.startZoom, cam.endZoom, zProgExpr),
  };
}

function buildRadialBloomFilters(params: {
  shotIndex: number;
  shotStartSec: number;
  rb: VideoRadialBloomSpec;
  width: number;
  height: number;
  fps: number;
  inLabel: string;
  outLabel: string;
}): string[] {
  const { shotIndex, shotStartSec, rb, width, height, fps, inLabel, outLabel } = params;
  const bloomW = Math.max(64, Math.round(width / 3 / 2) * 2);
  const bloomH = Math.max(64, Math.round(height / 3 / 2) * 2);
  const relStart = Math.max(0, rb.startSec - shotStartSec);
  const relEnd = Math.max(relStart + 0.01, rb.endSec - shotStartSec);
  const bloomDur = relEnd - relStart;
  const cx = rb.originX * bloomW;
  const cy = rb.originY * bloomH;
  const uExpr = `clip(T/${formatNum(bloomDur)},0,1)`;
  const gp = rb.growthPower ?? 1;
  const growthExpr =
    gp === 1
      ? uExpr
      : gp === 3
        ? `(${uExpr}*${uExpr}*${uExpr})`
        : `pow(${uExpr},${formatNum(gp)})`;
  const diamExpr = buildInterpolatedExpr(rb.startDiameterNorm, rb.endDiameterNorm, growthExpr);
  const radExpr = `(0.5*${bloomW}*(${diamExpr}))`;
  const dLoad = `0*st(0,clip(sqrt((X-${formatNum(cx)})*(X-${formatNum(cx)})+(Y-${formatNum(cy)})*(Y-${formatNum(cy)}))/${radExpr},0,1))`;

  let rBase: string;
  let gBase: string;
  let bBase: string;
  if (rb.palette === 'molten_chevron') {
    rBase = `(255-21*clip(ld(0)/0.65,0,1)-80*clip((ld(0)-0.65)/0.35,0,1))`;
    gBase = `(246-88*clip(ld(0)/0.3,0,1)-70*clip((ld(0)-0.3)/0.35,0,1)-60*clip((ld(0)-0.65)/0.35,0,1))`;
    bBase = `(210-199*clip(ld(0)/0.3,0,1)+clip((ld(0)-0.3)/0.35,0,1))`;
  } else {
    rBase = `(240-184*clip(ld(0)/0.45,0,1)-54*clip((ld(0)-0.45)/0.55,0,1))`;
    gBase = `(252-63*clip(ld(0)/0.45,0,1)-57*clip((ld(0)-0.45)/0.55,0,1))`;
    bBase = `(255-7*clip(ld(0)/0.45,0,1)-49*clip((ld(0)-0.45)/0.55,0,1))`;
  }

  const peakOpacity = rb.peakOpacity ?? 1;
  const envExpr = rb.fadeOut
    ? `${formatNum(peakOpacity)}*(1-${uExpr})`
    : `${formatNum(peakOpacity)}*min(1,${uExpr}*8)`;
  const radAlphaExpr = '(1-ld(0)*ld(0))*(1-ld(0)*ld(0))';

  let rExpr: string;
  let gExpr: string;
  let bExpr: string;
  let aExpr: string;
  if (rb.washColor !== undefined && rb.washStartSec !== undefined) {
    const [wR, wG, wB] = parseHexColorRgb(rb.washColor);
    const washRelStart = Math.max(0, rb.washStartSec - shotStartSec - relStart);
    const washDur = Math.max(0.01, bloomDur - washRelStart);
    const wLoad = `0*st(1,clip((T-${formatNum(washRelStart)})/${formatNum(washDur)},0,1))`;
    rExpr = `${dLoad}+${wLoad}+${rBase}*(1-ld(1))+${wR}*ld(1)`;
    gExpr = `${dLoad}+${wLoad}+${gBase}*(1-ld(1))+${wG}*ld(1)`;
    bExpr = `${dLoad}+${wLoad}+${bBase}*(1-ld(1))+${wB}*ld(1)`;
    aExpr = `${dLoad}+${wLoad}+0*st(2,${radAlphaExpr})+255*${envExpr}*(ld(2)+(1-ld(2))*ld(1))`;
  } else {
    rExpr = `${dLoad}+${rBase}`;
    gExpr = `${dLoad}+${gBase}`;
    bExpr = `${dLoad}+${bBase}`;
    aExpr = `${dLoad}+255*${envExpr}*${radAlphaExpr}`;
  }

  const bloomLabel = `shot_bloom_src_${shotIndex}`;
  return [
    `color=c=black:s=${bloomW}x${bloomH}:r=${fps}:d=${formatNum(bloomDur)},format=rgba,geq=r='${rExpr}':g='${gExpr}':b='${bExpr}':a='${aExpr}',scale=${width}:${height}:flags=bicubic,settb=expr=1/${fps},setpts=PTS+${formatNum(relStart)}/TB[${bloomLabel}]`,
    `[${inLabel}][${bloomLabel}]overlay=0:0:eof_action=pass:enable='between(t,${formatNum(relStart)},${formatNum(relEnd)})':format=rgb[${outLabel}]`,
  ];
}

function buildFlashInFilters(params: {
  shotIndex: number;
  flashIn: VideoFlashInSpec;
  width: number;
  height: number;
  fps: number;
  inLabel: string;
  outLabel: string;
}): string[] {
  const { shotIndex, flashIn, width, height, fps, inLabel, outLabel } = params;
  const dur = formatNum(flashIn.durationSec);
  const startOpacity = formatNum(flashIn.startOpacity ?? 1);
  const flashLabel = `shot_flash_src_${shotIndex}`;
  return [
    `color=c=${flashIn.color}:s=64x64:r=${fps}:d=${dur},format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*${startOpacity}*max(0,1-(T/${dur}))',scale=${width}:${height}:flags=fast_bilinear,settb=expr=1/${fps}[${flashLabel}]`,
    `[${inLabel}][${flashLabel}]overlay=0:0:eof_action=pass:enable='lte(t,${dur})':format=rgb[${outLabel}]`,
  ];
}

function buildLuminanceCurveExpr(
  shotStartSec: number,
  renderDurSec: number,
  startVal: number,
  endVal: number,
  opts: {
    peakAtSec?: number;
    peakVal?: number;
    swellStartSec?: number;
    swellEndSec?: number;
    swellVal?: number;
  },
): { expr: string; dynamic: boolean } {
  if (opts.peakAtSec !== undefined && opts.peakVal !== undefined) {
    const relPeak = Math.max(0.01, Math.min(renderDurSec - 0.01, opts.peakAtSec - shotStartSec));
    const tailDur = Math.max(0.01, renderDurSec - relPeak);
    const up = buildLinearExpr(startVal, opts.peakVal, relPeak);
    const downDelta = endVal - opts.peakVal;
    const downSign = downDelta >= 0 ? '+' : '-';
    const down = `${formatNum(opts.peakVal)}${downSign}${formatNum(Math.abs(downDelta))}*((t-${formatNum(relPeak)})/${formatNum(tailDur)})`;
    return { expr: `'if(lt(t,${formatNum(relPeak)}),${up},${down})'`, dynamic: true };
  }
  if (opts.swellStartSec !== undefined && opts.swellEndSec !== undefined && opts.swellVal !== undefined) {
    const relS0 = Math.max(0.0, opts.swellStartSec - shotStartSec);
    const relS1 = Math.max(relS0 + 0.01, opts.swellEndSec - shotStartSec);
    const rampDur = relS1 - relS0;
    const delta = opts.swellVal - startVal;
    const sign = delta >= 0 ? '+' : '-';
    const swell = `${formatNum(startVal)}${sign}${formatNum(Math.abs(delta))}*min(1,(t-${formatNum(relS0)})/${formatNum(rampDur)})`;
    return { expr: `'if(lt(t,${formatNum(relS0)}),${formatNum(startVal)},${swell})'`, dynamic: true };
  }
  if (Math.abs(endVal - startVal) >= 1e-6) {
    return { expr: `'${buildLinearExpr(startVal, endVal, renderDurSec)}'`, dynamic: true };
  }
  return { expr: formatNum(startVal), dynamic: false };
}

/**
 * Builds the deterministic FFmpeg input list and filter_complex graph for a variant.
 */
export function buildFfmpegFilterGraph(params: {
  plan: VideoPlanSpec;
  timing: ComputedTimelinePlan;
  width: number;
  height: number;
  shotImagePaths: string[];
  audioPath: string;
  spotlightMaskPath: string;
  edgeFeatherMaskPath?: string;
}): BuiltFfmpegFilterGraph {
  const { plan, timing, width, height, shotImagePaths, audioPath, spotlightMaskPath } = params;
  const fps = timing.fps;
  const inputs: BuiltFfmpegInput[] = [];
  const filters: string[] = [];

  for (const imgPath of shotImagePaths) {
    inputs.push({ kind: 'image', path: imgPath, framerate: fps });
  }

  const usesSpotlight = plan.shots.some((s) => Boolean(s.movingLuminance));
  let spotlightInputIndex = -1;
  if (usesSpotlight) {
    spotlightInputIndex = inputs.length;
    inputs.push({ kind: 'spotlight', path: spotlightMaskPath });
  }

  const usesEdgeFeather = plan.shots.some((s) => (s.camera.stagePad?.edgeFeatherPx ?? 0) > 0);
  let edgeFeatherInputIndex = -1;
  if (usesEdgeFeather) {
    edgeFeatherInputIndex = inputs.length;
    const resolvedEdgeFeatherMaskPath =
      params.edgeFeatherMaskPath ??
      path.join(path.dirname(spotlightMaskPath), EDGE_FEATHER_MASK_FILENAME);
    inputs.push({ kind: 'edgeFeather', path: resolvedEdgeFeatherMaskPath });
  }

  const audioInputIndex = inputs.length;
  inputs.push({ kind: 'audio', path: audioPath });

  const shotOutLabels: string[] = [];

  for (let i = 0; i < plan.shots.length; i += 1) {
    const shot = plan.shots[i];
    const tInfo = timing.shots[i];
    const renderDur = tInfo.renderDurationSec;
    const cam = shot.camera;
    const baseW = cam.stagePad ? cam.stagePad.width : (shot.sourceWidth ?? width);
    const baseH = cam.stagePad ? cam.stagePad.height : (shot.sourceHeight ?? height);
    const oversample = baseW >= 2560 ? 2 : 4;
    const upW = baseW * oversample;
    const upH = baseH * oversample;
    const padW = Math.max(upW, Math.round(((upH * width) / height) / 2) * 2);
    const padH = Math.max(upH, Math.round(((upW * height) / width) / 2) * 2);
    const aspectGain = Math.max(padW / upW, padH / upH);

    const { panX, panY, zExpr } = buildZoompanCameraExprs(
      cam,
      tInfo.nominalDurationSec,
      renderDur,
      fps,
    );
    const effZoomExpr = `(${zExpr})*${formatNum(aspectGain)}`;
    const anchorMode = cam.anchorMode ?? 'edge';
    const padOffX = (padW - upW) / 2;
    const padOffY = (padH - upH) / 2;
    const xExpr =
      anchorMode === 'center'
        ? `iw*(${panX})-(iw/zoom)/2`
        : `${formatNum(padOffX)}+max(0,${upW}-iw/zoom)*(${panX})`;
    const yExpr =
      anchorMode === 'center'
        ? `ih*(${panY})-(ih/zoom)/2`
        : `${formatNum(padOffY)}+max(0,${upH}-ih/zoom)*(${panY})`;

    const baseChain: string[] = [
      'format=rgb24',
      `scale=iw*${oversample}:ih*${oversample}:flags=lanczos`,
    ];
    if (padW !== upW || padH !== upH) {
      baseChain.push(`pad=${padW}:${padH}:(ow-iw)/2:(oh-ih)/2:black`);
    }
    baseChain.push(
      `zoompan=z='${effZoomExpr}':x='${xExpr}':y='${yExpr}':d=${tInfo.renderFrames}:s=${width}x${height}:fps=${fps}`,
      `settb=expr=1/${fps}`,
      'setpts=N',
    );

    const grade = shot.grade ?? {};
    const baseB = grade.brightness ?? 0;
    const baseC = grade.contrast ?? 1;
    const baseG = grade.gamma ?? 1;
    const baseS = grade.saturation ?? 1;

    const baseLabel = `shot_base_${i}`;
    if (cam.stagePad) {
      const sp = cam.stagePad;
      const padFg = `pad_fg_${i}`;
      const padBg = `pad_bg_${i}`;
      const padComp = `pad_comp_${i}`;

      filters.push(
        `color=c=${sp.color}:s=${sp.width}x${sp.height}:r=${fps}:d=0.04,trim=end_frame=1,format=rgb24[${padBg}]`,
      );
      if ((sp.edgeFeatherPx ?? 0) > 0) {
        const padFeather = `pad_feather_${i}`;
        const padFeathered = `pad_feathered_${i}`;
        filters.push(`[${i}:v]trim=end_frame=1,format=rgba[${padFg}]`);
        filters.push(
          `[${edgeFeatherInputIndex}:v]scale=${shot.sourceWidth}:${shot.sourceHeight}:flags=bilinear[${padFeather}]`,
        );
        filters.push(`[${padFg}][${padFeather}]alphamerge[${padFeathered}]`);
        filters.push(
          `[${padBg}][${padFeathered}]overlay=x=${sp.offsetX}:y=${sp.offsetY}:format=rgb[${padComp}]`,
        );
      } else {
        filters.push(`[${i}:v]trim=end_frame=1,format=rgb24[${padFg}]`);
        filters.push(
          `[${padBg}][${padFg}]overlay=x=${sp.offsetX}:y=${sp.offsetY}:format=rgb[${padComp}]`,
        );
      }
      filters.push(`[${padComp}]${baseChain.join(',')}[${baseLabel}]`);
    } else {
      filters.push(`[${i}:v]trim=end_frame=1,${baseChain.join(',')}[${baseLabel}]`);
    }

    let gradedLabel = baseLabel;

    if (shot.movingLuminance) {
      const ml = shot.movingLuminance;
      const darkIn = `shot_dark_in_${i}`;
      const litIn = `shot_lit_in_${i}`;
      const darkOut = `shot_dark_${i}`;
      const litOut = `shot_lit_${i}`;
      const spotScaled = `shot_spot_scaled_${i}`;
      const spotBg = `shot_spot_bg_${i}`;
      const spotMask = `shot_spot_mask_${i}`;
      const litMasked = `shot_lit_masked_${i}`;
      const blended = `shot_blended_${i}`;

      filters.push(`[${baseLabel}]split=2[${darkIn}][${litIn}]`);
      filters.push(
        `[${darkIn}]eq=brightness=${formatNum(baseB)}:contrast=${formatNum(baseC)}:gamma=${formatNum(baseG)}:saturation=${formatNum(baseS)}[${darkOut}]`,
      );

      const litB = buildLuminanceCurveExpr(
        shot.startSec,
        renderDur,
        ml.startBrightness ?? 0.1,
        ml.endBrightness ?? ml.startBrightness ?? 0.1,
        {
          peakAtSec: ml.peakAtSec,
          peakVal: ml.peakBrightness,
          swellStartSec: ml.swellStartSec,
          swellEndSec: ml.swellEndSec,
          swellVal: ml.swellBrightness,
        },
      );
      const litG = buildLuminanceCurveExpr(
        shot.startSec,
        renderDur,
        ml.startGamma ?? 1.15,
        ml.endGamma ?? ml.startGamma ?? 1.15,
        {
          peakAtSec: ml.peakAtSec,
          peakVal: ml.peakGamma,
          swellStartSec: ml.swellStartSec,
          swellEndSec: ml.swellEndSec,
          swellVal: ml.swellGamma,
        },
      );
      const litC = ml.contrast ?? 1.16;
      const litS = ml.saturation ?? baseS;
      const evalFlag = litB.dynamic || litG.dynamic ? ':eval=frame' : '';
      filters.push(
        `[${litIn}]eq=brightness=${litB.expr}:contrast=${formatNum(litC)}:gamma=${litG.expr}:saturation=${formatNum(litS)}${evalFlag},format=rgba[${litOut}]`,
      );

      const radiusNorm = ml.radiusNorm ?? 0.4;
      const spotDiameter = Math.max(64, Math.round((radiusNorm * 2 * width) / 2) * 2);
      const lxExpr = buildLinearExpr(ml.startX, ml.endX, renderDur);
      const lyExpr = buildLinearExpr(ml.startY, ml.endY, renderDur);

      filters.push(`[${spotlightInputIndex}:v]scale=${spotDiameter}:${spotDiameter}:flags=bilinear[${spotScaled}]`);
      filters.push(
        `color=c=black:s=${width}x${height}:r=${fps}:d=${formatNum(renderDur)}[${spotBg}]`,
      );
      filters.push(
        `[${spotBg}][${spotScaled}]overlay=x='(${width}*(${lxExpr}))-w/2':y='(${height}*(${lyExpr}))-h/2':shortest=1[${spotMask}]`,
      );
      filters.push(`[${litOut}][${spotMask}]alphamerge[${litMasked}]`);
      filters.push(`[${darkOut}][${litMasked}]overlay=0:0:format=rgb:shortest=1[${blended}]`);
      gradedLabel = blended;
    } else {
      const graded = `shot_graded_${i}`;
      if (shot.impactHighlight) {
        const imp = shot.impactHighlight;
        const relStart = Math.max(0, imp.startSec - shot.startSec);
        const relEnd = Math.max(relStart + 0.01, imp.endSec - shot.startSec);
        const impDur = relEnd - relStart;
        const peakB = imp.peakBrightness;
        const peakG = imp.peakGamma ?? baseG;
        const bExpr = `'if(between(t,${formatNum(relStart)},${formatNum(relEnd)}),${formatNum(baseB)}+${formatNum(peakB - baseB)}*sin(PI*(t-${formatNum(relStart)})/${formatNum(impDur)}),${formatNum(baseB)})'`;
        const gExpr = `'if(between(t,${formatNum(relStart)},${formatNum(relEnd)}),${formatNum(baseG)}+${formatNum(peakG - baseG)}*sin(PI*(t-${formatNum(relStart)})/${formatNum(impDur)}),${formatNum(baseG)})'`;
        filters.push(
          `[${baseLabel}]eq=brightness=${bExpr}:contrast=${formatNum(baseC)}:gamma=${gExpr}:saturation=${formatNum(baseS)}:eval=frame[${graded}]`,
        );
      } else {
        filters.push(
          `[${baseLabel}]eq=brightness=${formatNum(baseB)}:contrast=${formatNum(baseC)}:gamma=${formatNum(baseG)}:saturation=${formatNum(baseS)}[${graded}]`,
        );
      }
      gradedLabel = graded;
    }

    let postLabel = gradedLabel;
    if (grade.vignetteAngle !== undefined && grade.vignetteAngle > 0) {
      const vigLabel = `shot_vig_${i}`;
      filters.push(
        `[${postLabel}]vignette=angle=${formatNum(grade.vignetteAngle)}:mode=forward[${vigLabel}]`,
      );
      postLabel = vigLabel;
    }

    if (shot.radialBloom) {
      const bloomOutLabel = `shot_bloom_${i}`;
      filters.push(
        ...buildRadialBloomFilters({
          shotIndex: i,
          shotStartSec: shot.startSec,
          rb: shot.radialBloom,
          width,
          height,
          fps,
          inLabel: postLabel,
          outLabel: bloomOutLabel,
        }),
      );
      postLabel = bloomOutLabel;
    }

    if (shot.flashIn) {
      const flashOutLabel = `shot_flash_${i}`;
      filters.push(
        ...buildFlashInFilters({
          shotIndex: i,
          flashIn: shot.flashIn,
          width,
          height,
          fps,
          inLabel: postLabel,
          outLabel: flashOutLabel,
        }),
      );
      postLabel = flashOutLabel;
    }

    const finalShotLabel = `vshot_${i}`;
    filters.push(
      `[${postLabel}]setsar=1,format=yuv420p,settb=expr=1/${fps},setpts=N[${finalShotLabel}]`,
    );
    shotOutLabels.push(finalShotLabel);
  }

  const segmentOutLabels: string[] = [];
  for (const seg of timing.segments) {
    if (seg.shotIndices.length === 1) {
      const idx = seg.shotIndices[0];
      const segLabel = `seg_${seg.segmentIndex}`;
      filters.push(
        `[${shotOutLabels[idx]}]trim=end_frame=${seg.frameCount},setpts=PTS-STARTPTS[${segLabel}]`,
      );
      segmentOutLabels.push(segLabel);
    } else {
      let currentLabel = shotOutLabels[seg.shotIndices[0]];
      for (let j = 1; j < seg.shotIndices.length; j += 1) {
        const nextIdx = seg.shotIndices[j];
        const nextTiming = timing.shots[nextIdx];
        const offsetFromSegStart = (nextTiming.startFrame - seg.startFrame) / fps;
        const outLabel =
          j === seg.shotIndices.length - 1
            ? `seg_xf_${seg.segmentIndex}`
            : `xf_${seg.segmentIndex}_${j}`;
        filters.push(
          `[${currentLabel}][${shotOutLabels[nextIdx]}]xfade=transition=fade:duration=${formatNum(nextTiming.xfadeDurationSec ?? 0)}:offset=${formatNum(offsetFromSegStart)}[${outLabel}]`,
        );
        currentLabel = outLabel;
      }
      const trimmedSegLabel = `seg_${seg.segmentIndex}`;
      filters.push(
        `[${currentLabel}]trim=end_frame=${seg.frameCount},setpts=PTS-STARTPTS[${trimmedSegLabel}]`,
      );
      segmentOutLabels.push(trimmedSegLabel);
    }
  }

  const fadeChain: string[] = [];
  if (plan.fadeInSec > 0) {
    fadeChain.push(`fade=t=in:st=0:d=${formatNum(plan.fadeInSec)}:color=black`);
  }
  if (plan.fadeOutDurationSec > 0) {
    fadeChain.push(
      `fade=t=out:st=${formatNum(plan.fadeOutStartSec)}:d=${formatNum(plan.fadeOutDurationSec)}:color=black`,
    );
  }
  fadeChain.push('format=yuv420p');

  if (segmentOutLabels.length === 1) {
    filters.push(`[${segmentOutLabels[0]}]${fadeChain.join(',')}[vout]`);
  } else {
    const concatInputs = segmentOutLabels.map((l) => `[${l}]`).join('');
    filters.push(
      `${concatInputs}concat=n=${segmentOutLabels.length}:v=1:a=0,${fadeChain.join(',')}[vout]`,
    );
  }

  return {
    inputs,
    filterComplex: filters.join(';'),
    outputVideoLabel: 'vout',
    audioInputIndex,
  };
}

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

function requireArgValue(args: string[], index: number, flag: string): string {
  if (index + 1 >= args.length || args[index + 1].startsWith('--')) {
    throw new Error(`Missing value for CLI flag "${flag}"`);
  }
  return args[index + 1];
}

/**
 * Parses CLI arguments for src/assets/render-video.ts.
 */
export function parseVideoRenderCliArgs(argv: string[]): ParsedVideoRenderCliArgs {
  let planFile = DEFAULT_VIDEO_PLAN_FILE;
  let variant = 'all';
  let outSuffix = '';
  let resolution: string | undefined;
  let fps: number | undefined;
  let live = false;
  let sawDryRun = false;
  let confirm = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--plan-file') {
      planFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--variant') {
      variant = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--out-suffix') {
      outSuffix = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--resolution') {
      resolution = requireArgValue(argv, i, arg);
      parseResolution(resolution);
      i += 1;
    } else if (arg === '--fps') {
      const rawFps = requireArgValue(argv, i, arg);
      const parsedFps = Number(rawFps);
      if (parsedFps !== 30 && parsedFps !== 60) {
        throw new Error(`Invalid --fps "${rawFps}": expected 30 or 60`);
      }
      fps = parsedFps;
      i += 1;
    } else if (arg === '--live') {
      live = true;
    } else if (arg === '--dry-run') {
      sawDryRun = true;
    } else if (arg === '--confirm') {
      confirm = true;
    } else {
      throw new Error(`Unknown video:render argument "${arg}"`);
    }
  }

  if (live && sawDryRun) {
    throw new Error('Specify either --live or --dry-run, not both');
  }

  return {
    planFile,
    variant,
    outSuffix,
    resolution,
    fps,
    live,
    ...(confirm ? { confirm: true } : {}),
    help,
  };
}

function printVideoRenderHelp(): void {
  console.log(
    [
      'Usage: npm run video:render -- [options]',
      '',
      'Options:',
      `  --plan-file <path>      Declarative timeline plan JSON (default: ${DEFAULT_VIDEO_PLAN_FILE})`,
      '  --variant <name|all>    Variant to render: sterling, talia, or all (default: all)',
      '  --out-suffix <text>     Optional suffix before file extension (e.g. _draft)',
      `  --resolution <WxH>      Output resolution (default: ${DEFAULT_VIDEO_RESOLUTION}, e.g. 1280x720)`,
      `  --fps <30|60>           Output frame rate (default: ${DEFAULT_VIDEO_FPS})`,
      '  --dry-run               Validate timeline, timing math, and asset paths without invoking ffmpeg (default)',
      '  --live                  Encode MP4 master(s) into .sg2-vault/drafts/ via ffmpeg (requires --confirm or SG2_ALLOW_LIVE=1)',
      '  --confirm               Explicitly authorize --live execution',
      '  --help, -h              Show this help message',
    ].join('\n'),
  );
}

export async function runVideoRenderCli(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
): Promise<void> {
  const parsed = parseVideoRenderCliArgs(argv);
  if (parsed.help) {
    printVideoRenderHelp();
    return;
  }

  const baseOptions: RenderVideoPlanOptions = {
    planFile: parsed.planFile,
    variant: parsed.variant,
    outSuffix: parsed.outSuffix,
    resolution: parsed.resolution,
    fps: parsed.fps,
    env,
  };

  if (parsed.live) {
    const dryPreview = await renderVideoPlan({ ...baseOptions, live: false });
    const firstVariant = dryPreview.variants[0];
    assertLiveRenderConfirmed({
      tool: 'video:render',
      confirm: parsed.confirm,
      env,
      estimate: estimateVideoRenderCost({
        variantCount: dryPreview.variants.length,
        totalDurationSec: firstVariant ? firstVariant.totalDurationSec : 0,
        totalFrames: firstVariant ? firstVariant.totalFrames : 0,
      }),
    });
  }

  const result = await renderVideoPlan({
    ...baseOptions,
    live: parsed.live,
    ...(parsed.confirm !== undefined ? { confirm: parsed.confirm } : {}),
  });

  if (result.mode === 'dry-run') {
    console.log('[video:render] DRY-RUN (no ffmpeg invocation, no file written)');
  } else {
    console.log(`[video:render] LIVE (${result.variants.length} variant(s) rendered)`);
  }
  console.log(JSON.stringify(result, null, 2));
}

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
