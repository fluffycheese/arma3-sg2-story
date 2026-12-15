/**
 * ElevenLabs Voice Lab slot management: save designed voice, delete voice,
 * and import voices from the Shared Voice Library.
 */

import { resolveElevenLabsVoiceConfig } from './elevenlabs.ts';
import {
  assertCleanVoiceText,
  assertSafeSlug,
  postJsonChecked,
  requestJsonChecked,
  sanitizeErrorSnippet,
} from './shared.ts';

export const ELEVENLABS_SAVE_VOICE_URL = 'https://api.elevenlabs.io/v1/text-to-voice';
export const ELEVENLABS_VOICES_BASE_URL = 'https://api.elevenlabs.io/v1/voices';
export const ELEVENLABS_SHARED_VOICES_URL = 'https://api.elevenlabs.io/v1/shared-voices';
export const ELEVENLABS_ADD_SHARED_VOICE_BASE_URL = 'https://api.elevenlabs.io/v1/voices/add';

export interface SaveElevenLabsVoiceOptions {
  generatedVoiceId: string;
  voiceName: string;
  voiceDescription: string;
  live?: boolean;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface SaveElevenLabsVoiceDryRunResult {
  mode: 'dry-run';
  saved: false;
  provider: 'elevenlabs';
  endpoint: string;
  generatedVoiceId: string;
  voiceName: string;
  voiceDescriptionChars: number;
}

export interface SaveElevenLabsVoiceLiveResult {
  mode: 'live';
  saved: true;
  provider: 'elevenlabs';
  endpoint: string;
  generatedVoiceId: string;
  voiceId: string;
  name: string;
}

export type SaveElevenLabsVoiceResult =
  | SaveElevenLabsVoiceDryRunResult
  | SaveElevenLabsVoiceLiveResult;

export interface DeleteElevenLabsVoiceOptions {
  voiceId: string;
  live?: boolean;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface DeleteElevenLabsVoiceDryRunResult {
  mode: 'dry-run';
  deleted: false;
  provider: 'elevenlabs';
  endpoint: string;
  voiceId: string;
}

export interface DeleteElevenLabsVoiceLiveResult {
  mode: 'live';
  deleted: true;
  provider: 'elevenlabs';
  endpoint: string;
  voiceId: string;
  status: string;
}

export type DeleteElevenLabsVoiceResult =
  | DeleteElevenLabsVoiceDryRunResult
  | DeleteElevenLabsVoiceLiveResult;

export interface AddElevenLabsSharedVoiceOptions {
  voiceId: string;
  voiceName: string;
  publicOwnerId?: string;
  live?: boolean;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface AddElevenLabsSharedVoiceDryRunResult {
  mode: 'dry-run';
  added: false;
  provider: 'elevenlabs';
  sharedVoiceId: string;
  publicOwnerId: string | null;
  name: string;
  lookupEndpoint: string;
  addEndpoint: string;
}

export interface AddElevenLabsSharedVoiceLiveResult {
  mode: 'live';
  added: true;
  provider: 'elevenlabs';
  sharedVoiceId: string;
  publicOwnerId: string;
  voiceId: string;
  name: string;
}

export type AddElevenLabsSharedVoiceResult =
  | AddElevenLabsSharedVoiceDryRunResult
  | AddElevenLabsSharedVoiceLiveResult;

async function parseJsonSafe<T>(
  response: Response,
  apiKey: string,
  label: string,
): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(`${label} API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`);
  }
}

/**
 * Promotes an ElevenLabs Voice Design preview (generated_voice_id) into a persistent voice
 * via POST https://api.elevenlabs.io/v1/text-to-voice. Defaults to live=false (dry-run).
 */
export async function saveElevenLabsDesignedVoice(
  options: SaveElevenLabsVoiceOptions,
): Promise<SaveElevenLabsVoiceResult> {
  if (typeof options.generatedVoiceId !== 'string' || options.generatedVoiceId.trim().length === 0) {
    throw new Error('generatedVoiceId must be a non-empty string');
  }
  const generatedVoiceId = options.generatedVoiceId.trim();
  const voiceName = assertCleanVoiceText(options.voiceName, 'voiceName').trim();
  const voiceDescription = assertCleanVoiceText(
    options.voiceDescription,
    'voiceDescription',
  ).trim();

  const rootDir = options.rootDir ?? process.cwd();
  const live = Boolean(options.live);
  const config = resolveElevenLabsVoiceConfig({
    rootDir,
    env: options.env,
    live,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      saved: false,
      provider: 'elevenlabs',
      endpoint: ELEVENLABS_SAVE_VOICE_URL,
      generatedVoiceId,
      voiceName,
      voiceDescriptionChars: voiceDescription.length,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }

  const response = await postJsonChecked(
    ELEVENLABS_SAVE_VOICE_URL,
    {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    JSON.stringify({
      voice_name: voiceName,
      voice_description: voiceDescription,
      generated_voice_id: generatedVoiceId,
    }),
    apiKey,
    'ElevenLabs Voice Save',
    options.fetchImpl ?? fetch,
  );

  const data = await parseJsonSafe<{ voice_id?: unknown; name?: unknown }>(
    response,
    apiKey,
    'ElevenLabs Voice Save',
  );
  if (!data || typeof data.voice_id !== 'string' || data.voice_id.trim().length === 0) {
    throw new Error('ElevenLabs Voice Save API response missing non-empty "voice_id"');
  }

  const savedName =
    typeof data.name === 'string' && data.name.trim().length > 0 ? data.name.trim() : voiceName;

  return {
    mode: 'live',
    saved: true,
    provider: 'elevenlabs',
    endpoint: ELEVENLABS_SAVE_VOICE_URL,
    generatedVoiceId,
    voiceId: data.voice_id.trim(),
    name: savedName,
  };
}

/**
 * Deletes an ElevenLabs voice by ID via DELETE https://api.elevenlabs.io/v1/voices/{voiceId}.
 * Defaults to live=false (credential-free dry-run with zero network calls).
 */
export async function deleteElevenLabsVoice(
  options: DeleteElevenLabsVoiceOptions,
): Promise<DeleteElevenLabsVoiceResult> {
  if (typeof options.voiceId !== 'string' || options.voiceId.trim().length === 0) {
    throw new Error('voiceId must be a non-empty string');
  }
  const voiceId = options.voiceId.trim();
  const endpoint = `${ELEVENLABS_VOICES_BASE_URL}/${encodeURIComponent(voiceId)}`;

  const rootDir = options.rootDir ?? process.cwd();
  const live = Boolean(options.live);
  const config = resolveElevenLabsVoiceConfig({
    rootDir,
    env: options.env,
    live,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      deleted: false,
      provider: 'elevenlabs',
      endpoint,
      voiceId,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }

  const response = await requestJsonChecked(
    'DELETE',
    endpoint,
    {
      'xi-api-key': apiKey,
      Accept: 'application/json',
    },
    undefined,
    apiKey,
    'ElevenLabs Voice Delete',
    options.fetchImpl ?? fetch,
  );

  let status = 'ok';
  const rawBody = await response.text();
  if (rawBody.trim().length > 0) {
    let data: { status?: unknown };
    try {
      data = JSON.parse(rawBody) as { status?: unknown };
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      throw new Error(
        `ElevenLabs Voice Delete API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
      );
    }
    if (data && typeof data.status === 'string' && data.status.trim().length > 0) {
      status = data.status.trim();
    }
  }

  return {
    mode: 'live',
    deleted: true,
    provider: 'elevenlabs',
    endpoint,
    voiceId,
    status,
  };
}

/**
 * Imports a public voice from the ElevenLabs Shared Voice Library into the user's account via
 * optional GET /v1/shared-voices?search=<voiceId> lookup + POST /v1/voices/add/{owner}/{voiceId}.
 * Defaults to live=false (credential-free dry-run with zero network calls).
 */
export async function addElevenLabsSharedVoice(
  options: AddElevenLabsSharedVoiceOptions,
): Promise<AddElevenLabsSharedVoiceResult> {
  const voiceId = typeof options.voiceId === 'string' ? options.voiceId.trim() : '';
  assertSafeSlug(voiceId, 'voiceId');

  const voiceName = assertCleanVoiceText(options.voiceName, 'voiceName').trim();
  const publicOwnerId =
    options.publicOwnerId !== undefined
      ? assertSafeSlug(
          typeof options.publicOwnerId === 'string'
            ? options.publicOwnerId.trim()
            : options.publicOwnerId,
          'publicOwnerId',
        )
      : undefined;

  const lookupEndpoint = `${ELEVENLABS_SHARED_VOICES_URL}?search=${encodeURIComponent(voiceId)}`;
  const addEndpoint = publicOwnerId
    ? `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/${encodeURIComponent(publicOwnerId)}/${encodeURIComponent(voiceId)}`
    : `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/{publicOwnerId}/${encodeURIComponent(voiceId)}`;

  const rootDir = options.rootDir ?? process.cwd();
  const live = Boolean(options.live);
  const config = resolveElevenLabsVoiceConfig({
    rootDir,
    env: options.env,
    live,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      added: false,
      provider: 'elevenlabs',
      sharedVoiceId: voiceId,
      publicOwnerId: publicOwnerId ?? null,
      name: voiceName,
      lookupEndpoint,
      addEndpoint,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }
  const fetchImpl = options.fetchImpl ?? fetch;

  let resolvedOwnerId = publicOwnerId;
  if (!resolvedOwnerId) {
    const searchRes = await requestJsonChecked(
      'GET',
      lookupEndpoint,
      {
        'xi-api-key': apiKey,
        Accept: 'application/json',
      },
      undefined,
      apiKey,
      'ElevenLabs Shared Voices',
      fetchImpl,
    );

    const searchData = await parseJsonSafe<{ voices?: unknown }>(
      searchRes,
      apiKey,
      'ElevenLabs Shared Voices',
    );
    if (!searchData || typeof searchData !== 'object' || !Array.isArray(searchData.voices)) {
      throw new Error('ElevenLabs Shared Voices API response missing "voices" array');
    }

    const matched = searchData.voices.find(
      (entry) =>
        entry &&
        typeof entry === 'object' &&
        (entry as Record<string, unknown>).voice_id === voiceId,
    ) as Record<string, unknown> | undefined;

    if (
      !matched ||
      typeof matched.public_owner_id !== 'string' ||
      matched.public_owner_id.trim().length === 0
    ) {
      throw new Error(
        `ElevenLabs shared voice "${voiceId}" not found or missing public_owner_id`,
      );
    }
    resolvedOwnerId = matched.public_owner_id.trim();
  }

  const resolvedAddEndpoint = `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/${encodeURIComponent(resolvedOwnerId)}/${encodeURIComponent(voiceId)}`;
  const addRes = await postJsonChecked(
    resolvedAddEndpoint,
    {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    JSON.stringify({ new_name: voiceName }),
    apiKey,
    'ElevenLabs Add Shared Voice',
    fetchImpl,
  );

  const respJson = await parseJsonSafe<{ voice_id?: unknown }>(
    addRes,
    apiKey,
    'ElevenLabs Add Shared Voice',
  );
  if (!respJson || typeof respJson.voice_id !== 'string' || respJson.voice_id.trim().length === 0) {
    throw new Error('ElevenLabs Add Shared Voice API response missing non-empty "voice_id"');
  }

  return {
    mode: 'live',
    added: true,
    provider: 'elevenlabs',
    sharedVoiceId: voiceId,
    publicOwnerId: resolvedOwnerId,
    voiceId: respJson.voice_id.trim(),
    name: voiceName,
  };
}
