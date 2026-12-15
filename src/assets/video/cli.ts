/**
 * CLI argument parsing, help text, and runner for video:render.
 */

import { assertLiveRenderConfirmed, estimateVideoRenderCost } from '../live-guardrail.ts';
import { renderVideoPlan } from './render-plan.ts';
import { parseResolution } from './shared.ts';
import {
  DEFAULT_VIDEO_FPS,
  DEFAULT_VIDEO_PLAN_FILE,
  DEFAULT_VIDEO_RESOLUTION,
  type ParsedVideoRenderCliArgs,
  type RenderVideoPlanOptions,
} from './types.ts';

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

export function printVideoRenderHelp(): void {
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
