/**
 * Episode 1 Scene 7: Pure 2D Sterling DHD Vignette, 500m Holdout & SGC Debrief (Beat 8-9).
 * Zones: zone_abydos_dunes -> zone_sgc_briefing (via atomic return Gate Transit).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep01Line } from '../voice.ts';

export const scene7RetreatAndDebriefNodes: Record<string, DialogueNodeSpec> = {
  ep01_dhd_sterling_pov_open: {
    id: 'ep01_dhd_sterling_pov_open',
    sceneId: 'scene_7a_sterling_dhd_pov',
    zoneId: 'zone_abydos_dunes',
    triggerId: 'trig_ep01_dhd_sterling_pov',
    kind: 'narrative',
    speaker: 'vp_sterling',
    povUnitId: 'sg2_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_scene_ep01_abydos_pyramid',
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s7_l01',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Steady, Jules. Bent pen nib by the rim. Wait till Simon sees it.",
        'Quick, hushed Northeast American grit slipping a bent nib onto the stone.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_s7_l02',
        'vp_baken',
        "First Prime Bak'en",
        'Dial the chevrons, scholar. My palm device summons every patrol to this pyramid as soon as that puddle opens.',
        'Cold, clipped command holding a small brass communicator in his fist.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dhd_pov_lanes',
        label: 'Choose how to stall or leave a mark before stepping through the Stargate',
        nextNodeId: 'ep01_dhd_sterling_lanes',
      },
    ],
  },

  ep01_dhd_sterling_lanes: {
    id: 'ep01_dhd_sterling_lanes',
    sceneId: 'scene_7a_sterling_dhd_pov',
    zoneId: 'zone_abydos_dunes',
    triggerId: 'trig_ep01_dhd_sterling_pov',
    kind: 'player_lanes',
    speaker: 'vp_sterling',
    povUnitId: 'sg2_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_scene_ep01_abydos_pyramid',
    backdropFlip: true,
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s7_l03',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Seven glyphs to buy Cal thirty seconds. One clean move before I walk into the blue.",
        'Tight, courageous composure hovering one finger over the dial stone.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dhd_diplomatic',
        label: 'Diplomatic: "Wait, that sixth inflection shifts completely under old temple grammar."',
        lane: 'diplomatic',
        setFlags: { flag_ep1_sterling_cipher: 'patrol_delay' },
        nextNodeId: 'ep01_dhd_say_delay',
      },
      {
        id: 'ep01_c_dhd_sardonic',
        label: 'Sardonic: "Careless staging like this would get you bounced out of any dig camp."',
        lane: 'sardonic',
        setFlags: { flag_ep1_sterling_cipher: 'route_intel' },
        nextNodeId: 'ep01_dhd_say_intel',
      },
      {
        id: 'ep01_c_dhd_pragmatic',
        label: 'Pragmatic: "Scratch our escape chevron beside the rim before he checks the dial."',
        lane: 'pragmatic',
        setFlags: { flag_ep1_sterling_cipher: 'hazard_cipher' },
        nextNodeId: 'ep01_dhd_say_hazard',
      },
    ],
  },

  ep01_dhd_say_delay: {
    id: 'ep01_dhd_say_delay',
    sceneId: 'scene_7a_sterling_dhd_pov',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_sterling',
    povUnitId: 'sg2_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_scene_ep01_abydos_pyramid',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s7_l04',
        'vp_sterling',
        'Dr. Julian Sterling',
        'Wait, that sixth inflection shifts completely under old temple grammar.',
        'Smooth, eager academic stall masking rapid pulse.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dhd_delay_react',
        label: "Hear Bak'en's response",
        nextNodeId: 'ep01_dhd_react_delay',
      },
    ],
  },

  ep01_dhd_say_intel: {
    id: 'ep01_dhd_say_intel',
    sceneId: 'scene_7a_sterling_dhd_pov',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_sterling',
    povUnitId: 'sg2_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_scene_ep01_abydos_pyramid',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s7_l05',
        'vp_sterling',
        'Dr. Julian Sterling',
        'Careless staging like this would get you bounced out of any dig camp.',
        'Spiky, nervous wit poking at the commander\'s hurried discipline.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dhd_intel_react',
        label: "Hear Bak'en's response",
        nextNodeId: 'ep01_dhd_react_intel',
      },
    ],
  },

  ep01_dhd_say_hazard: {
    id: 'ep01_dhd_say_hazard',
    sceneId: 'scene_7a_sterling_dhd_pov',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_sterling',
    povUnitId: 'sg2_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_scene_ep01_abydos_pyramid',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s7_l06',
        'vp_sterling',
        'Dr. Julian Sterling',
        'Scratch our escape chevron beside the rim before he checks the dial.',
        'Crisp, whispered self-command pressing his brass clip into sandstone.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dhd_hazard_react',
        label: "Hear Bak'en's response",
        nextNodeId: 'ep01_dhd_react_hazard',
      },
    ],
  },

  ep01_dhd_react_delay: {
    id: 'ep01_dhd_react_delay',
    sceneId: 'scene_7a_sterling_dhd_pov',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_baken',
    povUnitId: 'sg2_sterling',
    portraitId: 'portrait_baken',
    backdropId: 'backdrop_portrait_abydos_dunes_pyramid',
    lines: [
      ep01Line(
        'ep01_s7_l07',
        'vp_baken',
        "First Prime Bak'en",
        'Clever delay. My patrols arrive late tonight, yet I admire quiet nerve. Walk into the ring ahead of me.',
        'Cold, deliberate nod acknowledging the stall with icy respect.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dhd_delay_back',
        label: 'Return control to Major Mercer for the 500m Gate holdout',
        nextNodeId: 'ep01_gate_return_holdout',
      },
    ],
  },

  ep01_dhd_react_intel: {
    id: 'ep01_dhd_react_intel',
    sceneId: 'scene_7a_sterling_dhd_pov',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_baken',
    povUnitId: 'sg2_sterling',
    portraitId: 'portrait_baken',
    backdropId: 'backdrop_portrait_abydos_dunes_pyramid',
    lines: [
      ep01Line(
        'ep01_s7_l08',
        'vp_baken',
        "First Prime Bak'en",
        'Our staging world clears before morning regardless. Enough critique. Step forward before I carry you across the threshold.',
        'Sharp, frosty slip exposing the next transfer window before turning briskly.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dhd_intel_back',
        label: 'Return control to Major Mercer for the 500m Gate holdout',
        nextNodeId: 'ep01_gate_return_holdout',
      },
    ],
  },

  ep01_dhd_react_hazard: {
    id: 'ep01_dhd_react_hazard',
    sceneId: 'scene_7a_sterling_dhd_pov',
    zoneId: 'zone_abydos_dunes',
    kind: 'narrative',
    speaker: 'vp_baken',
    povUnitId: 'sg2_sterling',
    portraitId: 'portrait_baken',
    backdropId: 'backdrop_portrait_abydos_dunes_pyramid',
    lines: [
      ep01Line(
        'ep01_s7_l09',
        'vp_baken',
        "First Prime Bak'en",
        'Hands off the stone, scholar. Your friends die before reading marks. Move.',
        'Clipped, icy command seizing Sterling\'s shoulder toward the ramp.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_dhd_hazard_back',
        label: 'Return control to Major Mercer for the 500m Gate holdout',
        nextNodeId: 'ep01_gate_return_holdout',
      },
    ],
  },

  ep01_gate_return_holdout: {
    id: 'ep01_gate_return_holdout',
    sceneId: 'scene_7b_gate_holdout',
    zoneId: 'zone_abydos_dunes',
    triggerId: 'trig_ep01_gate_return_holdout',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_pyramid',
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s7_l10',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Dial Earth, transmit the GDO, hold the stone steps! Glider overhead, everybody through that blue ring right now!',
        'Urgent combat bark firing bursts past the DHD pillar.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_s7_l11',
        'vp_talia',
        'Talia of Abydos',
        'Look beside the plinth, Major! His brass pen tip is lying right where our footsteps turn.',
        'Sharp, breathless discovery scooping the bent nib while running.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_return_gate_transit',
        label: 'Dive through the wormhole back to Cheyenne Mountain',
        nextNodeId: 'ep01_debrief_open',
      },
    ],
  },

  ep01_debrief_open: {
    id: 'ep01_debrief_open',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    triggerId: 'trig_ep01_debrief_commit',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep01Line(
        'ep01_s7_l12',
        'vp_hammond',
        'Maj. Gen. George Hammond',
        'At ease, Major. Dr. Sterling stepped between a hostile weapon and a civilian. That is going in my report honestly.',
        'Warm, sober East Texas gravity seated at the head of the table.',
        { pacingMode: 'reflective' },
      ),
      ep01Line(
        'ep01_s7_l13',
        'vp_hammond',
        'Maj. Gen. George Hammond',
        'Now explain to the Pentagon why an Abydonian scholar is standing inside Cheyenne Mountain asking for SG-2 slot four.',
        'Steady, measured desk authority looking across at Talia.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_debrief_answer',
        label: 'Make your case for attaching Talia to SG-2',
        nextNodeId: 'ep01_debrief_mercer_lanes',
      },
    ],
  },

  ep01_debrief_mercer_lanes: {
    id: 'ep01_debrief_mercer_lanes',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    triggerId: 'trig_ep01_debrief_commit',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s7_l14',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Jules left us breadcrumbs on stone, sir. We are going back for him, and we need the best reader alive.',
        'Quiet, iron-firm CSAR resolve standing straight beside Talia.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_debrief_sardonic',
        label: 'Sardonic: "One alien linguist down, one volunteered with better field shoes."',
        lane: 'sardonic',
        nextNodeId: 'ep01_debrief_say_sardonic',
      },
      {
        id: 'ep01_c_debrief_diplomatic',
        label: 'Diplomatic: "You gave SG-1 Teal\'c because he knew the enemy. Talia knows Jules\'s trail."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_debrief_say_diplomatic',
      },
      {
        id: 'ep01_c_debrief_pragmatic',
        label: 'Pragmatic: "Only translator who can read their ciphers and spot Kasuf\'s codes. I need her."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_debrief_say_pragmatic',
      },
    ],
  },

  ep01_debrief_say_sardonic: {
    id: 'ep01_debrief_say_sardonic',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s7_l15',
        'vp_mercer',
        'Maj. Cal Mercer',
        'One alien linguist down, one volunteered with better field shoes.',
        'Dry, weary half-smile facing the general cleanly.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_debrief_sardonic_react',
        label: "Hear General Hammond's verdict",
        nextNodeId: 'ep01_debrief_react_sardonic',
      },
    ],
  },

  ep01_debrief_say_diplomatic: {
    id: 'ep01_debrief_say_diplomatic',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s7_l16',
        'vp_mercer',
        'Maj. Cal Mercer',
        "You gave SG-1 Teal'c because he knew the enemy. Talia knows Jules's trail.",
        'Earnest, principled appeal citing Hammond\'s own recent decision.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_debrief_diplomatic_react',
        label: "Hear General Hammond's verdict",
        nextNodeId: 'ep01_debrief_react_diplomatic',
      },
    ],
  },

  ep01_debrief_say_pragmatic: {
    id: 'ep01_debrief_say_pragmatic',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s7_l17',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Only translator who can read their ciphers and spot Kasuf's codes. I need her.",
        'Crisp, direct operational justification with zero bluff.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_debrief_pragmatic_react',
        label: "Hear General Hammond's verdict",
        nextNodeId: 'ep01_debrief_react_pragmatic',
      },
    ],
  },

  ep01_debrief_react_sardonic: {
    id: 'ep01_debrief_react_sardonic',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep01Line(
        'ep01_s7_l18',
        'vp_hammond',
        'Maj. Gen. George Hammond',
        'Save the sarcasm for your next report, Major. Washington reads every line. She clears medical and armory training first.',
        'Wry East Texas scowl softening as he reaches for his stamp.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_commit_sardonic',
        label: 'Commit Episode 1 debrief dossier',
        setFlags: { flag_ep1_talia_oath: true },
        nextNodeId: 'ep01_debrief_terminal',
      },
    ],
  },

  ep01_debrief_react_diplomatic: {
    id: 'ep01_debrief_react_diplomatic',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep01Line(
        'ep01_s7_l19',
        'vp_hammond',
        'Maj. Gen. George Hammond',
        "You have a knack for putting my own precedents back on my desk. Provisional approval granted under Teal'c's standing rule.",
        'Warm, measured command respect signing the provisional order.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_commit_diplomatic',
        label: 'Commit Episode 1 debrief dossier',
        setFlags: { flag_ep1_talia_oath: true },
        nextNodeId: 'ep01_debrief_terminal',
      },
    ],
  },

  ep01_debrief_react_pragmatic: {
    id: 'ep01_debrief_react_pragmatic',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep01Line(
        'ep01_s7_l20',
        'vp_hammond',
        'Maj. Gen. George Hammond',
        'Fair assessment. Provisional slot four approved pending Dr. Fraiser clearing her physical and Master Chief Boone signing off on range drills.',
        'Crisp, decisive East Texas stamp sealing the debrief folder.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_commit_pragmatic',
        label: 'Commit Episode 1 debrief dossier',
        setFlags: { flag_ep1_talia_oath: true },
        nextNodeId: 'ep01_debrief_terminal',
      },
    ],
  },

  ep01_debrief_terminal: {
    id: 'ep01_debrief_terminal',
    sceneId: 'scene_7c_debrief',
    zoneId: 'zone_sgc_briefing',
    triggerId: 'trig_ep01_debrief_commit',
    kind: 'terminal',
    speaker: 'vp_talia',
    portraitId: 'portrait_talia_abydos',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    isTerminal: true,
    commitsSeasonDossier: true,
    lines: [
      ep01Line(
        'ep01_s7_l21',
        'vp_talia',
        'Talia of Abydos',
        'Thank you, General. Major, give me a desk beside his old pen nib. We will trace every symbol until Jules comes home.',
        'Earnest, quiet determination stepping formally into SG-2 slot four.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [],
  },
};
