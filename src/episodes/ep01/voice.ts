/**
 * Episode 1 Voice Profiles & Line-ID Delivery Overrides (Stage 2b VOICE-DIRECTOR).
 * Tier 1/2 profiles import from src/cast/voice-profiles.ts; Tier 3 vp_ep01_* load directly from
 * docs/voice/profiles/*.yaml via loadVoiceRegistry (zero YAML/TypeScript duplication).
 */

import {
  DEFAULT_VOICE_REPO_ROOT,
  loadVoiceRegistry,
  toEpisodeVoiceProfileSpec,
} from '../../assets/voice-registry.ts';
import {
  VP_BAKEN,
  VP_BOONE,
  VP_HALE,
  VP_HAMMOND,
  VP_KASUF,
  VP_MERCER,
  VP_STERLING,
  VP_TALIA,
} from '../../cast/voice-profiles.ts';
import {
  computeTtsCacheKey,
  type DialogueLineSpec,
  type VoiceProfileSpec,
} from '../../schema/manifest.ts';
import { ep01LineBackdropOverrides } from './assets.ts';

const VOICE_REGISTRY = loadVoiceRegistry(DEFAULT_VOICE_REPO_ROOT);

function requireEp01VoiceProfile(id: string): VoiceProfileSpec {
  const found = VOICE_REGISTRY.profilesById.get(id);
  if (!found) {
    throw new Error(`Missing Episode 1 Voice Profile "${id}" in docs/voice/profiles/`);
  }
  return toEpisodeVoiceProfileSpec(found.profile);
}

const VP_EP01_GREETER: VoiceProfileSpec = requireEp01VoiceProfile('vp_ep01_greeter');
const VP_EP01_WATCHER: VoiceProfileSpec = requireEp01VoiceProfile('vp_ep01_watcher');
const VP_EP01_SCRIBE: VoiceProfileSpec = requireEp01VoiceProfile('vp_ep01_scribe');
const VP_EP01_HOSTAGE: VoiceProfileSpec = requireEp01VoiceProfile('vp_ep01_hostage');
const VP_EP01_RAMGUARD_LEADER: VoiceProfileSpec = requireEp01VoiceProfile(
  'vp_ep01_ramguard_leader',
);

export const ep01VoiceProfiles: Record<string, VoiceProfileSpec> = {
  vp_mercer: VP_MERCER,
  vp_boone: VP_BOONE,
  vp_hale: VP_HALE,
  vp_sterling: VP_STERLING,
  vp_talia: VP_TALIA,
  vp_hammond: VP_HAMMOND,
  vp_kasuf: VP_KASUF,
  vp_baken: VP_BAKEN,
  vp_ep01_greeter: VP_EP01_GREETER,
  vp_ep01_watcher: VP_EP01_WATCHER,
  vp_ep01_scribe: VP_EP01_SCRIBE,
  vp_ep01_hostage: VP_EP01_HOSTAGE,
  vp_ep01_ramguard_leader: VP_EP01_RAMGUARD_LEADER,
};

export interface Ep01VoiceLineOverride {
  toneInstruction?: string;
  audioEffect?: DialogueLineSpec['audioEffect'];
  pacingMode?: DialogueLineSpec['pacingMode'];
  curatedAudioSha256?: string;
}

export const ep01VoiceLineOverrides: Record<string, Ep01VoiceLineOverride> = {
  // Nagada alley scribe rescue: urgent skirmish aftermath and clipped bypass callout.
  ep01_s4_l11: {
    pacingMode: 'high_octane',
    toneInstruction: 'Urgent, poised record-keeper clarity catching her breath after the skirmish.',
  },
  ep01_s4_l13: {
    pacingMode: 'high_octane',
  },
  ep01_s4_l15: {
    pacingMode: 'high_octane',
  },
  // Talia's study: quiet reflective beat matching the rest of scene_4c_talia_study.
  ep01_s4_l24: {
    pacingMode: 'reflective',
  },
  // Escaped hostage canyon warnings: urgent runner pacing (no yell noise).
  ep01_s5_l02: {
    pacingMode: 'high_octane',
  },
  ep01_s5_l07: {
    pacingMode: 'high_octane',
  },
  ep01_s5_l09: {
    pacingMode: 'high_octane',
  },
  // Quarry standoff: remove breathy "trembling" trigger while keeping high_octane urgency.
  ep01_s6_l13: {
    toneInstruction: 'Urgent, quiet courage stepping past Mercer with steady resolve.',
  },
  // SGC debrief: reflective gravity and remove dragging "weary" cue on Mercer's wry beat.
  ep01_s7_l14: {
    pacingMode: 'reflective',
  },
  ep01_s7_l15: {
    toneInstruction: 'Dry, understated half-smile facing the general cleanly.',
  },
  ep01_s7_l16: {
    pacingMode: 'reflective',
  },
  // Field banter: keep Mercer's wry Gate-room remark dry rather than rushed; replace "roar" cue.
  ep01_fb_l03: {
    pacingMode: 'standard_banter',
  },
  ep01_fb_l33: {
    toneInstruction: 'Tight, urgent tactical callout firing measured bursts from the stone rim.',
  },
};

export function ep01Line(
  id: string,
  voiceProfile: string,
  speakerName: string,
  text: string,
  defaultToneInstruction: string,
  defaults?: Pick<DialogueLineSpec, 'audioEffect' | 'pacingMode'>,
): DialogueLineSpec {
  const voiceOverride = ep01VoiceLineOverrides[id];
  const assetOverride = ep01LineBackdropOverrides[id];
  const toneInstruction = voiceOverride?.toneInstruction ?? defaultToneInstruction;
  const audioEffect = voiceOverride?.audioEffect ?? defaults?.audioEffect;
  const backdropId = assetOverride?.backdropId;
  const backdropFlip = assetOverride?.backdropFlip;
  const pacingMode = voiceOverride?.pacingMode ?? defaults?.pacingMode;
  const curatedAudioSha256 = voiceOverride?.curatedAudioSha256;

  return {
    id,
    voiceProfile,
    speakerName,
    text,
    toneInstruction,
    ttsCacheKey: computeTtsCacheKey(voiceProfile, text, toneInstruction, audioEffect),
    ...(audioEffect !== undefined ? { audioEffect } : {}),
    ...(backdropId !== undefined ? { backdropId } : {}),
    ...(backdropFlip !== undefined ? { backdropFlip } : {}),
    ...(pacingMode !== undefined ? { pacingMode } : {}),
    ...(curatedAudioSha256 !== undefined ? { curatedAudioSha256 } : {}),
  };
}
