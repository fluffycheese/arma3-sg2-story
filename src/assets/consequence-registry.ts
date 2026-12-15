/**
 * Season 1 Consequence Matrix Registry Loader (ADR-0012).
 * Reads structured World State Flags, SGC Research Unlocks, and Off-World Alliances
 * from docs/season-1/consequences.yaml.
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FlagKind } from '../schema/manifest.ts';
import { assertObject, parseYaml } from './yaml-lite.ts';

export const DEFAULT_CONSEQUENCE_REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);

export const CONSEQUENCES_REL_PATH = 'docs/season-1/consequences.yaml';

export type ConsequenceTypeLabel =
  | 'World State Flag'
  | 'SGC Research Unlock'
  | 'Off-World Alliance';

export interface ConsequenceEntrySpec {
  id: string;
  kind: FlagKind;
  type: ConsequenceTypeLabel;
  sourceEpisode: string;
  emittedIn: string;
  payoffEpisodes: string[];
  downstreamPayoff: string;
}

export interface ConsequenceRegistry {
  rootDir: string;
  filePath: string;
  id: 'consequences';
  season: string;
  entries: ConsequenceEntrySpec[];
  entriesById: Map<string, ConsequenceEntrySpec>;
}

const CONSEQUENCE_ID_RE = /^(flag|unlock|alliance)_[a-z0-9_]+$/;
const OFF_WORLD_EPISODE_ID_RE = /^ep(?:0[1-9]|10)$/;

const EXPECTED_BY_PREFIX: Record<
  'flag' | 'unlock' | 'alliance',
  { kind: FlagKind; typeLabel: ConsequenceTypeLabel }
> = {
  flag: { kind: 'world_state_flag', typeLabel: 'World State Flag' },
  unlock: { kind: 'sgc_research_unlock', typeLabel: 'SGC Research Unlock' },
  alliance: { kind: 'off_world_alliance', typeLabel: 'Off-World Alliance' },
};

function assertNonEmptyString(val: unknown, ctx: string): string {
  if (typeof val !== 'string' || val.trim().length === 0) {
    throw new Error(`${ctx}: must be a non-empty string`);
  }
  return val;
}

function assertOffWorldEpisodeId(val: unknown, ctx: string): string {
  const episodeId = assertNonEmptyString(val, ctx);
  if (!OFF_WORLD_EPISODE_ID_RE.test(episodeId)) {
    throw new Error(
      `${ctx}: invalid episode ID "${episodeId}" (expected ep01..ep10; ep00 emits zero consequences)`,
    );
  }
  return episodeId;
}

/**
 * Loads and validates docs/season-1/consequences.yaml.
 */
export function loadConsequenceRegistry(
  rootDir: string = DEFAULT_CONSEQUENCE_REPO_ROOT,
): ConsequenceRegistry {
  const absPath = path.join(rootDir, CONSEQUENCES_REL_PATH);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing Season 1 consequence registry file "${CONSEQUENCES_REL_PATH}"`);
  }

  const parsed = assertObject(
    parseYaml(fs.readFileSync(absPath, 'utf8'), CONSEQUENCES_REL_PATH),
    CONSEQUENCES_REL_PATH,
  );
  if (parsed.id !== 'consequences') {
    throw new Error(
      `${CONSEQUENCES_REL_PATH}: YAML "id" (${String(parsed.id)}) must equal "consequences"`,
    );
  }
  const season = assertNonEmptyString(parsed.season, `${CONSEQUENCES_REL_PATH}: season`);
  if (season !== 'season-1') {
    throw new Error(`${CONSEQUENCES_REL_PATH}: season "${season}" must equal "season-1"`);
  }

  if (!Array.isArray(parsed.entries) || parsed.entries.length === 0) {
    throw new Error(`${CONSEQUENCES_REL_PATH}: entries must be a non-empty array`);
  }

  const entries: ConsequenceEntrySpec[] = [];
  const entriesById = new Map<string, ConsequenceEntrySpec>();

  for (let idx = 0; idx < parsed.entries.length; idx += 1) {
    const entryCtx = `${CONSEQUENCES_REL_PATH}: entries[${idx}]`;
    const obj = assertObject(parsed.entries[idx], entryCtx);
    const id = assertNonEmptyString(obj.id, `${entryCtx}.id`);
    const prefixMatch = id.match(CONSEQUENCE_ID_RE);
    if (!prefixMatch) {
      throw new Error(
        `${entryCtx}.id: "${id}" must start with flag_, unlock_, or alliance_ and use snake_case`,
      );
    }
    if (entriesById.has(id)) {
      throw new Error(`${CONSEQUENCES_REL_PATH}: duplicate consequence id "${id}"`);
    }

    const prefix = prefixMatch[1] as 'flag' | 'unlock' | 'alliance';
    const expected = EXPECTED_BY_PREFIX[prefix];
    const kind = assertNonEmptyString(obj.kind, `${entryCtx}.kind`);
    if (kind !== expected.kind) {
      throw new Error(
        `${entryCtx}.kind: "${kind}" mismatches prefix "${prefix}_" (expected "${expected.kind}")`,
      );
    }
    const typeLabel = assertNonEmptyString(obj.type, `${entryCtx}.type`);
    if (typeLabel !== expected.typeLabel) {
      throw new Error(
        `${entryCtx}.type: "${typeLabel}" mismatches kind "${kind}" (expected "${expected.typeLabel}")`,
      );
    }

    const sourceEpisode = assertOffWorldEpisodeId(
      obj.sourceEpisode,
      `${entryCtx}.sourceEpisode`,
    );
    const emittedIn = assertNonEmptyString(obj.emittedIn, `${entryCtx}.emittedIn`);

    if (!Array.isArray(obj.payoffEpisodes) || obj.payoffEpisodes.length === 0) {
      throw new Error(`${entryCtx}.payoffEpisodes: must be a non-empty array`);
    }
    const seenPayoffEpisodes = new Set<string>();
    const payoffEpisodes = obj.payoffEpisodes.map((ep, epIdx) => {
      const epId = assertOffWorldEpisodeId(ep, `${entryCtx}.payoffEpisodes[${epIdx}]`);
      if (seenPayoffEpisodes.has(epId)) {
        throw new Error(`${entryCtx}.payoffEpisodes: duplicate episode "${epId}"`);
      }
      seenPayoffEpisodes.add(epId);
      return epId;
    });

    const downstreamPayoff = assertNonEmptyString(
      obj.downstreamPayoff,
      `${entryCtx}.downstreamPayoff`,
    );

    const spec: ConsequenceEntrySpec = {
      id,
      kind: expected.kind,
      type: expected.typeLabel,
      sourceEpisode,
      emittedIn,
      payoffEpisodes,
      downstreamPayoff,
    };
    entries.push(spec);
    entriesById.set(id, spec);
  }

  return {
    rootDir,
    filePath: CONSEQUENCES_REL_PATH,
    id: 'consequences',
    season,
    entries,
    entriesById,
  };
}

/**
 * Resolves a registered Season 1 consequence entry by ID from docs/season-1/consequences.yaml.
 */
export function resolveConsequenceSpec(
  consequenceId: string,
  rootDir: string = DEFAULT_CONSEQUENCE_REPO_ROOT,
): ConsequenceEntrySpec | null {
  const registry = loadConsequenceRegistry(rootDir);
  return registry.entriesById.get(consequenceId) ?? null;
}

/**
 * Lists sorted Season 1 consequence IDs registered in docs/season-1/consequences.yaml.
 */
export function listConsequenceIds(
  rootDir: string = DEFAULT_CONSEQUENCE_REPO_ROOT,
): string[] {
  const registry = loadConsequenceRegistry(rootDir);
  return [...registry.entriesById.keys()].sort();
}
