/**
 * Episode 1 Scene 6: Major POI #3 Ancient Quarry Mines & Inner Vault (Beat 7A-7C).
 * Zone: zone_abydos_quarry.
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep01Line } from '../voice.ts';

export const scene6QuarryVaultNodes: Record<string, DialogueNodeSpec> = {
  ep01_quarry_route_split: {
    id: 'ep01_quarry_route_split',
    sceneId: 'scene_6a_quarry_entry',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_a',
    engagementPosture: 'Covert',
    lines: [
      ep01Line(
        'ep01_s6_l01',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Box canyon opens straight ahead. Heavy guard on the main mouth, narrow vaultable fissure tucked along the north wall.',
        'Focused tactical command sizing up both quarry approaches.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_quarry_main',
        label: '[Main Guarded Entrance] Breach straight through the outer canyon wall',
        nextNodeId: 'ep01_quarry_main_breach',
      },
      {
        id: 'ep01_c_quarry_stealth',
        label: '[Hidden Stealth Fissure] Vault the north rock crack to save the scholar hostages',
        setFlags: { flag_ep1_scholars_saved: true },
        nextNodeId: 'ep01_quarry_stealth_entry',
      },
    ],
  },

  ep01_quarry_main_breach: {
    id: 'ep01_quarry_main_breach',
    sceneId: 'scene_6a_quarry_entry',
    zoneId: 'zone_abydos_quarry',
    triggerId: 'trig_ep01_poi3_main_entrance',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_a',
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s6_l02',
        'vp_boone',
        'Master Chief Mac Boone',
        'Outer wall cleared. Executioners reached those scholars first, Boss. Vault ahead.',
        'Tight, grim NCO report moving straight past the rubble.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_main_to_vault',
        label: 'Stack up on the roofed inner vault chamber',
        nextNodeId: 'ep01_vault_standoff_open',
      },
    ],
  },

  ep01_quarry_stealth_entry: {
    id: 'ep01_quarry_stealth_entry',
    sceneId: 'scene_6a_quarry_entry',
    zoneId: 'zone_abydos_quarry',
    triggerId: 'trig_ep01_poi3_stealth_fissure',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    engagementPosture: 'Covert',
    lines: [
      ep01Line(
        'ep01_s6_l03',
        'vp_boone',
        'Master Chief Mac Boone',
        'Clean vault through the fissure. Scholars are untied and tucked behind stone cover. Outer guards still hold the mouth.',
        'Quiet, crisp NCO satisfaction keeping voices down inside the cavern.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_stealth_to_vault',
        label: 'Advance silently into the roofed inner vault chamber',
        nextNodeId: 'ep01_vault_standoff_open',
      },
    ],
  },

  ep01_vault_standoff_open: {
    id: 'ep01_vault_standoff_open',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    triggerId: 'trig_ep01_vault_standoff',
    kind: 'narrative',
    speaker: 'vp_baken',
    portraitId: 'portrait_baken',
    backdropId: 'backdrop_portrait_abydos_quarry_c',
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s6_l04',
        'vp_baken',
        "First Prime Bak'en",
        'Lower your weapons. One squeeze of my staff ends this young scribe before your bullets clear her jacket.',
        'Cold-iron composure holding a poised warning with zero contractions.',
      ),
      ep01Line(
        'ep01_s6_l05',
        'vp_talia',
        'Talia of Abydos',
        'I cannot read the older script beneath these glowing marks, Major! Do not surrender on my account.',
        'Brave, breathless uncontracted defiance refusing to flinch.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_vault_opening',
        label: "Answer First Prime Bak'en",
        nextNodeId: 'ep01_vault_baken_lanes',
      },
    ],
  },

  ep01_vault_baken_lanes: {
    id: 'ep01_vault_baken_lanes',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    triggerId: 'trig_ep01_vault_standoff',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    backdropFlip: true,
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s6_l06',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Hold fire, SG-2. Easy now, red cape. Nobody walks out of this cave unless we talk.',
        'Taut, dead-calm hostage negotiation holding rifles halfway up.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_baken_sardonic',
        label: 'Sardonic: "Let her go and I will throw in a complimentary tour of Colorado."',
        lane: 'sardonic',
        nextNodeId: 'ep01_baken_say_sardonic',
      },
      {
        id: 'ep01_c_baken_diplomatic',
        label: 'Diplomatic: "The girl is not a scholar of Akkad. Take the trade terms cleanly."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_baken_say_diplomatic',
      },
      {
        id: 'ep01_c_baken_pragmatic',
        label: 'Pragmatic: "Stand down or we drop the room on both of us."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_baken_say_pragmatic',
      },
    ],
  },

  ep01_baken_say_sardonic: {
    id: 'ep01_baken_say_sardonic',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s6_l07',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Let her go and I will throw in a complimentary tour of Colorado.',
        'Dry, icy defiance hiding taut trigger tension.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_baken_sardonic_react',
        label: "Hear Bak'en's response",
        nextNodeId: 'ep01_baken_react_sardonic',
      },
    ],
  },

  ep01_baken_say_diplomatic: {
    id: 'ep01_baken_say_diplomatic',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s6_l08',
        'vp_mercer',
        'Maj. Cal Mercer',
        'The girl is not a scholar of Akkad. Take the trade terms cleanly.',
        'Measured, disciplined negotiator appeal keeping eyes fixed on Bak\'en.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_baken_diplomatic_react',
        label: "Hear Bak'en's response",
        nextNodeId: 'ep01_baken_react_diplomatic',
      },
    ],
  },

  ep01_baken_say_pragmatic: {
    id: 'ep01_baken_say_pragmatic',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s6_l09',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Stand down or we drop the room on both of us.',
        'Flat, iron-cold ultimatum nodding faintly toward Hale\'s demolition pack.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_baken_pragmatic_react',
        label: "Hear Bak'en's response",
        nextNodeId: 'ep01_baken_react_pragmatic',
      },
    ],
  },

  ep01_baken_react_sardonic: {
    id: 'ep01_baken_react_sardonic',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_baken',
    portraitId: 'portrait_baken',
    backdropId: 'backdrop_portrait_abydos_quarry_c',
    lines: [
      ep01Line(
        'ep01_s6_l10',
        'vp_baken',
        "First Prime Bak'en",
        'Empty noise bores me. Bring forward a scholar who reads that wall, or watch her bleed beneath it.',
        'Icy literal indifference tightening his hold on Talia.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_baken_sardonic_swap',
        label: 'Watch Sterling step forward before Mercer can stop him',
        nextNodeId: 'ep01_vault_sterling_sacrifice',
      },
    ],
  },

  ep01_baken_react_diplomatic: {
    id: 'ep01_baken_react_diplomatic',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_baken',
    portraitId: 'portrait_baken',
    backdropId: 'backdrop_portrait_abydos_quarry_c',
    lines: [
      ep01Line(
        'ep01_s6_l11',
        'vp_baken',
        "First Prime Bak'en",
        'You measure your odds properly. Very well. I require a translator who knows that ancient tongue, not a frightened child.',
        'Cool, calculating pause acknowledging disciplined restraint.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_baken_diplomatic_swap',
        label: 'Watch Sterling step forward before Mercer can stop him',
        nextNodeId: 'ep01_vault_sterling_sacrifice',
      },
    ],
  },

  ep01_baken_react_pragmatic: {
    id: 'ep01_baken_react_pragmatic',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_baken',
    portraitId: 'portrait_baken',
    backdropId: 'backdrop_portrait_abydos_quarry_c',
    lines: [
      ep01Line(
        'ep01_s6_l12',
        'vp_baken',
        "First Prime Bak'en",
        'Honest leverage. I respect soldiers willing to pay steep ground. Still, stone falls faster on your side than mine.',
        'Cold, razor-edged martial assessment raising his weapon slightly.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_baken_pragmatic_swap',
        label: 'Watch Sterling step forward before Mercer can stop him',
        nextNodeId: 'ep01_vault_sterling_sacrifice',
      },
    ],
  },

  ep01_vault_sterling_sacrifice: {
    id: 'ep01_vault_sterling_sacrifice',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    lines: [
      ep01Line(
        'ep01_s6_l13',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Stop! That's dead Akkadian braided with cipher. I read it, Cal! Release her!",
        'Urgent, quiet courage crossing past Mercer despite trembling breath.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_s6_l14',
        'vp_baken',
        "First Prime Bak'en",
        'Then you come with me, scholar. Hold your girl, Major. Keep this stone dust.',
        'Crisp, decisive extraction command shoving Talia straight forward.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_s6_l15',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Jules, no! Back off that arch! Blast hit the lintel, get down, everybody down!',
        'Raw CSAR urgency diving clear as sandstone crashes down.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_vault_after_rockfall',
        label: 'Check Talia through the settling dust and hand her your spare sidearm',
        attachSquadmates: ['sg2_talia'],
        setFlags: { flag_ep1_talia_oath: true },
        nextNodeId: 'ep01_vault_talia_joins',
      },
    ],
  },

  ep01_vault_talia_joins: {
    id: 'ep01_vault_talia_joins',
    sceneId: 'scene_6b_vault_standoff',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_talia',
    portraitId: 'portrait_talia_abydos',
    backdropId: 'backdrop_portrait_abydos_quarry_a',
    lines: [
      ep01Line(
        'ep01_s6_l16',
        'vp_talia',
        'Talia of Abydos',
        'He crossed straight behind the weapon to save me. Your scholar paid my debt. I swear I will bring him home.',
        'Brisk, shaken resolve accepting the borrowed M9 sidearm with steady hands.',
      ),
      ep01Line(
        'ep01_s6_l17',
        'vp_boone',
        'Master Chief Mac Boone',
        "Rockfall sealed our north crack tight. Stay on my hip, kid. Look, glowing brass seal lying right beside that rubble.",
        'Protective NCO steadiness gesturing toward the dropped command seal.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_vault_to_pelkesh',
        label: "Inspect the dropped Pel'kesh command seal",
        nextNodeId: 'ep01_vault_pelkesh_bottleneck',
      },
    ],
  },

  ep01_vault_pelkesh_bottleneck: {
    id: 'ep01_vault_pelkesh_bottleneck',
    sceneId: 'scene_6c_vault_pelkesh',
    zoneId: 'zone_abydos_quarry',
    triggerId: 'trig_ep01_vault_pelkesh',
    kind: 'specialist_bottleneck',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_a',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s6_l18',
        'vp_mercer',
        'Maj. Cal Mercer',
        'That seal is humming hot. Pull it clean before patrols circle back!',
        'Urgent field call eyeing the glowing housing amid the dust.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_pelkesh_hale',
        label: "[Capt. Hale] Isolate the base-8 capacitor leads symmetrically before pulling it",
        specialist: 'hale',
        requiresConsciousNearby: ['sg2_hale'],
        setFlags: { flag_ep1_silent_vault: true },
        nextNodeId: 'ep01_pelkesh_hale_interject',
      },
      {
        id: 'ep01_c_pelkesh_fallback',
        label: '[Fallback] Pry the seal loose by hand right now',
        fallback: true,
        setFlags: { flag_ep1_garrison_alert: true },
        nextNodeId: 'ep01_pelkesh_mercer_fallback',
      },
    ],
  },

  ep01_pelkesh_hale_interject: {
    id: 'ep01_pelkesh_hale_interject',
    sceneId: 'scene_6c_vault_pelkesh',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    lines: [
      ep01Line(
        'ep01_s6_l19',
        'vp_hale',
        'Capt. Simon Hale',
        "Base-eight leads, terribly asymmetrical solder. Bridging pin four and pin eight now. Decoupled cleanly, zero beacon pulse triggered.",
        'Rapid, surgical precision slipping the silent housing free.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_hale_to_choice',
        label: "Decide who keeps the Pel'kesh seal",
        nextNodeId: 'ep01_pelkesh_binary_choice',
      },
    ],
  },

  ep01_pelkesh_mercer_fallback: {
    id: 'ep01_pelkesh_mercer_fallback',
    sceneId: 'scene_6c_vault_pelkesh',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s6_l20',
        'vp_mercer',
        'Maj. Cal Mercer',
        'No time! Wait, that chime lit up the whole desert. Run!',
        'Urgent frustration wrestling the glowing seal free as a pulse rings out.',
        { pacingMode: 'high_octane' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_fallback_to_choice',
        label: "Decide who keeps the Pel'kesh seal",
        nextNodeId: 'ep01_pelkesh_binary_choice',
      },
    ],
  },

  ep01_pelkesh_binary_choice: {
    id: 'ep01_pelkesh_binary_choice',
    sceneId: 'scene_6c_vault_pelkesh',
    zoneId: 'zone_abydos_quarry',
    triggerId: 'trig_ep01_vault_pelkesh',
    kind: 'narrative',
    speaker: 'vp_talia',
    portraitId: 'portrait_talia_abydos',
    backdropId: 'backdrop_portrait_abydos_quarry_a',
    lines: [
      ep01Line(
        'ep01_s6_l21',
        'vp_talia',
        'Talia of Abydos',
        'That seal carries their command codes. Leave it with Abydos to warn our elders, or carry it home for Earth study.',
        'Earnest, brisk moral clarity looking between Mercer and Hale.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_pelkesh_abydos',
        label: "Leave the Pel'kesh with Abydos (Scholars handoff or Watcher dead-drop)",
        setFlags: { alliance_abydos_elders: true },
        nextNodeId: 'ep01_pelkesh_react_abydos',
      },
      {
        id: 'ep01_c_pelkesh_sgc',
        label: "Bring the Pel'kesh back to Cheyenne Mountain for SGC study",
        setFlags: { unlock_khnum_pelkesh: true },
        nextNodeId: 'ep01_pelkesh_react_sgc',
      },
    ],
  },

  ep01_pelkesh_react_abydos: {
    id: 'ep01_pelkesh_react_abydos',
    sceneId: 'scene_6c_vault_pelkesh',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_talia',
    portraitId: 'portrait_talia_abydos',
    backdropId: 'backdrop_portrait_abydos_quarry_a',
    lines: [
      ep01Line(
        'ep01_s6_l22',
        'vp_talia',
        'Talia of Abydos',
        'Kasuf will guard it safely. Whenever this seal wakes, our runners will hide coordinates inside personal letters for Earth.',
        'Warm, fierce gratitude stowing the seal inside an Abydonian satchel.',
      ),
      ep01Line(
        'ep01_s6_l23',
        'vp_hale',
        'Capt. Simon Hale',
        'My laboratory budget just wept quietly. Understood, Major. We run blind without signal specs, so let us move fast.',
        'Clipped, reluctant acceptance hiding sharp disappointment.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_abydos_exit_quarry',
        label: 'Break out of the quarry toward the distant Pyramid and DHD',
        nextNodeId: 'ep01_dhd_sterling_pov_open',
      },
    ],
  },

  ep01_pelkesh_react_sgc: {
    id: 'ep01_pelkesh_react_sgc',
    sceneId: 'scene_6c_vault_pelkesh',
    zoneId: 'zone_abydos_quarry',
    kind: 'narrative',
    speaker: 'vp_hale',
    portraitId: 'portrait_hale_desert',
    backdropId: 'backdrop_portrait_abydos_quarry_b',
    lines: [
      ep01Line(
        'ep01_s6_l24',
        'vp_hale',
        'Capt. Simon Hale',
        'Smart call, Major. Give me quiet evenings after hours and I will crack every routing header buried inside this box.',
        'Brisk, energized focus wrapping the seal into a padded pouch.',
      ),
      ep01Line(
        'ep01_s6_l25',
        'vp_talia',
        'Talia of Abydos',
        'I respect your defense priority, Major. Remember my people stay blind on these dunes until Earth shares what it learns.',
        'Formal, measured warning falling smoothly into squad formation.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_sgc_exit_quarry',
        label: 'Break out of the quarry toward the distant Pyramid and DHD',
        nextNodeId: 'ep01_dhd_sterling_pov_open',
      },
    ],
  },
};
