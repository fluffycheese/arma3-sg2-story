/**
 * Speaker-aware phonetic register resolution, spoken input transformation,
 * and behavioral director instruction composition.
 */

import {
  PHONETIC_GLOSSARY,
  SPOKEN_INPUT_GLOSSARY,
  VALID_PHONETIC_REGISTERS,
  type PhoneticGlossaryEntry,
  type PhoneticRegister,
} from '../../cast/phonetics.ts';
import {
  COLLOQUIAL_EARTH_CULTURES,
  COLLOQUIAL_EARTH_PROFILES,
  SCHOLARLY_OR_NATIVE_CULTURES,
  SCHOLARLY_OR_NATIVE_PROFILES,
} from '../../cast/voice-profiles.ts';
import {
  assertCleanVoiceText,
  assertValidOption,
  checkVoicePromptHygiene,
  DRY_CLOSE_MIC_RULE,
} from './shared.ts';
import type { ComposeDirectorInstructionsOptions } from './types.ts';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildApostropheSafeBoundaryPattern(bodyPattern: string, flags: string): RegExp {
  return new RegExp(
    `(?<![A-Za-z0-9])(?<![A-Za-z0-9]['\\u2019])${bodyPattern}(?![A-Za-z0-9])(?!['\\u2019][A-Za-z0-9])`,
    flags,
  );
}

const PHONETIC_TERM_PATTERNS: ReadonlyArray<{
  entry: PhoneticGlossaryEntry;
  regex: RegExp;
}> = PHONETIC_GLOSSARY.map((entry) => {
  const apostropheAware = escapeRegExp(entry.term).replace(/'/g, "['\\u2019]");
  const regex = buildApostropheSafeBoundaryPattern(
    `${apostropheAware}(?:'s|\\u2019s|s)?`,
    'i',
  );
  return { entry, regex };
});

const SPOKEN_INPUT_MAP = new Map<string, PhoneticGlossaryEntry>(
  SPOKEN_INPUT_GLOSSARY.map((entry) => [entry.term.toLowerCase(), entry]),
);

const SPOKEN_ALTERNATION = [...SPOKEN_INPUT_GLOSSARY]
  .sort((a, b) => b.term.length - a.term.length)
  .map((entry) => escapeRegExp(entry.term).replace(/'/g, "['\\u2019]"))
  .join('|');

const SPOKEN_REPLACE_RE = buildApostropheSafeBoundaryPattern(
  `(${SPOKEN_ALTERNATION})('s|\\u2019s|s)?`,
  'gi',
);

function hasDryStudioRule(text: string): boolean {
  return /\bclose-?mic(?:ked)?\b|\broom-neutral\b|\bno room echo\b/i.test(text);
}

/**
 * Resolves the speaker-aware two-register phonetic pronunciation setting.
 */
export function resolvePhoneticRegister(options?: {
  voiceProfileId?: string;
  cultureVoiceId?: string;
  explicitRegister?: string;
}): PhoneticRegister {
  if (options?.explicitRegister !== undefined) {
    return assertValidOption(
      options.explicitRegister,
      VALID_PHONETIC_REGISTERS,
      'phoneticRegister',
    );
  }

  const vpId = options?.voiceProfileId?.trim().toLowerCase();
  if (vpId) {
    if (SCHOLARLY_OR_NATIVE_PROFILES.has(vpId)) {
      return 'scholarly_or_native';
    }
    if (COLLOQUIAL_EARTH_PROFILES.has(vpId)) {
      return 'colloquial_earth_military';
    }
  }

  const cultureId = options?.cultureVoiceId?.trim().toLowerCase();
  if (cultureId) {
    if (SCHOLARLY_OR_NATIVE_CULTURES.has(cultureId)) {
      return 'scholarly_or_native';
    }
    if (COLLOQUIAL_EARTH_CULTURES.has(cultureId)) {
      return 'colloquial_earth_military';
    }
  }

  return 'colloquial_earth_military';
}

/**
 * Matches Stargate terms and SGC acronyms in text using apostrophe-safe boundaries
 * and formats a compact pronunciation instruction line for the target register.
 */
export function buildPhoneticInstructionHint(
  text: string,
  register: PhoneticRegister,
): string {
  assertValidOption(register, VALID_PHONETIC_REGISTERS, 'phoneticRegister');
  if (typeof text !== 'string' || text.trim().length === 0) {
    return '';
  }

  const matches: string[] = [];
  for (const { entry, regex } of PHONETIC_TERM_PATTERNS) {
    if (regex.test(text)) {
      matches.push(`${entry.term} = "${entry[register]}"`);
    }
  }

  if (matches.length === 0) {
    return '';
  }
  return `Pronunciation (${register}): ${matches.join('; ')}.`;
}

/**
 * Deterministically transforms dialogue text into TTS spoken input for the target phonetic register
 * while preserving source text untouched for subtitles. Handles apostrophes and possessives safely.
 */
export function renderSpokenInputText(
  text: string,
  register: PhoneticRegister = 'colloquial_earth_military',
): string {
  assertValidOption(register, VALID_PHONETIC_REGISTERS, 'phoneticRegister');
  if (typeof text !== 'string') {
    throw new Error('text must be a string');
  }
  if (text.trim().length === 0) {
    return text;
  }

  return text.replace(
    SPOKEN_REPLACE_RE,
    (_fullMatch: string, termMatch: string, suffixMatch?: string) => {
      const normalizedKey = termMatch.replace(/\u2019/g, "'").toLowerCase();
      const entry = SPOKEN_INPUT_MAP.get(normalizedKey);
      if (!entry) {
        return _fullMatch;
      }
      const suffix = (suffixMatch ?? '').toLowerCase();
      return `${entry[register]}${suffix}`;
    },
  );
}

/**
 * Validates voice hygiene and composes concise behavioral director instructions
 * combining actor prompt, delivery tone, and the anti-elocution dry close-mic rule.
 */
export function composeDirectorInstructions(
  options: ComposeDirectorInstructionsOptions,
): string {
  const text =
    options.text !== undefined ? assertCleanVoiceText(options.text, 'text') : undefined;
  const actorPrompt =
    options.actorPrompt !== undefined && options.actorPrompt.trim().length > 0
      ? assertCleanVoiceText(options.actorPrompt, 'actorPrompt').trim()
      : '';
  const toneInstruction =
    options.toneInstruction !== undefined && options.toneInstruction.trim().length > 0
      ? assertCleanVoiceText(options.toneInstruction, 'toneInstruction').trim()
      : '';

  const parts: string[] = [];
  if (actorPrompt) {
    parts.push(actorPrompt);
  }
  if (toneInstruction) {
    parts.push(`Delivery: ${toneInstruction}`);
  }
  if (options.includePhoneticHint === true && text !== undefined) {
    const register = resolvePhoneticRegister({ explicitRegister: options.phoneticRegister });
    const phoneticHint = buildPhoneticInstructionHint(text, register);
    if (phoneticHint) {
      parts.push(phoneticHint);
    }
  }

  const combinedSoFar = parts.join('\n');
  if (!hasDryStudioRule(combinedSoFar)) {
    parts.push(DRY_CLOSE_MIC_RULE);
  }

  const composed = parts.join('\n');
  const finalViolation = checkVoicePromptHygiene(composed);
  if (finalViolation) {
    throw new Error(finalViolation);
  }
  return composed;
}

export function prepareDirectedSpeechInputs(options: {
  text: string;
  actorPrompt?: string;
  toneInstruction?: string;
  instructions?: string;
  phoneticRegister?: PhoneticRegister;
  voiceProfileId?: string;
  cultureVoiceId?: string;
}): {
  text: string;
  phoneticRegister: PhoneticRegister;
  phoneticHint: string;
  spokenText: string;
  instructions: string;
} {
  const text = assertCleanVoiceText(options.text, 'text');
  const phoneticRegister = resolvePhoneticRegister({
    voiceProfileId: options.voiceProfileId,
    cultureVoiceId: options.cultureVoiceId,
    explicitRegister: options.phoneticRegister,
  });
  const phoneticHint = buildPhoneticInstructionHint(text, phoneticRegister);
  const spokenText = renderSpokenInputText(text, phoneticRegister);

  const instructions =
    options.instructions !== undefined
      ? assertCleanVoiceText(options.instructions, 'instructions')
      : composeDirectorInstructions({
          actorPrompt: options.actorPrompt,
          toneInstruction: options.toneInstruction,
          text,
          phoneticRegister,
        });

  return {
    text,
    phoneticRegister,
    phoneticHint,
    spokenText,
    instructions,
  };
}
