/**
 * Episode 0 Scene 3: Level 27 Briefing Room Seminar & Orders (owned by Stage 2a DIALOGUE-WRITER).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep00Line } from '../voice.ts';

export const scene3BriefingNodes: Record<string, DialogueNodeSpec> = {
  ep00_briefing_seminar_open: {
    id: 'ep00_briefing_seminar_open',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l043',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Take your seats, commanders. Under the Presidential directive, nine four-person SG teams stand active on our roster today.',
        'Measured institutional authority addressing the packed Briefing Room table.',
      ),
      ep00Line(
        'ep00_l044',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "SG-1 is off-world. Before I assign initial deployments, SG-2's specialists will brief our shared operational baseline.",
        'Crisp, purposeful briefing cadence.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_brief_to_hub',
        label: 'Open the 8-Commander Orientation Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_seminar_hub: {
    id: 'ep00_briefing_seminar_hub',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'inquiry_hub',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l045',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Select any topic around the table, commanders, or signal when your units are ready for deployment orders.',
        'Firm, hospitable seminar moderation.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_brief_topic_physics',
        label: 'Wormhole Physics & Telemetry (Capt. Simon Hale)',
        nextNodeId: 'ep00_briefing_topic_physics',
      },
      {
        id: 'ep00_c_brief_topic_jaffa',
        label: 'Jaffa Weapons, Armor & Symbiotes (Master Chief Mac Boone)',
        nextNodeId: 'ep00_briefing_topic_jaffa',
      },
      {
        id: 'ep00_c_brief_topic_goauld',
        label: "The Goa'uld System Lords, Ra & The Cartouche (Dr. Julian Sterling)",
        nextNodeId: 'ep00_briefing_topic_goauld',
      },
      {
        id: 'ep00_c_brief_topic_kawalsky',
        label: 'Major Kawalsky & Containment Protocol (Gen. George Hammond)',
        nextNodeId: 'ep00_briefing_topic_kawalsky',
      },
      {
        id: 'ep00_c_brief_to_orders',
        label: 'Proceed to Deployment Orders',
        nextNodeId: 'ep00_briefing_orders',
      },
    ],
  },

  ep00_briefing_topic_physics: {
    id: 'ep00_briefing_topic_physics',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l046',
        'vp_hale',
        'Capt. Simon Hale',
        'Matter transits one way only inside a thirty-eight-minute ceiling. Radio signals still cross both directions cleanly.',
        'Rapid, exact briefing lecture.',
      ),
      ep00Line(
        'ep00_l047',
        'vp_hale',
        'Capt. Simon Hale',
        'That ring is pure Naquadah. Wait for MALP clearance, then transmit your GDO code before approaching our Iris.',
        'Clipped, matter-of-fact technical protocol.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_brief_back_1',
        label: 'Return to Orientation Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_topic_jaffa: {
    id: 'ep00_briefing_topic_jaffa',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l048',
        'vp_boone',
        'Master Chief Mac Boone',
        "Ma'tok staffs blast craters for terror, not aim, while Jaffa stun grenades blind whole rooms. Scale armor cracks under carbine bursts.",
        'Brisk, no-nonsense tactical doctrine briefing.',
      ),
      ep00Line(
        'ep00_l049',
        'vp_boone',
        'Master Chief Mac Boone',
        "Teal'c confirmed their pouches carry larval parasites granting strength. Doc, leave that tweed jacket behind during real firefights.",
        'Economical NCO warning finishing with a dry glance toward Sterling.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_brief_back_2',
        label: 'Return to Orientation Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_topic_goauld: {
    id: 'ep00_briefing_topic_goauld',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l050',
        'vp_sterling',
        'Dr. Jules Sterling',
        'System Lords are parasitic snakes ruling scattered human worlds as living gods. Ra fell above Abydos last year.',
        'Crisp, articulate academic overview.',
      ),
      ep00Line(
        'ep00_l051',
        'vp_sterling',
        'Dr. Jules Sterling',
        "Our Cartouche holds hundreds of forgotten gate coordinates across Goa'uld space. Most peoples remember only ancient fear.",
        'Earnest scholarly clarity.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_brief_back_3',
        label: 'Return to Orientation Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_topic_kawalsky: {
    id: 'ep00_briefing_topic_kawalsky',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l052',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Weeks ago, a hidden parasite rode Major Kawalsky home inside his skull and died on our surgical table.',
        'Quiet, solemn command gravity honoring a fallen officer.',
      ),
      ep00Line(
        'ep00_l053',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "That is why our Iris stays sealed and Dr. Fraiser's quarantine orders hold absolute force across every team.",
        'Firm, non-negotiable institutional rule.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_brief_back_4',
        label: 'Return to Orientation Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_orders: {
    id: 'ep00_briefing_orders',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l054',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "SG-1's scouting reports list Abydos under friendly local stewardship. Routine off-world orientation begins there, and SG-2 deploys first.",
        'Decisive, encouraging command dispatch.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_orders_reply',
        label: "Accept SG-2's first deployment orders",
        nextNodeId: 'ep00_briefing_orders_reply',
      },
    ],
  },

  ep00_briefing_orders_reply: {
    id: 'ep00_briefing_orders_reply',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l055',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Friendly desert, routine survey walk, and four rookies stepping through a star gate. Sounds almost simple, General.',
        'Dry, understated confidence nodding toward his squad.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_orders_ack_to_private',
        label: 'Remain seated as General Hammond clears the Briefing Room',
        nextNodeId: 'ep00_briefing_private_hammond',
      },
    ],
  },
};
