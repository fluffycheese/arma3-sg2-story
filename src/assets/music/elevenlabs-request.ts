/**
 * Stateless ElevenLabs Music API (POST /v1/music) request builder for prompt and composition plan modes (ADR-0010).
 */

import fs from 'node:fs';
import path from 'node:path';
import { validateAndCheckCompositionPlan } from './composition-plan.ts';
import { checkMusicPromptHygiene, ELEVENLABS_OUTPUT_FORMAT_RE } from './shared.ts';
import {
  DEFAULT_ELEVENLABS_MUSIC_MODEL,
  ELEVENLABS_MUSIC_URL,
  MAX_ELEVENLABS_MUSIC_LENGTH_MS,
  MIN_ELEVENLABS_MUSIC_LENGTH_MS,
} from './types.ts';
import type { BuildElevenLabsMusicRequestOptions, BuiltElevenLabsMusicRequest } from './types.ts';

/**
 * Validates parameters and builds a stateless ElevenLabs Music API (POST /v1/music) JSON request
 * supporting mutually exclusive Prompt Mode and Composition Plan Mode.
 */
export function buildElevenLabsMusicRequest(
  options: BuildElevenLabsMusicRequestOptions,
): BuiltElevenLabsMusicRequest {
  if (options.refPaths && options.refPaths.length > 0) {
    throw new Error('--ref visual keyframes are supported only for --provider openrouter');
  }

  const model = (options.model ?? DEFAULT_ELEVENLABS_MUSIC_MODEL).trim();
  if (!model) {
    throw new Error('ElevenLabs music model must be a non-empty string');
  }

  if (
    options.seed !== undefined &&
    (typeof options.seed !== 'number' || !Number.isInteger(options.seed))
  ) {
    throw new Error(`Invalid seed "${String(options.seed)}": expected an integer`);
  }

  let outputFormat: string | undefined;
  if (options.outputFormat !== undefined) {
    if (
      typeof options.outputFormat !== 'string' ||
      !ELEVENLABS_OUTPUT_FORMAT_RE.test(options.outputFormat)
    ) {
      throw new Error(
        `Invalid outputFormat "${String(options.outputFormat)}": expected a non-empty token matching ${ELEVENLABS_OUTPUT_FORMAT_RE.source}`,
      );
    }
    outputFormat = options.outputFormat;
  }

  const url = outputFormat
    ? `${ELEVENLABS_MUSIC_URL}?output_format=${encodeURIComponent(outputFormat)}`
    : ELEVENLABS_MUSIC_URL;

  const hasPrompt = options.prompt !== undefined;
  const hasPlan = options.plan !== undefined;
  const hasPlanFile = options.planFile !== undefined;

  if (hasPlan && hasPlanFile) {
    throw new Error('Specify either plan or planFile, not both');
  }

  const isPlanMode = hasPlan || hasPlanFile;
  if (hasPrompt && isPlanMode) {
    throw new Error('Specify either prompt/promptFile or plan/planFile, not both');
  }
  if (!hasPrompt && !isPlanMode) {
    throw new Error('ElevenLabs music request requires either prompt or plan/planFile');
  }

  if (isPlanMode) {
    if (options.lengthMs !== undefined) {
      throw new Error(
        'Specify either lengthMs (prompt mode) or plan/planFile (composition plan mode), not both',
      );
    }

    let rawPlan: unknown = options.plan;
    if (hasPlanFile) {
      if (typeof options.planFile !== 'string' || options.planFile.trim().length === 0) {
        throw new Error('Composition plan file path must be a non-empty string');
      }
      const rootDir = options.rootDir ?? process.cwd();
      const absPlanPath = path.resolve(rootDir, options.planFile);
      if (!fs.existsSync(absPlanPath) || !fs.statSync(absPlanPath).isFile()) {
        throw new Error(`Composition plan file not found: ${options.planFile}`);
      }
      const rawJsonText = fs.readFileSync(absPlanPath, 'utf8');
      try {
        rawPlan = JSON.parse(rawJsonText) as unknown;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new Error(`Invalid JSON in composition plan file "${options.planFile}": ${msg}`);
      }
    }

    const validated = validateAndCheckCompositionPlan(rawPlan, model);
    const isV1 = validated.planSchema === 'v1';
    const respectSectionsDurations = isV1
      ? (options.respectSectionsDurations ?? true)
      : undefined;

    const payload: Record<string, unknown> = {
      model_id: model,
      composition_plan: validated.plan,
      ...(isV1 ? { respect_sections_durations: respectSectionsDurations } : {}),
      ...(options.seed !== undefined ? { seed: options.seed } : {}),
    };

    return {
      url,
      kind: 'json',
      body: JSON.stringify(payload),
      contentType: 'application/json',
      inputMode: 'composition_plan',
      model,
      planSchema: validated.planSchema,
      ...(outputFormat !== undefined ? { outputFormat } : {}),
      ...(respectSectionsDurations !== undefined ? { respectSectionsDurations } : {}),
      sectionCount: validated.sectionCount,
      totalDurationMs: validated.totalDurationMs,
    };
  }

  const prompt = options.prompt ?? '';
  if (typeof prompt !== 'string' || prompt.trim().length === 0) {
    throw new Error('Music prompt must be a non-empty string');
  }
  const hygieneViolation = checkMusicPromptHygiene(prompt);
  if (hygieneViolation) {
    throw new Error(hygieneViolation);
  }

  if (
    options.lengthMs !== undefined &&
    (typeof options.lengthMs !== 'number' ||
      !Number.isInteger(options.lengthMs) ||
      options.lengthMs < MIN_ELEVENLABS_MUSIC_LENGTH_MS ||
      options.lengthMs > MAX_ELEVENLABS_MUSIC_LENGTH_MS)
  ) {
    throw new Error(
      `Invalid lengthMs "${String(options.lengthMs)}": expected an integer between ${MIN_ELEVENLABS_MUSIC_LENGTH_MS} and ${MAX_ELEVENLABS_MUSIC_LENGTH_MS}`,
    );
  }

  const forceInstrumental = options.forceInstrumental ?? true;
  const payload: Record<string, unknown> = {
    model_id: model,
    prompt,
    force_instrumental: forceInstrumental,
  };
  if (options.lengthMs !== undefined) {
    payload.music_length_ms = options.lengthMs;
  }

  return {
    url,
    kind: 'json',
    body: JSON.stringify(payload),
    contentType: 'application/json',
    inputMode: 'prompt',
    model,
    ...(outputFormat !== undefined ? { outputFormat } : {}),
    forceInstrumental,
    ...(options.lengthMs !== undefined ? { lengthMs: options.lengthMs } : {}),
  };
}
