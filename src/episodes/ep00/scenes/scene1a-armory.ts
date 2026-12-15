/**
 * Episode 0 Scene 1a: SGC Armory with Master Chief Mac Boone (owned by Stage 2a DIALOGUE-WRITER).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep00Line } from '../voice.ts';

export const scene1aArmoryNodes: Record<string, DialogueNodeSpec> = {
  ep00_armory_boone: {
    id: 'ep00_armory_boone',
    sceneId: 'scene_1a_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    lines: [
      ep00Line(
        'ep00_l004',
        'vp_boone',
        'Master Chief Mac Boone',
        'Two weeks on the sub-level range, and that Chulak scale vest finally cracked under steel-core armor-piercing rounds.',
        'Brisk, weathered senior NCO report inspecting captured armor.',
      ),
      ep00Line(
        'ep00_l005',
        'vp_boone',
        'Master Chief Mac Boone',
        "Teal'c spent an hour walking me through their flanking habits. Those Ma'tok staffs hit hard, never fast.",
        'Alert, matter-of-fact tactical assessment.',
      ),
      ep00Line(
        'ep00_l006',
        'vp_boone',
        'Master Chief Mac Boone',
        "During yesterday's kit fitting with Quartermaster Davis, your linguist strapped Kevlar over Harris tweed with three Waterman fountain pens.",
        'Dry NCO gallows humor, shaking his head at the armory rack.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_armory_reply',
        label: "Answer Boone's warning about Dr. Sterling",
        nextNodeId: 'ep00_armory_mercer_lanes',
      },
    ],
  },

  ep00_armory_mercer_lanes: {
    id: 'ep00_armory_mercer_lanes',
    sceneId: 'scene_1a_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l007',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Nobody told Dr. Sterling this unit runs tactical vests instead of faculty blazers? Let's hope he shoots straight.",
        'Dry, amused understatement leaning against the locker frame.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_armory_sardonic',
        label: 'Sardonic: "Tell me those pens are at least tactical ballistics grade, Mac."',
        lane: 'sardonic',
        nextNodeId: 'ep00_armory_say_sardonic',
      },
      {
        id: 'ep00_c_armory_diplomatic',
        label: 'Diplomatic: "The professor knows ancient empires better than we do, Mac. Keep him upright."',
        lane: 'diplomatic',
        nextNodeId: 'ep00_armory_say_diplomatic',
      },
      {
        id: 'ep00_c_armory_pragmatic',
        label: 'Pragmatic: "Good work on the range data. Strip his excess kit before we step off."',
        lane: 'pragmatic',
        nextNodeId: 'ep00_armory_say_pragmatic',
      },
    ],
  },

  ep00_armory_say_sardonic: {
    id: 'ep00_armory_say_sardonic',
    sceneId: 'scene_1a_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l075',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Tell me those pens are at least tactical ballistics grade, Mac.',
        'Dry deadpan quip leaning beside the rifle locker.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_armory_say_sardonic_to_react',
        label: "Hear Master Chief Boone's reply",
        nextNodeId: 'ep00_armory_react_sardonic',
      },
    ],
  },

  ep00_armory_say_diplomatic: {
    id: 'ep00_armory_say_diplomatic',
    sceneId: 'scene_1a_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l076',
        'vp_mercer',
        'Maj. Cal Mercer',
        'The professor knows ancient empires better than we do, Mac. Keep him upright.',
        'Measured, earnest CSAR command trust.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_armory_say_diplomatic_to_react',
        label: "Hear Master Chief Boone's reply",
        nextNodeId: 'ep00_armory_react_diplomatic',
      },
    ],
  },

  ep00_armory_say_pragmatic: {
    id: 'ep00_armory_say_pragmatic',
    sceneId: 'scene_1a_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l077',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Good work on the range data. Strip his excess kit before we step off.',
        'Crisp, practical squad leader directive.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_armory_say_pragmatic_to_react',
        label: "Hear Master Chief Boone's reply",
        nextNodeId: 'ep00_armory_react_pragmatic',
      },
    ],
  },

  ep00_armory_react_sardonic: {
    id: 'ep00_armory_react_sardonic',
    sceneId: 'scene_1a_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    lines: [
      ep00Line(
        'ep00_l063',
        'vp_boone',
        'Master Chief Mac Boone',
        "Gold nibs won't stop a plasma bolt, Major, though I did tape two spare magazines inside his map satchel.",
        'Dry NCO gallows humor sliding a spare magazine onto the bench.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_armory_exit_sardonic',
        label: 'Head to the Control Room to check on Dr. Sterling',
        nextNodeId: 'ep00_controlroom_sterling',
      },
    ],
  },

  ep00_armory_react_diplomatic: {
    id: 'ep00_armory_react_diplomatic',
    sceneId: 'scene_1a_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    lines: [
      ep00Line(
        'ep00_l064',
        'vp_boone',
        'Master Chief Mac Boone',
        'He stays two paces off my left shoulder until our carbines clear the ridge. Nobody drops a scholar on my watch.',
        'Steady, protective NCO resolve locking down the rifle rack.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_armory_exit_diplomatic',
        label: 'Head to the Control Room to check on Dr. Sterling',
        nextNodeId: 'ep00_controlroom_sterling',
      },
    ],
  },

  ep00_armory_react_pragmatic: {
    id: 'ep00_armory_react_pragmatic',
    sceneId: 'scene_1a_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    lines: [
      ep00Line(
        'ep00_l065',
        'vp_boone',
        'Master Chief Mac Boone',
        'Already pulled the brass paperweight out of his pack, Major. Wait until you see him try keeping up in tweed.',
        'Brisk, practical NCO brevity closing the armory checklist.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_armory_exit_pragmatic',
        label: 'Head to the Control Room to check on Dr. Sterling',
        nextNodeId: 'ep00_controlroom_sterling',
      },
    ],
  },
};
