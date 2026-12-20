/**
 * Episode 1 Scene 3: Major POI #1 Abandoned Naquadah Mine Camp & Well (Beat 3).
 * Zone: zone_abydos_minecamp.
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep01Line } from '../voice.ts';

export const scene3MinecampNodes: Record<string, DialogueNodeSpec> = {
  ep01_poi1_minecamp_open: {
    id: 'ep01_poi1_minecamp_open',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    triggerId: 'trig_ep01_poi1_minecamp',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    engagementPosture: 'Covert',
    lines: [
      ep01Line(
        'ep01_s3_l01',
        'vp_hale',
        'Capt. Simon Hale',
        'Stone wellhead right ahead beneath the canopies. Looks like stacked ore crates, completely untouched until this morning.',
        'Crisp analytical scan sweeping the desert camp.',
      ),
      ep01Line(
        'ep01_s3_l02',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Hold up. Body beside the well rim. That is Kasuf\'s missing runner, fresh scorch marks across his tunic.',
        'Quiet, sober realization crouching beside the fallen scout.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_assess',
        label: 'Assess the scorch marks and dune perimeter',
        nextNodeId: 'ep01_poi1_bottleneck',
      },
    ],
  },

  ep01_poi1_bottleneck: {
    id: 'ep01_poi1_bottleneck',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    triggerId: 'trig_ep01_poi1_minecamp',
    kind: 'specialist_bottleneck',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    backdropFlip: true,
    engagementPosture: 'Covert',
    lines: [
      ep01Line(
        'ep01_s3_l03',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Fresh blast wound, wind rising fast. Decide whether we sweep those tracks right or move fast.',
        'Alert tactical focus keeping low behind the stacked crates.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_boone',
        label: '[Boone] Read the scorch marks and boot prints to spot the returning patrol',
        specialist: 'boone',
        requiresConsciousNearby: ['sg2_boone'],
        nextNodeId: 'ep01_poi1_boone_covert',
      },
      {
        id: 'ep01_c_poi1_fallback',
        label: '[Fallback] Inspect the wellhead yourself before dust hides the evidence',
        fallback: true,
        nextNodeId: 'ep01_poi1_mercer_ambush',
      },
    ],
  },

  ep01_poi1_boone_covert: {
    id: 'ep01_poi1_boone_covert',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    engagementPosture: 'Covert',
    lines: [
      ep01Line(
        'ep01_s3_l04',
        'vp_boone',
        'Master Chief Mac Boone',
        "Warm scorch marks, fresh tracks up that ridge. Red patrol cresting now!",
        'Sharp, tight NCO alert waving the squad behind canopy cover.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_s3_l05',
        'vp_boone',
        'Master Chief Mac Boone',
        'We hold high cover cleanly. Ambush the line or let them pass and hit Nagada before dusk.',
        'Controlled tactical composure setting a covert firing posture.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_covert_to_lanes',
        label: 'Hold covert vantage and call team priority',
        nextNodeId: 'ep01_poi1_team_lanes',
      },
    ],
  },

  ep01_poi1_mercer_ambush: {
    id: 'ep01_poi1_mercer_ambush',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    backdropFlip: true,
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s3_l06',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Damn, contact left! Red patrol right around the canopy wall, weapons up, hard cover now!',
        'Urgent sudden firefight bark diving behind the stone well.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_ambush_to_lanes',
        label: 'Break contact and check the camp after clearing the patrol',
        nextNodeId: 'ep01_poi1_team_lanes',
      },
    ],
  },

  ep01_poi1_team_lanes: {
    id: 'ep01_poi1_team_lanes',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    triggerId: 'trig_ep01_poi1_minecamp',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s3_l07',
        'vp_mercer',
        'Maj. Cal Mercer',
        'That dust wall is closing fast from the south. Call it, people, we burn daylight standing here.',
        'Crisp field command glancing toward the darkening horizon.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_sardonic',
        label: 'Sardonic: "Welcome committee seems short on hospitality."',
        lane: 'sardonic',
        nextNodeId: 'ep01_poi1_say_sardonic',
      },
      {
        id: 'ep01_c_poi1_diplomatic',
        label: 'Diplomatic: "Bury him fast if we can. Kasuf deserves answers."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_poi1_say_diplomatic',
      },
      {
        id: 'ep01_c_poi1_pragmatic',
        label: 'Pragmatic: "Check the crates for intel, move before dust swallows our tracks."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_poi1_say_pragmatic',
      },
    ],
  },

  ep01_poi1_say_sardonic: {
    id: 'ep01_poi1_say_sardonic',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s3_l08',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Welcome committee seems short on hospitality.',
        'Dry, taut deflection masking frustration over the dead scout.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_sardonic_react',
        label: "Hear Dr. Sterling's reply",
        nextNodeId: 'ep01_poi1_react_sardonic',
      },
    ],
  },

  ep01_poi1_say_diplomatic: {
    id: 'ep01_poi1_say_diplomatic',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s3_l09',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Bury him fast if we can. Kasuf deserves answers.',
        'Quiet, steady CSAR respect kneeling beside the runner.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_diplomatic_react',
        label: "Hear Boone's reply",
        nextNodeId: 'ep01_poi1_react_diplomatic',
      },
    ],
  },

  ep01_poi1_say_pragmatic: {
    id: 'ep01_poi1_say_pragmatic',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s3_l10',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Check the crates for intel, move before dust swallows our tracks.',
        'Brisk, disciplined squad command waving Hale toward the stacks.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_pragmatic_react',
        label: "Hear Capt. Hale's reply",
        nextNodeId: 'ep01_poi1_react_pragmatic',
      },
    ],
  },

  ep01_poi1_react_sardonic: {
    id: 'ep01_poi1_react_sardonic',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    lines: [
      ep01Line(
        'ep01_s3_l11',
        'vp_sterling',
        'Dr. Julian Sterling',
        "That's not funny, Cal. Scorching an unarmed courier inside a sacred well camp is straight-up barbaric.",
        'Sharp, shaken academic outrage losing his usual lightness.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_exit_sardonic',
        label: 'Push into the rolling sandstorm toward Nagada (Major POI #2)',
        nextNodeId: 'ep01_nagada_kasuf_open',
      },
    ],
  },

  ep01_poi1_react_diplomatic: {
    id: 'ep01_poi1_react_diplomatic',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    lines: [
      ep01Line(
        'ep01_s3_l12',
        'vp_boone',
        'Master Chief Mac Boone',
        "Copy that, Boss. Help me lay canvas over him out of the wind, then I've got rear security on the ridge.",
        'Quiet, respectful NCO steadiness pulling a loose tarp forward.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_exit_diplomatic',
        label: 'Push into the rolling sandstorm toward Nagada (Major POI #2)',
        nextNodeId: 'ep01_nagada_kasuf_open',
      },
    ],
  },

  ep01_poi1_react_pragmatic: {
    id: 'ep01_poi1_react_pragmatic',
    sceneId: 'scene_3_minecamp',
    zoneId: 'zone_abydos_minecamp',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_desert',
    backdropId: 'backdrop_portrait_abydos_minecamp',
    lines: [
      ep01Line(
        'ep01_s3_l13',
        'vp_hale',
        'Capt. Simon Hale',
        "Zero Apophis serial stamps on these ore crates. Different foundry, visibility under fifty meters.",
        'Rapid analytical scan logging crate markings into his notebook.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_poi1_exit_pragmatic',
        label: 'Push into the rolling sandstorm toward Nagada (Major POI #2)',
        nextNodeId: 'ep01_nagada_kasuf_open',
      },
    ],
  },
};
