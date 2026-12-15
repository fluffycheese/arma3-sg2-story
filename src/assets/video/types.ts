/**
 * Shared constants and type definitions for the declarative FFmpeg video assembly CLI (ADR-0008 & ADR-0009).
 */

export const DEFAULT_VIDEO_PLAN_FILE = 'docs/video/intro_s01.plan.json';
export const DEFAULT_VIDEO_RESOLUTION = '1920x1080';
export const DEFAULT_VIDEO_FPS = 30;
export const VALID_VIDEO_FPS = [30, 60] as const;
export const SPOTLIGHT_MASK_FILENAME = '_spotlight_mask.png';
export const EDGE_FEATHER_MASK_FILENAME = '_edge_feather_mask.png';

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
