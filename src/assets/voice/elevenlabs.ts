/**
 * ElevenLabs Voice Design (eleven_ttv_v3) & TTS (eleven_v3) request builders,
 * format negotiation, PCM wrapping, and live executors.
 */

import path from 'node:path';
import { VALID_PACING_MODES, type PacingMode } from '../../schema/manifest.ts';
import { resolveDraftOutputPath } from '../render-art.ts';
import { detectAudioFormat } from '../music/audio-format.ts';
import { wrapPcm16LeToWav } from './gpt-audio.ts';
import {
  applyElevenLabsPacingTag,
  countSpokenWords,
  DEFAULT_ELEVENLABS_TTS_MODEL,
  formatPostProcessMetaFields,
  normalizeOutputPathExtension,
  postProcessVoiceAudioBuffer,
  validateElevenLabsVoiceSpeed,
  validateElevenLabsVoiceStability,
  validateElevenLabsVoiceTag,
  writeDraftAudioAndQa,
} from './pacing.ts';
import {
  buildPhoneticInstructionHint,
  renderSpokenInputText,
  resolvePhoneticRegister,
} from './phonetics.ts';
import {
  assertCleanVoiceText,
  assertValidOption,
  resolveProviderVoiceConfig,
  sanitizeErrorSnippet,
} from './shared.ts';
import type {
  BuildElevenLabsVoiceDesignRequestOptions,
  BuildElevenLabsVoiceRequestOptions,
  BuiltElevenLabsVoiceDesignRequest,
  BuiltElevenLabsVoiceRequest,
  ElevenLabsDictionaryLocator,
  ElevenLabsVoiceConfig,
  ElevenLabsVoiceDesignConfig,
  ElevenLabsVoicePreviewResult,
  RenderVoiceLiveResult,
  VoicePostProcessPassOptions,
  VoiceProvider,
} from './types.ts';

export const ELEVENLABS_VOICE_DESIGN_URL = 'https://api.elevenlabs.io/v1/text-to-voice/design';
export const ELEVENLABS_TEXT_TO_SPEECH_BASE_URL = 'https://api.elevenlabs.io/v1/text-to-speech';
export const DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL = 'eleven_ttv_v3';
export const DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY = 1.0;
export const DEFAULT_ELEVENLABS_VOICE_DESIGN_GUIDANCE_SCALE = 4.5;
export const ELEVENLABS_FORMAT_TIERS = ['pcm_24000', 'mp3_44100_192', 'mp3_44100_128'] as const;
export const MIN_ELEVENLABS_VOICE_DESCRIPTION_CHARS = 20;
export const MAX_ELEVENLABS_VOICE_DESCRIPTION_CHARS = 1000;
export const MIN_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS = 100;
export const MAX_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS = 1000;

const ELEVENLABS_OUTPUT_FORMAT_RE = /^[a-z0-9_]+$/i;
const ELEVENLABS_FORMAT_FALLBACK_RE = /(?:output_format|tier|plan|subscription|pcm)/i;

/**
 * Resolves ElevenLabs Voice Design model and optional API key from repo-local .env and runtime env.
 * Requires ELEVENLABS_API_KEY only when live=true.
 */
export function resolveElevenLabsVoiceDesignConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): ElevenLabsVoiceDesignConfig {
  return resolveProviderVoiceConfig({
    rootDir: options?.rootDir,
    env: options?.env,
    model: options?.model,
    live: options?.live,
    envModelKey: 'ELEVENLABS_VOICE_DESIGN_MODEL',
    defaultModel: DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL,
    envApiKey: 'ELEVENLABS_API_KEY',
  });
}

/**
 * Resolves ElevenLabs TTS model (eleven_v3) and optional API key from repo-local .env and runtime env.
 * Requires ELEVENLABS_API_KEY only when live=true.
 */
export function resolveElevenLabsVoiceConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): ElevenLabsVoiceConfig {
  return resolveProviderVoiceConfig({
    rootDir: options?.rootDir,
    env: options?.env,
    model: options?.model,
    live: options?.live,
    envModelKey: 'ELEVENLABS_TTS_MODEL',
    defaultModel: DEFAULT_ELEVENLABS_TTS_MODEL,
    envApiKey: 'ELEVENLABS_API_KEY',
  });
}

export function validateElevenLabsOutputFormat(outputFormat: string | undefined): string | undefined {
  if (outputFormat === undefined) return undefined;
  if (typeof outputFormat !== 'string' || !ELEVENLABS_OUTPUT_FORMAT_RE.test(outputFormat)) {
    throw new Error(
      `Invalid outputFormat "${String(outputFormat)}": expected a non-empty token matching ${ELEVENLABS_OUTPUT_FORMAT_RE.source}`,
    );
  }
  return outputFormat;
}

export function validateElevenLabsDesignQuality(rawQuality: number): number {
  if (
    typeof rawQuality !== 'number' ||
    !Number.isFinite(rawQuality) ||
    rawQuality < -1 ||
    rawQuality > 1
  ) {
    throw new Error(
      `Invalid ElevenLabs Voice Design quality "${String(rawQuality)}": expected a finite number between -1 and 1`,
    );
  }
  return rawQuality;
}

export function validateElevenLabsDesignGuidanceScale(rawGuidanceScale: number): number {
  if (
    typeof rawGuidanceScale !== 'number' ||
    !Number.isFinite(rawGuidanceScale) ||
    rawGuidanceScale < 0 ||
    rawGuidanceScale > 100
  ) {
    throw new Error(
      `Invalid ElevenLabs Voice Design guidanceScale "${String(rawGuidanceScale)}": expected a finite number between 0 and 100`,
    );
  }
  return rawGuidanceScale;
}

export function validateElevenLabsCliOptions(options: {
  provider: VoiceProvider;
  model?: string;
  outputFormat?: string;
  dictId?: string;
  dictVersion?: string;
  noDictionary?: boolean;
  stability?: number;
  speed?: number;
  voiceTag?: string;
}): void {
  const {
    provider,
    model,
    outputFormat,
    dictId,
    dictVersion,
    noDictionary,
    stability,
    speed,
    voiceTag,
  } = options;
  if (provider !== 'elevenlabs' && provider !== 'elevenlabs-design' && outputFormat !== undefined) {
    throw new Error(
      '--output-format is supported only for --provider elevenlabs or elevenlabs-design',
    );
  }
  if (
    provider !== 'elevenlabs' &&
    (dictId !== undefined || dictVersion !== undefined || noDictionary)
  ) {
    throw new Error(
      '--dict-id / --dict-version / --no-dictionary are supported only for --provider elevenlabs',
    );
  }
  if (provider !== 'elevenlabs' && stability !== undefined) {
    throw new Error('--stability is supported only for --provider elevenlabs');
  }
  if (provider !== 'elevenlabs' && speed !== undefined) {
    throw new Error('--speed is supported only for --provider elevenlabs');
  }
  if (provider !== 'elevenlabs' && voiceTag !== undefined) {
    throw new Error('--voice-tag is supported only for --provider elevenlabs');
  }
  if ((dictId !== undefined) !== (dictVersion !== undefined)) {
    throw new Error('Specify both --dict-id and --dict-version together');
  }
  if (dictId !== undefined && dictId.trim().length === 0) {
    throw new Error('Invalid --dict-id: must be non-empty');
  }
  if (dictVersion !== undefined && dictVersion.trim().length === 0) {
    throw new Error('Invalid --dict-version: must be non-empty');
  }
  if (noDictionary && (dictId !== undefined || dictVersion !== undefined)) {
    throw new Error('Specify either --no-dictionary or --dict-id/--dict-version, not both');
  }
  if (stability !== undefined) {
    validateElevenLabsVoiceStability(stability, model ?? DEFAULT_ELEVENLABS_TTS_MODEL);
  }
  if (speed !== undefined) {
    validateElevenLabsVoiceSpeed(speed, model ?? DEFAULT_ELEVENLABS_TTS_MODEL);
  }
  if (voiceTag !== undefined) {
    validateElevenLabsVoiceTag(voiceTag);
  }
}

/**
 * Builds a stateless ElevenLabs Voice Design API request (eleven_ttv_v3) with length, model-gated
 * quality, optional guidance_scale, output_format & hygiene validation.
 */
export function buildElevenLabsVoiceDesignRequest(
  options: BuildElevenLabsVoiceDesignRequestOptions,
): BuiltElevenLabsVoiceDesignRequest {
  const model = (options.model ?? DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL).trim();
  if (!model) {
    throw new Error('ElevenLabs Voice Design model must be a non-empty string');
  }

  let quality: number | undefined;
  if (model === 'eleven_ttv_v3') {
    if (options.quality !== undefined) {
      throw new Error(
        '--quality is only supported for model eleven_multilingual_ttv_v2, not eleven_ttv_v3',
      );
    }
  } else if (model === 'eleven_multilingual_ttv_v2') {
    quality = validateElevenLabsDesignQuality(
      options.quality ?? DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY,
    );
  } else if (options.quality !== undefined) {
    quality = validateElevenLabsDesignQuality(options.quality);
  }

  const guidanceScale =
    options.guidanceScale !== undefined
      ? validateElevenLabsDesignGuidanceScale(options.guidanceScale)
      : undefined;
  const explicitOutputFormat = options.outputFormat !== undefined;
  const outputFormat =
    validateElevenLabsOutputFormat(options.outputFormat) ?? ELEVENLABS_FORMAT_TIERS[0];

  const rawDescription =
    options.voiceDescription !== undefined ? options.voiceDescription : options.actorPrompt;
  const voiceDescription = assertCleanVoiceText(rawDescription, 'voiceDescription').trim();
  if (
    voiceDescription.length < MIN_ELEVENLABS_VOICE_DESCRIPTION_CHARS ||
    voiceDescription.length > MAX_ELEVENLABS_VOICE_DESCRIPTION_CHARS
  ) {
    throw new Error(
      `voiceDescription must be between ${MIN_ELEVENLABS_VOICE_DESCRIPTION_CHARS} and ${MAX_ELEVENLABS_VOICE_DESCRIPTION_CHARS} characters (got ${voiceDescription.length})`,
    );
  }

  const text = assertCleanVoiceText(options.text, 'text').trim();
  const phoneticRegister = resolvePhoneticRegister({
    voiceProfileId: options.voiceProfileId,
    cultureVoiceId: options.cultureVoiceId,
    explicitRegister: options.phoneticRegister,
  });
  const phoneticHint = buildPhoneticInstructionHint(text, phoneticRegister);
  const spokenText = renderSpokenInputText(text, phoneticRegister);

  if (
    spokenText.length < MIN_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS ||
    spokenText.length > MAX_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS
  ) {
    throw new Error(
      `ElevenLabs Voice Design spokenText must be between ${MIN_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS} and ${MAX_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS} characters (got ${spokenText.length})`,
    );
  }

  const payload = {
    voice_description: voiceDescription,
    model_id: model,
    text: spokenText,
    ...(quality !== undefined ? { quality } : {}),
    ...(guidanceScale !== undefined ? { guidance_scale: guidanceScale } : {}),
  };

  return {
    baseUrl: ELEVENLABS_VOICE_DESIGN_URL,
    url: `${ELEVENLABS_VOICE_DESIGN_URL}?output_format=${encodeURIComponent(outputFormat)}`,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    model,
    voiceDescription,
    ...(quality !== undefined ? { quality } : {}),
    ...(guidanceScale !== undefined ? { guidanceScale } : {}),
    outputFormat,
    explicitOutputFormat,
    phoneticRegister,
    phoneticHint,
    spokenText,
  };
}

function validateElevenLabsDictionaryLocators(
  rawLocators: readonly ElevenLabsDictionaryLocator[] | undefined,
): ElevenLabsDictionaryLocator[] | undefined {
  if (rawLocators === undefined) return undefined;
  if (!Array.isArray(rawLocators)) {
    throw new Error('pronunciationDictionaryLocators must be an array');
  }
  if (rawLocators.length === 0) {
    return undefined;
  }
  return rawLocators.map((loc, idx) => {
    if (!loc || typeof loc !== 'object' || Array.isArray(loc)) {
      throw new Error(`pronunciationDictionaryLocators[${idx}] must be an object`);
    }
    if (
      typeof loc.pronunciation_dictionary_id !== 'string' ||
      loc.pronunciation_dictionary_id.trim().length === 0
    ) {
      throw new Error(
        `pronunciationDictionaryLocators[${idx}].pronunciation_dictionary_id must be a non-empty string`,
      );
    }
    if (typeof loc.version_id !== 'string' || loc.version_id.trim().length === 0) {
      throw new Error(
        `pronunciationDictionaryLocators[${idx}].version_id must be a non-empty string`,
      );
    }
    return {
      pronunciation_dictionary_id: loc.pronunciation_dictionary_id.trim(),
      version_id: loc.version_id.trim(),
    };
  });
}

/**
 * Builds a stateless ElevenLabs TTS API request (eleven_v3) with pacing audio-tag injection,
 * optional IPA pronunciation dictionary locators (bypassing text respelling), and discrete stability.
 */
export function buildElevenLabsVoiceRequest(
  options: BuildElevenLabsVoiceRequestOptions,
): BuiltElevenLabsVoiceRequest {
  if (typeof options.voice !== 'string' || options.voice.trim().length === 0) {
    throw new Error('ElevenLabs voice ID (--voice) must be a non-empty string');
  }
  const voice = options.voice.trim();
  const model = (options.model ?? DEFAULT_ELEVENLABS_TTS_MODEL).trim();
  if (!model) {
    throw new Error('ElevenLabs TTS model must be a non-empty string');
  }
  const pacingMode = assertValidOption(
    options.pacingMode ?? 'standard_banter',
    VALID_PACING_MODES,
    'pacingMode',
  );
  const explicitOutputFormat = options.outputFormat !== undefined;
  const outputFormat =
    validateElevenLabsOutputFormat(options.outputFormat) ?? ELEVENLABS_FORMAT_TIERS[0];
  const stability =
    options.stability !== undefined
      ? validateElevenLabsVoiceStability(options.stability, model)
      : model === DEFAULT_ELEVENLABS_TTS_MODEL && pacingMode === 'high_octane'
        ? 0
        : undefined;
  const speed =
    options.speed !== undefined
      ? validateElevenLabsVoiceSpeed(options.speed, model)
      : undefined;
  const voiceTag =
    options.voiceTag !== undefined ? validateElevenLabsVoiceTag(options.voiceTag) : undefined;
  const pronunciationDictionaryLocators = validateElevenLabsDictionaryLocators(
    options.pronunciationDictionaryLocators,
  );

  if (options.actorPrompt !== undefined && options.actorPrompt.trim().length > 0) {
    assertCleanVoiceText(options.actorPrompt, 'actorPrompt');
  }
  if (options.toneInstruction !== undefined && options.toneInstruction.trim().length > 0) {
    assertCleanVoiceText(options.toneInstruction, 'toneInstruction');
  }

  const text = assertCleanVoiceText(options.text, 'text').trim();
  const phoneticRegister = resolvePhoneticRegister({
    voiceProfileId: options.voiceProfileId,
    cultureVoiceId: options.cultureVoiceId,
    explicitRegister: options.phoneticRegister,
  });
  const phoneticHint = buildPhoneticInstructionHint(text, phoneticRegister);
  // Keep clean canon spelling intact when ElevenLabs IPA dictionary locators are active.
  const baseSpokenText =
    pronunciationDictionaryLocators && pronunciationDictionaryLocators.length > 0
      ? text
      : renderSpokenInputText(text, phoneticRegister);
  const spokenText = applyElevenLabsPacingTag(baseSpokenText, pacingMode, model, voiceTag);

  const voiceSettings: { stability?: number; speed?: number } = {
    ...(stability !== undefined ? { stability } : {}),
    ...(speed !== undefined ? { speed } : {}),
  };
  const hasVoiceSettings = Object.keys(voiceSettings).length > 0;

  const baseUrl = `${ELEVENLABS_TEXT_TO_SPEECH_BASE_URL}/${encodeURIComponent(voice)}`;
  const payload = {
    text: spokenText,
    model_id: model,
    ...(pronunciationDictionaryLocators
      ? { pronunciation_dictionary_locators: pronunciationDictionaryLocators }
      : {}),
    ...(hasVoiceSettings ? { voice_settings: voiceSettings } : {}),
  };

  return {
    baseUrl,
    url: `${baseUrl}?output_format=${encodeURIComponent(outputFormat)}`,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    model,
    voice,
    pacingMode,
    outputFormat,
    explicitOutputFormat,
    phoneticRegister,
    phoneticHint,
    baseSpokenText,
    spokenText,
    ...(pronunciationDictionaryLocators ? { pronunciationDictionaryLocators } : {}),
    ...(stability !== undefined ? { stability } : {}),
    ...(speed !== undefined ? { speed } : {}),
    ...(voiceTag !== undefined ? { voiceTag } : {}),
  };
}

function parsePcmSampleRate(outputFormat: string): number {
  const match = outputFormat.match(/^pcm_(\d+)/i);
  if (!match) return 24000;
  const parsed = Number(match[1]);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 24000;
}

function normalizeElevenLabsAudioBuffer(
  rawBuf: Buffer,
  outputFormat: string,
): { buffer: Buffer; detectedFormat: 'wav' | 'mp3' } {
  let detected = detectAudioFormat(rawBuf);
  let buffer = rawBuf;
  const startsWithId3 =
    rawBuf.byteLength >= 3 && rawBuf[0] === 0x49 && rawBuf[1] === 0x44 && rawBuf[2] === 0x33;
  if (/^pcm_/i.test(outputFormat) && detected !== 'wav' && !startsWithId3) {
    const sampleRate = parsePcmSampleRate(outputFormat);
    buffer = wrapPcm16LeToWav(rawBuf, sampleRate, 1);
    detected = 'wav';
  }
  if (detected !== 'wav' && detected !== 'mp3') {
    throw new Error(
      `ElevenLabs returned unrecognized audio container for output_format "${outputFormat}" (detected="${detected}")`,
    );
  }
  return { buffer, detectedFormat: detected };
}

export function buildElevenLabsPreviewOutName(
  outName: string,
  previewIndex: number,
  detectedFormat?: 'wav' | 'mp3',
): string {
  const ext = path.posix.extname(outName);
  const stem = ext ? outName.slice(0, -ext.length) : outName;
  const targetExt = detectedFormat ? (detectedFormat === 'wav' ? '.wav' : '.mp3') : ext || '.mp3';
  return `${stem}_p${previewIndex}${targetExt}`;
}

interface RawElevenLabsPreview {
  audio_base_64?: unknown;
  generated_voice_id?: unknown;
  media_type?: unknown;
  duration_secs?: unknown;
}

async function fetchElevenLabsWithFormatNegotiation(options: {
  baseUrl: string;
  candidateFormats: readonly string[];
  apiKey: string;
  body: string;
  accept: string;
  providerLabel: string;
  fetchImpl: typeof fetch;
}): Promise<{ response: Response; outputFormat: string; endpoint: string }> {
  const { baseUrl, candidateFormats, apiKey, body, accept, providerLabel, fetchImpl } = options;

  for (let i = 0; i < candidateFormats.length; i += 1) {
    const format = candidateFormats[i];
    const endpoint = `${baseUrl}?output_format=${encodeURIComponent(format)}`;
    let response: Response;
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: accept,
        },
        body,
      });
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      throw new Error(`${providerLabel} request failed: ${sanitizeErrorSnippet(rawMsg, apiKey)}`);
    }

    if (response.ok) {
      return { response, outputFormat: format, endpoint };
    }

    const errText = await response.text().catch(() => '');
    const hasNextTier = i < candidateFormats.length - 1;
    const shouldFallback =
      hasNextTier &&
      (response.status === 400 || response.status === 403) &&
      ELEVENLABS_FORMAT_FALLBACK_RE.test(errText);

    if (shouldFallback) {
      continue;
    }

    const snippet = sanitizeErrorSnippet(errText, apiKey);
    throw new Error(
      `${providerLabel} API failed: HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
    );
  }

  throw new Error(`${providerLabel} API failed: no output formats succeeded`);
}

export async function executeElevenLabsVoiceDesignLive(
  req: BuiltElevenLabsVoiceDesignRequest,
  vaultDir: string,
  outName: string,
  voiceOpt: string | undefined,
  pacingMode: PacingMode | undefined,
  apiKey: string,
  fetchImpl: typeof fetch,
  postProcess?: VoicePostProcessPassOptions,
): Promise<RenderVoiceLiveResult> {
  const candidateFormats = req.explicitOutputFormat
    ? [req.outputFormat]
    : [...ELEVENLABS_FORMAT_TIERS];
  const {
    response,
    outputFormat: negotiatedFormat,
    endpoint,
  } = await fetchElevenLabsWithFormatNegotiation({
    baseUrl: req.baseUrl,
    candidateFormats,
    apiKey,
    body: req.body,
    accept: 'application/json',
    providerLabel: 'ElevenLabs Voice Design',
    fetchImpl,
  });

  let payload: { previews?: RawElevenLabsPreview[] };
  try {
    payload = (await response.json()) as { previews?: RawElevenLabsPreview[] };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `ElevenLabs Voice Design API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    !Array.isArray(payload.previews) ||
    payload.previews.length === 0
  ) {
    throw new Error('ElevenLabs Voice Design API response missing non-empty "previews" array');
  }

  const wordCount = countSpokenWords(req.spokenText);
  const previews: ElevenLabsVoicePreviewResult[] = [];
  let appliedFilters: string[] = [];
  for (let i = 0; i < payload.previews.length; i += 1) {
    const item = payload.previews[i];
    const previewIndex = i + 1;
    if (!item || typeof item !== 'object') {
      throw new Error(`ElevenLabs Voice Design preview ${previewIndex} must be an object`);
    }
    if (typeof item.audio_base_64 !== 'string' || item.audio_base_64.trim().length === 0) {
      throw new Error(
        `ElevenLabs Voice Design preview ${previewIndex} missing non-empty audio_base_64`,
      );
    }
    if (
      typeof item.generated_voice_id !== 'string' ||
      item.generated_voice_id.trim().length === 0
    ) {
      throw new Error(
        `ElevenLabs Voice Design preview ${previewIndex} missing non-empty generated_voice_id`,
      );
    }

    const strippedB64 = item.audio_base_64
      .replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, '')
      .replace(/\s+/g, '');
    const rawBuf = Buffer.from(strippedB64, 'base64');
    if (rawBuf.byteLength === 0) {
      throw new Error(`ElevenLabs Voice Design preview ${previewIndex} decoded to 0 bytes`);
    }

    const normalized = normalizeElevenLabsAudioBuffer(rawBuf, negotiatedFormat);
    const processed = postProcessVoiceAudioBuffer({
      audioBuffer: normalized.buffer,
      detectedFormat: normalized.detectedFormat,
      tempo: postProcess?.tempo,
      maxPauseSec: postProcess?.maxPauseSec,
      env: postProcess?.env,
      execFfmpegImpl: postProcess?.execFfmpegImpl,
    });
    appliedFilters = processed.filtersApplied;
    const finalFormat = processed.detectedFormat as 'wav' | 'mp3';
    const previewRelOut = buildElevenLabsPreviewOutName(outName, previewIndex, finalFormat);
    const previewOutputPath = resolveDraftOutputPath(vaultDir, previewRelOut);
    const { sha256, bytes, qa } = writeDraftAudioAndQa(previewOutputPath, processed.buffer, {
      allowLongPreview: true,
      wordCount,
      ...(pacingMode !== undefined ? { pacingMode } : {}),
    });

    previews.push({
      previewIndex,
      generatedVoiceId: item.generated_voice_id.trim(),
      outputPath: previewOutputPath,
      sha256,
      bytes,
      detectedFormat: finalFormat,
      qa,
    });
  }

  const primary = previews[0];
  return {
    mode: 'live',
    written: true,
    provider: 'elevenlabs-design',
    ...(voiceOpt ? { voice: voiceOpt } : {}),
    model: req.model,
    endpoint,
    phoneticRegister: req.phoneticRegister,
    phoneticHint: req.phoneticHint,
    spokenText: req.spokenText,
    ...(pacingMode !== undefined ? { pacingMode } : {}),
    outputFormat: negotiatedFormat,
    ...formatPostProcessMetaFields(postProcess?.tempo, postProcess?.maxPauseSec, appliedFilters),
    detectedFormat: primary.detectedFormat,
    instructionsChars: req.voiceDescription.length,
    textChars: req.spokenText.length,
    outputPath: primary.outputPath,
    sha256: primary.sha256,
    bytes: primary.bytes,
    qa: primary.qa,
    previews,
  };
}

export async function executeElevenLabsVoiceLive(
  req: BuiltElevenLabsVoiceRequest,
  vaultDir: string,
  outName: string,
  apiKey: string,
  fetchImpl: typeof fetch,
  postProcess?: VoicePostProcessPassOptions,
): Promise<RenderVoiceLiveResult> {
  const candidateFormats = req.explicitOutputFormat
    ? [req.outputFormat]
    : [...ELEVENLABS_FORMAT_TIERS];
  const {
    response,
    outputFormat: negotiatedFormat,
    endpoint,
  } = await fetchElevenLabsWithFormatNegotiation({
    baseUrl: req.baseUrl,
    candidateFormats,
    apiKey,
    body: req.body,
    accept: 'audio/mpeg, audio/wav, audio/*, application/json',
    providerLabel: 'ElevenLabs voice',
    fetchImpl,
  });

  const rawAudio = Buffer.from(await response.arrayBuffer());
  if (rawAudio.byteLength === 0) {
    throw new Error('ElevenLabs voice API returned empty audio payload (0 bytes)');
  }

  const normalized = normalizeElevenLabsAudioBuffer(rawAudio, negotiatedFormat);
  const processed = postProcessVoiceAudioBuffer({
    audioBuffer: normalized.buffer,
    detectedFormat: normalized.detectedFormat,
    tempo: postProcess?.tempo,
    maxPauseSec: postProcess?.maxPauseSec,
    env: postProcess?.env,
    execFfmpegImpl: postProcess?.execFfmpegImpl,
  });
  const finalFormat = processed.detectedFormat as 'wav' | 'mp3';
  const normalizedRelOut = normalizeOutputPathExtension(outName, finalFormat);
  const finalOutputPath = resolveDraftOutputPath(vaultDir, normalizedRelOut);
  const { sha256, bytes, qa } = writeDraftAudioAndQa(finalOutputPath, processed.buffer, {
    wordCount: countSpokenWords(req.baseSpokenText),
    pacingMode: req.pacingMode,
  });

  return {
    mode: 'live',
    written: true,
    provider: 'elevenlabs',
    voice: req.voice,
    model: req.model,
    endpoint,
    phoneticRegister: req.phoneticRegister,
    phoneticHint: req.phoneticHint,
    spokenText: req.spokenText,
    pacingMode: req.pacingMode,
    outputFormat: negotiatedFormat,
    ...(req.pronunciationDictionaryLocators
      ? { pronunciationDictionaryLocators: req.pronunciationDictionaryLocators }
      : {}),
    ...(req.stability !== undefined ? { stability: req.stability } : {}),
    ...(req.speed !== undefined ? { speed: req.speed } : {}),
    ...(req.voiceTag !== undefined ? { voiceTag: req.voiceTag } : {}),
    ...formatPostProcessMetaFields(
      postProcess?.tempo,
      postProcess?.maxPauseSec,
      processed.filtersApplied,
    ),
    detectedFormat: finalFormat,
    instructionsChars: 0,
    textChars: req.spokenText.length,
    outputPath: finalOutputPath,
    sha256,
    bytes,
    qa,
  };
}
