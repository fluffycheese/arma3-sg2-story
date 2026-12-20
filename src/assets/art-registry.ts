/**
 * Zero-Dependency YAML Parser & Art Registry Loader (ADR-0012).
 * Reads structured Visual Profile, Backdrop, and Motion Shot-List specs from docs/art/.
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  assertExpectedId,
  assertObject,
  collectYamlFiles,
  parseYaml,
} from './yaml-lite.ts';

export { parseYaml };

export interface ArtProfileAssetSpec {
  id: string;
  kind: 'portrait' | 'character_ref';
  status: string;
  wave?: string;
  kit?: string;
  r2Key?: string;
  mimeType?: string;
  sha256?: string;
  size?: string;
  background?: string;
  refs?: string[];
  refNote?: string;
  promptLabel?: string;
  prompt?: string;
}

export interface ArtVisualProfileSpec {
  id: string;
  characterName: string;
  unitId?: string;
  voiceProfileId?: string;
  castingTier: 'regular' | 'recurring_guest' | 'one_off_guest';
  cultureVisualId: string;
  targetDebut?: string;
  status?: string;
  vaultStatus?: string;
  statusNotes?: string;
  layer1Identity?: string | string[];
  gazeRule?: string;
  layer2Overrides?: string | string[];
  armorAndSilhouette?: string[];
  signatureWeapon?: string;
  composableFormula?: string;
  turnaroundPrompt?: string;
  notes?: string;
  assets: ArtProfileAssetSpec[];
}

export interface ArtBackdropSpec {
  id: string;
  kind: 'backdrop';
  category: 'showcase_16_9' | 'hero_scene' | 'portrait_backdrop' | 'intro_plate';
  status: string;
  r2Key: string;
  mimeType?: string;
  sha256?: string;
  zoneId?: string;
  flippable?: boolean;
  basePerspective?: string;
  defaultSpeakers?: string[];
  defaultBindings?: string;
  overrideNotes?: string;
  wave?: string;
  kit?: string;
  episodeScope?: string;
  placement?: string;
  size?: string;
  renderSize?: string;
  background?: string;
  refSpec?: string;
  refs?: string[];
  workflowNotes?: string;
  visualComposition?: string;
  poiPatternNote?: string;
  shotRef?: string;
  prompt?: string;
}

export interface ArtShotlistShotSpec {
  id: string;
  window: string;
  transitionIn: string;
  plateR2Key: string;
  sourceSize: string;
  camera: string;
  notes: string;
}

export interface ArtVideoMasterSpec {
  id: string;
  r2Key: string;
  kind: 'video_clip';
  mimeType: string;
  sha256: string;
  episodeScopeAndNotes: string;
}

export interface ArtCreditsSafeZoneSpec {
  timeWindow: string;
  shotCoverage: string;
  creditTierAndSource: string;
  safeZoneAndContrastGuardrails: string;
}

export interface ArtShotlistSpec {
  id: string;
  kind: 'shotlist';
  title?: string;
  planFile?: string;
  audioTrack?: string;
  duration?: string;
  resolution?: string;
  fps?: number;
  totalFrames?: number;
  fadeInSec?: number;
  fadeOutStartSec?: number;
  fadeOutDurationSec?: number;
  description?: string;
  variants?: Record<string, string>;
  startKeyframePrompt?: string;
  endKeyframePrompt?: string;
  cameraMotionLightingPrompt?: string;
  referenceAssets?: Array<string | { r2Key: string; note?: string }>;
  shots?: ArtShotlistShotSpec[];
  videoMasters?: ArtVideoMasterSpec[];
  creditsSafeZones?: ArtCreditsSafeZoneSpec[];
}

export interface ResolvedRenderableArtAsset {
  id: string;
  kind: 'portrait' | 'character_ref' | 'backdrop';
  status: string;
  r2Key: string;
  size?: string;
  renderSize?: string;
  background?: string;
  refs?: string[];
  prompt?: string;
  sourceFile: string;
}

export interface ArtRegistry {
  rootDir: string;
  profilesById: Map<string, { profile: ArtVisualProfileSpec; filePath: string }>;
  profileAssetsById: Map<
    string,
    { profile: ArtVisualProfileSpec; asset: ArtProfileAssetSpec; filePath: string }
  >;
  backdropsById: Map<string, { backdrop: ArtBackdropSpec; filePath: string }>;
  shotlistsById: Map<string, { shotlist: ArtShotlistSpec; filePath: string }>;
  videoMastersById: Map<
    string,
    { master: ArtVideoMasterSpec; shotlist: ArtShotlistSpec; filePath: string }
  >;
  renderableAssetsById: Map<string, ResolvedRenderableArtAsset>;
}

/**
 * Loads all structured YAML specs from docs/art/{profiles,backdrops,shotlists}/*.yaml.
 */
export function loadArtRegistry(rootDir: string = process.cwd()): ArtRegistry {
  const artDir = path.join(rootDir, 'docs', 'art');
  const profilesById = new Map<string, { profile: ArtVisualProfileSpec; filePath: string }>();
  const profileAssetsById = new Map<
    string,
    { profile: ArtVisualProfileSpec; asset: ArtProfileAssetSpec; filePath: string }
  >();
  const backdropsById = new Map<string, { backdrop: ArtBackdropSpec; filePath: string }>();
  const shotlistsById = new Map<string, { shotlist: ArtShotlistSpec; filePath: string }>();
  const videoMastersById = new Map<
    string,
    { master: ArtVideoMasterSpec; shotlist: ArtShotlistSpec; filePath: string }
  >();
  const renderableAssetsById = new Map<string, ResolvedRenderableArtAsset>();

  for (const absPath of collectYamlFiles(path.join(artDir, 'profiles'))) {
    const relFile = path.relative(rootDir, absPath).split(path.sep).join('/');
    const parsed = assertObject(parseYaml(fs.readFileSync(absPath, 'utf8'), relFile), relFile);
    const id = assertExpectedId(parsed, absPath, relFile);
    const profile = {
      ...(parsed as unknown as ArtVisualProfileSpec),
      assets: Array.isArray(parsed.assets) ? (parsed.assets as ArtProfileAssetSpec[]) : [],
    };
    if (profilesById.has(id)) {
      throw new Error(`${relFile}: duplicate Visual Profile id "${id}"`);
    }
    profilesById.set(id, { profile, filePath: relFile });

    for (const asset of profile.assets) {
      if (!asset || typeof asset.id !== 'string' || asset.id.trim().length === 0) {
        throw new Error(`${relFile}: profile asset entry missing non-empty "id"`);
      }
      if (profileAssetsById.has(asset.id) || backdropsById.has(asset.id)) {
        throw new Error(`${relFile}: duplicate art asset id "${asset.id}"`);
      }
      profileAssetsById.set(asset.id, { profile, asset, filePath: relFile });
      if (asset.prompt) {
        renderableAssetsById.set(asset.id, {
          id: asset.id,
          kind: asset.kind,
          status: asset.status,
          r2Key: asset.r2Key ?? `${asset.id}.png`,
          size: asset.size,
          background: asset.background,
          refs: asset.refs,
          prompt: asset.prompt,
          sourceFile: relFile,
        });
      }
    }
  }

  for (const absPath of collectYamlFiles(path.join(artDir, 'backdrops'))) {
    const relFile = path.relative(rootDir, absPath).split(path.sep).join('/');
    const parsed = assertObject(parseYaml(fs.readFileSync(absPath, 'utf8'), relFile), relFile);
    const id = assertExpectedId(parsed, absPath, relFile);
    const backdrop = parsed as unknown as ArtBackdropSpec;
    if (backdropsById.has(id) || profileAssetsById.has(id)) {
      throw new Error(`${relFile}: duplicate backdrop id "${id}"`);
    }
    backdropsById.set(id, { backdrop, filePath: relFile });
    if (backdrop.prompt) {
      renderableAssetsById.set(id, {
        id: backdrop.id,
        kind: 'backdrop',
        status: backdrop.status,
        r2Key: backdrop.r2Key,
        size: backdrop.size,
        renderSize: backdrop.renderSize,
        background: backdrop.background,
        refs: backdrop.refs,
        prompt: backdrop.prompt,
        sourceFile: relFile,
      });
    }
  }

  for (const absPath of collectYamlFiles(path.join(artDir, 'shotlists'))) {
    const relFile = path.relative(rootDir, absPath).split(path.sep).join('/');
    const parsed = assertObject(parseYaml(fs.readFileSync(absPath, 'utf8'), relFile), relFile);
    const id = assertExpectedId(parsed, absPath, relFile);
    const shotlist = parsed as unknown as ArtShotlistSpec;
    if (shotlistsById.has(id)) {
      throw new Error(`${relFile}: duplicate shotlist id "${id}"`);
    }
    shotlistsById.set(id, { shotlist, filePath: relFile });
    for (const master of shotlist.videoMasters ?? []) {
      if (videoMastersById.has(master.id)) {
        throw new Error(`${relFile}: duplicate video master id "${master.id}"`);
      }
      videoMastersById.set(master.id, { master, shotlist, filePath: relFile });
    }
  }

  return {
    rootDir,
    profilesById,
    profileAssetsById,
    backdropsById,
    shotlistsById,
    videoMastersById,
    renderableAssetsById,
  };
}

/**
 * Resolves a renderable asset spec by ID (portrait_*, fullbody_*, backdrop_*, intro_s01_*).
 */
export function resolveArtAssetSpec(
  assetId: string,
  rootDir: string = process.cwd(),
): ResolvedRenderableArtAsset | null {
  const registry = loadArtRegistry(rootDir);
  return registry.renderableAssetsById.get(assetId) ?? null;
}

/**
 * Lists sorted renderable asset IDs registered across docs/art/{profiles,backdrops}/*.yaml.
 */
export function listRenderableArtAssetIds(rootDir: string = process.cwd()): string[] {
  const registry = loadArtRegistry(rootDir);
  return [...registry.renderableAssetsById.keys()].sort();
}
