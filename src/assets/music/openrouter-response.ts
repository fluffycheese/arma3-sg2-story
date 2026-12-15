/**
 * Defensive audio and assistant text extraction from OpenRouter JSON and SSE responses (ADR-0010).
 */

import type { ExtractedOpenRouterAudio } from './types.ts';

function decodeAudioSourceValue(raw: unknown): { audioBuffer?: Buffer; audioUrl?: string } | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const dataUriMatch = trimmed.match(/^data:audio\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=\s]+)$/i);
  if (dataUriMatch) {
    const buf = Buffer.from(dataUriMatch[1].replace(/\s+/g, ''), 'base64');
    return buf.byteLength > 0 ? { audioBuffer: buf } : null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return { audioUrl: trimmed };
  }

  const compact = trimmed.replace(/\s+/g, '');
  if (/^[A-Za-z0-9+/=]+$/.test(compact)) {
    const buf = Buffer.from(compact, 'base64');
    return buf.byteLength > 0 ? { audioBuffer: buf } : null;
  }

  return null;
}

function extractAudioPartCandidates(rawPart: unknown): unknown[] | null {
  if (!rawPart || typeof rawPart !== 'object') return null;
  const part = rawPart as {
    type?: unknown;
    audio?: { data?: unknown; url?: unknown };
    input_audio?: { data?: unknown; url?: unknown };
    data?: unknown;
    audio_url?: unknown;
    url?: unknown;
  };
  if (
    part.type !== 'audio' &&
    part.type !== 'output_audio' &&
    part.type !== 'input_audio'
  ) {
    return null;
  }

  const audioUrlField =
    typeof part.audio_url === 'string'
      ? part.audio_url
      : (part.audio_url as { url?: unknown } | undefined)?.url;

  return [
    part.audio?.data,
    part.audio?.url,
    part.input_audio?.data,
    part.input_audio?.url,
    part.data,
    audioUrlField,
    part.url,
  ];
}

const INLINE_AUDIO_DATA_URI_GLOBAL_RE = /data:audio\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=]+)/gi;

function recordObservedKeys(container: unknown, targetSet: Set<string>): void {
  if (!container || typeof container !== 'object' || Array.isArray(container)) {
    return;
  }
  const record = container as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    targetSet.add(key);
    const val = record[key];
    if (key === 'audio' && val && typeof val === 'object' && !Array.isArray(val)) {
      for (const audioKey of Object.keys(val as Record<string, unknown>)) {
        targetSet.add(`audio.${audioKey}`);
      }
    }
  }
}

function collectSseAudioCandidate(
  raw: unknown,
  base64Chunks: string[],
  setAudioUrl: (url: string) => void,
): void {
  if (typeof raw !== 'string') return;
  const trimmed = raw.trim();
  if (!trimmed) return;

  if (/^https?:\/\//i.test(trimmed)) {
    setAudioUrl(trimmed);
    return;
  }

  const strippedPrefix = trimmed.replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, '');
  const compact = strippedPrefix.replace(/\s+/g, '');
  if (compact && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    base64Chunks.push(compact);
  }
}

interface SseChoiceContainer {
  audio?: { data?: unknown; url?: unknown; transcript?: unknown };
  content?: unknown;
}

/**
 * Defensively extracts audio buffer or downloadable URL and optional assistant text
 * from an OpenRouter response across non-streaming JSON shapes.
 */
export function extractAudioFromOpenRouterResponse(payload: unknown): ExtractedOpenRouterAudio {
  const root = payload as {
    error?: { message?: string };
    choices?: Array<{
      message?: SseChoiceContainer;
    }>;
  };

  if (root?.error?.message && (!root.choices || root.choices.length === 0)) {
    throw new Error(`OpenRouter response error: ${root.error.message}`);
  }

  const message = root?.choices?.[0]?.message;
  if (!message || typeof message !== 'object') {
    throw new Error('OpenRouter response missing choices[0].message');
  }

  const textSegments: string[] = [];
  if (typeof message.content === 'string') {
    const stripped = message.content
      .replace(/data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=\s]+/gi, '')
      .trim();
    if (stripped) {
      textSegments.push(stripped);
    }
  } else if (Array.isArray(message.content)) {
    for (const part of message.content) {
      if (part && typeof part === 'object') {
        const record = part as { type?: unknown; text?: unknown };
        if (record.type === 'text' && typeof record.text === 'string' && record.text.trim()) {
          textSegments.push(record.text.trim());
        }
      }
    }
  }
  if (textSegments.length === 0 && typeof message.audio?.transcript === 'string') {
    const transcript = message.audio.transcript.trim();
    if (transcript) {
      textSegments.push(transcript);
    }
  }
  const assistantText = textSegments.length > 0 ? textSegments.join('\n') : undefined;

  let extracted: { audioBuffer?: Buffer; audioUrl?: string } | null = null;

  // 1. choices[0].message.audio.data or .url
  if (message.audio && typeof message.audio === 'object') {
    extracted =
      decodeAudioSourceValue(message.audio.data) ?? decodeAudioSourceValue(message.audio.url);
  }

  // 2. choices[0].message.content array parts
  if (!extracted && Array.isArray(message.content)) {
    for (const rawPart of message.content) {
      const candidates = extractAudioPartCandidates(rawPart);
      if (!candidates) continue;
      for (const candidate of candidates) {
        const decoded = decodeAudioSourceValue(candidate);
        if (decoded) {
          extracted = decoded;
          break;
        }
      }
      if (extracted) break;
    }
  }

  // 3. choices[0].message.content string with embedded data:audio/...;base64,... URI
  if (!extracted && typeof message.content === 'string') {
    const inlineMatch = message.content.match(
      /data:audio\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=]+)/i,
    );
    if (inlineMatch) {
      const buf = Buffer.from(inlineMatch[1], 'base64');
      if (buf.byteLength > 0) {
        extracted = { audioBuffer: buf };
      }
    }
  }

  if (!extracted || (!extracted.audioBuffer && !extracted.audioUrl)) {
    throw new Error('OpenRouter response missing audio data or URL in choices[0].message');
  }

  return {
    ...(extracted.audioBuffer ? { audioBuffer: extracted.audioBuffer } : {}),
    ...(extracted.audioUrl ? { audioUrl: extracted.audioUrl } : {}),
    ...(assistantText ? { assistantText } : {}),
  };
}

/**
 * Extracts streamed audio buffer or URL and assistant text from an OpenRouter SSE response body.
 */
export function extractAudioFromOpenRouterSseStream(sseText: string): ExtractedOpenRouterAudio {
  const base64Chunks: string[] = [];
  const textChunks: string[] = [];
  let audioUrl: string | undefined;
  let chunkCount = 0;
  const observedDeltaKeys = new Set<string>();
  const observedMessageKeys = new Set<string>();

  const setAudioUrl = (url: string): void => {
    if (!audioUrl) {
      audioUrl = url;
    }
  };

  const extractFromContainer = (container: SseChoiceContainer): void => {
    if (typeof container.content === 'string') {
      for (const match of container.content.matchAll(INLINE_AUDIO_DATA_URI_GLOBAL_RE)) {
        if (match[1]) {
          base64Chunks.push(match[1]);
        }
      }
      const textOnly = container.content.replace(INLINE_AUDIO_DATA_URI_GLOBAL_RE, '');
      if (textOnly.length > 0) {
        textChunks.push(textOnly);
      }
    } else if (Array.isArray(container.content)) {
      for (const rawPart of container.content) {
        if (!rawPart || typeof rawPart !== 'object') continue;
        const record = rawPart as { type?: unknown; text?: unknown };
        if (record.type === 'text' && typeof record.text === 'string') {
          const textOnly = record.text.replace(INLINE_AUDIO_DATA_URI_GLOBAL_RE, '');
          if (textOnly.length > 0) {
            textChunks.push(textOnly);
          }
          continue;
        }
        const candidates = extractAudioPartCandidates(rawPart);
        if (candidates) {
          for (const candidate of candidates) {
            collectSseAudioCandidate(candidate, base64Chunks, setAudioUrl);
          }
        }
      }
    }

    if (container.audio && typeof container.audio === 'object') {
      if (typeof container.audio.transcript === 'string' && container.audio.transcript.length > 0) {
        textChunks.push(container.audio.transcript);
      }
      collectSseAudioCandidate(container.audio.data, base64Chunks, setAudioUrl);
      collectSseAudioCandidate(container.audio.url, base64Chunks, setAudioUrl);
    }
  };

  const lines = sseText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trimStart();
    if (line.trim().length === 0 || line.startsWith(':')) {
      continue;
    }
    if (!line.startsWith('data:')) {
      continue;
    }

    const afterPrefix = line.slice('data:'.length);
    const dataPayload = (afterPrefix.startsWith(' ') ? afterPrefix.slice(1) : afterPrefix).trim();
    if (!dataPayload) {
      continue;
    }
    if (dataPayload === '[DONE]') {
      break;
    }

    let chunk: {
      error?: { message?: string };
      choices?: Array<{
        delta?: SseChoiceContainer;
        message?: SseChoiceContainer;
      }>;
    };
    try {
      chunk = JSON.parse(dataPayload) as typeof chunk;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`OpenRouter SSE stream invalid JSON in chunk ${chunkCount + 1}: ${msg}`);
    }

    chunkCount += 1;

    if (chunk?.error?.message) {
      throw new Error(`OpenRouter stream error: ${chunk.error.message}`);
    }

    const choice = chunk?.choices?.[0];
    if (!choice || typeof choice !== 'object') {
      continue;
    }

    recordObservedKeys(choice.delta, observedDeltaKeys);
    recordObservedKeys(choice.message, observedMessageKeys);

    const hasDeltaKeys =
      Boolean(choice.delta) &&
      typeof choice.delta === 'object' &&
      Object.keys(choice.delta as object).length > 0;

    if (hasDeltaKeys && choice.delta) {
      extractFromContainer(choice.delta);
      if (
        choice.message &&
        typeof choice.message === 'object' &&
        choice.message.audio &&
        !choice.delta.audio
      ) {
        extractFromContainer({ audio: choice.message.audio });
      }
    } else if (choice.message && typeof choice.message === 'object') {
      extractFromContainer(choice.message);
    }
  }

  let audioBuffer: Buffer | undefined;
  if (base64Chunks.length > 0) {
    const hasNonFinalPadding = base64Chunks.slice(0, -1).some((c) => c.includes('='));
    const decoded = hasNonFinalPadding
      ? Buffer.concat(base64Chunks.map((c) => Buffer.from(c, 'base64')))
      : Buffer.from(base64Chunks.join(''), 'base64');
    if (decoded.byteLength > 0) {
      audioBuffer = decoded;
    }
  }

  if (!audioBuffer && !audioUrl) {
    const deltaKeys =
      observedDeltaKeys.size > 0 ? Array.from(observedDeltaKeys).join(', ') : '(none)';
    const messageKeys =
      observedMessageKeys.size > 0 ? Array.from(observedMessageKeys).join(', ') : '(none)';
    throw new Error(
      `OpenRouter SSE stream missing audio data or URL (chunks: ${chunkCount}, delta keys: [${deltaKeys}], message keys: [${messageKeys}])`,
    );
  }

  const joinedText = textChunks.join('').trim();
  const assistantText = joinedText.length > 0 ? joinedText : undefined;

  return {
    ...(audioBuffer ? { audioBuffer } : {}),
    ...(audioUrl ? { audioUrl } : {}),
    ...(assistantText ? { assistantText } : {}),
  };
}
