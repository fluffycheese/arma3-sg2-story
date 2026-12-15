/**
 * Episode 0 Scene 1c: MALP Bay with Capt. Simon Hale (owned by Stage 2a DIALOGUE-WRITER).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep00Line } from '../voice.ts';

export const scene1cMalpbayNodes: Record<string, DialogueNodeSpec> = {
  ep00_malpbay_hale: {
    id: 'ep00_malpbay_hale',
    sceneId: 'scene_1c_malpbay',
    zoneId: 'zone_sgc_malpbay',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_malpbay',
    lines: [
      ep00Line(
        'ep00_l022',
        'vp_hale',
        'Capt. Simon Hale',
        'This MALP sensor housing carries a twelve-Hertz radial asymmetry. Whoever machined these mounts ignored basic radial balance.',
        'Rapid, clipped analytical frustration adjusting diagnostic probes.',
      ),
      ep00Line(
        'ep00_l023',
        'vp_hale',
        'Capt. Simon Hale',
        'General Hammond wants us upstairs in two minutes. Technically one hundred and fourteen seconds accounting for elevator transit.',
        'Flat, literal timing precision without glancing up from the oscilloscope.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_malp_reply',
        label: "Acknowledge Hale's exact countdown",
        nextNodeId: 'ep00_malpbay_mercer_lanes',
      },
    ],
  },

  ep00_malpbay_mercer_lanes: {
    id: 'ep00_malpbay_mercer_lanes',
    sceneId: 'scene_1c_malpbay',
    zoneId: 'zone_sgc_malpbay',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_malpbay',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l024',
        'vp_mercer',
        'Maj. Cal Mercer',
        'One hundred and fourteen seconds. Nice knowing somebody on this squad runs a calibrated stopwatch inside his skull.',
        'Dry, appreciative half-smirk.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_malp_sardonic',
        label: 'Sardonic: "Tell the elevator operator, Simon. Just don\'t bring the rover into Dr. Fraiser\'s clinic."',
        lane: 'sardonic',
        nextNodeId: 'ep00_malpbay_say_sardonic',
      },
      {
        id: 'ep00_c_malp_diplomatic',
        label: 'Diplomatic: "Precision is why I picked you, Captain. Keep calling those numbers straight."',
        lane: 'diplomatic',
        nextNodeId: 'ep00_malpbay_say_diplomatic',
      },
      {
        id: 'ep00_c_malp_pragmatic',
        label: 'Pragmatic: "Button up that housing and sync all four GDO beacons before briefing."',
        lane: 'pragmatic',
        nextNodeId: 'ep00_malpbay_say_pragmatic',
      },
    ],
  },

  ep00_malpbay_say_sardonic: {
    id: 'ep00_malpbay_say_sardonic',
    sceneId: 'scene_1c_malpbay',
    zoneId: 'zone_sgc_malpbay',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_malpbay',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l081',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Tell the elevator operator, Simon. Just don't bring the rover into Dr. Fraiser's clinic.",
        'Dry deadpan quip nodding toward the rover bench.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_malp_say_sardonic_to_react',
        label: "Hear Capt. Hale's reply",
        nextNodeId: 'ep00_malpbay_react_sardonic',
      },
    ],
  },

  ep00_malpbay_say_diplomatic: {
    id: 'ep00_malpbay_say_diplomatic',
    sceneId: 'scene_1c_malpbay',
    zoneId: 'zone_sgc_malpbay',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_malpbay',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l082',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Precision is why I picked you, Captain. Keep calling those numbers straight.',
        'Steady, respectful command confidence.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_malp_say_diplomatic_to_react',
        label: "Hear Capt. Hale's reply",
        nextNodeId: 'ep00_malpbay_react_diplomatic',
      },
    ],
  },

  ep00_malpbay_say_pragmatic: {
    id: 'ep00_malpbay_say_pragmatic',
    sceneId: 'scene_1c_malpbay',
    zoneId: 'zone_sgc_malpbay',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_malpbay',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l083',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Button up that housing and sync all four GDO beacons before briefing.',
        'Brisk, practical engineering check.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_malp_say_pragmatic_to_react',
        label: "Hear Capt. Hale's reply",
        nextNodeId: 'ep00_malpbay_react_pragmatic',
      },
    ],
  },

  ep00_malpbay_react_sardonic: {
    id: 'ep00_malpbay_react_sardonic',
    sceneId: 'scene_1c_malpbay',
    zoneId: 'zone_sgc_malpbay',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_malpbay',
    lines: [
      ep00Line(
        'ep00_l069',
        'vp_hale',
        'Capt. Simon Hale',
        "That six-wheeled chassis is forty-two inches wide, Major. Dr. Fraiser's clinic doorframe clears thirty-six inches, so I couldn't fit it inside anyway.",
        'Flat, literal analytical clarification checking the rover track width without blinking.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_malp_exit_sardonic',
        label: 'Report to Dr. Fraiser in the Infirmary',
        nextNodeId: 'ep00_infirmary_fraiser',
      },
    ],
  },

  ep00_malpbay_react_diplomatic: {
    id: 'ep00_malpbay_react_diplomatic',
    sceneId: 'scene_1c_malpbay',
    zoneId: 'zone_sgc_malpbay',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_malpbay',
    lines: [
      ep00Line(
        'ep00_l070',
        'vp_hale',
        'Capt. Simon Hale',
        'Sloppy math breaks hardware on alien terrain, Major. Jules respects clean numbers too, which makes this squad easier to tolerate.',
        'Clipped, matter-of-fact candor with a brief nod of dry respect.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_malp_exit_diplomatic',
        label: 'Report to Dr. Fraiser in the Infirmary',
        nextNodeId: 'ep00_infirmary_fraiser',
      },
    ],
  },

  ep00_malpbay_react_pragmatic: {
    id: 'ep00_malpbay_react_pragmatic',
    sceneId: 'scene_1c_malpbay',
    zoneId: 'zone_sgc_malpbay',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_malpbay',
    lines: [
      ep00Line(
        'ep00_l071',
        'vp_hale',
        'Capt. Simon Hale',
        "Mounting bolts are torqued to spec and all four GDO codes match the mainframe. I'll meet you upstairs in eighty-eight seconds.",
        'Rapid, precise engineering sign-off snapping the diagnostic case shut.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_malp_exit_pragmatic',
        label: 'Report to Dr. Fraiser in the Infirmary',
        nextNodeId: 'ep00_infirmary_fraiser',
      },
    ],
  },
};
