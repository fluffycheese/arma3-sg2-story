/**
 * Canonical Phonetic Glossaries and Pronunciation Dictionary Tables (ADR-0012).
 * Single source of truth backed by docs/voice/phonetics.yaml and imported by voice renderers.
 */

import {
  DEFAULT_VOICE_REPO_ROOT,
  loadPhoneticsRegistry,
  VALID_VOICE_PHONETIC_REGISTERS,
  type VoiceElevenLabsDictionaryAliasRule,
  type VoiceElevenLabsRegisterAliasEntry,
  type VoicePhoneticGlossaryEntry,
  type VoicePhoneticRegister,
} from '../assets/voice-registry.ts';

export const VALID_PHONETIC_REGISTERS = VALID_VOICE_PHONETIC_REGISTERS;

export type PhoneticRegister = VoicePhoneticRegister;
export type PhoneticGlossaryEntry = VoicePhoneticGlossaryEntry;
export type ElevenLabsDictionaryAliasRule = VoiceElevenLabsDictionaryAliasRule;

export interface ElevenLabsDictionaryPhonemeRule {
  string_to_replace: string;
  type: 'phoneme';
  phoneme: string;
  alphabet: 'ipa';
}

export type ElevenLabsDictionaryRule =
  | ElevenLabsDictionaryPhonemeRule
  | ElevenLabsDictionaryAliasRule;

const PHONETICS_REGISTRY = loadPhoneticsRegistry(DEFAULT_VOICE_REPO_ROOT);

export const ELEVENLABS_DICTIONARY_NAMES: Record<PhoneticRegister, string> = {
  colloquial_earth_military: PHONETICS_REGISTRY.elevenlabsDictionaries.colloquial_earth_military.name,
  scholarly_or_native: PHONETICS_REGISTRY.elevenlabsDictionaries.scholarly_or_native.name,
};

export const ELEVENLABS_DICTIONARY_REGISTER_ORDER: readonly PhoneticRegister[] =
  PHONETICS_REGISTRY.elevenlabsDictionaryRegisterOrder;

export const ELEVENLABS_DICTIONARY_DESCRIPTIONS: Record<PhoneticRegister, string> = {
  colloquial_earth_military:
    PHONETICS_REGISTRY.elevenlabsDictionaries.colloquial_earth_military.description,
  scholarly_or_native: PHONETICS_REGISTRY.elevenlabsDictionaries.scholarly_or_native.description,
};

export const PHONETIC_GLOSSARY: readonly PhoneticGlossaryEntry[] =
  PHONETICS_REGISTRY.phoneticGlossary;

export const SPOKEN_INPUT_GLOSSARY: readonly PhoneticGlossaryEntry[] =
  PHONETICS_REGISTRY.spokenInputGlossary;

export const ELEVENLABS_SHARED_DICTIONARY_RULES: readonly ElevenLabsDictionaryAliasRule[] =
  PHONETICS_REGISTRY.elevenlabsSharedDictionaryRules;

export const ELEVENLABS_REGISTER_ALIAS_ENTRIES: readonly VoiceElevenLabsRegisterAliasEntry[] =
  PHONETICS_REGISTRY.elevenlabsRegisterAliasEntries;
