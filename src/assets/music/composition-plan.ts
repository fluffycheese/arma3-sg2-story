/**
 * ElevenLabs Music composition_plan validation (v1 sections and v2 chunks) with hygiene checks (ADR-0010).
 */

import { checkMusicPromptHygiene } from './shared.ts';
import {
  MAX_ELEVENLABS_CHUNK_DURATION_MS,
  MAX_ELEVENLABS_CHUNK_LINE_CHARS,
  MAX_ELEVENLABS_CHUNK_STYLES,
  MAX_ELEVENLABS_MUSIC_LENGTH_MS,
  MAX_ELEVENLABS_PLAN_CHUNKS,
  MAX_ELEVENLABS_PLAN_SECTIONS,
  MIN_ELEVENLABS_CHUNK_DURATION_MS,
  MIN_ELEVENLABS_MUSIC_LENGTH_MS,
  MIN_ELEVENLABS_SECTION_DURATION_MS,
  VALID_ELEVENLABS_CONTEXT_ADHERENCE,
} from './types.ts';
import type {
  ElevenLabsCompositionSection,
  ElevenLabsContextAdherence,
  ElevenLabsGenerationChunk,
  ValidatedElevenLabsCompositionPlan,
} from './types.ts';

function assertCleanCompositionPlanText(value: string, fieldPath: string): void {
  const violation = checkMusicPromptHygiene(value);
  if (violation) {
    throw new Error(`${violation} (in ${fieldPath})`);
  }
}

function validatePlanStringArray(
  value: unknown,
  fieldPath: string,
  options?: { requireNonEmptyArray?: boolean; requireNonEmptyItems?: boolean; maxItems?: number },
): string[] {
  if (!Array.isArray(value)) {
    throw new Error(`${fieldPath} must be an array of strings`);
  }
  if (options?.requireNonEmptyArray && value.length === 0) {
    throw new Error(`${fieldPath} must be a non-empty array of strings`);
  }
  if (options?.maxItems !== undefined && value.length > options.maxItems) {
    throw new Error(`${fieldPath} must have at most ${options.maxItems} items`);
  }
  const out: string[] = [];
  for (let i = 0; i < value.length; i += 1) {
    const item = value[i];
    if (typeof item !== 'string') {
      throw new Error(`${fieldPath}[${i}] must be a string`);
    }
    if (options?.requireNonEmptyItems && item.trim().length === 0) {
      throw new Error(`${fieldPath}[${i}] must be a non-empty string`);
    }
    assertCleanCompositionPlanText(item, `${fieldPath}[${i}]`);
    out.push(item);
  }
  return out;
}

function assertValidTotalPlanDuration(totalDurationMs: number): void {
  if (
    totalDurationMs < MIN_ELEVENLABS_MUSIC_LENGTH_MS ||
    totalDurationMs > MAX_ELEVENLABS_MUSIC_LENGTH_MS
  ) {
    throw new Error(
      `composition_plan total duration ${totalDurationMs}ms must be between ${MIN_ELEVENLABS_MUSIC_LENGTH_MS} and ${MAX_ELEVENLABS_MUSIC_LENGTH_MS}ms`,
    );
  }
}

function validateV1CompositionPlan(
  planObj: Record<string, unknown>,
): ValidatedElevenLabsCompositionPlan {
  const positiveGlobalStyles = validatePlanStringArray(
    planObj.positive_global_styles,
    'composition_plan.positive_global_styles',
    { requireNonEmptyArray: true, requireNonEmptyItems: true },
  );

  let negativeGlobalStyles: string[] | undefined;
  if (planObj.negative_global_styles !== undefined) {
    negativeGlobalStyles = validatePlanStringArray(
      planObj.negative_global_styles,
      'composition_plan.negative_global_styles',
    );
  }

  if (
    !Array.isArray(planObj.sections) ||
    planObj.sections.length < 1 ||
    planObj.sections.length > MAX_ELEVENLABS_PLAN_SECTIONS
  ) {
    throw new Error(
      `composition_plan.sections must be an array of 1 to ${MAX_ELEVENLABS_PLAN_SECTIONS} section objects`,
    );
  }

  const sections: ElevenLabsCompositionSection[] = [];
  let totalDurationMs = 0;

  for (let i = 0; i < planObj.sections.length; i += 1) {
    const rawSection = planObj.sections[i];
    const sectionPrefix = `composition_plan.sections[${i}]`;
    if (!rawSection || typeof rawSection !== 'object' || Array.isArray(rawSection)) {
      throw new Error(`${sectionPrefix} must be an object`);
    }
    const sec = rawSection as Record<string, unknown>;

    if (typeof sec.section_name !== 'string' || sec.section_name.trim().length === 0) {
      throw new Error(`${sectionPrefix}.section_name must be a non-empty string`);
    }
    assertCleanCompositionPlanText(sec.section_name, `${sectionPrefix}.section_name`);

    const positiveLocalStyles = validatePlanStringArray(
      sec.positive_local_styles,
      `${sectionPrefix}.positive_local_styles`,
    );
    const negativeLocalStyles = validatePlanStringArray(
      sec.negative_local_styles,
      `${sectionPrefix}.negative_local_styles`,
    );
    const lines = validatePlanStringArray(sec.lines, `${sectionPrefix}.lines`);

    if (
      typeof sec.duration_ms !== 'number' ||
      !Number.isInteger(sec.duration_ms) ||
      sec.duration_ms < MIN_ELEVENLABS_SECTION_DURATION_MS
    ) {
      throw new Error(
        `${sectionPrefix}.duration_ms must be an integer >= ${MIN_ELEVENLABS_SECTION_DURATION_MS}`,
      );
    }

    totalDurationMs += sec.duration_ms;
    sections.push({
      section_name: sec.section_name,
      positive_local_styles: positiveLocalStyles,
      negative_local_styles: negativeLocalStyles,
      duration_ms: sec.duration_ms,
      lines,
    });
  }

  assertValidTotalPlanDuration(totalDurationMs);

  return {
    plan: {
      positive_global_styles: positiveGlobalStyles,
      ...(negativeGlobalStyles !== undefined
        ? { negative_global_styles: negativeGlobalStyles }
        : {}),
      sections,
    },
    sectionCount: sections.length,
    totalDurationMs,
    planSchema: 'v1',
  };
}

function validateV2CompositionPlan(
  planObj: Record<string, unknown>,
): ValidatedElevenLabsCompositionPlan {
  if (
    !Array.isArray(planObj.chunks) ||
    planObj.chunks.length < 1 ||
    planObj.chunks.length > MAX_ELEVENLABS_PLAN_CHUNKS
  ) {
    throw new Error(
      `composition_plan.chunks must be an array of 1 to ${MAX_ELEVENLABS_PLAN_CHUNKS} chunk objects`,
    );
  }

  const chunks: ElevenLabsGenerationChunk[] = [];
  let totalDurationMs = 0;

  for (let i = 0; i < planObj.chunks.length; i += 1) {
    const rawChunk = planObj.chunks[i];
    const chunkPrefix = `composition_plan.chunks[${i}]`;
    if (!rawChunk || typeof rawChunk !== 'object' || Array.isArray(rawChunk)) {
      throw new Error(`${chunkPrefix} must be an object`);
    }
    const chunk = rawChunk as Record<string, unknown>;

    if (typeof chunk.text !== 'string' || chunk.text.trim().length === 0) {
      throw new Error(`${chunkPrefix}.text must be a non-empty string`);
    }
    const textLines = chunk.text.split(/\r?\n/);
    for (let lineIdx = 0; lineIdx < textLines.length; lineIdx += 1) {
      const line = textLines[lineIdx];
      if (line.length > MAX_ELEVENLABS_CHUNK_LINE_CHARS) {
        throw new Error(
          `${chunkPrefix}.text line ${lineIdx + 1} exceeds maximum ${MAX_ELEVENLABS_CHUNK_LINE_CHARS} characters (got ${line.length})`,
        );
      }
    }
    assertCleanCompositionPlanText(chunk.text, `${chunkPrefix}.text`);

    if (
      typeof chunk.duration_ms !== 'number' ||
      !Number.isInteger(chunk.duration_ms) ||
      chunk.duration_ms < MIN_ELEVENLABS_CHUNK_DURATION_MS ||
      chunk.duration_ms > MAX_ELEVENLABS_CHUNK_DURATION_MS
    ) {
      throw new Error(
        `${chunkPrefix}.duration_ms must be an integer between ${MIN_ELEVENLABS_CHUNK_DURATION_MS} and ${MAX_ELEVENLABS_CHUNK_DURATION_MS}`,
      );
    }

    const positiveStyles = validatePlanStringArray(
      chunk.positive_styles,
      `${chunkPrefix}.positive_styles`,
      {
        requireNonEmptyArray: true,
        requireNonEmptyItems: true,
        maxItems: MAX_ELEVENLABS_CHUNK_STYLES,
      },
    );

    let negativeStyles: string[] | undefined;
    if (chunk.negative_styles !== undefined) {
      negativeStyles = validatePlanStringArray(
        chunk.negative_styles,
        `${chunkPrefix}.negative_styles`,
        {
          requireNonEmptyArray: false,
          requireNonEmptyItems: true,
          maxItems: MAX_ELEVENLABS_CHUNK_STYLES,
        },
      );
    }

    let contextAdherence: ElevenLabsContextAdherence | undefined;
    if (chunk.context_adherence !== undefined) {
      if (
        typeof chunk.context_adherence !== 'string' ||
        !(VALID_ELEVENLABS_CONTEXT_ADHERENCE as readonly string[]).includes(chunk.context_adherence)
      ) {
        throw new Error(
          `Invalid ${chunkPrefix}.context_adherence "${String(chunk.context_adherence)}": expected one of ${VALID_ELEVENLABS_CONTEXT_ADHERENCE.join(', ')}`,
        );
      }
      contextAdherence = chunk.context_adherence as ElevenLabsContextAdherence;
    }

    totalDurationMs += chunk.duration_ms;
    chunks.push({
      text: chunk.text,
      duration_ms: chunk.duration_ms,
      positive_styles: positiveStyles,
      ...(negativeStyles !== undefined ? { negative_styles: negativeStyles } : {}),
      ...(contextAdherence !== undefined ? { context_adherence: contextAdherence } : {}),
    });
  }

  assertValidTotalPlanDuration(totalDurationMs);

  return {
    plan: { chunks },
    sectionCount: chunks.length,
    totalDurationMs,
    planSchema: 'v2',
  };
}

/**
 * Validates an ElevenLabs Music composition_plan object (v1 sections or v2 chunks)
 * against API bounds, optional model compatibility, and checkMusicPromptHygiene.
 */
export function validateAndCheckCompositionPlan(
  rawPlan: unknown,
  model?: string,
): ValidatedElevenLabsCompositionPlan {
  if (!rawPlan || typeof rawPlan !== 'object' || Array.isArray(rawPlan)) {
    throw new Error('composition_plan must be a JSON object');
  }
  const planObj = rawPlan as Record<string, unknown>;
  const hasChunks = Object.prototype.hasOwnProperty.call(planObj, 'chunks') && planObj.chunks !== undefined;
  const hasSections =
    Object.prototype.hasOwnProperty.call(planObj, 'sections') && planObj.sections !== undefined;

  if (hasChunks && hasSections) {
    throw new Error('composition_plan cannot mix v2 "chunks" and v1 "sections" schemas');
  }
  if (
    hasChunks &&
    (planObj.positive_global_styles !== undefined || planObj.negative_global_styles !== undefined)
  ) {
    throw new Error(
      'composition_plan v2 "chunks" schema cannot include v1 global style fields (positive_global_styles / negative_global_styles)',
    );
  }

  const normalizedModel = model?.trim();
  if (normalizedModel && normalizedModel.startsWith('music_v2')) {
    if (hasSections) {
      throw new Error(
        `Composition plan uses v1 "sections" schema, which is incompatible with model "${normalizedModel}" (requires v2 "chunks" schema)`,
      );
    }
    if (!hasChunks) {
      throw new Error(
        `Model "${normalizedModel}" requires a v2 composition_plan with a "chunks" array`,
      );
    }
  } else if (normalizedModel === 'music_v1') {
    if (hasChunks) {
      throw new Error(
        'Composition plan uses v2 "chunks" schema, which is incompatible with model "music_v1" (requires v1 "sections" schema)',
      );
    }
    if (
      !hasSections &&
      planObj.positive_global_styles === undefined &&
      planObj.negative_global_styles === undefined
    ) {
      throw new Error('Model "music_v1" requires a v1 composition_plan with a "sections" array');
    }
  }

  if (hasChunks) {
    return validateV2CompositionPlan(planObj);
  }
  if (
    hasSections ||
    planObj.positive_global_styles !== undefined ||
    planObj.negative_global_styles !== undefined
  ) {
    return validateV1CompositionPlan(planObj);
  }

  throw new Error(
    'composition_plan must define either "chunks" (music_v2/music_v2_5) or "sections" (music_v1)',
  );
}
