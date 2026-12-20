/**
 * Episode 1 Scene 5: Escaped Hostage Chase & Optional POI #3 Jaffa Forward Camp (Beat 6).
 * Zones: zone_abydos_nagada (canyon edge) -> zone_abydos_forward_camp (reuses dunes backdrops).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep01Line } from '../voice.ts';

export const scene5CanyonAndOpt3Nodes: Record<string, DialogueNodeSpec> = {
  ep01_hostage_chase_open: {
    id: 'ep01_hostage_chase_open',
    sceneId: 'scene_5a_hostage_chase',
    zoneId: 'zone_abydos_nagada',
    triggerId: 'trig_ep01_hostage_chase',
    kind: 'narrative',
    speaker: 'vp_ep01_hostage',
    portraitId: 'portrait_ep01_hostage_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s5_l01',
        'vp_ep01_hostage',
        'Escaped Abydonian Hostage',
        'Do not shoot! Talia barred the quarry door so I escaped. Hurry!',
        'Breathless, urgent canyon runner pleading for help.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_s5_l02',
        'vp_ep01_hostage',
        'Escaped Abydonian Hostage',
        'A red captain built a camp along that flank ridge. Break him and fewer hunters follow you back to the gate.',
        'Rapid, focused warning pointing up toward the canyon rim.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hostage_reply',
        label: 'Respond to the escaped runner',
        nextNodeId: 'ep01_hostage_lanes',
      },
    ],
  },

  ep01_hostage_lanes: {
    id: 'ep01_hostage_lanes',
    sceneId: 'scene_5a_hostage_chase',
    zoneId: 'zone_abydos_nagada',
    triggerId: 'trig_ep01_hostage_chase',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l03',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Breathe, friend, those hunters are down. Tell us quick what we walk into up that ridge.',
        'Steady, alert combat calm checking the canyon behind him.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hostage_sardonic',
        label: 'Sardonic: "Good cardio. Now tell me how big that flank camp is."',
        lane: 'sardonic',
        nextNodeId: 'ep01_hostage_say_sardonic',
      },
      {
        id: 'ep01_c_hostage_diplomatic',
        label: 'Diplomatic: "Talia saved your life. Stay low and get back inside Nagada."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_hostage_say_diplomatic',
      },
      {
        id: 'ep01_c_hostage_pragmatic',
        label: 'Pragmatic: "Give me the exact headcount on that flank officer and keep running."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_hostage_say_pragmatic',
      },
    ],
  },

  ep01_hostage_say_sardonic: {
    id: 'ep01_hostage_say_sardonic',
    sceneId: 'scene_5a_hostage_chase',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l04',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Good cardio. Now tell me how big that flank camp is.',
        'Dry, brisk understatement handing him a canteen.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hostage_sardonic_react',
        label: "Hear the runner's answer",
        nextNodeId: 'ep01_hostage_react_sardonic',
      },
    ],
  },

  ep01_hostage_say_diplomatic: {
    id: 'ep01_hostage_say_diplomatic',
    sceneId: 'scene_5a_hostage_chase',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l05',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Talia saved your life. Stay low and get back inside Nagada.',
        'Earnest, protective CSAR command steadying his shoulder.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hostage_diplomatic_react',
        label: "Hear the runner's answer",
        nextNodeId: 'ep01_hostage_react_diplomatic',
      },
    ],
  },

  ep01_hostage_say_pragmatic: {
    id: 'ep01_hostage_say_pragmatic',
    sceneId: 'scene_5a_hostage_chase',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l06',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Give me the exact headcount on that flank officer and keep running.',
        'Crisp tactical brevity pointing down the sheltered wash.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hostage_pragmatic_react',
        label: "Hear the runner's answer",
        nextNodeId: 'ep01_hostage_react_pragmatic',
      },
    ],
  },

  ep01_hostage_react_sardonic: {
    id: 'ep01_hostage_react_sardonic',
    sceneId: 'scene_5a_hostage_chase',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_ep01_hostage',
    portraitId: 'portrait_ep01_hostage_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s5_l07',
        'vp_ep01_hostage',
        'Escaped Abydonian Hostage',
        'Half a dozen guards under one caped captain. Please stop joking and reach Talia before their commander breaks her!',
        'Urgent, shaken desperation scrambling backward toward Nagada.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hostage_sardonic_to_opt3',
        label: 'Hit the Jaffa Forward Camp along the flank ridge (Optional POI #3)',
        nextNodeId: 'ep01_opt3_camp_open',
      },
      {
        id: 'ep01_c_hostage_sardonic_to_quarry',
        label: 'Skip the forward camp and push straight to the Quarry (Major POI #3)',
        nextNodeId: 'ep01_quarry_route_split',
      },
    ],
  },

  ep01_hostage_react_diplomatic: {
    id: 'ep01_hostage_react_diplomatic',
    sceneId: 'scene_5a_hostage_chase',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_ep01_hostage',
    portraitId: 'portrait_ep01_hostage_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s5_l08',
        'vp_ep01_hostage',
        'Escaped Abydonian Hostage',
        'She told me to find Daniel\'s people and trust you. Their caped officer holds the east ridge if you strike him first.',
        'Grateful urgency catching his breath before turning down the wash.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hostage_diplomatic_to_opt3',
        label: 'Hit the Jaffa Forward Camp along the flank ridge (Optional POI #3)',
        nextNodeId: 'ep01_opt3_camp_open',
      },
      {
        id: 'ep01_c_hostage_diplomatic_to_quarry',
        label: 'Skip the forward camp and push straight to the Quarry (Major POI #3)',
        nextNodeId: 'ep01_quarry_route_split',
      },
    ],
  },

  ep01_hostage_react_pragmatic: {
    id: 'ep01_hostage_react_pragmatic',
    sceneId: 'scene_5a_hostage_chase',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_ep01_hostage',
    portraitId: 'portrait_ep01_hostage_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s5_l09',
        'vp_ep01_hostage',
        'Escaped Abydonian Hostage',
        'One caped officer, five escorts, two glowing radio posts. Hit the ridge camp or sprint straight north into the canyon.',
        'Fast, direct intel burst already moving back toward safety.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hostage_pragmatic_to_opt3',
        label: 'Hit the Jaffa Forward Camp along the flank ridge (Optional POI #3)',
        nextNodeId: 'ep01_opt3_camp_open',
      },
      {
        id: 'ep01_c_hostage_pragmatic_to_quarry',
        label: 'Skip the forward camp and push straight to the Quarry (Major POI #3)',
        nextNodeId: 'ep01_quarry_route_split',
      },
    ],
  },

  ep01_opt3_camp_open: {
    id: 'ep01_opt3_camp_open',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    triggerId: 'trig_ep01_opt3_forward_camp',
    kind: 'specialist_bottleneck',
    speaker: 'vp_ep01_ramguard_leader',
    portraitId: 'portrait_ep01_ramguard_leader_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s5_l10',
        'vp_ep01_ramguard_leader',
        'Ram-Guard Patrol Leader',
        'My escort broke when I fell to one knee. Strike cleanly, stranger. You will earn nothing from threats.',
        'Cold, stoic warrior restraint in Yielded State with zero contractions.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_boone',
        label: '[Boone] Press him soldier-to-soldier using Chulak officer doctrine',
        specialist: 'boone',
        requiresConsciousNearby: ['sg2_boone'],
        setFlags: { flag_ep1_jaffa_intel: true },
        nextNodeId: 'ep01_opt3_boone_interject',
      },
      {
        id: 'ep01_c_opt3_fallback',
        label: '[Fallback] Bluff aggressively with your carbine to shake loose patrol timings',
        fallback: true,
        setFlags: { flag_ep1_jaffa_intel: true },
        nextNodeId: 'ep01_opt3_mercer_fallback',
      },
    ],
  },

  ep01_opt3_boone_interject: {
    id: 'ep01_opt3_boone_interject',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l11',
        'vp_boone',
        'Master Chief Mac Boone',
        "Red armor is not Apophis's steel grey, captain. Teal'c taught me how to read an honorable officer. Call off your pursuit.",
        'Steady, low-mid peer-soldier authority stepping cleanly into eye contact.',
      ),
      ep01Line(
        'ep01_s5_l12',
        'vp_ep01_ramguard_leader',
        'Ram-Guard Patrol Leader',
        'Our lord keeps this hunt silent from Apophis. South ridge holds your escape wave; delay them there and the dunes stay quiet.',
        'Clipped, reluctant military precision yielding only exact rally facts.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_boone_to_disp',
        label: 'Decide how to deal with the yielded patrol leader',
        nextNodeId: 'ep01_opt3_disposition_lanes',
      },
    ],
  },

  ep01_opt3_mercer_fallback: {
    id: 'ep01_opt3_mercer_fallback',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l13',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Drop the brave act. Your radio posts are ours, so talk rally windows or I leave your gear broken in the sand.',
        'Hard-nosed bluff leveling his carbine past the leader\'s shoulder.',
      ),
      ep01Line(
        'ep01_s5_l14',
        'vp_ep01_ramguard_leader',
        'Ram-Guard Patrol Leader',
        'Reserve runners stage beneath the eastern cliff until dusk. Take that truth, though I owe your gun no loyalty.',
        'Cold, defiant restraint parting with partial rally timings.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_fallback_to_disp',
        label: 'Decide how to deal with the yielded patrol leader',
        nextNodeId: 'ep01_opt3_disposition_lanes',
      },
    ],
  },

  ep01_opt3_disposition_lanes: {
    id: 'ep01_opt3_disposition_lanes',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    triggerId: 'trig_ep01_opt3_forward_camp',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l15',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Camp is secure and his rally timings are on our map. Make the call before we hit the quarry.',
        'Measured command weighing risk against restraint.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_sardonic',
        label: 'Sardonic: "Nice cape. Shame you have to sit out the rest of the sandstorm."',
        lane: 'sardonic',
        nextNodeId: 'ep01_opt3_say_sardonic',
      },
      {
        id: 'ep01_c_opt3_diplomatic',
        label: 'Diplomatic: "Bind him out of the sun. Leave him water."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_opt3_say_diplomatic',
      },
      {
        id: 'ep01_c_opt3_pragmatic',
        label: 'Pragmatic: "Cannot risk him calling the Gate. End it."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_opt3_say_pragmatic',
      },
    ],
  },

  ep01_opt3_say_sardonic: {
    id: 'ep01_opt3_say_sardonic',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l16',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Nice cape. Shame you have to sit out the rest of the sandstorm.',
        'Dry deadpan quip kicking the dropped radio aside.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_sardonic_react',
        label: 'See the patrol leader secured',
        nextNodeId: 'ep01_opt3_react_sardonic',
      },
    ],
  },

  ep01_opt3_say_diplomatic: {
    id: 'ep01_opt3_say_diplomatic',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l17',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Bind him out of the sun. Leave him water.',
        'Calm, principled CSAR order holstering his sidearm.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_diplomatic_react',
        label: "Hear the patrol leader's reaction",
        nextNodeId: 'ep01_opt3_react_diplomatic',
      },
    ],
  },

  ep01_opt3_say_pragmatic: {
    id: 'ep01_opt3_say_pragmatic',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l18',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Cannot risk him calling the Gate. End it.',
        'Flat, cold operational severity with zero pleasure.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_pragmatic_react',
        label: "Hear Boone's reaction",
        nextNodeId: 'ep01_opt3_react_pragmatic',
      },
    ],
  },

  ep01_opt3_react_sardonic: {
    id: 'ep01_opt3_react_sardonic',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    kind: 'narrative',
    speaker: 'vp_ep01_ramguard_leader',
    portraitId: 'portrait_ep01_ramguard_leader_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s5_l19',
        'vp_ep01_ramguard_leader',
        'Ram-Guard Patrol Leader',
        'You mock a warrior in bonds while your own boots sink toward the quarry. Our First Prime waits below.',
        'Cold, unyielding glare as his wrist cords pull tight.',
      ),
      ep01Line(
        'ep01_s5_l20',
        'vp_boone',
        'Master Chief Mac Boone',
        'Crushed his radio flat, Boss. He stays shaded till our birds clear the ridge.',
        'Brisk NCO efficiency stomping a wrecked relay under his boot.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_exit_sardonic',
        label: 'Move out to the Ancient Quarry Mines (Major POI #3)',
        nextNodeId: 'ep01_quarry_route_split',
      },
    ],
  },

  ep01_opt3_react_diplomatic: {
    id: 'ep01_opt3_react_diplomatic',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    kind: 'narrative',
    speaker: 'vp_ep01_ramguard_leader',
    portraitId: 'portrait_ep01_ramguard_leader_right',
    backdropId: 'backdrop_portrait_abydos_dunes_right',
    lines: [
      ep01Line(
        'ep01_s5_l21',
        'vp_ep01_ramguard_leader',
        'Ram-Guard Patrol Leader',
        'Water for a defeated foe? That is unexpected restraint from Earth soldiers. Remember, our First Prime does not hesitate.',
        'Guarded, quiet surprise inclining his head once toward Mercer.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_exit_diplomatic',
        label: 'Move out to the Ancient Quarry Mines (Major POI #3)',
        nextNodeId: 'ep01_quarry_route_split',
      },
    ],
  },

  ep01_opt3_react_pragmatic: {
    id: 'ep01_opt3_react_pragmatic',
    sceneId: 'scene_5b_opt3_forward_camp',
    zoneId: 'zone_abydos_forward_camp',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_desert',
    backdropId: 'backdrop_portrait_abydos_dunes_left',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s5_l22',
        'vp_boone',
        'Master Chief Mac Boone',
        "He went down facing us clean, Major. Signal's dead, ridge is clear. Let's grab Talia and leave this canyon.",
        'Tight, quiet severity turning immediately back toward the quarry trail.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_opt3_exit_pragmatic',
        label: 'Move out to the Ancient Quarry Mines (Major POI #3)',
        nextNodeId: 'ep01_quarry_route_split',
      },
    ],
  },
};
