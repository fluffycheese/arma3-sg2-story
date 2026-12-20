/**
 * Episode 1 Scene 2: Gate Arrival First Contact & Optional POI #1 Watcher Camp (Beat 2).
 * Zone: zone_abydos_dunes.
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep01Line } from '../voice.ts';

export const scene2GateAndOpt1Nodes: Record<string, DialogueNodeSpec> = {
  ep01_dunes_greeter_open: {
    id: 'ep01_dunes_greeter_open',
    sceneId: 'scene_2a_gate_greeter',
    zoneId: 'zone_abydos_dunes',
    triggerId: 'trig_ep01_gate_greeter',
    kind: 'narrative',
    speaker: 'vp_ep01_greeter',
    portraitId: 'portrait_ep01_greeter_right',
    backdropId: 'backdrop_portrait_abydos_dunes_pyramid',
    engagementPosture: 'First Contact',
    lines: [
      ep01Line(
        'ep01_s2_l01',
        'vp_ep01_greeter',
        'Abydonian Gate Greeter',
        'Hold your fire, men of Earth. The runner sent to fetch Kasuf never came back from the old mine well.',
        'Watchful, nervous desert hospitality raising both open palms.',
      ),
      ep01Line(
        'ep01_s2_l02',
        'vp_ep01_greeter',
        'Abydonian Gate Greeter',
        'Strange soldiers in red robes crossed those ridges at dawn. Please, tell me why you returned with rifles.',
        'Urgent, wary uncontracted phrasing looking past Mercer toward the squad.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_greeter_resolve',
        label: 'Address the nervous greeter',
        nextNodeId: 'ep01_dunes_greeter_bottleneck',
      },
    ],
  },

  ep01_dunes_greeter_bottleneck: {
    id: 'ep01_dunes_greeter_bottleneck',
    sceneId: 'scene_2a_gate_greeter',
    zoneId: 'zone_abydos_dunes',
    triggerId: 'trig_ep01_gate_greeter',
    kind: 'specialist_bottleneck',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    engagementPosture: 'First Contact',
    lines: [
      ep01Line(
        'ep01_s2_l03',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Easy, folks. Weapons stay low. Somebody calm him down before he bolts back to Nagada.',
        'Calm, steady First Contact control lowering his carbine muzzle.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_greeter_sterling',
        label: "[Dr. Sterling] Greet him in formal pre-Ra dialect to earn his trust",
        specialist: 'sterling',
        requiresConsciousNearby: ['sg2_sterling'],
        nextNodeId: 'ep01_greeter_sterling_interject',
      },
      {
        id: 'ep01_c_greeter_fallback',
        label: '[Fallback] Lower your carbine and signal peacefully using Kasuf\'s name',
        fallback: true,
        nextNodeId: 'ep01_greeter_mercer_fallback',
      },
    ],
  },

  ep01_greeter_sterling_interject: {
    id: 'ep01_greeter_sterling_interject',
    sceneId: 'scene_2a_gate_greeter',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s2_l04',
        'vp_sterling',
        'Dr. Julian Sterling',
        "I've got this! Old Kingdom greeting form, smooth as silk. Watch how fast he relaxes when you drop the rifle.",
        'Fast, eager Northeast American thrill at his first live field translation.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_greeter_sterling_reply',
        label: "Hear the greeter's reaction",
        nextNodeId: 'ep01_greeter_react_sterling',
      },
    ],
  },

  ep01_greeter_mercer_fallback: {
    id: 'ep01_greeter_mercer_fallback',
    sceneId: 'scene_2a_gate_greeter',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s2_l05',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Easy, friend. No trouble here. Kasuf. We are friends of Daniel.',
        'Plain, steady hand-sign diplomacy keeping posture calm and open.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_greeter_fallback_reply',
        label: "Hear the greeter's reaction",
        nextNodeId: 'ep01_greeter_react_fallback',
      },
    ],
  },

  ep01_greeter_react_sterling: {
    id: 'ep01_greeter_react_sterling',
    sceneId: 'scene_2a_gate_greeter',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_ep01_greeter',
    portraitId: 'portrait_ep01_greeter_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s2_l06',
        'vp_ep01_greeter',
        'Abydonian Gate Greeter',
        'You speak the old temple tongue like Daniel! Our watchers hide east behind the ridge rocks. Speak with them before the well.',
        'Visible relief turning into grateful urgency pointing toward the dunes.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dunes_to_watcher',
        label: 'Visit the hidden Watcher Camp along the east ridge (Optional POI #1)',
        nextNodeId: 'ep01_opt1_watcher_open',
      },
      {
        id: 'ep01_c_dunes_skip_to_mine',
        label: 'Move straight to the Abandoned Mine Camp well (Major POI #1)',
        nextNodeId: 'ep01_poi1_minecamp_open',
      },
    ],
  },

  ep01_greeter_react_fallback: {
    id: 'ep01_greeter_react_fallback',
    sceneId: 'scene_2a_gate_greeter',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_ep01_greeter',
    portraitId: 'portrait_ep01_greeter_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s2_l07',
        'vp_ep01_greeter',
        'Abydonian Gate Greeter',
        'Keep those rifles pointed at the sand near Nagada. Follow the north line straight to the mine well and check our runner.',
        'Guarded, curt cooperation pointing down the main caravan track.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_fallback_to_mine',
        label: 'Move straight to the Abandoned Mine Camp well (Major POI #1)',
        nextNodeId: 'ep01_poi1_minecamp_open',
      },
    ],
  },

  ep01_opt1_watcher_open: {
    id: 'ep01_opt1_watcher_open',
    sceneId: 'scene_2b_opt1_watcher',
    zoneId: 'zone_abydos_dunes',
    triggerId: 'trig_ep01_opt1_watcher',
    kind: 'narrative',
    speaker: 'vp_ep01_watcher',
    portraitId: 'portrait_ep01_watcher_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    engagementPosture: 'Covert',
    lines: [
      ep01Line(
        'ep01_s2_l08',
        'vp_ep01_watcher',
        'Abydonian Watcher Scout',
        'Keep low behind this sandstone lip. Those soldiers wear crimson armor, not the grey plates Apophis brought through before.',
        'Brisk, hushed desert-scout briefing pointing across the ridge line.',
      ),
      ep01Line(
        'ep01_s2_l09',
        'vp_ep01_watcher',
        'Abydonian Watcher Scout',
        'They sweep between the well and Nagada every twenty minutes. I marked every patrol lane on your cloth chart.',
        'Sharp, disciplined urgency passing folded patrol notes to Mercer.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_watcher_lanes_open',
        label: 'Log the patrol routes and answer the scout',
        setFlags: { flag_ep1_jaffa_intel: true },
        nextNodeId: 'ep01_opt1_watcher_lanes',
      },
    ],
  },

  ep01_opt1_watcher_lanes: {
    id: 'ep01_opt1_watcher_lanes',
    sceneId: 'scene_2b_opt1_watcher',
    zoneId: 'zone_abydos_dunes',
    triggerId: 'trig_ep01_opt1_watcher',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s2_l10',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Two different factions running around one desert already. Nice timing.',
        'Dry understatement folding the scout chart into his vest.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_watcher_sardonic',
        label: 'Sardonic: "Red capes on yellow sand. Subtlety must not be in their handbook."',
        lane: 'sardonic',
        nextNodeId: 'ep01_opt1_say_sardonic',
      },
      {
        id: 'ep01_c_watcher_diplomatic',
        label: 'Diplomatic: "Thank you, friend. We will carry your warning straight to Kasuf."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_opt1_say_diplomatic',
      },
      {
        id: 'ep01_c_watcher_pragmatic',
        label: 'Pragmatic: "Log those twenty-minute intervals and stay hidden until nightfall."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_opt1_say_pragmatic',
      },
    ],
  },

  ep01_opt1_say_sardonic: {
    id: 'ep01_opt1_say_sardonic',
    sceneId: 'scene_2b_opt1_watcher',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s2_l11',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Red capes on yellow sand. Subtlety must not be in their handbook.',
        'Dry deadpan quip eyeing the distant ridge through binoculars.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_watcher_sardonic_react',
        label: "Hear the watcher's reply",
        nextNodeId: 'ep01_opt1_react_sardonic',
      },
    ],
  },

  ep01_opt1_say_diplomatic: {
    id: 'ep01_opt1_say_diplomatic',
    sceneId: 'scene_2b_opt1_watcher',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s2_l12',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Thank you, friend. We will carry your warning straight to Kasuf.',
        'Steady, earnest gratitude offering a quiet nod.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_watcher_diplomatic_react',
        label: "Hear the watcher's reply",
        nextNodeId: 'ep01_opt1_react_diplomatic',
      },
    ],
  },

  ep01_opt1_say_pragmatic: {
    id: 'ep01_opt1_say_pragmatic',
    sceneId: 'scene_2b_opt1_watcher',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s2_l13',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Log those twenty-minute intervals and stay hidden until nightfall.',
        'Crisp tactical discipline tapping the bearing marks.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_watcher_pragmatic_react',
        label: "Hear the watcher's reply",
        nextNodeId: 'ep01_opt1_react_pragmatic',
      },
    ],
  },

  ep01_opt1_react_sardonic: {
    id: 'ep01_opt1_react_sardonic',
    sceneId: 'scene_2b_opt1_watcher',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_ep01_watcher',
    portraitId: 'portrait_ep01_watcher_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s2_l14',
        'vp_ep01_watcher',
        'Abydonian Watcher Scout',
        'Do not mistake pride for weakness. Those red warriors shoot faster than the men who raided us before.',
        'Serious, unamused warning keeping eyes fixed on the ridge.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_watcher_exit_sardonic',
        label: 'Walk toward the Abandoned Mine Camp well (Major POI #1)',
        nextNodeId: 'ep01_poi1_minecamp_open',
      },
    ],
  },

  ep01_opt1_react_diplomatic: {
    id: 'ep01_opt1_react_diplomatic',
    sceneId: 'scene_2b_opt1_watcher',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_ep01_watcher',
    portraitId: 'portrait_ep01_watcher_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s2_l15',
        'vp_ep01_watcher',
        'Abydonian Watcher Scout',
        'Tell Kasuf our watch remains unbroken until sundown. Go carefully; their scouts favor the dry wash near the well.',
        'Earnest, grateful parting bearing before slipping back behind cover.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_watcher_exit_diplomatic',
        label: 'Walk toward the Abandoned Mine Camp well (Major POI #1)',
        nextNodeId: 'ep01_poi1_minecamp_open',
      },
    ],
  },

  ep01_opt1_react_pragmatic: {
    id: 'ep01_opt1_react_pragmatic',
    sceneId: 'scene_2b_opt1_watcher',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_ep01_watcher',
    portraitId: 'portrait_ep01_watcher_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s2_l16',
        'vp_ep01_watcher',
        'Abydonian Watcher Scout',
        'Agreed. We will burn zero cookfires tonight and signal with mirrored tin if another glider crosses east.',
        'Crisp, disciplined scout assent stowing his brass scope.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_watcher_exit_pragmatic',
        label: 'Walk toward the Abandoned Mine Camp well (Major POI #1)',
        nextNodeId: 'ep01_poi1_minecamp_open',
      },
    ],
  },
};
