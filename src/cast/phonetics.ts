/**
 * Canonical Phonetic Glossaries and Pronunciation Dictionary Tables (ADR-0012).
 * Single source of truth imported by voice renderers and ElevenLabs dictionary sync.
 */

export const VALID_PHONETIC_REGISTERS = [
  'scholarly_or_native',
  'colloquial_earth_military',
] as const;

export type PhoneticRegister = (typeof VALID_PHONETIC_REGISTERS)[number];

export interface PhoneticGlossaryEntry {
  term: string;
  scholarly_or_native: string;
  colloquial_earth_military: string;
}

export interface ElevenLabsDictionaryPhonemeRule {
  string_to_replace: string;
  type: 'phoneme';
  phoneme: string;
  alphabet: 'ipa';
}

export interface ElevenLabsDictionaryAliasRule {
  string_to_replace: string;
  type: 'alias';
  alias: string;
}

export type ElevenLabsDictionaryRule =
  | ElevenLabsDictionaryPhonemeRule
  | ElevenLabsDictionaryAliasRule;

export const ELEVENLABS_DICTIONARY_NAMES: Record<PhoneticRegister, string> = {
  colloquial_earth_military: 'sg2_colloquial_military',
  scholarly_or_native: 'sg2_scholarly_native',
};

export const ELEVENLABS_DICTIONARY_REGISTER_ORDER: readonly PhoneticRegister[] = [
  'colloquial_earth_military',
  'scholarly_or_native',
];

export const ELEVENLABS_DICTIONARY_DESCRIPTIONS: Record<PhoneticRegister, string> = {
  colloquial_earth_military:
    'Stargate SG-2 colloquial Earth military alias pronunciation dictionary for SGC personnel.',
  scholarly_or_native:
    "Stargate SG-2 scholarly and native Abydonian, Jaffa, and Goa'uld alias pronunciation dictionary.",
};

export const PHONETIC_GLOSSARY: readonly PhoneticGlossaryEntry[] = [
  {
    term: "Chappa'ai",
    scholarly_or_native: 'chah-pah-EYE',
    colloquial_earth_military: 'chah-pah-EYE (Earth usually says Stargate)',
  },
  {
    term: "Goa'uld",
    scholarly_or_native: 'go ah OOLD',
    colloquial_earth_military: 'GOO-ald',
  },
  {
    term: 'Naquadah',
    scholarly_or_native: 'nah-KWAH-dah',
    colloquial_earth_military: 'nuh-KWAH-duh',
  },
  {
    term: 'Jaffa',
    scholarly_or_native: 'JAH-fah',
    colloquial_earth_military: 'JAH-fuh',
  },
  {
    term: 'Kree',
    scholarly_or_native: 'KREE',
    colloquial_earth_military: 'kree',
  },
  {
    term: "Shol'va",
    scholarly_or_native: 'SHOHL-vah',
    colloquial_earth_military: 'SHOHL-vuh',
  },
  {
    term: 'Khnum',
    scholarly_or_native: 'kuh-NOOM',
    colloquial_earth_military: 'NOOM',
  },
  {
    term: "Sha're",
    scholarly_or_native: 'shah-RAY',
    colloquial_earth_military: 'shuh-RAY',
  },
  {
    term: "Bak'en",
    scholarly_or_native: 'bahk-EN',
    colloquial_earth_military: 'BAH-ken',
  },
  {
    term: "Pel'kesh",
    scholarly_or_native: 'pel-KESH',
    colloquial_earth_military: 'PEL-kesh',
  },
  {
    term: "Ha'tak",
    scholarly_or_native: 'hah-TAHK',
    colloquial_earth_military: 'HAH-tak',
  },
  {
    term: 'Abydos',
    scholarly_or_native: 'ah-BYE-doss',
    colloquial_earth_military: 'ah-BYE-doss',
  },
  {
    term: 'Nagada',
    scholarly_or_native: 'nah-GAH-dah',
    colloquial_earth_military: 'nuh-GAH-duh',
  },
  {
    term: 'Skaara',
    scholarly_or_native: 'SKAH-rah',
    colloquial_earth_military: 'SKAR-uh',
  },
  {
    term: "Ma'tok",
    scholarly_or_native: 'mah-TOHK',
    colloquial_earth_military: 'MAH-tok',
  },
  {
    term: 'DHD',
    scholarly_or_native: 'D H D',
    colloquial_earth_military: 'D H D',
  },
  {
    term: 'GDO',
    scholarly_or_native: 'G D O',
    colloquial_earth_military: 'G D O',
  },
  {
    term: 'MALP',
    scholarly_or_native: 'malp',
    colloquial_earth_military: 'malp',
  },
  {
    term: 'CSAR',
    scholarly_or_native: 'see-sar',
    colloquial_earth_military: 'see-sar',
  },
  {
    term: 'ROE',
    scholarly_or_native: 'R O E',
    colloquial_earth_military: 'R O E',
  },
] as const;

export const SPOKEN_INPUT_GLOSSARY: readonly PhoneticGlossaryEntry[] = [
  { term: 'MALP', scholarly_or_native: 'malp', colloquial_earth_military: 'malp' },
  { term: 'CSAR', scholarly_or_native: 'see-sar', colloquial_earth_military: 'see-sar' },
  { term: 'DHD', scholarly_or_native: 'D H D', colloquial_earth_military: 'D H D' },
  { term: 'GDO', scholarly_or_native: 'G D O', colloquial_earth_military: 'G D O' },
  { term: 'ROE', scholarly_or_native: 'R O E', colloquial_earth_military: 'R O E' },
  { term: 'SGC', scholarly_or_native: 'S G C', colloquial_earth_military: 'S G C' },
  { term: 'SG-2', scholarly_or_native: 'S G two', colloquial_earth_military: 'S G two' },
  { term: 'SG-1', scholarly_or_native: 'S G one', colloquial_earth_military: 'S G one' },
  {
    term: 'all-SG-leaders',
    scholarly_or_native: 'all S G leaders',
    colloquial_earth_military: 'all S G leaders',
  },
  { term: "Goa'uld", scholarly_or_native: 'go ah oold', colloquial_earth_military: 'Gould' },
  { term: 'Khnum', scholarly_or_native: 'Kuh-noom', colloquial_earth_military: 'Noom' },
  { term: 'Naquadah', scholarly_or_native: 'nah-kwah-duh', colloquial_earth_military: 'nah-kwah-duh' },
  { term: "Bak'en", scholarly_or_native: 'Bahk-en', colloquial_earth_military: 'Bahken' },
  { term: "Pel'kesh", scholarly_or_native: 'Pel-kesh', colloquial_earth_military: 'Pelkesh' },
  { term: "Ha'tak", scholarly_or_native: 'Hah-tahk', colloquial_earth_military: 'Hahtak' },
  {
    term: 'Abydonian',
    scholarly_or_native: 'ab-ih-doh-nee-uhn',
    colloquial_earth_military: 'ab-ih-doh-nee-uhn',
  },
  { term: 'Abydos', scholarly_or_native: 'ah-buy-doss', colloquial_earth_military: 'ah-buy-doss' },
  { term: "Chappa'ai", scholarly_or_native: 'Chah-pah-eye', colloquial_earth_military: 'Chappa-eye' },
  { term: "Shol'va", scholarly_or_native: 'Shohl-vah', colloquial_earth_military: 'Sholvuh' },
  { term: "Sha're", scholarly_or_native: 'Shah-ray', colloquial_earth_military: 'Shah-ray' },
  { term: 'Nagada', scholarly_or_native: 'Nah-gah-dah', colloquial_earth_military: 'Nagahduh' },
  { term: 'Skaara', scholarly_or_native: 'Skah-rah', colloquial_earth_military: 'Skaruh' },
  { term: 'Jaffa', scholarly_or_native: 'Jah-fah', colloquial_earth_military: 'Jaffa' },
  { term: 'Kree', scholarly_or_native: 'Kree', colloquial_earth_military: 'kree' },
  { term: 'DEVGRU', scholarly_or_native: 'dev-groo', colloquial_earth_military: 'dev-groo' },
  {
    term: '0800 hours',
    scholarly_or_native: 'oh eight hundred hours',
    colloquial_earth_military: 'oh eight hundred hours',
  },
  { term: "Teal'c", scholarly_or_native: 'tee-ulk', colloquial_earth_military: 'tee-ulk' },
  { term: "Ma'tok", scholarly_or_native: 'Mah-tohk', colloquial_earth_military: 'Mahtok' },
  {
    term: "Zat'nik'tel",
    scholarly_or_native: 'zat-nik-tel',
    colloquial_earth_military: 'zat-nik-tel',
  },
  { term: 'Chulak', scholarly_or_native: 'choo-lahk', colloquial_earth_military: 'choo-lahk' },
  { term: "Shak'l", scholarly_or_native: 'shack-ul', colloquial_earth_military: 'shack-ul' },
  { term: 'Kasuf', scholarly_or_native: 'kah-soof', colloquial_earth_military: 'kah-soof' },
  { term: "Tek'ma'te", scholarly_or_native: 'tek-mah-tay', colloquial_earth_military: 'tek-mah-tay' },
  {
    term: 'Naquadria',
    scholarly_or_native: 'nah-kwah-dree-uh',
    colloquial_earth_military: 'nah-kwah-dree-uh',
  },
] as const;

export const ELEVENLABS_SHARED_DICTIONARY_RULES: readonly ElevenLabsDictionaryAliasRule[] = [
  { string_to_replace: 'MALPs', type: 'alias', alias: 'malps' },
  { string_to_replace: 'MALP', type: 'alias', alias: 'malp' },
  { string_to_replace: 'CSAR', type: 'alias', alias: 'see-sar' },
  { string_to_replace: "DHD's", type: 'alias', alias: "D H D's" },
  { string_to_replace: 'DHD', type: 'alias', alias: 'D H D' },
  { string_to_replace: "GDO's", type: 'alias', alias: "G D O's" },
  { string_to_replace: 'GDO', type: 'alias', alias: 'G D O' },
  { string_to_replace: 'ROE', type: 'alias', alias: 'R O E' },
  { string_to_replace: "SGC's", type: 'alias', alias: "S G C's" },
  { string_to_replace: 'SGC', type: 'alias', alias: 'S G C' },
  { string_to_replace: "SG-2's", type: 'alias', alias: "S G two's" },
  { string_to_replace: 'SG-2', type: 'alias', alias: 'S G two' },
  { string_to_replace: "SG-1's", type: 'alias', alias: "S G one's" },
  { string_to_replace: 'SG-1', type: 'alias', alias: 'S G one' },
  { string_to_replace: 'all-SG-leaders', type: 'alias', alias: 'all S G leaders' },
  { string_to_replace: 'DEVGRU', type: 'alias', alias: 'dev-groo' },
  { string_to_replace: '0800 hours', type: 'alias', alias: 'oh eight hundred hours' },
];

export const ELEVENLABS_REGISTER_ALIAS_ENTRIES: readonly Array<{
  string_to_replace: string;
  colloquial_earth_military: string;
  scholarly_or_native: string;
}> = [
  {
    string_to_replace: "Goa'uld's",
    colloquial_earth_military: "Gould's",
    scholarly_or_native: "go ah oold's",
  },
  {
    string_to_replace: "Goa'uld",
    colloquial_earth_military: 'Gould',
    scholarly_or_native: 'go ah oold',
  },
  {
    string_to_replace: "Khnum's",
    colloquial_earth_military: "Noom's",
    scholarly_or_native: "kuh-noom's",
  },
  {
    string_to_replace: 'Khnum',
    colloquial_earth_military: 'Noom',
    scholarly_or_native: 'kuh-noom',
  },
  {
    string_to_replace: 'Naquadah',
    colloquial_earth_military: 'nah-kwah-duh',
    scholarly_or_native: 'nah-kwah-duh',
  },
  {
    string_to_replace: "Bak'en's",
    colloquial_earth_military: "Bah-ken's",
    scholarly_or_native: "bahk-en's",
  },
  {
    string_to_replace: "Bak'en",
    colloquial_earth_military: 'Bah-ken',
    scholarly_or_native: 'bahk-en',
  },
  {
    string_to_replace: "Pel'kesh",
    colloquial_earth_military: 'pel-kesh',
    scholarly_or_native: 'pel-kesh',
  },
  {
    string_to_replace: "Ha'taks",
    colloquial_earth_military: 'hah-tahks',
    scholarly_or_native: 'hah-tahks',
  },
  {
    string_to_replace: "Ha'tak",
    colloquial_earth_military: 'hah-tahk',
    scholarly_or_native: 'hah-tahk',
  },
  {
    string_to_replace: 'Abydonians',
    colloquial_earth_military: 'ab-ih-doh-nee-uhnz',
    scholarly_or_native: 'ab-ih-doh-nee-uhnz',
  },
  {
    string_to_replace: "Abydonian's",
    colloquial_earth_military: "ab-ih-doh-nee-uhn's",
    scholarly_or_native: "ab-ih-doh-nee-uhn's",
  },
  {
    string_to_replace: 'Abydonian',
    colloquial_earth_military: 'ab-ih-doh-nee-uhn',
    scholarly_or_native: 'ab-ih-doh-nee-uhn',
  },
  {
    string_to_replace: "Abydos's",
    colloquial_earth_military: "ah-buy-doss's",
    scholarly_or_native: "ah-buy-doss's",
  },
  {
    string_to_replace: 'Abydos',
    colloquial_earth_military: 'ah-buy-doss',
    scholarly_or_native: 'ah-buy-doss',
  },
  {
    string_to_replace: "Chappa'ai",
    colloquial_earth_military: 'chah-pah-eye',
    scholarly_or_native: 'chah-pah-eye',
  },
  {
    string_to_replace: "Shol'va",
    colloquial_earth_military: 'shohl-vuh',
    scholarly_or_native: 'shohl-vah',
  },
  {
    string_to_replace: "Sha're",
    colloquial_earth_military: 'shah-ray',
    scholarly_or_native: 'shah-ray',
  },
  {
    string_to_replace: 'Nagada',
    colloquial_earth_military: 'nuh-gah-duh',
    scholarly_or_native: 'nuh-gah-duh',
  },
  {
    string_to_replace: 'Skaara',
    colloquial_earth_military: 'skah-ruh',
    scholarly_or_native: 'skah-ruh',
  },
  {
    string_to_replace: 'Jaffa',
    colloquial_earth_military: 'jah-fuh',
    scholarly_or_native: 'juh-fah',
  },
  {
    string_to_replace: 'Kree',
    colloquial_earth_military: 'kree',
    scholarly_or_native: 'kree',
  },
  {
    string_to_replace: "Teal'c's",
    colloquial_earth_military: "tee-ulk's",
    scholarly_or_native: "tee-ulk's",
  },
  {
    string_to_replace: "Teal'c",
    colloquial_earth_military: 'tee-ulk',
    scholarly_or_native: 'tee-ulk',
  },
  {
    string_to_replace: "Ma'toks",
    colloquial_earth_military: 'mah-tohks',
    scholarly_or_native: 'mah-tohks',
  },
  {
    string_to_replace: "Ma'tok's",
    colloquial_earth_military: "mah-tohk's",
    scholarly_or_native: "mah-tohk's",
  },
  {
    string_to_replace: "Ma'tok",
    colloquial_earth_military: 'mah-tohk',
    scholarly_or_native: 'mah-tohk',
  },
  {
    string_to_replace: "Zat'nik'tels",
    colloquial_earth_military: 'zat-nik-tels',
    scholarly_or_native: 'zat-nik-tels',
  },
  {
    string_to_replace: "Zat'nik'tel",
    colloquial_earth_military: 'zat-nik-tel',
    scholarly_or_native: 'zat-nik-tel',
  },
  {
    string_to_replace: "Chulak's",
    colloquial_earth_military: "choo-lahk's",
    scholarly_or_native: "choo-lahk's",
  },
  {
    string_to_replace: 'Chulak',
    colloquial_earth_military: 'choo-lahk',
    scholarly_or_native: 'choo-lahk',
  },
  {
    string_to_replace: "Shak'l's",
    colloquial_earth_military: "shack-ul's",
    scholarly_or_native: "shack-ul's",
  },
  {
    string_to_replace: "Shak'l",
    colloquial_earth_military: 'shack-ul',
    scholarly_or_native: 'shack-ul',
  },
  {
    string_to_replace: "Kasuf's",
    colloquial_earth_military: "kah-soof's",
    scholarly_or_native: "kah-soof's",
  },
  {
    string_to_replace: 'Kasuf',
    colloquial_earth_military: 'kah-soof',
    scholarly_or_native: 'kah-soof',
  },
  {
    string_to_replace: "Tek'ma'te",
    colloquial_earth_military: 'tek-mah-tay',
    scholarly_or_native: 'tek-mah-tay',
  },
  {
    string_to_replace: 'Naquadria',
    colloquial_earth_military: 'nah-kwah-dree-uh',
    scholarly_or_native: 'nah-kwah-dree-uh',
  },
];
