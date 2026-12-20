/**
 * Episode 1 Scene 1: SGC Hub Orientation Dispatch (Beat 1A-1C + Outbound Gate Room).
 * Zones: zone_sgc_commissary -> zone_sgc_briefing -> zone_sgc_armory -> zone_sgc_gateroom.
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep01Line } from '../voice.ts';

export const scene1SgcDispatchNodes: Record<string, DialogueNodeSpec> = {
  ep01_commissary_open: {
    id: 'ep01_commissary_open',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_commissary_a',
    lines: [
      ep01Line(
        'ep01_s1_l01',
        'vp_sterling',
        'Dr. Julian Sterling',
        "I brought three Waterman pens because the last pair snapped on limestone. Honestly, desert dust eats nib tips faster than acid.",
        'Fast, eager Northeast American banter polishing a fountain pen at breakfast.',
      ),
      ep01Line(
        'ep01_s1_l02',
        'vp_hale',
        'Capt. Simon Hale',
        'Three identical pens, two mugs spaced four centimeters apart. Tuesday lunch symmetry finally survived an actual deployment morning.',
        'Crisp, mildly amused precision lining up two ceramic mugs.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_comm_open_reply',
        label: 'Interrupt breakfast before Hammond calls',
        nextNodeId: 'ep01_commissary_mercer_lanes',
      },
    ],
  },

  ep01_commissary_mercer_lanes: {
    id: 'ep01_commissary_mercer_lanes',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_commissary_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l03',
        'vp_mercer',
        'Maj. Cal Mercer',
        "First real hop off this rock, and my science wing is polishing ink pens beside balanced coffee cups. Morning, boys.",
        'Dry deadpan amusement setting a tray down at the table.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_comm_sardonic',
        label: 'Sardonic: "Leaving the museum behind? Try not to critique the dust."',
        lane: 'sardonic',
        nextNodeId: 'ep01_commissary_say_sardonic',
      },
      {
        id: 'ep01_c_comm_diplomatic',
        label: 'Diplomatic: "Glad somebody eats before a first hop. Ready, gentlemen?"',
        lane: 'diplomatic',
        nextNodeId: 'ep01_commissary_say_diplomatic',
      },
      {
        id: 'ep01_c_comm_pragmatic',
        label: 'Pragmatic: "Gear check in ten. Pens don\'t stop plasma."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_commissary_say_pragmatic',
      },
    ],
  },

  ep01_commissary_say_sardonic: {
    id: 'ep01_commissary_say_sardonic',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_commissary_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l04',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Leaving the museum behind? Try not to critique the dust.',
        'Dry deadpan teasing with a half smile.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_comm_sardonic_to_react',
        label: "Hear Dr. Sterling's reply",
        nextNodeId: 'ep01_comm_react_sardonic',
      },
    ],
  },

  ep01_commissary_say_diplomatic: {
    id: 'ep01_commissary_say_diplomatic',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_commissary_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l05',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Glad somebody eats before a first hop. Ready, gentlemen?',
        'Warm, grounded squad leader checking in on his team.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_comm_diplomatic_to_react',
        label: "Hear Capt. Hale's reply",
        nextNodeId: 'ep01_comm_react_diplomatic',
      },
    ],
  },

  ep01_commissary_say_pragmatic: {
    id: 'ep01_commissary_say_pragmatic',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_commissary_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l06',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Gear check in ten. Pens don't stop plasma.",
        'Crisp, no-nonsense pre-mission reminder.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_comm_pragmatic_to_react',
        label: 'Hear Sterling and Hale respond',
        nextNodeId: 'ep01_comm_react_pragmatic',
      },
    ],
  },

  ep01_comm_react_sardonic: {
    id: 'ep01_comm_react_sardonic',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_commissary_a',
    lines: [
      ep01Line(
        'ep01_s1_l07',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Quartz grit actually scratches gold alloys down to the brass, Major. So yes, I'm going to critique the dust.",
        'Exasperated sigh turning into fast eager academic defense.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_comm_sardonic_pa',
        label: 'Listen to the Briefing Room page',
        nextNodeId: 'ep01_commissary_pa',
      },
    ],
  },

  ep01_comm_react_diplomatic: {
    id: 'ep01_comm_react_diplomatic',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_commissary_a',
    lines: [
      ep01Line(
        'ep01_s1_l08',
        'vp_hale',
        'Capt. Simon Hale',
        "Eight hundred forty calories, balanced electrolytes, zero sugar crash. Jules even listened through my entire morning battery check.",
        'Rapid analytical warmth giving Sterling a quick appreciative nod.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_comm_diplomatic_pa',
        label: 'Listen to the Briefing Room page',
        nextNodeId: 'ep01_commissary_pa',
      },
    ],
  },

  ep01_comm_react_pragmatic: {
    id: 'ep01_comm_react_pragmatic',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_commissary_a',
    lines: [
      ep01Line(
        'ep01_s1_l09',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Hey, they stop bad translations, and Boone already hid two spare magazines under my notes. I'm packed.",
        'Quick defensive tap on his field satchel with boyish energy.',
      ),
      ep01Line(
        'ep01_s1_l10',
        'vp_hale',
        'Capt. Simon Hale',
        "Confirmed. Four hundred twenty seconds to armor draw, and my demolition kit is already weighed to the gram.",
        'Crisp brisk engineering confirmation.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_comm_pragmatic_pa',
        label: 'Listen to the Briefing Room page',
        nextNodeId: 'ep01_commissary_pa',
      },
    ],
  },

  ep01_commissary_pa: {
    id: 'ep01_commissary_pa',
    sceneId: 'scene_1a_commissary',
    zoneId: 'zone_sgc_commissary',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_commissary_a',
    lines: [
      ep01Line(
        'ep01_s1_l11',
        'vp_hammond',
        'Maj. Gen. George Hammond',
        'SG-2, report to the Briefing Room on the double. Your dispatch window opens in thirty minutes.',
        'Warm, brisk East Texas command summons over the base intercom.',
        { audioEffect: 'sgc_intercom', pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_walk_to_briefing',
        label: 'Walk to the Briefing Room for dispatch orders',
        nextNodeId: 'ep01_briefing_orders',
      },
    ],
  },

  ep01_briefing_orders: {
    id: 'ep01_briefing_orders',
    sceneId: 'scene_1b_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep01Line(
        'ep01_s1_l12',
        'vp_hammond',
        'Maj. Gen. George Hammond',
        "Major, this is a routine orientation hop to Abydos. Apophis raided those people three weeks back, so stay sharp.",
        'Steady, warm East Texas authority leaning over the map table.',
      ),
      ep01Line(
        'ep01_s1_l13',
        'vp_hammond',
        'Maj. Gen. George Hammond',
        "Survey the dunes, check in at Nagada, and inspect the old mine workings. Standard post-raid rules apply throughout.",
        'Clear, measured operational briefing without unnecessary alarm.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_briefing_ack',
        label: 'Acknowledge dispatch orders',
        nextNodeId: 'ep01_briefing_mercer_ack',
      },
    ],
  },

  ep01_briefing_mercer_ack: {
    id: 'ep01_briefing_mercer_ack',
    sceneId: 'scene_1b_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l14',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Understood, sir. Handshake with the elders, check the perimeter, bring all four boots home before dinner.",
        'Crisp, mildly wry acknowledgment standing at ease.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_walk_to_armory',
        label: 'Walk to the Armory to draw desert kits',
        nextNodeId: 'ep01_armory_boone_brief',
      },
    ],
  },

  ep01_armory_boone_brief: {
    id: 'ep01_armory_boone_brief',
    sceneId: 'scene_1c_armory',
    zoneId: 'zone_sgc_armory',
    triggerId: 'trig_ep01_armory_kit',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    lines: [
      ep01Line(
        'ep01_s1_l15',
        'vp_boone',
        'Master Chief Mac Boone',
        "Desert kits are racked and tagged. Take P90 or MP5 for tight alleys, M4 for dunes, cans for quiet work.",
        'Grounded senior NCO tapping the deployment rack with crisp economy.',
      ),
      ep01Line(
        'ep01_s1_l16',
        'vp_boone',
        'Master Chief Mac Boone',
        "One note from Teal'c before we step off. Jaffa patrols take cues from their caped leader. Break him, their line breaks.",
        'Watchful tactical briefing with steady low-mid baritone clarity.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_armory_reply',
        label: "Respond to Boone's kit and leader briefing",
        nextNodeId: 'ep01_armory_mercer_lanes',
      },
    ],
  },

  ep01_armory_mercer_lanes: {
    id: 'ep01_armory_mercer_lanes',
    sceneId: 'scene_1c_armory',
    zoneId: 'zone_sgc_armory',
    triggerId: 'trig_ep01_armory_kit',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l17',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Desert camo is loaded. Anything else on those patrol commanders before we head down to the ramp?',
        'Dry, practical check slamming a fresh magazine into his pouch.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_armory_sardonic',
        label: 'Sardonic: "Pointy hats and shiny capes. Sounds easy to spot."',
        lane: 'sardonic',
        nextNodeId: 'ep01_armory_say_sardonic',
      },
      {
        id: 'ep01_c_armory_diplomatic',
        label: 'Diplomatic: "Drop the commander, spare the grunts if they fold."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_armory_say_diplomatic',
      },
      {
        id: 'ep01_c_armory_pragmatic',
        label: 'Pragmatic: "Center mass on the cape, suppress the flank. Got it."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_armory_say_pragmatic',
      },
    ],
  },

  ep01_armory_say_sardonic: {
    id: 'ep01_armory_say_sardonic',
    sceneId: 'scene_1c_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l18',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Pointy hats and shiny capes. Sounds easy to spot.',
        'Dry deadpan quip slinging his desert vest over his shoulder.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_armory_sardonic_to_react',
        label: "Hear Boone's warning",
        nextNodeId: 'ep01_armory_react_sardonic',
      },
    ],
  },

  ep01_armory_say_diplomatic: {
    id: 'ep01_armory_say_diplomatic',
    sceneId: 'scene_1c_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l19',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Drop the commander, spare the grunts if they fold.',
        'Measured, disciplined rules-of-engagement call.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_armory_diplomatic_to_react',
        label: "Hear Boone's reply",
        nextNodeId: 'ep01_armory_react_diplomatic',
      },
    ],
  },

  ep01_armory_say_pragmatic: {
    id: 'ep01_armory_say_pragmatic',
    sceneId: 'scene_1c_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s1_l20',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Center mass on the cape, suppress the flank. Got it.',
        'Crisp, decisive tactical acknowledgment.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_armory_pragmatic_to_react',
        label: "Hear Boone's reply",
        nextNodeId: 'ep01_armory_react_pragmatic',
      },
    ],
  },

  ep01_armory_react_sardonic: {
    id: 'ep01_armory_react_sardonic',
    sceneId: 'scene_1c_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    lines: [
      ep01Line(
        'ep01_s1_l21',
        'vp_boone',
        'Master Chief Mac Boone',
        "Laugh after we're back through the ring, Boss. Live plasma turns shiny capes into a real short day.",
        'Dry NCO gallows humor with quiet protective steel.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_armory_exit_sardonic',
        label: 'Walk to the Gate Room for outbound transit',
        nextNodeId: 'ep01_gateroom_departure',
      },
    ],
  },

  ep01_armory_react_diplomatic: {
    id: 'ep01_armory_react_diplomatic',
    sceneId: 'scene_1c_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    lines: [
      ep01Line(
        'ep01_s1_l22',
        'vp_boone',
        'Master Chief Mac Boone',
        "Teal'c said the same thing. Watch their eyes first; a man who drops his staff still buys us live intel.",
        'Grounded, approving senior NCO assessment.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_armory_exit_diplomatic',
        label: 'Walk to the Gate Room for outbound transit',
        nextNodeId: 'ep01_gateroom_departure',
      },
    ],
  },

  ep01_armory_react_pragmatic: {
    id: 'ep01_armory_react_pragmatic',
    sceneId: 'scene_1c_armory',
    zoneId: 'zone_sgc_armory',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_armory_a',
    lines: [
      ep01Line(
        'ep01_s1_l23',
        'vp_boone',
        'Master Chief Mac Boone',
        "Good copy. Grab two extra mags off the bench; wind out there eats sightlines faster than smoke.",
        'Brisk, satisfied NCO check handing over spare magazines.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_armory_exit_pragmatic',
        label: 'Walk to the Gate Room for outbound transit',
        nextNodeId: 'ep01_gateroom_departure',
      },
    ],
  },

  ep01_gateroom_departure: {
    id: 'ep01_gateroom_departure',
    sceneId: 'scene_1d_gateroom',
    zoneId: 'zone_sgc_gateroom',
    triggerId: 'trig_ep01_gate_outbound',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_sgc_gateroom_left',
    engagementPosture: 'First Contact',
    lines: [
      ep01Line(
        'ep01_s1_l24',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Chevron seven is locked. Muzzles down, eyes wide, and Jules, try keeping the sand out of your boots.',
        'Alert, wry team-leader call stepping toward the open event horizon.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_step_through_gate',
        label: 'Step through the Stargate to Abydos',
        nextNodeId: 'ep01_dunes_greeter_open',
      },
    ],
  },
};
