/**
 * Shared Live-Render Cost/Character Estimator & Confirmation Guardrail (ADR-0012).
 * Refuses --live execution unless --confirm is passed or SG2_ALLOW_LIVE=1 is set,
 * always printing a cost/character estimate before authorizing or refusing.
 */

export type RenderToolName = 'art:render' | 'music:render' | 'voice:render' | 'video:render';

export interface LiveRenderEstimate {
  tool: RenderToolName;
  provider: string;
  model?: string;
  operation: string;
  unitsLabel: string;
  chars?: number;
  estimatedCostUsd: number;
  costNote: string;
}

export function isLiveRenderAllowed(
  confirm?: boolean,
  env: Record<string, string | undefined> = process.env,
): boolean {
  return confirm === true || (env.SG2_ALLOW_LIVE ?? '').trim() === '1';
}

export function formatLiveRenderEstimate(estimate: LiveRenderEstimate): string {
  const parts = [
    `[${estimate.tool}] ESTIMATE:`,
    `provider=${estimate.provider}`,
    ...(estimate.model ? [`model=${estimate.model}`] : []),
    `op=${estimate.operation}`,
    `units="${estimate.unitsLabel}"`,
    ...(estimate.chars !== undefined ? [`chars=${estimate.chars}`] : []),
    `est_cost=~$${estimate.estimatedCostUsd.toFixed(4)} USD (${estimate.costNote})`,
  ];
  return parts.join(' ');
}

export function assertLiveRenderConfirmed(options: {
  tool: RenderToolName;
  confirm?: boolean;
  env?: Record<string, string | undefined>;
  estimate: LiveRenderEstimate;
  log?: (line: string) => void;
}): void {
  const logFn = options.log ?? console.log;
  logFn(formatLiveRenderEstimate(options.estimate));

  if (!isLiveRenderAllowed(options.confirm, options.env)) {
    throw new Error(
      `Refusing --live execution for ${options.tool} without confirmation: pass --confirm or set SG2_ALLOW_LIVE=1 after reviewing the estimate above.`,
    );
  }
}

export function estimateArtRenderCost(options: {
  model: string;
  size: string;
  quality: string;
  refCount: number;
  promptChars: number;
}): LiveRenderEstimate {
  const baseByQuality: Record<string, number> = {
    low: 0.015,
    medium: 0.05,
    high: 0.19,
  };
  const base = baseByQuality[options.quality] ?? 0.05;
  const sizeMultiplier = options.size === '1024x1024' ? 1 : 1.35;
  const refOverhead = options.refCount * 0.005;
  return {
    tool: 'art:render',
    provider: 'openai',
    model: options.model,
    operation: options.refCount > 0 ? 'image-edit' : 'image-generation',
    unitsLabel: `1 image (${options.size}, quality=${options.quality}, refs=${options.refCount})`,
    chars: options.promptChars,
    estimatedCostUsd: Number((base * sizeMultiplier + refOverhead).toFixed(4)),
    costNote: 'approximate OpenAI image API cost',
  };
}

export function estimateMusicRenderCost(options: {
  provider: string;
  model: string;
  tier?: string;
  promptChars?: number;
  durationMs?: number;
  sectionCount?: number;
}): LiveRenderEstimate {
  let estimatedCostUsd = 0.05;
  let unitsLabel = options.tier ? `1 track (tier=${options.tier})` : '1 track';

  if (options.provider === 'elevenlabs') {
    const minutes = Math.max(0.1, (options.durationMs ?? 60000) / 60000);
    estimatedCostUsd = Number((minutes * 0.25).toFixed(4));
    unitsLabel = `${((options.durationMs ?? 60000) / 1000).toFixed(1)}s` +
      (options.sectionCount ? `, ${options.sectionCount} section(s)` : '');
  } else if (options.tier === 'master') {
    estimatedCostUsd = 0.12;
  } else {
    estimatedCostUsd = 0.03;
  }

  return {
    tool: 'music:render',
    provider: options.provider,
    model: options.model,
    operation: options.sectionCount ? 'composition-plan' : 'music-generation',
    unitsLabel,
    ...(options.promptChars !== undefined ? { chars: options.promptChars } : {}),
    estimatedCostUsd,
    costNote: 'approximate music API cost',
  };
}

export function estimateVoiceRenderCost(options: {
  provider: string;
  model?: string;
  mode: string;
  textChars: number;
  instructionsChars?: number;
  itemCount: number;
  skipExisting?: boolean;
}): LiveRenderEstimate {
  let ratePerChar = 0.000015;
  if (options.provider === 'elevenlabs') {
    ratePerChar = 0.0003;
  } else if (options.provider === 'elevenlabs-design') {
    ratePerChar = 0.0005;
  } else if (options.provider === 'openrouter') {
    ratePerChar = 0.00004;
  }

  const isMetadataOp =
    options.mode === 'save-voice' ||
    options.mode === 'delete-voice' ||
    options.mode === 'add-shared-voice' ||
    options.mode === 'sync-dictionaries';

  const estimatedCostUsd = isMetadataOp
    ? 0
    : Number((options.textChars * ratePerChar).toFixed(4));
  const unitNoun =
    options.mode === 'episode'
      ? 'line(s)'
      : options.mode === 'plan'
        ? 'take(s)'
        : isMetadataOp
          ? 'account mutation(s)'
          : options.provider === 'elevenlabs-design'
            ? 'design request (up to 3 previews)'
            : 'line';

  const skipNote = options.skipExisting ? ', --skip-existing enabled' : '';

  return {
    tool: 'voice:render',
    provider: options.provider,
    ...(options.model ? { model: options.model } : {}),
    operation: options.mode,
    unitsLabel: `${options.itemCount} ${unitNoun}${skipNote}`,
    chars: options.textChars + (options.instructionsChars ?? 0),
    estimatedCostUsd,
    costNote: isMetadataOp ? 'Voice Lab / Dictionary mutation ($0 TTS)' : 'approximate TTS API cost',
  };
}

export function estimateVideoRenderCost(options: {
  variantCount: number;
  totalDurationSec: number;
  totalFrames: number;
}): LiveRenderEstimate {
  return {
    tool: 'video:render',
    provider: 'ffmpeg',
    operation: 'local-video-encode',
    unitsLabel: `${options.variantCount} variant(s), ${options.totalDurationSec.toFixed(1)}s (${options.totalFrames} frames/variant)`,
    estimatedCostUsd: 0,
    costNote: 'local ffmpeg encode ($0 API)',
  };
}
