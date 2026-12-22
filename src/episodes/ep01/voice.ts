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
  type AssetLockEntry,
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

export const ep01VoiceAssetLock: Record<string, AssetLockEntry> = {
  voice_ep01_fb_l01: {
    sha256: '1834532e19b98045509dd20eb2d15a579da0c19bd87d25ece49732c627bb9dd2',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l01.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l02: {
    sha256: '0a2d8eb7cb591b8f1748b478e3ead555bb07b848aeecb1218606edfad2e7af8f',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l02.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l03: {
    sha256: '0dfcb6d3bad03533301940e9ca00bb289bf27cfa2126e4ed568e0a36092b7a03',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l03.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l04: {
    sha256: 'b37c681e656117874666a1e60ff8e06e6be8ffc0e2137599efab61e82e7914e9',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l04.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l05: {
    sha256: '277cee4f5853f6c18f2d3f0c0c71bddc718678a36823112e614f9309e5e03a4a',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l05.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l06: {
    sha256: '05f540c6b45ef9579cbc738a72132be3d2122e54f7394f75584c2924182acf97',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l06.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l07: {
    sha256: 'b16c8e55801c8c62afef49056136dc0ded4b6af6bafa6780acd9650852a56c04',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l07.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l08: {
    sha256: 'ca31b7dc3abaa36262524f82cc2ea91ba6ed85dbdca9c7e9ed7bdbb499e9f123',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l08.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l09: {
    sha256: 'ebf9739a05c3efb6e24e40a2d105d70c8800a1b62b34ca87dcfb9072339bc9b1',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l09.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l10: {
    sha256: '9a3cd2e3b72ed3050f324958880b359d0bd798b2baeeac40a23f2ad6fa8159a1',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l10.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l11: {
    sha256: '89e979f0dcc96610912ca806c35def0f4bd4cda79e90ec5fac53cf0f3a56669c',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l11.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l12: {
    sha256: '60cff1ea2fa1e69864954d6aed5173c35b35726a932c82a0d026c28df3395477',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l12.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l13: {
    sha256: '4dfe5c6a93ec3b15d5ea59af6125e930ac2488f0a1fa3d5ea761e4511d5c1de4',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l13.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l14: {
    sha256: '0cc92e14c9a2f2eaa6944d9b242a8c5c17e2d4e70294bb5d7315e9eb8befd222',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l14.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l15: {
    sha256: 'e104ed174157f0d4d86f2049a79d083e0ab6af73d234f9a6b90a0063f4d332bb',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l15.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l16: {
    sha256: 'ba07a91260930316e1a425c45cd7b7ac354630c3488bcf46f25cbc5fd74ceb7e',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l16.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l17: {
    sha256: 'ce57b1c1c4b39c1f77f416a8b42dfef4463eb18809eef395505c08c1f5db14a5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l17.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l18: {
    sha256: '96a2d9e91d31ea0b163f39c97d88f9e9ffb4b2cdd84e760e540ffbe837416cb9',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l18.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l19: {
    sha256: 'd411573a4eeead827ff049543c73dfcd8f38126ade19de923f21bf24c06ff53b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l19.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l20: {
    sha256: 'd1cb54e892bde6fbd219a8455cdfcb549524874d609328d2daed888501cbd075',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l20.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l21: {
    sha256: '57cfc474f015074aa50da65b97e218c7de4a3d35db884a303c2aaedd9374830b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l21.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l22: {
    sha256: 'd79d995df6d984dedc7b15ac7d74421d5709e5777627e663cb01e28a94dae4f7',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l22.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l23: {
    sha256: '0363d912a01f57cc6d8aad2ab52233c7f94bec029b40019c5345af3286f81eb0',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l23.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l24: {
    sha256: '539a5cd4246a826f695dbdc6045e91e6daa93bcf500742bc763c4d6279f2627d',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l24.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l25: {
    sha256: '7697c0c142618cbd35a082ec1b1b8e28e2fb78f2769a1e9ecaf777db0b3a4dd5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l25.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l26: {
    sha256: 'b87a97c1c5a45f84616d173be90acd805bbea6ebd31cd2270c2b6213bc974939',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l26.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l27: {
    sha256: '424f0465897989e8c09be718fe3bb32852fbd01648176957b6156f769513f666',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l27.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l28: {
    sha256: '15e1501fcee225d157537b31ba807d94187246437a767ef646bd4f8f4557a125',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l28.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l29: {
    sha256: 'df548ffd80b77f0cc25130b5b95c50c1aea36366d1dfed7ff71de7db3285f82c',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l29.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l30: {
    sha256: 'cc6437a736c1caea1109f5629dfc9122ca5ff8ee557b112eac7650d1ea3ff950',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l30.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l31: {
    sha256: 'c8919ff0d8f77c2cec9b92fbd54c3cc46e2fe1d058270ff2e5b35889800482ff',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l31.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l32: {
    sha256: 'cb7f05abde4beee784689fb696f7a5af1d83b71bddb9159d00fe5005e5d67cef',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l32.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l33: {
    sha256: '0750d1bf81277dcdcdee5941e9553cc0d7fb05409988f7b8b29a4734dac47e80',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l33.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l34: {
    sha256: 'f3f555aac820761f0e1ee63d10c276169ab862830a5f335a46262c59f7a61aef',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l34.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l35: {
    sha256: '62318c97aacb3eb99d9c7fe5f925d4bcec394e372ca151e214ba217c0f224ecd',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l35.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_fb_l36: {
    sha256: '7741f455d5131f484e7520667143c8338e6db18c932680d88c9ddebfe4fced42',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_fb_l36.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l01: {
    sha256: 'f45e100e8c661ebe96fb2b6d1ef5aab70b5dcd198ceb2c7baab875b9428e39fe',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l01.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l02: {
    sha256: 'fd0a3375d7237e5bb5a1cf4c9b1a16294e2d0b00c1a2e20c07588eb46d348139',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l02.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l03: {
    sha256: '26d6d27b0660088898abe35a5c9f115d997efdcbe5103dd8ddfe91137e286b94',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l03.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l04: {
    sha256: 'fe0178f81123b8a5966ff331f3976058e6a407f2b46841479d710c0d144aba8a',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l04.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l05: {
    sha256: 'bc35b8f9395a1a83edb9536803308495324814d3b16cede8211ce77282691423',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l05.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l06: {
    sha256: 'be5bde1325fc9e55a3cbe68c8d6342363fd4c6dba458a6370ddc9eaedf72b0b2',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l06.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l07: {
    sha256: '8ad7888e9c655238c5191eaf4ef33e8c19024ab350e2713f47e436b610468f95',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l07.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l08: {
    sha256: '7985cd36ecd25cde95b8ea9a1f568b9f35e0dd9ebd47ae811dcd62940f299de3',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l08.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l09: {
    sha256: 'ab50e70a8dc52e03d827c7c2f813a2c6df223332c4b034f8d475e0a32bc0182c',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l09.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l10: {
    sha256: 'c2c3521fe9e6c15302b38e363d35bf1894665c18fa0fa922f1f399c5d441c628',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l10.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l11: {
    sha256: '012d27dfccff7d898e59b1cd81e1873efeb3c7056a5652398741a31cc69dcbba',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l11.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l12: {
    sha256: '813cb1b493b12814e29ce24fd0bebbb6dcabb3c31fa863762e4af01201f74452',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l12.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l13: {
    sha256: 'bb1dcefb7cc0cc8cd8600603f5a602679d0b419bf1d1b6c3cb1fb4d045df9f0b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l13.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l14: {
    sha256: '53e06214c61d99664d12811eee563439d9ed9ba298bc0d6dbb9d245fcadf7acb',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l14.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l15: {
    sha256: '6aa23a6da0e6499e1af6e6a067b1b483356bf7336ce96e2968448d5a00695fce',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l15.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l16: {
    sha256: '06950b5c176e68f547a41957b1c3b08c28de5efea0c0065a3fe71a1c53dfe30f',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l16.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l17: {
    sha256: '9f55677ef2e6f544bcf24cfa087598a1e839a77a0a1c31bbca55d45175cc3883',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l17.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l18: {
    sha256: '072cf128139fcc7ac26b8350ec07d0b323decfd5741bc332c1bfa62d0dc43f63',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l18.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l19: {
    sha256: '77eeed9d99ea4f36df112c0b2d75f72326cbe8bae5ff843a5373941d104e92d0',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l19.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l20: {
    sha256: '0abf2de9e63b72d0539269bfbc18efd14ce4ef081a092050069a12c296f62299',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l20.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l21: {
    sha256: '38659f03517b56e9b87da2a7ddd58fbd0f566e3027bcfc334a9d97d56d4d85be',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l21.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l22: {
    sha256: '2fc439ae059297e786a07aaf17d0bab8b8102255328e2fa2fcef4f1cd3fb8138',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l22.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l23: {
    sha256: 'd3cee5b0b49582c82ff14c831430ea91f2baa8286771c5684c2be0377e076a86',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l23.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s1_l24: {
    sha256: 'c8f87d26029c65d50114fb1488830a16bd07d72189e04ca89bc19f2fcaf6fbfe',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s1_l24.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l01: {
    sha256: 'ea90c8f1b03e3506031f8b3d4c90ef48767926211b5510950e0cfa21d2b7301f',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l01.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l02: {
    sha256: '206622cc2c372f069285eacae97f8e5df6223dca12cd4fa1a4b32045462e0106',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l02.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l03: {
    sha256: '6635c02a92707a28c1aeb1fc28edd0d36ba75786b1c53db443198559f49812a3',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l03.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l04: {
    sha256: '34e9df0bb5b43247bb6caac39156fcc42d3c6488a7eab3eb4307901070de4f28',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l04.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l05: {
    sha256: '0ac936ae3f17406ca1d532cc728016591b9ee57f6c292d7ba76a3cb4ce712223',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l05.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l06: {
    sha256: 'd87a3aacc970710e1e2da01434f6aabf3c10245a85538a1db48305cc86eb744b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l06.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l07: {
    sha256: 'fdf7030a33d78fb834d4943d22485da76212ca405a7e069205dca8d2a9511cd2',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l07.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l08: {
    sha256: '2f4c90f15bab481cc60900ef816b943914a3174d672d861101e2255e464461a5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l08.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l09: {
    sha256: 'e2853b4b0a16fb6726efe9fe6275c7d31737f3fc238e473b3475fdf75815ce4b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l09.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l10: {
    sha256: '27f7844224ce3e5b27d306482f317e8ebb53bead1f81b1b5a8f22edd815c43cc',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l10.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l11: {
    sha256: 'd5a926d0ab5a79734876bed137ddc6e1ebce8015f9bc4fd0ccbb53d1928da698',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l11.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l12: {
    sha256: 'a6d49f021a92a09549139ad0628d4c2809d37b2db6cc8f5869f92b14f47d1902',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l12.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l13: {
    sha256: 'dd69c6da062490e64644af3328a9c3dad87009b32679c841630fe553e18fdde6',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l13.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l14: {
    sha256: '05d18a0bba8ebff06166be7508940e0c0628f2661aca62c5ffb0c232e24f79ee',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l14.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l15: {
    sha256: '803ad5cc687631fee8c879c0f6960cb0bd6c694aebcea66bc2f41fff16dde4e3',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l15.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s2_l16: {
    sha256: 'e900c3940754fafed6f63384d030d7576b9ab05afa12f44385387a69c0adb971',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s2_l16.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l01: {
    sha256: '3b538bbde3b3c5355857b4ad2cfafa2aad19fce68ec9b36d9cef264577715b16',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l01.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l02: {
    sha256: '1d5c2725b5d8415431aa0def063c190978f2a1ac30ae08e98e16da9b425c0d31',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l02.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l03: {
    sha256: '1a6dc0ffc70d26d469f0ed4c4d09f1bc5e7aee0180990dbbbebd65b457806dc3',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l03.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l04: {
    sha256: '1b24715a567d86a0d0f80f9cb3ea2793b9edd4141c30ffec1a70b3456e6deeef',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l04.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l05: {
    sha256: 'ca26f64eb32e0d1bf643fa1aa11f6e91393cce94045585e6018c2dfc81a65bc1',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l05.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l06: {
    sha256: '9f31937d17c7000f54bf48797ee25cd72cc9cc689f88a74b4c1736ef1fbdfdb6',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l06.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l07: {
    sha256: '10e5ff0d1afd7977afe61116709a523fd5482fe22343a7b6aa8e15059dbfe083',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l07.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l08: {
    sha256: 'f468ff2b5a86e3b85805de75c7ff08e1eb27593b6d620ceaf2d7a3a0b4b21873',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l08.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l09: {
    sha256: '5d236c907b39bbe3a5ca9fcbbd6c743cb30287729ff0b6e0709f691493ebf86e',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l09.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l10: {
    sha256: '1946536ca4903a611b3394b2f66fad225a8aac22d139458b858c998d76e384a6',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l10.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l11: {
    sha256: '1daf438c01e4d01cbdd7e43b160f9e841ad3d9a46e1c1f50c9ca6ecd3a3d6aa8',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l11.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l12: {
    sha256: 'efd5909ef6c374c5c50aadd4e3bcfb5a146fcf8b5b84917a9c5ac1e737bd7cbb',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l12.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s3_l13: {
    sha256: 'cd897a3df36b53f660b3b6cda077e2cdec6d043c2aa66b17f706bb6ecea1d7f6',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s3_l13.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l01: {
    sha256: '63c7f548c53ccf562208ddd888db82a373ee0de35798e2731f19dd91905d1299',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l01.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l02: {
    sha256: '14fa8d86c971643a862f9ef5bf7c07916a8f6a5e87c5624e10bd70ba9a920d87',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l02.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l03: {
    sha256: '1ed62a6047186c1003e47a0c41e71c0811bd09904798e0c7dc855ab6ee71f9ba',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l03.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l04: {
    sha256: 'ac47798109a4a9ce99140fa74b33e8a44ae3139d644c0751698517c56156fae4',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l04.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l05: {
    sha256: '969bc4b3c87ee23cc93403090c254c5149871461d9a2deb916a3448ec5abce04',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l05.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l06: {
    sha256: '3994bfe61d30b6dea504f46ed043a914f3e7c94b8fe040a67536d5f3048d5aea',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l06.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l07: {
    sha256: '0e00459daf7c4682b63e3be57799f0054d2da1a6db51dbb726bacbd2ca74cff7',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l07.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l08: {
    sha256: '69e47b1c79848ee9d858dd94284ba9d71743447326ec33afa061ca1ffe27e871',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l08.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l09: {
    sha256: '9d0bc3c265f65cb27921c6bfdb79598771464062d0790b5164a4ac11d9a70395',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l09.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l10: {
    sha256: '519fbc9b9fdd0e7eadbd6a5b1e3154aee741d4c97fdf458c122aa56aa1fe15d1',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l10.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l11: {
    sha256: '6f2f8b147b139bcc5220fbb6983ac1e0057f0fdfca3ed3605c99abc519003919',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l11.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l12: {
    sha256: '4ce6ce484666502f3bbf7fc9159009e42a512d04a12799acf983e88f4f25dbd1',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l12.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l13: {
    sha256: '9ab4b1a3d90e5d81872182356d07a76eb347c2e144f55bcaa0ec622b06dac3cd',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l13.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l14: {
    sha256: 'a56ed4c25a1cafd2bca0b6f19eae21eb8932c22af28076e54bc8a44382564046',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l14.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l15: {
    sha256: '85d8cd5d172914cd91b966996a24e604c84f60c6564141be65c06d2e546ad1db',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l15.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l16: {
    sha256: 'd3d224fb3e562f1a5744f8d6020995388585d4ddcbc45fb4c61543f1ecfdf52d',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l16.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l17: {
    sha256: 'cdf48b185cd38a47d97b6ddca654de9b659c6c7c9db7f715da3e3d40e244111e',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l17.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l18: {
    sha256: '2749208c61f3fbef0c3e09f9dd68ed3b77fd7aaa644567c85e82369476c89ed7',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l18.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l19: {
    sha256: '48748ba0f98a63744a76f29552e05cb61b47d0a68b489eadbed9905d6e8658e7',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l19.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l20: {
    sha256: 'fa0049a690ecbdee27839dd4d6e2bb51ca8f09b94f55efabd56e977473c6b88a',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l20.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l21: {
    sha256: '9f9b06b1c7232db2c8fa42f62dff2c8b2f3d73c50bf2e91bbf221175b56035fe',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l21.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l22: {
    sha256: '74c3062312ba777617e548a77232fab4b5ec076be973885319e5ef8ae5f6b063',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l22.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l23: {
    sha256: '42df7889818a4e41b175b25915c46e62a01de21555317e6758a45379ad1c124e',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l23.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s4_l24: {
    sha256: '4a9fab2dec74fd43e29879b012c97d50f5e78094c3b5b909ab7dae1ffb965b6d',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s4_l24.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l01: {
    sha256: '55230d623af80361272711804e72a2f120dcd00d0adc01d749c1a104703d29da',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l01.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l02: {
    sha256: 'bccd78adf2ccb8653163f9265a64577e0b562a19c281ba64e01d0b6c83df00c9',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l02.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l03: {
    sha256: 'b2012f657d4d333df37ad384e012c19259c85276396eb52a926b0540ca9bcdd3',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l03.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l04: {
    sha256: '222711637c04fb33f3e783fbd5ae6c35b3d22d6de79df32b0743c90afb04777f',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l04.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l05: {
    sha256: '933e76a56de22918d1155947bf0294422bd319059001075a5c52030c2616f1a5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l05.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l06: {
    sha256: '1a022de66603b02904b31c627a03462502715c033f30ef6541d13c68ec94325c',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l06.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l07: {
    sha256: 'f6e257026412df277ae7f0f0049bcc3b6bb3a63009f3b748726eef9513fa52c6',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l07.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l08: {
    sha256: 'f6e00dec14cd73affdf1517d1a2bcf9b4bc77d1a6f773d01b35a5f0c64359344',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l08.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l09: {
    sha256: '75c4e4eb48fa2004d4fa0bf4a72be9974140e14d49a297e5a8bd52f91fae4bd9',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l09.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l10: {
    sha256: 'fdf6bca4e7efc7457af25fe3eb79f17817b7b28bddf46ee9204dcd024a780d36',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l10.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l11: {
    sha256: '2ebb29c50541e699255ec6a54419544654de9e78f83e3297dff44d293fd94172',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l11.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l12: {
    sha256: '269e2162729ca5b9626fecb589eeb646261d2e1fa8d39035303adc194fd24cf3',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l12.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l13: {
    sha256: '8d8481b1158b0f3252341f8e70e07e18e9e26a4ea058ec0b2d1f7d54733b63d1',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l13.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l14: {
    sha256: '00494a7e779b96e3f3a0825e739253f60c89945bbd90033c5f00e2791b992be1',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l14.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l15: {
    sha256: 'd5c91bf8deb4b81cbacc2257ccac53490275b14d44cdde1bbce82db0da3ac3e5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l15.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l16: {
    sha256: 'a069d99f3cbb4e42ec0343e88fe462f045eb69b9e5b04f988e4077055a229517',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l16.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l17: {
    sha256: '3e3003afe43653b43e1ff731770f2f5acc0b1b775d962fb6a331268c42de7067',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l17.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l18: {
    sha256: 'c41bf65bbadff3124a54e9b96d88caa9d53dea3553fdd52e805e299c8a90a60c',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l18.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l19: {
    sha256: '90ff33cac2b37b813b24269fdc1254a85a3e65273ed9055416b2a83694309aa5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l19.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l20: {
    sha256: '1e06bab511f724da8700ea85d1efaf85134311c8051ab8d5e19b75d4fc65f7a9',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l20.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l21: {
    sha256: 'ff220294d41c2a90b290b7d3ff4dbc49b1d0cf4d6858af6ec2e6e39feb29cd9f',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l21.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s5_l22: {
    sha256: '92dae5e218bffa239dd9bf1ae2d9c350c0326617560c3f5304628fa0856e4a77',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s5_l22.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l01: {
    sha256: '1e3c434f5a726fa80be2c5a6857b9c1c0ab0f2ce5d67d90ec294f7043a370ade',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l01.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l02: {
    sha256: 'cc70cfbbcc8452e59f0302cd106ffd55d381ef59f081cbad36f4286fac6d949e',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l02.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l03: {
    sha256: 'cb851b558839839f16458171bdc5e31d93b2ce206fc5231499e32b3112495e1a',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l03.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l04: {
    sha256: '5d2d8a5b3f2895b07d639434a570259f38c0197110d1890fe58d87f9ad999fca',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l04.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l05: {
    sha256: 'a8424ef2dc80be98435314218eecb54d278c507c4f3b67cc26bb98b435290e09',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l05.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l06: {
    sha256: '147befa8b244b30e7af80ad3a36ee428098c02db7b72a98c46e7a290635388a6',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l06.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l07: {
    sha256: '8571e539355a4f2df773f2b88d99138b6808c5e2e8dc99d24b6792e2297c68bf',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l07.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l08: {
    sha256: 'f2cb27a77d8c647ac3ed5b21e5089c7e4cfa99f76ca8d7966b4529caf83fec91',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l08.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l09: {
    sha256: '274033c98fa27464570bad897c9d3f8c4d59936c1009fe85d92945f0a28bd47a',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l09.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l10: {
    sha256: '8eb9eda0141336be5f3859dba59383006bb50f9c551a994aa3e91bdc928b2b2c',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l10.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l11: {
    sha256: '2a47d1d7a35d10e31befcf2d56105ad30792c2094d603fa64c570f5ba56c555b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l11.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l12: {
    sha256: 'e57aca70c3f83fc83ca84000f583f7de2973bec3953fe839fcb589d2922e712b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l12.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l13: {
    sha256: '6b8b5598245ebd420d02c4bc835f9be788656fdb18b1c5027672b57d4e783964',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l13.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l14: {
    sha256: '456dff16dd25a8374169c2cbd1d5e9e366ef407af5f06675dbb809b21b1f2f26',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l14.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l15: {
    sha256: '9df204bafb66bf305a95430421a248bfedc69c63edf1b425d05c8550638b6896',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l15.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l16: {
    sha256: '5d080f3d41ffd0ac7f3738e3f3e223d9e8c2f0f2dde29f322b19df7075285cd5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l16.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l17: {
    sha256: '24ffeb7331669958e045a217cd014b3b3a2845d12b94e582fdb70c45feb1199d',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l17.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l18: {
    sha256: '15025e8679e6d4bc0af57d5284f8bd88f44cdb1f4e558ceb43490027ecdc166e',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l18.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l19: {
    sha256: '54782a8904a724b9f6365234ebc4df61913c225911acec36d3ac58f86bd8bd31',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l19.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l20: {
    sha256: '1ff76ad992369f662d24c40825ea4a2e1509ffad14b7784ad202f932d365a27b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l20.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l21: {
    sha256: 'e939fc2d0dd3975ca50d0f760997e70a0358fd9196ffecdd65a8077ce2999a6f',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l21.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l22: {
    sha256: 'bb5ede65ece3376ee553442d83332ada82ae1205ae8e7f0b0f05358001230c63',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l22.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l23: {
    sha256: 'c6d9e39639060f480819d538259499890e8305590bc9c11da369afc3da007730',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l23.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l24: {
    sha256: '035001cad2daa94c2a0f14b61bdcace234f133852d9539f404a8b53e912b2bdc',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l24.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s6_l25: {
    sha256: 'a9ac104708e5fae967be8b2c3ad0b35122c39e405e57ba5475b73510d548d966',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s6_l25.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l01: {
    sha256: '2893cb32fbf4dc4f15eedbdb0d5ec8cbee1786ce6f7161ded55c6c5cf7ab4a95',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l01.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l02: {
    sha256: '6f720097787a9bf8555c4ef0116ed085ea594a3d25fb22652d15dc731ad60fd5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l02.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l03: {
    sha256: 'ce6327548b0e4364d45820f477df5dd4149f8f8a67024d7a2147efb35d36b0d3',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l03.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l04: {
    sha256: '5f0344d91b7af73168ea8c74185d4b59bd1da92d81f359d27af68437bcabf6d5',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l04.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l05: {
    sha256: '04e6a77c0c2e5fc22894535522886cf78922e999a64aa1d211bee0a1a455262a',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l05.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l06: {
    sha256: '3f4926d85223017aff65bd85bc7ac4901b7ae571f0a6dfe1ed4b14f4c4b5b3f0',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l06.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l07: {
    sha256: '0306c3663ce0c999fe592b53ab14ea066b693df2c319b7d16a83cf2eb0b3bc32',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l07.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l08: {
    sha256: 'b84279a98ad9ed6e65e099ad7b29be4f84ff7716d6557d6ed62922b7fa75cb42',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l08.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l09: {
    sha256: '6dab9214643c29b2d7357725f5df97e092cebf5a5e5e184f1d4f21fed259e0fc',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l09.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l10: {
    sha256: '4abf22c2fc5dc9e2acc3a0b2b2e1775db6de208a785eb5046c6095d98520afc0',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l10.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l11: {
    sha256: 'ec9d1787909769552fcb2f26e8da11458f5988add8e82a0d1762a149b161e63b',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l11.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l12: {
    sha256: '5a8e27bc00cc003d55055448031530617a2fce43b9134a444a3f644fbd3d6b9e',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l12.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l13: {
    sha256: 'ba9fdc6e981c04d009ca83b472c5c638855682af5cf37c17ca6c7c5d0679f3b9',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l13.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l14: {
    sha256: 'e539c3e2ee1b2323b24ee68ed72889293b0097aaa54d8bce8abd8950fb02cd6a',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l14.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l15: {
    sha256: 'c4249a077a9a441573047a5dafb6007f91fb0a09a34477dfccf9d0456bcc8018',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l15.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l16: {
    sha256: '774754fa30cade29a1a484152429de7b417ce99b815bd0226174d409241028be',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l16.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l17: {
    sha256: 'c1c6c96d66c25bbe2ef24cd3e3ff9b44a0b8d47d0e068376630acbb24abb4ff1',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l17.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l18: {
    sha256: '5b099fac4ccc3c3ea36e6f4fc052010be04e65266b8f0bc82e308f55838822dd',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l18.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l19: {
    sha256: 'bc0b6acd46f8a338ac818cfeed5b17e1159bce4b8a1ec1812a093a57baa701bb',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l19.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l20: {
    sha256: '72c56b49df8e9c4dcf1f63d80708bfaeefe3fe58ef5d4242da194e848e3061d9',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l20.wav',
    mimeType: 'audio/wav',
  },
  voice_ep01_s7_l21: {
    sha256: '84c448505a055f698ad0603d30d501447c7f665611b0998f0e281215d9a7158f',
    kind: 'voice_audio',
    r2Key: 'voice/ep01/ep01_s7_l21.wav',
    mimeType: 'audio/wav',
  },
};
