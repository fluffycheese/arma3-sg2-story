/**
 * Episode 1 Asset Lock & Line Backdrop Overrides (owned by Stage 2c ART-DIRECTOR).
 * Overrides enforce the 180-degree portrait eyeline rule, flippable: false canon room locks,
 * and unflipped 16:9 hero_scene framing across multi-speaker and player-lane nodes.
 */

import type { AssetLockEntry, DialogueLineSpec } from '../../schema/manifest.ts';

export const ep01LineBackdropOverrides: Record<
  string,
  Pick<DialogueLineSpec, 'backdropId' | 'backdropFlip'>
> = {
  // Scene 1A: Commissary (commissary_a = rightward, commissary_b = leftward, flippable: true)
  ep01_s1_l01: { backdropId: 'backdrop_portrait_sgc_commissary_b', backdropFlip: false },
  ep01_s1_l03: { backdropFlip: false },
  ep01_s1_l04: { backdropFlip: false },
  ep01_s1_l05: { backdropFlip: false },
  ep01_s1_l06: { backdropFlip: false },
  ep01_s1_l07: { backdropId: 'backdrop_portrait_sgc_commissary_b', backdropFlip: false },
  ep01_s1_l09: { backdropId: 'backdrop_portrait_sgc_commissary_b', backdropFlip: false },
  ep01_s1_l11: { backdropId: 'backdrop_portrait_sgc_controlroom_idle', backdropFlip: false },

  // Scene 1B: Briefing Room (canon flippable: false; Mercer -> briefing_window)
  ep01_s1_l14: { backdropId: 'backdrop_portrait_sgc_briefing_window', backdropFlip: false },

  // Scene 1C: Armory (armory_b = leftward, flippable: true; Mercer native unflipped)
  ep01_s1_l17: { backdropFlip: false },
  ep01_s1_l18: { backdropFlip: false },
  ep01_s1_l19: { backdropFlip: false },
  ep01_s1_l20: { backdropFlip: false },

  // Scene 1D: Gate Room (canon flippable: false; Mercer Left-gazing -> gateroom_right)
  ep01_s1_l24: { backdropId: 'backdrop_portrait_sgc_gateroom_right', backdropFlip: false },

  // Scene 2: Abydos Dunes (dunes_right = leftward, flippable: true; Right-gazing guests flip)
  ep01_s2_l06: { backdropFlip: true },
  ep01_s2_l07: { backdropFlip: true },
  ep01_s2_l08: { backdropFlip: true },
  ep01_s2_l09: { backdropFlip: true },
  ep01_s2_l14: { backdropFlip: true },
  ep01_s2_l15: { backdropFlip: true },
  ep01_s2_l16: { backdropFlip: true },

  // Scene 3: Mine Camp (minecamp = rightward, flippable: true; Left-gazing speakers flip)
  ep01_s3_l02: { backdropFlip: true },
  ep01_s3_l11: { backdropFlip: true },

  // Scene 4: Nagada & Study (nagada_b = leftward, study = rightward, flippable: true)
  ep01_s4_l04: { backdropFlip: false },
  ep01_s4_l05: { backdropFlip: false },
  ep01_s4_l06: { backdropFlip: false },
  ep01_s4_l07: { backdropFlip: false },
  ep01_s4_l11: { backdropFlip: true },
  ep01_s4_l14: { backdropFlip: true },
  ep01_s4_l15: { backdropFlip: true },
  ep01_s4_l16: { backdropFlip: true },
  ep01_s4_l22: { backdropFlip: true },
  ep01_s4_l24: { backdropFlip: true },

  // Scene 5: Hostage Chase & Forward Camp (dunes_left = rightward, dunes_right = leftward)
  ep01_s5_l01: { backdropFlip: true },
  ep01_s5_l02: { backdropFlip: true },
  ep01_s5_l07: { backdropFlip: true },
  ep01_s5_l08: { backdropFlip: true },
  ep01_s5_l09: { backdropFlip: true },
  ep01_s5_l10: { backdropFlip: true },
  ep01_s5_l11: { backdropFlip: false },
  ep01_s5_l12: { backdropId: 'backdrop_portrait_abydos_dunes_right', backdropFlip: true },
  ep01_s5_l14: { backdropId: 'backdrop_portrait_abydos_dunes_right', backdropFlip: true },
  ep01_s5_l19: { backdropFlip: true },
  ep01_s5_l20: { backdropId: 'backdrop_portrait_abydos_dunes_left', backdropFlip: false },
  ep01_s5_l21: { backdropFlip: true },
  ep01_s5_l22: { backdropFlip: false },

  // Scene 6: Quarry & Vault (quarry_a/c = rightward, quarry_b = leftward, flippable: true)
  ep01_s6_l01: { backdropFlip: true },
  ep01_s6_l03: { backdropFlip: true },
  ep01_s6_l05: { backdropFlip: true },
  ep01_s6_l06: { backdropFlip: false },
  ep01_s6_l07: { backdropFlip: false },
  ep01_s6_l08: { backdropFlip: false },
  ep01_s6_l09: { backdropFlip: false },
  ep01_s6_l14: { backdropId: 'backdrop_portrait_abydos_quarry_c', backdropFlip: false },
  ep01_s6_l16: { backdropFlip: true },
  ep01_s6_l19: { backdropFlip: true },
  ep01_s6_l20: { backdropFlip: false },
  ep01_s6_l21: { backdropFlip: true },
  ep01_s6_l22: { backdropFlip: true },
  ep01_s6_l24: { backdropFlip: true },

  // Scene 7A: Sterling DHD Vignette (keep 16:9 hero_scene unflipped)
  ep01_s7_l03: { backdropFlip: false },
  ep01_s7_l04: { backdropFlip: false },
  ep01_s7_l05: { backdropFlip: false },
  ep01_s7_l06: { backdropFlip: false },

  // Scene 7B: Gate Return Holdout (dunes_pyramid = rightward, flippable: true; Left-gazing flip)
  ep01_s7_l10: { backdropFlip: true },
  ep01_s7_l11: { backdropFlip: true },

  // Scene 7C: Debrief (canon flippable: false; Mercer -> window, Talia -> stairs)
  ep01_s7_l14: { backdropId: 'backdrop_portrait_sgc_briefing_window', backdropFlip: false },
  ep01_s7_l15: { backdropId: 'backdrop_portrait_sgc_briefing_window', backdropFlip: false },
  ep01_s7_l16: { backdropId: 'backdrop_portrait_sgc_briefing_window', backdropFlip: false },
  ep01_s7_l17: { backdropId: 'backdrop_portrait_sgc_briefing_window', backdropFlip: false },
  ep01_s7_l21: { backdropId: 'backdrop_portrait_sgc_briefing_stairs', backdropFlip: false },
};

export const ep01AssetLock: Record<string, AssetLockEntry> = {
  backdrop_portrait_abydos_dunes_left: {
    sha256: '7ad4ec9480d2d38baf25d6bad55fd03fdae10e735a4380b276993825e6981f71',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_dunes_left.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_dunes_pyramid: {
    sha256: '12dd3ffa4ffefc06cc510d4b291d78b11dd9b9ea70989e3dc644c31a8551c6b2',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_dunes_pyramid.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_dunes_right: {
    sha256: 'a55a1360b46f60b224eb6df89c729a9ef964db4a4e1c1568c1d9abcf79623903',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_dunes_right.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_minecamp: {
    sha256: '0a55679936bc9916990ff2b1a7e2180d5dfe137e58186c530a662632bf9ad5d7',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_minecamp.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_nagada_a: {
    sha256: '88adf8136599ee912f4bed26c17d0cc1ade8c99ddaf61bcb9549d121db7131a4',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_nagada_a.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_nagada_b: {
    sha256: '6b8e7e2d32e25c1abf28553f9d3f8720c9dfd41daf3d9af341d9b2c4f56e5df8',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_nagada_b.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_quarry_a: {
    sha256: '4b14ec8ab0cf3dff0dab292416c22974cac91e90c681bfa0ffa80d51932c2733',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_quarry_a.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_quarry_b: {
    sha256: '23dd37b6d6b64e69bc81087c53c1984e321b6be6b0508219aff4e067f904a4b6',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_quarry_b.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_quarry_c: {
    sha256: 'e752eb957ae904625fdbbe5acdd5a484c20b2c3c6992f90d6ced01941994e4d8',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_quarry_c.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_abydos_study: {
    sha256: '76ea78d9ebea5e2b3b00d18d1955a2e194b7389711c4292415fca96d2e70c6a8',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/abydos_study.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_armory_a: {
    sha256: 'a6287cd050d4f1226677b507edb3944478b8e6daa190087ea2e6499614d32872',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_armory_a.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_armory_b: {
    sha256: 'd4176f8cddfcaf1a1ab9c303d1d0d2f80a166d49206eb0aa486e357bd39ccd7a',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_armory_b.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_briefing_head: {
    sha256: '4627c95643ba0aa147b17ee1a179e9e3cb7ca90256bf62671541080a7df589aa',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_briefing_head.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_briefing_stairs: {
    sha256: 'c61850208793baccae6edd92c20f34cd14ec259ee59fec1144364530c420d28a',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_briefing_stairs.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_briefing_window: {
    sha256: 'c1ff1c5f48bdd8102db4beb6ee354f4c2e44f8ea7c398e9725c1512737576f87',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_briefing_window.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_commissary_a: {
    sha256: '73d40bd5508ff0555c6cf68c950df416a6e6cf22eaa145b11bac53f2c19997bf',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_commissary_a.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_commissary_b: {
    sha256: '4ee6524763df4cbb30fa1900fd7db5f06ed4d7d6c5dbe5e5255f1af8ff7756b1',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_commissary_b.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_controlroom_idle: {
    sha256: '9128770e655583367d85a52ab8eb2ae30780c27f519c96c237121f6fa71312ed',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_controlroom_idle.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_gateroom_left: {
    sha256: '39fc1ced8bb3b030207e10d508d4c1ac43119b73e9b879bd2848d22f487381a8',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_gateroom_left.png',
    mimeType: 'image/png',
  },
  backdrop_portrait_sgc_gateroom_right: {
    sha256: 'f34b032b602a9fdb1fc1a0106ef84052ca4aae873cd3515bdc1e7f3224964f07',
    kind: 'backdrop',
    r2Key: 'backdrops/portrait/sgc_gateroom_right.png',
    mimeType: 'image/png',
  },
  backdrop_scene_ep01_abydos_pyramid: {
    sha256: '40e7244da73ea09c28201f3b58e501dedf27e385d3d844ecb85dd4b82344c355',
    kind: 'backdrop',
    r2Key: 'backdrops/scenes/ep01_abydos_pyramid.png',
    mimeType: 'image/png',
  },
  cue_abydos_explore: {
    sha256: 'ee8acd7d4562fc9a6f5e2bdfe83e4de618bfd17568651c3b95842408a1552dc7',
    kind: 'music_track',
    r2Key: 'music/cue_abydos_explore.mp3',
    mimeType: 'audio/mpeg',
  },
  cue_debrief_resolve: {
    sha256: 'd34f245d5f1e7ccdc96f799681cd5f0183aef49ddf7eb8e320da181df301a45d',
    kind: 'music_track',
    r2Key: 'music/cue_debrief_resolve.mp3',
    mimeType: 'audio/mpeg',
  },
  cue_jaffa_combat: {
    sha256: '1581f195aebb01886c4d24ea5025ca8bb9ef0679ea6bf752115a38d54e8a1e94',
    kind: 'music_track',
    r2Key: 'music/cue_jaffa_combat.mp3',
    mimeType: 'audio/mpeg',
  },
  cue_jaffa_covert: {
    sha256: '07f7e99db5b014e9eef7f2b1baf285e7a3495f0007c55c76f8f210fa63ef40d0',
    kind: 'music_track',
    r2Key: 'music/cue_jaffa_covert.mp3',
    mimeType: 'audio/mpeg',
  },
  cue_sgc_hub_ambient: {
    sha256: '725a048a616c1da522e82c64cbc157bfc6f30aec013844d4818ca357f84e4066',
    kind: 'music_track',
    r2Key: 'music/cue_sgc_hub_ambient.mp3',
    mimeType: 'audio/mpeg',
  },
  fullbody_kasuf: {
    sha256: 'f6a11b253dda08f4b2972b7107b7a9cdfee859c4d4a3b759637f2fc2cd7518cd',
    kind: 'character_ref',
    r2Key: 'character_refs/fullbody_kasuf.png',
    mimeType: 'image/png',
  },
  portrait_baken: {
    sha256: '67145c72debc31f2c7d34feebab54b864837ed504702b08de0592eb1cc7b32c0',
    kind: 'portrait',
    r2Key: 'portraits/portrait_baken.png',
    mimeType: 'image/png',
  },
  portrait_boone_desert: {
    sha256: 'b933e06466a551bb7c334946d0416f606861d8586d61b27e5e2ee5817b88d596',
    kind: 'portrait',
    r2Key: 'portraits/portrait_boone_desert.png',
    mimeType: 'image/png',
  },
  portrait_boone_onbase: {
    sha256: '0c660840c8f5139ef28f39760922d4484dd0a7807da1ed8299fccab3c5ec5bf3',
    kind: 'portrait',
    r2Key: 'portraits/portrait_boone_onbase.png',
    mimeType: 'image/png',
  },
  portrait_ep01_greeter_right: {
    sha256: '46f038f090887bc0b0f02bf1a923a4d7333cadc92c240587b46750a9dff67f13',
    kind: 'portrait',
    r2Key: 'portraits/portrait_ep01_greeter_right.png',
    mimeType: 'image/png',
  },
  portrait_ep01_hostage_right: {
    sha256: 'ead7b3502ce32b86c812e7743408966bd1768e527a456b224522a23453b6da29',
    kind: 'portrait',
    r2Key: 'portraits/portrait_ep01_hostage_right.png',
    mimeType: 'image/png',
  },
  portrait_ep01_ramguard_leader_right: {
    sha256: '468685af4424b4a1ec3aeaeb0ba31a3dd9b70b1c31c182247b70fdad119fe550',
    kind: 'portrait',
    r2Key: 'portraits/portrait_ep01_ramguard_leader_right.png',
    mimeType: 'image/png',
  },
  portrait_ep01_scribe_right: {
    sha256: 'f037767fd3af6f54a3e2d3867d731cd5e90b52c0c26943b28b6c2948676fee93',
    kind: 'portrait',
    r2Key: 'portraits/portrait_ep01_scribe_right.png',
    mimeType: 'image/png',
  },
  portrait_ep01_watcher_right: {
    sha256: '1b7d7956af1fefebe878590c9a39e75a582b173c8bb2e4c9c99f9c147219743b',
    kind: 'portrait',
    r2Key: 'portraits/portrait_ep01_watcher_right.png',
    mimeType: 'image/png',
  },
  portrait_hale_desert: {
    sha256: '3cfa1a60813588e95f0312d095bbbbbc1046a5c9edef7e164363306c50b23922',
    kind: 'portrait',
    r2Key: 'portraits/portrait_hale_desert.png',
    mimeType: 'image/png',
  },
  portrait_hale_onbase: {
    sha256: '918c1d5e0d1579ee18cf9763321090db03bd72320ffa9fd8d801e4a9c8e4123c',
    kind: 'portrait',
    r2Key: 'portraits/portrait_hale_onbase.png',
    mimeType: 'image/png',
  },
  portrait_hammond: {
    sha256: '3e80dff3f7c4b38e9c99ba0ae9d73fd77f8cf1df5be2889f456639ea3807d832',
    kind: 'portrait',
    r2Key: 'portraits/portrait_hammond.png',
    mimeType: 'image/png',
  },
  portrait_kasuf: {
    sha256: 'ada1d899505065efea2925597bbdda2f7a67737b6cdf338114a306563e75a7fc',
    kind: 'portrait',
    r2Key: 'portraits/portrait_kasuf.png',
    mimeType: 'image/png',
  },
  portrait_mercer_desert: {
    sha256: '4bcc33a3bcbc4e1df2c191b655509e288f0c827c55976846e3f4d5e0767288e3',
    kind: 'portrait',
    r2Key: 'portraits/portrait_mercer_desert.png',
    mimeType: 'image/png',
  },
  portrait_mercer_onbase: {
    sha256: 'c02a202f1d7a739b4e15720ba9b4eac7feafe6dbd621a571ac63a69d4f255b21',
    kind: 'portrait',
    r2Key: 'portraits/portrait_mercer_onbase.png',
    mimeType: 'image/png',
  },
  portrait_sterling_desert: {
    sha256: 'f804ea85d2060bbc9a049661a0a31ba14a459fec2bf5967bc0d723269de4ae35',
    kind: 'portrait',
    r2Key: 'portraits/portrait_sterling_desert.png',
    mimeType: 'image/png',
  },
  portrait_sterling_onbase: {
    sha256: '967b3f34f21a759a5529200c516590b655e566c5e025c1c81e31ffd470c1986f',
    kind: 'portrait',
    r2Key: 'portraits/portrait_sterling_onbase.png',
    mimeType: 'image/png',
  },
  portrait_talia_abydos: {
    sha256: '0d657102fa19547e1364cf961e827e45d9f3b12bcab1a70df122f56244cf994d',
    kind: 'portrait',
    r2Key: 'portraits/portrait_talia_abydos.png',
    mimeType: 'image/png',
  },
};
