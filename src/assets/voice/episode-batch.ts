/**
 * Compiled Episode Manifest batch synthesis (--episode) with --skip-existing resume
 * and Dry Studio Master audioEffect stripping.
 */

import fs from 'node:fs';
import path from 'node:path';
import type { AudioEffect, PacingMode } from '../../schema/manifest.ts';
import { resolveDraftOutputPath } from '../render-art.ts';
import { detectAudioFormat } from '../music/audio-format.ts';
import { computeSha256, DEFAULT_VAULT_DIR, loadLocalEpisodeManifest } from '../vault.ts';
import {
  resolveElevenLabsVoiceConfig,
  validateElevenLabsCliOptions,
} from './elevenlabs.ts';
import {
  buildVoiceAudioPostProcessFilters,
  countSpokenWords,
  normalizeOutputPathExtension,
  resolveEffectiveVoicePacing,
  summarizeVoiceQa,
} from './pacing.ts';
import { assertValidOption, DEFAULT_EPISODE_VOICE_REPORT_FILENAME } from './shared.ts';
import { renderVoiceAsset } from './single.ts';
import {
  VALID_VOICE_PROVIDERS,
  type FfmpegVoiceExecImpl,
  type RenderVoiceAssetOptions,
  type RenderVoiceDryRunResult,
  type RenderVoiceLiveResult,
  type VoiceProvider,
} from './types.ts';

export interface RenderEpisodeManifestVoicesOptions {
  episode: string;
  provider?: string;
  voiceProfiles?: string[];
  lines?: string[];
  outDir?: string;
  skipExisting?: boolean;
  model?: string;
  outputFormat?: string;
  dictId?: string;
  dictVersion?: string;
  noDictionary?: boolean;
  stability?: number;
  speed?: number;
  voiceTag?: string;
  tempo?: number;
  maxPauseSec?: number;
  profilePacing?: boolean;
  live?: boolean;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  execFfmpegImpl?: FfmpegVoiceExecImpl;
}

export interface EpisodeVoiceLineMeta {
  episodeId: string;
  nodeId: string;
  lineId: string;
  voiceProfileId: string;
  speakerName: string;
  text: string;
  toneInstruction: string;
  audioEffect: AudioEffect;
  pacingMode: PacingMode;
  ttsCacheKey: string;
  skippedExisting: boolean;
}

export type EpisodeVoiceLineResult =
  | (RenderVoiceDryRunResult & EpisodeVoiceLineMeta)
  | (Omit<RenderVoiceLiveResult, 'written'> & { written: boolean } & EpisodeVoiceLineMeta);

export interface RenderEpisodeManifestVoicesResult {
  mode: 'dry-run' | 'live';
  written: boolean;
  episodeId: string;
  episodeTitle: string;
  schemaVersion: string;
  provider: VoiceProvider;
  outDir: string;
  reportPath: string;
  skipExisting: boolean;
  filters: {
    voiceProfiles?: string[];
    lines?: string[];
  };
  totalLines: number;
  renderedCount: number;
  skippedExistingCount: number;
  qaWarningLineCount: number;
  lines: EpisodeVoiceLineResult[];
}

function resolveExistingEpisodeLineAudioPath(
  vaultDir: string,
  relOutWav: string,
  provider: VoiceProvider,
  outputFormat?: string,
  hasAudioPostProcessing = false,
): string | undefined {
  const wavPath = resolveDraftOutputPath(vaultDir, relOutWav);
  const mp3Path = resolveDraftOutputPath(
    vaultDir,
    normalizeOutputPathExtension(relOutWav, 'mp3'),
  );
  const candidates: string[] = hasAudioPostProcessing
    ? [wavPath]
    : provider === 'elevenlabs'
      ? outputFormat && /^mp3_/i.test(outputFormat)
        ? [mp3Path]
        : outputFormat && /^pcm_/i.test(outputFormat)
          ? [wavPath]
          : [wavPath, mp3Path]
      : [wavPath];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return undefined;
}

function loadPriorEpisodeVoiceReportLines(reportPath: string): Map<string, Record<string, unknown>> {
  const byLineId = new Map<string, Record<string, unknown>>();
  if (!fs.existsSync(reportPath) || !fs.statSync(reportPath).isFile()) {
    return byLineId;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(reportPath, 'utf8')) as unknown;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      !Array.isArray((parsed as { lines?: unknown }).lines)
    ) {
      return byLineId;
    }
    for (const rawEntry of (parsed as { lines: unknown[] }).lines) {
      if (!rawEntry || typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
        continue;
      }
      const lineId = (rawEntry as { lineId?: unknown }).lineId;
      if (typeof lineId === 'string' && lineId.length > 0) {
        byLineId.set(lineId, rawEntry as Record<string, unknown>);
      }
    }
  } catch {
    return new Map();
  }
  return byLineId;
}

function canSkipExistingEpisodeLine(options: {
  prior: Record<string, unknown> | undefined;
  lineTtsCacheKey: string;
  voice: string;
  pacingMode: PacingMode;
  onDiskSha256: string;
  dryMeta: RenderVoiceDryRunResult;
}): boolean {
  const { prior, lineTtsCacheKey, voice, pacingMode, onDiskSha256, dryMeta } = options;
  if (!prior) {
    return false;
  }
  if (prior.ttsCacheKey !== lineTtsCacheKey) {
    return false;
  }
  if (prior.voice !== voice) {
    return false;
  }
  if (prior.pacingMode !== pacingMode) {
    return false;
  }
  if (typeof prior.sha256 !== 'string' || prior.sha256 !== onDiskSha256) {
    return false;
  }
  if (dryMeta.phoneticHint.trim().length > 0) {
    const priorLocators = JSON.stringify(prior.pronunciationDictionaryLocators ?? null);
    const currentLocators = JSON.stringify(dryMeta.pronunciationDictionaryLocators ?? null);
    if (priorLocators !== currentLocators) {
      return false;
    }
  }
  return true;
}

/**
 * Validates and optionally synthesizes all targeted dialogue lines from a compiled Episode Manifest
 * inside .sg2-vault/drafts/<outDir>/ while enforcing the Dry Studio Master Rule (never baking
 * audioEffect into TTS DSP). Defaults to provider=elevenlabs and live=false.
 */
export async function renderEpisodeManifestVoices(
  options: RenderEpisodeManifestVoicesOptions,
): Promise<RenderEpisodeManifestVoicesResult> {
  if (typeof options.episode !== 'string' || options.episode.trim().length === 0) {
    throw new Error('Episode ID or manifest path (--episode) must be a non-empty string');
  }
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);
  const skipExisting = Boolean(options.skipExisting);

  const provider = assertValidOption(
    options.provider ?? 'elevenlabs',
    VALID_VOICE_PROVIDERS,
    'provider',
  );
  if (provider === 'elevenlabs-design') {
    throw new Error(
      '--episode manifest batch mode supports --provider elevenlabs, openai, or openrouter only',
    );
  }
  buildVoiceAudioPostProcessFilters({
    tempo: options.tempo,
    maxPauseSec: options.maxPauseSec,
  });
  const effectiveModel =
    provider === 'elevenlabs'
      ? resolveElevenLabsVoiceConfig({
          rootDir,
          env: options.env,
          model: options.model,
          live: false,
        }).model
      : options.model;
  validateElevenLabsCliOptions({
    provider,
    model: effectiveModel,
    outputFormat: options.outputFormat,
    dictId: options.dictId,
    dictVersion: options.dictVersion,
    noDictionary: options.noDictionary,
    stability: options.stability,
    speed: options.speed,
    voiceTag: options.voiceTag,
  });

  const manifest = loadLocalEpisodeManifest(options.episode.trim(), rootDir);
  const outDir = options.outDir ?? `episodes/${manifest.episodeId}`;
  resolveDraftOutputPath(vaultDir, outDir);
  const reportPath = resolveDraftOutputPath(
    vaultDir,
    path.posix.join(outDir, DEFAULT_EPISODE_VOICE_REPORT_FILENAME),
  );

  const profileFilter =
    options.voiceProfiles && options.voiceProfiles.length > 0
      ? [...options.voiceProfiles]
      : undefined;
  if (profileFilter) {
    for (const vpId of profileFilter) {
      if (!Object.prototype.hasOwnProperty.call(manifest.voiceProfiles, vpId)) {
        throw new Error(
          `Unknown voiceProfileId "${vpId}" in episode "${manifest.episodeId}" manifest`,
        );
      }
    }
  }
  const profileSet = profileFilter ? new Set(profileFilter) : undefined;
  const lineFilter =
    options.lines && options.lines.length > 0 ? [...options.lines] : undefined;
  const lineSet = lineFilter ? new Set(lineFilter) : undefined;

  const allNodes = Object.entries(manifest.dialogueGraph.nodes);
  const nodeLines = allNodes.flatMap(([nodeId, node]) =>
    node.lines.map((line) => ({ nodeId, line })),
  );
  const banterLines = (manifest.fieldBanter ?? []).flatMap((banter) =>
    banter.lines.map((line) => ({ nodeId: banter.id, line })),
  );
  const orderedLines = [...nodeLines, ...banterLines];

  const profileFilteredLines = profileSet
    ? orderedLines.filter((item) => profileSet.has(item.line.voiceProfile))
    : orderedLines;
  if (profileFilteredLines.length === 0) {
    throw new Error(`Episode "${manifest.episodeId}" filters matched 0 lines`);
  }

  if (lineSet) {
    const availableLineIds = new Set(profileFilteredLines.map((item) => item.line.id));
    for (const reqLineId of lineSet) {
      if (!availableLineIds.has(reqLineId)) {
        throw new Error(
          `Unknown line id "${reqLineId}" for filtered episode "${manifest.episodeId}" lines`,
        );
      }
    }
  }

  const targetedLines = lineSet
    ? profileFilteredLines.filter((item) => lineSet.has(item.line.id))
    : profileFilteredLines;
  if (targetedLines.length === 0) {
    throw new Error(`Episode "${manifest.episodeId}" filters matched 0 lines`);
  }

  const priorLinesById =
    live && skipExisting ? loadPriorEpisodeVoiceReportLines(reportPath) : new Map();
  const results: EpisodeVoiceLineResult[] = [];
  for (const item of targetedLines) {
    const line = item.line;
    const vp = manifest.voiceProfiles[line.voiceProfile];
    if (!vp) {
      throw new Error(
        `Dialogue line "${line.id}" references missing voiceProfile "${line.voiceProfile}" in episode "${manifest.episodeId}"`,
      );
    }

    const voice =
      provider === 'elevenlabs'
        ? (vp.elevenlabsVoiceId?.trim() ?? '')
        : (vp.openaiVoice?.trim() ?? '');
    if (!voice) {
      const missingField = provider === 'elevenlabs' ? 'elevenlabsVoiceId' : 'openaiVoice';
      throw new Error(
        `VoiceProfile "${vp.id}" in episode "${manifest.episodeId}" is missing ${missingField} for --provider ${provider}`,
      );
    }

    const pacingMode: PacingMode = line.pacingMode ?? 'standard_banter';
    const effectivePacing = resolveEffectiveVoicePacing({
      profilePacing: options.profilePacing,
      voiceProfileId: vp.id,
      pacingMode,
      voiceTag: options.voiceTag,
      stability: options.stability,
      maxPauseSec: options.maxPauseSec,
      tempo: options.tempo,
    });
    const {
      tempo: lineTempo,
      maxPauseSec: lineMaxPauseSec,
      filtersApplied: lineFiltersApplied,
    } = buildVoiceAudioPostProcessFilters({
      tempo: effectivePacing.tempo,
      maxPauseSec: effectivePacing.maxPauseSec,
    });
    // Dry Studio Master Rule: never forward audioEffect to TTS DSP; preserve only as metadata.
    const audioEffect: AudioEffect = line.audioEffect ?? 'none';
    const relOut = path.posix.join(outDir, `${line.id}.wav`);
    const renderOptions: RenderVoiceAssetOptions = {
      provider,
      voice,
      text: line.text,
      outName: relOut,
      voiceProfileId: vp.id,
      cultureVoiceId: vp.cultureVoiceId,
      actorPrompt: vp.actorPrompt,
      toneInstruction: line.toneInstruction,
      pacingMode,
      ...(options.model !== undefined ? { model: options.model } : {}),
      ...(provider === 'elevenlabs' && options.outputFormat !== undefined
        ? { outputFormat: options.outputFormat }
        : {}),
      ...(provider === 'elevenlabs' && options.dictId !== undefined
        ? { dictId: options.dictId }
        : {}),
      ...(provider === 'elevenlabs' && options.dictVersion !== undefined
        ? { dictVersion: options.dictVersion }
        : {}),
      ...(provider === 'elevenlabs' && options.noDictionary === true
        ? { noDictionary: true }
        : {}),
      ...(provider === 'elevenlabs' && effectivePacing.stability !== undefined
        ? { stability: effectivePacing.stability }
        : {}),
      ...(provider === 'elevenlabs' && options.speed !== undefined
        ? { speed: options.speed }
        : {}),
      ...(provider === 'elevenlabs' && effectivePacing.voiceTag !== undefined
        ? { voiceTag: effectivePacing.voiceTag }
        : {}),
      ...(lineTempo !== undefined ? { tempo: lineTempo } : {}),
      ...(lineMaxPauseSec !== undefined ? { maxPauseSec: lineMaxPauseSec } : {}),
      rootDir,
      vaultDir,
      env: options.env,
      fetchImpl: options.fetchImpl,
      ...(options.execFfmpegImpl !== undefined ? { execFfmpegImpl: options.execFfmpegImpl } : {}),
    };

    const lineMetaBase = {
      episodeId: manifest.episodeId,
      nodeId: item.nodeId,
      lineId: line.id,
      voiceProfileId: vp.id,
      speakerName: line.speakerName,
      text: line.text,
      toneInstruction: line.toneInstruction,
      audioEffect,
      pacingMode,
      ttsCacheKey: line.ttsCacheKey,
    };

    const existingPath =
      live && skipExisting
        ? resolveExistingEpisodeLineAudioPath(
            vaultDir,
            relOut,
            provider,
            options.outputFormat,
            lineFiltersApplied.length > 0,
          )
        : undefined;

    if (existingPath) {
      const dryMeta = await renderVoiceAsset({ ...renderOptions, live: false });
      if (dryMeta.mode !== 'dry-run') {
        throw new Error(`Expected dry-run metadata for skipped line "${line.id}"`);
      }
      const audioBuffer = fs.readFileSync(existingPath);
      const onDiskSha256 = computeSha256(audioBuffer);
      const prior = priorLinesById.get(line.id);

      if (
        canSkipExistingEpisodeLine({
          prior,
          lineTtsCacheKey: line.ttsCacheKey,
          voice,
          pacingMode,
          onDiskSha256,
          dryMeta,
        })
      ) {
        const detectedRaw = detectAudioFormat(audioBuffer);
        const detectedFormat =
          detectedRaw === 'wav' || detectedRaw === 'mp3' ? detectedRaw : undefined;
        const qa = summarizeVoiceQa(audioBuffer, path.basename(existingPath), {
          wordCount: countSpokenWords(dryMeta.spokenText),
          pacingMode,
        });

        results.push({
          ...dryMeta,
          mode: 'live',
          written: false,
          ...(detectedFormat ? { detectedFormat } : {}),
          outputPath: existingPath,
          sha256: onDiskSha256,
          bytes: audioBuffer.byteLength,
          qa,
          ...lineMetaBase,
          skippedExisting: true,
        });
        continue;
      }
    }

    const rendered = await renderVoiceAsset({ ...renderOptions, live });
    results.push({
      ...rendered,
      ...lineMetaBase,
      skippedExisting: false,
    });
  }

  const report: RenderEpisodeManifestVoicesResult = {
    mode: live ? 'live' : 'dry-run',
    written: live,
    episodeId: manifest.episodeId,
    episodeTitle: manifest.title,
    schemaVersion: manifest.schemaVersion,
    provider,
    outDir,
    reportPath,
    skipExisting,
    filters: {
      ...(profileFilter !== undefined ? { voiceProfiles: profileFilter } : {}),
      ...(lineFilter !== undefined ? { lines: lineFilter } : {}),
    },
    totalLines: results.length,
    renderedCount: results.filter((entry) => entry.written).length,
    skippedExistingCount: results.filter((entry) => entry.skippedExisting).length,
    qaWarningLineCount: results.filter((entry) => entry.mode === 'live' && entry.qa.warnings.length > 0)
      .length,
    lines: results,
  };

  if (live) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }

  return report;
}
