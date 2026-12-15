/**
 * Episode 0 Scene 4: Private Hammond Debrief & Observation Window Finale (owned by Stage 2a DIALOGUE-WRITER).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep00Line } from '../voice.ts';

export const scene4ObservationNodes: Record<string, DialogueNodeSpec> = {
  ep00_briefing_private_hammond: {
    id: 'ep00_briefing_private_hammond',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l056',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Team leaders, dismissed. Major Mercer, hold up a minute while the rest of SG-2 clears the stairwell.',
        'Measured authority clearing the Briefing Room.',
      ),
      ep00Line(
        'ep00_l057',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'After we lost Kawalsky, I disbanded his SG-2 and pulled your red-flagged Khafji file from base security.',
        'Direct, candid private appraisal.',
      ),
      ep00Line(
        'ep00_l058',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'You flew back into a kill box for a local interpreter, Major. Washington demands obedience; I need judgment.',
        'Quiet fatherly gravity emphasizing why Mercer was chosen.',
      ),
      ep00Line(
        'ep00_l059',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "Pentagon oversight keeps a tight lens on this room, yet Fraiser signed your squad green. Don't waste it.",
        'Exacting institutional candor.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_to_observation_window',
        label: 'Step with General Hammond toward the Gate Room Observation Window',
        nextNodeId: 'ep00_briefing_observation_window',
      },
    ],
  },

  ep00_briefing_observation_window: {
    id: 'ep00_briefing_observation_window',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l060',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Scheduled probe check-in on the lower ramp. Step to the window, Major. That ring is your desk now.',
        'Calm, proud command presence looking down into the Gate Room.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_obs_reply',
        label: 'Watch the Stargate spin up below the Observation Window',
        nextNodeId: 'ep00_briefing_observation_quip',
      },
    ],
  },

  ep00_briefing_observation_quip: {
    id: 'ep00_briefing_observation_quip',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l061',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Klaxons howling, chevrons locking below. Funny how a sub-level desk suddenly feels light-years away.',
        'Brisk, dry CSAR irony above the spinning Gate.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_obs_sardonic',
        label: 'Sardonic: "At least the view beats staring at Sub-Level 19 elevator doors, General."',
        lane: 'sardonic',
        nextNodeId: 'ep00_observation_say_sardonic',
      },
      {
        id: 'ep00_c_obs_diplomatic',
        label: 'Diplomatic: "Thank you for the second chance, sir. I won\'t leave anyone behind out there."',
        lane: 'diplomatic',
        nextNodeId: 'ep00_observation_say_diplomatic',
      },
      {
        id: 'ep00_c_obs_pragmatic',
        label: 'Pragmatic: "Four out, four back, General. SG-2 will be ready when that light turns blue."',
        lane: 'pragmatic',
        nextNodeId: 'ep00_observation_say_pragmatic',
      },
    ],
  },

  ep00_observation_say_sardonic: {
    id: 'ep00_observation_say_sardonic',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l136',
        'vp_mercer',
        'Maj. Cal Mercer',
        'At least the view beats staring at Sub-Level 19 elevator doors, General.',
        'Dry deadpan quip watching the Gate below.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_obs_say_sardonic_to_react',
        label: "Hear General Hammond's reply",
        nextNodeId: 'ep00_observation_react_sardonic',
      },
    ],
  },

  ep00_observation_say_diplomatic: {
    id: 'ep00_observation_say_diplomatic',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l137',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Thank you for the second chance, sir. I won't leave anyone behind out there.",
        'Quiet, steady CSAR oath beside the observation glass.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_obs_say_diplomatic_to_react',
        label: "Hear General Hammond's reply",
        nextNodeId: 'ep00_observation_react_diplomatic',
      },
    ],
  },

  ep00_observation_say_pragmatic: {
    id: 'ep00_observation_say_pragmatic',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l138',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Four out, four back, General. SG-2 will be ready when that light turns blue.',
        'Crisp, resolute operational pledge.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_obs_say_pragmatic_to_react',
        label: "Hear General Hammond's reply",
        nextNodeId: 'ep00_observation_react_pragmatic',
      },
    ],
  },

  ep00_observation_react_sardonic: {
    id: 'ep00_observation_react_sardonic',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l072',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "I figured you'd had enough concrete hallways for one tour, Major. Just promise me you'll keep your humor when things get strange.",
        'Gentle, soft-spoken East Texas warmth with an unforced quiet smile.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_obs_exit_sardonic',
        label: 'Watch the final chevron lock into place',
        nextNodeId: 'ep00_observation_finale_commit',
      },
    ],
  },

  ep00_observation_react_diplomatic: {
    id: 'ep00_observation_react_diplomatic',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l073',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "That creed is exactly why your name went on SG-2's orders, Cal. Bring every last one of your people home safe.",
        'Warm, quiet grandfatherly sincerity looking out over the Gate Room.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_obs_exit_diplomatic',
        label: 'Watch the final chevron lock into place',
        nextNodeId: 'ep00_observation_finale_commit',
      },
    ],
  },

  ep00_observation_react_pragmatic: {
    id: 'ep00_observation_react_pragmatic',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l074',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "Glad to hear it, Major. Grab a good night's sleep upstairs, because tomorrow morning that Gate opens for SG-2.",
        'Calm, encouraging desk warmth as the chevrons lock below.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_obs_exit_pragmatic',
        label: 'Watch the final chevron lock into place',
        nextNodeId: 'ep00_observation_finale_commit',
      },
    ],
  },

  ep00_observation_finale_commit: {
    id: 'ep00_observation_finale_commit',
    sceneId: 'scene_4_observation_finale',
    zoneId: 'zone_sgc_briefing',
    triggerId: 'trig_ep00_observation_finale',
    kind: 'terminal',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_scene_sgc_observation_finale',
    isTerminal: true,
    commitsSeasonDossier: true,
    lines: [
      ep00Line(
        'ep00_l062',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Thirty-nine symbols on an ancient ring. Tomorrow morning, SG-2 finds out what waits on the far side.',
        'Quiet, resolute command reflection as the blue Event Horizon blooms below.',
      ),
    ],
    choices: [],
  },
};
