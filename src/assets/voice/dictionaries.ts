/**
 * ElevenLabs Pronunciation Dictionary builders, registry auto-discovery,
 * and remote dictionary sync (--sync-dictionaries).
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ELEVENLABS_DICTIONARY_DESCRIPTIONS,
  ELEVENLABS_DICTIONARY_NAMES,
  ELEVENLABS_DICTIONARY_REGISTER_ORDER,
  ELEVENLABS_REGISTER_ALIAS_ENTRIES,
  ELEVENLABS_SHARED_DICTIONARY_RULES,
  VALID_PHONETIC_REGISTERS,
  type ElevenLabsDictionaryAliasRule,
  type ElevenLabsDictionaryRule,
  type PhoneticRegister,
} from '../../cast/phonetics.ts';
import { resolveDraftOutputPath } from '../render-art.ts';
import { DEFAULT_VAULT_DIR } from '../vault.ts';
import { resolveElevenLabsVoiceConfig } from './elevenlabs.ts';
import { assertValidOption, requestJsonChecked, sanitizeErrorSnippet } from './shared.ts';
import type {
  ElevenLabsDictionariesRegistry,
  ElevenLabsDictionaryLocator,
} from './types.ts';

export const ELEVENLABS_DICTIONARIES_URL =
  'https://api.elevenlabs.io/v1/pronunciation-dictionaries';
export const ELEVENLABS_ADD_DICTIONARY_URL =
  'https://api.elevenlabs.io/v1/pronunciation-dictionaries/add-from-rules';
export const DEFAULT_ELEVENLABS_DICTIONARIES_PATH = 'elevenlabs-dictionaries.json';

export interface ElevenLabsDictionaryPlannedPayload {
  register: PhoneticRegister;
  name: string;
  description: string;
  rules: ElevenLabsDictionaryRule[];
}

export interface SyncElevenLabsDictionariesOptions {
  live?: boolean;
  outPath?: string;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface SyncElevenLabsDictionariesDryRunResult {
  mode: 'dry-run';
  synced: false;
  provider: 'elevenlabs';
  listEndpoint: string;
  createEndpoint: string;
  outputPath: string;
  payloads: ElevenLabsDictionaryPlannedPayload[];
}

export interface SyncElevenLabsDictionariesLiveResult {
  mode: 'live';
  synced: true;
  provider: 'elevenlabs';
  listEndpoint: string;
  createEndpoint: string;
  outputPath: string;
  dictionaries: ElevenLabsDictionariesRegistry;
  actions: Record<PhoneticRegister, 'updated' | 'created'>;
}

export type SyncElevenLabsDictionariesResult =
  | SyncElevenLabsDictionariesDryRunResult
  | SyncElevenLabsDictionariesLiveResult;

/**
 * Builds clean ElevenLabs alias pronunciation dictionary rules
 * for the target SG-2 phonetic register with zero unverified extra keys.
 */
export function buildSg2PronunciationDictionaryRules(
  register: PhoneticRegister,
): ElevenLabsDictionaryAliasRule[] {
  const validated = assertValidOption(register, VALID_PHONETIC_REGISTERS, 'phoneticRegister');
  const shared = ELEVENLABS_SHARED_DICTIONARY_RULES.map((rule) => ({ ...rule }));
  const registerRules: ElevenLabsDictionaryAliasRule[] = ELEVENLABS_REGISTER_ALIAS_ENTRIES.map(
    (entry) => ({
      string_to_replace: entry.string_to_replace,
      type: 'alias',
      alias: entry[validated],
    }),
  );
  return [...shared, ...registerRules];
}

function isArchivedElevenLabsDictionary(entry: Record<string, unknown>): boolean {
  if (entry.archived === true) return true;
  const archivedAt = entry.archived_time_unix;
  return archivedAt !== undefined && archivedAt !== null;
}

function buildPlannedElevenLabsDictionaries(): ElevenLabsDictionaryPlannedPayload[] {
  return ELEVENLABS_DICTIONARY_REGISTER_ORDER.map((register) => ({
    register,
    name: ELEVENLABS_DICTIONARY_NAMES[register],
    description: ELEVENLABS_DICTIONARY_DESCRIPTIONS[register],
    rules: buildSg2PronunciationDictionaryRules(register),
  }));
}

export function loadAutoDiscoveredElevenLabsDictionaryLocators(
  vaultDir: string,
  phoneticRegister: PhoneticRegister,
): ElevenLabsDictionaryLocator[] | undefined {
  const registryPath = resolveDraftOutputPath(vaultDir, DEFAULT_ELEVENLABS_DICTIONARIES_PATH);
  if (!fs.existsSync(registryPath)) {
    return undefined;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(registryPath, 'utf8')) as unknown;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Invalid ElevenLabs dictionaries registry at "${registryPath}": ${msg}`);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(
      `Invalid ElevenLabs dictionaries registry at "${registryPath}": expected a JSON object`,
    );
  }

  const entry = (parsed as Record<string, unknown>)[phoneticRegister];
  if (entry === undefined || entry === null) {
    return undefined;
  }
  if (typeof entry !== 'object' || Array.isArray(entry)) {
    throw new Error(
      `Invalid ElevenLabs dictionaries entry for "${phoneticRegister}" in "${registryPath}"`,
    );
  }

  const obj = entry as Record<string, unknown>;
  if (
    typeof obj.pronunciation_dictionary_id !== 'string' ||
    obj.pronunciation_dictionary_id.trim().length === 0 ||
    typeof obj.version_id !== 'string' ||
    obj.version_id.trim().length === 0
  ) {
    throw new Error(
      `Invalid ElevenLabs dictionaries entry for "${phoneticRegister}" in "${registryPath}": missing pronunciation_dictionary_id or version_id`,
    );
  }

  return [
    {
      pronunciation_dictionary_id: obj.pronunciation_dictionary_id.trim(),
      version_id: obj.version_id.trim(),
    },
  ];
}

async function parseElevenLabsDictionaryVersionResponse(
  res: Response,
  apiKey: string,
  label: string,
  dictionaryName: string,
): Promise<{ id: string; versionId: string }> {
  let data: { id?: unknown; version_id?: unknown };
  try {
    data = (await res.json()) as { id?: unknown; version_id?: unknown };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `${label} API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (
    !data ||
    typeof data.id !== 'string' ||
    data.id.trim().length === 0 ||
    typeof data.version_id !== 'string' ||
    data.version_id.trim().length === 0
  ) {
    throw new Error(
      `${label} API response missing "id" or "version_id" for "${dictionaryName}"`,
    );
  }

  return {
    id: data.id.trim(),
    versionId: data.version_id.trim(),
  };
}

/**
 * Syncs both SG-2 IPA pronunciation dictionaries (`sg2_colloquial_military`, `sg2_scholarly_native`)
 * with ElevenLabs and writes `.sg2-vault/drafts/elevenlabs-dictionaries.json`.
 * Defaults to live=false (dry-run returning planned payloads with zero network calls or writes).
 */
export async function syncElevenLabsPronunciationDictionaries(
  options: SyncElevenLabsDictionariesOptions = {},
): Promise<SyncElevenLabsDictionariesResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const outputPath = resolveDraftOutputPath(
    vaultDir,
    options.outPath ?? DEFAULT_ELEVENLABS_DICTIONARIES_PATH,
  );
  const live = Boolean(options.live);
  const config = resolveElevenLabsVoiceConfig({
    rootDir,
    env: options.env,
    live,
  });
  const payloads = buildPlannedElevenLabsDictionaries();

  if (!live) {
    return {
      mode: 'dry-run',
      synced: false,
      provider: 'elevenlabs',
      listEndpoint: ELEVENLABS_DICTIONARIES_URL,
      createEndpoint: ELEVENLABS_ADD_DICTIONARY_URL,
      outputPath,
      payloads,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }
  const fetchImpl = options.fetchImpl ?? fetch;

  const targetNames = new Set(payloads.map((p) => p.name));
  const existingByName = new Map<string, { id: string; versionId: string }>();
  let cursor: string | undefined;

  for (let page = 0; page < 20; page += 1) {
    const listUrl = cursor
      ? `${ELEVENLABS_DICTIONARIES_URL}?cursor=${encodeURIComponent(cursor)}`
      : ELEVENLABS_DICTIONARIES_URL;
    const listRes = await requestJsonChecked(
      'GET',
      listUrl,
      {
        'xi-api-key': apiKey,
        Accept: 'application/json',
      },
      undefined,
      apiKey,
      'ElevenLabs Pronunciation Dictionaries',
      fetchImpl,
    );

    let listData: {
      pronunciation_dictionaries?: unknown;
      has_more?: unknown;
      next_cursor?: unknown;
    };
    try {
      listData = (await listRes.json()) as typeof listData;
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      throw new Error(
        `ElevenLabs Pronunciation Dictionaries API returned invalid JSON: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
      );
    }

    if (
      !listData ||
      typeof listData !== 'object' ||
      !Array.isArray(listData.pronunciation_dictionaries)
    ) {
      throw new Error(
        'ElevenLabs Pronunciation Dictionaries API response missing "pronunciation_dictionaries" array',
      );
    }

    for (const rawEntry of listData.pronunciation_dictionaries) {
      if (!rawEntry || typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
        continue;
      }
      const entry = rawEntry as Record<string, unknown>;
      if (isArchivedElevenLabsDictionary(entry)) {
        continue;
      }
      if (typeof entry.name !== 'string' || !targetNames.has(entry.name)) {
        continue;
      }
      if (existingByName.has(entry.name)) {
        continue;
      }
      if (
        typeof entry.id === 'string' &&
        entry.id.trim().length > 0 &&
        typeof entry.latest_version_id === 'string' &&
        entry.latest_version_id.trim().length > 0
      ) {
        existingByName.set(entry.name, {
          id: entry.id.trim(),
          versionId: entry.latest_version_id.trim(),
        });
      }
    }

    if (
      existingByName.size === targetNames.size ||
      listData.has_more !== true ||
      typeof listData.next_cursor !== 'string' ||
      listData.next_cursor.trim().length === 0
    ) {
      break;
    }
    cursor = listData.next_cursor.trim();
  }

  const dictionaries = {} as ElevenLabsDictionariesRegistry;
  const actions = {} as Record<PhoneticRegister, 'updated' | 'created'>;

  for (const planned of payloads) {
    const existing = existingByName.get(planned.name);
    if (existing) {
      const setRulesUrl = `${ELEVENLABS_DICTIONARIES_URL}/${encodeURIComponent(existing.id)}/set-rules`;
      const updateRes = await requestJsonChecked(
        'POST',
        setRulesUrl,
        {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        JSON.stringify({ rules: planned.rules }),
        apiKey,
        'ElevenLabs Pronunciation Dictionary Set Rules',
        fetchImpl,
      );

      const updated = await parseElevenLabsDictionaryVersionResponse(
        updateRes,
        apiKey,
        'ElevenLabs Pronunciation Dictionary Set Rules',
        planned.name,
      );

      dictionaries[planned.register] = {
        pronunciation_dictionary_id: updated.id,
        version_id: updated.versionId,
        name: planned.name,
      };
      actions[planned.register] = 'updated';
      continue;
    }

    const createRes = await requestJsonChecked(
      'POST',
      ELEVENLABS_ADD_DICTIONARY_URL,
      {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      JSON.stringify({
        name: planned.name,
        description: planned.description,
        rules: planned.rules,
      }),
      apiKey,
      'ElevenLabs Pronunciation Dictionary Create',
      fetchImpl,
    );

    const created = await parseElevenLabsDictionaryVersionResponse(
      createRes,
      apiKey,
      'ElevenLabs Pronunciation Dictionary Create',
      planned.name,
    );

    dictionaries[planned.register] = {
      pronunciation_dictionary_id: created.id,
      version_id: created.versionId,
      name: planned.name,
    };
    actions[planned.register] = 'created';
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(dictionaries, null, 2)}\n`, 'utf8');

  return {
    mode: 'live',
    synced: true,
    provider: 'elevenlabs',
    listEndpoint: ELEVENLABS_DICTIONARIES_URL,
    createEndpoint: ELEVENLABS_ADD_DICTIONARY_URL,
    outputPath,
    dictionaries,
    actions,
  };
}
