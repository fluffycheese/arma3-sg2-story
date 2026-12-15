/**
 * Audition plan validation and batch synthesis (--plan).
 */

import fs from 'node:fs';
import path from 'node:path';
import { VALID_PHONETIC_REGISTERS, type PhoneticRegister } from '../../cast/phonetics.ts';
import { resolveDraftOutputPath } from '../render-art.ts';
import { DEFAULT_VAULT_DIR } from '../vault.ts';
import {
  buildOpenRouterVoiceRequest,
  executeOpenRouterVoiceLive,
  normalizeGptAudioVoice,
  resolveOpenRouterVoiceConfig,
} from './gpt-audio.ts';
import {
  buildOpenAiVoiceRequest,
  executeOpenAiVoiceLive,
  normalizeOpenAiVoice,
  resolveOpenAiVoiceConfig,
} from './openai.ts';
import {
  assertCleanVoiceText,
  assertSafeSlug,
  assertValidOption,
  DEFAULT_VOICE_AUDITION_OUT_DIR,
  SHOOTOUT_VOICE_PROFILE_IDS,
} from './shared.ts';
import {
  VALID_VOICE_PROVIDERS,
  type GptAudioVoice,
  type OpenAiVoice,
  type RenderVoiceAssetResult,
  type VoiceProvider,
} from './types.ts';

export interface AuditionPlanLine {
  id: string;
  label: string;
  text: string;
  toneInstruction: string;
  phoneticRegister?: PhoneticRegister;
}

export interface AuditionPlanCharacter {
  voiceProfileId: string;
  characterName: string;
  groupId?: string;
  cultureVoiceId: string;
  phoneticRegister: PhoneticRegister;
  actorPrompt: string;
  candidates: {
    openai: OpenAiVoice[];
    openrouter?: GptAudioVoice[];
  };
  lines: AuditionPlanLine[];
}

export interface AuditionPlan {
  schemaVersion: string;
  title?: string;
  description?: string;
  groups: unknown;
  characters: AuditionPlanCharacter[];
}

export interface ValidatedAuditionPlan {
  plan: AuditionPlan;
  groupMembers: Map<string, Set<string>>;
}

export interface RenderVoicePlanOptions {
  plan?: unknown;
  planFile?: string;
  provider?: string;
  group?: string;
  voiceProfiles?: string[];
  lines?: string[];
  primaryOnly?: boolean;
  shootout?: boolean;
  outDir?: string;
  model?: string;
  live?: boolean;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export type AuditionTakeResult = RenderVoiceAssetResult & {
  voiceProfileId: string;
  characterName: string;
  lineId: string;
  lineLabel: string;
  candidateRank: number;
};

export interface RenderVoicePlanResult {
  mode: 'dry-run' | 'live';
  written: boolean;
  schemaVersion: string;
  provider: VoiceProvider;
  outDir: string;
  filters: {
    group?: string;
    voiceProfiles?: string[];
    lines?: string[];
    primaryOnly: boolean;
    shootout: boolean;
  };
  totalTakes: number;
  takes: AuditionTakeResult[];
}

function validatePlanGroups(rawGroups: unknown): { groupMembers: Map<string, Set<string>> } {
  const groupMembers = new Map<string, Set<string>>();

  const addMembers = (groupId: string, rawList: unknown, fieldPath: string): void => {
    if (rawList === undefined) return;
    if (!Array.isArray(rawList)) {
      throw new Error(`${fieldPath} must be an array of voiceProfileId strings`);
    }
    const members = groupMembers.get(groupId);
    for (let i = 0; i < rawList.length; i += 1) {
      const memberId = assertSafeSlug(rawList[i], `${fieldPath}[${i}]`);
      members?.add(memberId);
    }
  };

  if (Array.isArray(rawGroups)) {
    if (rawGroups.length === 0) {
      throw new Error('Audition plan "groups" must not be empty');
    }
    for (let i = 0; i < rawGroups.length; i += 1) {
      const item = rawGroups[i];
      const ctx = `groups[${i}]`;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new Error(`${ctx} must be an object`);
      }
      const groupObj = item as Record<string, unknown>;
      const id = assertSafeSlug(groupObj.id, `${ctx}.id`);
      if (groupMembers.has(id)) {
        throw new Error(`Duplicate group id "${id}" in audition plan`);
      }
      groupMembers.set(id, new Set<string>());
      for (const textKey of ['label', 'description', 'notes']) {
        if (groupObj[textKey] !== undefined) {
          assertCleanVoiceText(groupObj[textKey], `${ctx}.${textKey}`);
        }
      }
      addMembers(
        id,
        groupObj.voiceProfileIds ??
          groupObj.voiceProfiles ??
          groupObj.characters ??
          groupObj.members,
        `${ctx}.voiceProfileIds`,
      );
    }
    return { groupMembers };
  }

  if (rawGroups && typeof rawGroups === 'object') {
    const entries = Object.entries(rawGroups as Record<string, unknown>);
    if (entries.length === 0) {
      throw new Error('Audition plan "groups" must not be empty');
    }
    for (const [rawKey, val] of entries) {
      const groupId = assertSafeSlug(rawKey, `groups key "${rawKey}"`);
      groupMembers.set(groupId, new Set<string>());
      if (Array.isArray(val)) {
        addMembers(groupId, val, `groups["${groupId}"]`);
      } else if (val && typeof val === 'object') {
        const groupObj = val as Record<string, unknown>;
        for (const textKey of ['label', 'description', 'notes']) {
          if (groupObj[textKey] !== undefined) {
            assertCleanVoiceText(groupObj[textKey], `groups["${groupId}"].${textKey}`);
          }
        }
        addMembers(
          groupId,
          groupObj.voiceProfileIds ??
            groupObj.voiceProfiles ??
            groupObj.characters ??
            groupObj.members,
          `groups["${groupId}"].voiceProfileIds`,
        );
      } else {
        throw new Error(`groups["${groupId}"] must be an array or object`);
      }
    }
    return { groupMembers };
  }

  throw new Error('Audition plan must define a non-empty "groups" array or object');
}

function validateCandidateVoiceList<T extends string>(
  rawList: unknown,
  fieldPath: string,
  normalizer: (voice: string) => T,
): T[] {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    throw new Error(`${fieldPath} must be a non-empty array of voice names`);
  }
  const out: T[] = [];
  const seen = new Set<string>();
  for (let j = 0; j < rawList.length; j += 1) {
    const normalized = normalizer(rawList[j] as string);
    if (seen.has(normalized)) {
      throw new Error(`${fieldPath} contains duplicate voice "${normalized}"`);
    }
    seen.add(normalized);
    out.push(normalized);
  }
  return out;
}

/**
 * Strictly validates an AuditionPlan object against schema structure, voice names,
 * phonetic registers, and zero-likeness / zero-em-dash hygiene rules.
 */
export function validateAuditionPlan(rawPlan: unknown): ValidatedAuditionPlan {
  if (!rawPlan || typeof rawPlan !== 'object' || Array.isArray(rawPlan)) {
    throw new Error('Audition plan must be a JSON object');
  }
  const obj = rawPlan as Record<string, unknown>;

  if (typeof obj.schemaVersion !== 'string' || obj.schemaVersion.trim().length === 0) {
    throw new Error('Audition plan "schemaVersion" must be a non-empty string');
  }
  if (obj.title !== undefined) {
    assertCleanVoiceText(obj.title, 'title');
  }
  if (obj.description !== undefined) {
    assertCleanVoiceText(obj.description, 'description');
  }

  const { groupMembers } = validatePlanGroups(obj.groups);

  if (!Array.isArray(obj.characters) || obj.characters.length === 0) {
    throw new Error('Audition plan "characters" must be a non-empty array');
  }

  const seenProfileIds = new Set<string>();
  const characters: AuditionPlanCharacter[] = [];

  for (let i = 0; i < obj.characters.length; i += 1) {
    const rawChar = obj.characters[i];
    const ctx = `characters[${i}]`;
    if (!rawChar || typeof rawChar !== 'object' || Array.isArray(rawChar)) {
      throw new Error(`${ctx} must be an object`);
    }
    const ch = rawChar as Record<string, unknown>;

    const voiceProfileId = assertSafeSlug(ch.voiceProfileId, `${ctx}.voiceProfileId`);
    if (seenProfileIds.has(voiceProfileId)) {
      throw new Error(`Duplicate voiceProfileId "${voiceProfileId}" in audition plan`);
    }
    seenProfileIds.add(voiceProfileId);

    const characterName = assertCleanVoiceText(ch.characterName, `${ctx}.characterName`).trim();
    const cultureVoiceId = assertCleanVoiceText(ch.cultureVoiceId, `${ctx}.cultureVoiceId`).trim();
    const actorPrompt = assertCleanVoiceText(ch.actorPrompt, `${ctx}.actorPrompt`).trim();

    if (typeof ch.phoneticRegister !== 'string') {
      throw new Error(
        `${ctx}.phoneticRegister must be one of ${VALID_PHONETIC_REGISTERS.join(', ')}`,
      );
    }
    const phoneticRegister = assertValidOption(
      ch.phoneticRegister,
      VALID_PHONETIC_REGISTERS,
      `${ctx}.phoneticRegister`,
    );

    if (ch.groupId !== undefined && ch.group !== undefined && ch.groupId !== ch.group) {
      throw new Error(
        `${ctx}: conflicting groupId "${String(ch.groupId)}" and group "${String(ch.group)}"`,
      );
    }
    const rawGroupId = ch.groupId ?? ch.group;
    let groupId: string | undefined;
    if (rawGroupId !== undefined) {
      groupId = assertSafeSlug(rawGroupId, `${ctx}.groupId`);
      if (!groupMembers.has(groupId)) {
        throw new Error(`${ctx}.groupId "${groupId}" is not declared in audition plan "groups"`);
      }
      groupMembers.get(groupId)?.add(voiceProfileId);
    }

    if (!ch.candidates || typeof ch.candidates !== 'object' || Array.isArray(ch.candidates)) {
      throw new Error(`${ctx}.candidates must be an object with an openai array`);
    }
    const candObj = ch.candidates as Record<string, unknown>;
    if (!Array.isArray(candObj.openai) || candObj.openai.length === 0) {
      throw new Error(`${ctx}.candidates.openai must be a non-empty array of OpenAI voice names`);
    }

    const openaiCandidates = validateCandidateVoiceList(
      candObj.openai,
      `${ctx}.candidates.openai`,
      normalizeOpenAiVoice,
    );

    let openrouterCandidates: GptAudioVoice[] | undefined;
    if (candObj.openrouter !== undefined) {
      openrouterCandidates = validateCandidateVoiceList(
        candObj.openrouter,
        `${ctx}.candidates.openrouter`,
        normalizeGptAudioVoice,
      );
    }

    if (!Array.isArray(ch.lines) || ch.lines.length === 0) {
      throw new Error(`${ctx}.lines must be a non-empty array`);
    }

    const seenLineIds = new Set<string>();
    const lines: AuditionPlanLine[] = [];
    for (let k = 0; k < ch.lines.length; k += 1) {
      const rawLine = ch.lines[k];
      const lineCtx = `${ctx}.lines[${k}]`;
      if (!rawLine || typeof rawLine !== 'object' || Array.isArray(rawLine)) {
        throw new Error(`${lineCtx} must be an object`);
      }
      const lineObj = rawLine as Record<string, unknown>;
      const lineId = assertSafeSlug(lineObj.id, `${lineCtx}.id`);
      if (seenLineIds.has(lineId)) {
        throw new Error(`${ctx}: duplicate line id "${lineId}"`);
      }
      seenLineIds.add(lineId);

      const label = assertCleanVoiceText(lineObj.label, `${lineCtx}.label`).trim();
      const text = assertCleanVoiceText(lineObj.text, `${lineCtx}.text`).trim();
      const toneInstruction = assertCleanVoiceText(
        lineObj.toneInstruction,
        `${lineCtx}.toneInstruction`,
      ).trim();

      let lineRegister: PhoneticRegister | undefined;
      if (lineObj.phoneticRegister !== undefined) {
        if (typeof lineObj.phoneticRegister !== 'string') {
          throw new Error(
            `${lineCtx}.phoneticRegister must be one of ${VALID_PHONETIC_REGISTERS.join(', ')}`,
          );
        }
        lineRegister = assertValidOption(
          lineObj.phoneticRegister,
          VALID_PHONETIC_REGISTERS,
          `${lineCtx}.phoneticRegister`,
        );
      }

      lines.push({
        id: lineId,
        label,
        text,
        toneInstruction,
        ...(lineRegister !== undefined ? { phoneticRegister: lineRegister } : {}),
      });
    }

    characters.push({
      voiceProfileId,
      characterName,
      ...(groupId !== undefined ? { groupId } : {}),
      cultureVoiceId,
      phoneticRegister,
      actorPrompt,
      candidates: {
        openai: openaiCandidates,
        ...(openrouterCandidates !== undefined ? { openrouter: openrouterCandidates } : {}),
      },
      lines,
    });
  }

  for (const [groupId, memberSet] of groupMembers.entries()) {
    for (const memberId of memberSet) {
      if (!seenProfileIds.has(memberId)) {
        throw new Error(
          `Audition plan group "${groupId}" references undeclared voiceProfileId "${memberId}"`,
        );
      }
    }
  }

  return {
    plan: {
      schemaVersion: obj.schemaVersion.trim(),
      ...(typeof obj.title === 'string' ? { title: obj.title.trim() } : {}),
      ...(typeof obj.description === 'string' ? { description: obj.description.trim() } : {}),
      groups: obj.groups,
      characters,
    },
    groupMembers,
  };
}

/**
 * Validates and optionally renders an audition plan (--plan) for openai or openrouter
 * inside .sg2-vault/drafts/<outDir>/. Defaults to live=false (credential-free dry-run).
 */
export async function renderVoiceAuditionPlan(
  options: RenderVoicePlanOptions,
): Promise<RenderVoicePlanResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);
  const shootout = Boolean(options.shootout);
  const outDir = options.outDir ?? DEFAULT_VOICE_AUDITION_OUT_DIR;

  if (options.plan !== undefined && options.planFile !== undefined) {
    throw new Error('Specify either plan or planFile, not both');
  }

  let rawPlan: unknown = options.plan;
  if (options.planFile !== undefined) {
    if (typeof options.planFile !== 'string' || options.planFile.trim().length === 0) {
      throw new Error('Audition plan file path must be a non-empty string');
    }
    const absPlanPath = path.resolve(rootDir, options.planFile);
    if (!fs.existsSync(absPlanPath) || !fs.statSync(absPlanPath).isFile()) {
      throw new Error(`Audition plan file not found: ${options.planFile}`);
    }
    const rawJsonText = fs.readFileSync(absPlanPath, 'utf8');
    try {
      rawPlan = JSON.parse(rawJsonText) as unknown;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Invalid JSON in audition plan file "${options.planFile}": ${msg}`);
    }
  } else if (rawPlan === undefined) {
    throw new Error('Audition plan mode requires either plan or planFile');
  }

  const { plan, groupMembers } = validateAuditionPlan(rawPlan);

  if (shootout && options.voiceProfiles && options.voiceProfiles.length > 0) {
    throw new Error('Specify either --shootout or --voice-profile, not both');
  }
  if (shootout && options.group !== undefined) {
    throw new Error('Specify either --shootout or --group, not both');
  }

  const providerMode = assertValidOption(
    options.provider ?? 'openai',
    VALID_VOICE_PROVIDERS,
    'provider',
  );
  if (providerMode === 'elevenlabs-design' || providerMode === 'elevenlabs') {
    throw new Error('--plan audition batch mode supports --provider openai or openrouter only');
  }

  const primaryOnly = shootout ? true : Boolean(options.primaryOnly);
  const effectiveVoiceProfileFilter = shootout
    ? [...SHOOTOUT_VOICE_PROFILE_IDS]
    : options.voiceProfiles && options.voiceProfiles.length > 0
      ? [...options.voiceProfiles]
      : undefined;

  const declaredProfiles = new Set(plan.characters.map((c) => c.voiceProfileId));
  if (options.group !== undefined && !groupMembers.has(options.group)) {
    throw new Error(`Unknown group "${options.group}" in audition plan`);
  }
  if (effectiveVoiceProfileFilter) {
    for (const vpId of effectiveVoiceProfileFilter) {
      if (!declaredProfiles.has(vpId)) {
        throw new Error(`Unknown voiceProfileId "${vpId}" in audition plan`);
      }
    }
  }

  const groupMemberSet = options.group ? groupMembers.get(options.group) : undefined;
  const profileSet = effectiveVoiceProfileFilter
    ? new Set(effectiveVoiceProfileFilter)
    : undefined;
  const lineSet =
    options.lines && options.lines.length > 0 ? new Set(options.lines) : undefined;

  const filteredCharacters = plan.characters.filter((char) => {
    if (groupMemberSet && !groupMemberSet.has(char.voiceProfileId)) {
      return false;
    }
    if (profileSet && !profileSet.has(char.voiceProfileId)) {
      return false;
    }
    return true;
  });

  if (filteredCharacters.length === 0) {
    throw new Error('Audition plan filters matched 0 characters');
  }

  if (lineSet) {
    const availableLineIds = new Set(
      filteredCharacters.flatMap((char) => char.lines.map((line) => line.id)),
    );
    for (const reqLineId of lineSet) {
      if (!availableLineIds.has(reqLineId)) {
        throw new Error(`Unknown line id "${reqLineId}" for filtered audition characters`);
      }
    }
  }

  const providerConfig =
    providerMode === 'openrouter'
      ? resolveOpenRouterVoiceConfig({
          rootDir,
          env: options.env,
          model: options.model,
          live,
        })
      : resolveOpenAiVoiceConfig({
          rootDir,
          env: options.env,
          model: options.model,
          live,
        });

  interface PlannedTake {
    character: AuditionPlanCharacter;
    line: AuditionPlanLine;
    voice: string;
    candidateRank: number;
    outputPath: string;
  }

  const plannedTakes: PlannedTake[] = [];
  for (const char of filteredCharacters) {
    const charLines = lineSet
      ? char.lines.filter((line) => lineSet.has(line.id))
      : char.lines;
    const candidates =
      providerMode === 'openrouter'
        ? (char.candidates.openrouter ?? char.candidates.openai)
        : char.candidates.openai;
    for (const line of charLines) {
      const selected = primaryOnly ? candidates.slice(0, 1) : candidates;
      for (let rankIdx = 0; rankIdx < selected.length; rankIdx += 1) {
        const voice = selected[rankIdx];
        const relOut = `${outDir}/${char.voiceProfileId}/${line.id}_${providerMode}_${voice.toLowerCase()}.wav`;
        const outputPath = resolveDraftOutputPath(vaultDir, relOut);
        plannedTakes.push({
          character: char,
          line,
          voice,
          candidateRank: rankIdx + 1,
          outputPath,
        });
      }
    }
  }

  if (plannedTakes.length === 0) {
    throw new Error('Audition plan filters matched 0 takes');
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const takes: AuditionTakeResult[] = [];

  for (const take of plannedTakes) {
    const register = take.line.phoneticRegister ?? take.character.phoneticRegister;
    let baseResult: RenderVoiceAssetResult;

    if (providerMode === 'openrouter') {
      const req = buildOpenRouterVoiceRequest({
        voice: take.voice,
        text: take.line.text,
        model: providerConfig.model,
        actorPrompt: take.character.actorPrompt,
        toneInstruction: take.line.toneInstruction,
        phoneticRegister: register,
        voiceProfileId: take.character.voiceProfileId,
        cultureVoiceId: take.character.cultureVoiceId,
      });

      baseResult = live
        ? await executeOpenRouterVoiceLive(
            req,
            take.outputPath,
            providerConfig.apiKey as string,
            fetchImpl,
          )
        : {
            mode: 'dry-run',
            written: false,
            provider: 'openrouter',
            voice: req.voice,
            model: req.model,
            endpoint: req.url,
            phoneticRegister: req.phoneticRegister,
            phoneticHint: req.phoneticHint,
            spokenText: req.spokenText,
            instructionsChars: req.instructions.length,
            textChars: req.spokenText.length,
            outputPath: take.outputPath,
          };
    } else {
      const req = buildOpenAiVoiceRequest({
        voice: take.voice,
        text: take.line.text,
        model: providerConfig.model,
        actorPrompt: take.character.actorPrompt,
        toneInstruction: take.line.toneInstruction,
        phoneticRegister: register,
        voiceProfileId: take.character.voiceProfileId,
        cultureVoiceId: take.character.cultureVoiceId,
      });

      baseResult = live
        ? await executeOpenAiVoiceLive(
            req,
            take.outputPath,
            providerConfig.apiKey as string,
            fetchImpl,
          )
        : {
            mode: 'dry-run',
            written: false,
            provider: 'openai',
            voice: req.voice,
            model: req.model,
            endpoint: req.url,
            phoneticRegister: req.phoneticRegister,
            phoneticHint: req.phoneticHint,
            spokenText: req.spokenText,
            instructionsChars: req.instructions.length,
            textChars: req.spokenText.length,
            outputPath: take.outputPath,
          };
    }

    takes.push({
      ...baseResult,
      voiceProfileId: take.character.voiceProfileId,
      characterName: take.character.characterName,
      lineId: take.line.id,
      lineLabel: take.line.label,
      candidateRank: take.candidateRank,
    });
  }

  return {
    mode: live ? 'live' : 'dry-run',
    written: live,
    schemaVersion: plan.schemaVersion,
    provider: providerMode,
    outDir,
    filters: {
      ...(options.group !== undefined ? { group: options.group } : {}),
      ...(effectiveVoiceProfileFilter !== undefined
        ? { voiceProfiles: effectiveVoiceProfileFilter }
        : {}),
      ...(options.lines && options.lines.length > 0 ? { lines: options.lines } : {}),
      primaryOnly,
      shootout,
    },
    totalTakes: takes.length,
    takes,
  };
}
