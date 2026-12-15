/**
 * Single-line voice synthesis dispatcher across OpenAI, OpenRouter, ElevenLabs Voice Design, and ElevenLabs TTS.
 */

import fs from 'node:fs';
import path from 'node:path';
import { VALID_PHONETIC_REGISTERS } from '../../cast/phonetics.ts';
import { VALID_PACING_MODES } from '../../schema/manifest.ts';
import { assertLiveRenderConfirmed, estimateVoiceRenderCost } from '../live-guardrail.ts';
import { resolveDraftOutputPath } from '../render-art.ts';
import { DEFAULT_VAULT_DIR } from '../vault.ts';
import { DEFAULT_VOICE_REPO_ROOT, resolveVoiceProfileSpec } from '../voice-registry.ts';
import { loadAutoDiscoveredElevenLabsDictionaryLocators } from './dictionaries.ts';
import {
  buildElevenLabsPreviewOutName,
  buildElevenLabsVoiceDesignRequest,
  buildElevenLabsVoiceRequest,
  executeElevenLabsVoiceDesignLive,
  executeElevenLabsVoiceLive,
  resolveElevenLabsVoiceConfig,
  resolveElevenLabsVoiceDesignConfig,
} from './elevenlabs.ts';
import {
  buildOpenRouterVoiceRequest,
  executeOpenRouterVoiceLive,
  resolveOpenRouterVoiceConfig,
} from './gpt-audio.ts';
import {
  buildOpenAiVoiceRequest,
  executeOpenAiVoiceLive,
  resolveOpenAiVoiceConfig,
} from './openai.ts';
import {
  buildVoiceAudioPostProcessFilters,
  formatPostProcessMetaFields,
  normalizeOutputPathExtension,
  resolveEffectiveVoicePacing,
} from './pacing.ts';
import { resolvePhoneticRegister } from './phonetics.ts';
import { assertCleanVoiceText, assertValidOption, resolveMergedEnv } from './shared.ts';
import {
  VALID_VOICE_PROVIDERS,
  type RenderVoiceAssetOptions,
  type RenderVoiceAssetResult,
  type VoicePostProcessPassOptions,
} from './types.ts';

/**
 * Validates and optionally renders a single voice line to .sg2-vault/drafts/<outName>.
 * Defaults to live=false (credential-free dry-run with zero network calls or file writes).
 */
export async function renderVoiceAsset(
  options: RenderVoiceAssetOptions,
): Promise<RenderVoiceAssetResult> {
  const provider = assertValidOption(
    options.provider ?? 'openai',
    VALID_VOICE_PROVIDERS,
    'provider',
  );
  const rootDir = options.rootDir ?? process.cwd();
  const registryRoot = fs.existsSync(path.join(rootDir, 'docs', 'voice'))
    ? rootDir
    : DEFAULT_VOICE_REPO_ROOT;
  const resolvedProfile = options.voiceProfileId
    ? resolveVoiceProfileSpec(options.voiceProfileId, registryRoot)
    : null;
  const effectiveCultureVoiceId =
    options.cultureVoiceId ?? resolvedProfile?.cultureVoiceId;
  let effectiveVoice = options.voice;
  let effectiveActorPrompt = options.actorPrompt;

  if (provider !== 'elevenlabs-design' && effectiveVoice === undefined) {
    if (!options.voiceProfileId) {
      throw new Error('Missing required --voice <voiceName>');
    }
    if (!resolvedProfile) {
      throw new Error(`Unknown Voice Profile "${options.voiceProfileId}" in docs/voice/profiles/`);
    }
    const candidateVoice =
      provider === 'elevenlabs' ? resolvedProfile.elevenlabsVoiceId : resolvedProfile.openaiVoice;
    if (!candidateVoice || candidateVoice.trim().length === 0) {
      throw new Error(
        `Voice Profile "${resolvedProfile.id}" has no locked voice ID for provider "${provider}"`,
      );
    }
    effectiveVoice = candidateVoice;
    if (effectiveActorPrompt === undefined && resolvedProfile.actorPrompt) {
      effectiveActorPrompt = resolvedProfile.actorPrompt;
    }
  }
  if (
    provider === 'elevenlabs-design' &&
    options.voiceDescription === undefined &&
    options.voiceDescriptionFile === undefined &&
    effectiveActorPrompt === undefined
  ) {
    if (resolvedProfile?.actorPrompt) {
      effectiveActorPrompt = resolvedProfile.actorPrompt;
    } else if (options.voiceProfileId) {
      throw new Error(
        `Voice Profile "${options.voiceProfileId}" has no actorPrompt in docs/voice/profiles/`,
      );
    }
  }

  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);
  const outputPath = resolveDraftOutputPath(vaultDir, options.outName);
  const explicitRegister =
    options.phoneticRegister !== undefined
      ? assertValidOption(
          options.phoneticRegister,
          VALID_PHONETIC_REGISTERS,
          'phoneticRegister',
        )
      : undefined;
  const pacingMode =
    options.pacingMode !== undefined
      ? assertValidOption(options.pacingMode, VALID_PACING_MODES, 'pacingMode')
      : undefined;

  if (options.voiceDescription !== undefined && options.voiceDescriptionFile !== undefined) {
    throw new Error('Specify either voiceDescription or voiceDescriptionFile, not both');
  }
  if (
    provider !== 'elevenlabs-design' &&
    (options.voiceDescription !== undefined || options.voiceDescriptionFile !== undefined)
  ) {
    throw new Error(
      'voiceDescription / voiceDescriptionFile are supported only for --provider elevenlabs-design',
    );
  }
  if (
    provider !== 'elevenlabs-design' &&
    (options.quality !== undefined || options.guidanceScale !== undefined)
  ) {
    throw new Error('quality / guidanceScale are supported only for --provider elevenlabs-design');
  }
  if (
    provider !== 'elevenlabs' &&
    provider !== 'elevenlabs-design' &&
    options.outputFormat !== undefined
  ) {
    throw new Error(
      'outputFormat is supported only for --provider elevenlabs or elevenlabs-design',
    );
  }
  if (
    provider !== 'elevenlabs' &&
    (options.pronunciationDictionaryLocators !== undefined ||
      options.dictId !== undefined ||
      options.dictVersion !== undefined ||
      options.noDictionary === true)
  ) {
    throw new Error(
      'pronunciationDictionaryLocators / dictId / dictVersion / noDictionary are supported only for --provider elevenlabs',
    );
  }
  if (provider !== 'elevenlabs' && options.stability !== undefined) {
    throw new Error('stability is supported only for --provider elevenlabs');
  }
  if (provider !== 'elevenlabs' && options.speed !== undefined) {
    throw new Error('speed is supported only for --provider elevenlabs');
  }
  if (provider !== 'elevenlabs' && options.voiceTag !== undefined) {
    throw new Error('voiceTag is supported only for --provider elevenlabs');
  }

  const effectivePacing = resolveEffectiveVoicePacing({
    profilePacing: options.profilePacing,
    voiceProfileId: options.voiceProfileId,
    pacingMode,
    voiceTag: options.voiceTag,
    stability: options.stability,
    maxPauseSec: options.maxPauseSec,
    tempo: options.tempo,
  });

  const { tempo, maxPauseSec, filtersApplied } = buildVoiceAudioPostProcessFilters({
    tempo: effectivePacing.tempo,
    maxPauseSec: effectivePacing.maxPauseSec,
  });
  const postProcessEnv = options.env
    ? { ...process.env, ...resolveMergedEnv(rootDir, options.env) }
    : resolveMergedEnv(rootDir, undefined);
  const postProcessPass: VoicePostProcessPassOptions = {
    tempo,
    maxPauseSec,
    env: postProcessEnv,
    execFfmpegImpl: options.execFfmpegImpl,
  };
  const dryOutputPath =
    filtersApplied.length > 0 ? normalizeOutputPathExtension(outputPath, 'wav') : outputPath;

  if (provider === 'elevenlabs-design') {
    let resolvedVoiceDescription = options.voiceDescription;
    if (options.voiceDescriptionFile !== undefined) {
      if (
        typeof options.voiceDescriptionFile !== 'string' ||
        options.voiceDescriptionFile.trim().length === 0
      ) {
        throw new Error('voiceDescriptionFile path must be a non-empty string');
      }
      const absDescPath = path.resolve(rootDir, options.voiceDescriptionFile);
      if (!fs.existsSync(absDescPath) || !fs.statSync(absDescPath).isFile()) {
        throw new Error(`Voice description file not found: ${options.voiceDescriptionFile}`);
      }
      resolvedVoiceDescription = fs.readFileSync(absDescPath, 'utf8');
    }

    if (options.toneInstruction !== undefined && options.toneInstruction.trim().length > 0) {
      assertCleanVoiceText(options.toneInstruction, 'toneInstruction');
    }

    const config = resolveElevenLabsVoiceDesignConfig({
      rootDir,
      env: options.env,
      model: options.model,
      live,
    });
    const req = buildElevenLabsVoiceDesignRequest({
      voiceDescription: resolvedVoiceDescription,
      actorPrompt: effectiveActorPrompt,
      text: options.text,
      model: config.model,
      quality: options.quality,
      guidanceScale: options.guidanceScale,
      outputFormat: options.outputFormat,
      phoneticRegister: explicitRegister,
      voiceProfileId: options.voiceProfileId,
      cultureVoiceId: effectiveCultureVoiceId,
    });

    const trimmedVoice = options.voice?.trim() || undefined;
    const previewOneOutputPath = resolveDraftOutputPath(
      vaultDir,
      buildElevenLabsPreviewOutName(
        options.outName,
        1,
        filtersApplied.length > 0 ? 'wav' : undefined,
      ),
    );

    if (!live) {
      return {
        mode: 'dry-run',
        written: false,
        provider: 'elevenlabs-design',
        ...(trimmedVoice ? { voice: trimmedVoice } : {}),
        model: req.model,
        endpoint: req.url,
        phoneticRegister: req.phoneticRegister,
        phoneticHint: req.phoneticHint,
        spokenText: req.spokenText,
        ...(pacingMode !== undefined ? { pacingMode } : {}),
        outputFormat: req.outputFormat,
        ...formatPostProcessMetaFields(tempo, maxPauseSec, filtersApplied),
        instructionsChars: req.voiceDescription.length,
        textChars: req.spokenText.length,
        outputPath: previewOneOutputPath,
      };
    }

    if (options.confirm === false) {
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: false,
        env: options.env ?? process.env,
        estimate: estimateVoiceRenderCost({
          provider: 'elevenlabs-design',
          model: req.model,
          mode: 'single',
          textChars: req.spokenText.length,
          instructionsChars: req.voiceDescription.length,
          itemCount: 1,
        }),
      });
    }

    const apiKey = config.apiKey;
    if (!apiKey) {
      throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
    }
    return executeElevenLabsVoiceDesignLive(
      req,
      vaultDir,
      options.outName,
      trimmedVoice,
      pacingMode,
      apiKey,
      options.fetchImpl ?? fetch,
      postProcessPass,
    );
  }

  if (provider === 'elevenlabs') {
    if ((options.dictId !== undefined) !== (options.dictVersion !== undefined)) {
      throw new Error('Specify both dictId and dictVersion together');
    }
    if (options.dictId !== undefined && options.dictId.trim().length === 0) {
      throw new Error('dictId must be a non-empty string');
    }
    if (options.dictVersion !== undefined && options.dictVersion.trim().length === 0) {
      throw new Error('dictVersion must be a non-empty string');
    }
    if (
      options.noDictionary === true &&
      (options.dictId !== undefined ||
        options.dictVersion !== undefined ||
        (options.pronunciationDictionaryLocators !== undefined &&
          options.pronunciationDictionaryLocators.length > 0))
    ) {
      throw new Error(
        'Specify either noDictionary or pronunciationDictionaryLocators / dictId / dictVersion, not both',
      );
    }
    if (
      options.pronunciationDictionaryLocators !== undefined &&
      (options.dictId !== undefined || options.dictVersion !== undefined)
    ) {
      throw new Error(
        'Specify either pronunciationDictionaryLocators or dictId / dictVersion, not both',
      );
    }

    const phoneticRegister = resolvePhoneticRegister({
      voiceProfileId: options.voiceProfileId,
      cultureVoiceId: effectiveCultureVoiceId,
      explicitRegister,
    });
    const resolvedLocators =
      options.noDictionary === true
        ? undefined
        : options.pronunciationDictionaryLocators !== undefined
          ? options.pronunciationDictionaryLocators
          : options.dictId !== undefined && options.dictVersion !== undefined
            ? [
                {
                  pronunciation_dictionary_id: options.dictId,
                  version_id: options.dictVersion,
                },
              ]
            : loadAutoDiscoveredElevenLabsDictionaryLocators(vaultDir, phoneticRegister);

    const config = resolveElevenLabsVoiceConfig({
      rootDir,
      env: options.env,
      model: options.model,
      live,
    });
    const req = buildElevenLabsVoiceRequest({
      voice: effectiveVoice as string,
      text: options.text,
      model: config.model,
      pacingMode,
      outputFormat: options.outputFormat,
      phoneticRegister,
      voiceProfileId: options.voiceProfileId,
      cultureVoiceId: effectiveCultureVoiceId,
      actorPrompt: effectiveActorPrompt,
      toneInstruction: options.toneInstruction,
      pronunciationDictionaryLocators: resolvedLocators,
      stability: effectivePacing.stability,
      speed: options.speed,
      voiceTag: effectivePacing.voiceTag,
    });

    if (!live) {
      return {
        mode: 'dry-run',
        written: false,
        provider: 'elevenlabs',
        voice: req.voice,
        model: req.model,
        endpoint: req.url,
        phoneticRegister: req.phoneticRegister,
        phoneticHint: req.phoneticHint,
        spokenText: req.spokenText,
        pacingMode: req.pacingMode,
        outputFormat: req.outputFormat,
        ...(req.pronunciationDictionaryLocators
          ? { pronunciationDictionaryLocators: req.pronunciationDictionaryLocators }
          : {}),
        ...(req.stability !== undefined ? { stability: req.stability } : {}),
        ...(req.speed !== undefined ? { speed: req.speed } : {}),
        ...(req.voiceTag !== undefined ? { voiceTag: req.voiceTag } : {}),
        ...formatPostProcessMetaFields(tempo, maxPauseSec, filtersApplied),
        instructionsChars: 0,
        textChars: req.spokenText.length,
        outputPath: dryOutputPath,
      };
    }

    if (options.confirm === false) {
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: false,
        env: options.env ?? process.env,
        estimate: estimateVoiceRenderCost({
          provider: 'elevenlabs',
          model: req.model,
          mode: 'single',
          textChars: req.spokenText.length,
          instructionsChars: 0,
          itemCount: 1,
        }),
      });
    }

    const apiKey = config.apiKey;
    if (!apiKey) {
      throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
    }
    return executeElevenLabsVoiceLive(
      req,
      vaultDir,
      options.outName,
      apiKey,
      options.fetchImpl ?? fetch,
      postProcessPass,
    );
  }

  if (provider === 'openrouter') {
    const config = resolveOpenRouterVoiceConfig({
      rootDir,
      env: options.env,
      model: options.model,
      live,
    });
    const req = buildOpenRouterVoiceRequest({
      voice: effectiveVoice as string,
      text: options.text,
      model: config.model,
      actorPrompt: effectiveActorPrompt,
      toneInstruction: options.toneInstruction,
      phoneticRegister: explicitRegister,
      voiceProfileId: options.voiceProfileId,
      cultureVoiceId: effectiveCultureVoiceId,
    });

    if (!live) {
      return {
        mode: 'dry-run',
        written: false,
        provider: 'openrouter',
        voice: req.voice,
        model: req.model,
        endpoint: req.url,
        phoneticRegister: req.phoneticRegister,
        phoneticHint: req.phoneticHint,
        spokenText: req.spokenText,
        ...formatPostProcessMetaFields(tempo, maxPauseSec, filtersApplied),
        instructionsChars: req.instructions.length,
        textChars: req.spokenText.length,
        outputPath: dryOutputPath,
      };
    }

    if (options.confirm === false) {
      assertLiveRenderConfirmed({
        tool: 'voice:render',
        confirm: false,
        env: options.env ?? process.env,
        estimate: estimateVoiceRenderCost({
          provider: 'openrouter',
          model: req.model,
          mode: 'single',
          textChars: req.spokenText.length,
          instructionsChars: req.instructions.length,
          itemCount: 1,
        }),
      });
    }

    const apiKey = config.apiKey;
    if (!apiKey) {
      throw new Error('Missing OPENROUTER_API_KEY in .env or environment for --live rendering');
    }
    return executeOpenRouterVoiceLive(
      req,
      outputPath,
      apiKey,
      options.fetchImpl ?? fetch,
      postProcessPass,
    );
  }

  const config = resolveOpenAiVoiceConfig({
    rootDir,
    env: options.env,
    model: options.model,
    live,
  });
  const req = buildOpenAiVoiceRequest({
    voice: effectiveVoice as string,
    text: options.text,
    model: config.model,
    actorPrompt: effectiveActorPrompt,
    toneInstruction: options.toneInstruction,
    phoneticRegister: explicitRegister,
    voiceProfileId: options.voiceProfileId,
    cultureVoiceId: effectiveCultureVoiceId,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      written: false,
      provider: 'openai',
      voice: req.voice,
      model: req.model,
      endpoint: req.url,
      phoneticRegister: req.phoneticRegister,
      phoneticHint: req.phoneticHint,
      spokenText: req.spokenText,
      ...formatPostProcessMetaFields(tempo, maxPauseSec, filtersApplied),
      instructionsChars: req.instructions.length,
      textChars: req.spokenText.length,
      outputPath: dryOutputPath,
    };
  }

  if (options.confirm === false) {
    assertLiveRenderConfirmed({
      tool: 'voice:render',
      confirm: false,
      env: options.env ?? process.env,
      estimate: estimateVoiceRenderCost({
        provider: 'openai',
        model: req.model,
        mode: 'single',
        textChars: req.spokenText.length,
        instructionsChars: req.instructions.length,
        itemCount: 1,
      }),
    });
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing OPENAI_API_KEY in .env or environment for --live rendering');
  }
  return executeOpenAiVoiceLive(
    req,
    outputPath,
    apiKey,
    options.fetchImpl ?? fetch,
    postProcessPass,
  );
}
