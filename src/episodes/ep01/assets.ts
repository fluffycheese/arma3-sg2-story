/**
 * Episode 1 Asset Lock & Line Backdrop Overrides (owned by Stage 2c ART-DIRECTOR).
 * Omit ep01AssetLock until Stage 2c renders and locks pending backdrops and Tier 3 portraits.
 * Overrides enforce the 180-degree portrait eyeline rule, flippable: false canon room locks,
 * and unflipped 16:9 hero_scene framing across multi-speaker and player-lane nodes.
 */

import type { DialogueLineSpec } from '../../schema/manifest.ts';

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
