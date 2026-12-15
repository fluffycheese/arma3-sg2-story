/**
 * Episode 0 Teaser Prologue Dialogue Graph: "Prologue: The Second Chance" (ep00)
 * Authoritative source compiled into dist/episodes/ep00-manifest.json.
 */

import {
  computeTtsCacheKey,
  type DialogueLineSpec,
  type EpisodeManifest,
} from '../schema/manifest.ts';

function line(
  id: string,
  voiceProfile: string,
  speakerName: string,
  text: string,
  toneInstruction: string,
  overrides?: Pick<DialogueLineSpec, 'backdropId' | 'backdropFlip' | 'audioEffect'>,
): DialogueLineSpec {
  return {
    id,
    voiceProfile,
    speakerName,
    text,
    toneInstruction,
    ttsCacheKey: computeTtsCacheKey(voiceProfile, text, toneInstruction),
    ...(overrides ?? {}),
  };
}

export const ep00PrologueManifest: EpisodeManifest = {
  schemaVersion: '1.0.0',
  episodeId: 'ep00',
  title: 'Prologue: The Second Chance',
  canonAnchor:
    'Roughly two to three weeks after Stargate SG-1 Season 1 Episode 3 (The Enemy Within); Kawalsky lost, four-person SG team directive active.',
  destination: 'Abydos',
  protagonistUnitId: 'sg2_mercer',
  modVerificationStatus: 'core_only',
  workshopDependencies: {
    seasonCore: ['cba_a3', 'stargate_workshop_core'],
    episodeAddon: [],
  },
  commitTrigger: 'outbound_gate_transit',

  voiceProfiles: {
    vp_mercer: {
      id: 'vp_mercer',
      characterName: 'Major Callum "Cal" Mercer',
      unitId: 'sg2_mercer',
      role: 'SG-2 Commanding Officer (USAF Special Tactics / CSAR)',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_usaf',
      ageRange: '38-44',
      gender: 'male',
      timbre: 'measured dry baritone',
      accent: 'Mid-Atlantic / Western American',
      cadence: 'unhurried deadpan',
      deliveryTraits: ['dry understatement', 'calm under heavy gunfire', 'anti-bureaucratic irony'],
      actorPrompt:
        'Late-30s American special-operations officer with a measured, slightly dry baritone, calm unhurried delivery, and understated sardonic inflection even under gunfire.',
      openaiVoice: 'cedar',
      persona:
        'Measured baritone, dry mid-Atlantic/Western American cadence, unhurried deadpan inflection, calm even under heavy gunfire.',
      defaultTone: 'Dry, grounded CSAR commander with deadpan understatement.',
    },
    vp_hammond: {
      id: 'vp_hammond',
      characterName: 'Major General George S. Hammond',
      unitId: 'npc_hammond',
      role: 'Stargate Command (SGC) Commander',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_usaf',
      ageRange: '55-62',
      gender: 'male',
      timbre: 'resonant command baritone',
      accent: 'refined East Texas American',
      cadence: 'steady, measured gravity',
      deliveryTraits: ['polite institutional authority', 'measured diplomatic poise', 'exacting expectations'],
      actorPrompt:
        'Late-50s Air Force general with a warm yet commanding Texas baritone, unhurried diplomatic gravity, polite firmness, and crisp institutional authority.',
      openaiVoice: 'ash',
      persona:
        'Authoritative Texas command baritone, steady diplomatic gravity, crisp operational authority.',
      defaultTone: 'Firm, fatherly yet exacting Air Force general.',
    },
    vp_sterling: {
      id: 'vp_sterling',
      characterName: 'Dr. Julian "Jules" Sterling',
      unitId: 'sg2_sterling',
      role: 'Civilian Near-Eastern Philologist (Original SG-2 Slot 4)',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_civilian_academic',
      ageRange: '35-42',
      gender: 'male',
      timbre: 'cultured light tenor',
      accent: 'British-inflected New England academic',
      cadence: 'brisk, articulate, faintly fussy',
      deliveryTraits: ['precise scholarly diction', 'exasperated sighs at military slang', 'quiet resolve under pressure'],
      actorPrompt:
        'Late-30s civilian philologist with a crisp, cultured British-New England tenor, precise scholarly diction, audible sighs at military slang, and quiet grit under stress.',
      openaiVoice: 'fable',
      persona:
        'Cultured, slightly fussy British/New England academic tenor, crisp diction, exasperated sighs at military slang, quiet resolve under pressure.',
      defaultTone: 'Precise, faintly flustered academic earnestness.',
    },
    vp_hale: {
      id: 'vp_hale',
      characterName: 'Captain Simon Hale',
      unitId: 'sg2_hale',
      role: 'Combat Engineer & Applied Naquadah Physicist',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_usaf',
      ageRange: '27-32',
      gender: 'male',
      timbre: 'crisp rapid tenor',
      accent: 'flat analytical American',
      cadence: 'clipped, hyper-precise',
      deliveryTraits: ['exact numerical enunciation', 'literal interpretation of metaphors', 'audible irritation at asymmetry'],
      actorPrompt:
        'Late-20s applied physicist and engineer with a crisp, slightly rapid tenor, flat analytical cadence, exact numerical enunciation, and audible irritation at asymmetry.',
      openaiVoice: 'echo',
      persona:
        'Crisp, slightly rapid tenor, flatly analytical cadence, clipped precision on numbers and measurements, audible irritation at asymmetrical layouts.',
      defaultTone: 'Rapid, exact, hyper-analytical lab engineer.',
    },
    vp_boone: {
      id: 'vp_boone',
      characterName: 'Master Chief Marcus "Mac" Boone',
      unitId: 'sg2_boone',
      role: 'Heavy Tactical & Recon Specialist (Retired DEVGRU)',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_usaf',
      ageRange: '46-52',
      gender: 'male',
      timbre: 'gravelly low baritone',
      accent: 'weathered American NCO',
      cadence: 'deliberate tactical rasp',
      deliveryTraits: ['dry gallows humor', 'quiet hyper-vigilant intensity', 'protective NCO edge'],
      actorPrompt:
        'Late-40s retired senior Navy NCO with a gravelly, weathered low baritone, unhurried tactical rasp, dry gallows humor, and quiet intensity that tightens around stress triggers.',
      openaiVoice: 'onyx',
      persona:
        'Gravelly, weathered low baritone, unhurried tactical rasp, controlled quiet intensity that tightens during PTSD trigger moments.',
      defaultTone: 'Weathered senior NCO rasp with dry gallows humor.',
    },
    vp_fraiser: {
      id: 'vp_fraiser',
      characterName: 'Dr. Janet Fraiser',
      unitId: 'npc_fraiser',
      role: 'SGC Chief Medical Officer',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_civilian_academic',
      ageRange: '32-38',
      gender: 'female',
      timbre: 'clear grounded alto',
      accent: 'neutral North American',
      cadence: 'direct, warm clinical poise',
      deliveryTraits: ['bedside warmth', 'decisive medical authority', 'unflinching candor'],
      actorPrompt:
        'Mid-30s military chief medical officer with a clear, grounded alto, calm clinical candor, gentle bedside warmth, and unwavering authority when overriding reckless orders.',
      openaiVoice: 'nova',
      persona:
        'Clear, grounded clinical alto with warm authority, direct bedside candor, unshakeable medical resolve.',
      defaultTone: 'Warm, decisive clinical candor.',
    },
  },

  spatialEntities: {
    units: [
      'sg2_mercer',
      'sg2_sterling',
      'sg2_hale',
      'sg2_boone',
      'npc_hammond',
      'npc_fraiser',
    ],
    zones: [
      'zone_sgc_briefing',
      'zone_sgc_infirmary',
      'zone_sgc_armory',
      'zone_sgc_gateroom',
    ],
    triggers: ['trig_gate_transit_abydos'],
  },

  worldStateFlags: {
    flag_ep0_cartouche_notes: {
      id: 'flag_ep0_cartouche_notes',
      kind: 'world_state_flag',
      valueType: 'boolean',
      allowedValues: [true, false],
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description:
        "Jules Sterling translates Kasuf's and Daniel Jackson's base-8 pre-Ra quarry margin rubbings during the SGC Briefing.",
      downstreamPayoff:
        "Expands Jules's Pre-Ra translation insight in Ep 1 Encounter 1 & 3 and aids Ep 2 / Ep 10 Obelisk cipher decoding.",
    },
    flag_ep0_command_stance: {
      id: 'flag_ep0_command_stance',
      kind: 'world_state_flag',
      valueType: 'enum',
      allowedValues: ['sardonic', 'principled', 'pragmatic'],
      defaultValue: 'pragmatic',
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description:
        "Defines Major Mercer's initial command posture before General Hammond following his Khafji extraction reprimand.",
      downstreamPayoff:
        "Shapes Hammond's trust and Pentagon scrutiny thresholds during Ep 1 Episode Debrief and Ep 9 Cheyenne Mountain inquiry.",
    },
    flag_ep0_fraiser_boone_trust: {
      id: 'flag_ep0_fraiser_boone_trust',
      kind: 'world_state_flag',
      valueType: 'boolean',
      allowedValues: [true, false],
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description:
        "Records whether Mercer commits transparently to Dr. Fraiser to watch Master Chief Mac Boone around recall triggers.",
      downstreamPayoff:
        "Governs Fraiser's willingness to keep Boone on active duty and unlocks an empathetic calming check during Mac's Ep 5 PTSD crisis.",
    },
    flag_ep0_armory_calibrated: {
      id: 'flag_ep0_armory_calibrated',
      kind: 'world_state_flag',
      valueType: 'boolean',
      allowedValues: [true, false],
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description:
        'Hale and Boone completed Gate Room ramp harmonic probe and GDO calibration before outbound Gate Transit.',
      downstreamPayoff:
        'Grants Hale a harmonic calibration bonus on the Ep 1 Naquadah lock and prevents early GDO telemetry jitter during Ep 1 exfiltration.',
    },
    flag_ep0_rushed_dispatch: {
      id: 'flag_ep0_rushed_dispatch',
      kind: 'world_state_flag',
      valueType: 'boolean',
      allowedValues: [true, false],
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description:
        'SG-2 bypassed specialist ramp calibration via Brute-Force Fallback and departed under hasty standard-issue protocols.',
      downstreamPayoff:
        'Triggers a harsher Hammond reprimand at Ep 1 Episode Debrief and forces Boone/Hale into improvised field calibration in Ep 1.',
    },
  },

  recapSelector: {
    episodeId: 'ep00',
    title: 'Prologue: The Second Chance (SGC Hub Departure)',
    summary:
      "Review or configure SG-2's pre-deployment choices inside Cheyenne Mountain prior to stepping through the Stargate to Abydos.",
    questions: [
      {
        id: 'recap_ep0_command_stance',
        prompt:
          'How did Major Cal Mercer answer General Hammond regarding his Khafji CSAR reprimand and SG-2 rules of engagement?',
        flagId: 'flag_ep0_command_stance',
        defaultOptionId: 'stance_pragmatic',
        options: [
          {
            id: 'stance_sardonic',
            label: 'Sardonic Defiance',
            summary:
              "Mercer cracked dry O'Neill-style remarks about Pentagon brass while promising to bring his squad home.",
            setFlags: { flag_ep0_command_stance: 'sardonic' },
          },
          {
            id: 'stance_principled',
            label: 'Principled Oath',
            summary:
              'Mercer pledged to put both SG-2 lives and off-world civilians ahead of rigid bureaucratic directives.',
            setFlags: { flag_ep0_command_stance: 'principled' },
          },
          {
            id: 'stance_pragmatic',
            label: 'Military Pragmatism',
            summary:
              'Mercer locked onto crisp ROE, containment discipline, and strict GDO return schedules.',
            setFlags: { flag_ep0_command_stance: 'pragmatic' },
          },
        ],
      },
      {
        id: 'recap_ep0_cartouche_notes',
        prompt:
          "Did Dr. Julian 'Jules' Sterling translate Kasuf's and Daniel Jackson's base-8 quarry rubbings before deployment?",
        flagId: 'flag_ep0_cartouche_notes',
        defaultOptionId: 'cartouche_yes',
        options: [
          {
            id: 'cartouche_yes',
            label: 'Translated Pre-Ra Drift Notes',
            summary:
              'Jules identified pre-Ra astronomical drift markers in the quarry margins before stepping onto the ramp.',
            setFlags: { flag_ep0_cartouche_notes: true },
          },
          {
            id: 'cartouche_no',
            label: 'Relied on Raw Survey Grids',
            summary:
              'Mercer skipped the philology briefing to deploy solely on standard topographic coordinates.',
            setFlags: { flag_ep0_cartouche_notes: false },
          },
        ],
      },
      {
        id: 'recap_ep0_fraiser_boone_trust',
        prompt:
          "How did Mercer respond when Dr. Janet Fraiser raised Mac Boone's recall insomnia and PTSD triggers?",
        flagId: 'flag_ep0_fraiser_boone_trust',
        defaultOptionId: 'fraiser_trust_yes',
        options: [
          {
            id: 'fraiser_trust_yes',
            label: 'Committed Transparently to Fraiser',
            summary:
              'Mercer promised to watch Mac around enclosed pens and keep SGC Medical informed.',
            setFlags: { flag_ep0_fraiser_boone_trust: true },
          },
          {
            id: 'fraiser_trust_no',
            label: 'Maintained Command Distance',
            summary:
              'Mercer asked only for tactical thresholds and kept medical concerns off squad channels.',
            setFlags: { flag_ep0_fraiser_boone_trust: false },
          },
        ],
      },
      {
        id: 'recap_ep0_readiness',
        prompt:
          'How did SG-2 clear the Gate Room embarkation ramp before outbound Gate Transit to Abydos?',
        flagId: 'flag_ep0_armory_calibrated',
        defaultOptionId: 'readiness_calibrated',
        options: [
          {
            id: 'readiness_calibrated',
            label: 'Hale & Boone Calibrated Departure',
            summary:
              'Capt. Hale tuned the GDO harmonic probe and Master Chief Boone completed full canyon ambush kit checks.',
            setFlags: {
              flag_ep0_armory_calibrated: true,
              flag_ep0_rushed_dispatch: false,
            },
          },
          {
            id: 'readiness_rushed',
            label: 'Rushed Standard-Issue Dispatch',
            summary:
              'SG-2 bypassed specialist ramp checks via Brute-Force Fallback and departed immediately.',
            setFlags: {
              flag_ep0_armory_calibrated: false,
              flag_ep0_rushed_dispatch: true,
            },
          },
        ],
      },
    ],
  },

  dialogueGraph: {
    entryNodeId: 'ep00_briefing_orders',
    nodes: {
      ep00_briefing_orders: {
        id: 'ep00_briefing_orders',
        sceneId: 'scene_1_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        lines: [
          line(
            'ep00_l001',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'At ease, Major Mercer. Weeks ago, we lost Major Kawalsky inside this mountain. Every four-person SG team on my roster is stretched thin, and SG-2 goes back onto active status today.',
            'Solemn, steady command authority with quiet weight over Kawalsky.',
          ),
          line(
            'ep00_l002',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Your personnel file still carries a bright red ink flag from the Khafji extraction. Half the Pentagon intelligence committee wanted you counting supply crates in Sub-Level 19 for the rest of your career.',
            'Measured, candid appraisal without raising his voice.',
          ),
          line(
            'ep00_l003',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'I pulled that file onto my desk because you flew back into a kill box for a local interpreter nobody else had the spine to retrieve. That ends up being a virtue out here. SG-1 is off-world, and Abydos needs eyes.',
            'Respectful command gravity, emphasizing the second chance.',
          ),
          line(
            'ep00_l004',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "Elder Kasuf sent word through the Abydos Gate: armored strangers forced open an unsealed pre-Ra quarry chamber beyond Dr. Jackson's Cartouche site. You will link up with Captain Hale and Master Chief Boone, and take our new Slot Four specialist.",
            'Crisp operational briefing cadence.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_meet_sterling',
            label: 'Turn toward the Briefing Room doorway as Slot Four arrives',
            nextNodeId: 'ep00_briefing_sterling_intro',
          },
        ],
      },

      ep00_briefing_sterling_intro: {
        id: 'ep00_briefing_sterling_intro',
        sceneId: 'scene_1_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        lines: [
          line(
            'ep00_l005',
            'vp_sterling',
            'Dr. Jules Sterling',
            'Forgive my tardiness, General. Quartermaster Sergeant Davis insisted a Kevlar vest goes over the Harris tweed rather than beneath it, and the webbing has already crushed two of my Waterman nibs.',
            'Breathless, fussy academic apology adjusting wire-rimmed spectacles.',
          ),
          line(
            'ep00_l006',
            'vp_sterling',
            'Dr. Jules Sterling',
            "Dr. Julian Sterling, Near-Eastern Philology, Smithsonian loan to Pentagon Special Projects. Look at these charcoal rubbings from Dr. Jackson's Abydos Cartouche: the syntactical casing shifts from late Old Kingdom phonetic markers into an older octonary margin glyph.",
            'Excited scholarly precision, tapping rolled paper tubes on the table.',
          ),
          line(
            'ep00_l007',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Major Mercer, meet your fourth man. Try to keep his fountain pens intact until you clear the Gate Room.',
            'Dry, understated amusement beneath military composure.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_greet_sterling',
            label: 'Size up Dr. Julian Sterling',
            nextNodeId: 'ep00_briefing_sterling_greeting',
          },
        ],
      },

      ep00_briefing_sterling_greeting: {
        id: 'ep00_briefing_sterling_greeting',
        sceneId: 'scene_1_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'player_lanes',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        lines: [
          line(
            'ep00_l008',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Tweed in a desert quarry. Tell me you at least know which end of a canteen to unscrew, Doctor.',
            "Deadpan mid-Atlantic dry wit while eyeing Sterling's kit.",
          ),
        ],
        choices: [
          {
            id: 'ep00_c_greet_sardonic',
            label: 'Sardonic: "In English, Doc! We are packing M4 carbines, not an Oxford reading list."',
            lane: 'sardonic',
            nextNodeId: 'ep00_briefing_jules_cartouche',
          },
          {
            id: 'ep00_c_greet_diplomatic',
            label: 'Diplomatic: "Welcome to SG-2, Dr. Sterling. Glad to have a scholar who can read what is on those walls."',
            lane: 'diplomatic',
            nextNodeId: 'ep00_briefing_jules_cartouche',
          },
          {
            id: 'ep00_c_greet_pragmatic',
            label: 'Pragmatic: "Stow the pens inside an interior pouch and stay behind Master Chief Boone once we clear the ramp."',
            lane: 'pragmatic',
            nextNodeId: 'ep00_briefing_jules_cartouche',
          },
        ],
      },

      ep00_briefing_jules_cartouche: {
        id: 'ep00_briefing_jules_cartouche',
        sceneId: 'scene_1_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'specialist_bottleneck',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        lines: [
          line(
            'ep00_l009',
            'vp_sterling',
            'Dr. Jules Sterling',
            "With respect, Major, ignoring epigraphy on an alien world is how archaeologists walk onto pressure plates. Kasuf's runner delivered these quarry margin sketches alongside Dr. Jackson's Cartouche notes.",
            'Crisp academic pushback, flattening the rubbing sheet across the table.',
          ),
          line(
            'ep00_l010',
            'vp_sterling',
            'Dr. Jules Sterling',
            "If you give me ninety seconds, I can cross-index these base-eight astronomical drift marks against Ra's dynasty boundary stones before we step through the event horizon.",
            "Earnest scholarly focus waiting on Mercer's call.",
          ),
        ],
        choices: [
          {
            id: 'ep00_c_jules_cartouche_spec',
            label: '[Specialist Interjection: Dr. Jules Sterling] Have Jules translate the base-8 pre-Ra quarry margin glyphs',
            specialist: 'sterling',
            requiresConsciousNearby: ['sg2_sterling'],
            setFlags: { flag_ep0_cartouche_notes: true },
            nextNodeId: 'ep00_briefing_jules_translation',
          },
          {
            id: 'ep00_c_jules_cartouche_fallback',
            label: '[Brute-Force Fallback] Skip the philology breakdown and deploy strictly on grid survey coordinates',
            fallback: true,
            setFlags: { flag_ep0_cartouche_notes: false },
            nextNodeId: 'ep00_briefing_cartouche_skipped',
          },
        ],
      },

      ep00_briefing_jules_translation: {
        id: 'ep00_briefing_jules_translation',
        sceneId: 'scene_1_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        lines: [
          line(
            'ep00_l011',
            'vp_sterling',
            'Dr. Jules Sterling',
            "Aha! Look right along the bevel. This is not Ra's royal cartouche script at all. It is an older stellar alignment ledger, counted in base eight, pointing toward a buried relay seam beneath the southern quarry.",
            'Triumphant, crisp scholarly discovery.',
          ),
          line(
            'ep00_l012',
            'vp_mercer',
            'Maj. Cal Mercer',
            'All right, Doc. Keep that sheet dry. Something tells me whoever showed up in armor did not hike out there for sand samples.',
            'Quiet, dry respect acknowledging Jules just earned his seat.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_to_command_stance_a',
            label: 'Address General Hammond before leaving the Briefing Room',
            nextNodeId: 'ep00_briefing_command_stance',
          },
        ],
      },

      ep00_briefing_cartouche_skipped: {
        id: 'ep00_briefing_cartouche_skipped',
        sceneId: 'scene_1_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        lines: [
          line(
            'ep00_l013',
            'vp_sterling',
            'Dr. Jules Sterling',
            'Very well, Major. Raw grid coordinates it is. Though for the record, skipping a primary-source margin translation feels akin to flying blindfolded.',
            'Exasperated sigh, folding the untouched paper neatly into his map pocket.',
          ),
          line(
            'ep00_l014',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Been there, survived that, Doc. We read the walls once we know nobody is shooting at them.',
            'Unhurried, practical brush-off.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_to_command_stance_b',
            label: 'Address General Hammond before leaving the Briefing Room',
            nextNodeId: 'ep00_briefing_command_stance',
          },
        ],
      },

      ep00_briefing_command_stance: {
        id: 'ep00_briefing_command_stance',
        sceneId: 'scene_1_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'player_lanes',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        lines: [
          line(
            'ep00_l015',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Before I authorize dialing Abydos, Major, I need to know where your head is. Washington is watching SG-2 closer than any other unit on this level. How are you running this command?',
            'Direct, probing command expectation across the briefing table.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_stance_sardonic',
            label: 'Sardonic: "If Washington wanted robotic yes-men, General, they should have sent a probe. I bring my team back intact."',
            lane: 'sardonic',
            setFlags: { flag_ep0_command_stance: 'sardonic' },
            nextNodeId: 'ep00_briefing_dispatch',
          },
          {
            id: 'ep00_c_stance_diplomatic',
            label: 'Diplomatic: "You have my word, sir. SG-2 will protect our people and any local allies caught in the crossfire."',
            lane: 'diplomatic',
            setFlags: { flag_ep0_command_stance: 'principled' },
            nextNodeId: 'ep00_briefing_dispatch',
          },
          {
            id: 'ep00_c_stance_pragmatic',
            label: 'Pragmatic: "Tight ROE, strict containment, and on-time GDO check-ins, General. Zero cowboy detours."',
            lane: 'pragmatic',
            setFlags: { flag_ep0_command_stance: 'pragmatic' },
            nextNodeId: 'ep00_briefing_dispatch',
          },
        ],
      },

      ep00_briefing_dispatch: {
        id: 'ep00_briefing_dispatch',
        sceneId: 'scene_1_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        lines: [
          line(
            'ep00_l016',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'See that you stick to it, Major. Clear medical with Dr. Fraiser in the Infirmary, rally Captain Hale and Chief Boone in the Armory, and form up on the Gate Room ramp. Embarkation is in fifteen minutes.',
            'Decisive dismissal with a firm nod.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_route_infirmary',
            label: 'Stop 2A: Report to Dr. Fraiser in the Infirmary first',
            nextNodeId: 'ep00_infirmary_arrival',
          },
          {
            id: 'ep00_c_route_armory',
            label: 'Stop 2B: Skip Infirmary and head straight to the Armory for Hale and Boone',
            nextNodeId: 'ep00_armory_arrival',
          },
          {
            id: 'ep00_c_route_gateroom_direct',
            label: 'Stop 3: Bypass prep stops and march directly to the Gate Room Ramp',
            nextNodeId: 'ep00_gateroom_arrival',
          },
        ],
      },

      ep00_infirmary_arrival: {
        id: 'ep00_infirmary_arrival',
        sceneId: 'scene_2a_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        lines: [
          line(
            'ep00_l017',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            "Your bloodwork and Dr. Sterling's inoculations check out, Major. Jules is outside arguing with my corpsman about camel ticks, so listen carefully while we have thirty seconds alone.",
            'Warm clinical clarity lowering into quiet urgency.',
          ),
          line(
            'ep00_l018',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'Master Chief Boone retired from DEVGRU two years ago after losing his twelve-year-old daughter while he was unreachable on a black-ops deployment. General Hammond pulled him back because he is the best tactical NCO we have.',
            'Compassionate, unflinching medical candor.',
          ),
          line(
            'ep00_l019',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'His chart shows chronic insomnia and sharp physiological stress spikes around enclosed holding pens and endangered kids. I cleared him for Gate Transit on one condition: his team leader actually watches his back instead of treating him like armor plating.',
            'Firm medical boundary delivered eye-to-eye.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_reply_fraiser',
            label: 'Respond to Dr. Fraiser about Master Chief Boone',
            nextNodeId: 'ep00_infirmary_boone_choice',
          },
        ],
      },

      ep00_infirmary_boone_choice: {
        id: 'ep00_infirmary_boone_choice',
        sceneId: 'scene_2a_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'player_lanes',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        lines: [
          line(
            'ep00_l020',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Mac is forty-eight and carries twenty years of saltwater and bad nights. What exactly are you asking me to sign off on, Janet?',
            'Quiet, steady CSAR commander weighing his NCO.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_fraiser_sardonic',
            label: 'Sardonic: "Half the flyers I pulled out of Iraq hate cages and sleep three hours a night. I will keep him out of tight boxes and on my wing."',
            lane: 'sardonic',
            setFlags: { flag_ep0_fraiser_boone_trust: true },
            nextNodeId: 'ep00_infirmary_clearance',
          },
          {
            id: 'ep00_c_fraiser_diplomatic',
            label: 'Diplomatic: "Thank you for trusting me with that, Doctor. Nobody on SG-2 gets treated as expendable, and I will keep your medbay posted."',
            lane: 'diplomatic',
            setFlags: { flag_ep0_fraiser_boone_trust: true },
            nextNodeId: 'ep00_infirmary_clearance',
          },
          {
            id: 'ep00_c_fraiser_pragmatic',
            label: 'Pragmatic: "Give me his field redlines only, Doctor. We keep medical chatter off the squad tactical net."',
            lane: 'pragmatic',
            setFlags: { flag_ep0_fraiser_boone_trust: false },
            nextNodeId: 'ep00_infirmary_clearance',
          },
        ],
      },

      ep00_infirmary_clearance: {
        id: 'ep00_infirmary_clearance',
        sceneId: 'scene_2a_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        lines: [
          line(
            'ep00_l021',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'All four SG-2 flight folders are stamped green. Just remember, Major: if someone goes down off-world, get them back through that Iris. My infirmary can put almost anything back together except an empty ramp.',
            'Measured clinical sincerity with subtle resolve.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_infirmary_to_armory',
            label: 'Proceed to the Armory (Stop 2B) to assemble Hale and Boone',
            nextNodeId: 'ep00_armory_arrival',
          },
          {
            id: 'ep00_c_infirmary_to_gateroom',
            label: 'Skip the Armory and head directly to the Gate Room Ramp',
            nextNodeId: 'ep00_gateroom_arrival',
          },
        ],
      },

      ep00_armory_arrival: {
        id: 'ep00_armory_arrival',
        sceneId: 'scene_2b_armory',
        zoneId: 'zone_sgc_armory',
        kind: 'narrative',
        speaker: 'vp_hale',
        portraitId: 'portrait_hale',
        lines: [
          line(
            'ep00_l022',
            'vp_hale',
            'Capt. Simon Hale',
            'Major, look at this Naquadah field scanner. Standard issue, and the emitter casing is off by twelve Hertz on the base-eight harmonic axis. Whoever milled this housing had zero respect for radial symmetry.',
            'Rapid, clipped analytical frustration while aligning C4 blocks in an exact square.',
          ),
          line(
            'ep00_l023',
            'vp_sterling',
            'Dr. Jules Sterling',
            'In fairness, Major, Captain Hale explained the base-eight harmonics over lunch on Tuesday. Rather illuminating, even if my pudding went cold.',
            'Warm, slightly amused academic defense of his lab colleague.',
          ),
          line(
            'ep00_l024',
            'vp_boone',
            'Master Chief Mac Boone',
            'Rule one of alien temples, Doc: if it hums, take two steps back before the Captain pokes it with a multimeter. And lose two of those fountain pens before a canyon ambush rattles them like brass maracas.',
            'Gravelly NCO gallows humor, racking an M249 feed tray shut.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_rally_armory',
            label: 'Address Hale and Boone to form up SG-2',
            nextNodeId: 'ep00_armory_rally',
          },
        ],
      },

      ep00_armory_rally: {
        id: 'ep00_armory_rally',
        sceneId: 'scene_2b_armory',
        zoneId: 'zone_sgc_armory',
        kind: 'player_lanes',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        lines: [
          line(
            'ep00_l025',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Looks like everybody already made friends. Lock down your harnesses, SG-2; Hammond wants boots on the ramp in two minutes.',
            'Calm, wry squad leadership.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_armory_sardonic',
            label: 'Sardonic: "Leave the multimeter in the rack for two minutes, Simon. Boone, try not to adopt our linguist before we cross the puddle."',
            lane: 'sardonic',
            attachSquadmates: ['sg2_hale', 'sg2_boone'],
            nextNodeId: 'ep00_armory_attached',
          },
          {
            id: 'ep00_c_armory_diplomatic',
            label: 'Diplomatic: "Good prep, team. Simon, grab your harmonic rig; Mac, anchor Jules on our flank. SG-2 moves as four."',
            lane: 'diplomatic',
            attachSquadmates: ['sg2_hale', 'sg2_boone'],
            nextNodeId: 'ep00_armory_attached',
          },
          {
            id: 'ep00_c_armory_pragmatic',
            label: 'Pragmatic: "Load live mags, verify GDO keys, and form up on my six. Two minutes to ramp clearance."',
            lane: 'pragmatic',
            attachSquadmates: ['sg2_hale', 'sg2_boone'],
            nextNodeId: 'ep00_armory_attached',
          },
        ],
      },

      ep00_armory_attached: {
        id: 'ep00_armory_attached',
        sceneId: 'scene_2b_armory',
        zoneId: 'zone_sgc_armory',
        kind: 'narrative',
        speaker: 'vp_hale',
        portraitId: 'portrait_hale',
        lines: [
          line(
            'ep00_l026',
            'vp_hale',
            'Capt. Simon Hale',
            'One hundred and fourteen seconds, Major, accounting for elevator transit and Iris carrier lock. C4 blocks are balanced evenly left to right. Ready.',
            'Exact, deadpan timing correction.',
          ),
          line(
            'ep00_l027',
            'vp_boone',
            'Master Chief Mac Boone',
            'Right behind you, Major. Keep your head down and your pens tucked, Doc.',
            'Steady, low tactical rasp falling into four-man formation.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_armory_to_gateroom',
            label: 'March to the Gate Room Embarkation Ramp',
            nextNodeId: 'ep00_gateroom_arrival',
          },
        ],
      },

      ep00_gateroom_arrival: {
        id: 'ep00_gateroom_arrival',
        sceneId: 'scene_3_gateroom',
        zoneId: 'zone_sgc_gateroom',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        lines: [
          line(
            'ep00_l028',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Chevron seven is locked. Stand clear of the ramp!',
            'Resonant command voice over the Gate Room PA above the Stargate kawoosh.',
            { backdropId: 'backdrop_portrait_sgc_controlroom' },
          ),
          line(
            'ep00_l029',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Never gets old watching a swimming pool stand on edge. Final pre-transit check before we step through.',
            'Dry, unhurried calm bathed in shimmering blue event-horizon light.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_run_ramp_check',
            label: 'Conduct final ramp readiness check before stepping into the wormhole',
            nextNodeId: 'ep00_gateroom_readiness_check',
          },
        ],
      },

      ep00_gateroom_readiness_check: {
        id: 'ep00_gateroom_readiness_check',
        sceneId: 'scene_3_gateroom',
        zoneId: 'zone_sgc_gateroom',
        kind: 'specialist_bottleneck',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        lines: [
          line(
            'ep00_l030',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Abydos dial is active and we have a clean carrier window. Do we run final harmonic and ambush kit calibration on the ramp, or step straight into the event horizon?',
            'Crisp pre-departure command check.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_ramp_hale_spec',
            label: '[Specialist Interjection: Capt. Simon Hale] Tune the base-8 harmonic Naquadah telemetry probe and GDO Iris frequency',
            specialist: 'hale',
            requiresConsciousNearby: ['sg2_hale'],
            setFlags: {
              flag_ep0_armory_calibrated: true,
              flag_ep0_rushed_dispatch: false,
            },
            nextNodeId: 'ep00_gateroom_specialist_ready',
          },
          {
            id: 'ep00_c_ramp_boone_spec',
            label: '[Specialist Interjection: Master Chief Mac Boone] Run Abydos canyon ambush overwatch protocol and staggered kit check',
            specialist: 'boone',
            requiresConsciousNearby: ['sg2_boone'],
            setFlags: {
              flag_ep0_armory_calibrated: true,
              flag_ep0_rushed_dispatch: false,
            },
            nextNodeId: 'ep00_gateroom_specialist_ready',
          },
          {
            id: 'ep00_c_ramp_bruteforce',
            label: '[Brute-Force Fallback] Wave off specialist calibration and force an immediate standard-issue departure',
            fallback: true,
            setFlags: {
              flag_ep0_armory_calibrated: false,
              flag_ep0_rushed_dispatch: true,
            },
            nextNodeId: 'ep00_gateroom_rushed_departure',
          },
        ],
      },

      ep00_gateroom_specialist_ready: {
        id: 'ep00_gateroom_specialist_ready',
        sceneId: 'scene_3_gateroom',
        zoneId: 'zone_sgc_gateroom',
        kind: 'narrative',
        speaker: 'vp_hale',
        portraitId: 'portrait_hale',
        lines: [
          line(
            'ep00_l031',
            'vp_hale',
            'Capt. Simon Hale',
            'Twelve-Hertz phase offset zeroed. GDO carrier lock is symmetrical across all four transponders. Zero telemetry jitter expected on return.',
            'Satisfied, clipped technical precision.',
          ),
          line(
            'ep00_l032',
            'vp_boone',
            'Master Chief Mac Boone',
            "Wedge spacing set for sandy canyons, spare drums slung, and Dr. Sterling's vest straps actually buckled straight. We are green to push.",
            "Gravelly readiness report tightening Jules's chest buckle.",
          ),
        ],
        choices: [
          {
            id: 'ep00_c_specialist_to_climax',
            label: 'Advance up the ramp toward the shimmering event horizon',
            nextNodeId: 'ep00_gateroom_climax',
          },
        ],
      },

      ep00_gateroom_rushed_departure: {
        id: 'ep00_gateroom_rushed_departure',
        sceneId: 'scene_3_gateroom',
        zoneId: 'zone_sgc_gateroom',
        kind: 'narrative',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        lines: [
          line(
            'ep00_l033',
            'vp_mercer',
            'Maj. Cal Mercer',
            'No time for multimeter recitals today. Standard-issue packs, keep your safeties ready, and calibrate once we clear the far side.',
            'Brisk, no-nonsense departure override.',
          ),
          line(
            'ep00_l034',
            'vp_sterling',
            'Dr. Jules Sterling',
            'Standard-issue rushing right through an Einstein-Rosen bridge. Splendid. Just splendid.',
            'Nervous yet stoic murmur clutching his satchel.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_rushed_to_climax',
            label: 'Advance up the ramp toward the shimmering event horizon',
            nextNodeId: 'ep00_gateroom_climax',
          },
        ],
      },

      ep00_gateroom_climax: {
        id: 'ep00_gateroom_climax',
        sceneId: 'scene_3_gateroom',
        zoneId: 'zone_sgc_gateroom',
        kind: 'player_lanes',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        lines: [
          line(
            'ep00_l035',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'SG-2, you have a go. Godspeed.',
            'Solemn, echoing SGC Control Room send-off.',
            { backdropId: 'backdrop_portrait_sgc_controlroom' },
          ),
          line(
            'ep00_l036',
            'vp_sterling',
            'Dr. Jules Sterling',
            'Remarkable. Six thousand years of dead stone, and the event horizon hums like spun glass. One step onto another sun.',
            'Quiet, breathless academic wonder staring into the cyan puddle.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_final_sardonic',
            label: 'Sardonic: "Try not to fall in love with the plumbing, Doc. Single file, keep your fountain pens dry."',
            lane: 'sardonic',
            nextNodeId: 'ep00_gate_transit_commit',
          },
          {
            id: 'ep00_c_final_diplomatic',
            label: 'Diplomatic: "Stay tight on my wing, all three of you. Four out, four back. No exceptions."',
            lane: 'diplomatic',
            nextNodeId: 'ep00_gate_transit_commit',
          },
          {
            id: 'ep00_c_final_pragmatic',
            label: 'Pragmatic: "Watches synced, safeties off. Step through on my mark and secure the DHD perimeter."',
            lane: 'pragmatic',
            nextNodeId: 'ep00_gate_transit_commit',
          },
        ],
      },

      ep00_gate_transit_commit: {
        id: 'ep00_gate_transit_commit',
        sceneId: 'scene_3_gateroom',
        zoneId: 'zone_sgc_gateroom',
        triggerId: 'trig_gate_transit_abydos',
        kind: 'terminal',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        isTerminal: true,
        commitsSeasonDossier: true,
        lines: [
          line(
            'ep00_l037',
            'vp_mercer',
            'Maj. Cal Mercer',
            'SG-2, stepping off. See you on Abydos.',
            'Calm, resolute command confirmation stepping into the blue flash.',
          ),
        ],
        choices: [],
      },
    },
  },
  assetLock: {
    portrait_mercer: {
      sha256: 'cbb3265c123f105332230d2bf3f84e526a015eb5ebe34517db96f06cba3ec3ca',
      kind: 'portrait',
      r2Key: 'portraits/portrait_mercer.png',
      mimeType: 'image/png',
    },
    portrait_boone: {
      sha256: '0b5d6105ee123daecb7b755317dc6014ba9dc2fb8f0457a2226688a8e738eb41',
      kind: 'portrait',
      r2Key: 'portraits/portrait_boone.png',
      mimeType: 'image/png',
    },
    portrait_fraiser: {
      sha256: '9940872190b40409dd210af19a82b6055e652ed2a253176fe371777f1f97b976',
      kind: 'portrait',
      r2Key: 'portraits/portrait_fraiser.png',
      mimeType: 'image/png',
    },
    portrait_hale: {
      sha256: 'fba101f6f1ad63103829068a310f9c2cc0b495a7bdbc3765104810e4ed94c0cd',
      kind: 'portrait',
      r2Key: 'portraits/portrait_hale.png',
      mimeType: 'image/png',
    },
    portrait_hammond: {
      sha256: '3e80dff3f7c4b38e9c99ba0ae9d73fd77f8cf1df5be2889f456639ea3807d832',
      kind: 'portrait',
      r2Key: 'portraits/portrait_hammond.png',
      mimeType: 'image/png',
    },
    portrait_sterling: {
      sha256: '703b76920fbe4f8dd4641afc77f9f8d95d033a16704d3f1b6fa7c60cabec8d3d',
      kind: 'portrait',
      r2Key: 'portraits/portrait_sterling.png',
      mimeType: 'image/png',
    },
    portrait_talia: {
      sha256: '59d4439a6ef8dd4fa5c19d7f38e7bcc32c5ec9c078c6529bd9e413395bb5d53c',
      kind: 'portrait',
      r2Key: 'portraits/portrait_talia.png',
      mimeType: 'image/png',
    },
    fullbody_mercer_temperate: {
      sha256: '4f25c5992c9460324f430432774ce450c06522c3325e899c7a3470a01cd88787',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_mercer_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_sterling_temperate: {
      sha256: '2cd9052e08f679dc6e7930681e767631b51287129feac85569682ea463c7d381',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_sterling_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_talia_temperate: {
      sha256: '191058998c8f0ecc3b35e5a81e718cf4a14a937d14cd8e3dcd038dbee4ba8915',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_talia_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_hale_temperate: {
      sha256: 'df0b7b23a804959f4da980a5f822ed6fd37cd3c4d52adfc233dc1d06d353079a',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_hale_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_boone_temperate: {
      sha256: 'ea648c4c7530c64e778e85953cb518abc87fae9237eb4bf6486714486656c714',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_boone_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_hammond_onbase: {
      sha256: '14bc4f4852512f60deec75e59d18d0384d2f958226102aeb8b426ca83870931d',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_hammond_onbase.png',
      mimeType: 'image/png',
    },
    fullbody_fraiser_onbase: {
      sha256: '05f280a9ea84376aef5e24451caa462d6e7e9ffbf922758aef35032147cd7ba4',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_fraiser_onbase.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_briefing_head: {
      sha256: '4627c95643ba0aa147b17ee1a179e9e3cb7ca90256bf62671541080a7df589aa',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_briefing_head.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_briefing_window: {
      sha256: 'c1ff1c5f48bdd8102db4beb6ee354f4c2e44f8ea7c398e9725c1512737576f87',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_briefing_window.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_briefing_stairs: {
      sha256: 'c61850208793baccae6edd92c20f34cd14ec259ee59fec1144364530c420d28a',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_briefing_stairs.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_infirmary_a: {
      sha256: '4724516027842712041691d0f9bff0f39aba9d456d3e993f89e5ff0536e6c9fc',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_infirmary_a.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_infirmary_b: {
      sha256: '8af16068fab973d7fc3572325749cfa53c4e9775d9d25d935d25dcaba573d06d',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_infirmary_b.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_infirmary_c: {
      sha256: '87de66d61b9242a42514a849fab68d7c6a9a81a4642e12f488526b6854c4eda5',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_infirmary_c.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_armory_a: {
      sha256: 'a6287cd050d4f1226677b507edb3944478b8e6daa190087ea2e6499614d32872',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_armory_a.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_armory_b: {
      sha256: 'd4176f8cddfcaf1a1ab9c303d1d0d2f80a166d49206eb0aa486e357bd39ccd7a',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_armory_b.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_gateroom_left: {
      sha256: '39fc1ced8bb3b030207e10d508d4c1ac43119b73e9b879bd2848d22f487381a8',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_gateroom_left.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_gateroom_right: {
      sha256: 'f34b032b602a9fdb1fc1a0106ef84052ca4aae873cd3515bdc1e7f3224964f07',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_gateroom_right.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_controlroom: {
      sha256: '621c5e8c00a5c0679a29e5cf578fa2ba559c4f078373dccdcb0abaa92caacfbb',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_controlroom.png',
      mimeType: 'image/png',
    },
    backdrop_scene_sgc_gate_hero_sterling: {
      sha256: '1d4fbc42a55e49fc4853e563cef01816164654fe379e6108dd64a993af305807',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/sgc_gate_hero_sterling.png',
      mimeType: 'image/png',
    },
    backdrop_scene_sgc_gate_hero_talia: {
      sha256: 'c82eb1775454b0ee40563acb15fd98807511f2fec5288cda2c62010967013b08',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/sgc_gate_hero_talia.png',
      mimeType: 'image/png',
    },
    backdrop_scene_ep01_abydos_pyramid: {
      sha256: '40e7244da73ea09c28201f3b58e501dedf27e385d3d844ecb85dd4b82344c355',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/ep01_abydos_pyramid.png',
      mimeType: 'image/png',
    },
    backdrop_scene_ep02_forest_mine: {
      sha256: '370a3878f95ef1ad41333a426e71ee0cd24dfbbf7f964532f0d1f1901a0e70f3',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/ep02_forest_mine.png',
      mimeType: 'image/png',
    },
    backdrop_scene_ep08_arctic_hatak: {
      sha256: '1c24cd8c18e9db9ae50153d763b593e16150a5756477799a9eab61d462b33be9',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/ep08_arctic_hatak.png',
      mimeType: 'image/png',
    },
    backdrop_scene_ep10_volcanic_shipyard: {
      sha256: '3185076ef18246c2348711837de111fcb9b8d59cfb92926be066dba160655412',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/ep10_volcanic_shipyard.png',
      mimeType: 'image/png',
    },
    theme_sg2_opening: {
      sha256: '553daf33b3817a8f3d62eecd2a04aea0326e1b6deac4c99fc5edf578378866d1',
      kind: 'music_track',
      r2Key: 'music/theme_sg2_opening.mp3',
      mimeType: 'audio/mpeg',
    },
    intro_s01_gate_glyphs_01: {
      sha256: '2c279cf9418fd0cc3ffc862e4f28797f6d817adb46d22fed616ee574854dbac3',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_glyphs_01.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_glyphs_02: {
      sha256: '84f971a431a89e2db34d0bb532e407d10a48576b93a9bc0bf16cec91becf3bdd',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_glyphs_02.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_glyphs_03: {
      sha256: 'b218e098feb18d7ea24a7a6a565d98918728d45a16d9ae97376f3af0598e020b',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_glyphs_03.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_origin_03: {
      sha256: '3c9ff3ee3bf658dba12ef223c3703c73c06744071b99fe5beeccffa53df6a68d',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_origin_03.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_glyphs_05: {
      sha256: '6186b96149b9aaa4bbe87875f8e436d9c40761f5f1d9a514b30423bc94a75af6',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_glyphs_05.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_chevron_04: {
      sha256: '8cf7c5e24c276ac62f0cb2112359b680116f857559eb6ab0d8f8b9f01b8a219f',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_chevron_04.png',
      mimeType: 'image/png',
    },
    intro_s01_khnum_pharaoh_bust_05: {
      sha256: 'cbb77da87929e5fcc37741bd6bb054f941047ea407c2fd28abea1c81d52fadc6',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_khnum_pharaoh_bust_05.png',
      mimeType: 'image/png',
    },
    intro_s01_sterling: {
      sha256: '9136d6db1b92f8f5d3dd9e92c9355a179da95685cac09bbf827af5fa9424325f',
      kind: 'video_clip',
      r2Key: 'video/intro_s01_sterling.mp4',
      mimeType: 'video/mp4',
    },
    intro_s01_talia: {
      sha256: '1b519a9da2fa239be177e5498b33f5002c1c0189edfc0508142fe5bf269eee94',
      kind: 'video_clip',
      r2Key: 'video/intro_s01_talia.mp4',
      mimeType: 'video/mp4',
    },
  },
};
