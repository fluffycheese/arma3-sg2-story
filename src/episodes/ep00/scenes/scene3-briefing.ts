/**
 * Episode 0 Scene 3: Level 27 Briefing Room 2-Level 4-Speaker Seminar & Orders (owned by Stage 2a DIALOGUE-WRITER).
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
        id: 'ep00_c_brief_hale',
        label:
          'Capt. Simon Hale (Stargate & Wormhole Ops): "Captain Hale, walk the new team leaders through Stargate operations, wormhole limits, and our Gate Room protocols."',
        nextNodeId: 'ep00_briefing_hale_handoff',
      },
      {
        id: 'ep00_c_brief_boone',
        label:
          'Master Chief Mac Boone (Jaffa Doctrine & Tactics): "Master Chief Boone, brief our commanders on Jaffa soldiers, Chulak weapons, and small-unit tactics against them."',
        nextNodeId: 'ep00_briefing_boone_handoff',
      },
      {
        id: 'ep00_c_brief_sterling',
        label:
          'Dr. Julian Sterling (Ancient History & Cartouche): "Dr. Sterling, brief the room on ancient Earth connections, the System Lords, and Dr. Jackson\'s Cartouche."',
        nextNodeId: 'ep00_briefing_sterling_handoff',
      },
      {
        id: 'ep00_c_brief_hammond',
        label:
          'Maj. Gen. George Hammond (SGC & Containment): "General Hammond, walk the new team leaders through our reactivation, Apophis\'s raid, and standing containment rules."',
        nextNodeId: 'ep00_briefing_hammond_handoff',
      },
      {
        id: 'ep00_c_brief_to_orders',
        label:
          'Proceed to Deployment Orders: "We have our operational baseline, General. SG-2 is ready for deployment orders whenever you are."',
        nextNodeId: 'ep00_briefing_orders_handoff',
      },
    ],
  },

  // --- Speaker 1: Capt. Simon Hale (Stargate & Wormhole Operations) ---

  ep00_briefing_hale_handoff: {
    id: 'ep00_briefing_hale_handoff',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l091',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Captain Hale, walk the new team leaders through Stargate operations, wormhole limits, and our Gate Room protocols.',
        'Crisp, collegial team-leader handoff across the briefing table.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_handoff_next',
        label: 'Hear Capt. Hale introduce Stargate operations',
        nextNodeId: 'ep00_briefing_hale_intro',
      },
    ],
  },

  ep00_briefing_hale_intro: {
    id: 'ep00_briefing_hale_intro',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l046',
        'vp_hale',
        'Capt. Simon Hale',
        'That thirty-nine-symbol ring in the Gate Room is forged from pure superconducting Naquadah, not stone.',
        'Rapid, exact engineering briefing at the podium.',
      ),
      ep00Line(
        'ep00_l047',
        'vp_hale',
        'Capt. Simon Hale',
        'An active wormhole draws mountain grid power to bridge artificial event horizons across distant star coordinates.',
        'Clipped, matter-of-fact technical precision.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_intro_to_hub',
        label: 'Ask Capt. Hale about Stargate operations',
        nextNodeId: 'ep00_briefing_hale_hub',
      },
    ],
  },

  ep00_briefing_hale_hub: {
    id: 'ep00_briefing_hale_hub',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'inquiry_hub',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l092',
        'vp_hale',
        'Capt. Simon Hale',
        'Specify which Gate telemetry constraint you want quantified before your teams step onto that ramp.',
        'Alert, crisp analytical focus at the briefing screen.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_q1',
        label:
          'Wormhole Transit & 38-Minute Limit: "What happens if an off-world team tries stepping back through an incoming wormhole to Earth?"',
        nextNodeId: 'ep00_briefing_hale_q1',
      },
      {
        id: 'ep00_c_hale_q2',
        label:
          'DHD & Point of Origin: "How do off-world DHDs lock onto Earth when our dialing computer needs three rooms of hardware?"',
        nextNodeId: 'ep00_briefing_hale_q2',
      },
      {
        id: 'ep00_c_hale_q3',
        label:
          'MALP, Iris & GDO Beacons: "Walk us through the standard MALP recon protocol, titanium Iris, and encrypted wrist GDO beacons."',
        nextNodeId: 'ep00_briefing_hale_q3',
      },
      {
        id: 'ep00_c_hale_back',
        label: 'Return to main Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_hale_q1: {
    id: 'ep00_briefing_hale_q1',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l093',
        'vp_mercer',
        'Maj. Cal Mercer',
        'What happens if an off-world team tries stepping back through an incoming wormhole to Earth?',
        'Direct operational question across the seminar table.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_q1_next',
        label: "Hear Capt. Hale's answer",
        nextNodeId: 'ep00_briefing_hale_a1',
      },
    ],
  },

  ep00_briefing_hale_a1: {
    id: 'ep00_briefing_hale_a1',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l094',
        'vp_hale',
        'Capt. Simon Hale',
        'Matter transits one way only, from dialing origin to target. Entering an incoming wormhole disintegrates you instantly.',
        'Flat, uncompromising physics warning.',
      ),
      ep00Line(
        'ep00_l095',
        'vp_hale',
        'Capt. Simon Hale',
        'Radio waves cross cleanly both directions, and no wormhole holds past thirty-eight minutes under normal physics.',
        'Crisp, exact operational briefing.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_a1_back',
        label: "Return to Capt. Hale's Stargate questions",
        nextNodeId: 'ep00_briefing_hale_hub',
      },
    ],
  },

  ep00_briefing_hale_q2: {
    id: 'ep00_briefing_hale_q2',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l096',
        'vp_mercer',
        'Maj. Cal Mercer',
        'How do off-world DHDs lock onto Earth when our dialing computer needs three rooms of hardware?',
        'Dry, curious tactical question.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_q2_next',
        label: "Hear Capt. Hale's answer",
        nextNodeId: 'ep00_briefing_hale_a2',
      },
    ],
  },

  ep00_briefing_hale_a2: {
    id: 'ep00_briefing_hale_a2',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l097',
        'vp_hale',
        'Capt. Simon Hale',
        'Six constellation glyphs plot the destination cube, and the seventh symbol marks your local Point of Origin.',
        'Precise, rapid geometric explanation.',
      ),
      ep00Line(
        'ep00_l098',
        'vp_hale',
        'Capt. Simon Hale',
        'Off-world DHD pedestals compute stellar drift automatically, whereas our SGC supercomputer compensates through brute-force calibration.',
        'Clipped, matter-of-fact engineering contrast.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_a2_back',
        label: "Return to Capt. Hale's Stargate questions",
        nextNodeId: 'ep00_briefing_hale_hub',
      },
    ],
  },

  ep00_briefing_hale_q3: {
    id: 'ep00_briefing_hale_q3',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l099',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Walk us through the standard MALP recon protocol, titanium Iris, and encrypted wrist GDO beacons.',
        'Clear command prompt for standard operating procedure.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_q3_next',
        label: "Hear Capt. Hale's answer",
        nextNodeId: 'ep00_briefing_hale_a3',
      },
    ],
  },

  ep00_briefing_hale_a3: {
    id: 'ep00_briefing_hale_a3',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l100',
        'vp_hale',
        'Capt. Simon Hale',
        'Send an unmanned MALP rover first to verify breathable air, radiation levels, and clear ramp sightlines.',
        'Crisp, methodical field procedure.',
      ),
      ep00Line(
        'ep00_l101',
        'vp_hale',
        'Capt. Simon Hale',
        'Our titanium Iris blocks rematerialization three micrometers out, so never cross back without transmitting your GDO beacon.',
        'Exact, non-negotiable survival protocol.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hale_a3_back',
        label: "Return to Capt. Hale's Stargate questions",
        nextNodeId: 'ep00_briefing_hale_hub',
      },
    ],
  },

  // --- Speaker 2: Master Chief Mac Boone (Jaffa Biology, Chulak Arsenal & Field Tactics) ---

  ep00_briefing_boone_handoff: {
    id: 'ep00_briefing_boone_handoff',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l102',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Master Chief Boone, brief our commanders on Jaffa soldiers, Chulak weapons, and small-unit tactics against them.',
        'Steady, direct handoff to SG-2 senior NCO.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_handoff_next',
        label: 'Hear Master Chief Boone introduce Jaffa doctrine',
        nextNodeId: 'ep00_briefing_boone_intro',
      },
    ],
  },

  ep00_briefing_boone_intro: {
    id: 'ep00_briefing_boone_intro',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l048',
        'vp_boone',
        'Master Chief Mac Boone',
        'Alien warlords enforce their borders with Jaffa shock troops bred from birth as living armor and fanatics.',
        'Grounded, sober tactical briefing from the podium.',
      ),
      ep00Line(
        'ep00_l049',
        'vp_boone',
        'Master Chief Mac Boone',
        "I spent hours debriefing Teal'c on their doctrine so our squads quit learning hard lessons in ambush.",
        'Crisp, lived-in senior NCO authority.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_intro_to_hub',
        label: 'Ask Master Chief Boone about Jaffa threats',
        nextNodeId: 'ep00_briefing_boone_hub',
      },
    ],
  },

  ep00_briefing_boone_hub: {
    id: 'ep00_briefing_boone_hub',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'inquiry_hub',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l103',
        'vp_boone',
        'Master Chief Mac Boone',
        'Ask what you need on their physiology, Chulak hardware, or cracking a squad in cover.',
        'Economical NCO readiness.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_q1',
        label:
          'Jaffa Biology & First Primes: "What did Teal\'c tell you about their abdominal pouches and those gold forehead commander marks?"',
        nextNodeId: 'ep00_briefing_boone_q1',
      },
      {
        id: 'ep00_c_boone_q2',
        label:
          'Ma\'tok Staves & Death Gliders: "What kind of firepower did SG-1 run into on Chulak, from staves up to air support?"',
        nextNodeId: 'ep00_briefing_boone_q2',
      },
      {
        id: 'ep00_c_boone_q3',
        label:
          'Armor & Squad Tactics: "How well does Jaffa scale armor hold up against our carbines, and how do we counter them?"',
        nextNodeId: 'ep00_briefing_boone_q3',
      },
      {
        id: 'ep00_c_boone_back',
        label: 'Return to main Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_boone_q1: {
    id: 'ep00_briefing_boone_q1',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l104',
        'vp_mercer',
        'Maj. Cal Mercer',
        "What did Teal'c tell you about their abdominal pouches and those gold forehead commander marks?",
        'Focused tactical inquiry across the room.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_q1_next',
        label: "Hear Master Chief Boone's answer",
        nextNodeId: 'ep00_briefing_boone_a1',
      },
    ],
  },

  ep00_briefing_boone_a1: {
    id: 'ep00_briefing_boone_a1',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l105',
        'vp_boone',
        'Master Chief Mac Boone',
        'Every Jaffa carries an abdominal pouch holding a larval symbiote that boosts strength and heals lethal wounds.',
        'Flat, matter-of-fact threat intelligence.',
      ),
      ep00Line(
        'ep00_l106',
        'vp_boone',
        'Master Chief Mac Boone',
        'Watch for pure gold forehead emblems. Those mark a First Prime who commands the field and never blinks.',
        'Sharp, seasoned warning for junior team leaders.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_a1_back',
        label: "Return to Master Chief Boone's questions",
        nextNodeId: 'ep00_briefing_boone_hub',
      },
    ],
  },

  ep00_briefing_boone_q2: {
    id: 'ep00_briefing_boone_q2',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l107',
        'vp_mercer',
        'Maj. Cal Mercer',
        'What kind of firepower did SG-1 run into on Chulak, from staves up to air support?',
        'Direct tactical assessment question.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_q2_next',
        label: "Hear Master Chief Boone's answer",
        nextNodeId: 'ep00_briefing_boone_a2',
      },
    ],
  },

  ep00_briefing_boone_a2: {
    id: 'ep00_briefing_boone_a2',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l108',
        'vp_boone',
        'Master Chief Mac Boone',
        "Ma'tok plasma staves blast rock craters for terror, never accuracy. Keep moving and make their slow sweep miss.",
        'Brisk, practical infantry briefing.',
      ),
      ep00Line(
        'ep00_l109',
        'vp_boone',
        'Master Chief Mac Boone',
        'Above open ridges, winged Death Gliders dive fast with twin plasma cannons. Never bunch up in open sand.',
        'Crisp, urgent dispersion doctrine.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_a2_back',
        label: "Return to Master Chief Boone's questions",
        nextNodeId: 'ep00_briefing_boone_hub',
      },
    ],
  },

  ep00_briefing_boone_q3: {
    id: 'ep00_briefing_boone_q3',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l110',
        'vp_mercer',
        'Maj. Cal Mercer',
        'How well does Jaffa scale armor hold up against our carbines, and how do we counter them?',
        'Pragmatic fireteam-level question.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_q3_next',
        label: "Hear Master Chief Boone's answer",
        nextNodeId: 'ep00_briefing_boone_a3',
      },
    ],
  },

  ep00_briefing_boone_a3: {
    id: 'ep00_briefing_boone_a3',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l111',
        'vp_boone',
        'Master Chief Mac Boone',
        'Those folding Serpent helmets kill their peripheral vision. Steel-core carbine bursts crack scale plates reliably at medium range.',
        'Measured, authoritative live-fire report.',
      ),
      ep00Line(
        'ep00_l112',
        'vp_boone',
        'Master Chief Mac Boone',
        'Pin them frontally, flank the blind arc, and keep your scholars two paces behind your lead rifleman.',
        'Grounded squad-protection rule.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_boone_a3_back',
        label: "Return to Master Chief Boone's questions",
        nextNodeId: 'ep00_briefing_boone_hub',
      },
    ],
  },

  // --- Speaker 3: Dr. Julian "Jules" Sterling (Ancient History, The Goa'uld & The Cartouche) ---

  ep00_briefing_sterling_handoff: {
    id: 'ep00_briefing_sterling_handoff',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l113',
        'vp_mercer',
        'Maj. Cal Mercer',
        "Dr. Sterling, brief the room on ancient Earth connections, the System Lords, and Dr. Jackson's Cartouche.",
        'Dryly supportive nod introducing SG-2 scholar.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_handoff_next',
        label: 'Hear Dr. Sterling introduce ancient Goa\'uld linguistics',
        nextNodeId: 'ep00_briefing_sterling_intro',
      },
    ],
  },

  ep00_briefing_sterling_intro: {
    id: 'ep00_briefing_sterling_intro',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l050',
        'vp_sterling',
        'Dr. Jules Sterling',
        "Spoken Goa'uld dialects retain unmistakable grammar roots from ancient Akkadian, Old Kingdom hieratic, and early Semitic tongues.",
        'Fast, eager field-philologist cadence at the podium.',
      ),
      ep00Line(
        'ep00_l051',
        'vp_sterling',
        'Dr. Jules Sterling',
        'Whoever rules through those rings dragged our own ancestors across the stars thousands of years ago.',
        'Earnest scholarly clarity gripping the lecture edge.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_intro_to_hub',
        label: 'Ask Dr. Sterling about ancient history',
        nextNodeId: 'ep00_briefing_sterling_hub',
      },
    ],
  },

  ep00_briefing_sterling_hub: {
    id: 'ep00_briefing_sterling_hub',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'inquiry_hub',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l114',
        'vp_sterling',
        'Dr. Jules Sterling',
        "Ask away on System Lord dynasties, Giza's rebellion, or how we map the Cartouche network.",
        'Crisp, engaged academic readiness.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_q1',
        label:
          'System Lords & Host Possession: "For newcomers in the room, what actually are the System Lords beneath all that gold armor?"',
        nextNodeId: 'ep00_briefing_sterling_q1',
      },
      {
        id: 'ep00_c_sterling_q2',
        label:
          'Giza Uprising & Ra\'s Fall: "How did Earth stay off their radar after burying the Gate, and what happened on Abydos?"',
        nextNodeId: 'ep00_briefing_sterling_q2',
      },
      {
        id: 'ep00_c_sterling_q3',
        label:
          'Daniel Jackson\'s Cartouche: "How does Dr. Jackson\'s Cartouche help us dial safe worlds instead of guessing blind coordinates?"',
        nextNodeId: 'ep00_briefing_sterling_q3',
      },
      {
        id: 'ep00_c_sterling_back',
        label: 'Return to main Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_sterling_q1: {
    id: 'ep00_briefing_sterling_q1',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l115',
        'vp_mercer',
        'Maj. Cal Mercer',
        'For newcomers in the room, what actually are the System Lords beneath all that gold armor?',
        'Clear framing question for junior commanders.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_q1_next',
        label: "Hear Dr. Sterling's answer",
        nextNodeId: 'ep00_briefing_sterling_a1',
      },
    ],
  },

  ep00_briefing_sterling_a1: {
    id: 'ep00_briefing_sterling_a1',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l116',
        'vp_sterling',
        'Dr. Jules Sterling',
        "They are parasitic serpents wrapping around human spines, hijacking the host's nervous system while masquerading as living gods.",
        'Crisp, brisk academic explanation.',
      ),
      ep00Line(
        'ep00_l117',
        'vp_sterling',
        'Dr. Jules Sterling',
        'Their longevity sarcophagi bend death, yet much of their finest hardware was scavenged from older vanished civilizations.',
        'Animated historical precision.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_a1_back',
        label: "Return to Dr. Sterling's questions",
        nextNodeId: 'ep00_briefing_sterling_hub',
      },
    ],
  },

  ep00_briefing_sterling_q2: {
    id: 'ep00_briefing_sterling_q2',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l118',
        'vp_mercer',
        'Maj. Cal Mercer',
        'How did Earth stay off their radar after burying the Gate, and what happened on Abydos?',
        'Direct historical context question.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_q2_next',
        label: "Hear Dr. Sterling's answer",
        nextNodeId: 'ep00_briefing_sterling_a2',
      },
    ],
  },

  ep00_briefing_sterling_a2: {
    id: 'ep00_briefing_sterling_a2',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l119',
        'vp_sterling',
        'Dr. Jules Sterling',
        'Our ancestors at Giza rebelled against Ra and buried the ring, so his rivals thought Earth died out.',
        'Quick, engaged historical overview.',
      ),
      ep00Line(
        'ep00_l120',
        'vp_sterling',
        'Dr. Jules Sterling',
        "Last year's victory at Abydos killed their supreme ruler, leaving rival warlords fighting to claim the vacuum.",
        'Sharp geopolitical warning.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_a2_back',
        label: "Return to Dr. Sterling's questions",
        nextNodeId: 'ep00_briefing_sterling_hub',
      },
    ],
  },

  ep00_briefing_sterling_q3: {
    id: 'ep00_briefing_sterling_q3',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l121',
        'vp_mercer',
        'Maj. Cal Mercer',
        "How does Dr. Jackson's Cartouche help us dial safe worlds instead of guessing blind coordinates?",
        'Practical mission-planning question.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_q3_next',
        label: "Hear Dr. Sterling's answer",
        nextNodeId: 'ep00_briefing_sterling_a3',
      },
    ],
  },

  ep00_briefing_sterling_a3: {
    id: 'ep00_briefing_sterling_a3',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_podium',
    lines: [
      ep00Line(
        'ep00_l122',
        'vp_sterling',
        'Dr. Jules Sterling',
        'Dr. Jackson copied hundreds of carved Gate addresses on Abydos, then corrected every coordinate for modern stellar drift.',
        'Eager, articulate philological briefing.',
      ),
      ep00Line(
        'ep00_l123',
        'vp_sterling',
        'Dr. Jules Sterling',
        'Every glyph sequence opens onto transplanted human societies, though nobody knows which warlords currently claim those worlds.',
        'Earnest academic caution.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_sterling_a3_back',
        label: "Return to Dr. Sterling's questions",
        nextNodeId: 'ep00_briefing_sterling_hub',
      },
    ],
  },

  // --- Speaker 4: Maj. Gen. George Hammond (SGC Reactivation, Apophis & Containment) ---

  ep00_briefing_hammond_handoff: {
    id: 'ep00_briefing_hammond_handoff',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l124',
        'vp_mercer',
        'Maj. Cal Mercer',
        "General Hammond, walk the new team leaders through our reactivation, Apophis's raid, and standing containment rules.",
        'Respectful, crisp command handoff to the SGC Commander.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_handoff_next',
        label: 'Hear General Hammond cover SGC reactivation',
        nextNodeId: 'ep00_briefing_hammond_intro',
      },
    ],
  },

  ep00_briefing_hammond_intro: {
    id: 'ep00_briefing_hammond_intro',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l125',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Three weeks ago, I pulled the canvas tarp off our mothballed Stargate expecting nothing more than quiet dust.',
        'Warm, measured East Texas desk authority.',
      ),
      ep00Line(
        'ep00_l126',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Instead, Washington authorized nine four-person SG teams to hold the line and chart what waits beyond this mountain.',
        'Purposeful institutional command presence.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_intro_to_hub',
        label: 'Ask General Hammond about recent SGC events',
        nextNodeId: 'ep00_briefing_hammond_hub',
      },
    ],
  },

  ep00_briefing_hammond_hub: {
    id: 'ep00_briefing_hammond_hub',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'inquiry_hub',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l127',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "Ask plainly about the raid, Major Kawalsky's quarantine failure, or our operational mandate moving forward.",
        'Calm, candid command openness.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_q1',
        label:
          'Apophis\'s Raid & Teal\'c: "What exactly happened during Apophis\'s raid on our Gate Room? How did Colonel O\'Neill bring back Teal\'c?"',
        nextNodeId: 'ep00_briefing_hammond_q1',
      },
      {
        id: 'ep00_c_hammond_q2',
        label:
          'Major Kawalsky & Containment: "Give the commanders the full unvarnished record on Major Kawalsky and why quarantine rules lock down every return."',
        nextNodeId: 'ep00_briefing_hammond_q2',
      },
      {
        id: 'ep00_c_hammond_q3',
        label:
          'Earth Defense & SG Mandate: "With enemy warships out there, what is our exact SG mandate on off-world hardware and local allies?"',
        nextNodeId: 'ep00_briefing_hammond_q3',
      },
      {
        id: 'ep00_c_hammond_back',
        label: 'Return to main Seminar topics',
        nextNodeId: 'ep00_briefing_seminar_hub',
      },
    ],
  },

  ep00_briefing_hammond_q1: {
    id: 'ep00_briefing_hammond_q1',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l128',
        'vp_mercer',
        'Maj. Cal Mercer',
        "What exactly happened during Apophis's raid on our Gate Room? How did Colonel O'Neill bring back Teal'c?",
        'Direct, sober command question.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_q1_next',
        label: "Hear General Hammond's answer",
        nextNodeId: 'ep00_briefing_hammond_a1',
      },
    ],
  },

  ep00_briefing_hammond_a1: {
    id: 'ep00_briefing_hammond_a1',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l129',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "Apophis raided our Gate Room and killed four airmen. Days later he seized Sha're, then took Skaara too.",
        'Sober, unvarnished after-action briefing.',
      ),
      ep00Line(
        'ep00_l130',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "SG-1 fought free of Chulak, aided by a defecting First Prime. Today Teal'c advises every team in this room.",
        'Measured, fair-minded command respect.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_a1_back',
        label: "Return to General Hammond's questions",
        nextNodeId: 'ep00_briefing_hammond_hub',
      },
    ],
  },

  ep00_briefing_hammond_q2: {
    id: 'ep00_briefing_hammond_q2',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l131',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Give the commanders the full unvarnished record on Major Kawalsky and why quarantine rules lock down every return.',
        'Quietly respectful operational inquiry.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_q2_next',
        label: "Hear General Hammond's answer",
        nextNodeId: 'ep00_briefing_hammond_a2',
      },
    ],
  },

  ep00_briefing_hammond_a2: {
    id: 'ep00_briefing_hammond_a2',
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
        "An infant Goa'uld entered Major Kawalsky's neck off-world. It caused violent blackouts before taking his life in surgery.",
        'Quiet, solemn command gravity honoring a fallen officer.',
      ),
      ep00Line(
        'ep00_l053',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "I disbanded original SG-2 after losing him. Dr. Fraiser's quarantine orders now hold absolute force on every return.",
        'Firm, non-negotiable institutional rule.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_a2_back',
        label: "Return to General Hammond's questions",
        nextNodeId: 'ep00_briefing_hammond_hub',
      },
    ],
  },

  ep00_briefing_hammond_q3: {
    id: 'ep00_briefing_hammond_q3',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l132',
        'vp_mercer',
        'Maj. Cal Mercer',
        'With enemy warships out there, what is our exact SG mandate on off-world hardware and local allies?',
        'Focused strategic ROE question.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_q3_next',
        label: "Hear General Hammond's answer",
        nextNodeId: 'ep00_briefing_hammond_a3',
      },
    ],
  },

  ep00_briefing_hammond_a3: {
    id: 'ep00_briefing_hammond_a3',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_briefing_head',
    lines: [
      ep00Line(
        'ep00_l133',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Earth stands vastly outgunned in orbit. Every SG unit hunts viable alien artifacts capable of defending our planet.',
        'Steady, resolute strategic command.',
      ),
      ep00Line(
        'ep00_l134',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Just as vital, you will forge durable off-world alliances under strict ROE without starting wars we cannot finish.',
        'Measured, disciplined ROE guidance.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_hammond_a3_back',
        label: "Return to General Hammond's questions",
        nextNodeId: 'ep00_briefing_hammond_hub',
      },
    ],
  },

  // --- Deployment Orders ---

  ep00_briefing_orders_handoff: {
    id: 'ep00_briefing_orders_handoff',
    sceneId: 'scene_3_briefing',
    zoneId: 'zone_sgc_briefing',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_onbase',
    backdropId: 'backdrop_portrait_sgc_briefing_window',
    lines: [
      ep00Line(
        'ep00_l135',
        'vp_mercer',
        'Maj. Cal Mercer',
        'We have our operational baseline, General. SG-2 is ready for deployment orders whenever you are.',
        'Crisp, steady team-leader sign-off at the briefing table.',
      ),
    ],
    choices: [
      {
        id: 'ep00_c_orders_handoff_next',
        label: 'Receive SG-2 deployment orders from General Hammond',
        nextNodeId: 'ep00_briefing_orders',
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
    portraitId: 'portrait_mercer_onbase',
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
