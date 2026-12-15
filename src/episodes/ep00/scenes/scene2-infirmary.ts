/**
 * Episode 0 Scene 2: SGC Infirmary with Dr. Janet Fraiser (owned by Stage 2a DIALOGUE-WRITER).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep00Line } from '../voice.ts';

export const scene2InfirmaryNodes: Record<string, DialogueNodeSpec> = {
  ep00_infirmary_fraiser: {
    id: 'ep00_infirmary_fraiser',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'narrative',
    speaker: 'vp_fraiser',
    portraitId: 'portrait_fraiser',
    backdropId: 'backdrop_portrait_sgc_infirmary_c',
    lines: [
      ep00Line(
        'ep00_l030',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'All four two-week physicals are stamped green, Major. Shut that exam door before you step out of my clinic.',
        'Warm clinical poise shifting cleanly into closed-door candor.',
      ),
      ep00Line(
        'ep00_l031',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'General Hammond let you hand-pick an unorthodox roster. As Chief Medical Officer, I want straight answers on three files.',
        'Firm, protective medical authority.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_to_hub',
        label: 'Review the SG-2 medical and psych folders with Dr. Fraiser',
        nextNodeId: 'ep00_infirmary_hub',
      },
    ],
  },

  ep00_infirmary_hub: {
    id: 'ep00_infirmary_hub',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'inquiry_hub',
    speaker: 'vp_fraiser',
    portraitId: 'portrait_fraiser',
    backdropId: 'backdrop_portrait_sgc_infirmary_c',
    lines: [
      ep00Line(
        'ep00_l032',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'Which SG-2 file should we pull first, Major, or are you ready to defend your selections?',
        'Direct, unhedged clinical inquiry.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_topic_hale',
        label: "Inspect Capt. Simon Hale's sensory thresholds",
        nextNodeId: 'ep00_infirmary_topic_hale',
      },
      {
        id: 'ep00_c_inf_topic_boone',
        label: "Inspect Master Chief Mac Boone's bereavement and triggers",
        nextNodeId: 'ep00_infirmary_topic_boone',
      },
      {
        id: 'ep00_c_inf_topic_sterling',
        label: "Inspect Dr. Julian Sterling's field readiness",
        nextNodeId: 'ep00_infirmary_topic_sterling',
      },
      {
        id: 'ep00_c_inf_defend',
        label: "Defend SG-2's roster directly",
        nextNodeId: 'ep00_infirmary_defense',
      },
    ],
  },

  ep00_infirmary_topic_hale: {
    id: 'ep00_infirmary_topic_hale',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'narrative',
    speaker: 'vp_fraiser',
    portraitId: 'portrait_fraiser',
    backdropId: 'backdrop_portrait_sgc_infirmary_c',
    lines: [
      ep00Line(
        'ep00_l033',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        "Simon's symmetry compulsion makes him brilliant in a quiet lab, yet heavy crossfire spikes his sensory overload fast.",
        'Plainspoken medical candor.',
      ),
      ep00Line(
        'ep00_l034',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'He locks onto crooked gear if nobody breaks his spiral. Keep tasks tidy and give crisp verbal orders.',
        'Practical operational guidance from the CMO.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_back_1',
        label: 'Return to Infirmary medical folders',
        nextNodeId: 'ep00_infirmary_hub',
      },
    ],
  },

  ep00_infirmary_topic_boone: {
    id: 'ep00_infirmary_topic_boone',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'narrative',
    speaker: 'vp_fraiser',
    portraitId: 'portrait_fraiser',
    backdropId: 'backdrop_portrait_sgc_infirmary_c',
    lines: [
      ep00Line(
        'ep00_l035',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'Mac lost his twelve-year-old daughter while unreachable on a DEVGRU mission. He carries chronic insomnia and deep survivor guilt.',
        'Quiet, compassionate medical gravity without melodrama.',
      ),
      ep00Line(
        'ep00_l036',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        "Watch him around captive holding pens and endangered kids. Do not let him volunteer as anyone's human shield.",
        'Firm, protective clinical boundary.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_back_2',
        label: 'Return to Infirmary medical folders',
        nextNodeId: 'ep00_infirmary_hub',
      },
    ],
  },

  ep00_infirmary_topic_sterling: {
    id: 'ep00_infirmary_topic_sterling',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'narrative',
    speaker: 'vp_fraiser',
    portraitId: 'portrait_fraiser',
    backdropId: 'backdrop_portrait_sgc_infirmary_c',
    lines: [
      ep00Line(
        'ep00_l037',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'Julian cleared baseline labs, barely, yet he brings zero combat conditioning and still wears tweed beneath Kevlar armor.',
        'Direct, mildly exasperated clinical assessment.',
      ),
      ep00Line(
        'ep00_l038',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'One panicked sprint over rough rock could drop a museum scholar before anyone even draws a sidearm.',
        'Candid medical realism.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_back_3',
        label: 'Return to Infirmary medical folders',
        nextNodeId: 'ep00_infirmary_hub',
      },
    ],
  },

  ep00_infirmary_defense: {
    id: 'ep00_infirmary_defense',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer',
    backdropId: 'backdrop_portrait_sgc_infirmary_a',
    backdropFlip: true,
    lines: [
      ep00Line(
        'ep00_l039',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Every file on your desk has sharp edges, Janet. You still stamped them green. Why push back now?',
        'Steady, respectful command pushback across the exam room.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_sardonic',
        label: 'Sardonic: "Relax, Doc. Nobody ever accused the Air Force of building squads out of choirboys."',
        lane: 'sardonic',
        nextNodeId: 'ep00_infirmary_react_sardonic',
      },
      {
        id: 'ep00_c_inf_diplomatic',
        label: 'Diplomatic: "I picked brains and grit over brass checklists. I will watch every redline you flagged."',
        lane: 'diplomatic',
        nextNodeId: 'ep00_infirmary_react_diplomatic',
      },
      {
        id: 'ep00_c_inf_pragmatic',
        label: 'Pragmatic: "Give me their exact clinical thresholds, and I will keep all three inside safe limits."',
        lane: 'pragmatic',
        nextNodeId: 'ep00_infirmary_react_pragmatic',
      },
    ],
  },

  ep00_infirmary_react_sardonic: {
    id: 'ep00_infirmary_react_sardonic',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'narrative',
    speaker: 'vp_fraiser',
    portraitId: 'portrait_fraiser',
    backdropId: 'backdrop_portrait_sgc_infirmary_c',
    lines: [
      ep00Line(
        'ep00_l040',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'Spare me the pilot bravado, Major. Bring all three back walking upright, or I will ground you myself.',
        'Crisp, unblinking CMO authority overriding swagger.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_exit_sardonic',
        label: 'Head upstairs to Level 27 Briefing Room for 0800 orientation',
        nextNodeId: 'ep00_briefing_seminar_open',
      },
    ],
  },

  ep00_infirmary_react_diplomatic: {
    id: 'ep00_infirmary_react_diplomatic',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'narrative',
    speaker: 'vp_fraiser',
    portraitId: 'portrait_fraiser',
    backdropId: 'backdrop_portrait_sgc_infirmary_c',
    lines: [
      ep00Line(
        'ep00_l041',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'Fair enough, Cal. Just remember my clinic fixes almost everything except an empty Gate Room ramp. Watch them.',
        'Warm bedside sincerity laced with real concern.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_exit_diplomatic',
        label: 'Head upstairs to Level 27 Briefing Room for 0800 orientation',
        nextNodeId: 'ep00_briefing_seminar_open',
      },
    ],
  },

  ep00_infirmary_react_pragmatic: {
    id: 'ep00_infirmary_react_pragmatic',
    sceneId: 'scene_2_infirmary',
    zoneId: 'zone_sgc_infirmary',
    kind: 'narrative',
    speaker: 'vp_fraiser',
    portraitId: 'portrait_fraiser',
    backdropId: 'backdrop_portrait_sgc_infirmary_c',
    lines: [
      ep00Line(
        'ep00_l042',
        'vp_fraiser',
        'Dr. Janet Fraiser',
        'Clinical thresholds are logged in your packet. Stick to them, Major, because those three will follow your lead.',
        'Direct, practical medical sign-off.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_inf_exit_pragmatic',
        label: 'Head upstairs to Level 27 Briefing Room for 0800 orientation',
        nextNodeId: 'ep00_briefing_seminar_open',
      },
    ],
  },
};
