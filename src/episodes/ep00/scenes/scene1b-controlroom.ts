/**
 * Episode 0 Scene 1b: Control Room with Dr. Jules Sterling (owned by Stage 2a DIALOGUE-WRITER).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep00Line } from '../voice.ts';

export const scene1bControlroomNodes: Record<string, DialogueNodeSpec> = {
  ep00_controlroom_sterling: {
    id: 'ep00_controlroom_sterling',
    sceneId: 'scene_1b_controlroom',
    zoneId: 'zone_sgc_controlroom',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l013',
        'vp_sterling',
        'Dr. Jules Sterling',
        "Thirty-nine constellation glyphs on that dormant ring, Major, and every stroke matches Dr. Jackson's Abydos Cartouche rubbings.",
        'Animated scholarly fascination peering through the Control Room blast glass.',
      ),
      ep00Line(
        'ep00_l014',
        'vp_sterling',
        'Dr. Jules Sterling',
        "During yesterday's kit fitting, Quartermaster Davis strapped Kevlar straight across my tweed pocket and bent my best Waterman gold nib.",
        'Fussy, faintly indignant academic complaint.',
      ),
      ep00Line(
        'ep00_l015',
        'vp_sterling',
        'Dr. Jules Sterling',
        'At least Captain Hale sat through my base-eight harmonics sketch over Tuesday lunch, even when my pudding went cold.',
        'Warm, appreciative collegial aside.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_ctrl_reply',
        label: 'Respond to Dr. Sterling beside the Control Room window',
        nextNodeId: 'ep00_controlroom_mercer_lanes',
      },
    ],
  },

  ep00_controlroom_mercer_lanes: {
    id: 'ep00_controlroom_mercer_lanes',
    sceneId: 'scene_1b_controlroom',
    zoneId: 'zone_sgc_controlroom',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l016',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Promise me one thing, Doc. If you ever get turned around out there, leave breadcrumbs we can read.',
        'Dry, playful command banter masking genuine CSAR instinct.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_ctrl_sardonic',
        label: 'Sardonic: "Preferably not written in bent fountain pen on someone\'s priceless stone tablet, Jules."',
        lane: 'sardonic',
        nextNodeId: 'ep00_controlroom_say_sardonic',
      },
      {
        id: 'ep00_c_ctrl_diplomatic',
        label: 'Diplomatic: "Glad you and Simon hit it off. Good brains keep teams alive out there."',
        lane: 'diplomatic',
        nextNodeId: 'ep00_controlroom_say_diplomatic',
      },
      {
        id: 'ep00_c_ctrl_pragmatic',
        label: 'Pragmatic: "Memorize the Gate glyphs, stash a spare pen, and follow Boone\'s boots."',
        lane: 'pragmatic',
        nextNodeId: 'ep00_controlroom_say_pragmatic',
      },
    ],
  },

  ep00_controlroom_say_sardonic: {
    id: 'ep00_controlroom_say_sardonic',
    sceneId: 'scene_1b_controlroom',
    zoneId: 'zone_sgc_controlroom',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l078',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Preferably not written in bent fountain pen on someone's priceless stone tablet, Jules.",
        'Dry deadpan teasing beside the Control Room glass.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_ctrl_say_sardonic_to_react',
        label: "Hear Dr. Sterling's reply",
        nextNodeId: 'ep00_controlroom_react_sardonic',
      },
    ],
  },

  ep00_controlroom_say_diplomatic: {
    id: 'ep00_controlroom_say_diplomatic',
    sceneId: 'scene_1b_controlroom',
    zoneId: 'zone_sgc_controlroom',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l079',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Glad you and Simon hit it off. Good brains keep teams alive out there.',
        'Warm, genuine command encouragement.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_ctrl_say_diplomatic_to_react',
        label: "Hear Dr. Sterling's reply",
        nextNodeId: 'ep00_controlroom_react_diplomatic',
      },
    ],
  },

  ep00_controlroom_say_pragmatic: {
    id: 'ep00_controlroom_say_pragmatic',
    sceneId: 'scene_1b_controlroom',
    zoneId: 'zone_sgc_controlroom',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l080',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Memorize the Gate glyphs, stash a spare pen, and follow Boone's boots.",
        'Crisp, grounded pre-deployment pointer.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_ctrl_say_pragmatic_to_react',
        label: "Hear Dr. Sterling's reply",
        nextNodeId: 'ep00_controlroom_react_pragmatic',
      },
    ],
  },

  ep00_controlroom_react_sardonic: {
    id: 'ep00_controlroom_react_sardonic',
    sceneId: 'scene_1b_controlroom',
    zoneId: 'zone_sgc_controlroom',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l066',
        'vp_sterling',
        'Dr. Jules Sterling',
        "I wouldn't ruin an ancient stone tablet with ink, Major. That's why I packed archival graphite pencils in my field satchel.",
        'Quick, defensive-playful archaeologist banter with a boyish grin.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_ctrl_exit_sardonic',
        label: 'Cross the Gate Room floor to the MALP Maintenance Bay',
        nextNodeId: 'ep00_malpbay_hale',
      },
    ],
  },

  ep00_controlroom_react_diplomatic: {
    id: 'ep00_controlroom_react_diplomatic',
    sceneId: 'scene_1b_controlroom',
    zoneId: 'zone_sgc_controlroom',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l067',
        'vp_sterling',
        'Dr. Jules Sterling',
        "Simon's brilliant once you get past the stern glare. Half the margin equations on that Cartouche only clicked because he checked my math.",
        'Warm, enthusiastic collegial energy glancing toward the Gate floor.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_ctrl_exit_diplomatic',
        label: 'Cross the Gate Room floor to the MALP Maintenance Bay',
        nextNodeId: 'ep00_malpbay_hale',
      },
    ],
  },

  ep00_controlroom_react_pragmatic: {
    id: 'ep00_controlroom_react_pragmatic',
    sceneId: 'scene_1b_controlroom',
    zoneId: 'zone_sgc_controlroom',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l068',
        'vp_sterling',
        'Dr. Jules Sterling',
        "I've already sketched all thirty-nine constellation symbols twice, Major, and my spare fountain pen is stowed inside my field satchel.",
        'Eager, fast-talking academic readiness tapping his leather notebook.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_ctrl_exit_pragmatic',
        label: 'Cross the Gate Room floor to the MALP Maintenance Bay',
        nextNodeId: 'ep00_malpbay_hale',
      },
    ],
  },
};
