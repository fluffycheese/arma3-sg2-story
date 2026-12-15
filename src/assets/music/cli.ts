/**
 * CLI argument parsing, help text, and entry runner for npm run music:render (ADR-0010).
 */

import fs from 'node:fs';
import path from 'node:path';
import { assertLiveRenderConfirmed, estimateMusicRenderCost } from '../live-guardrail.ts';
import { listAllMusicCueIds, loadMusicRegistry, resolveMusicCueSpec } from '../music-registry.ts';
import { renderMusicAsset } from './render.ts';
import { assertValidOption, ELEVENLABS_OUTPUT_FORMAT_RE } from './shared.ts';
import {
  DEFAULT_ELEVENLABS_MUSIC_MODEL,
  DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL,
  DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL,
  MAX_ELEVENLABS_MUSIC_LENGTH_MS,
  MIN_ELEVENLABS_MUSIC_LENGTH_MS,
  VALID_MUSIC_PROVIDERS,
  VALID_MUSIC_TIERS,
} from './types.ts';
import type { ParsedMusicRenderCliArgs, RenderMusicAssetOptions } from './types.ts';

function requireArgValue(args: string[], index: number, flag: string): string {
  if (index + 1 >= args.length || args[index + 1].startsWith('--')) {
    throw new Error(`Missing value for CLI flag "${flag}"`);
  }
  return args[index + 1];
}

/**
 * Parses CLI arguments for src/assets/render-music.ts.
 */
export function parseMusicRenderCliArgs(argv: string[]): ParsedMusicRenderCliArgs {
  let providerRaw = 'openrouter';
  let prompt: string | undefined;
  let promptFile: string | undefined;
  let planFile: string | undefined;
  let cueId: string | undefined;
  let outName = '';
  let tierRaw = 'pilot';
  let model: string | undefined;
  const refPaths: string[] = [];
  let seed: number | undefined;
  let lengthMs: number | undefined;
  let outputFormat: string | undefined;
  let sawForceInstrumental = false;
  let sawNoForceInstrumental = false;
  let sawRespectSectionsDurations = false;
  let sawNoRespectSectionsDurations = false;
  let live = false;
  let sawDryRun = false;
  let confirm = false;
  let list = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--list') {
      list = true;
    } else if (arg === '--provider') {
      providerRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--prompt') {
      prompt = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--prompt-file') {
      promptFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--plan-file') {
      planFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--cue') {
      cueId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--out') {
      outName = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--tier') {
      tierRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--model') {
      model = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--ref') {
      refPaths.push(requireArgValue(argv, i, arg));
      i += 1;
    } else if (arg === '--seed') {
      const rawSeed = requireArgValue(argv, i, arg);
      if (!/^-?\d+$/.test(rawSeed)) {
        throw new Error(`Invalid --seed "${rawSeed}": expected an integer`);
      }
      const parsedSeed = Number(rawSeed);
      if (!Number.isSafeInteger(parsedSeed)) {
        throw new Error(`Invalid --seed "${rawSeed}": integer out of safe range`);
      }
      seed = parsedSeed;
      i += 1;
    } else if (arg === '--length-ms') {
      const rawLengthMs = requireArgValue(argv, i, arg);
      if (!/^-?\d+$/.test(rawLengthMs)) {
        throw new Error(
          `Invalid --length-ms "${rawLengthMs}": expected an integer between ${MIN_ELEVENLABS_MUSIC_LENGTH_MS} and ${MAX_ELEVENLABS_MUSIC_LENGTH_MS}`,
        );
      }
      const parsedLengthMs = Number(rawLengthMs);
      if (
        !Number.isSafeInteger(parsedLengthMs) ||
        parsedLengthMs < MIN_ELEVENLABS_MUSIC_LENGTH_MS ||
        parsedLengthMs > MAX_ELEVENLABS_MUSIC_LENGTH_MS
      ) {
        throw new Error(
          `Invalid --length-ms "${rawLengthMs}": expected an integer between ${MIN_ELEVENLABS_MUSIC_LENGTH_MS} and ${MAX_ELEVENLABS_MUSIC_LENGTH_MS}`,
        );
      }
      lengthMs = parsedLengthMs;
      i += 1;
    } else if (arg === '--output-format') {
      const rawFormat = requireArgValue(argv, i, arg);
      if (!ELEVENLABS_OUTPUT_FORMAT_RE.test(rawFormat)) {
        throw new Error(
          `Invalid --output-format "${rawFormat}": expected a non-empty token matching ${ELEVENLABS_OUTPUT_FORMAT_RE.source}`,
        );
      }
      outputFormat = rawFormat;
      i += 1;
    } else if (arg === '--force-instrumental') {
      sawForceInstrumental = true;
    } else if (arg === '--no-force-instrumental') {
      sawNoForceInstrumental = true;
    } else if (arg === '--respect-sections-durations') {
      sawRespectSectionsDurations = true;
    } else if (arg === '--no-respect-sections-durations') {
      sawNoRespectSectionsDurations = true;
    } else if (arg === '--live') {
      live = true;
    } else if (arg === '--dry-run') {
      sawDryRun = true;
    } else if (arg === '--confirm') {
      confirm = true;
    } else {
      throw new Error(`Unknown music:render argument "${arg}"`);
    }
  }

  if (live && sawDryRun) {
    throw new Error('Specify either --live or --dry-run, not both');
  }
  if (sawForceInstrumental && sawNoForceInstrumental) {
    throw new Error('Specify either --force-instrumental or --no-force-instrumental, not both');
  }
  if (sawRespectSectionsDurations && sawNoRespectSectionsDurations) {
    throw new Error(
      'Specify either --respect-sections-durations or --no-respect-sections-durations, not both',
    );
  }

  const provider = assertValidOption(providerRaw, VALID_MUSIC_PROVIDERS, 'provider');
  const tier = assertValidOption(tierRaw, VALID_MUSIC_TIERS, 'tier');
  const forceInstrumental = sawForceInstrumental
    ? true
    : sawNoForceInstrumental
      ? false
      : undefined;
  const respectSectionsDurations = sawRespectSectionsDurations
    ? true
    : sawNoRespectSectionsDurations
      ? false
      : undefined;

  if (!help && !list) {
    if (provider === 'openrouter') {
      if (planFile !== undefined) {
        throw new Error('--plan-file is supported only for --provider elevenlabs');
      }
      if (lengthMs !== undefined) {
        throw new Error('--length-ms is supported only for --provider elevenlabs');
      }
      if (outputFormat !== undefined) {
        throw new Error('--output-format is supported only for --provider elevenlabs');
      }
      if (forceInstrumental !== undefined) {
        throw new Error(
          '--force-instrumental / --no-force-instrumental are supported only for --provider elevenlabs',
        );
      }
      if (respectSectionsDurations !== undefined) {
        throw new Error(
          '--respect-sections-durations / --no-respect-sections-durations are supported only for --provider elevenlabs',
        );
      }
    } else if (refPaths.length > 0) {
      throw new Error('--ref visual keyframes are supported only for --provider openrouter');
    }

    if (cueId !== undefined && cueId.trim().length === 0) {
      throw new Error('Invalid --cue: cue ID must be non-empty');
    }
    if (planFile !== undefined && planFile.trim().length === 0) {
      throw new Error('Invalid --plan-file: path must be non-empty');
    }
    const sourceCount =
      Number(prompt !== undefined) +
      Number(promptFile !== undefined) +
      Number(planFile !== undefined) +
      Number(cueId !== undefined);
    if (sourceCount > 1) {
      if (prompt !== undefined && promptFile !== undefined && planFile === undefined && cueId === undefined) {
        throw new Error('Specify either --prompt or --prompt-file, not both');
      }
      if (planFile !== undefined && cueId === undefined) {
        throw new Error('Specify either --plan-file or --prompt/--prompt-file, not both');
      }
      throw new Error('Specify only one of --prompt, --prompt-file, --plan-file, or --cue');
    }
    if (planFile !== undefined && lengthMs !== undefined) {
      throw new Error('Specify either --plan-file or --length-ms, not both');
    }

    if (provider === 'elevenlabs') {
      if (sourceCount === 0) {
        throw new Error('Missing required --prompt, --prompt-file, --plan-file, or --cue');
      }
    } else if (sourceCount === 0) {
      throw new Error('Missing required --prompt, --prompt-file, or --cue');
    }

    if (!outName && cueId === undefined) {
      throw new Error('Missing required --out <filename>');
    }
  }

  return {
    provider,
    prompt,
    promptFile,
    ...(planFile !== undefined ? { planFile } : {}),
    ...(cueId !== undefined ? { cueId: cueId.trim() } : {}),
    outName,
    tier,
    model,
    refPaths,
    seed,
    ...(lengthMs !== undefined ? { lengthMs } : {}),
    ...(outputFormat !== undefined ? { outputFormat } : {}),
    ...(forceInstrumental !== undefined ? { forceInstrumental } : {}),
    ...(respectSectionsDurations !== undefined ? { respectSectionsDurations } : {}),
    live,
    ...(confirm ? { confirm: true } : {}),
    ...(list ? { list: true } : {}),
    help,
  };
}

function printMusicRenderHelp(): void {
  console.log(
    [
      'Usage: npm run music:render -- --cue <id> [options]',
      '       npm run music:render -- --prompt <text> --out <filename> [options]',
      '       npm run music:render -- --prompt-file <path> --out <filename> [options]',
      '       npm run music:render -- --provider elevenlabs --plan-file <path> --out <filename> [options]',
      '       npm run music:render -- --list',
      '',
      'Options:',
      `  --provider <name>               ${VALID_MUSIC_PROVIDERS.join(' | ')} (default: openrouter)`,
      '  --cue <id>                      Resolve planFile or promptFallback from docs/music/cues/*.yaml',
      '  --list                          List all registered Score Cues in docs/music/cues/*.yaml',
      '  --prompt <text>                 Inline score cue prompt text',
      '  --prompt-file <path>            Read score cue prompt text from file',
      '  --plan-file <path>              Read ElevenLabs composition_plan JSON file (elevenlabs only)',
      '  --out <filename>                Relative output path inside .sg2-vault/drafts/',
      `  --tier <tier>                   OpenRouter tier: ${VALID_MUSIC_TIERS.join(' | ')} (default: pilot)`,
      `  --model <id>                    Override model (openrouter pilot=${DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL}, master=${DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL}; elevenlabs=${DEFAULT_ELEVENLABS_MUSIC_MODEL})`,
      '  --ref <imagePath>               Visual keyframe image (.png/.jpg/.jpeg/.webp), openrouter only (no audio files)',
      '  --seed <int>                    Optional integer seed for reproducible renders',
      `  --length-ms <int>               Target music length in ms (${MIN_ELEVENLABS_MUSIC_LENGTH_MS}..${MAX_ELEVENLABS_MUSIC_LENGTH_MS}), elevenlabs prompt mode only`,
      '  --output-format <fmt>           ElevenLabs output_format query token (e.g. mp3_44100_128)',
      '  --force-instrumental            Enforce instrumental-only prompt rendering (default for elevenlabs prompt mode)',
      '  --no-force-instrumental         Allow vocals in elevenlabs prompt mode',
      '  --respect-sections-durations    Preserve exact section durations in elevenlabs plan mode (default)',
      '  --no-respect-sections-durations Allow ElevenLabs flexibility around section durations',
      '  --dry-run                       Preview request without API call or file write (default)',
      '  --live                          Call provider API and write file (requires --confirm or SG2_ALLOW_LIVE=1)',
      '  --confirm                       Explicitly authorize --live paid API execution',
      '  --help, -h                      Show this help message',
    ].join('\n'),
  );
}

export async function runMusicRenderCli(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
  rootDir: string = process.cwd(),
): Promise<void> {
  const parsed = parseMusicRenderCliArgs(argv);
  if (parsed.help) {
    printMusicRenderHelp();
    return;
  }

  if (parsed.list) {
    const registry = loadMusicRegistry(rootDir);
    const cues = listAllMusicCueIds(rootDir).map((id) => {
      const entry = registry.cuesById.get(id)!;
      return {
        id: entry.cue.id,
        kind: entry.cue.kind,
        mode: entry.cue.mode,
        status: entry.cue.status,
        r2Key: entry.cue.r2Key,
        planFile: entry.cue.planFile,
        hasPromptFallback: Boolean(entry.cue.promptFallback),
        sourceFile: entry.filePath,
      };
    });
    console.log(JSON.stringify({ count: cues.length, cues }, null, 2));
    return;
  }

  let promptText = parsed.promptFile
    ? fs.readFileSync(path.resolve(rootDir, parsed.promptFile), 'utf8')
    : parsed.prompt;
  let planFile = parsed.planFile;
  let outName = parsed.outName;

  if (parsed.cueId !== undefined) {
    const resolved = resolveMusicCueSpec(parsed.cueId, rootDir);
    if (!resolved) {
      throw new Error(`Unknown or unrenderable music cue "${parsed.cueId}" (run with --list)`);
    }
    if (parsed.provider === 'elevenlabs' && parsed.lengthMs === undefined && resolved.planFile) {
      planFile = resolved.planFile;
    } else if (resolved.promptFallback) {
      promptText = resolved.promptFallback;
    } else {
      throw new Error(
        `Music cue "${parsed.cueId}" does not define a compatible promptFallback or planFile for --provider ${parsed.provider}`,
      );
    }
    if (!outName) {
      outName = resolved.r2Key
        ? path.posix.basename(resolved.r2Key)
        : `${resolved.id}.${parsed.provider === 'elevenlabs' ? 'mp3' : 'wav'}`;
    }
  }

  const baseOptions: RenderMusicAssetOptions = {
    provider: parsed.provider,
    prompt: promptText,
    planFile,
    outName,
    tier: parsed.tier,
    model: parsed.model,
    refPaths: parsed.refPaths,
    seed: parsed.seed,
    lengthMs: parsed.lengthMs,
    outputFormat: parsed.outputFormat,
    forceInstrumental: parsed.forceInstrumental,
    respectSectionsDurations: parsed.respectSectionsDurations,
    rootDir,
    env,
  };

  if (parsed.live) {
    const dryPreview = await renderMusicAsset({ ...baseOptions, live: false });
    assertLiveRenderConfirmed({
      tool: 'music:render',
      confirm: parsed.confirm,
      env,
      estimate: estimateMusicRenderCost({
        provider: dryPreview.provider,
        model: dryPreview.model,
        tier: dryPreview.tier,
        promptChars: dryPreview.promptChars,
        durationMs: dryPreview.totalDurationMs ?? dryPreview.lengthMs,
        sectionCount: dryPreview.sectionCount,
      }),
    });
  }

  const result = await renderMusicAsset({
    ...baseOptions,
    live: parsed.live,
    ...(parsed.confirm !== undefined ? { confirm: parsed.confirm } : {}),
  });

  if (result.mode === 'dry-run') {
    console.log('[music:render] DRY-RUN (no API call, no file written)');
  } else {
    console.log(`[music:render] LIVE -> ${result.outputPath}`);
  }
  console.log(JSON.stringify(result, null, 2));
}
