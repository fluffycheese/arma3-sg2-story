/**
 * Canonical Character Voice Profiles and Phonetic Register Rosters (ADR-0012).
 * Single source of truth imported by Episode manifests and voice renderers.
 */

import type { VoiceProfileSpec } from '../schema/manifest.ts';

export const SCHOLARLY_OR_NATIVE_PROFILES: ReadonlySet<string> = new Set([
  'vp_sterling',
  'vp_talia',
  'vp_hale',
  'vp_baken',
  'vp_kasuf',
  'vp_khnum',
  'vp_hathor',
  'vp_rebel_warlord',
]);

export const COLLOQUIAL_EARTH_PROFILES: ReadonlySet<string> = new Set([
  'vp_mercer',
  'vp_boone',
  'vp_hammond',
  'vp_fraiser',
]);

export const SCHOLARLY_OR_NATIVE_CULTURES: ReadonlySet<string> = new Set([
  'culture_abydonian',
  'culture_jaffa',
  'culture_goauld',
]);

export const COLLOQUIAL_EARTH_CULTURES: ReadonlySet<string> = new Set([
  'culture_sgc_usaf',
  'culture_sgc_civilian_academic',
]);

export const VP_MERCER: VoiceProfileSpec = {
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
  cadence: 'alert dry deadpan',
  deliveryTraits: ['dry understatement', 'calm tactical poise', 'anti-bureaucratic irony'],
  actorPrompt:
    "Affect: Late-30s American special-operations commander with a clear, dry mid-baritone, quick-witted understated wry humor, and zero narrator polish. Accent: Everyday Mid-Atlantic to Western American English with natural relaxed vowels. Cadence: Alert, brisk everyday conversational tempo (~195-210 WPM) with crisp natural flow, zero sluggishness, and a natural pitch drop at sentence ends. Diction: Casual contractions like don't, let's, and I'd with natural conversational phrasing and zero announcer stiffness. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.",
  openaiVoice: 'cedar',
  elevenlabsVoiceId: 'nNStecqvSG4ppEeXtuVl',
  persona:
    'Measured dry mid-baritone, Mid-Atlantic/Western American cadence, alert conversational deadpan inflection, calm under tactical pressure.',
  defaultTone: 'Dry, grounded CSAR commander with deadpan understatement.',
};

export const VP_HAMMOND: VoiceProfileSpec = {
  id: 'vp_hammond',
  characterName: 'Major General George S. Hammond',
  unitId: 'npc_hammond',
  role: 'Stargate Command (SGC) Commander',
  castingTier: 'regular',
  cultureVoiceId: 'culture_sgc_usaf',
  ageRange: '58-64',
  gender: 'male',
  timbre: 'gentle soft-spoken older baritone',
  accent: 'refined East Texas American',
  cadence: 'calm unpretentious desk warmth',
  deliveryTraits: ['polite institutional authority', 'measured diplomatic poise', 'exacting expectations'],
  actorPrompt:
    'Affect: Kind, soft-spoken 60-year-old civilian-sounding grandfatherly administrator talking quietly across a wooden office desk with understated human warmth, calm fatherly care, and zero machismo, zero bravado, and zero theatrical booming. Accent: Gentle, polite everyday East Texas vowel warmth with natural conversational ease, never a heavy drawl or gruff military bark. Cadence: Alert, natural everyday office conversation (~195-210 WPM) with relaxed breathing and unforced sincerity. Diction: Plainspoken conversational English, natural contractions, soft clean consonants, and zero gravelly rasp or announcer projection. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.',
  openaiVoice: 'ash',
  elevenlabsVoiceId: 'quJbpUH5igRtUztttjLt',
  persona:
    'Authoritative Texas command baritone, steady diplomatic gravity, crisp operational authority.',
  defaultTone: 'Firm, fatherly yet exacting Air Force general.',
};

export const VP_STERLING: VoiceProfileSpec = {
  id: 'vp_sterling',
  characterName: 'Dr. Julian "Jules" Sterling',
  unitId: 'sg2_sterling',
  role: 'Civilian Near-Eastern Philologist (Original SG-2 Slot 4)',
  castingTier: 'regular',
  cultureVoiceId: 'culture_sgc_civilian_academic',
  ageRange: '35-42',
  gender: 'male',
  timbre: 'warm boyish light tenor',
  accent: 'Northeast American academic',
  cadence: 'fast eager conversational bounce',
  deliveryTraits: [
    'precise scholarly diction',
    'exasperated sighs at military slang',
    'quiet resolve under pressure',
  ],
  actorPrompt:
    "Affect: Excited, coffee-fueled 36-year-old field archaeologist and ancient-languages geek talking fast to a friend in a cluttered basement lab with warm boyish light-tenor energy, genuine human enthusiasm, and zero museum-narrator stiffness or pompous stage formality. Accent: Everyday educated Northeast American English with natural relaxed vowels and zero stuffy aristocratic affectation. Cadence: Fast, lively, spontaneous conversational tempo (~200-215 WPM) that tumbles eagerly into discoveries with natural quick breaths. Diction: Casual everyday contractions like don't, I've, that's, and isn't with warm human spontaneity and zero elocution-coach over-enunciation. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.",
  openaiVoice: 'fable',
  elevenlabsVoiceId: 'RBMgyiY9qGVegc31DuA0',
  persona:
    'Warm boyish Northeast American academic light tenor, fast eager conversational bounce, natural contractions, and genuine archaeological enthusiasm.',
  defaultTone: 'Brisk, spontaneous, coffee-fueled archaeologist enthusiasm.',
};

export const VP_HALE: VoiceProfileSpec = {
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
  deliveryTraits: [
    'exact numerical enunciation',
    'literal interpretation of metaphors',
    'audible irritation at asymmetry',
  ],
  actorPrompt:
    'Affect: Late-20s applied physicist and electronics lab engineer with a bright, crisp tenor, dry literal detachment, and mild impatience toward sloppy measurements. Accent: Clean, flat everyday mid-continent American English with zero regional drawl and zero military bravado. Cadence: Fast, alert lab-bench tempo (~200-215 WPM) with quick matter-of-fact delivery and clipped transitions. Diction: Precise rapid numbers, crisp word endings, casual contractions, and blunt literal phrasing like a sleep-deprived grad-lab perfectionist. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.',
  openaiVoice: 'echo',
  elevenlabsVoiceId: '3v71teRjgz8cDEajHEs7',
  persona:
    'Crisp, slightly rapid tenor, flatly analytical cadence, clipped precision on numbers and measurements, audible irritation at asymmetrical layouts.',
  defaultTone: 'Rapid, exact, hyper-analytical lab engineer.',
};

export const VP_BOONE: VoiceProfileSpec = {
  id: 'vp_boone',
  characterName: 'Master Chief Marcus "Mac" Boone',
  unitId: 'sg2_boone',
  role: 'Heavy Tactical & Recon Specialist (Retired DEVGRU)',
  castingTier: 'regular',
  cultureVoiceId: 'culture_sgc_usaf',
  ageRange: '46-52',
  gender: 'male',
  timbre: 'solid low-mid baritone with subtle lived-in texture',
  accent: 'weathered American NCO',
  cadence: 'alert economical tactical cadence',
  deliveryTraits: ['dry gallows humor', 'quiet hyper-vigilant intensity', 'protective NCO edge'],
  actorPrompt:
    'Affect: Late-40s career Navy special-warfare senior NCO with a solid, grounded low-mid baritone, subtle lived-in texture (never exaggerated gravel or throat rasp), watchful protective edge, and dry gallows humor. Accent: Weathered coastal working-class American English. Cadence: Alert, brisk, no-nonsense tactical tempo (~195-210 WPM) with steady composure and zero movie-trailer booming. Diction: Clipped economical NCO phrasing, blunt brevity, and clean natural articulation without shouting. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.',
  openaiVoice: 'onyx',
  elevenlabsVoiceId: 'BHRX6SmS1WQBX9ZBq2Gp',
  persona:
    'Solid, grounded low-mid baritone with subtle lived-in texture, brisk tactical composure, and dry gallows humor that tightens during PTSD trigger moments.',
  defaultTone: 'Grounded senior NCO composure with clipped brevity and dry gallows humor.',
};

export const VP_FRAISER: VoiceProfileSpec = {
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
    'Affect: Mid-30s chief physician and emergency trauma doctor with a warm, grounded clear alto, real bedside empathy, and brisk no-nonsense protective authority, zero broadcast narrator stiffness. Accent: Everyday educated North American English with natural relaxed vowels. Cadence: Alert, brisk clinic conversational pace (~195-210 WPM) with direct unhedged turns and crisp natural rhythm. Diction: Plainspoken medical candor, natural everyday contractions, and warm human brevity without gravelly edge or theatrical drama. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.',
  openaiVoice: 'nova',
  elevenlabsVoiceId: 'jlqgXVX8dzOYS1eqG0KG',
  persona:
    'Clear, grounded clinical alto with warm authority, direct bedside candor, unshakeable medical resolve.',
  defaultTone: 'Warm, decisive clinical candor.',
};

export const TIER1_VOICE_PROFILES: Record<string, VoiceProfileSpec> = {
  vp_mercer: VP_MERCER,
  vp_hammond: VP_HAMMOND,
  vp_sterling: VP_STERLING,
  vp_hale: VP_HALE,
  vp_boone: VP_BOONE,
  vp_fraiser: VP_FRAISER,
};
