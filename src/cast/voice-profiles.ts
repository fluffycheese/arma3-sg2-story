/**
 * Canonical Character Voice Profiles and Phonetic Register Rosters (ADR-0012).
 * Single source of truth backed by docs/voice/{cultures,profiles}/*.yaml and imported by Episode manifests.
 */

import {
  DEFAULT_VOICE_REPO_ROOT,
  loadVoiceRegistry,
  toEpisodeVoiceProfileSpec,
} from '../assets/voice-registry.ts';
import type { VoiceProfileSpec } from '../schema/manifest.ts';

const VOICE_REGISTRY = loadVoiceRegistry(DEFAULT_VOICE_REPO_ROOT);

function requireEpisodeVoiceProfile(id: string): VoiceProfileSpec {
  const found = VOICE_REGISTRY.profilesById.get(id);
  if (!found) {
    throw new Error(`Missing Voice Profile "${id}" in docs/voice/profiles/`);
  }
  return toEpisodeVoiceProfileSpec(found.profile);
}

export const SCHOLARLY_OR_NATIVE_PROFILES: ReadonlySet<string> =
  VOICE_REGISTRY.scholarlyOrNativeProfiles;

export const COLLOQUIAL_EARTH_PROFILES: ReadonlySet<string> =
  VOICE_REGISTRY.colloquialEarthProfiles;

export const SCHOLARLY_OR_NATIVE_CULTURES: ReadonlySet<string> =
  VOICE_REGISTRY.scholarlyOrNativeCultures;

export const COLLOQUIAL_EARTH_CULTURES: ReadonlySet<string> =
  VOICE_REGISTRY.colloquialEarthCultures;

export const VP_MERCER: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_mercer');
export const VP_HAMMOND: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_hammond');
export const VP_STERLING: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_sterling');
export const VP_HALE: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_hale');
export const VP_BOONE: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_boone');
export const VP_FRAISER: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_fraiser');
export const VP_TALIA: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_talia');
export const VP_KASUF: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_kasuf');
export const VP_BAKEN: VoiceProfileSpec = requireEpisodeVoiceProfile('vp_baken');

export const TIER1_VOICE_PROFILES: Record<string, VoiceProfileSpec> = {
  vp_mercer: VP_MERCER,
  vp_hammond: VP_HAMMOND,
  vp_sterling: VP_STERLING,
  vp_hale: VP_HALE,
  vp_boone: VP_BOONE,
  vp_fraiser: VP_FRAISER,
};
