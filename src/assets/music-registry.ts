/**
 * Music Registry Loader (ADR-0012).
 * Reads structured Culture Music Guides, Leitmotifs, and Score Cues from docs/music/.
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import path from 'node:path';
import { collectYamlFiles, readStemmedYamlObject } from './yaml-lite.ts';

export type MusicCueMode = 'one_shot' | 'loopable';
export type MusicCueStatus = 'locked' | 'pre_staged' | 'planned';

export interface MusicCultureGuideSpec {
  id: string;
  originScope: string;
  acousticInstrumentation: string;
  harmonicModesAndRhythmicPulse: string;
  mixGuardrails: string;
}

export interface MusicLeitmotifSpec {
  id: string;
  narrativeAnchor: string;
  intervalAndMelodicContour: string;
  orchestrationAndCulturalColor: string;
  cultureMusicIds?: string[];
  primaryCueAppearances: string[];
}

export interface MusicCueChunkSpec {
  index: number;
  name: string;
  timeWindow: string;
  durationMs: number;
  bpm: number;
  contextAdherence: 'low' | 'medium' | 'high';
  visualBeat: string;
  musicalScoring: string;
}

export interface MusicCueMasterSpecs {
  durationSec: number;
  sampleRateHz: number;
  channels: string;
  bitrateKbps: number;
  bytes: number;
  format: string;
  version?: string;
  draftFilename?: string;
}

export interface MusicCueSpec {
  id: string;
  kind: 'music_track';
  mode: MusicCueMode;
  modeNotes?: string;
  status: MusicCueStatus;
  statusNotes?: string;
  r2Key?: string;
  mimeType?: string;
  sha256?: string;
  provider?: string;
  model?: string;
  planFile?: string;
  backlogRefs?: string[];
  cultureMusicIds?: string[];
  leitmotifIds?: string[];
  masterSpecs?: MusicCueMasterSpecs;
  targetDurationMs?: number;
  targetDurationNotes?: string;
  structuralSplitAndPacingCurve?: string;
  tempoArc?: string;
  keyAndHarmonicArc?: string;
  instrumentationAndCulturalMix?: string;
  activeLeitmotifsNotes?: string;
  chunks?: MusicCueChunkSpec[];
  optionalDerivedEdit?: { id: string; notes: string };
  iterationLessons?: string[];
  promptFallback?: string;
  targetScopeAndPosture?: string;
  cultureAndLeitmotifsSummary?: string;
  tempoKeyAndLoopEngineering?: string;
}

export interface ResolvedRenderableMusicCue {
  id: string;
  kind: 'music_track';
  mode: MusicCueMode;
  status: MusicCueStatus;
  r2Key?: string;
  planFile?: string;
  promptFallback?: string;
  targetDurationMs?: number;
  provider?: string;
  model?: string;
  sourceFile: string;
}

export interface MusicRegistry {
  rootDir: string;
  culturesById: Map<string, { culture: MusicCultureGuideSpec; filePath: string }>;
  leitmotifsById: Map<string, { leitmotif: MusicLeitmotifSpec; filePath: string }>;
  cuesById: Map<string, { cue: MusicCueSpec; filePath: string }>;
  renderableCuesById: Map<string, ResolvedRenderableMusicCue>;
}

const VALID_CUE_MODES = new Set<string>(['one_shot', 'loopable']);
const VALID_CUE_STATUSES = new Set<string>(['locked', 'pre_staged', 'planned']);

function assertNonEmptyString(val: unknown, ctx: string): string {
  if (typeof val !== 'string' || val.trim().length === 0) {
    throw new Error(`${ctx}: must be a non-empty string`);
  }
  return val;
}

/**
 * Loads all structured YAML specs from docs/music/{cultures,leitmotifs,cues}/*.yaml.
 */
export function loadMusicRegistry(rootDir: string = process.cwd()): MusicRegistry {
  const musicDir = path.join(rootDir, 'docs', 'music');
  const culturesById = new Map<string, { culture: MusicCultureGuideSpec; filePath: string }>();
  const leitmotifsById = new Map<string, { leitmotif: MusicLeitmotifSpec; filePath: string }>();
  const cuesById = new Map<string, { cue: MusicCueSpec; filePath: string }>();
  const renderableCuesById = new Map<string, ResolvedRenderableMusicCue>();

  for (const absPath of collectYamlFiles(path.join(musicDir, 'cultures'))) {
    const { id, relFile, obj } = readStemmedYamlObject(rootDir, absPath);
    if (culturesById.has(id)) {
      throw new Error(`${relFile}: duplicate Culture Music Guide id "${id}"`);
    }
    const culture: MusicCultureGuideSpec = {
      id,
      originScope: assertNonEmptyString(obj.originScope, `${relFile}: originScope`),
      acousticInstrumentation: assertNonEmptyString(
        obj.acousticInstrumentation,
        `${relFile}: acousticInstrumentation`,
      ),
      harmonicModesAndRhythmicPulse: assertNonEmptyString(
        obj.harmonicModesAndRhythmicPulse,
        `${relFile}: harmonicModesAndRhythmicPulse`,
      ),
      mixGuardrails: assertNonEmptyString(obj.mixGuardrails, `${relFile}: mixGuardrails`),
    };
    culturesById.set(id, { culture, filePath: relFile });
  }

  for (const absPath of collectYamlFiles(path.join(musicDir, 'leitmotifs'))) {
    const { id, relFile, obj } = readStemmedYamlObject(rootDir, absPath);
    if (leitmotifsById.has(id) || culturesById.has(id)) {
      throw new Error(`${relFile}: duplicate Leitmotif id "${id}"`);
    }
    if (!Array.isArray(obj.primaryCueAppearances) || obj.primaryCueAppearances.length === 0) {
      throw new Error(`${relFile}: primaryCueAppearances must be a non-empty array`);
    }
    const leitmotif: MusicLeitmotifSpec = {
      id,
      narrativeAnchor: assertNonEmptyString(obj.narrativeAnchor, `${relFile}: narrativeAnchor`),
      intervalAndMelodicContour: assertNonEmptyString(
        obj.intervalAndMelodicContour,
        `${relFile}: intervalAndMelodicContour`,
      ),
      orchestrationAndCulturalColor: assertNonEmptyString(
        obj.orchestrationAndCulturalColor,
        `${relFile}: orchestrationAndCulturalColor`,
      ),
      ...(Array.isArray(obj.cultureMusicIds)
        ? { cultureMusicIds: obj.cultureMusicIds.map(String) }
        : {}),
      primaryCueAppearances: obj.primaryCueAppearances.map(String),
    };
    leitmotifsById.set(id, { leitmotif, filePath: relFile });
  }

  for (const absPath of collectYamlFiles(path.join(musicDir, 'cues'))) {
    const { id, relFile, obj } = readStemmedYamlObject(rootDir, absPath);
    if (cuesById.has(id) || culturesById.has(id) || leitmotifsById.has(id)) {
      throw new Error(`${relFile}: duplicate Score Cue id "${id}"`);
    }
    if (obj.kind !== 'music_track') {
      throw new Error(`${relFile}: Score Cue kind must be "music_track"`);
    }
    const modeRaw = assertNonEmptyString(obj.mode, `${relFile}: mode`);
    if (!VALID_CUE_MODES.has(modeRaw)) {
      throw new Error(`${relFile}: invalid mode "${modeRaw}" (expected one_shot | loopable)`);
    }
    const statusRaw = assertNonEmptyString(obj.status, `${relFile}: status`);
    if (!VALID_CUE_STATUSES.has(statusRaw)) {
      throw new Error(
        `${relFile}: invalid status "${statusRaw}" (expected locked | pre_staged | planned)`,
      );
    }

    const cue = {
      ...(obj as unknown as MusicCueSpec),
      id,
      kind: 'music_track' as const,
      mode: modeRaw as MusicCueMode,
      status: statusRaw as MusicCueStatus,
    };
    cuesById.set(id, { cue, filePath: relFile });

    if (cue.planFile || cue.promptFallback) {
      renderableCuesById.set(id, {
        id: cue.id,
        kind: 'music_track',
        mode: cue.mode,
        status: cue.status,
        ...(cue.r2Key ? { r2Key: cue.r2Key } : {}),
        ...(cue.planFile ? { planFile: cue.planFile } : {}),
        ...(cue.promptFallback ? { promptFallback: cue.promptFallback } : {}),
        ...(cue.targetDurationMs !== undefined ? { targetDurationMs: cue.targetDurationMs } : {}),
        ...(cue.provider ? { provider: cue.provider } : {}),
        ...(cue.model ? { model: cue.model } : {}),
        sourceFile: relFile,
      });
    }
  }

  return {
    rootDir,
    culturesById,
    leitmotifsById,
    cuesById,
    renderableCuesById,
  };
}

/**
 * Resolves a registered Score Cue with a planFile or promptFallback by ID from docs/music/cues/*.yaml.
 */
export function resolveMusicCueSpec(
  cueId: string,
  rootDir: string = process.cwd(),
): ResolvedRenderableMusicCue | null {
  const registry = loadMusicRegistry(rootDir);
  return registry.renderableCuesById.get(cueId) ?? null;
}

/**
 * Lists sorted renderable Score Cue IDs registered under docs/music/cues/*.yaml.
 */
export function listRenderableMusicCueIds(rootDir: string = process.cwd()): string[] {
  const registry = loadMusicRegistry(rootDir);
  return [...registry.renderableCuesById.keys()].sort();
}

/**
 * Lists all sorted Score Cue IDs (including planned stubs) registered under docs/music/cues/*.yaml.
 */
export function listAllMusicCueIds(rootDir: string = process.cwd()): string[] {
  const registry = loadMusicRegistry(rootDir);
  return [...registry.cuesById.keys()].sort();
}
