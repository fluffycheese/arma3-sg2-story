/**
 * CLI help text and per-mode argument validators for src/assets/render-voice.ts.
 */

import { VALID_PHONETIC_REGISTERS, type PhoneticRegister } from '../../cast/phonetics.ts';
import { VALID_PACING_MODES, type PacingMode } from '../../schema/manifest.ts';
import { DEFAULT_ELEVENLABS_DICTIONARIES_PATH } from './dictionaries.ts';
import {
  DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL,
  DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY,
  validateElevenLabsCliOptions,
} from './elevenlabs.ts';
import { DEFAULT_OPENROUTER_VOICE_MODEL } from './gpt-audio.ts';
import { DEFAULT_OPENAI_TTS_MODEL } from './openai.ts';
import { DEFAULT_ELEVENLABS_TTS_MODEL } from './pacing.ts';
import {
  assertCleanVoiceText,
  assertSafeSlug,
  DEFAULT_VOICE_AUDITION_OUT_DIR,
  SHOOTOUT_VOICE_PROFILE_IDS,
} from './shared.ts';
import {
  VALID_ELEVENLABS_V3_STABILITIES,
  VALID_GPT_AUDIO_VOICES,
  VALID_OPENAI_VOICES,
  VALID_VOICE_PROVIDERS,
  type ParsedVoiceRenderCliArgs,
  type VoiceProvider,
} from './types.ts';

export interface RawParsedVoiceFlags {
  mode: ParsedVoiceRenderCliArgs['mode'];
  providerRaw?: string;
  provider: VoiceProvider;
  planFile?: string;
  episode?: string;
  group?: string;
  voiceProfileTokens: string[];
  lineTokens: string[];
  primaryOnly: boolean;
  shootout: boolean;
  skipExisting: boolean;
  outDir?: string;
  voice?: string;
  text?: string;
  actorPrompt?: string;
  voiceDescription?: string;
  voiceDescriptionFile?: string;
  toneInstruction?: string;
  registerRaw?: string;
  phoneticRegister?: PhoneticRegister;
  cultureVoiceId?: string;
  model?: string;
  outputFormat?: string;
  quality?: number;
  guidanceScale?: number;
  pacingRaw?: string;
  pacingMode?: PacingMode;
  dictId?: string;
  dictVersion?: string;
  noDictionary: boolean;
  stability?: number;
  speed?: number;
  voiceTag?: string;
  tempo?: number;
  maxPauseSec?: number;
  profilePacing: boolean;
  saveVoiceId?: string;
  deleteVoiceId?: string;
  addSharedVoiceId?: string;
  publicOwnerId?: string;
  voiceName?: string;
  outName: string;
  live: boolean;
  confirm: boolean;
  list: boolean;
  help: boolean;
}

function hasSingleOrBatchOverrides(f: RawParsedVoiceFlags): boolean {
  return (
    f.voice !== undefined ||
    f.text !== undefined ||
    f.actorPrompt !== undefined ||
    f.voiceDescriptionFile !== undefined ||
    f.toneInstruction !== undefined ||
    f.registerRaw !== undefined ||
    f.cultureVoiceId !== undefined ||
    f.model !== undefined ||
    f.outputFormat !== undefined ||
    f.quality !== undefined ||
    f.guidanceScale !== undefined ||
    f.pacingRaw !== undefined ||
    f.dictId !== undefined ||
    f.dictVersion !== undefined ||
    f.noDictionary ||
    f.stability !== undefined ||
    f.speed !== undefined ||
    f.voiceTag !== undefined ||
    f.tempo !== undefined ||
    f.maxPauseSec !== undefined ||
    f.profilePacing ||
    f.group !== undefined ||
    f.voiceProfileTokens.length > 0 ||
    f.lineTokens.length > 0 ||
    f.primaryOnly ||
    f.shootout ||
    f.skipExisting ||
    f.outDir !== undefined
  );
}

export function buildModeParsedArgs(f: RawParsedVoiceFlags): ParsedVoiceRenderCliArgs {
  const confirmField = f.confirm ? { confirm: true } : {};

  if (f.list) {
    if (!f.help) {
      if (f.mode !== 'single' || hasSingleOrBatchOverrides(f) || f.outName !== '' || f.voiceName !== undefined) {
        throw new Error('--list cannot be combined with single-line, batch, or voice management flags');
      }
    }
    return {
      mode: 'single',
      provider: f.provider,
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      outName: '',
      live: false,
      ...confirmField,
      list: true,
      help: f.help,
    };
  }

  if (f.mode === 'sync-dictionaries') {
    if (!f.help) {
      if (f.providerRaw !== undefined && f.provider !== 'elevenlabs') {
        throw new Error('--sync-dictionaries is supported only for --provider elevenlabs');
      }
      if (
        hasSingleOrBatchOverrides(f) ||
        f.voiceDescription !== undefined ||
        f.publicOwnerId !== undefined ||
        f.voiceName !== undefined
      ) {
        throw new Error(
          'Single-line, batch, and --save-voice flags cannot be combined with --sync-dictionaries',
        );
      }
    }
    return {
      mode: 'sync-dictionaries',
      provider: 'elevenlabs',
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      outName: f.outName,
      live: f.live,
      ...confirmField,
      help: f.help,
    };
  }

  if (f.mode === 'save-voice') {
    if (!f.help) {
      if (
        f.providerRaw !== undefined &&
        f.provider !== 'elevenlabs' &&
        f.provider !== 'elevenlabs-design'
      ) {
        throw new Error('--save-voice is supported only for ElevenLabs');
      }
      if (!f.saveVoiceId || f.saveVoiceId.trim().length === 0) {
        throw new Error('Invalid --save-voice: generatedVoiceId must be non-empty');
      }
      if (hasSingleOrBatchOverrides(f) || f.outName !== '' || f.publicOwnerId !== undefined) {
        throw new Error(
          'Single-line and batch flags cannot be combined with --save-voice (use --voice-name and --voice-description)',
        );
      }
      if (!f.voiceName || f.voiceName.trim().length === 0) {
        throw new Error('Missing required --voice-name <name> for --save-voice');
      }
      if (!f.voiceDescription || f.voiceDescription.trim().length === 0) {
        throw new Error('Missing required --voice-description <desc> for --save-voice');
      }
    }
    return {
      mode: 'save-voice',
      provider: 'elevenlabs',
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      saveVoiceId: f.saveVoiceId?.trim(),
      ...(f.voiceName !== undefined ? { voiceName: f.voiceName } : {}),
      ...(f.voiceDescription !== undefined ? { voiceDescription: f.voiceDescription } : {}),
      outName: '',
      live: f.live,
      ...confirmField,
      help: f.help,
    };
  }

  if (f.mode === 'delete-voice') {
    if (!f.help) {
      if (
        f.providerRaw !== undefined &&
        f.provider !== 'elevenlabs' &&
        f.provider !== 'elevenlabs-design'
      ) {
        throw new Error('--delete-voice is supported only for ElevenLabs');
      }
      if (!f.deleteVoiceId || f.deleteVoiceId.trim().length === 0) {
        throw new Error('Invalid --delete-voice: voiceId must be non-empty');
      }
      if (
        hasSingleOrBatchOverrides(f) ||
        f.outName !== '' ||
        f.voiceDescription !== undefined ||
        f.publicOwnerId !== undefined ||
        f.voiceName !== undefined
      ) {
        throw new Error(
          'Single-line, batch, and --save-voice flags cannot be combined with --delete-voice',
        );
      }
    }
    return {
      mode: 'delete-voice',
      provider: 'elevenlabs',
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      deleteVoiceId: f.deleteVoiceId?.trim(),
      outName: '',
      live: f.live,
      ...confirmField,
      help: f.help,
    };
  }

  if (f.mode === 'add-shared-voice') {
    const trimmedSharedId = f.addSharedVoiceId?.trim() ?? '';
    const trimmedOwnerId = f.publicOwnerId !== undefined ? f.publicOwnerId.trim() : undefined;
    if (!f.help) {
      if (
        f.providerRaw !== undefined &&
        f.provider !== 'elevenlabs' &&
        f.provider !== 'elevenlabs-design'
      ) {
        throw new Error('--add-shared-voice is supported only for ElevenLabs');
      }
      if (!trimmedSharedId) {
        throw new Error('Invalid --add-shared-voice: voiceId must be non-empty');
      }
      assertSafeSlug(trimmedSharedId, 'voiceId');
      if (trimmedOwnerId !== undefined) {
        if (!trimmedOwnerId) {
          throw new Error('Invalid --public-owner-id: ownerId must be non-empty');
        }
        assertSafeSlug(trimmedOwnerId, 'publicOwnerId');
      }
      if (hasSingleOrBatchOverrides(f) || f.outName !== '' || f.voiceDescription !== undefined) {
        throw new Error(
          'Single-line, batch, and --save-voice flags cannot be combined with --add-shared-voice (use --voice-name and optional --public-owner-id)',
        );
      }
      if (!f.voiceName || f.voiceName.trim().length === 0) {
        throw new Error('Missing required --voice-name <name> for --add-shared-voice');
      }
      assertCleanVoiceText(f.voiceName, 'voiceName');
    }
    return {
      mode: 'add-shared-voice',
      provider: 'elevenlabs',
      primaryOnly: false,
      shootout: false,
      skipExisting: false,
      addSharedVoiceId: trimmedSharedId,
      ...(trimmedOwnerId !== undefined ? { publicOwnerId: trimmedOwnerId } : {}),
      ...(f.voiceName !== undefined ? { voiceName: f.voiceName.trim() } : {}),
      outName: '',
      live: f.live,
      ...confirmField,
      help: f.help,
    };
  }

  if (f.mode === 'plan') {
    if (f.shootout && f.voiceProfileTokens.length > 0) {
      throw new Error('Specify either --shootout or --voice-profile, not both');
    }
    if (f.shootout && f.group !== undefined) {
      throw new Error('Specify either --shootout or --group, not both');
    }
    if (!f.help) {
      if (f.provider === 'elevenlabs-design' || f.provider === 'elevenlabs') {
        throw new Error('--plan audition batch mode supports --provider openai or openrouter only');
      }
      if (f.planFile !== undefined && f.planFile.trim().length === 0) {
        throw new Error('Invalid --plan: file path must be non-empty');
      }
      if (f.skipExisting) {
        throw new Error('--skip-existing is supported only with --episode <idOrPath>');
      }
      if (
        f.voice !== undefined ||
        f.text !== undefined ||
        f.outName !== '' ||
        f.actorPrompt !== undefined ||
        f.voiceDescription !== undefined ||
        f.voiceDescriptionFile !== undefined ||
        f.toneInstruction !== undefined ||
        f.registerRaw !== undefined ||
        f.cultureVoiceId !== undefined ||
        f.outputFormat !== undefined ||
        f.quality !== undefined ||
        f.guidanceScale !== undefined ||
        f.pacingRaw !== undefined ||
        f.dictId !== undefined ||
        f.dictVersion !== undefined ||
        f.noDictionary ||
        f.stability !== undefined ||
        f.speed !== undefined ||
        f.voiceTag !== undefined ||
        f.tempo !== undefined ||
        f.maxPauseSec !== undefined ||
        f.profilePacing ||
        f.publicOwnerId !== undefined ||
        f.voiceName !== undefined
      ) {
        throw new Error(
          'Single-line flags (--voice, --text, --out, --actor-prompt, --voice-description, --voice-description-file, --tone, --register, --culture, --output-format, --quality, --guidance-scale, --pacing, --dict-id, --dict-version, --no-dictionary, --stability, --speed, --voice-tag, --tempo, --max-pause-sec, --profile-pacing, --public-owner-id, --voice-name) cannot be combined with --plan',
        );
      }
    }

    const effectiveVoiceProfiles = f.shootout
      ? [...SHOOTOUT_VOICE_PROFILE_IDS]
      : f.voiceProfileTokens.length > 0
        ? f.voiceProfileTokens
        : undefined;

    return {
      mode: 'plan',
      provider: f.provider,
      planFile: f.planFile,
      ...(f.group !== undefined ? { group: f.group } : {}),
      ...(effectiveVoiceProfiles !== undefined ? { voiceProfiles: effectiveVoiceProfiles } : {}),
      ...(f.lineTokens.length > 0 ? { lines: f.lineTokens } : {}),
      primaryOnly: f.shootout ? true : f.primaryOnly,
      shootout: f.shootout,
      skipExisting: false,
      ...(f.outDir !== undefined ? { outDir: f.outDir } : {}),
      ...(f.model !== undefined ? { model: f.model } : {}),
      outName: '',
      live: f.live,
      ...confirmField,
      help: f.help,
    };
  }

  if (f.mode === 'episode') {
    if (!f.help) {
      if (f.provider === 'elevenlabs-design') {
        throw new Error(
          '--episode manifest batch mode supports --provider elevenlabs, openai, or openrouter only',
        );
      }
      if (!f.episode || f.episode.trim().length === 0) {
        throw new Error('Invalid --episode: episode ID or manifest path must be non-empty');
      }
      if (f.group !== undefined || f.primaryOnly || f.shootout) {
        throw new Error(
          'Plan batch flags (--group, --primary-only, --shootout) cannot be combined with --episode',
        );
      }
      if (f.publicOwnerId !== undefined) {
        throw new Error('--public-owner-id is supported only with --add-shared-voice');
      }
      if (
        f.voice !== undefined ||
        f.text !== undefined ||
        f.outName !== '' ||
        f.actorPrompt !== undefined ||
        f.voiceDescription !== undefined ||
        f.voiceDescriptionFile !== undefined ||
        f.toneInstruction !== undefined ||
        f.registerRaw !== undefined ||
        f.cultureVoiceId !== undefined ||
        f.quality !== undefined ||
        f.guidanceScale !== undefined ||
        f.pacingRaw !== undefined ||
        f.voiceName !== undefined
      ) {
        throw new Error(
          'Single-line flags (--voice, --text, --out, --actor-prompt, --voice-description, --voice-description-file, --tone, --register, --culture, --quality, --guidance-scale, --pacing, --voice-name) cannot be combined with --episode',
        );
      }
      validateElevenLabsCliOptions({
        provider: f.provider,
        model: f.model,
        outputFormat: f.outputFormat,
        dictId: f.dictId,
        dictVersion: f.dictVersion,
        noDictionary: f.noDictionary,
        stability: f.stability,
        speed: f.speed,
        voiceTag: f.voiceTag,
      });
    }

    return {
      mode: 'episode',
      provider: f.provider,
      episode: f.episode?.trim(),
      ...(f.voiceProfileTokens.length > 0 ? { voiceProfiles: f.voiceProfileTokens } : {}),
      ...(f.lineTokens.length > 0 ? { lines: f.lineTokens } : {}),
      primaryOnly: false,
      shootout: false,
      skipExisting: f.skipExisting,
      ...(f.outDir !== undefined ? { outDir: f.outDir } : {}),
      ...(f.model !== undefined ? { model: f.model } : {}),
      ...(f.outputFormat !== undefined ? { outputFormat: f.outputFormat } : {}),
      ...(f.dictId !== undefined ? { dictId: f.dictId } : {}),
      ...(f.dictVersion !== undefined ? { dictVersion: f.dictVersion } : {}),
      ...(f.noDictionary ? { noDictionary: true } : {}),
      ...(f.stability !== undefined ? { stability: f.stability } : {}),
      ...(f.speed !== undefined ? { speed: f.speed } : {}),
      ...(f.voiceTag !== undefined ? { voiceTag: f.voiceTag } : {}),
      ...(f.tempo !== undefined ? { tempo: f.tempo } : {}),
      ...(f.maxPauseSec !== undefined ? { maxPauseSec: f.maxPauseSec } : {}),
      ...(f.profilePacing ? { profilePacing: true } : {}),
      outName: '',
      live: f.live,
      ...confirmField,
      help: f.help,
    };
  }

  if (!f.help) {
    if (f.skipExisting) {
      throw new Error('--skip-existing requires --episode <idOrPath>');
    }
    if (f.group !== undefined || f.primaryOnly || f.shootout) {
      throw new Error(
        'Plan batch flags (--group, --primary-only, --shootout) require --plan <path>',
      );
    }
    if (f.lineTokens.length > 0 || f.outDir !== undefined) {
      throw new Error(
        'Batch flags (--line, --out-dir) require --plan <path> or --episode <idOrPath>',
      );
    }
    if (f.publicOwnerId !== undefined) {
      throw new Error('--public-owner-id is supported only with --add-shared-voice');
    }
    if (f.voiceName !== undefined) {
      throw new Error('--voice-name is supported only with --save-voice or --add-shared-voice');
    }
    if (f.voiceProfileTokens.length > 1) {
      throw new Error('--voice-profile accepts a single ID in single-line mode');
    }
    if (f.voiceDescription !== undefined && f.voiceDescriptionFile !== undefined) {
      throw new Error('Specify either --voice-description or --voice-description-file, not both');
    }
    if (f.voiceDescriptionFile !== undefined && f.voiceDescriptionFile.trim().length === 0) {
      throw new Error('Invalid --voice-description-file: file path must be non-empty');
    }
    if (
      f.provider !== 'elevenlabs-design' &&
      (f.voiceDescription !== undefined || f.voiceDescriptionFile !== undefined)
    ) {
      throw new Error(
        '--voice-description / --voice-description-file are supported only for --provider elevenlabs-design',
      );
    }
    if (
      f.provider !== 'elevenlabs-design' &&
      (f.quality !== undefined || f.guidanceScale !== undefined)
    ) {
      throw new Error(
        '--quality / --guidance-scale are supported only for --provider elevenlabs-design',
      );
    }
    validateElevenLabsCliOptions({
      provider: f.provider,
      model: f.model,
      outputFormat: f.outputFormat,
      dictId: f.dictId,
      dictVersion: f.dictVersion,
      noDictionary: f.noDictionary,
      stability: f.stability,
      speed: f.speed,
      voiceTag: f.voiceTag,
    });

    if (f.provider === 'elevenlabs-design') {
      if (
        f.voiceDescription === undefined &&
        f.voiceDescriptionFile === undefined &&
        f.actorPrompt === undefined &&
        f.voiceProfileTokens.length === 0
      ) {
        throw new Error(
          'Missing required --voice-description, --voice-description-file, or --actor-prompt for --provider elevenlabs-design',
        );
      }
    } else if (!f.voice && f.voiceProfileTokens.length === 0) {
      throw new Error('Missing required --voice <voiceName>');
    }

    if (!f.text) {
      throw new Error('Missing required --text <text>');
    }
    if (!f.outName) {
      throw new Error('Missing required --out <filename>');
    }
  }

  return {
    mode: 'single',
    provider: f.provider,
    primaryOnly: false,
    shootout: false,
    skipExisting: false,
    ...(f.voice !== undefined ? { voice: f.voice } : {}),
    text: f.text,
    ...(f.actorPrompt !== undefined ? { actorPrompt: f.actorPrompt } : {}),
    ...(f.voiceDescription !== undefined ? { voiceDescription: f.voiceDescription } : {}),
    ...(f.voiceDescriptionFile !== undefined
      ? { voiceDescriptionFile: f.voiceDescriptionFile }
      : {}),
    ...(f.toneInstruction !== undefined ? { toneInstruction: f.toneInstruction } : {}),
    ...(f.phoneticRegister !== undefined ? { phoneticRegister: f.phoneticRegister } : {}),
    ...(f.voiceProfileTokens.length === 1 ? { voiceProfileId: f.voiceProfileTokens[0] } : {}),
    ...(f.cultureVoiceId !== undefined ? { cultureVoiceId: f.cultureVoiceId } : {}),
    ...(f.model !== undefined ? { model: f.model } : {}),
    ...(f.outputFormat !== undefined ? { outputFormat: f.outputFormat } : {}),
    ...(f.quality !== undefined ? { quality: f.quality } : {}),
    ...(f.guidanceScale !== undefined ? { guidanceScale: f.guidanceScale } : {}),
    ...(f.pacingMode !== undefined ? { pacingMode: f.pacingMode } : {}),
    ...(f.dictId !== undefined ? { dictId: f.dictId } : {}),
    ...(f.dictVersion !== undefined ? { dictVersion: f.dictVersion } : {}),
    ...(f.noDictionary ? { noDictionary: true } : {}),
    ...(f.stability !== undefined ? { stability: f.stability } : {}),
    ...(f.speed !== undefined ? { speed: f.speed } : {}),
    ...(f.voiceTag !== undefined ? { voiceTag: f.voiceTag } : {}),
    ...(f.tempo !== undefined ? { tempo: f.tempo } : {}),
    ...(f.maxPauseSec !== undefined ? { maxPauseSec: f.maxPauseSec } : {}),
    ...(f.profilePacing ? { profilePacing: true } : {}),
    outName: f.outName,
    live: f.live,
    ...confirmField,
    help: f.help,
  };
}

export function printVoiceRenderHelp(): void {
  console.log(
    [
      'Usage: npm run voice:render -- --voice <name> --text <line> --out <file.wav> [options]',
      '       npm run voice:render -- --provider elevenlabs-design --voice-description <str> --text <line> --out <stem.wav> [options]',
      '       npm run voice:render -- --provider elevenlabs --voice <voiceId> --text <line> --out <file.wav> [options]',
      '       npm run voice:render -- --save-voice <generatedVoiceId> --voice-name <name> --voice-description <desc> [--live]',
      '       npm run voice:render -- --delete-voice <voiceId> [--live]',
      '       npm run voice:render -- --add-shared-voice <voiceId> --voice-name <name> [--public-owner-id <ownerId>] [--live]',
      '       npm run voice:render -- --sync-dictionaries [--live]',
      '       npm run voice:render -- --plan <path> [batch options]',
      '       npm run voice:render -- --episode <idOrPath> [episode batch options]',
      '       npm run voice:render -- --list',
      '',
      'Single-line options:',
      '  --list                          List registered Voice Profiles & Culture Voice Guides in docs/voice/',
      `  --provider <name>               ${VALID_VOICE_PROVIDERS.join(' | ')} (optional, default: openai)`,
      `  --voice <voiceName>             OpenAI (${VALID_OPENAI_VOICES.join(', ')}), OpenRouter gpt-audio (${VALID_GPT_AUDIO_VOICES.join(', ')}), or ElevenLabs voice ID; optional for elevenlabs-design`,
      '  --text <text>                   Source dialogue transcript (100..1000 chars after phonetic transform for elevenlabs-design)',
      '  --actor-prompt <str>            Likeness-safe acoustic Voice Profile prompt (fallback description for elevenlabs-design)',
      '  --voice-description <str>       Voice design prompt (20..1000 chars, elevenlabs-design only)',
      '  --voice-description-file <path> Read elevenlabs-design voice description from file',
      '  --tone <str>                    Line delivery toneInstruction',
      `  --register <mode>               ${VALID_PHONETIC_REGISTERS.join(' | ')}`,
      `  --pacing <mode>                 ${VALID_PACING_MODES.join(' | ')} (default: standard_banter; eleven_v3 injects [tense] [rushed]/[quietly] and defaults high_octane to stability=0)`,
      '  --voice-tag <tag>               Optional eleven_v3 square-bracket tag for standard_banter (e.g. "[briskly]"; elevenlabs only)',
      '  --voice-profile <vp_id>         Voice Profile ID for speaker-aware phonetic register',
      '  --culture <culture_id>          Culture Voice Guide ID for phonetic register fallback',
      `  --model <id>                    Override model (openai=${DEFAULT_OPENAI_TTS_MODEL}; openrouter=${DEFAULT_OPENROUTER_VOICE_MODEL}; elevenlabs-design=${DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL}; elevenlabs=${DEFAULT_ELEVENLABS_TTS_MODEL})`,
      '  --output-format <fmt>           ElevenLabs output_format token (default negotiates pcm_24000 -> mp3_44100_192 -> mp3_44100_128)',
      `  --quality <n>                   ElevenLabs Voice Design quality -1..1 (eleven_multilingual_ttv_v2 only; default: ${DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY})`,
      '  --guidance-scale <n>            ElevenLabs Voice Design guidance_scale 0..100 (optional; model default when omitted)',
      '  --dict-id <id>                  ElevenLabs pronunciation dictionary ID (elevenlabs only; requires --dict-version)',
      '  --dict-version <ver>            ElevenLabs pronunciation dictionary version ID (elevenlabs only; requires --dict-id)',
      '  --no-dictionary                 Disable auto-discovery of .sg2-vault/drafts/elevenlabs-dictionaries.json (elevenlabs only)',
      `  --stability <0|0.5|1>           ElevenLabs eleven_v3 discrete stability (${VALID_ELEVENLABS_V3_STABILITIES.join(' | ')}; elevenlabs only)`,
      '  --speed <0.7..1.2>              ElevenLabs voice_settings.speed for non-eleven_v3 models (elevenlabs only; rejected on eleven_v3)',
      '  --tempo <0.8..1.5>              FFmpeg atempo audio multiplier in --live mode (writes 24kHz mono PCM WAV)',
      '  --max-pause-sec <0.15..1.5>     FFmpeg silenceremove max internal pause cap in seconds in --live mode (writes 24kHz mono PCM WAV)',
      '  --profile-pacing                Opt in to per-profile studio pacing presets (e.g. vp_hammond)',
      '  --out <filename>                Relative output path inside .sg2-vault/drafts/ (supports subdirs; container extension auto-matched on ElevenLabs live)',
      '',
      'Save Voice options (--save-voice):',
      '  --save-voice <genVoiceId>       Promote ElevenLabs Voice Design preview ID to persistent voice',
      '  --voice-name <name>             Display name for saved ElevenLabs voice',
      '  --voice-description <desc>      Voice description for saved ElevenLabs voice',
      '',
      'Delete Voice options (--delete-voice):',
      '  --delete-voice <voiceId>        Delete a saved or cloned ElevenLabs voice by ID',
      '',
      'Add Shared Voice options (--add-shared-voice):',
      '  --add-shared-voice <voiceId>    Import a voice from ElevenLabs Shared Voice Library into your account',
      '  --voice-name <name>             Display name for imported ElevenLabs voice',
      '  --public-owner-id <ownerId>     Optional shared-voice public_owner_id (auto-resolved via search if omitted)',
      '',
      'Dictionary Sync options (--sync-dictionaries):',
      '  --sync-dictionaries             Sync sg2_colloquial_military & sg2_scholarly_native IPA dictionaries to ElevenLabs',
      `  --out <filename>                Optional draft registry path (default: ${DEFAULT_ELEVENLABS_DICTIONARIES_PATH})`,
      '',
      'Plan batch options (--plan):',
      '  --plan <path>                   JSON audition plan file',
      '  --provider <name>               openai | openrouter (optional, default: openai)',
      '  --group <groupId>               Filter audition plan by register group ID',
      '  --voice-profile <ids>           Comma-separated Voice Profile IDs',
      '  --line <lineId>                 Filter to specific line ID(s)',
      '  --primary-only                  Render only first candidate voice per character',
      '  --shootout                      Shortcut: vp_mercer,vp_boone,vp_talia + --primary-only',
      `  --out-dir <subdir>              Output folder inside .sg2-vault/drafts/ (default: ${DEFAULT_VOICE_AUDITION_OUT_DIR})`,
      '',
      'Episode batch options (--episode):',
      '  --episode <idOrPath>            Compiled Episode ID (e.g. ep00) or manifest JSON path',
      '  --provider <name>               elevenlabs | openai | openrouter (optional, default: elevenlabs)',
      '  --voice-profile <ids>           Comma-separated Voice Profile IDs',
      '  --line <lineId>                 Filter to specific line ID(s)',
      '  --out-dir <subdir>              Output folder inside .sg2-vault/drafts/ (default: episodes/<episodeId>)',
      '  --skip-existing                 In --live mode, skip HTTP for existing .wav/.mp3 and run QA + sha256',
      '  --model <id>                    Override TTS model',
      '  --output-format <fmt>           ElevenLabs output_format token (elevenlabs only)',
      '  --dict-id <id>                  ElevenLabs pronunciation dictionary ID (elevenlabs only; requires --dict-version)',
      '  --dict-version <ver>            ElevenLabs pronunciation dictionary version ID (elevenlabs only; requires --dict-id)',
      '  --no-dictionary                 Disable auto-discovery of elevenlabs-dictionaries.json (elevenlabs only)',
      `  --stability <0|0.5|1>           ElevenLabs eleven_v3 discrete stability (${VALID_ELEVENLABS_V3_STABILITIES.join(' | ')}; elevenlabs only)`,
      '  --speed <0.7..1.2>              ElevenLabs voice_settings.speed for non-eleven_v3 models (elevenlabs only; rejected on eleven_v3)',
      '  --voice-tag <tag>               Optional eleven_v3 square-bracket tag for standard_banter (elevenlabs only)',
      '  --tempo <0.8..1.5>              FFmpeg atempo audio multiplier in --live mode (writes 24kHz mono PCM WAV)',
      '  --max-pause-sec <0.15..1.5>     FFmpeg silenceremove max internal pause cap in seconds in --live mode (writes 24kHz mono PCM WAV)',
      '  --profile-pacing                Opt in to per-profile studio pacing presets (e.g. vp_hammond)',
      '',
      'Execution mode:',
      '  --dry-run                       Preview request(s) without API call or file write (default)',
      '  --live                          Call provider API, write audio, and run voice QA (requires --confirm or SG2_ALLOW_LIVE=1)',
      '  --confirm                       Explicitly authorize --live paid API execution',
      '  --help, -h                      Show this help message',
    ].join('\n'),
  );
}
