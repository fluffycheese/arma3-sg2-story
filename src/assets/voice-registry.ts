/**
 * Voice Registry Loader (ADR-0012).
 * Reads structured Culture Voice Guides, Voice Profiles, and Phonetic Glossaries from docs/voice/.
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CastingTier, PacingMode, VoiceProfileSpec } from '../schema/manifest.ts';
import {
  assertObject,
  collectYamlFiles,
  parseYaml,
  readStemmedYamlObject,
} from './yaml-lite.ts';

export const DEFAULT_VOICE_REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);

export const VALID_VOICE_PHONETIC_REGISTERS = [
  'scholarly_or_native',
  'colloquial_earth_military',
] as const;

export type VoicePhoneticRegister = (typeof VALID_VOICE_PHONETIC_REGISTERS)[number];

export interface VoicePhoneticGlossaryEntry {
  term: string;
  scholarly_or_native: string;
  colloquial_earth_military: string;
}

export interface VoiceElevenLabsDictionaryAliasRule {
  string_to_replace: string;
  type: 'alias';
  alias: string;
}

export interface VoiceElevenLabsRegisterAliasEntry {
  string_to_replace: string;
  colloquial_earth_military: string;
  scholarly_or_native: string;
}

export interface PhoneticsRegistrySpec {
  id: 'phonetics';
  validPhoneticRegisters: readonly VoicePhoneticRegister[];
  elevenlabsDictionaryRegisterOrder: readonly VoicePhoneticRegister[];
  elevenlabsDictionaries: Record<VoicePhoneticRegister, { name: string; description: string }>;
  phoneticGlossary: readonly VoicePhoneticGlossaryEntry[];
  spokenInputGlossary: readonly VoicePhoneticGlossaryEntry[];
  elevenlabsSharedDictionaryRules: readonly VoiceElevenLabsDictionaryAliasRule[];
  elevenlabsRegisterAliasEntries: readonly VoiceElevenLabsRegisterAliasEntry[];
}

export interface VoiceCultureGuideSpec {
  id: string;
  originScope: string;
  defaultPhoneticRegister: VoicePhoneticRegister;
  dialectRootAndAccent: string;
  cadenceFormalityAndSpeechRules: string;
}

export interface VoiceProfileVaultRef {
  r2Key: string;
  sha256: string;
}

export interface VoiceProfilePacingPreset {
  voiceTag?: string;
  stability?: number;
  maxPauseSec?: number;
  tempo?: number;
}

export interface VoiceRegistryProfileSpec {
  id: string;
  characterName: string;
  unitId?: string;
  role?: string;
  castingTier: CastingTier;
  cultureVoiceId: string;
  phoneticRegister: VoicePhoneticRegister;
  targetDebut?: string;
  status: 'locked' | 'pending';
  statusNotes?: string;
  registerGroup?: string;
  ageRange?: string;
  gender?: string;
  timbre?: string;
  accent?: string;
  cadence?: string;
  deliveryTraits?: string[];
  actorPrompt?: string;
  openaiVoice?: string;
  elevenlabsVoiceId?: string;
  voiceLabSlot?: string;
  elevenlabsVoiceName?: string;
  elevenlabsVoiceNotes?: string;
  persona?: string;
  defaultTone?: string;
  audioEffectRules?: string[];
  studioPacingGuidance?: string;
  vaultRef?: VoiceProfileVaultRef;
  pacingOverrides?: Partial<Record<PacingMode, VoiceProfilePacingPreset>>;
}

export interface VoiceRegistry {
  rootDir: string;
  culturesById: Map<string, { culture: VoiceCultureGuideSpec; filePath: string }>;
  profilesById: Map<string, { profile: VoiceRegistryProfileSpec; filePath: string }>;
  phonetics: PhoneticsRegistrySpec | null;
  scholarlyOrNativeProfiles: ReadonlySet<string>;
  colloquialEarthProfiles: ReadonlySet<string>;
  scholarlyOrNativeCultures: ReadonlySet<string>;
  colloquialEarthCultures: ReadonlySet<string>;
}

const VALID_PROFILE_CASTING_TIERS = new Set<string>(['regular', 'recurring_guest', 'one_off_guest']);
const VALID_PROFILE_STATUSES = new Set<string>(['locked', 'pending']);

function assertNonEmptyString(val: unknown, ctx: string): string {
  if (typeof val !== 'string' || val.trim().length === 0) {
    throw new Error(`${ctx}: must be a non-empty string`);
  }
  return val;
}

function assertPhoneticRegister(val: unknown, ctx: string): VoicePhoneticRegister {
  if (
    typeof val !== 'string' ||
    !(VALID_VOICE_PHONETIC_REGISTERS as readonly string[]).includes(val)
  ) {
    throw new Error(
      `${ctx}: invalid phoneticRegister "${String(val)}" (expected ${VALID_VOICE_PHONETIC_REGISTERS.join(' | ')})`,
    );
  }
  return val as VoicePhoneticRegister;
}

function parseGlossaryEntries(
  rawList: unknown,
  ctx: string,
): VoicePhoneticGlossaryEntry[] {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    throw new Error(`${ctx}: must be a non-empty array`);
  }
  return rawList.map((raw, idx) => {
    const obj = assertObject(raw, `${ctx}[${idx}]`);
    return {
      term: assertNonEmptyString(obj.term, `${ctx}[${idx}].term`),
      scholarly_or_native: assertNonEmptyString(
        obj.scholarly_or_native,
        `${ctx}[${idx}].scholarly_or_native`,
      ),
      colloquial_earth_military: assertNonEmptyString(
        obj.colloquial_earth_military,
        `${ctx}[${idx}].colloquial_earth_military`,
      ),
    };
  });
}

function parsePhoneticsObject(
  parsed: Record<string, unknown>,
  relFile: string,
): PhoneticsRegistrySpec {
  if (parsed.id !== 'phonetics') {
    throw new Error(`${relFile}: YAML "id" (${String(parsed.id)}) must equal "phonetics"`);
  }
  if (
    !Array.isArray(parsed.validPhoneticRegisters) ||
    parsed.validPhoneticRegisters.length !== VALID_VOICE_PHONETIC_REGISTERS.length
  ) {
    throw new Error(`${relFile}: validPhoneticRegisters must list both canonical registers`);
  }
  const validPhoneticRegisters = parsed.validPhoneticRegisters.map((r, idx) =>
    assertPhoneticRegister(r, `${relFile}: validPhoneticRegisters[${idx}]`),
  );
  if (
    !Array.isArray(parsed.elevenlabsDictionaryRegisterOrder) ||
    parsed.elevenlabsDictionaryRegisterOrder.length !== VALID_VOICE_PHONETIC_REGISTERS.length
  ) {
    throw new Error(`${relFile}: elevenlabsDictionaryRegisterOrder must list both registers`);
  }
  const elevenlabsDictionaryRegisterOrder = parsed.elevenlabsDictionaryRegisterOrder.map((r, idx) =>
    assertPhoneticRegister(r, `${relFile}: elevenlabsDictionaryRegisterOrder[${idx}]`),
  );

  const rawDicts = assertObject(parsed.elevenlabsDictionaries, `${relFile}: elevenlabsDictionaries`);
  const colloquialDict = assertObject(
    rawDicts.colloquial_earth_military,
    `${relFile}: elevenlabsDictionaries.colloquial_earth_military`,
  );
  const scholarlyDict = assertObject(
    rawDicts.scholarly_or_native,
    `${relFile}: elevenlabsDictionaries.scholarly_or_native`,
  );

  if (!Array.isArray(parsed.elevenlabsSharedDictionaryRules)) {
    throw new Error(`${relFile}: elevenlabsSharedDictionaryRules must be an array`);
  }
  const elevenlabsSharedDictionaryRules = parsed.elevenlabsSharedDictionaryRules.map((raw, idx) => {
    const obj = assertObject(raw, `${relFile}: elevenlabsSharedDictionaryRules[${idx}]`);
    if (obj.type !== 'alias') {
      throw new Error(`${relFile}: elevenlabsSharedDictionaryRules[${idx}].type must be "alias"`);
    }
    return {
      string_to_replace: assertNonEmptyString(
        obj.string_to_replace,
        `${relFile}: elevenlabsSharedDictionaryRules[${idx}].string_to_replace`,
      ),
      type: 'alias' as const,
      alias: assertNonEmptyString(
        obj.alias,
        `${relFile}: elevenlabsSharedDictionaryRules[${idx}].alias`,
      ),
    };
  });

  if (!Array.isArray(parsed.elevenlabsRegisterAliasEntries)) {
    throw new Error(`${relFile}: elevenlabsRegisterAliasEntries must be an array`);
  }
  const elevenlabsRegisterAliasEntries = parsed.elevenlabsRegisterAliasEntries.map((raw, idx) => {
    const obj = assertObject(raw, `${relFile}: elevenlabsRegisterAliasEntries[${idx}]`);
    return {
      string_to_replace: assertNonEmptyString(
        obj.string_to_replace,
        `${relFile}: elevenlabsRegisterAliasEntries[${idx}].string_to_replace`,
      ),
      colloquial_earth_military: assertNonEmptyString(
        obj.colloquial_earth_military,
        `${relFile}: elevenlabsRegisterAliasEntries[${idx}].colloquial_earth_military`,
      ),
      scholarly_or_native: assertNonEmptyString(
        obj.scholarly_or_native,
        `${relFile}: elevenlabsRegisterAliasEntries[${idx}].scholarly_or_native`,
      ),
    };
  });

  return {
    id: 'phonetics',
    validPhoneticRegisters,
    elevenlabsDictionaryRegisterOrder,
    elevenlabsDictionaries: {
      colloquial_earth_military: {
        name: assertNonEmptyString(
          colloquialDict.name,
          `${relFile}: elevenlabsDictionaries.colloquial_earth_military.name`,
        ),
        description: assertNonEmptyString(
          colloquialDict.description,
          `${relFile}: elevenlabsDictionaries.colloquial_earth_military.description`,
        ),
      },
      scholarly_or_native: {
        name: assertNonEmptyString(
          scholarlyDict.name,
          `${relFile}: elevenlabsDictionaries.scholarly_or_native.name`,
        ),
        description: assertNonEmptyString(
          scholarlyDict.description,
          `${relFile}: elevenlabsDictionaries.scholarly_or_native.description`,
        ),
      },
    },
    phoneticGlossary: parseGlossaryEntries(
      parsed.phoneticGlossary,
      `${relFile}: phoneticGlossary`,
    ),
    spokenInputGlossary: parseGlossaryEntries(
      parsed.spokenInputGlossary,
      `${relFile}: spokenInputGlossary`,
    ),
    elevenlabsSharedDictionaryRules,
    elevenlabsRegisterAliasEntries,
  };
}

/**
 * Loads and validates docs/voice/phonetics.yaml.
 */
export function loadPhoneticsRegistry(
  rootDir: string = DEFAULT_VOICE_REPO_ROOT,
): PhoneticsRegistrySpec {
  const relFile = 'docs/voice/phonetics.yaml';
  const absPath = path.join(rootDir, relFile);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing phonetic registry file "${relFile}"`);
  }
  const parsed = assertObject(parseYaml(fs.readFileSync(absPath, 'utf8'), relFile), relFile);
  return parsePhoneticsObject(parsed, relFile);
}

/**
 * Loads all structured YAML specs from docs/voice/{cultures,profiles}/*.yaml and docs/voice/phonetics.yaml.
 */
export function loadVoiceRegistry(rootDir: string = DEFAULT_VOICE_REPO_ROOT): VoiceRegistry {
  const voiceDir = path.join(rootDir, 'docs', 'voice');
  const culturesById = new Map<string, { culture: VoiceCultureGuideSpec; filePath: string }>();
  const profilesById = new Map<string, { profile: VoiceRegistryProfileSpec; filePath: string }>();
  const scholarlyOrNativeProfiles = new Set<string>();
  const colloquialEarthProfiles = new Set<string>();
  const scholarlyOrNativeCultures = new Set<string>();
  const colloquialEarthCultures = new Set<string>();
  const seenRegularOpenaiVoices = new Map<string, string>();
  const seenRegularElevenlabsVoices = new Map<string, string>();

  for (const absPath of collectYamlFiles(path.join(voiceDir, 'cultures'))) {
    const { id, relFile, obj } = readStemmedYamlObject(rootDir, absPath);
    if (culturesById.has(id)) {
      throw new Error(`${relFile}: duplicate Culture Voice Guide id "${id}"`);
    }
    const defaultPhoneticRegister = assertPhoneticRegister(
      obj.defaultPhoneticRegister,
      `${relFile}: defaultPhoneticRegister`,
    );
    const culture: VoiceCultureGuideSpec = {
      id,
      originScope: assertNonEmptyString(obj.originScope, `${relFile}: originScope`),
      defaultPhoneticRegister,
      dialectRootAndAccent: assertNonEmptyString(
        obj.dialectRootAndAccent,
        `${relFile}: dialectRootAndAccent`,
      ),
      cadenceFormalityAndSpeechRules: assertNonEmptyString(
        obj.cadenceFormalityAndSpeechRules,
        `${relFile}: cadenceFormalityAndSpeechRules`,
      ),
    };
    culturesById.set(id, { culture, filePath: relFile });
    if (defaultPhoneticRegister === 'scholarly_or_native') {
      scholarlyOrNativeCultures.add(id);
    } else {
      colloquialEarthCultures.add(id);
    }
  }

  for (const absPath of collectYamlFiles(path.join(voiceDir, 'profiles'))) {
    const { id, relFile, obj } = readStemmedYamlObject(rootDir, absPath);
    if (profilesById.has(id) || culturesById.has(id)) {
      throw new Error(`${relFile}: duplicate Voice Profile id "${id}"`);
    }
    const characterName = assertNonEmptyString(obj.characterName, `${relFile}: characterName`);
    const castingTierRaw = assertNonEmptyString(obj.castingTier, `${relFile}: castingTier`);
    if (!VALID_PROFILE_CASTING_TIERS.has(castingTierRaw)) {
      throw new Error(`${relFile}: invalid castingTier "${castingTierRaw}"`);
    }
    const cultureVoiceId = assertNonEmptyString(obj.cultureVoiceId, `${relFile}: cultureVoiceId`);
    const phoneticRegister = assertPhoneticRegister(
      obj.phoneticRegister,
      `${relFile}: phoneticRegister`,
    );
    const statusRaw = assertNonEmptyString(obj.status, `${relFile}: status`);
    if (!VALID_PROFILE_STATUSES.has(statusRaw)) {
      throw new Error(`${relFile}: invalid status "${statusRaw}" (expected locked | pending)`);
    }

    const profile = {
      ...(obj as unknown as VoiceRegistryProfileSpec),
      id,
      characterName,
      castingTier: castingTierRaw as CastingTier,
      cultureVoiceId,
      phoneticRegister,
      status: statusRaw as 'locked' | 'pending',
    };

    if (profile.castingTier === 'regular') {
      if (profile.openaiVoice && profile.openaiVoice.trim().length > 0) {
        const key = profile.openaiVoice.trim().toLowerCase();
        const prior = seenRegularOpenaiVoices.get(key);
        if (prior) {
          throw new Error(
            `${relFile}: Tier 1 openaiVoice "${profile.openaiVoice}" collides with "${prior}"`,
          );
        }
        seenRegularOpenaiVoices.set(key, id);
      }
      if (profile.elevenlabsVoiceId && profile.elevenlabsVoiceId.trim().length > 0) {
        const key = profile.elevenlabsVoiceId.trim();
        const prior = seenRegularElevenlabsVoices.get(key);
        if (prior) {
          throw new Error(
            `${relFile}: Tier 1 elevenlabsVoiceId "${profile.elevenlabsVoiceId}" collides with "${prior}"`,
          );
        }
        seenRegularElevenlabsVoices.set(key, id);
      }
    }

    profilesById.set(id, { profile, filePath: relFile });
    if (phoneticRegister === 'scholarly_or_native') {
      scholarlyOrNativeProfiles.add(id);
    } else {
      colloquialEarthProfiles.add(id);
    }
  }

  const phoneticsAbsPath = path.join(voiceDir, 'phonetics.yaml');
  const phonetics = fs.existsSync(phoneticsAbsPath)
    ? parsePhoneticsObject(
        assertObject(
          parseYaml(fs.readFileSync(phoneticsAbsPath, 'utf8'), 'docs/voice/phonetics.yaml'),
          'docs/voice/phonetics.yaml',
        ),
        'docs/voice/phonetics.yaml',
      )
    : null;

  return {
    rootDir,
    culturesById,
    profilesById,
    phonetics,
    scholarlyOrNativeProfiles,
    colloquialEarthProfiles,
    scholarlyOrNativeCultures,
    colloquialEarthCultures,
  };
}

/**
 * Converts a full VoiceRegistryProfileSpec from docs/voice/profiles/*.yaml into a manifest VoiceProfileSpec.
 */
export function toEpisodeVoiceProfileSpec(entry: VoiceRegistryProfileSpec): VoiceProfileSpec {
  if (
    !entry.unitId ||
    !entry.role ||
    !entry.ageRange ||
    !entry.gender ||
    !entry.timbre ||
    !entry.accent ||
    !entry.cadence ||
    !Array.isArray(entry.deliveryTraits) ||
    entry.deliveryTraits.length === 0 ||
    !entry.actorPrompt ||
    !entry.persona ||
    !entry.defaultTone
  ) {
    throw new Error(
      `Voice Profile "${entry.id}" is missing required Episode manifest VoiceProfileSpec fields`,
    );
  }

  return {
    id: entry.id,
    characterName: entry.characterName,
    unitId: entry.unitId,
    role: entry.role,
    castingTier: entry.castingTier,
    cultureVoiceId: entry.cultureVoiceId,
    ageRange: entry.ageRange,
    gender: entry.gender,
    timbre: entry.timbre,
    accent: entry.accent,
    cadence: entry.cadence,
    deliveryTraits: [...entry.deliveryTraits],
    actorPrompt: entry.actorPrompt,
    ...(entry.openaiVoice !== undefined ? { openaiVoice: entry.openaiVoice } : {}),
    ...(entry.elevenlabsVoiceId !== undefined
      ? { elevenlabsVoiceId: entry.elevenlabsVoiceId }
      : {}),
    persona: entry.persona,
    defaultTone: entry.defaultTone,
  };
}

/**
 * Resolves a registered Voice Profile by ID from docs/voice/profiles/*.yaml.
 */
export function resolveVoiceProfileSpec(
  profileId: string,
  rootDir: string = DEFAULT_VOICE_REPO_ROOT,
): VoiceRegistryProfileSpec | null {
  const registry = loadVoiceRegistry(rootDir);
  return registry.profilesById.get(profileId)?.profile ?? null;
}

/**
 * Lists sorted Voice Profile IDs registered under docs/voice/profiles/*.yaml.
 */
export function listVoiceProfileIds(rootDir: string = DEFAULT_VOICE_REPO_ROOT): string[] {
  const registry = loadVoiceRegistry(rootDir);
  return [...registry.profilesById.keys()].sort();
}

/**
 * Lists sorted Culture Voice Guide IDs registered under docs/voice/cultures/*.yaml.
 */
export function listVoiceCultureIds(rootDir: string = DEFAULT_VOICE_REPO_ROOT): string[] {
  const registry = loadVoiceRegistry(rootDir);
  return [...registry.culturesById.keys()].sort();
}

/**
 * Collects opt-in --profile-pacing overrides declared in docs/voice/profiles/*.yaml.
 */
export function listProfilePacingOverrides(
  rootDir: string = DEFAULT_VOICE_REPO_ROOT,
): Record<string, Partial<Record<PacingMode, VoiceProfilePacingPreset>>> {
  const registry = loadVoiceRegistry(rootDir);
  const out: Record<string, Partial<Record<PacingMode, VoiceProfilePacingPreset>>> = {};
  for (const [id, entry] of registry.profilesById.entries()) {
    if (entry.profile.pacingOverrides) {
      out[id] = entry.profile.pacingOverrides;
    }
  }
  return out;
}
