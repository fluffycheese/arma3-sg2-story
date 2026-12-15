/**
 * CLI argument parser and entrypoint runner for src/assets/render-voice.ts.
 */

import { VALID_PHONETIC_REGISTERS } from '../../cast/phonetics.ts';
import { VALID_PACING_MODES } from '../../schema/manifest.ts';
import { assertLiveRenderConfirmed, estimateVoiceRenderCost } from '../live-guardrail.ts';
import {
  DEFAULT_VOICE_REPO_ROOT,
  listVoiceCultureIds,
  listVoiceProfileIds,
  loadVoiceRegistry,
} from '../voice-registry.ts';
import { renderVoiceAuditionPlan } from './audition-plan.ts';
import { buildModeParsedArgs, printVoiceRenderHelp } from './cli-help.ts';
import { syncElevenLabsPronunciationDictionaries } from './dictionaries.ts';
import {
  validateElevenLabsDesignGuidanceScale,
  validateElevenLabsDesignQuality,
  validateElevenLabsOutputFormat,
} from './elevenlabs.ts';
import {
  addElevenLabsSharedVoice,
  deleteElevenLabsVoice,
  saveElevenLabsDesignedVoice,
} from './elevenlabs-voices.ts';
import { renderEpisodeManifestVoices } from './episode-batch.ts';
import {
  validateElevenLabsVoiceSpeedRange,
  validateElevenLabsVoiceTag,
  validateVoiceMaxPauseSec,
  validateVoiceTempo,
} from './pacing.ts';
import { assertValidOption } from './shared.ts';
import { renderVoiceAsset } from './single.ts';
import { VALID_VOICE_PROVIDERS, type ParsedVoiceRenderCliArgs } from './types.ts';

function requireArgValue(args: string[], index: number, flag: string): string {
  if (index + 1 >= args.length || args[index + 1].startsWith('--')) {
    throw new Error(`Missing value for CLI flag "${flag}"`);
  }
  return args[index + 1];
}

function parseCsvList(rawValue: string, flag: string): string[] {
  const items = rawValue
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (items.length === 0) {
    throw new Error(`Flag "${flag}" requires at least one non-empty value`);
  }
  return items;
}

function parseFiniteCliNumber(rawValue: string, flag: string): number {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    throw new Error(`Invalid value for CLI flag "${flag}": expected a finite number`);
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid value "${rawValue}" for CLI flag "${flag}": expected a finite number`);
  }
  return parsed;
}

/**
 * Parses CLI arguments for src/assets/render-voice.ts across single-line, --plan, --episode,
 * --save-voice, --delete-voice, --add-shared-voice, and --sync-dictionaries modes.
 */
export function parseVoiceRenderCliArgs(argv: string[]): ParsedVoiceRenderCliArgs {
  let planFile: string | undefined;
  let episode: string | undefined;
  let providerRaw: string | undefined;
  let group: string | undefined;
  const voiceProfileTokens: string[] = [];
  const lineTokens: string[] = [];
  let primaryOnly = false;
  let shootout = false;
  let skipExisting = false;
  let outDir: string | undefined;
  let voice: string | undefined;
  let text: string | undefined;
  let actorPrompt: string | undefined;
  let voiceDescription: string | undefined;
  let voiceDescriptionFile: string | undefined;
  let toneInstruction: string | undefined;
  let registerRaw: string | undefined;
  let cultureVoiceId: string | undefined;
  let model: string | undefined;
  let outputFormat: string | undefined;
  let quality: number | undefined;
  let guidanceScale: number | undefined;
  let pacingRaw: string | undefined;
  let dictId: string | undefined;
  let dictVersion: string | undefined;
  let noDictionary = false;
  let stability: number | undefined;
  let speed: number | undefined;
  let voiceTag: string | undefined;
  let tempo: number | undefined;
  let maxPauseSec: number | undefined;
  let profilePacing = false;
  let saveVoiceId: string | undefined;
  let deleteVoiceId: string | undefined;
  let addSharedVoiceId: string | undefined;
  let publicOwnerId: string | undefined;
  let voiceName: string | undefined;
  let syncDictionaries = false;
  let outName = '';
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
    } else if (arg === '--plan') {
      planFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--episode') {
      episode = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--provider') {
      providerRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--group') {
      group = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice-profile') {
      voiceProfileTokens.push(...parseCsvList(requireArgValue(argv, i, arg), arg));
      i += 1;
    } else if (arg === '--line') {
      lineTokens.push(...parseCsvList(requireArgValue(argv, i, arg), arg));
      i += 1;
    } else if (arg === '--primary-only') {
      primaryOnly = true;
    } else if (arg === '--shootout') {
      shootout = true;
    } else if (arg === '--skip-existing') {
      skipExisting = true;
    } else if (arg === '--out-dir') {
      outDir = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice') {
      voice = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--text') {
      text = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--actor-prompt') {
      actorPrompt = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice-description') {
      voiceDescription = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice-description-file') {
      voiceDescriptionFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--tone') {
      toneInstruction = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--register') {
      registerRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--culture') {
      cultureVoiceId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--model') {
      model = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--output-format') {
      outputFormat = requireArgValue(argv, i, arg);
      validateElevenLabsOutputFormat(outputFormat);
      i += 1;
    } else if (arg === '--quality') {
      quality = validateElevenLabsDesignQuality(
        parseFiniteCliNumber(requireArgValue(argv, i, arg), arg),
      );
      i += 1;
    } else if (arg === '--guidance-scale') {
      guidanceScale = validateElevenLabsDesignGuidanceScale(
        parseFiniteCliNumber(requireArgValue(argv, i, arg), arg),
      );
      i += 1;
    } else if (arg === '--pacing') {
      pacingRaw = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--dict-id') {
      dictId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--dict-version') {
      dictVersion = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--no-dictionary') {
      noDictionary = true;
    } else if (arg === '--stability') {
      stability = parseFiniteCliNumber(requireArgValue(argv, i, arg), arg);
      if (stability < 0 || stability > 1) {
        throw new Error(
          `Invalid ElevenLabs stability "${String(stability)}": expected a finite number between 0 and 1`,
        );
      }
      i += 1;
    } else if (arg === '--speed') {
      speed = validateElevenLabsVoiceSpeedRange(
        parseFiniteCliNumber(requireArgValue(argv, i, arg), arg),
      );
      i += 1;
    } else if (arg === '--voice-tag') {
      voiceTag = validateElevenLabsVoiceTag(requireArgValue(argv, i, arg));
      i += 1;
    } else if (arg === '--tempo') {
      tempo = validateVoiceTempo(parseFiniteCliNumber(requireArgValue(argv, i, arg), arg));
      i += 1;
    } else if (arg === '--max-pause-sec') {
      maxPauseSec = validateVoiceMaxPauseSec(
        parseFiniteCliNumber(requireArgValue(argv, i, arg), arg),
      );
      i += 1;
    } else if (arg === '--profile-pacing') {
      profilePacing = true;
    } else if (arg === '--save-voice') {
      saveVoiceId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--delete-voice') {
      deleteVoiceId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--add-shared-voice') {
      addSharedVoiceId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--public-owner-id') {
      publicOwnerId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--voice-name') {
      voiceName = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--sync-dictionaries') {
      syncDictionaries = true;
    } else if (arg === '--out') {
      outName = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--live') {
      live = true;
    } else if (arg === '--dry-run') {
      sawDryRun = true;
    } else if (arg === '--confirm') {
      confirm = true;
    } else {
      throw new Error(`Unknown voice:render argument "${arg}"`);
    }
  }

  if (live && sawDryRun) {
    throw new Error('Specify either --live or --dry-run, not both');
  }

  const activeModes = [
    syncDictionaries ? '--sync-dictionaries' : null,
    saveVoiceId !== undefined ? '--save-voice' : null,
    deleteVoiceId !== undefined ? '--delete-voice' : null,
    addSharedVoiceId !== undefined ? '--add-shared-voice' : null,
    planFile !== undefined ? '--plan' : null,
    episode !== undefined ? '--episode' : null,
  ].filter((m): m is string => m !== null);
  if (activeModes.length > 1) {
    throw new Error(`Specify only one of ${activeModes.join(', ')}`);
  }

  const mode: ParsedVoiceRenderCliArgs['mode'] = syncDictionaries
    ? 'sync-dictionaries'
    : saveVoiceId !== undefined
      ? 'save-voice'
      : deleteVoiceId !== undefined
        ? 'delete-voice'
        : addSharedVoiceId !== undefined
          ? 'add-shared-voice'
          : planFile !== undefined
            ? 'plan'
            : episode !== undefined
              ? 'episode'
              : 'single';

  const provider = assertValidOption(
    providerRaw ??
      (mode === 'save-voice' ||
      mode === 'delete-voice' ||
      mode === 'add-shared-voice' ||
      mode === 'sync-dictionaries' ||
      mode === 'episode'
        ? 'elevenlabs'
        : 'openai'),
    VALID_VOICE_PROVIDERS,
    'provider',
  );
  const phoneticRegister =
    registerRaw !== undefined
      ? assertValidOption(registerRaw, VALID_PHONETIC_REGISTERS, 'register')
      : undefined;
  const pacingMode =
    pacingRaw !== undefined
      ? assertValidOption(pacingRaw, VALID_PACING_MODES, 'pacing')
      : undefined;

  return buildModeParsedArgs({
    mode,
    providerRaw,
    provider,
    planFile,
    episode,
    group,
    voiceProfileTokens,
    lineTokens,
    primaryOnly,
    shootout,
    skipExisting,
    outDir,
    voice,
    text,
    actorPrompt,
    voiceDescription,
    voiceDescriptionFile,
    toneInstruction,
    registerRaw,
    phoneticRegister,
    cultureVoiceId,
    model,
    outputFormat,
    quality,
    guidanceScale,
    pacingRaw,
    pacingMode,
    dictId,
    dictVersion,
    noDictionary,
    stability,
    speed,
    voiceTag,
    tempo,
    maxPauseSec,
    profilePacing,
    saveVoiceId,
    deleteVoiceId,
    addSharedVoiceId,
    publicOwnerId,
    voiceName,
    outName,
    live,
    confirm,
    list,
    help,
  });
}

export async function runVoiceRenderCli(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
  rootDir: string = DEFAULT_VOICE_REPO_ROOT,
): Promise<void> {
  const parsed = parseVoiceRenderCliArgs(argv);
  if (parsed.help) {
    printVoiceRenderHelp();
    return;
  }

  if (parsed.list) {
    const registry = loadVoiceRegistry(rootDir);
    const profiles = listVoiceProfileIds(rootDir).map((id) => {
      const entry = registry.profilesById.get(id)!;
      return {
        id: entry.profile.id,
        characterName: entry.profile.characterName,
        castingTier: entry.profile.castingTier,
        cultureVoiceId: entry.profile.cultureVoiceId,
        phoneticRegister: entry.profile.phoneticRegister,
        status: entry.profile.status,
        openaiVoice: entry.profile.openaiVoice,
        elevenlabsVoiceId: entry.profile.elevenlabsVoiceId,
        sourceFile: entry.filePath,
      };
    });
    const cultures = listVoiceCultureIds(rootDir).map((id) => {
      const entry = registry.culturesById.get(id)!;
      return {
        id: entry.culture.id,
        originScope: entry.culture.originScope,
        defaultPhoneticRegister: entry.culture.defaultPhoneticRegister,
        sourceFile: entry.filePath,
      };
    });
    console.log(
      JSON.stringify(
        { profileCount: profiles.length, cultureCount: cultures.length, profiles, cultures },
        null,
        2,
      ),
    );
    return;
  }

  if (parsed.mode === 'sync-dictionaries') {
    const syncOpts = {
      ...(parsed.outName ? { outPath: parsed.outName } : {}),
      env,
    };
    if (parsed.live) {
      const dry = await syncElevenLabsPronunciationDictionaries({ ...syncOpts, live: false });
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: parsed.confirm,
        env,
        estimate: estimateVoiceRenderCost({
          provider: 'elevenlabs',
          mode: 'sync-dictionaries',
          textChars: 0,
          itemCount: dry.payloads.length,
        }),
      });
    }
    const result = await syncElevenLabsPronunciationDictionaries({
      ...syncOpts,
      live: parsed.live,
    });
    if (result.mode === 'dry-run') {
      console.log('[voice:render] DRY-RUN sync-dictionaries (no API call, no file written)');
    } else {
      console.log(`[voice:render] LIVE sync-dictionaries -> ${result.outputPath}`);
    }
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (parsed.mode === 'save-voice') {
    const saveOpts = {
      generatedVoiceId: parsed.saveVoiceId as string,
      voiceName: parsed.voiceName as string,
      voiceDescription: parsed.voiceDescription as string,
      env,
    };
    if (parsed.live) {
      const dry = await saveElevenLabsDesignedVoice({ ...saveOpts, live: false });
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: parsed.confirm,
        env,
        estimate: estimateVoiceRenderCost({
          provider: 'elevenlabs',
          mode: 'save-voice',
          textChars: 0,
          instructionsChars: dry.voiceDescriptionChars,
          itemCount: 1,
        }),
      });
    }
    const result = await saveElevenLabsDesignedVoice({
      ...saveOpts,
      live: parsed.live,
    });
    if (result.mode === 'dry-run') {
      console.log('[voice:render] DRY-RUN save-voice (no API call)');
    } else {
      console.log(`[voice:render] LIVE save-voice -> ${result.voiceId} (${result.name})`);
    }
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (parsed.mode === 'delete-voice') {
    const delOpts = {
      voiceId: parsed.deleteVoiceId as string,
      env,
    };
    if (parsed.live) {
      await deleteElevenLabsVoice({ ...delOpts, live: false });
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: parsed.confirm,
        env,
        estimate: estimateVoiceRenderCost({
          provider: 'elevenlabs',
          mode: 'delete-voice',
          textChars: 0,
          itemCount: 1,
        }),
      });
    }
    const result = await deleteElevenLabsVoice({
      ...delOpts,
      live: parsed.live,
    });
    if (result.mode === 'dry-run') {
      console.log('[voice:render] DRY-RUN delete-voice (no API call)');
    } else {
      console.log(`[voice:render] LIVE delete-voice -> ${result.voiceId} (${result.status})`);
    }
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (parsed.mode === 'add-shared-voice') {
    const sharedOpts = {
      voiceId: parsed.addSharedVoiceId as string,
      voiceName: parsed.voiceName as string,
      ...(parsed.publicOwnerId !== undefined ? { publicOwnerId: parsed.publicOwnerId } : {}),
      env,
    };
    if (parsed.live) {
      await addElevenLabsSharedVoice({ ...sharedOpts, live: false });
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: parsed.confirm,
        env,
        estimate: estimateVoiceRenderCost({
          provider: 'elevenlabs',
          mode: 'add-shared-voice',
          textChars: 0,
          itemCount: 1,
        }),
      });
    }
    const result = await addElevenLabsSharedVoice({
      ...sharedOpts,
      live: parsed.live,
    });
    if (result.mode === 'dry-run') {
      console.log('[voice:render] DRY-RUN add-shared-voice (no API call)');
    } else {
      console.log(`[voice:render] LIVE add-shared-voice -> ${result.voiceId} (${result.name})`);
    }
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (parsed.mode === 'plan') {
    const planOpts = {
      planFile: parsed.planFile,
      provider: parsed.provider,
      group: parsed.group,
      voiceProfiles: parsed.shootout ? undefined : parsed.voiceProfiles,
      lines: parsed.lines,
      primaryOnly: parsed.primaryOnly,
      shootout: parsed.shootout,
      outDir: parsed.outDir,
      model: parsed.model,
      env,
    };
    if (parsed.live) {
      const dry = await renderVoiceAuditionPlan({ ...planOpts, live: false });
      const textChars = dry.takes.reduce((sum, take) => sum + take.textChars, 0);
      const instructionsChars = dry.takes.reduce((sum, take) => sum + take.instructionsChars, 0);
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: parsed.confirm,
        env,
        estimate: estimateVoiceRenderCost({
          provider: dry.provider,
          model: dry.takes[0]?.model,
          mode: 'plan',
          textChars,
          instructionsChars,
          itemCount: dry.totalTakes,
        }),
      });
    }
    const result = await renderVoiceAuditionPlan({
      ...planOpts,
      live: parsed.live,
    });
    if (result.mode === 'dry-run') {
      console.log(
        `[voice:render] DRY-RUN plan (${result.totalTakes} take(s), no API call, no file written)`,
      );
    } else {
      console.log(`[voice:render] LIVE plan -> ${result.totalTakes} take(s) written`);
    }
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (parsed.mode === 'episode') {
    const epOpts = {
      episode: parsed.episode as string,
      provider: parsed.provider,
      voiceProfiles: parsed.voiceProfiles,
      lines: parsed.lines,
      outDir: parsed.outDir,
      skipExisting: parsed.skipExisting,
      model: parsed.model,
      outputFormat: parsed.outputFormat,
      dictId: parsed.dictId,
      dictVersion: parsed.dictVersion,
      noDictionary: parsed.noDictionary,
      stability: parsed.stability,
      speed: parsed.speed,
      voiceTag: parsed.voiceTag,
      tempo: parsed.tempo,
      maxPauseSec: parsed.maxPauseSec,
      profilePacing: parsed.profilePacing,
      env,
    };
    if (parsed.live) {
      const dry = await renderEpisodeManifestVoices({ ...epOpts, live: false });
      const textChars = dry.lines.reduce((sum, line) => sum + line.textChars, 0);
      const instructionsChars = dry.lines.reduce((sum, line) => sum + line.instructionsChars, 0);
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: parsed.confirm,
        env,
        estimate: estimateVoiceRenderCost({
          provider: dry.provider,
          model: dry.lines[0]?.model,
          mode: 'episode',
          textChars,
          instructionsChars,
          itemCount: dry.totalLines,
          skipExisting: dry.skipExisting,
        }),
      });
    }
    const result = await renderEpisodeManifestVoices({
      ...epOpts,
      live: parsed.live,
    });
    if (result.mode === 'dry-run') {
      console.log(
        `[voice:render] DRY-RUN episode ${result.episodeId} (${result.totalLines} line(s), no API call, no file written)`,
      );
    } else {
      console.log(
        `[voice:render] LIVE episode ${result.episodeId} -> ${result.renderedCount} rendered, ${result.skippedExistingCount} skipped-existing (report: ${result.reportPath})`,
      );
    }
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  const singleOpts = {
    provider: parsed.provider,
    voice: parsed.voice,
    text: parsed.text as string,
    outName: parsed.outName,
    actorPrompt: parsed.actorPrompt,
    voiceDescription: parsed.voiceDescription,
    voiceDescriptionFile: parsed.voiceDescriptionFile,
    toneInstruction: parsed.toneInstruction,
    phoneticRegister: parsed.phoneticRegister,
    voiceProfileId: parsed.voiceProfileId,
    cultureVoiceId: parsed.cultureVoiceId,
    model: parsed.model,
    outputFormat: parsed.outputFormat,
    quality: parsed.quality,
    guidanceScale: parsed.guidanceScale,
    pacingMode: parsed.pacingMode,
    dictId: parsed.dictId,
    dictVersion: parsed.dictVersion,
    noDictionary: parsed.noDictionary,
    stability: parsed.stability,
    speed: parsed.speed,
    voiceTag: parsed.voiceTag,
    tempo: parsed.tempo,
    maxPauseSec: parsed.maxPauseSec,
    profilePacing: parsed.profilePacing,
    env,
  };

  if (parsed.live) {
    const dry = await renderVoiceAsset({ ...singleOpts, live: false });
    assertLiveRenderConfirmed({
      tool: 'voice:render',
      confirm: parsed.confirm,
      env,
      estimate: estimateVoiceRenderCost({
        provider: dry.provider,
        model: dry.model,
        mode: 'single',
        textChars: dry.textChars,
        instructionsChars: dry.instructionsChars,
        itemCount: 1,
      }),
    });
  }

  const result = await renderVoiceAsset({
    ...singleOpts,
    live: parsed.live,
    ...(parsed.confirm !== undefined ? { confirm: parsed.confirm } : {}),
  });

  if (result.mode === 'dry-run') {
    console.log('[voice:render] DRY-RUN (no API call, no file written)');
  } else if (result.previews && result.previews.length > 0) {
    console.log(
      `[voice:render] LIVE -> ${result.previews.length} preview(s) (first: ${result.outputPath})`,
    );
  } else {
    console.log(`[voice:render] LIVE -> ${result.outputPath}`);
  }
  console.log(JSON.stringify(result, null, 2));
}
