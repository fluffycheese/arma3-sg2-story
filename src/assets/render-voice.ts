/**
 * Zero-Dependency Stateless Multi-Provider Voice Audition & Synthesis CLI
 * (OpenAI gpt-4o-mini-tts, OpenRouter openai/gpt-audio, ElevenLabs Voice Design eleven_ttv_v3 & TTS eleven_v3).
 * Thin entrypoint re-exporting modular helpers under src/assets/voice/ and src/cast/.
 */

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { runVoiceRenderCli } from './voice/cli.ts';

export { VALID_PACING_MODES, type PacingMode } from '../schema/manifest.ts';
export {
  ELEVENLABS_DICTIONARY_NAMES,
  PHONETIC_GLOSSARY,
  SPOKEN_INPUT_GLOSSARY,
  VALID_PHONETIC_REGISTERS,
  type ElevenLabsDictionaryAliasRule,
  type ElevenLabsDictionaryPhonemeRule,
  type ElevenLabsDictionaryRule,
  type PhoneticGlossaryEntry,
  type PhoneticRegister,
} from '../cast/phonetics.ts';
export {
  COLLOQUIAL_EARTH_CULTURES,
  COLLOQUIAL_EARTH_PROFILES,
  SCHOLARLY_OR_NATIVE_CULTURES,
  SCHOLARLY_OR_NATIVE_PROFILES,
} from '../cast/voice-profiles.ts';
export * from './voice/types.ts';
export {
  checkVoicePromptHygiene,
  DEFAULT_EPISODE_VOICE_REPORT_FILENAME,
  DEFAULT_VOICE_AUDITION_OUT_DIR,
  DRY_CLOSE_MIC_RULE,
  FORBIDDEN_VOICE_ACTOR_PATTERNS,
  FORBIDDEN_VOICE_HYGIENE_PATTERNS,
  SHOOTOUT_VOICE_PROFILE_IDS,
} from './voice/shared.ts';
export {
  buildPhoneticInstructionHint,
  composeDirectorInstructions,
  renderSpokenInputText,
  resolvePhoneticRegister,
} from './voice/phonetics.ts';
export {
  applyElevenLabsPacingTag,
  DEFAULT_ELEVENLABS_TTS_MODEL,
  DEFAULT_PROFILE_PACING_OVERRIDES,
  ELEVENLABS_VOICE_TAG_RE,
  MAX_ELEVENLABS_SPEED,
  MAX_VOICE_MAX_PAUSE_SEC,
  MAX_VOICE_TEMPO,
  MIN_ELEVENLABS_SPEED,
  MIN_VOICE_MAX_PAUSE_SEC,
  MIN_VOICE_TEMPO,
  normalizeOutputPathExtension,
  postProcessVoiceAudioBuffer,
  resolveEffectiveVoicePacing,
  type ProfilePacingModePreset,
} from './voice/pacing.ts';
export {
  buildOpenAiVoiceRequest,
  DEFAULT_OPENAI_TTS_MODEL,
  normalizeOpenAiVoice,
  OPENAI_SPEECH_URL,
  resolveOpenAiVoiceConfig,
} from './voice/openai.ts';
export {
  buildOpenRouterVoiceRequest,
  DEFAULT_OPENROUTER_VOICE_MODEL,
  normalizeGptAudioVoice,
  resolveOpenRouterVoiceConfig,
  wrapPcm16LeToWav,
} from './voice/gpt-audio.ts';
export {
  buildElevenLabsVoiceDesignRequest,
  buildElevenLabsVoiceRequest,
  DEFAULT_ELEVENLABS_VOICE_DESIGN_GUIDANCE_SCALE,
  DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL,
  DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY,
  ELEVENLABS_FORMAT_TIERS,
  ELEVENLABS_TEXT_TO_SPEECH_BASE_URL,
  ELEVENLABS_VOICE_DESIGN_URL,
  MAX_ELEVENLABS_VOICE_DESCRIPTION_CHARS,
  MAX_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS,
  MIN_ELEVENLABS_VOICE_DESCRIPTION_CHARS,
  MIN_ELEVENLABS_VOICE_DESIGN_TEXT_CHARS,
  resolveElevenLabsVoiceConfig,
  resolveElevenLabsVoiceDesignConfig,
} from './voice/elevenlabs.ts';
export {
  addElevenLabsSharedVoice,
  deleteElevenLabsVoice,
  ELEVENLABS_ADD_SHARED_VOICE_BASE_URL,
  ELEVENLABS_SAVE_VOICE_URL,
  ELEVENLABS_SHARED_VOICES_URL,
  ELEVENLABS_VOICES_BASE_URL,
  saveElevenLabsDesignedVoice,
  type AddElevenLabsSharedVoiceDryRunResult,
  type AddElevenLabsSharedVoiceLiveResult,
  type AddElevenLabsSharedVoiceOptions,
  type AddElevenLabsSharedVoiceResult,
  type DeleteElevenLabsVoiceDryRunResult,
  type DeleteElevenLabsVoiceLiveResult,
  type DeleteElevenLabsVoiceOptions,
  type DeleteElevenLabsVoiceResult,
  type SaveElevenLabsVoiceDryRunResult,
  type SaveElevenLabsVoiceLiveResult,
  type SaveElevenLabsVoiceOptions,
  type SaveElevenLabsVoiceResult,
} from './voice/elevenlabs-voices.ts';
export {
  buildSg2PronunciationDictionaryRules,
  DEFAULT_ELEVENLABS_DICTIONARIES_PATH,
  ELEVENLABS_ADD_DICTIONARY_URL,
  ELEVENLABS_DICTIONARIES_URL,
  syncElevenLabsPronunciationDictionaries,
  type ElevenLabsDictionaryPlannedPayload,
  type SyncElevenLabsDictionariesDryRunResult,
  type SyncElevenLabsDictionariesLiveResult,
  type SyncElevenLabsDictionariesOptions,
  type SyncElevenLabsDictionariesResult,
} from './voice/dictionaries.ts';
export { renderVoiceAsset } from './voice/single.ts';
export {
  renderVoiceAuditionPlan,
  validateAuditionPlan,
  type AuditionPlan,
  type AuditionPlanCharacter,
  type AuditionPlanLine,
  type AuditionTakeResult,
  type RenderVoicePlanOptions,
  type RenderVoicePlanResult,
  type ValidatedAuditionPlan,
} from './voice/audition-plan.ts';
export {
  renderEpisodeManifestVoices,
  type EpisodeVoiceLineMeta,
  type EpisodeVoiceLineResult,
  type RenderEpisodeManifestVoicesOptions,
  type RenderEpisodeManifestVoicesResult,
} from './voice/episode-batch.ts';
export { parseVoiceRenderCliArgs, runVoiceRenderCli } from './voice/cli.ts';

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  runVoiceRenderCli(process.argv.slice(2)).catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[voice:render] ERROR: ${message}`);
    process.exit(1);
  });
}
