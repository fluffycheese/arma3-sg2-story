/**
 * OpenRouter openai/gpt-audio voice normalization, PCM-to-WAV wrapping, request builder, and live executor.
 */

import { detectAudioFormat } from '../music/audio-format.ts';
import {
  extractAudioFromOpenRouterResponse,
  extractAudioFromOpenRouterSseStream,
} from '../music/openrouter-response.ts';
import { OPENROUTER_CHAT_COMPLETIONS_URL } from '../music/types.ts';
import {
  formatPostProcessMetaFields,
  normalizeOutputPathExtension,
  postProcessVoiceAudioBuffer,
  writeDraftAudioAndQa,
} from './pacing.ts';
import { prepareDirectedSpeechInputs } from './phonetics.ts';
import {
  checkVoicePromptHygiene,
  normalizeVoiceFromMap,
  postJsonChecked,
  resolveProviderVoiceConfig,
  sanitizeErrorSnippet,
} from './shared.ts';
import {
  VALID_GPT_AUDIO_VOICES,
  type BuildOpenRouterVoiceRequestOptions,
  type BuiltOpenRouterVoiceRequest,
  type GptAudioVoice,
  type OpenRouterVoiceConfig,
  type RenderVoiceLiveResult,
  type VoicePostProcessPassOptions,
} from './types.ts';

export const DEFAULT_OPENROUTER_VOICE_MODEL = 'openai/gpt-audio';

const GPT_AUDIO_VOICE_MAP = new Map<string, GptAudioVoice>(
  VALID_GPT_AUDIO_VOICES.map((voice) => [voice.toLowerCase(), voice]),
);

/**
 * Normalizes and validates an OpenRouter gpt-audio voice name.
 */
export function normalizeGptAudioVoice(voice: string): GptAudioVoice {
  return normalizeVoiceFromMap(
    voice,
    GPT_AUDIO_VOICE_MAP,
    VALID_GPT_AUDIO_VOICES,
    'OpenRouter gpt-audio voice',
  );
}

/**
 * Resolves OpenRouter voice model and optional API key from repo-local .env and runtime env.
 * Requires OPENROUTER_API_KEY only when live=true.
 */
export function resolveOpenRouterVoiceConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): OpenRouterVoiceConfig {
  return resolveProviderVoiceConfig({
    rootDir: options?.rootDir,
    env: options?.env,
    model: options?.model,
    live: options?.live,
    envModelKey: 'OPENROUTER_VOICE_MODEL',
    defaultModel: DEFAULT_OPENROUTER_VOICE_MODEL,
    envApiKey: 'OPENROUTER_API_KEY',
  });
}

/**
 * Wraps raw signed 16-bit little-endian PCM bytes in a standard 44-byte RIFF/WAVE header.
 */
export function wrapPcm16LeToWav(
  pcmBuffer: Buffer,
  sampleRate = 24000,
  channels = 1,
): Buffer {
  if (!Buffer.isBuffer(pcmBuffer) || pcmBuffer.byteLength === 0) {
    throw new Error('Cannot wrap empty PCM16 buffer to WAV');
  }
  if (!Number.isInteger(sampleRate) || sampleRate <= 0) {
    throw new Error(`Invalid WAV sampleRate "${String(sampleRate)}": expected a positive integer`);
  }
  if (!Number.isInteger(channels) || channels <= 0) {
    throw new Error(`Invalid WAV channels "${String(channels)}": expected a positive integer`);
  }
  const bitsPerSample = 16;
  const blockAlign = channels * (bitsPerSample / 8);
  if (pcmBuffer.byteLength % blockAlign !== 0) {
    throw new Error(
      `Invalid PCM16 buffer length ${pcmBuffer.byteLength}: expected a multiple of blockAlign (${blockAlign} bytes)`,
    );
  }
  const byteRate = sampleRate * blockAlign;
  const dataBytes = pcmBuffer.byteLength;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataBytes, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataBytes, 40);

  return Buffer.concat([header, pcmBuffer]);
}

/**
 * Builds a stateless OpenRouter Chat Completions audio request targeting openai/gpt-audio (pcm16 SSE).
 */
export function buildOpenRouterVoiceRequest(
  options: BuildOpenRouterVoiceRequestOptions,
): BuiltOpenRouterVoiceRequest {
  const voice = normalizeGptAudioVoice(options.voice);
  const model = (options.model ?? DEFAULT_OPENROUTER_VOICE_MODEL).trim();
  if (!model) {
    throw new Error('OpenRouter voice model must be a non-empty string');
  }

  const prepared = prepareDirectedSpeechInputs(options);
  const systemPrompt = [
    'Perform ONLY the exact words inside <LINE>...</LINE> verbatim in spoken audio.',
    'Output zero greetings, zero commentary, zero explanations, and zero extra words.',
    'Sound like a real imperfect human talking in a 1997 military sci-fi drama: natural breath, authentic lived-in cadence, uneven conversational speed, and zero robotic, over-enunciated, announcer, or audiobook polish. Follow the exact accent, dialect, and contraction rules in Character & Delivery Direction.',
    '',
    'Character & Delivery Direction:',
    prepared.instructions,
  ].join('\n');

  const finalViolation = checkVoicePromptHygiene(systemPrompt);
  if (finalViolation) {
    throw new Error(finalViolation);
  }

  const payload = {
    model,
    stream: true,
    modalities: ['text', 'audio'],
    audio: {
      voice,
      format: 'pcm16',
    },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `<LINE>${prepared.spokenText}</LINE>` },
    ],
  };

  return {
    url: OPENROUTER_CHAT_COMPLETIONS_URL,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    model,
    voice,
    phoneticRegister: prepared.phoneticRegister,
    phoneticHint: prepared.phoneticHint,
    spokenText: prepared.spokenText,
    instructions: prepared.instructions,
    systemPrompt,
  };
}

export async function executeOpenRouterVoiceLive(
  req: BuiltOpenRouterVoiceRequest,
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
      'X-Title': 'Stargate SG-2 Voice Director',
    },
    req.body,
    apiKey,
    'OpenRouter voice',
    fetchImpl,
  );

  const rawBody = await response.text();
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  const isSse =
    contentType.includes('text/event-stream') || /^(:|data:)/m.test(rawBody.trimStart());

  let extracted;
  try {
    extracted = isSse
      ? extractAudioFromOpenRouterSseStream(rawBody)
      : extractAudioFromOpenRouterResponse(JSON.parse(rawBody) as unknown);
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(sanitizeErrorSnippet(rawMsg, apiKey));
  }

  let rawAudio: Buffer;
  if (extracted.audioBuffer) {
    rawAudio = extracted.audioBuffer;
  } else if (extracted.audioUrl) {
    const downloadResponse = await fetchImpl(extracted.audioUrl);
    if (!downloadResponse.ok) {
      throw new Error(
        `Failed downloading OpenRouter generated voice audio: HTTP ${downloadResponse.status}`,
      );
    }
    rawAudio = Buffer.from(await downloadResponse.arrayBuffer());
  } else {
    throw new Error('OpenRouter voice response missing audio data or URL');
  }

  if (rawAudio.byteLength === 0) {
    throw new Error('OpenRouter voice API returned empty audio payload (0 bytes)');
  }

  const detectedRaw = detectAudioFormat(rawAudio);
  const startsWithId3 =
    rawAudio.byteLength >= 3 &&
    rawAudio[0] === 0x49 &&
    rawAudio[1] === 0x44 &&
    rawAudio[2] === 0x33;
  const hasExplicitContainer =
    detectedRaw === 'wav' ||
    detectedRaw === 'ogg' ||
    detectedRaw === 'flac' ||
    startsWithId3;
  const wavBuffer = hasExplicitContainer ? rawAudio : wrapPcm16LeToWav(rawAudio, 24000, 1);
  const effectiveFormat = hasExplicitContainer ? detectedRaw : 'wav';
  const processed = postProcessVoiceAudioBuffer({
    audioBuffer: wavBuffer,
    detectedFormat: effectiveFormat,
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
    provider: 'openrouter',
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
    ...(extracted.assistantText ? { transcript: extracted.assistantText } : {}),
  };
}
