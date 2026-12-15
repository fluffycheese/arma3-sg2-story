/**
 * OpenAI TTS voice normalization, config resolution, request builder, and live executor.
 */

import { detectAudioFormat } from '../music/audio-format.ts';
import {
  formatPostProcessMetaFields,
  normalizeOutputPathExtension,
  postProcessVoiceAudioBuffer,
  writeDraftAudioAndQa,
} from './pacing.ts';
import { prepareDirectedSpeechInputs } from './phonetics.ts';
import {
  normalizeVoiceFromMap,
  postJsonChecked,
  resolveProviderVoiceConfig,
} from './shared.ts';
import {
  VALID_OPENAI_VOICES,
  type BuildOpenAiVoiceRequestOptions,
  type BuiltOpenAiVoiceRequest,
  type OpenAiVoice,
  type OpenAiVoiceConfig,
  type RenderVoiceLiveResult,
  type VoicePostProcessPassOptions,
} from './types.ts';

export const OPENAI_SPEECH_URL = 'https://api.openai.com/v1/audio/speech';
export const DEFAULT_OPENAI_TTS_MODEL = 'gpt-4o-mini-tts';

const OPENAI_VOICE_MAP = new Map<string, OpenAiVoice>(
  VALID_OPENAI_VOICES.map((voice) => [voice.toLowerCase(), voice]),
);

/**
 * Normalizes and validates an OpenAI TTS voice name.
 */
export function normalizeOpenAiVoice(voice: string): OpenAiVoice {
  return normalizeVoiceFromMap(voice, OPENAI_VOICE_MAP, VALID_OPENAI_VOICES, 'OpenAI voice');
}

/**
 * Resolves OpenAI TTS model and optional API key from repo-local .env and runtime env.
 * Requires OPENAI_API_KEY only when live=true.
 */
export function resolveOpenAiVoiceConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): OpenAiVoiceConfig {
  return resolveProviderVoiceConfig({
    rootDir: options?.rootDir,
    env: options?.env,
    model: options?.model,
    live: options?.live,
    envModelKey: 'OPENAI_TTS_MODEL',
    defaultModel: DEFAULT_OPENAI_TTS_MODEL,
    envApiKey: 'OPENAI_API_KEY',
  });
}

/**
 * Builds a stateless OpenAI Audio Speech API request targeting WAV output.
 */
export function buildOpenAiVoiceRequest(
  options: BuildOpenAiVoiceRequestOptions,
): BuiltOpenAiVoiceRequest {
  const voice = normalizeOpenAiVoice(options.voice);
  const model = (options.model ?? DEFAULT_OPENAI_TTS_MODEL).trim();
  if (!model) {
    throw new Error('OpenAI TTS model must be a non-empty string');
  }

  const prepared = prepareDirectedSpeechInputs(options);

  const payload = {
    model,
    voice,
    input: prepared.spokenText,
    instructions: prepared.instructions,
    response_format: 'wav',
  };

  return {
    url: OPENAI_SPEECH_URL,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    model,
    voice,
    phoneticRegister: prepared.phoneticRegister,
    phoneticHint: prepared.phoneticHint,
    spokenText: prepared.spokenText,
    instructions: prepared.instructions,
  };
}

export async function executeOpenAiVoiceLive(
  req: BuiltOpenAiVoiceRequest,
  outputPath: string,
  apiKey: string,
  fetchImpl: typeof fetch,
  postProcess?: VoicePostProcessPassOptions,
): Promise<RenderVoiceLiveResult> {
  const response = await postJsonChecked(
    req.url,
    {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    req.body,
    apiKey,
    'OpenAI voice',
    fetchImpl,
  );

  const wavBuffer = Buffer.from(await response.arrayBuffer());
  if (wavBuffer.byteLength === 0) {
    throw new Error('OpenAI voice API returned empty audio payload (0 bytes)');
  }

  const detectedRaw = detectAudioFormat(wavBuffer);
  const processed = postProcessVoiceAudioBuffer({
    audioBuffer: wavBuffer,
    detectedFormat: detectedRaw === 'unknown' ? 'wav' : detectedRaw,
    tempo: postProcess?.tempo,
    maxPauseSec: postProcess?.maxPauseSec,
    env: postProcess?.env,
    execFfmpegImpl: postProcess?.execFfmpegImpl,
  });
  const finalOutputPath =
    processed.filtersApplied.length > 0
      ? normalizeOutputPathExtension(outputPath, 'wav')
      : outputPath;
  const { sha256, bytes, qa } = writeDraftAudioAndQa(finalOutputPath, processed.buffer);

  return {
    mode: 'live',
    written: true,
    provider: 'openai',
    voice: req.voice,
    model: req.model,
    endpoint: req.url,
    phoneticRegister: req.phoneticRegister,
    phoneticHint: req.phoneticHint,
    spokenText: req.spokenText,
    ...formatPostProcessMetaFields(
      postProcess?.tempo,
      postProcess?.maxPauseSec,
      processed.filtersApplied,
    ),
    instructionsChars: req.instructions.length,
    textChars: req.spokenText.length,
    outputPath: finalOutputPath,
    sha256,
    bytes,
    qa,
  };
}
