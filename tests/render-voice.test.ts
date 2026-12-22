import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  addElevenLabsSharedVoice,
  applyElevenLabsPacingTag,
  buildElevenLabsVoiceDesignRequest,
  buildElevenLabsVoiceRequest,
  buildOpenAiVoiceRequest,
  buildOpenRouterVoiceRequest,
  buildPhoneticInstructionHint,
  buildSg2PronunciationDictionaryRules,
  checkVoicePromptHygiene,
  composeDirectorInstructions,
  DEFAULT_ELEVENLABS_DICTIONARIES_PATH,
  DEFAULT_ELEVENLABS_TTS_MODEL,
  DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL,
  DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY,
  DEFAULT_EPISODE_VOICE_REPORT_FILENAME,
  DEFAULT_OPENAI_TTS_MODEL,
  DEFAULT_OPENROUTER_VOICE_MODEL,
  DEFAULT_PROFILE_PACING_OVERRIDES,
  deleteElevenLabsVoice,
  DRY_CLOSE_MIC_RULE,
  ELEVENLABS_ADD_DICTIONARY_URL,
  ELEVENLABS_ADD_SHARED_VOICE_BASE_URL,
  ELEVENLABS_DICTIONARIES_URL,
  ELEVENLABS_FORMAT_TIERS,
  ELEVENLABS_SAVE_VOICE_URL,
  ELEVENLABS_SHARED_VOICES_URL,
  ELEVENLABS_TEXT_TO_SPEECH_BASE_URL,
  ELEVENLABS_VOICE_DESIGN_URL,
  ELEVENLABS_VOICES_BASE_URL,
  FORBIDDEN_VOICE_ACTOR_PATTERNS,
  FORBIDDEN_VOICE_HYGIENE_PATTERNS,
  normalizeGptAudioVoice,
  normalizeOpenAiVoice,
  parseVoiceRenderCliArgs,
  PHONETIC_GLOSSARY,
  postProcessVoiceAudioBuffer,
  renderEpisodeManifestVoices,
  renderSpokenInputText,
  renderVoiceAsset,
  renderVoiceAuditionPlan,
  resolveElevenLabsVoiceConfig,
  resolveElevenLabsVoiceDesignConfig,
  resolveEffectiveVoicePacing,
  resolveOpenAiVoiceConfig,
  resolveOpenRouterVoiceConfig,
  resolvePhoneticRegister,
  saveElevenLabsDesignedVoice,
  syncElevenLabsPronunciationDictionaries,
  VALID_ELEVENLABS_V3_STABILITIES,
  VALID_GPT_AUDIO_VOICES,
  validateAuditionPlan,
  wrapPcm16LeToWav,
} from '../src/assets/render-voice.ts';
import {
  detectAudioFormat,
  OPENROUTER_CHAT_COMPLETIONS_URL,
} from '../src/assets/render-music.ts';
import { discoverFfmpegBinary } from '../src/assets/render-video.ts';
import { computeSha256 } from '../src/assets/vault.ts';
import { ep00PrologueManifest } from '../src/episodes/ep00/index.ts';
import {
  computeTtsCacheKey,
  VALID_PACING_MODES,
  validateEpisodeManifest,
  type EpisodeManifest,
} from '../src/schema/manifest.ts';

function buildRawPcm16LeBuffer(
  sampleRate: number,
  durationSec: number,
  amplitude = 6000,
  channels = 1,
): Buffer {
  const totalFrames = Math.round(sampleRate * durationSec);
  const buf = Buffer.alloc(totalFrames * channels * 2);
  let offset = 0;
  for (let f = 0; f < totalFrames; f += 1) {
    const val = f % 2 === 0 ? amplitude : -amplitude;
    for (let ch = 0; ch < channels; ch += 1) {
      buf.writeInt16LE(val, offset);
      offset += 2;
    }
  }
  return buf;
}

function buildTestWavBuffer(
  sampleRate = 24000,
  durationSec = 0.5,
  amplitude = 4096,
  channels = 1,
): Buffer {
  const pcmBuffer = buildRawPcm16LeBuffer(sampleRate, durationSec, amplitude, channels);
  const bitsPerSample = 16;
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const dataBytes = pcmBuffer.byteLength;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataBytes, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataBytes, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function buildTestAuditionPlan() {
  return {
    schemaVersion: '1.0.0',
    title: 'Tier 1 Audition Pack',
    groups: [
      {
        id: 'group1_baritones',
        label: 'Baritones',
        voiceProfileIds: ['vp_mercer', 'vp_boone'],
      },
      {
        id: 'group2_tenors',
        label: 'Tenors',
        voiceProfileIds: ['vp_sterling'],
      },
      {
        id: 'group3_altos',
        label: 'Altos',
        voiceProfileIds: ['vp_talia'],
      },
    ],
    characters: [
      {
        voiceProfileId: 'vp_mercer',
        characterName: 'Major Callum "Cal" Mercer',
        groupId: 'group1_baritones',
        cultureVoiceId: 'culture_sgc_usaf',
        phoneticRegister: 'colloquial_earth_military',
        actorPrompt:
          'Late-30s American special-operations officer with a measured dry baritone and calm understated cadence.',
        candidates: {
          openai: ['cedar', 'ash'],
        },
        lines: [
          {
            id: 'mercer_line1',
            label: 'Deadpan Brief',
            text: "Keep the MALP rolling and watch Khnum's Goa'uld perimeter.",
            toneInstruction: 'Dry deadpan under pressure.',
          },
          {
            id: 'mercer_line2',
            label: 'CSAR Resolve',
            text: 'Check ROE and sync GDO timers before gate transit.',
            toneInstruction: 'Calm tactical finality.',
          },
        ],
      },
      {
        voiceProfileId: 'vp_boone',
        characterName: 'Master Chief Marcus "Mac" Boone',
        groupId: 'group1_baritones',
        cultureVoiceId: 'culture_sgc_usaf',
        phoneticRegister: 'colloquial_earth_military',
        actorPrompt:
          'Late-40s senior Navy NCO with a gravelly weathered low baritone and deliberate tactical rasp.',
        candidates: {
          openai: ['onyx', 'verse'],
        },
        lines: [
          {
            id: 'boone_line1',
            label: 'Gallows Check',
            text: "Bak'en hits like a Ha'tak drop ship; check your CSAR kit.",
            toneInstruction: 'Unhurried NCO rasp with dry grit.',
          },
          {
            id: 'boone_line2',
            label: 'Watchdog Warning',
            text: 'Stay off the ridge until the Jaffa patrol clears.',
            toneInstruction: 'Tight low protective warning.',
          },
        ],
      },
      {
        voiceProfileId: 'vp_talia',
        characterName: 'Talia of Abydos',
        groupId: 'group3_altos',
        cultureVoiceId: 'culture_abydonian',
        phoneticRegister: 'scholarly_or_native',
        actorPrompt:
          'Early-20s Abydonian scribe with a warm clear alto, North African rhythmic cadence, and formal diction.',
        candidates: {
          openai: ['coral', 'sage'],
        },
        lines: [
          {
            id: 'talia_line1',
            label: 'Abydonian Oath',
            text: "Before the Chappa'ai, my sister Sha're spoke of Abydos.",
            toneInstruction: 'Earnest measured warmth.',
          },
          {
            id: 'talia_line2',
            label: 'Cipher Note',
            text: "The Goa'uld Khnum carved Naquadah runes beside the DHD.",
            toneInstruction: 'Crisp scholarly articulation.',
          },
        ],
      },
      {
        voiceProfileId: 'vp_sterling',
        characterName: 'Dr. Julian "Jules" Sterling',
        groupId: 'group2_tenors',
        cultureVoiceId: 'culture_sgc_civilian_academic',
        phoneticRegister: 'scholarly_or_native',
        actorPrompt:
          'Late-30s philologist with a cultured British-New England tenor, crisp diction, and faint exasperation.',
        candidates: {
          openai: ['fable', 'echo'],
        },
        lines: [
          {
            id: 'sterling_line1',
            label: 'Philology Protest',
            text: "It is Pel'kesh, Major, not an artillery callsign.",
            toneInstruction: 'Faintly flustered scholarly precision.',
          },
          {
            id: 'sterling_line2',
            label: 'Courage Under Fire',
            text: "Skaara translated Nagada markings while Shol'va alarms rang.",
            toneInstruction: 'Quiet steady resolve.',
          },
        ],
      },
    ],
  };
}

describe('renderVoiceAsset dry-run and config resolution', () => {
  it('defaults to openai dry-run without API keys, makes zero fetch calls, and writes no files', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-voice-dry-'));
    try {
      let fetchCalls = 0;
      const countingFetch = (async () => {
        fetchCalls += 1;
        return new Response('{}', { status: 200 });
      }) as typeof fetch;

      const openaiRes = await renderVoiceAsset({
        voice: 'cedar',
        text: 'Watch the Goa\'uld ridge and check the MALP.',
        actorPrompt: 'Measured dry baritone SGC commander.',
        toneInstruction: 'Calm deadpan.',
        voiceProfileId: 'vp_mercer',
        outName: 'voice/mercer_dry.wav',
        rootDir: tmpDir,
        env: {},
        fetchImpl: countingFetch,
      });

      assert.equal(fetchCalls, 0);
      assert.equal(openaiRes.mode, 'dry-run');
      assert.equal(openaiRes.written, false);
      assert.equal(openaiRes.provider, 'openai');
      assert.equal(openaiRes.voice, 'cedar');
      assert.equal(openaiRes.model, DEFAULT_OPENAI_TTS_MODEL);
      assert.equal(openaiRes.endpoint, 'https://api.openai.com/v1/audio/speech');
      assert.equal(openaiRes.phoneticRegister, 'colloquial_earth_military');
      assert.match(openaiRes.phoneticHint, /Goa'uld = "GOOLD"/);
      assert.match(openaiRes.phoneticHint, /MALP = "malp"/);
      assert.equal(openaiRes.spokenText, 'Watch the goold ridge and check the malp.');
      assert.equal(
        openaiRes.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'voice', 'mercer_dry.wav'),
      );
      assert.equal(fs.existsSync(openaiRes.outputPath), false);

      await assert.rejects(
        renderVoiceAsset({
          provider: 'bogus_provider',
          voice: 'cedar',
          text: 'Test line.',
          outName: 'voice/bad_provider.wav',
          rootDir: tmpDir,
          env: {},
          fetchImpl: countingFetch,
        }),
        /Invalid provider/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('resolves repo-local .env, applies runtime/explicit overrides, and rejects missing live keys', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-voice-env-'));
    try {
      fs.writeFileSync(
        path.join(tmpDir, '.env'),
        [
          'OPENAI_API_KEY=sk-voice-dotenv',
          'OPENAI_TTS_MODEL=gpt-4o-mini-tts-custom',
        ].join('\n'),
        'utf8',
      );

      const oaDotenv = resolveOpenAiVoiceConfig({ rootDir: tmpDir, env: {}, live: true });
      assert.equal(oaDotenv.apiKey, 'sk-voice-dotenv');
      assert.equal(oaDotenv.model, 'gpt-4o-mini-tts-custom');

      const oaOverride = resolveOpenAiVoiceConfig({
        rootDir: tmpDir,
        env: { OPENAI_API_KEY: 'sk-voice-env', OPENAI_TTS_MODEL: 'gpt-4o-mini-tts-env' },
        model: 'gpt-4o-mini-tts-explicit',
        live: true,
      });
      assert.equal(oaOverride.apiKey, 'sk-voice-env');
      assert.equal(oaOverride.model, 'gpt-4o-mini-tts-explicit');

      const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-voice-nokey-'));
      try {
        assert.throws(
          () => resolveOpenAiVoiceConfig({ rootDir: emptyDir, env: {}, live: true }),
          /Missing OPENAI_API_KEY/,
        );
        await assert.rejects(
          renderVoiceAsset({
            provider: 'openai',
            voice: 'cedar',
            text: 'Test line.',
            outName: 'missing_oa.wav',
            rootDir: emptyDir,
            env: {},
            live: true,
          }),
          /Missing OPENAI_API_KEY/,
        );
      } finally {
        fs.rmSync(emptyDir, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('checkVoicePromptHygiene, phonetic register resolver, and request builders', () => {
  it('rejects real-world actor names, mimicry phrases, and em-dashes while accepting clean prompts', () => {
    const actorExamples = [
      'Don S. Davis',
      'Richard Dean Anderson',
      'Amanda Tapping',
      'Michael Shanks',
      'Teryl Rothery',
      'Christopher Judge',
      'Suanne Braun',
      'Peter Williams',
      'Tom McBeath',
      'Kurt Russell',
      'James Spader',
      'Erick Avari',
      'Alexis Cruz',
      'Vaitiare Bandera',
      'Jay Acovone',
      'Tony Amendola',
    ];
    for (const actor of actorExamples) {
      assert.ok(
        checkVoicePromptHygiene(`Perform like ${actor}`) !== null,
        `Expected rejection for actor "${actor}"`,
      );
      assert.ok(
        FORBIDDEN_VOICE_ACTOR_PATTERNS.some((pattern) => pattern.test(actor)),
        `Expected FORBIDDEN_VOICE_ACTOR_PATTERNS match for "${actor}"`,
      );
      assert.ok(
        FORBIDDEN_VOICE_HYGIENE_PATTERNS.some((pattern) => pattern.test(actor)),
        `Expected FORBIDDEN_VOICE_HYGIENE_PATTERNS match for "${actor}"`,
      );
    }

    for (const phrase of [
      'Make him sounds like an officer',
      'Please impersonate a general',
      'Deliver in the style of classic radio',
      'Channel the voice of an ancient warrior',
      `Dry tone${'\u2014'}keep steady`,
      `Dry tone${'&' + 'mdash;'}keep steady`,
    ]) {
      assert.ok(
        checkVoicePromptHygiene(phrase) !== null,
        `Expected rejection for "${phrase}"`,
      );
    }

    assert.equal(
      checkVoicePromptHygiene(
        'Late-30s American officer with a measured dry baritone and calm understated cadence.',
      ),
      null,
    );

    assert.throws(
      () =>
        composeDirectorInstructions({
          actorPrompt: 'Sounds like Richard Dean Anderson',
          toneInstruction: 'Dry wit',
          text: 'Status check.',
        }),
      /Forbidden likeness/,
    );

    assert.throws(
      () =>
        composeDirectorInstructions({
          actorPrompt: 'Measured dry baritone.',
          toneInstruction: `Calm${'\u2014'}deadpan`,
          text: 'Status check.',
        }),
      /Forbidden likeness/,
    );
  });

  it('resolves speaker-aware two-register phonetics across all 17 Stargate terms + 5 SGC acronyms with apostrophe-safe boundaries', () => {
    for (const sp of [
      'vp_sterling',
      'vp_talia',
      'vp_hale',
      'vp_baken',
      'vp_kasuf',
      'vp_khnum',
      'vp_hathor',
      'vp_rebel_warlord',
    ]) {
      assert.equal(resolvePhoneticRegister({ voiceProfileId: sp }), 'scholarly_or_native');
    }
    for (const sp of ['vp_mercer', 'vp_boone', 'vp_hammond', 'vp_fraiser']) {
      assert.equal(
        resolvePhoneticRegister({ voiceProfileId: sp }),
        'colloquial_earth_military',
      );
    }
    assert.equal(
      resolvePhoneticRegister({ voiceProfileId: 'vp_hale', cultureVoiceId: 'culture_sgc_usaf' }),
      'scholarly_or_native',
    );
    assert.equal(
      resolvePhoneticRegister({
        voiceProfileId: 'vp_fraiser',
        cultureVoiceId: 'culture_sgc_civilian_academic',
      }),
      'colloquial_earth_military',
    );
    assert.equal(
      resolvePhoneticRegister({ cultureVoiceId: 'culture_abydonian' }),
      'scholarly_or_native',
    );
    assert.equal(
      resolvePhoneticRegister({ cultureVoiceId: 'culture_jaffa' }),
      'scholarly_or_native',
    );
    assert.equal(
      resolvePhoneticRegister({ cultureVoiceId: 'culture_goauld' }),
      'scholarly_or_native',
    );
    assert.equal(
      resolvePhoneticRegister({ cultureVoiceId: 'culture_sgc_usaf' }),
      'colloquial_earth_military',
    );
    assert.equal(resolvePhoneticRegister({}), 'colloquial_earth_military');
    assert.equal(
      resolvePhoneticRegister({
        voiceProfileId: 'vp_mercer',
        explicitRegister: 'scholarly_or_native',
      }),
      'scholarly_or_native',
    );
    assert.throws(
      () => resolvePhoneticRegister({ explicitRegister: 'bogus' }),
      /Invalid phoneticRegister/,
    );

    // Glossary completeness: 17 Stargate terms + 5 SGC acronyms = 22 entries
    assert.equal(PHONETIC_GLOSSARY.length, 22);

    const earthHint = buildPhoneticInstructionHint(
      "The Goa'uld under Khnum hit our MALP.",
      'colloquial_earth_military',
    );
    assert.equal(
      earthHint,
      'Pronunciation (colloquial_earth_military): Goa\'uld = "GOOLD"; Khnum = "NOOM"; MALP = "malp".',
    );

    const scholarlyHint = buildPhoneticInstructionHint(
      "Chappa'ai, Goa'uld, Naquadah, Jaffa, Kree, Shol'va, Khnum, Sha're, Bak'en, Pel'kesh, Ha'tak, Abydos, Nagada, Skaara, Ma'tok, Apophis, Tau'ri, DHD, GDO, MALP, CSAR, ROE.",
      'scholarly_or_native',
    );
    assert.match(scholarlyHint, /^Pronunciation \(scholarly_or_native\): /);
    for (const expectedFragment of [
      'Chappa\'ai = "chah-pah-EYE"',
      'Goa\'uld = "goh-uh-OOLD"',
      'Naquadah = "NAH-kwuh-duh"',
      'Jaffa = "JAH-fah"',
      'Khnum = "kuh-NOOM"',
      'Bak\'en = "bahk-EN"',
      'Ha\'tak = "hah-TAHK"',
      'Pel\'kesh = "pel-KESH"',
      'Abydos = "AB-ih-dose"',
      'Skaara = "SKAH-rah"',
      'Ma\'tok = "mah-TOHK"',
      'Apophis = "uh-PAH-fiss"',
      'Tau\'ri = "tao-REE"',
      'DHD = "D H D"',
      'GDO = "G D O"',
      'MALP = "malp"',
      'CSAR = "see-sar"',
      'ROE = "R O E"',
    ]) {
      assert.ok(scholarlyHint.includes(expectedFragment), `Missing ${expectedFragment}`);
    }

    const colloquialAll = buildPhoneticInstructionHint(
      "Bak'en led Ha'tak forces with Ma'tok staffs and Pel'kesh seals for Naquadah on Abydos.",
      'colloquial_earth_military',
    );
    assert.match(colloquialAll, /Bak'en = "BAH-ken"/);
    assert.match(colloquialAll, /Ha'tak = "HAH-tak"/);
    assert.match(colloquialAll, /Pel'kesh = "PEL-kesh"/);
    assert.match(colloquialAll, /Naquadah = "NAH-kwuh-duh"/);
    assert.match(colloquialAll, /Abydos = "AB-ih-dose"/);
    assert.match(colloquialAll, /Ma'tok = "MAH-tok"/);

    // Apostrophe-safe boundary checks & no-match empty string
    assert.equal(buildPhoneticInstructionHint('Move up to the ridge.', 'colloquial_earth_military'), '');
    assert.equal(
      buildPhoneticInstructionHint("foo'Goa'uld Kree'bar Abydosian", 'scholarly_or_native'),
      '',
    );
    assert.match(
      buildPhoneticInstructionHint("Check 'Chappa'ai' and Bak'en's guard.", 'scholarly_or_native'),
      /Chappa'ai = "chah-pah-EYE"; Bak'en = "bahk-EN"/,
    );
  });

  it('builds valid OpenAI requests with anti-elocution dry close-mic rules and spokenText phonetics (without dictionary dump)', () => {
    const oaReq = buildOpenAiVoiceRequest({
      voice: 'cedar',
      text: "Hold the ridge against Bak'en.",
      actorPrompt: 'Measured dry baritone SGC officer.',
      toneInstruction: 'Quiet tactical certainty.',
      voiceProfileId: 'vp_mercer',
    });
    const oaBody = JSON.parse(oaReq.body) as Record<string, unknown>;
    assert.equal(oaBody.model, DEFAULT_OPENAI_TTS_MODEL);
    assert.equal(oaBody.voice, 'cedar');
    assert.equal(oaBody.response_format, 'wav');
    assert.equal(oaReq.spokenText, 'Hold the ridge against Bahken.');
    assert.equal(oaBody.input, 'Hold the ridge against Bahken.');
    assert.match(String(oaBody.instructions), /Delivery: Quiet tactical certainty\./);
    assert.ok(String(oaBody.instructions).includes(DRY_CLOSE_MIC_RULE));
    assert.equal(String(oaBody.instructions).includes('Pronunciation ('), false);
    assert.match(oaReq.phoneticHint, /Bak'en = "BAH-ken"/);

    const scholarlyReq = buildOpenAiVoiceRequest({
      voice: 'ECHO',
      text: "Scan the DHD near Khnum's gate.",
      actorPrompt: 'Flat analytical engineer tenor.',
      toneInstruction: 'Rapid precision.',
      voiceProfileId: 'vp_hale',
    });
    assert.equal(scholarlyReq.voice, 'echo');
    assert.equal(scholarlyReq.phoneticRegister, 'scholarly_or_native');
    assert.equal(scholarlyReq.spokenText, "Scan the D H D near Kuh-noom's gate.");
    assert.equal(
      (JSON.parse(scholarlyReq.body) as Record<string, unknown>).input,
      "Scan the D H D near Kuh-noom's gate.",
    );
    assert.match(scholarlyReq.phoneticHint, /Khnum = "kuh-NOOM"; DHD = "D H D"/);
    assert.equal(scholarlyReq.instructions.includes('Pronunciation ('), false);

    // Avoid duplicating dry close-mic rule if actorPrompt already includes close-mic / close-miked / room-neutral / no room echo
    for (const dryPhrase of [
      'Dry close-mic speech.',
      'Dry, close-miked, room-neutral studio speech.',
      'Recorded with no room echo.',
    ]) {
      const nonDupInstructions = composeDirectorInstructions({
        actorPrompt: `${dryPhrase} Cold iron Jaffa commander.`,
        toneInstruction: 'Austere composure.',
        text: "Hold Khnum's DHD and watch the MALP.",
        phoneticRegister: 'scholarly_or_native',
      });
      assert.equal(nonDupInstructions.includes(DRY_CLOSE_MIC_RULE), false);
      assert.equal(nonDupInstructions.includes('Pronunciation ('), false);
    }

    const defaultInstructions = composeDirectorInstructions({
      actorPrompt: 'Measured dry baritone SGC officer.',
      toneInstruction: 'Casual wry understatement.',
      text: "Watch Khnum's Goa'uld perimeter with the MALP.",
      phoneticRegister: 'colloquial_earth_military',
    });
    assert.ok(defaultInstructions.includes(DRY_CLOSE_MIC_RULE));
    assert.match(defaultInstructions, /never like a polished voice-over announcer/);
    assert.equal(defaultInstructions.includes('Pronunciation ('), false);

    assert.throws(() => normalizeOpenAiVoice('Orus'), /Invalid OpenAI voice/);
  });

  it('transforms dialogue into deterministic spoken input across both registers with apostrophe- and possessive-safe boundaries', () => {
    // Always-word acronyms (never uppercase in spoken input)
    assert.equal(
      renderSpokenInputText(
        "Send the MALP ahead; two MALPs beat one MALP's sensor and MALP’s mast during CSAR.",
        'colloquial_earth_military',
      ),
      "Send the malp ahead; two malps beat one malp's sensor and malp’s mast during see-sar.",
    );

    // Letter-spelled acronyms and possessives
    assert.equal(
      renderSpokenInputText(
        "DHD, GDO, ROE, SGC, SG-2, SG-1, and SG-2's team at SGC’s ramp.",
        'colloquial_earth_military',
      ),
      "D H D, G D O, R O E, S G C, S G two, S G one, and S G two's team at S G C’s ramp.",
    );

    // Register split on possessives & loanwords
    assert.equal(
      renderSpokenInputText("Khnum's Goa'uld patrol", 'colloquial_earth_military'),
      "Noom's goold patrol",
    );
    assert.equal(
      renderSpokenInputText("Khnum's Goa'uld patrol", 'scholarly_or_native'),
      "Kuh-noom's goh-uh-oold patrol",
    );

    const allLoanwords =
      "Goa'uld, Khnum, Naquadah, Bak'en, Pel'kesh, Ha'tak, Abydos, Chappa'ai, Shol'va, Sha're, Nagada, Skaara, Jaffa, Kree.";
    assert.equal(
      renderSpokenInputText(allLoanwords, 'colloquial_earth_military'),
      'goold, Noom, nahk-wuh-duh, Bahken, Pelkesh, Hahtak, abbidose, Chah-pah-eye, shohl-vuh, shah-ray, nuh-gah-duh, scar-uh, jaf-uh, kree.',
    );
    assert.equal(
      renderSpokenInputText(allLoanwords, 'scholarly_or_native'),
      'goh-uh-oold, Kuh-noom, nahk-wuh-duh, Bahk-en, Pel-kesh, Hah-tahk, abbidose, Chah-pah-eye, shohl-vah, shah-ray, Nah-gah-dah, skah-rah, jah-fah, Kree.',
    );

    assert.equal(
      renderSpokenInputText(
        "Abydos's elders welcomed an Abydonian scout; all Abydonians knew Abydonian's oath before all-SG-leaders briefing.",
        'colloquial_earth_military',
      ),
      "abbidose's elders welcomed an ab-ih-doh-nee-uhn scout; all ab-ih-doh-nee-uhns knew ab-ih-doh-nee-uhn's oath before all S G leaders briefing.",
    );

    // Curly internal apostrophe + apostrophe-safe non-matches + numeric boundary safety
    assert.equal(
      renderSpokenInputText("Check 'Chappa’ai' and Bak'en's guard.", 'scholarly_or_native'),
      "Check 'Chah-pah-eye' and Bahk-en's guard.",
    );
    assert.equal(
      renderSpokenInputText("foo'Goa'uld Kree'bar Abydosian SG-20 1SG-2", 'scholarly_or_native'),
      "foo'Goa'uld Kree'bar Abydosian SG-20 1SG-2",
    );

    // ep00 & Tier 2 glossary expansions + possessives/plurals
    assert.equal(
      renderSpokenInputText(
        "Report to DEVGRU at 0800 hours: Teal'c's Ma'toks and Zat'nik'tels held Chulak's pass against Shak'l's guard near Kasuf's camp. Tek'ma'te over Naquadria.",
        'colloquial_earth_military',
      ),
      "Report to dev-groo at oh eight hundred hours: tee-ulk's Mahtoks and zat-nik-tels held choo-lahk's pass against shack-ul's guard near kah-soof's camp. tek-mah-tay over nah-kwah-dree-uh.",
    );
    assert.equal(
      renderSpokenInputText(
        "Teal'c carried a Ma'tok and Zat'nik'tel from Chulak past Shak'l and Kasuf.",
        'scholarly_or_native',
      ),
      'tee-ulk carried a Mah-tohk and zat-nik-tel from choo-lahk past shack-ul and kah-soof.',
    );
    assert.equal(
      renderSpokenInputText(
        "Ma'tok, Ma'tok's, Ma'toks, Abydos, and Abydos's.",
        'colloquial_earth_military',
      ),
      "Mahtok, Mahtok's, Mahtoks, abbidose, and abbidose's.",
    );
    assert.equal(
      renderSpokenInputText(
        "Ma'tok, Ma'tok's, Ma'toks, Abydos, and Abydos's.",
        'scholarly_or_native',
      ),
      "Mah-tohk, Mah-tohk's, Mah-tohks, abbidose, and abbidose's.",
    );

    assert.throws(
      () => renderSpokenInputText('Test', 'bogus' as 'colloquial_earth_military'),
      /Invalid phoneticRegister/,
    );
  });
});

describe('renderVoiceAsset mocked live execution and API key redaction', () => {
  it('writes OpenAI WAV inside .sg2-vault/drafts/, runs voice QA, and redacts API keys on error', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-voice-live-'));
    try {
      const oaKey = 'sk-secret-openai-voice-999';
      const expectedOpenAiWav = buildTestWavBuffer(24000, 0.75, 4096, 1);

      let capturedOaAuth = '';
      let capturedOaBody = '';
      const oaResult = await renderVoiceAsset({
        provider: 'openai',
        voice: 'cedar',
        text: "Watch the Goa'uld ridge.",
        outName: 'voice/oa_live.wav',
        voiceProfileId: 'vp_mercer',
        rootDir: tmpDir,
        env: { OPENAI_API_KEY: oaKey },
        live: true,
        fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
          const headers = (init?.headers ?? {}) as Record<string, string>;
          capturedOaAuth = headers.Authorization ?? '';
          capturedOaBody = String(init?.body ?? '');
          return new Response(new Uint8Array(expectedOpenAiWav), {
            status: 200,
            headers: { 'Content-Type': 'audio/wav' },
          });
        }) as typeof fetch,
      });

      assert.equal(capturedOaAuth, `Bearer ${oaKey}`);
      assert.equal((JSON.parse(capturedOaBody) as { input: string }).input, 'Watch the goold ridge.');
      assert.equal(oaResult.mode, 'live');
      if (oaResult.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(oaResult.spokenText, 'Watch the goold ridge.');
      assert.equal(oaResult.sha256, computeSha256(expectedOpenAiWav));
      assert.equal(oaResult.qa.sampleRate, 24000);
      assert.equal(oaResult.qa.durationSec, 0.75);
      assert.deepEqual(oaResult.qa.warnings, []);
      assert.deepEqual(fs.readFileSync(oaResult.outputPath), expectedOpenAiWav);

      // Verify HTTP error redaction
      await assert.rejects(
        renderVoiceAsset({
          provider: 'openai',
          voice: 'cedar',
          text: 'Test redaction.',
          outName: 'voice/fail_oa.wav',
          rootDir: tmpDir,
          env: { OPENAI_API_KEY: oaKey },
          live: true,
          fetchImpl: (async () =>
            new Response(`Invalid key ${oaKey}`, { status: 401 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(oaKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('AuditionPlan validation, --plan batch filtering, and CLI arg parsing', () => {
  it('validates audition plans strictly and supports --shootout, --group, --voice-profile, --line, --primary-only, and live execution', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-voice-plan-'));
    try {
      const plan = buildTestAuditionPlan();
      const planFile = path.join(tmpDir, 'tier1.plan.json');
      fs.writeFileSync(planFile, JSON.stringify(plan, null, 2), 'utf8');

      // Shootout shortcut: vp_mercer, vp_boone, vp_talia + --primary-only on openai = 6 takes
      let fetchCalls = 0;
      const shootoutDry = await renderVoiceAuditionPlan({
        planFile,
        shootout: true,
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(fetchCalls, 0);
      assert.equal(shootoutDry.mode, 'dry-run');
      assert.equal(shootoutDry.written, false);
      assert.equal(shootoutDry.provider, 'openai');
      assert.equal(shootoutDry.totalTakes, 6);
      assert.deepEqual(
        [...new Set(shootoutDry.takes.map((t) => t.voiceProfileId))],
        ['vp_mercer', 'vp_boone', 'vp_talia'],
      );
      assert.ok(shootoutDry.takes.every((t) => t.candidateRank === 1));
      assert.ok(shootoutDry.takes.every((t) => t.provider === 'openai'));

      // Group + primaryOnly filter
      const groupRes = await renderVoiceAuditionPlan({
        plan,
        group: 'group1_baritones',
        provider: 'openai',
        primaryOnly: true,
        rootDir: tmpDir,
        env: {},
      });
      assert.equal(groupRes.totalTakes, 4); // 2 chars * 2 lines * 1 rank

      // Voice-profile + line filter (all openai candidates)
      const lineRes = await renderVoiceAuditionPlan({
        plan,
        voiceProfiles: ['vp_sterling'],
        lines: ['sterling_line1'],
        rootDir: tmpDir,
        env: {},
      });
      assert.equal(lineRes.totalTakes, 2); // 1 char * 1 line * 2 openai candidates

      // Mocked live execution for filtered plan
      const oaWav = buildTestWavBuffer(24000, 0.5, 4096, 1);
      const liveBatch = await renderVoiceAuditionPlan({
        plan,
        voiceProfiles: ['vp_talia'],
        lines: ['talia_line1'],
        primaryOnly: true,
        outDir: 'shootout-pilot',
        rootDir: tmpDir,
        env: { OPENAI_API_KEY: 'oa-k' },
        live: true,
        fetchImpl: (async () => new Response(new Uint8Array(oaWav), { status: 200 })) as typeof fetch,
      });

      assert.equal(liveBatch.mode, 'live');
      assert.equal(liveBatch.written, true);
      assert.equal(liveBatch.totalTakes, 1);
      for (const take of liveBatch.takes) {
        if (take.mode !== 'live') throw new Error('Expected live take');
        assert.ok(fs.existsSync(take.outputPath));
        assert.ok(
          take.outputPath.startsWith(path.join(tmpDir, '.sg2-vault', 'drafts', 'shootout-pilot')),
        );
        assert.equal(take.qa.durationSec, 0.5);
        assert.deepEqual(take.qa.warnings, []);
      }

      // Plan validation & extra candidate key tolerance + unsafe outDir rejections
      const transitionPlan = buildTestAuditionPlan() as unknown as {
        characters: Array<{ candidates: Record<string, unknown> }>;
      };
      transitionPlan.characters[0].candidates.legacyExtraProvider = ['ignored'];
      assert.doesNotThrow(() => validateAuditionPlan(transitionPlan));

      const badVoicePlan = buildTestAuditionPlan();
      badVoicePlan.characters[0].candidates.openai = ['not_a_real_openai_voice'];
      assert.throws(() => validateAuditionPlan(badVoicePlan), /Invalid OpenAI voice/);

      const dupVoicePlan = buildTestAuditionPlan();
      dupVoicePlan.characters[0].candidates.openai = ['cedar', 'CEDAR'];
      assert.throws(() => validateAuditionPlan(dupVoicePlan), /contains duplicate voice/);

      const badHygienePlan = buildTestAuditionPlan();
      badHygienePlan.characters[0].lines[0].toneInstruction = `Dry${'\u2014'}clipped`;
      assert.throws(() => validateAuditionPlan(badHygienePlan), /Forbidden likeness/);

      const badActorPlan = buildTestAuditionPlan();
      badActorPlan.characters[0].actorPrompt = 'Voice of Kurt Russell';
      assert.throws(() => validateAuditionPlan(badActorPlan), /Forbidden likeness/);

      await assert.rejects(
        renderVoiceAuditionPlan({
          plan,
          outDir: '../escape',
          rootDir: tmpDir,
          env: {},
        }),
        /Unsafe draft output path/,
      );

      await assert.rejects(
        renderVoiceAuditionPlan({
          plan,
          group: 'nonexistent_group',
          rootDir: tmpDir,
          env: {},
        }),
        /Unknown group/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('parses single-line and --plan CLI arguments and rejects invalid flag combinations', () => {
    const single = parseVoiceRenderCliArgs([
      '--voice',
      'cedar',
      '--text',
      'Hold the perimeter.',
      '--actor-prompt',
      'Measured baritone.',
      '--tone',
      'Calm.',
      '--voice-profile',
      'vp_mercer',
      '--culture',
      'culture_sgc_usaf',
      '--register',
      'colloquial_earth_military',
      '--model',
      'gpt-4o-mini-tts',
      '--out',
      'mercer.wav',
    ]);
    assert.equal(single.mode, 'single');
    assert.equal(single.provider, 'openai');
    assert.equal(single.voice, 'cedar');
    assert.equal(single.live, false);

    const shootoutCli = parseVoiceRenderCliArgs([
      '--plan',
      'docs/voice/tier1.plan.json',
      '--shootout',
      '--out-dir',
      'shootout',
    ]);
    assert.equal(shootoutCli.mode, 'plan');
    assert.equal(shootoutCli.provider, 'openai');
    assert.equal(shootoutCli.primaryOnly, true);
    assert.equal(shootoutCli.shootout, true);
    assert.deepEqual(shootoutCli.voiceProfiles, ['vp_mercer', 'vp_boone', 'vp_talia']);
    assert.equal(shootoutCli.outDir, 'shootout');

    const planWithModel = parseVoiceRenderCliArgs([
      '--plan',
      'p.json',
      '--model',
      'gpt-4o-mini-tts',
    ]);
    assert.equal(planWithModel.mode, 'plan');
    assert.equal(planWithModel.provider, 'openai');
    assert.equal(planWithModel.model, 'gpt-4o-mini-tts');

    assert.throws(
      () =>
        parseVoiceRenderCliArgs([
          '--provider',
          'both',
          '--voice',
          'cedar',
          '--text',
          'Hi',
          '--out',
          'x.wav',
        ]),
      /Invalid provider/,
    );
    assert.throws(
      () =>
        parseVoiceRenderCliArgs([
          '--provider',
          'bogus_provider',
          '--voice',
          'cedar',
          '--text',
          'Hi',
          '--out',
          'x.wav',
        ]),
      /Invalid provider/,
    );
    assert.throws(
      () =>
        parseVoiceRenderCliArgs([
          '--plan',
          'p.json',
          '--shootout',
          '--voice-profile',
          'vp_hale',
        ]),
      /not both/,
    );
    assert.throws(
      () =>
        parseVoiceRenderCliArgs([
          '--voice',
          'cedar',
          '--text',
          'Hi',
          '--out',
          'x.wav',
          '--live',
          '--dry-run',
        ]),
      /not both/,
    );

    const openrouterCli = parseVoiceRenderCliArgs([
      '--provider',
      'openrouter',
      '--voice',
      'cedar',
      '--text',
      'Hold the MALP.',
      '--out',
      'reality-check/A_openrouter_gpt_audio/mercer_cedar.wav',
    ]);
    assert.equal(openrouterCli.provider, 'openrouter');
    assert.equal(openrouterCli.voice, 'cedar');
    assert.equal(openrouterCli.outName, 'reality-check/A_openrouter_gpt_audio/mercer_cedar.wav');

    const elevenlabsCli = parseVoiceRenderCliArgs([
      '--provider',
      'elevenlabs-design',
      '--voice-description',
      'Late-30s American officer with a measured dry baritone.',
      '--text',
      'Keep the MALP moving along the ridge while S-G-two checks the DHD perimeter for Khnum scouts.',
      '--out',
      'reality-check/C_elevenlabs/mercer.mp3',
    ]);
    assert.equal(elevenlabsCli.provider, 'elevenlabs-design');
    assert.equal(elevenlabsCli.voice, undefined);
    assert.equal(
      elevenlabsCli.voiceDescription,
      'Late-30s American officer with a measured dry baritone.',
    );

    const elevenlabsFileFallbackCli = parseVoiceRenderCliArgs([
      '--provider',
      'elevenlabs-design',
      '--voice-description-file',
      'docs/voice/mercer.txt',
      '--text',
      'A'.repeat(120),
      '--out',
      'mercer.mp3',
    ]);
    assert.equal(elevenlabsFileFallbackCli.voiceDescriptionFile, 'docs/voice/mercer.txt');

    const elevenlabsActorFallbackCli = parseVoiceRenderCliArgs([
      '--provider',
      'elevenlabs-design',
      '--actor-prompt',
      'Late-30s American officer with a measured dry baritone.',
      '--text',
      'A'.repeat(120),
      '--out',
      'mercer.mp3',
    ]);
    assert.equal(
      elevenlabsActorFallbackCli.actorPrompt,
      'Late-30s American officer with a measured dry baritone.',
    );

    assert.throws(
      () =>
        parseVoiceRenderCliArgs([
          '--provider',
          'openrouter',
          '--text',
          'Missing voice.',
          '--out',
          'x.wav',
        ]),
      /Missing required --voice/,
    );
    assert.throws(
      () =>
        parseVoiceRenderCliArgs([
          '--provider',
          'elevenlabs-design',
          '--voice-description',
          'Desc one two three four five',
          '--voice-description-file',
          'desc.txt',
          '--text',
          'A'.repeat(120),
          '--out',
          'x.mp3',
        ]),
      /not both/,
    );
    assert.throws(
      () =>
        parseVoiceRenderCliArgs([
          '--provider',
          'openai',
          '--voice',
          'cedar',
          '--voice-description',
          'Desc one two three four five',
          '--text',
          'Hi',
          '--out',
          'x.wav',
        ]),
      /supported only for --provider elevenlabs-design/,
    );
    assert.throws(
      () =>
        parseVoiceRenderCliArgs([
          '--provider',
          'elevenlabs-design',
          '--text',
          'A'.repeat(120),
          '--out',
          'x.mp3',
        ]),
      /Missing required --voice-description, --voice-description-file, or --actor-prompt/,
    );
  });

  it('executes --plan --shootout and --plan --primary-only on docs/voice/tier1-auditions.json via CLI', () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const shootoutStdout = execFileSync(
      process.execPath,
      ['src/assets/render-voice.ts', '--plan', 'docs/voice/tier1-auditions.json', '--shootout'],
      {
        cwd: repoRoot,
        encoding: 'utf8',
      },
    );
    const shootoutJsonStart = shootoutStdout.indexOf('{');
    assert.ok(shootoutJsonStart >= 0, `Expected JSON output from CLI, got: ${shootoutStdout}`);
    const shootoutResult = JSON.parse(shootoutStdout.slice(shootoutJsonStart)) as {
      mode: string;
      written: boolean;
      provider: string;
      totalTakes: number;
      filters: {
        shootout: boolean;
        primaryOnly: boolean;
        voiceProfiles?: string[];
      };
    };
    assert.equal(shootoutResult.mode, 'dry-run');
    assert.equal(shootoutResult.written, false);
    assert.equal(shootoutResult.provider, 'openai');
    assert.equal(shootoutResult.totalTakes, 6);
    assert.equal(shootoutResult.filters.shootout, true);
    assert.equal(shootoutResult.filters.primaryOnly, true);
    assert.deepEqual(shootoutResult.filters.voiceProfiles, ['vp_mercer', 'vp_boone', 'vp_talia']);

    const primaryStdout = execFileSync(
      process.execPath,
      ['src/assets/render-voice.ts', '--plan', 'docs/voice/tier1-auditions.json', '--primary-only'],
      {
        cwd: repoRoot,
        encoding: 'utf8',
      },
    );
    const primaryJsonStart = primaryStdout.indexOf('{');
    assert.ok(primaryJsonStart >= 0, `Expected JSON output from CLI, got: ${primaryStdout}`);
    const primaryResult = JSON.parse(primaryStdout.slice(primaryJsonStart)) as {
      mode: string;
      written: boolean;
      provider: string;
      totalTakes: number;
      filters: {
        primaryOnly: boolean;
      };
    };
    assert.equal(primaryResult.mode, 'dry-run');
    assert.equal(primaryResult.written, false);
    assert.equal(primaryResult.provider, 'openai');
    assert.equal(primaryResult.totalTakes, 14);
    assert.equal(primaryResult.filters.primaryOnly, true);
  });
});

describe('validateEpisodeManifest Tier 1 openaiVoice collision checks', () => {
  it('accepts distinct Tier 1 openaiVoice hints and rejects case-insensitive Tier 1 collisions', () => {
    const validManifest = JSON.parse(JSON.stringify(ep00PrologueManifest)) as EpisodeManifest;
    assert.deepEqual(validateEpisodeManifest(validManifest), []);

    // Tier 2 / recurring_guest is allowed to share or omit without triggering Tier 1 collision
    const guestClone = JSON.parse(JSON.stringify(validManifest)) as EpisodeManifest;
    guestClone.voiceProfiles.vp_guest_test = {
      ...guestClone.voiceProfiles.vp_mercer,
      id: 'vp_guest_test',
      castingTier: 'recurring_guest',
      openaiVoice: 'cedar',
    };
    assert.deepEqual(validateEpisodeManifest(guestClone), []);

    // Tier 1 collision (case-insensitive) must be rejected with exact error string
    const collidingManifest = JSON.parse(JSON.stringify(validManifest)) as EpisodeManifest;
    collidingManifest.voiceProfiles.vp_boone.openaiVoice = 'CEDAR';
    const errors = validateEpisodeManifest(collidingManifest);
    assert.ok(
      errors.includes(
        'voiceProfiles["vp_boone"]: Tier 1 openaiVoice hint "CEDAR" collides with "vp_mercer"',
      ),
      `Expected Tier 1 openaiVoice collision error, got: ${JSON.stringify(errors)}`,
    );
  });

  it('validates Tier 1 elevenlabsVoiceId exact trimmed non-collision and DialogueLineSpec.pacingMode without altering ttsCacheKey', () => {
    const validManifest = JSON.parse(JSON.stringify(ep00PrologueManifest)) as EpisodeManifest;

    // Distinct Tier 1 elevenlabsVoiceId values (including case-distinct exact IDs) pass cleanly
    validManifest.voiceProfiles.vp_mercer.elevenlabsVoiceId = 'ElVoiceMercer01';
    validManifest.voiceProfiles.vp_boone.elevenlabsVoiceId = 'elvoicemercer01';
    // Tier 2 / recurring_guest sharing a Tier 1 ID is permitted without collision
    validManifest.voiceProfiles.vp_guest_el = {
      ...validManifest.voiceProfiles.vp_mercer,
      id: 'vp_guest_el',
      castingTier: 'recurring_guest',
      elevenlabsVoiceId: 'ElVoiceMercer01',
    };

    // Valid pacingMode on a dialogue line passes and does not change ttsCacheKey
    const firstNode = Object.values(validManifest.dialogueGraph.nodes)[0];
    const firstLine = firstNode.lines[0];
    const originalCacheKey = firstLine.ttsCacheKey;
    for (const mode of VALID_PACING_MODES) {
      firstLine.pacingMode = mode;
      assert.equal(
        computeTtsCacheKey(
          firstLine.voiceProfile,
          firstLine.text,
          firstLine.toneInstruction,
          firstLine.audioEffect,
        ),
        originalCacheKey,
      );
      assert.deepEqual(validateEpisodeManifest(validManifest), []);
    }

    // Tier 1 trimmed exact elevenlabsVoiceId collision must be rejected
    const collidingEl = JSON.parse(JSON.stringify(validManifest)) as EpisodeManifest;
    collidingEl.voiceProfiles.vp_boone.elevenlabsVoiceId = ' ElVoiceMercer01 ';
    const elErrors = validateEpisodeManifest(collidingEl);
    assert.ok(
      elErrors.includes(
        'voiceProfiles["vp_boone"]: Tier 1 elevenlabsVoiceId hint " ElVoiceMercer01 " collides with "vp_mercer"',
      ),
      `Expected Tier 1 elevenlabsVoiceId collision error, got: ${JSON.stringify(elErrors)}`,
    );

    // Invalid pacingMode on DialogueLineSpec must be rejected
    const invalidPacingManifest = JSON.parse(JSON.stringify(validManifest)) as EpisodeManifest;
    const badLine = Object.values(invalidPacingManifest.dialogueGraph.nodes)[0].lines[0] as unknown as {
      pacingMode: string;
    };
    badLine.pacingMode = 'frantic';
    const pacingErrors = validateEpisodeManifest(invalidPacingManifest);
    assert.ok(
      pacingErrors.some((e) => e.includes('invalid pacingMode "frantic"')),
      `Expected invalid pacingMode error, got: ${JSON.stringify(pacingErrors)}`,
    );

    badLine.pacingMode = '';
    const emptyPacingErrors = validateEpisodeManifest(invalidPacingManifest);
    assert.ok(
      emptyPacingErrors.some((e) => e.includes('invalid pacingMode ""')),
      `Expected empty pacingMode error, got: ${JSON.stringify(emptyPacingErrors)}`,
    );
  });
});

function buildTestMp3Buffer(frameCount = 24): Buffer {
  // 10-byte ID3v2.3 header + 6-byte tag body (syncsafe = 6)
  const id3 = Buffer.alloc(16);
  id3.write('ID3', 0, 'ascii');
  id3[3] = 3;
  id3[4] = 0;
  id3[5] = 0;
  id3[9] = 6;

  // MPEG 1 Layer III, 128 kbps, 44100 Hz, stereo -> 417 bytes/frame (~0.0261s/frame; 24 frames ~ 0.627s)
  const singleFrame = Buffer.alloc(417);
  singleFrame[0] = 0xff;
  singleFrame[1] = 0xfb;
  singleFrame[2] = 0x90;
  singleFrame[3] = 0x00;

  return Buffer.concat([id3, ...Array.from({ length: frameCount }, () => singleFrame)]);
}

describe('wrapPcm16LeToWav, OpenRouter gpt-audio, and ElevenLabs Voice Design providers', () => {
  it('wraps raw 24kHz mono PCM16 into valid WAV and rejects invalid buffers', () => {
    const rawPcm = buildRawPcm16LeBuffer(24000, 0.5, 4096, 1);
    const wav = wrapPcm16LeToWav(rawPcm, 24000, 1);
    const expected = buildTestWavBuffer(24000, 0.5, 4096, 1);
    assert.deepEqual(wav, expected);

    assert.throws(() => wrapPcm16LeToWav(Buffer.alloc(0)), /empty PCM16/);
    assert.throws(() => wrapPcm16LeToWav(Buffer.from([0x01, 0x02, 0x03])), /blockAlign/);
    assert.throws(() => wrapPcm16LeToWav(rawPcm, 0, 1), /Invalid WAV sampleRate/);
  });

  it('enforces VALID_GPT_AUDIO_VOICES, resolves OpenRouter config, and builds gpt-audio requests', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-or-voice-'));
    try {
      fs.writeFileSync(
        path.join(tmpDir, '.env'),
        ['OPENROUTER_API_KEY=or-dotenv-key', 'OPENROUTER_VOICE_MODEL=openai/gpt-audio-custom'].join(
          '\n',
        ),
        'utf8',
      );
      const cfg = resolveOpenRouterVoiceConfig({ rootDir: tmpDir, env: {}, live: true });
      assert.equal(cfg.model, 'openai/gpt-audio-custom');
      assert.equal(cfg.apiKey, 'or-dotenv-key');

      const defaultCfg = resolveOpenRouterVoiceConfig({ rootDir: tmpDir, env: {} });
      assert.equal(defaultCfg.model, 'openai/gpt-audio-custom');

      const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-or-nokey-'));
      try {
        const bareCfg = resolveOpenRouterVoiceConfig({ rootDir: emptyDir, env: {} });
        assert.equal(bareCfg.model, DEFAULT_OPENROUTER_VOICE_MODEL);
        assert.equal(bareCfg.apiKey, undefined);
        assert.throws(
          () => resolveOpenRouterVoiceConfig({ rootDir: emptyDir, env: {}, live: true }),
          /Missing OPENROUTER_API_KEY/,
        );
      } finally {
        fs.rmSync(emptyDir, { recursive: true, force: true });
      }

      for (const v of VALID_GPT_AUDIO_VOICES) {
        assert.equal(normalizeGptAudioVoice(v.toUpperCase()), v);
      }
      for (const unsupported of ['onyx', 'fable', 'nova', 'Orus']) {
        assert.throws(
          () => normalizeGptAudioVoice(unsupported),
          /Invalid OpenRouter gpt-audio voice.*alloy, ash, ballad, cedar, coral, echo, marin, sage, shimmer, verse/,
        );
      }

      const req = buildOpenRouterVoiceRequest({
        voice: 'CEDAR',
        text: "Hold the MALP and track Khnum's Goa'uld scouts for SG-2.",
        actorPrompt: 'Late-30s special-operations officer with a measured dry baritone.',
        toneInstruction: 'Dry deadpan under pressure.',
        voiceProfileId: 'vp_mercer',
      });
      assert.equal(req.url, OPENROUTER_CHAT_COMPLETIONS_URL);
      assert.equal(req.voice, 'cedar');
      assert.equal(req.spokenText, "Hold the malp and track Noom's goold scouts for S G two.");
      assert.equal(checkVoicePromptHygiene(req.systemPrompt), null);

      const parsedBody = JSON.parse(req.body) as {
        model: string;
        stream: boolean;
        modalities: string[];
        audio: { voice: string; format: string };
        messages: Array<{ role: string; content: string }>;
      };
      assert.equal(parsedBody.model, DEFAULT_OPENROUTER_VOICE_MODEL);
      assert.equal(parsedBody.stream, true);
      assert.deepEqual(parsedBody.modalities, ['text', 'audio']);
      assert.deepEqual(parsedBody.audio, { voice: 'cedar', format: 'pcm16' });
      assert.equal(parsedBody.messages[0].role, 'system');
      assert.match(parsedBody.messages[0].content, /<LINE>\.\.\.<\/LINE> verbatim/);
      assert.match(parsedBody.messages[0].content, /1997 military sci-fi drama/);
      assert.match(parsedBody.messages[0].content, /Character & Delivery Direction:/);
      assert.ok(parsedBody.messages[0].content.includes(DRY_CLOSE_MIC_RULE));
      assert.equal(parsedBody.messages[0].content.includes('Pronunciation ('), false);
      assert.deepEqual(parsedBody.messages[1], {
        role: 'user',
        content: "<LINE>Hold the malp and track Noom's goold scouts for S G two.</LINE>",
      });

      // Dry-run supports nested subdirs under .sg2-vault/drafts/ without network calls
      let fetchCalls = 0;
      const dryRes = await renderVoiceAsset({
        provider: 'openrouter',
        voice: 'cedar',
        text: 'Check the MALP at the DHD.',
        outName: 'reality-check/A_openrouter_gpt_audio/mercer_cedar.wav',
        voiceProfileId: 'vp_mercer',
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(fetchCalls, 0);
      assert.equal(dryRes.mode, 'dry-run');
      assert.equal(dryRes.provider, 'openrouter');
      assert.equal(dryRes.spokenText, 'Check the malp at the D H D.');
      assert.equal(
        dryRes.outputPath,
        path.join(
          tmpDir,
          '.sg2-vault',
          'drafts',
          'reality-check',
          'A_openrouter_gpt_audio',
          'mercer_cedar.wav',
        ),
      );
      assert.equal(fs.existsSync(dryRes.outputPath), false);

      // Traversal rejection on nested --out path
      await assert.rejects(
        renderVoiceAsset({
          provider: 'openrouter',
          voice: 'cedar',
          text: 'Check the MALP.',
          outName: 'reality-check/../escape.wav',
          rootDir: tmpDir,
          env: {},
        }),
        /Unsafe draft output path/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('executes mocked OpenRouter SSE pcm16 -> WAV wrapping, attaches transcript + QA, and redacts OPENROUTER_API_KEY', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-or-live-'));
    try {
      const orKey = 'sk-or-secret-voice-777';
      const rawPcm = buildRawPcm16LeBuffer(24000, 0.5, 4096, 1);
      const expectedWav = wrapPcm16LeToWav(rawPcm, 24000, 1);
      const b64 = rawPcm.toString('base64');
      const mid = Math.floor(b64.length / 2);

      const sseBody = [
        ': openrouter stream init',
        `data: ${JSON.stringify({ choices: [{ delta: { audio: { data: b64.slice(0, mid) } } }] })}`,
        `data: ${JSON.stringify({
          choices: [
            {
              delta: {
                audio: {
                  data: b64.slice(mid),
                  transcript: 'Hold the malp at the gate ramp.',
                },
              },
            },
          ],
        })}`,
        'data: [DONE]',
        '',
      ].join('\n');

      let capturedAuth = '';
      const liveRes = await renderVoiceAsset({
        provider: 'openrouter',
        voice: 'cedar',
        text: 'Hold the MALP at the gate ramp.',
        outName: 'reality-check/B_openrouter_gpt_audio/mercer_cedar.wav',
        actorPrompt: 'Measured dry baritone SGC commander.',
        toneInstruction: 'Casual offhand dryness.',
        voiceProfileId: 'vp_mercer',
        rootDir: tmpDir,
        env: { OPENROUTER_API_KEY: orKey },
        live: true,
        fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
          const headers = (init?.headers ?? {}) as Record<string, string>;
          capturedAuth = headers.Authorization ?? '';
          return new Response(sseBody, {
            status: 200,
            headers: { 'Content-Type': 'text/event-stream' },
          });
        }) as typeof fetch,
      });

      assert.equal(capturedAuth, `Bearer ${orKey}`);
      assert.equal(liveRes.mode, 'live');
      if (liveRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(liveRes.provider, 'openrouter');
      assert.equal(liveRes.spokenText, 'Hold the malp at the gate ramp.');
      assert.equal(liveRes.transcript, 'Hold the malp at the gate ramp.');
      assert.equal(liveRes.sha256, computeSha256(expectedWav));
      assert.equal(liveRes.qa.sampleRate, 24000);
      assert.equal(liveRes.qa.durationSec, 0.5);
      assert.deepEqual(liveRes.qa.warnings, []);
      assert.deepEqual(fs.readFileSync(liveRes.outputPath), expectedWav);

      // Non-SSE JSON fallback
      const jsonLive = await renderVoiceAsset({
        provider: 'openrouter',
        voice: 'echo',
        text: 'Scan the DHD.',
        outName: 'reality-check/B_openrouter_gpt_audio/hale_echo.wav',
        voiceProfileId: 'vp_hale',
        rootDir: tmpDir,
        env: { OPENROUTER_API_KEY: orKey },
        live: true,
        fetchImpl: (async () =>
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    audio: {
                      data: rawPcm.toString('base64'),
                      transcript: 'Scan the D-H-D.',
                    },
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          )) as typeof fetch,
      });
      assert.equal(jsonLive.mode, 'live');
      if (jsonLive.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(jsonLive.transcript, 'Scan the D-H-D.');
      assert.equal(jsonLive.qa.sampleRate, 24000);

      // HTTP & network error redaction
      await assert.rejects(
        renderVoiceAsset({
          provider: 'openrouter',
          voice: 'cedar',
          text: 'Test redaction.',
          outName: 'fail_or.wav',
          rootDir: tmpDir,
          env: { OPENROUTER_API_KEY: orKey },
          live: true,
          fetchImpl: (async () =>
            new Response(`Unauthorized key ${orKey}`, { status: 401 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(orKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('validates ElevenLabs Voice Design requests, supports optional --voice, writes 3 MP3 previews, and redacts ELEVENLABS_API_KEY', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-design-'));
    try {
      fs.writeFileSync(
        path.join(tmpDir, '.env'),
        [
          'ELEVENLABS_API_KEY=el-dotenv-secret-555',
          'ELEVENLABS_VOICE_DESIGN_MODEL=eleven_ttv_v3_custom',
        ].join('\n'),
        'utf8',
      );
      const cfg = resolveElevenLabsVoiceDesignConfig({ rootDir: tmpDir, env: {}, live: true });
      assert.equal(cfg.model, 'eleven_ttv_v3_custom');
      assert.equal(cfg.apiKey, 'el-dotenv-secret-555');

      const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-nokey-'));
      try {
        const bareCfg = resolveElevenLabsVoiceDesignConfig({ rootDir: emptyDir, env: {} });
        assert.equal(bareCfg.model, DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL);
        assert.equal(bareCfg.apiKey, undefined);
        assert.throws(
          () => resolveElevenLabsVoiceDesignConfig({ rootDir: emptyDir, env: {}, live: true }),
          /Missing ELEVENLABS_API_KEY/,
        );
      } finally {
        fs.rmSync(emptyDir, { recursive: true, force: true });
      }

      const validDesc =
        'Late-30s American special-operations commander with a measured dry baritone and casual offhand timing.';
      const longLine =
        "Hold the MALP at the Gate Room ramp, Doc; Khnum's Goa'uld scouts have bigger problems than our Naquadah scanner while SG-2 watches the DHD.";

      // Validation bounds: voiceDescription 20..1000, spokenText 100..1000
      assert.throws(
        () =>
          buildElevenLabsVoiceDesignRequest({
            voiceDescription: 'Too short desc',
            text: longLine,
          }),
        /between 20 and 1000 characters/,
      );
      assert.throws(
        () =>
          buildElevenLabsVoiceDesignRequest({
            voiceDescription: 'A'.repeat(1001),
            text: longLine,
          }),
        /between 20 and 1000 characters/,
      );
      assert.throws(
        () =>
          buildElevenLabsVoiceDesignRequest({
            voiceDescription: validDesc,
            text: 'Too short for ElevenLabs voice design.',
          }),
        /spokenText must be between 100 and 1000 characters/,
      );
      assert.throws(
        () =>
          buildElevenLabsVoiceDesignRequest({
            voiceDescription: validDesc,
            text: 'A'.repeat(1001),
          }),
        /spokenText must be between 100 and 1000 characters/,
      );
      assert.throws(
        () =>
          buildElevenLabsVoiceDesignRequest({
            voiceDescription: 'Dry baritone who sounds like Richard Dean Anderson.',
            text: longLine,
          }),
        /Forbidden likeness/,
      );

      // actorPrompt fallback & spokenText transform with eleven_ttv_v3 omitting quality & guidance_scale by default, and pcm_24000 default
      const elReq = buildElevenLabsVoiceDesignRequest({
        actorPrompt: validDesc,
        text: longLine,
        voiceProfileId: 'vp_mercer',
      });
      assert.equal(elReq.url, `${ELEVENLABS_VOICE_DESIGN_URL}?output_format=pcm_24000`);
      assert.equal(elReq.model, DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL);
      assert.equal(elReq.quality, undefined);
      assert.equal(elReq.guidanceScale, undefined);
      assert.equal(
        elReq.spokenText,
        "Hold the malp at the Gate Room ramp, Doc; Noom's goold scouts have bigger problems than our nahk-wuh-duh scanner while S G two watches the D H D.",
      );
      const elParsedBody = JSON.parse(elReq.body) as Record<string, unknown>;
      assert.deepEqual(elParsedBody, {
        voice_description: validDesc,
        model_id: DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL,
        text: elReq.spokenText,
      });
      assert.equal('quality' in elParsedBody, false);
      assert.equal('guidance_scale' in elParsedBody, false);

      // Explicit guidanceScale on eleven_ttv_v3 includes guidance_scale while omitting quality
      const elGuidedReq = buildElevenLabsVoiceDesignRequest({
        voiceDescription: validDesc,
        text: longLine,
        guidanceScale: 5.5,
      });
      assert.equal(elGuidedReq.quality, undefined);
      assert.equal(elGuidedReq.guidanceScale, 5.5);
      assert.deepEqual(JSON.parse(elGuidedReq.body), {
        voice_description: validDesc,
        model_id: DEFAULT_ELEVENLABS_VOICE_DESIGN_MODEL,
        text: elGuidedReq.spokenText,
        guidance_scale: 5.5,
      });

      // Explicit quality on eleven_ttv_v3 throws model-specific error
      assert.throws(
        () =>
          buildElevenLabsVoiceDesignRequest({
            voiceDescription: validDesc,
            text: longLine,
            quality: 0.8,
          }),
        /--quality is only supported for model eleven_multilingual_ttv_v2, not eleven_ttv_v3/,
      );

      // eleven_multilingual_ttv_v2 defaults quality to 1.0 and honors explicit guidanceScale
      const v2DefaultReq = buildElevenLabsVoiceDesignRequest({
        voiceDescription: validDesc,
        text: longLine,
        model: 'eleven_multilingual_ttv_v2',
      });
      assert.equal(v2DefaultReq.quality, DEFAULT_ELEVENLABS_VOICE_DESIGN_QUALITY);
      assert.equal(v2DefaultReq.guidanceScale, undefined);
      assert.deepEqual(JSON.parse(v2DefaultReq.body), {
        voice_description: validDesc,
        model_id: 'eleven_multilingual_ttv_v2',
        text: v2DefaultReq.spokenText,
        quality: 1.0,
      });

      const v2GuidedReq = buildElevenLabsVoiceDesignRequest({
        voiceDescription: validDesc,
        text: longLine,
        model: 'eleven_multilingual_ttv_v2',
        quality: 0.75,
        guidanceScale: 6.0,
      });
      assert.equal(v2GuidedReq.quality, 0.75);
      assert.equal(v2GuidedReq.guidanceScale, 6.0);
      assert.deepEqual(JSON.parse(v2GuidedReq.body), {
        voice_description: validDesc,
        model_id: 'eleven_multilingual_ttv_v2',
        text: v2GuidedReq.spokenText,
        quality: 0.75,
        guidance_scale: 6.0,
      });

      assert.throws(
        () =>
          buildElevenLabsVoiceDesignRequest({
            voiceDescription: validDesc,
            text: longLine,
            model: 'eleven_multilingual_ttv_v2',
            quality: 1.5,
          }),
        /quality/,
      );
      assert.throws(
        () =>
          buildElevenLabsVoiceDesignRequest({
            voiceDescription: validDesc,
            text: longLine,
            guidanceScale: 101,
          }),
        /guidanceScale/,
      );

      // Dry-run via voiceDescriptionFile with optional --voice omitted
      const descPath = path.join(tmpDir, 'mercer_desc.txt');
      fs.writeFileSync(descPath, validDesc, 'utf8');
      let fetchCalls = 0;
      const dryEl = await renderVoiceAsset({
        provider: 'elevenlabs-design',
        voiceDescriptionFile: 'mercer_desc.txt',
        text: longLine,
        voiceProfileId: 'vp_mercer',
        outName: 'reality-check/C_elevenlabs_design/mercer_design.mp3',
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(fetchCalls, 0);
      assert.equal(dryEl.mode, 'dry-run');
      assert.equal(dryEl.provider, 'elevenlabs-design');
      assert.equal(dryEl.voice, undefined);
      assert.equal(dryEl.spokenText, elReq.spokenText);
      assert.equal(
        dryEl.outputPath,
        path.join(
          tmpDir,
          '.sg2-vault',
          'drafts',
          'reality-check',
          'C_elevenlabs_design',
          'mercer_design_p1.mp3',
        ),
      );

      // Mocked live 3-preview MP3 response
      const elKey = 'el-live-secret-999';
      const mp3Preview1 = buildTestMp3Buffer(24);
      const mp3Preview2 = buildTestMp3Buffer(28);
      const mp3Preview3 = buildTestMp3Buffer(32);

      let capturedXiKey = '';
      const liveEl = await renderVoiceAsset({
        provider: 'elevenlabs-design',
        voiceDescription: validDesc,
        text: longLine,
        voiceProfileId: 'vp_mercer',
        outName: 'reality-check/C_elevenlabs_design/mercer_design.mp3',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        live: true,
        fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
          const headers = (init?.headers ?? {}) as Record<string, string>;
          capturedXiKey = headers['xi-api-key'] ?? '';
          return new Response(
            JSON.stringify({
              previews: [
                {
                  audio_base_64: mp3Preview1.toString('base64'),
                  generated_voice_id: 'gen_voice_01',
                  media_type: 'audio/mpeg',
                  duration_secs: 0.63,
                },
                {
                  audio_base_64: mp3Preview2.toString('base64'),
                  generated_voice_id: 'gen_voice_02',
                  media_type: 'audio/mpeg',
                  duration_secs: 0.73,
                },
                {
                  audio_base_64: mp3Preview3.toString('base64'),
                  generated_voice_id: 'gen_voice_03',
                  media_type: 'audio/mpeg',
                  duration_secs: 0.84,
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }) as typeof fetch,
      });

      assert.equal(capturedXiKey, elKey);
      assert.equal(liveEl.mode, 'live');
      if (liveEl.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(liveEl.provider, 'elevenlabs-design');
      assert.equal(liveEl.voice, undefined);
      assert.equal(liveEl.spokenText, elReq.spokenText);
      assert.ok(Array.isArray(liveEl.previews) && liveEl.previews.length === 3);

      const expectedBuffers = [mp3Preview1, mp3Preview2, mp3Preview3];
      for (let i = 0; i < 3; i += 1) {
        const preview = liveEl.previews[i];
        const expectedBuf = expectedBuffers[i];
        assert.equal(preview.previewIndex, i + 1);
        assert.equal(preview.generatedVoiceId, `gen_voice_0${i + 1}`);
        assert.equal(
          preview.outputPath,
          path.join(
            tmpDir,
            '.sg2-vault',
            'drafts',
            'reality-check',
            'C_elevenlabs_design',
            `mercer_design_p${i + 1}.mp3`,
          ),
        );
        assert.equal(preview.sha256, computeSha256(expectedBuf));
        assert.equal(preview.bytes, expectedBuf.byteLength);
        assert.equal(preview.qa.sampleRate, 44100);
        assert.deepEqual(preview.qa.warnings, []);
        assert.deepEqual(fs.readFileSync(preview.outputPath), expectedBuf);
      }

      // Redact ELEVENLABS_API_KEY on HTTP error
      await assert.rejects(
        renderVoiceAsset({
          provider: 'elevenlabs-design',
          voiceDescription: validDesc,
          text: longLine,
          outName: 'reality-check/C_elevenlabs_design/fail.mp3',
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          live: true,
          fetchImpl: (async () =>
            new Response(`Forbidden xi-api-key ${elKey}`, { status: 403 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 403/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('negotiates ElevenLabs Voice Design pcm_24000 -> .wav wrapping, extension normalization, allowLongPreview WPM QA, and 403/400 fallback', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-negotiate-'));
    try {
      const elKey = 'el-negotiate-secret-111';
      const validDesc =
        'Late-30s American special-operations commander with a measured dry baritone and casual offhand timing.';
      const longLine =
        "Hold the MALP at the Gate Room ramp, Doc; Khnum's Goa'uld scouts have bigger problems than our Naquadah scanner while SG-2 watches the DHD.";

      // 1. pcm_24000 raw PCM16LE -> wrapped to RIFF/WAVE .wav, normalizing .mp3 -> _p1.wav,
      // and allowLongPreview: true suppresses > 8.5s bubble warning on a 9.0s preview while computing spokenWpm
      const rawPcm9s = buildRawPcm16LeBuffer(24000, 9.0, 4096, 1);
      const expectedWav9s = wrapPcm16LeToWav(rawPcm9s, 24000, 1);
      const attemptedUrlsPcm: string[] = [];
      let capturedBodyJson = '';

      const pcmDesignRes = await renderVoiceAsset({
        provider: 'elevenlabs-design',
        voiceDescription: validDesc,
        text: longLine,
        voiceProfileId: 'vp_mercer',
        guidanceScale: 5.5,
        outName: 'design/mercer_preview.mp3',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          attemptedUrlsPcm.push(String(url));
          capturedBodyJson = String(init?.body ?? '');
          return new Response(
            JSON.stringify({
              previews: [
                {
                  audio_base_64: rawPcm9s.toString('base64'),
                  generated_voice_id: 'gen_pcm_01',
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }) as typeof fetch,
      });

      assert.deepEqual(attemptedUrlsPcm, [
        `${ELEVENLABS_VOICE_DESIGN_URL}?output_format=pcm_24000`,
      ]);
      const parsedBody = JSON.parse(capturedBodyJson) as Record<string, unknown>;
      assert.equal('quality' in parsedBody, false);
      assert.equal(parsedBody.guidance_scale, 5.5);

      await assert.rejects(
        renderVoiceAsset({
          provider: 'elevenlabs-design',
          voiceDescription: validDesc,
          text: longLine,
          quality: 0.9,
          outName: 'design/mercer_quality_rejected.mp3',
          rootDir: tmpDir,
          env: {},
        }),
        /--quality is only supported for model eleven_multilingual_ttv_v2, not eleven_ttv_v3/,
      );

      if (pcmDesignRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(pcmDesignRes.outputFormat, 'pcm_24000');
      assert.equal(pcmDesignRes.detectedFormat, 'wav');
      assert.equal(
        pcmDesignRes.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'design', 'mercer_preview_p1.wav'),
      );
      assert.deepEqual(fs.readFileSync(pcmDesignRes.outputPath), expectedWav9s);
      assert.equal(pcmDesignRes.qa.sampleRate, 24000);
      assert.equal(pcmDesignRes.qa.durationSec, 9);
      assert.equal(pcmDesignRes.qa.spokenWpm, 186.7); // 28 spoken tokens / 9s * 60 = 186.7 WPM
      assert.deepEqual(pcmDesignRes.qa.warnings, []); // >8.5s suppressed by allowLongPreview: true

      // 2. HTTP 403/400 fallback: pcm_24000 -> mp3_44100_192 -> mp3_44100_128, normalizing .wav -> _p1.mp3
      const mp3FallbackBuf = buildTestMp3Buffer(24);
      const fallbackUrls: string[] = [];
      const fallbackRes = await renderVoiceAsset({
        provider: 'elevenlabs-design',
        voiceDescription: validDesc,
        text: longLine,
        voiceProfileId: 'vp_mercer',
        outName: 'design/mercer_fallback.wav',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request) => {
          const u = String(url);
          fallbackUrls.push(u);
          if (u.includes('output_format=pcm_24000')) {
            return new Response('Requires paid tier for pcm output_format', { status: 403 });
          }
          if (u.includes('output_format=mp3_44100_192')) {
            return new Response('Subscription plan limit for mp3_44100_192', { status: 400 });
          }
          return new Response(
            JSON.stringify({
              previews: [
                {
                  audio_base_64: mp3FallbackBuf.toString('base64'),
                  generated_voice_id: 'gen_mp3_01',
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }) as typeof fetch,
      });

      assert.deepEqual(
        fallbackUrls,
        ELEVENLABS_FORMAT_TIERS.map((fmt) => `${ELEVENLABS_VOICE_DESIGN_URL}?output_format=${fmt}`),
      );
      if (fallbackRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(fallbackRes.outputFormat, 'mp3_44100_128');
      assert.equal(fallbackRes.detectedFormat, 'mp3');
      assert.equal(
        fallbackRes.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'design', 'mercer_fallback_p1.mp3'),
      );
      assert.deepEqual(fs.readFileSync(fallbackRes.outputPath), mp3FallbackBuf);

      // 3. Explicit outputFormat disables fallback even on 403 mentioning tier/pcm
      const explicitAttempts: string[] = [];
      await assert.rejects(
        renderVoiceAsset({
          provider: 'elevenlabs-design',
          voiceDescription: validDesc,
          text: longLine,
          outputFormat: 'pcm_24000',
          outName: 'design/explicit_fail.wav',
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          live: true,
          fetchImpl: (async (url: string | URL | Request) => {
            explicitAttempts.push(String(url));
            return new Response(`Tier error for pcm ${elKey}`, { status: 403 });
          }) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 403/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );
      assert.equal(explicitAttempts.length, 1);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('supports --provider elevenlabs (eleven_v3) pacing tag injection, format negotiation, WPM QA, and saveElevenLabsDesignedVoice', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-tts-save-'));
    try {
      const elKey = 'el-tts-secret-222';
      fs.writeFileSync(
        path.join(tmpDir, '.env'),
        ['ELEVENLABS_API_KEY=el-env-tts-111', 'ELEVENLABS_TTS_MODEL=eleven_v3_custom'].join('\n'),
        'utf8',
      );
      const cfg = resolveElevenLabsVoiceConfig({ rootDir: tmpDir, env: {}, live: true });
      assert.equal(cfg.model, 'eleven_v3_custom');
      assert.equal(cfg.apiKey, 'el-env-tts-111');

      const bareDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-tts-bare-'));
      try {
        const bareCfg = resolveElevenLabsVoiceConfig({ rootDir: bareDir, env: {} });
        assert.equal(bareCfg.model, DEFAULT_ELEVENLABS_TTS_MODEL);
        assert.equal(bareCfg.apiKey, undefined);
      } finally {
        fs.rmSync(bareDir, { recursive: true, force: true });
      }

      // Spoken-only eleven_v3 pacing tag injection (preserves existing bracketed tags)
      assert.equal(
        applyElevenLabsPacingTag('Move to the ridge.', 'high_octane'),
        '[tense] [rushed] Move to the ridge.',
      );
      assert.equal(
        applyElevenLabsPacingTag('She kept the star map.', 'reflective'),
        '[quietly] She kept the star map.',
      );
      assert.equal(
        applyElevenLabsPacingTag('Check the MALP feed.', 'standard_banter'),
        'Check the MALP feed.',
      );
      assert.equal(
        applyElevenLabsPacingTag('[sighs] Check the MALP feed.', 'high_octane'),
        '[sighs] Check the MALP feed.',
      );
      assert.equal(
        applyElevenLabsPacingTag('[shouting] [rushed] Move to the ridge.', 'high_octane'),
        '[shouting] [rushed] Move to the ridge.',
      );

      // Request builder + dry-run (zero fetch calls, source text untouched; high_octane defaults eleven_v3 stability to 0)
      const sourceText = "Watch Khnum's Goa'uld perimeter and check the MALP.";
      const ttsReq = buildElevenLabsVoiceRequest({
        voice: 'ElVoiceMercer01',
        text: sourceText,
        voiceProfileId: 'vp_mercer',
        pacingMode: 'high_octane',
      });
      assert.equal(
        ttsReq.url,
        `${ELEVENLABS_TEXT_TO_SPEECH_BASE_URL}/ElVoiceMercer01?output_format=pcm_24000`,
      );
      assert.equal(ttsReq.model, DEFAULT_ELEVENLABS_TTS_MODEL);
      assert.equal(ttsReq.stability, 0);
      assert.equal(
        ttsReq.spokenText,
        "[tense] [rushed] Watch Noom's goold perimeter and check the malp.",
      );
      assert.deepEqual(JSON.parse(ttsReq.body), {
        text: "[tense] [rushed] Watch Noom's goold perimeter and check the malp.",
        model_id: DEFAULT_ELEVENLABS_TTS_MODEL,
        voice_settings: { stability: 0 },
      });
      assert.equal(sourceText, "Watch Khnum's Goa'uld perimeter and check the MALP.");

      let dryFetchCalls = 0;
      const dryTts = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceMercer01',
        text: sourceText,
        voiceProfileId: 'vp_mercer',
        pacingMode: 'reflective',
        outName: 'tts/mercer_line.wav',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey, ELEVENLABS_TTS_MODEL: 'eleven_v3' },
        fetchImpl: (async () => {
          dryFetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(dryFetchCalls, 0);
      assert.equal(dryTts.mode, 'dry-run');
      assert.equal(dryTts.provider, 'elevenlabs');
      assert.equal(dryTts.spokenText, "[quietly] Watch Noom's goold perimeter and check the malp.");
      assert.equal(dryTts.pacingMode, 'reflective');

      // Custom non-eleven_v3 model from .env does not receive v3 square-bracket pacing tags
      const customModelDryTts = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceMercer01',
        text: sourceText,
        voiceProfileId: 'vp_mercer',
        pacingMode: 'reflective',
        outName: 'tts/mercer_custom.wav',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
      });
      assert.equal(customModelDryTts.model, 'eleven_v3_custom');
      assert.equal(
        customModelDryTts.spokenText,
        "Watch Noom's goold perimeter and check the malp.",
      );

      // Live TTS with pcm_24000 -> .wav wrapping + extension normalization + WPM QA
      const rawPcm2s = buildRawPcm16LeBuffer(24000, 2.0, 4096, 1);
      const expectedWav2s = wrapPcm16LeToWav(rawPcm2s, 24000, 1);
      let capturedKey = '';
      let capturedBody = '';

      const liveTts = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceMercer01',
        text: sourceText, // 8 words -> 8 / 2.0 * 60 = 240 WPM
        voiceProfileId: 'vp_mercer',
        pacingMode: 'high_octane',
        outName: 'tts/mercer_urgent.mp3',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey, ELEVENLABS_TTS_MODEL: 'eleven_v3' },
        live: true,
        fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
          const headers = (init?.headers ?? {}) as Record<string, string>;
          capturedKey = headers['xi-api-key'] ?? '';
          capturedBody = String(init?.body ?? '');
          return new Response(new Uint8Array(rawPcm2s), { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(capturedKey, elKey);
      assert.deepEqual(JSON.parse(capturedBody), {
        text: "[tense] [rushed] Watch Noom's goold perimeter and check the malp.",
        model_id: 'eleven_v3',
        voice_settings: { stability: 0 },
      });
      if (liveTts.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(liveTts.stability, 0);
      assert.equal(liveTts.provider, 'elevenlabs');
      assert.equal(liveTts.outputFormat, 'pcm_24000');
      assert.equal(liveTts.detectedFormat, 'wav');
      assert.equal(
        liveTts.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'tts', 'mercer_urgent.wav'),
      );
      assert.deepEqual(fs.readFileSync(liveTts.outputPath), expectedWav2s);
      assert.equal(liveTts.qa.spokenWpm, 240);
      assert.deepEqual(liveTts.qa.warnings, []);

      // Live TTS key redaction on error
      await assert.rejects(
        renderVoiceAsset({
          provider: 'elevenlabs',
          voice: 'ElVoiceMercer01',
          text: 'Test redaction.',
          outName: 'tts/fail.wav',
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          live: true,
          fetchImpl: (async () =>
            new Response(`Invalid xi-api-key ${elKey}`, { status: 401 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );

      // saveElevenLabsDesignedVoice dry-run + mocked live + redaction + CLI flags
      let saveFetchCalls = 0;
      const drySave = await saveElevenLabsDesignedVoice({
        generatedVoiceId: 'gen_mercer_01',
        voiceName: 'SG2 Mercer Pilot',
        voiceDescription: 'Measured dry baritone SGC special-operations commander.',
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          saveFetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(saveFetchCalls, 0);
      assert.equal(drySave.mode, 'dry-run');
      assert.equal(drySave.saved, false);
      assert.equal(drySave.endpoint, ELEVENLABS_SAVE_VOICE_URL);

      let saveUrl = '';
      let saveKey = '';
      let saveBody = '';
      const liveSave = await saveElevenLabsDesignedVoice({
        generatedVoiceId: 'gen_mercer_01',
        voiceName: 'SG2 Mercer Pilot',
        voiceDescription: 'Measured dry baritone SGC special-operations commander.',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          saveUrl = String(url);
          const headers = (init?.headers ?? {}) as Record<string, string>;
          saveKey = headers['xi-api-key'] ?? '';
          saveBody = String(init?.body ?? '');
          return new Response(
            JSON.stringify({ voice_id: 'saved_voice_999', name: 'SG2 Mercer Pilot' }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }) as typeof fetch,
      });
      assert.equal(saveUrl, ELEVENLABS_SAVE_VOICE_URL);
      assert.equal(saveKey, elKey);
      assert.deepEqual(JSON.parse(saveBody), {
        voice_name: 'SG2 Mercer Pilot',
        voice_description: 'Measured dry baritone SGC special-operations commander.',
        generated_voice_id: 'gen_mercer_01',
      });
      assert.equal(liveSave.mode, 'live');
      if (liveSave.mode !== 'live') throw new Error('Expected live save result');
      assert.equal(liveSave.saved, true);
      assert.equal(liveSave.voiceId, 'saved_voice_999');
      assert.equal(liveSave.name, 'SG2 Mercer Pilot');

      await assert.rejects(
        saveElevenLabsDesignedVoice({
          generatedVoiceId: 'gen_mercer_01',
          voiceName: 'SG2 Mercer Pilot',
          voiceDescription: 'Measured dry baritone SGC special-operations commander.',
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          live: true,
          fetchImpl: (async () =>
            new Response(`Unauthorized ${elKey}`, { status: 401 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );

      // CLI parsing for elevenlabs, elevenlabs-design --quality/--guidance-scale/--output-format, and --save-voice
      const elCli = parseVoiceRenderCliArgs([
        '--provider',
        'elevenlabs',
        '--voice',
        'ElVoiceMercer01',
        '--text',
        'Hold the gate.',
        '--pacing',
        'high_octane',
        '--output-format',
        'pcm_24000',
        '--out',
        'mercer.wav',
      ]);
      assert.equal(elCli.mode, 'single');
      assert.equal(elCli.provider, 'elevenlabs');
      assert.equal(elCli.voice, 'ElVoiceMercer01');
      assert.equal(elCli.pacingMode, 'high_octane');
      assert.equal(elCli.outputFormat, 'pcm_24000');

      const designCli = parseVoiceRenderCliArgs([
        '--provider',
        'elevenlabs-design',
        '--voice-description',
        'Late-30s American officer with a measured dry baritone.',
        '--quality',
        '0.8',
        '--guidance-scale',
        '6.0',
        '--text',
        'A'.repeat(120),
        '--out',
        'design.wav',
      ]);
      assert.equal(designCli.quality, 0.8);
      assert.equal(designCli.guidanceScale, 6.0);

      const saveCli = parseVoiceRenderCliArgs([
        '--save-voice',
        'gen_mercer_01',
        '--voice-name',
        'SG2 Mercer',
        '--voice-description',
        'Measured dry baritone officer.',
        '--live',
      ]);
      assert.equal(saveCli.mode, 'save-voice');
      assert.equal(saveCli.saveVoiceId, 'gen_mercer_01');
      assert.equal(saveCli.voiceName, 'SG2 Mercer');
      assert.equal(saveCli.voiceDescription, 'Measured dry baritone officer.');
      assert.equal(saveCli.live, true);

      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--save-voice',
            'gen_mercer_01',
            '--voice-description',
            'Desc.',
          ]),
        /Missing required --voice-name/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--save-voice',
            'gen_mercer_01',
            '--voice-name',
            'SG2 Mercer',
          ]),
        /Missing required --voice-description/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'openai',
            '--voice',
            'cedar',
            '--output-format',
            'pcm_24000',
            '--text',
            'Hi',
            '--out',
            'x.wav',
          ]),
        /supported only for --provider elevenlabs or elevenlabs-design/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'elevenlabs',
            '--voice',
            'ElVoiceMercer01',
            '--quality',
            '0.5',
            '--text',
            'Hi',
            '--out',
            'x.wav',
          ]),
        /supported only for --provider elevenlabs-design/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('ElevenLabs alias pronunciation dictionaries, locator wiring, and eleven_v3 stability', () => {
  it('builds clean alias dictionary rules for both registers with zero unverified keys', () => {
    const colloquial = buildSg2PronunciationDictionaryRules('colloquial_earth_military');
    const scholarly = buildSg2PronunciationDictionaryRules('scholarly_or_native');

    assert.equal(colloquial.length, 67);
    assert.equal(scholarly.length, 67);

    for (const rules of [colloquial, scholarly]) {
      for (const rule of rules) {
        const keys = Object.keys(rule).sort();
        assert.equal(rule.type, 'alias');
        assert.deepEqual(keys, ['alias', 'string_to_replace', 'type']);
        assert.equal('alphabet' in rule, false);
        assert.equal('phoneme' in rule, false);
        assert.equal('workspace_access' in rule, false);
        assert.equal('case_sensitive' in rule, false);
        assert.equal('word_boundaries' in rule, false);
      }
    }

    const toMap = (rules: ReturnType<typeof buildSg2PronunciationDictionaryRules>) =>
      new Map(rules.map((r) => [r.string_to_replace, r]));
    const colMap = toMap(colloquial);
    const schMap = toMap(scholarly);

    const sharedExpected: Array<[string, string]> = [
      ['MALPs', 'malps'],
      ['MALP', 'malp'],
      ['CSAR', 'see-sar'],
      ['DHDs', "D H D's"],
      ["DHD's", "D H D's"],
      ['DHD', 'D H D'],
      ["GDO's", "G D O's"],
      ['GDO', 'G D O'],
      ['ROE', 'R O E'],
      ["SGC's", "S G C's"],
      ['SGC', 'S G C'],
      ["SG-2's", "S G two's"],
      ['SG-2', 'S G two'],
      ["SG-1's", "S G one's"],
      ['SG-1', 'S G one'],
      ['all-SG-leaders', 'all S G leaders'],
      ['DEVGRU', 'dev-groo'],
      ['0800 hours', 'oh eight hundred hours'],
    ];
    for (const [term, expectedAlias] of sharedExpected) {
      for (const map of [colMap, schMap]) {
        const rule = map.get(term);
        assert.ok(rule, `Missing shared rule for ${term}`);
        assert.equal(rule.type, 'alias');
        assert.equal(rule.alias, expectedAlias);
      }
    }

    // Possessive / plural alias forms appear before their base forms
    for (const [possessive, base] of [
      ['MALPs', 'MALP'],
      ['DHDs', 'DHD'],
      ["DHD's", 'DHD'],
      ["GDO's", 'GDO'],
      ["SGC's", 'SGC'],
      ["SG-2's", 'SG-2'],
      ["SG-1's", 'SG-1'],
      ["Goa'uld's", "Goa'uld"],
      ["Khnum's", 'Khnum'],
      ["Naquadah's", 'Naquadah'],
      ["Apophis's", 'Apophis'],
      ["Tau'ri's", "Tau'ri"],
      ["Bak'en's", "Bak'en"],
      ["Pel'kesh's", "Pel'kesh"],
      ["Ha'taks", "Ha'tak"],
      ["Ha'tak's", "Ha'tak"],
      ['Abydonians', 'Abydonian'],
      ["Abydonian's", 'Abydonian'],
      ["Abydos's", 'Abydos'],
      ["Chappa'ai's", "Chappa'ai"],
      ["Shol'va's", "Shol'va"],
      ["Sha're's", "Sha're"],
      ["Skaara's", 'Skaara'],
      ["Jaffa's", 'Jaffa'],
      ["Teal'c's", "Teal'c"],
      ["Ma'toks", "Ma'tok"],
      ["Ma'tok's", "Ma'tok"],
      ["Zat'nik'tels", "Zat'nik'tel"],
      ["Chulak's", 'Chulak'],
      ["Shak'l's", "Shak'l"],
      ["Kasuf's", 'Kasuf'],
    ]) {
      const idxPoss = colloquial.findIndex((r) => r.string_to_replace === possessive);
      const idxBase = colloquial.findIndex((r) => r.string_to_replace === base);
      assert.ok(idxPoss >= 0 && idxBase >= 0 && idxPoss < idxBase, `${possessive} should precede ${base}`);
    }

    const registerExpected: Array<[string, string, string]> = [
      ["Goa'uld's", "goold's", "goh-uh-oold's"],
      ["Goa'uld", 'goold', 'goh-uh-oold'],
      ["Khnum's", "Noom's", "kuh-noom's"],
      ['Khnum', 'Noom', 'kuh-noom'],
      ["Naquadah's", "nahk-wuh-duh's", "nahk-wuh-duh's"],
      ['Naquadah', 'nahk-wuh-duh', 'nahk-wuh-duh'],
      ["Apophis's", "uh-pah-fiss's", "uh-pah-fiss's"],
      ['Apophis', 'uh-pah-fiss', 'uh-pah-fiss'],
      ["Tau'ri's", "tao-ree's", "tao-ree's"],
      ["Tau'ri", 'tao-ree', 'tao-ree'],
      ["Bak'en's", "Bah-ken's", "bahk-en's"],
      ["Bak'en", 'Bah-ken', 'bahk-en'],
      ["Pel'kesh's", "pel-kesh's", "pel-kesh's"],
      ["Pel'kesh", 'pel-kesh', 'pel-kesh'],
      ["Ha'taks", 'hah-tahks', 'hah-tahks'],
      ["Ha'tak's", "hah-tahk's", "hah-tahk's"],
      ["Ha'tak", 'hah-tahk', 'hah-tahk'],
      ['Abydonians', 'ab-ih-doh-nee-uhnz', 'ab-ih-doh-nee-uhnz'],
      ["Abydonian's", "ab-ih-doh-nee-uhn's", "ab-ih-doh-nee-uhn's"],
      ['Abydonian', 'ab-ih-doh-nee-uhn', 'ab-ih-doh-nee-uhn'],
      ["Abydos's", "abbidose's", "abbidose's"],
      ['Abydos', 'abbidose', 'abbidose'],
      ["Chappa'ai's", "chah-pah-eye's", "chah-pah-eye's"],
      ["Chappa'ai", 'chah-pah-eye', 'chah-pah-eye'],
      ["Shol'va's", "shohl-vuh's", "shohl-vah's"],
      ["Shol'va", 'shohl-vuh', 'shohl-vah'],
      ["Sha're's", "shah-ray's", "shah-ray's"],
      ["Sha're", 'shah-ray', 'shah-ray'],
      ['Nagada', 'nuh-gah-duh', 'nuh-gah-duh'],
      ["Skaara's", "scar-uh's", "skah-rah's"],
      ['Skaara', 'scar-uh', 'skah-rah'],
      ["Jaffa's", "jaf-uh's", "jah-fah's"],
      ['Jaffa', 'jaf-uh', 'jah-fah'],
      ['Kree', 'kree', 'kree'],
      ["Teal'c's", "tee-ulk's", "tee-ulk's"],
      ["Teal'c", 'tee-ulk', 'tee-ulk'],
      ["Ma'toks", 'mah-tohks', 'mah-tohks'],
      ["Ma'tok's", "mah-tohk's", "mah-tohk's"],
      ["Ma'tok", 'mah-tohk', 'mah-tohk'],
      ["Zat'nik'tels", 'zat-nik-tels', 'zat-nik-tels'],
      ["Zat'nik'tel", 'zat-nik-tel', 'zat-nik-tel'],
      ["Chulak's", "choo-lahk's", "choo-lahk's"],
      ['Chulak', 'choo-lahk', 'choo-lahk'],
      ["Shak'l's", "shack-ul's", "shack-ul's"],
      ["Shak'l", 'shack-ul', 'shack-ul'],
      ["Kasuf's", "kah-soof's", "kah-soof's"],
      ['Kasuf', 'kah-soof', 'kah-soof'],
      ["Tek'ma'te", 'tek-mah-tay', 'tek-mah-tay'],
      ['Naquadria', 'nah-kwah-dree-uh', 'nah-kwah-dree-uh'],
    ];
    for (const [term, colAlias, schAlias] of registerExpected) {
      const colRule = colMap.get(term);
      const schRule = schMap.get(term);
      assert.ok(colRule && colRule.type === 'alias', `Missing colloquial alias for ${term}`);
      assert.ok(schRule && schRule.type === 'alias', `Missing scholarly alias for ${term}`);
      assert.equal(colRule.alias, colAlias);
      assert.equal(schRule.alias, schAlias);
    }

    assert.throws(
      () => buildSg2PronunciationDictionaryRules('bogus' as 'colloquial_earth_military'),
      /Invalid phoneticRegister/,
    );
  });

  it('syncs ElevenLabs dictionaries across dry-run, live in-place update vs creation, API key redaction, and CLI', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-dict-sync-'));
    try {
      let dryFetches = 0;
      const drySync = await syncElevenLabsPronunciationDictionaries({
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          dryFetches += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(dryFetches, 0);
      assert.equal(drySync.mode, 'dry-run');
      assert.equal(drySync.synced, false);
      if (drySync.mode !== 'dry-run') throw new Error('Expected dry-run sync');
      assert.equal(drySync.listEndpoint, ELEVENLABS_DICTIONARIES_URL);
      assert.equal(drySync.createEndpoint, ELEVENLABS_ADD_DICTIONARY_URL);
      assert.equal(
        drySync.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', DEFAULT_ELEVENLABS_DICTIONARIES_PATH),
      );
      assert.equal(fs.existsSync(drySync.outputPath), false);
      assert.equal(drySync.payloads.length, 2);
      assert.equal(drySync.payloads[0].name, 'sg2_colloquial_military');
      assert.equal(drySync.payloads[1].name, 'sg2_scholarly_native');
      assert.equal(drySync.payloads[0].rules.length, 67);
      assert.equal(drySync.payloads[1].rules.length, 67);

      // Live sync: updates active sg2_colloquial_military in place via set-rules, ignores archived sg2_scholarly_native and creates a fresh one
      const elKey = 'el-dict-secret-777';
      const requests: Array<{ method: string; url: string; key: string; body?: string }> = [];
      const liveSync = await syncElevenLabsPronunciationDictionaries({
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          const method = init?.method ?? 'GET';
          const headers = (init?.headers ?? {}) as Record<string, string>;
          const reqUrl = String(url);
          requests.push({
            method,
            url: reqUrl,
            key: headers['xi-api-key'] ?? '',
            ...(init?.body !== undefined ? { body: String(init.body) } : {}),
          });

          if (method === 'GET') {
            return new Response(
              JSON.stringify({
                pronunciation_dictionaries: [
                  {
                    id: 'dict_col_existing',
                    latest_version_id: 'ver_col_existing',
                    name: 'sg2_colloquial_military',
                    archived_time_unix: null,
                  },
                  {
                    id: 'dict_sch_archived',
                    latest_version_id: 'ver_sch_archived',
                    name: 'sg2_scholarly_native',
                    archived_time_unix: 1710000000,
                  },
                ],
                has_more: false,
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            );
          }

          if (reqUrl.endsWith('/set-rules')) {
            return new Response(
              JSON.stringify({
                id: 'dict_col_existing',
                version_id: 'ver_col_updated',
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            );
          }

          return new Response(
            JSON.stringify({
              id: 'dict_sch_created',
              version_id: 'ver_sch_created',
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }) as typeof fetch,
      });

      assert.equal(requests.length, 3);
      assert.equal(requests[0].method, 'GET');
      assert.equal(requests[0].url, ELEVENLABS_DICTIONARIES_URL);
      assert.equal(requests[0].key, elKey);
      assert.equal(requests[1].method, 'POST');
      assert.equal(requests[1].url, `${ELEVENLABS_DICTIONARIES_URL}/dict_col_existing/set-rules`);
      assert.equal(requests[1].key, elKey);
      const setRulesBody = JSON.parse(requests[1].body ?? '{}') as { rules: unknown[] };
      assert.deepEqual(Object.keys(setRulesBody), ['rules']);
      assert.equal(setRulesBody.rules.length, 67);
      assert.deepEqual(setRulesBody.rules, buildSg2PronunciationDictionaryRules('colloquial_earth_military'));

      assert.equal(requests[2].method, 'POST');
      assert.equal(requests[2].url, ELEVENLABS_ADD_DICTIONARY_URL);
      assert.equal(requests[2].key, elKey);
      const postedBody = JSON.parse(requests[2].body ?? '{}') as {
        name: string;
        description: string;
        rules: unknown[];
      };
      assert.equal(postedBody.name, 'sg2_scholarly_native');
      assert.equal(postedBody.rules.length, 67);

      assert.equal(liveSync.mode, 'live');
      assert.equal(liveSync.synced, true);
      if (liveSync.mode !== 'live') throw new Error('Expected live sync');
      assert.deepEqual(liveSync.actions, {
        colloquial_earth_military: 'updated',
        scholarly_or_native: 'created',
      });
      const expectedRegistry = {
        colloquial_earth_military: {
          pronunciation_dictionary_id: 'dict_col_existing',
          version_id: 'ver_col_updated',
          name: 'sg2_colloquial_military',
        },
        scholarly_or_native: {
          pronunciation_dictionary_id: 'dict_sch_created',
          version_id: 'ver_sch_created',
          name: 'sg2_scholarly_native',
        },
      };
      assert.deepEqual(liveSync.dictionaries, expectedRegistry);
      assert.deepEqual(
        JSON.parse(fs.readFileSync(liveSync.outputPath, 'utf8')),
        expectedRegistry,
      );

      // In-place update when both non-archived entries exist (POST set-rules for both)
      const updateRequests: Array<{ method: string; url: string; body?: string }> = [];
      const updateSync = await syncElevenLabsPronunciationDictionaries({
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          const method = init?.method ?? 'GET';
          const reqUrl = String(url);
          updateRequests.push({
            method,
            url: reqUrl,
            ...(init?.body !== undefined ? { body: String(init.body) } : {}),
          });
          if (method === 'GET') {
            return new Response(
              JSON.stringify({
                pronunciation_dictionaries: [
                  {
                    id: 'dict_col_1',
                    latest_version_id: 'ver_col_1',
                    name: 'sg2_colloquial_military',
                  },
                  {
                    id: 'dict_sch_1',
                    latest_version_id: 'ver_sch_1',
                    name: 'sg2_scholarly_native',
                  },
                ],
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            );
          }
          if (reqUrl.includes('dict_col_1')) {
            return new Response(
              JSON.stringify({ id: 'dict_col_1', version_id: 'ver_col_2' }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            );
          }
          return new Response(
            JSON.stringify({ id: 'dict_sch_1', version_id: 'ver_sch_2' }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }) as typeof fetch,
      });
      assert.deepEqual(
        updateRequests.map((r) => `${r.method} ${r.url}`),
        [
          `GET ${ELEVENLABS_DICTIONARIES_URL}`,
          `POST ${ELEVENLABS_DICTIONARIES_URL}/dict_col_1/set-rules`,
          `POST ${ELEVENLABS_DICTIONARIES_URL}/dict_sch_1/set-rules`,
        ],
      );
      assert.deepEqual(
        JSON.parse(updateRequests[1].body ?? '{}'),
        { rules: buildSg2PronunciationDictionaryRules('colloquial_earth_military') },
      );
      assert.deepEqual(
        JSON.parse(updateRequests[2].body ?? '{}'),
        { rules: buildSg2PronunciationDictionaryRules('scholarly_or_native') },
      );
      if (updateSync.mode !== 'live') throw new Error('Expected live update sync');
      assert.deepEqual(updateSync.actions, {
        colloquial_earth_military: 'updated',
        scholarly_or_native: 'updated',
      });
      assert.equal(updateSync.dictionaries.colloquial_earth_military.version_id, 'ver_col_2');
      assert.equal(updateSync.dictionaries.scholarly_or_native.version_id, 'ver_sch_2');

      // Redacts ELEVENLABS_API_KEY on GET, POST set-rules, and POST create errors
      await assert.rejects(
        syncElevenLabsPronunciationDictionaries({
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          live: true,
          fetchImpl: (async () =>
            new Response(`Forbidden ${elKey}`, { status: 403 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 403/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );

      await assert.rejects(
        syncElevenLabsPronunciationDictionaries({
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          live: true,
          fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
            if ((init?.method ?? 'GET') === 'GET') {
              return new Response(
                JSON.stringify({
                  pronunciation_dictionaries: [
                    {
                      id: 'dict_col_err',
                      latest_version_id: 'ver_col_err',
                      name: 'sg2_colloquial_military',
                    },
                  ],
                }),
                { status: 200, headers: { 'Content-Type': 'application/json' } },
              );
            }
            return new Response(`Bad set-rules key ${elKey}`, { status: 401 });
          }) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );

      await assert.rejects(
        syncElevenLabsPronunciationDictionaries({
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          live: true,
          fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
            if ((init?.method ?? 'GET') === 'GET') {
              return new Response(JSON.stringify({ pronunciation_dictionaries: [] }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
              });
            }
            return new Response(`Bad key ${elKey}`, { status: 401 });
          }) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );

      // CLI --sync-dictionaries dry-run execution
      const repoRoot = path.resolve(import.meta.dirname, '..');
      const syncStdout = execFileSync(
        process.execPath,
        ['src/assets/render-voice.ts', '--sync-dictionaries'],
        { cwd: repoRoot, encoding: 'utf8' },
      );
      const syncJson = JSON.parse(syncStdout.slice(syncStdout.indexOf('{'))) as {
        mode: string;
        synced: boolean;
        payloads: Array<{ name: string }>;
      };
      assert.equal(syncJson.mode, 'dry-run');
      assert.equal(syncJson.synced, false);
      assert.deepEqual(
        syncJson.payloads.map((p) => p.name),
        ['sg2_colloquial_military', 'sg2_scholarly_native'],
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('wires pronunciation_dictionary_locators without respelling, supports auto-discovery + --no-dictionary, and enforces eleven_v3 stability', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-locators-'));
    try {
      const canonLine = "Check Khnum's Goa'uld Naquadah crate, sync GDO, and move SG-2 with the MALP.";
      const explicitLocators = [
        { pronunciation_dictionary_id: 'dict_sg2_col', version_id: 'ver_sg2_col' },
      ];

      // 1. WITH pronunciation_dictionary_locators: clean canon text intact + pacing tag + locators + high_octane stability=0 in JSON body
      const withDictReq = buildElevenLabsVoiceRequest({
        voice: 'ElVoiceMercer01',
        text: canonLine,
        voiceProfileId: 'vp_mercer',
        pacingMode: 'high_octane',
        pronunciationDictionaryLocators: explicitLocators,
      });
      assert.equal(withDictReq.baseSpokenText, canonLine);
      assert.equal(withDictReq.spokenText, `[tense] [rushed] ${canonLine}`);
      assert.equal(withDictReq.stability, 0);
      assert.deepEqual(JSON.parse(withDictReq.body), {
        text: `[tense] [rushed] ${canonLine}`,
        model_id: DEFAULT_ELEVENLABS_TTS_MODEL,
        pronunciation_dictionary_locators: explicitLocators,
        voice_settings: { stability: 0 },
      });

      // 2. WITHOUT dictionary locators (omitted or []): renderSpokenInputText fallback runs and locators omitted
      const noDictReq = buildElevenLabsVoiceRequest({
        voice: 'ElVoiceMercer01',
        text: canonLine,
        voiceProfileId: 'vp_mercer',
        pacingMode: 'high_octane',
        pronunciationDictionaryLocators: [],
      });
      assert.equal(
        noDictReq.spokenText,
        "[tense] [rushed] Check Noom's goold nahk-wuh-duh crate, sync G D O, and move S G two with the malp.",
      );
      const noDictBody = JSON.parse(noDictReq.body) as Record<string, unknown>;
      assert.equal('pronunciation_dictionary_locators' in noDictBody, false);
      assert.deepEqual(noDictBody.voice_settings, { stability: 0 });

      // Explicit stability overrides high_octane default; standard_banter & reflective omit voice_settings by default
      const highOctaneOverride = buildElevenLabsVoiceRequest({
        voice: 'ElVoiceMercer01',
        text: canonLine,
        voiceProfileId: 'vp_mercer',
        pacingMode: 'high_octane',
        stability: 0.5,
      });
      assert.equal(highOctaneOverride.stability, 0.5);
      assert.deepEqual(
        (JSON.parse(highOctaneOverride.body) as { voice_settings?: unknown }).voice_settings,
        { stability: 0.5 },
      );

      for (const defaultMode of ['standard_banter', 'reflective'] as const) {
        const nonUrgentReq = buildElevenLabsVoiceRequest({
          voice: 'ElVoiceMercer01',
          text: 'Hold the ridge.',
          pacingMode: defaultMode,
        });
        assert.equal(nonUrgentReq.stability, undefined);
        assert.equal('voice_settings' in JSON.parse(nonUrgentReq.body), false);
      }

      const v2HighOctane = buildElevenLabsVoiceRequest({
        voice: 'ElVoiceMercer01',
        text: 'Hold the ridge.',
        model: 'eleven_multilingual_v2',
        pacingMode: 'high_octane',
      });
      assert.equal(v2HighOctane.stability, undefined);
      assert.equal('voice_settings' in JSON.parse(v2HighOctane.body), false);

      // 3. Auto-discovery from .sg2-vault/drafts/elevenlabs-dictionaries.json + --no-dictionary + --dict-id/--dict-version
      const draftsDir = path.join(tmpDir, '.sg2-vault', 'drafts');
      fs.mkdirSync(draftsDir, { recursive: true });
      fs.writeFileSync(
        path.join(draftsDir, DEFAULT_ELEVENLABS_DICTIONARIES_PATH),
        JSON.stringify({
          colloquial_earth_military: {
            pronunciation_dictionary_id: 'dict_auto_col',
            version_id: 'ver_auto_col',
            name: 'sg2_colloquial_military',
          },
          scholarly_or_native: {
            pronunciation_dictionary_id: 'dict_auto_sch',
            version_id: 'ver_auto_sch',
            name: 'sg2_scholarly_native',
          },
        }),
        'utf8',
      );

      const autoMercer = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceMercer01',
        text: canonLine,
        voiceProfileId: 'vp_mercer',
        outName: 'tts/auto_mercer.wav',
        rootDir: tmpDir,
        env: {},
      });
      assert.equal(autoMercer.spokenText, canonLine);
      assert.deepEqual(autoMercer.pronunciationDictionaryLocators, [
        { pronunciation_dictionary_id: 'dict_auto_col', version_id: 'ver_auto_col' },
      ]);

      const autoTalia = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceTalia01',
        text: canonLine,
        voiceProfileId: 'vp_talia',
        pacingMode: 'reflective',
        outName: 'tts/auto_talia.wav',
        rootDir: tmpDir,
        env: {},
      });
      assert.equal(autoTalia.spokenText, `[quietly] ${canonLine}`);
      assert.deepEqual(autoTalia.pronunciationDictionaryLocators, [
        { pronunciation_dictionary_id: 'dict_auto_sch', version_id: 'ver_auto_sch' },
      ]);

      const disabledAuto = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceMercer01',
        text: canonLine,
        voiceProfileId: 'vp_mercer',
        noDictionary: true,
        outName: 'tts/no_dict.wav',
        rootDir: tmpDir,
        env: {},
      });
      assert.equal(
        disabledAuto.spokenText,
        "Check Noom's goold nahk-wuh-duh crate, sync G D O, and move S G two with the malp.",
      );
      assert.equal(disabledAuto.pronunciationDictionaryLocators, undefined);

      // Live render with explicit dictId/dictVersion + discrete stability=0 verifies JSON payload sent on the wire
      const rawPcm = buildRawPcm16LeBuffer(24000, 3.0, 4096, 1);
      let capturedWireBody = '';
      const liveWithDictAndStability = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceMercer01',
        text: canonLine,
        voiceProfileId: 'vp_mercer',
        dictId: 'dict_explicit_99',
        dictVersion: 'ver_explicit_99',
        stability: 0,
        outName: 'tts/explicit_dict.wav',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: 'el-secret-loc' },
        live: true,
        fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
          capturedWireBody = String(init?.body ?? '');
          return new Response(new Uint8Array(rawPcm), { status: 200 });
        }) as typeof fetch,
      });
      assert.deepEqual(JSON.parse(capturedWireBody), {
        text: canonLine,
        model_id: 'eleven_v3',
        pronunciation_dictionary_locators: [
          { pronunciation_dictionary_id: 'dict_explicit_99', version_id: 'ver_explicit_99' },
        ],
        voice_settings: { stability: 0 },
      });
      assert.equal(liveWithDictAndStability.stability, 0);

      // 4. Discrete eleven_v3 stability validation (0, 0.5, 1 accepted; 0.3 rejected on eleven_v3, allowed on eleven_multilingual_v2)
      for (const s of VALID_ELEVENLABS_V3_STABILITIES) {
        const req = buildElevenLabsVoiceRequest({
          voice: 'ElVoiceMercer01',
          text: 'Hold the ridge.',
          stability: s,
        });
        assert.equal(req.stability, s);
        assert.deepEqual((JSON.parse(req.body) as { voice_settings?: unknown }).voice_settings, {
          stability: s,
        });
      }

      assert.throws(
        () =>
          buildElevenLabsVoiceRequest({
            voice: 'ElVoiceMercer01',
            text: 'Hold the ridge.',
            stability: 0.3,
          }),
        /eleven_v3 stability "0\.3".*0, 0\.5, 1/,
      );
      await assert.rejects(
        renderVoiceAsset({
          provider: 'elevenlabs',
          voice: 'ElVoiceMercer01',
          text: 'Hold the ridge.',
          stability: 0.3,
          outName: 'tts/bad_stability.wav',
          rootDir: tmpDir,
          env: {},
        }),
        /eleven_v3 stability "0\.3"/,
      );

      const v2Continuous = buildElevenLabsVoiceRequest({
        voice: 'ElVoiceMercer01',
        text: 'Hold the ridge.',
        model: 'eleven_multilingual_v2',
        stability: 0.3,
      });
      assert.deepEqual(
        (JSON.parse(v2Continuous.body) as { voice_settings?: unknown }).voice_settings,
        { stability: 0.3 },
      );

      // 5. CLI flag parsing for --sync-dictionaries, --dict-id/--dict-version, --no-dictionary, and --stability
      const syncCli = parseVoiceRenderCliArgs(['--sync-dictionaries', '--live']);
      assert.equal(syncCli.mode, 'sync-dictionaries');
      assert.equal(syncCli.provider, 'elevenlabs');
      assert.equal(syncCli.live, true);

      const dictCli = parseVoiceRenderCliArgs([
        '--provider',
        'elevenlabs',
        '--voice',
        'ElVoiceMercer01',
        '--text',
        canonLine,
        '--dict-id',
        'dict_1',
        '--dict-version',
        'ver_1',
        '--stability',
        '0.5',
        '--out',
        'mercer.wav',
      ]);
      assert.equal(dictCli.dictId, 'dict_1');
      assert.equal(dictCli.dictVersion, 'ver_1');
      assert.equal(dictCli.stability, 0.5);

      const noDictCli = parseVoiceRenderCliArgs([
        '--provider',
        'elevenlabs',
        '--voice',
        'ElVoiceMercer01',
        '--text',
        canonLine,
        '--no-dictionary',
        '--stability',
        '0',
        '--out',
        'mercer.wav',
      ]);
      assert.equal(noDictCli.noDictionary, true);
      assert.equal(noDictCli.stability, 0);

      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'elevenlabs',
            '--voice',
            'ElVoiceMercer01',
            '--text',
            'Hold.',
            '--stability',
            '0.3',
            '--out',
            'x.wav',
          ]),
        /eleven_v3 stability "0\.3"/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'elevenlabs',
            '--voice',
            'ElVoiceMercer01',
            '--text',
            'Hold.',
            '--dict-id',
            'dict_1',
            '--out',
            'x.wav',
          ]),
        /Specify both --dict-id and --dict-version together/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'elevenlabs',
            '--voice',
            'ElVoiceMercer01',
            '--text',
            'Hold.',
            '--no-dictionary',
            '--dict-id',
            'dict_1',
            '--dict-version',
            'ver_1',
            '--out',
            'x.wav',
          ]),
        /not both/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'openai',
            '--voice',
            'cedar',
            '--text',
            'Hold.',
            '--stability',
            '0.5',
            '--out',
            'x.wav',
          ]),
        /supported only for --provider elevenlabs/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'openai',
            '--voice',
            'cedar',
            '--text',
            'Hold.',
            '--no-dictionary',
            '--out',
            'x.wav',
          ]),
        /supported only for --provider elevenlabs/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('supports deleteElevenLabsVoice across dry-run, mocked live DELETE, key redaction, and CLI --delete-voice', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-delete-voice-'));
    try {
      const elKey = 'el-delete-secret-888';

      await assert.rejects(
        deleteElevenLabsVoice({ voiceId: '   ', rootDir: tmpDir, env: {} }),
        /voiceId must be a non-empty string/,
      );

      let dryFetchCalls = 0;
      const dryDel = await deleteElevenLabsVoice({
        voiceId: ' VoiceToDelete/1 ',
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          dryFetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(dryFetchCalls, 0);
      assert.deepEqual(dryDel, {
        mode: 'dry-run',
        deleted: false,
        provider: 'elevenlabs',
        endpoint: `${ELEVENLABS_VOICES_BASE_URL}/VoiceToDelete%2F1`,
        voiceId: 'VoiceToDelete/1',
      });

      await assert.rejects(
        deleteElevenLabsVoice({
          voiceId: 'VoiceToDelete01',
          live: true,
          rootDir: tmpDir,
          env: {},
        }),
        /Missing ELEVENLABS_API_KEY/,
      );

      let capturedMethod = '';
      let capturedUrl = '';
      let capturedHeaders: Record<string, string> = {};
      const liveDel = await deleteElevenLabsVoice({
        voiceId: 'VoiceToDelete01',
        live: true,
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          capturedMethod = init?.method ?? '';
          capturedUrl = String(url);
          capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
          return new Response(JSON.stringify({ status: 'ok' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }) as typeof fetch,
      });
      assert.equal(capturedMethod, 'DELETE');
      assert.equal(capturedUrl, `${ELEVENLABS_VOICES_BASE_URL}/VoiceToDelete01`);
      assert.equal(capturedHeaders['xi-api-key'], elKey);
      assert.equal(capturedHeaders.Accept, 'application/json');
      assert.deepEqual(liveDel, {
        mode: 'live',
        deleted: true,
        provider: 'elevenlabs',
        endpoint: `${ELEVENLABS_VOICES_BASE_URL}/VoiceToDelete01`,
        voiceId: 'VoiceToDelete01',
        status: 'ok',
      });

      // Defaults status to 'ok' when response JSON is empty or lacks a string status
      const emptyLiveDel = await deleteElevenLabsVoice({
        voiceId: 'VoiceToDelete02',
        live: true,
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        fetchImpl: (async () => new Response(null, { status: 204 })) as typeof fetch,
      });
      if (emptyLiveDel.mode !== 'live') throw new Error('Expected live delete result');
      assert.equal(emptyLiveDel.status, 'ok');

      const noStatusLiveDel = await deleteElevenLabsVoice({
        voiceId: 'VoiceToDelete03',
        live: true,
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        fetchImpl: (async () => new Response('{}', { status: 200 })) as typeof fetch,
      });
      if (noStatusLiveDel.mode !== 'live') throw new Error('Expected live delete result');
      assert.equal(noStatusLiveDel.status, 'ok');

      // HTTP error redacts ELEVENLABS_API_KEY
      await assert.rejects(
        deleteElevenLabsVoice({
          voiceId: 'VoiceToDelete01',
          live: true,
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          fetchImpl: (async () =>
            new Response(`Forbidden ${elKey}`, { status: 403 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 403/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );

      // CLI --delete-voice parsing and mutual exclusion
      const delCli = parseVoiceRenderCliArgs(['--delete-voice', ' VoiceToDelete01 ', '--live']);
      assert.equal(delCli.mode, 'delete-voice');
      assert.equal(delCli.provider, 'elevenlabs');
      assert.equal(delCli.deleteVoiceId, 'VoiceToDelete01');
      assert.equal(delCli.live, true);

      for (const badArgs of [
        ['--delete-voice', '   '],
        ['--delete-voice', 'v1', '--save-voice', 'g1', '--voice-name', 'N', '--voice-description', 'D'],
        ['--delete-voice', 'v1', '--sync-dictionaries'],
        ['--delete-voice', 'v1', '--plan', 'audition.plan.json'],
        ['--delete-voice', 'v1', '--text', 'Hold the gate.'],
        ['--delete-voice', 'v1', '--provider', 'openai'],
      ]) {
        assert.throws(() => parseVoiceRenderCliArgs(badArgs));
      }

      // CLI --delete-voice dry-run execution
      const repoRoot = path.resolve(import.meta.dirname, '..');
      const delStdout = execFileSync(
        process.execPath,
        ['src/assets/render-voice.ts', '--delete-voice', 'VoiceToDelete01'],
        { cwd: repoRoot, encoding: 'utf8' },
      );
      assert.match(delStdout, /DRY-RUN delete-voice/);
      const delJson = JSON.parse(delStdout.slice(delStdout.indexOf('{'))) as {
        mode: string;
        deleted: boolean;
        voiceId: string;
        endpoint: string;
      };
      assert.equal(delJson.mode, 'dry-run');
      assert.equal(delJson.deleted, false);
      assert.equal(delJson.voiceId, 'VoiceToDelete01');
      assert.equal(delJson.endpoint, `${ELEVENLABS_VOICES_BASE_URL}/VoiceToDelete01`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('Episode manifest batch synthesis (--episode) and --skip-existing resume', () => {
  it('parses --episode and --skip-existing CLI args, defaults to elevenlabs, and rejects invalid combinations', () => {
    const defaultEpisode = parseVoiceRenderCliArgs(['--episode', ' ep00 ']);
    assert.equal(defaultEpisode.mode, 'episode');
    assert.equal(defaultEpisode.episode, 'ep00');
    assert.equal(defaultEpisode.provider, 'elevenlabs');
    assert.equal(defaultEpisode.skipExisting, false);
    assert.equal(defaultEpisode.live, false);

    const filteredEpisode = parseVoiceRenderCliArgs([
      '--episode',
      'ep00',
      '--provider',
      'openai',
      '--voice-profile',
      'vp_mercer,vp_boone',
      '--voice-profile',
      'vp_hammond',
      '--line',
      'ep00_l001,ep00_l002',
      '--out-dir',
      'custom-ep00',
      '--skip-existing',
      '--model',
      'gpt-4o-mini-tts',
      '--live',
    ]);
    assert.equal(filteredEpisode.mode, 'episode');
    assert.equal(filteredEpisode.provider, 'openai');
    assert.deepEqual(filteredEpisode.voiceProfiles, ['vp_mercer', 'vp_boone', 'vp_hammond']);
    assert.deepEqual(filteredEpisode.lines, ['ep00_l001', 'ep00_l002']);
    assert.equal(filteredEpisode.outDir, 'custom-ep00');
    assert.equal(filteredEpisode.skipExisting, true);
    assert.equal(filteredEpisode.model, 'gpt-4o-mini-tts');
    assert.equal(filteredEpisode.live, true);

    const elEpisodeOptions = parseVoiceRenderCliArgs([
      '--episode',
      'dist/episodes/ep00-manifest.json',
      '--output-format',
      'mp3_44100_192',
      '--dict-id',
      'dict_1',
      '--dict-version',
      'ver_1',
      '--stability',
      '0.5',
    ]);
    assert.equal(elEpisodeOptions.mode, 'episode');
    assert.equal(elEpisodeOptions.provider, 'elevenlabs');
    assert.equal(elEpisodeOptions.outputFormat, 'mp3_44100_192');
    assert.equal(elEpisodeOptions.dictId, 'dict_1');
    assert.equal(elEpisodeOptions.dictVersion, 'ver_1');
    assert.equal(elEpisodeOptions.stability, 0.5);

    const openrouterEpisode = parseVoiceRenderCliArgs([
      '--episode',
      'ep00',
      '--provider',
      'openrouter',
    ]);
    assert.equal(openrouterEpisode.provider, 'openrouter');

    for (const [badArgs, expectedPattern] of [
      [['--episode', '   '], /Invalid --episode/],
      [['--episode', 'ep00', '--provider', 'elevenlabs-design'], /supports --provider elevenlabs, openai, or openrouter only/],
      [['--episode', 'ep00', '--plan', 'audition.plan.json'], /Specify only one of/],
      [['--episode', 'ep00', '--save-voice', 'g1', '--voice-name', 'N', '--voice-description', 'D'], /Specify only one of/],
      [['--episode', 'ep00', '--delete-voice', 'v1'], /Specify only one of/],
      [['--episode', 'ep00', '--sync-dictionaries'], /Specify only one of/],
      [['--episode', 'ep00', '--text', 'Hold the gate.'], /cannot be combined with --episode/],
      [['--episode', 'ep00', '--out', 'ep00_l001.wav'], /cannot be combined with --episode/],
      [['--episode', 'ep00', '--voice', 'cedar'], /cannot be combined with --episode/],
      [['--episode', 'ep00', '--pacing', 'high_octane'], /cannot be combined with --episode/],
      [['--episode', 'ep00', '--group', 'group1_baritones'], /cannot be combined with --episode/],
      [['--episode', 'ep00', '--shootout'], /cannot be combined with --episode/],
      [['--episode', 'ep00', '--primary-only'], /cannot be combined with --episode/],
      [['--episode', 'ep00', '--provider', 'openai', '--stability', '0.5'], /supported only for --provider elevenlabs/],
      [['--episode', 'ep00', '--provider', 'openai', '--no-dictionary'], /supported only for --provider elevenlabs/],
      [['--episode', 'ep00', '--provider', 'openai', '--output-format', 'mp3_44100_192'], /supported only for --provider elevenlabs/],
      [['--voice', 'cedar', '--text', 'Hi.', '--out', 'x.wav', '--skip-existing'], /--skip-existing requires --episode/],
      [['--plan', 'p.json', '--skip-existing'], /--skip-existing is supported only with --episode/],
    ] as Array<[string[], RegExp]>) {
      assert.throws(() => parseVoiceRenderCliArgs(badArgs), expectedPattern);
    }
  });

  it('executes dry-run renderEpisodeManifestVoices on ep00 in sequential order without writing files or HTTP calls', async () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-ep00-dry-vault-'));
    try {
      let fetchCalls = 0;
      const dryResult = await renderEpisodeManifestVoices({
        episode: 'ep00',
        rootDir: repoRoot,
        vaultDir: tmpVault,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(fetchCalls, 0);
      assert.equal(dryResult.mode, 'dry-run');
      assert.equal(dryResult.written, false);
      assert.equal(dryResult.episodeId, 'ep00');
      assert.equal(dryResult.provider, 'elevenlabs');
      assert.equal(dryResult.outDir, 'episodes/ep00');
      assert.equal(
        dryResult.reportPath,
        path.join(tmpVault, 'drafts', 'episodes', 'ep00', DEFAULT_EPISODE_VOICE_REPORT_FILENAME),
      );
      assert.equal(fs.existsSync(dryResult.reportPath), false);
      assert.equal(dryResult.totalLines, 122);
      assert.equal(dryResult.renderedCount, 0);
      assert.equal(dryResult.skippedExistingCount, 0);

      // Exact sequential node/line ordering across all 122 lines of ep00
      assert.deepEqual(
        dryResult.lines.map((entry) => entry.lineId),
        Object.values(ep00PrologueManifest.dialogueGraph.nodes).flatMap((node) =>
          node.lines.map((line) => line.id),
        ),
      );

      // Dry Studio Master Rule & pacing checks
      const l001 = dryResult.lines[0];
      assert.equal(l001.lineId, 'ep00_l001');
      assert.equal(l001.audioEffect, 'sgc_intercom');
      assert.equal(l001.voiceProfileId, 'vp_hammond');
      assert.equal(l001.voice, ep00PrologueManifest.voiceProfiles.vp_hammond.elevenlabsVoiceId);
      assert.equal(l001.ttsCacheKey, ep00PrologueManifest.dialogueGraph.nodes.ep00_elevator_summons.lines[0].ttsCacheKey);
      assert.match(l001.spokenText, /oh eight hundred hours/);

      const l035 = dryResult.lines.find((entry) => entry.lineId === 'ep00_l035');
      assert.ok(l035);
      assert.equal(l035.pacingMode, 'reflective');
      assert.ok(l035.spokenText.startsWith('[quietly] '));

      const l061 = dryResult.lines.find((entry) => entry.lineId === 'ep00_l061');
      assert.ok(l061);
      assert.equal(l061.pacingMode, 'high_octane');
      assert.equal(l061.stability, 0);
      assert.ok(l061.spokenText.startsWith('[tense] [rushed] '));

      // Filtered dry-run with openai provider
      const filteredOpenAi = await renderEpisodeManifestVoices({
        episode: 'ep00',
        provider: 'openai',
        voiceProfiles: ['vp_hammond'],
        lines: ['ep00_l001'],
        outDir: 'ep00-openai-check',
        rootDir: repoRoot,
        vaultDir: tmpVault,
        env: {},
      });
      assert.equal(filteredOpenAi.provider, 'openai');
      assert.equal(filteredOpenAi.totalLines, 1);
      assert.equal(filteredOpenAi.lines[0].voice, 'ash');
      assert.equal(filteredOpenAi.lines[0].audioEffect, 'sgc_intercom');

      // CLI dry-run smoke test on ep00
      const cliStdout = execFileSync(
        process.execPath,
        ['src/assets/render-voice.ts', '--episode', 'ep00', '--line', 'ep00_l001,ep00_l061'],
        { cwd: repoRoot, encoding: 'utf8' },
      );
      assert.match(cliStdout, /DRY-RUN episode ep00 \(2 line\(s\)/);
      const cliJson = JSON.parse(cliStdout.slice(cliStdout.indexOf('{'))) as {
        mode: string;
        totalLines: number;
        lines: Array<{ lineId: string }>;
      };
      assert.equal(cliJson.mode, 'dry-run');
      assert.equal(cliJson.totalLines, 2);
      assert.deepEqual(
        cliJson.lines.map((l) => l.lineId),
        ['ep00_l001', 'ep00_l061'],
      );

      // Rejection paths
      await assert.rejects(
        renderEpisodeManifestVoices({
          episode: 'ep00',
          voiceProfiles: ['vp_missing'],
          rootDir: repoRoot,
          vaultDir: tmpVault,
          env: {},
        }),
        /Unknown voiceProfileId "vp_missing"/,
      );
      await assert.rejects(
        renderEpisodeManifestVoices({
          episode: 'ep00',
          voiceProfiles: ['vp_mercer'],
          lines: ['ep00_l001'],
          rootDir: repoRoot,
          vaultDir: tmpVault,
          env: {},
        }),
        /Unknown line id "ep00_l001"/,
      );
      await assert.rejects(
        renderEpisodeManifestVoices({
          episode: 'ep00',
          outDir: '../escape',
          rootDir: repoRoot,
          vaultDir: tmpVault,
          env: {},
        }),
        /Unsafe draft output path/,
      );
    } finally {
      fs.rmSync(tmpVault, { recursive: true, force: true });
    }
  });

  it('renders filtered --episode lines live with episode-voice-report.json and resumes cleanly via --skip-existing for .wav and .mp3', async () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-ep00-live-resume-'));
    try {
      const draftsDir = path.join(tmpRoot, '.sg2-vault', 'drafts');
      fs.mkdirSync(draftsDir, { recursive: true });
      fs.writeFileSync(
        path.join(draftsDir, DEFAULT_ELEVENLABS_DICTIONARIES_PATH),
        JSON.stringify({
          colloquial_earth_military: {
            pronunciation_dictionary_id: 'dict_ep00_col',
            version_id: 'ver_ep00_col',
          },
          scholarly_or_native: {
            pronunciation_dictionary_id: 'dict_ep00_sch',
            version_id: 'ver_ep00_sch',
          },
        }),
        'utf8',
      );

      const elKey = 'el-ep00-secret-555';
      const pcmAudio = buildRawPcm16LeBuffer(24000, 0.5, 4096, 1);
      const expectedWav = buildTestWavBuffer(24000, 0.5, 4096, 1);
      const mp3FallbackBuf = buildTestMp3Buffer(30);
      const liveRequests: Array<{ url: string; body: Record<string, unknown> }> = [];

      // 1. Live filtered render for ep00_l001 (.wav), ep00_l002 (403 -> .mp3 fallback), and ep00_l004 (.wav)
      const manifestPath = path.join(repoRoot, 'dist', 'episodes', 'ep00-manifest.json');
      const liveFirst = await renderEpisodeManifestVoices({
        episode: manifestPath,
        lines: ['ep00_l001', 'ep00_l002', 'ep00_l004'],
        rootDir: tmpRoot,
        env: { ELEVENLABS_API_KEY: elKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          const urlStr = String(url);
          const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
          liveRequests.push({ url: urlStr, body });
          if (
            typeof body.text === 'string' &&
            body.text.includes('MALP Bay') &&
            urlStr.includes('output_format=pcm_24000')
          ) {
            return new Response('output_format pcm_24000 not allowed on plan', { status: 403 });
          }
          if (
            typeof body.text === 'string' &&
            body.text.includes('MALP Bay') &&
            urlStr.includes('output_format=mp3_44100_192')
          ) {
            return new Response(new Uint8Array(mp3FallbackBuf), { status: 200 });
          }
          return new Response(new Uint8Array(pcmAudio), { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(liveRequests.length, 4);
      assert.equal(liveFirst.mode, 'live');
      assert.equal(liveFirst.written, true);
      assert.equal(liveFirst.totalLines, 3);
      assert.equal(liveFirst.renderedCount, 3);
      assert.equal(liveFirst.skippedExistingCount, 0);
      assert.equal(fs.existsSync(liveFirst.reportPath), true);

      // Verify auto-discovered colloquial dictionary locator and zero audioEffect leakage
      assert.deepEqual(liveRequests[0].body.pronunciation_dictionary_locators, [
        { pronunciation_dictionary_id: 'dict_ep00_col', version_id: 'ver_ep00_col' },
      ]);
      assert.equal('audioEffect' in liveRequests[0].body, false);
      assert.equal(String(liveRequests[0].body.text), ep00PrologueManifest.dialogueGraph.nodes.ep00_elevator_summons.lines[0].text);

      for (const entry of liveFirst.lines) {
        if (entry.mode !== 'live') throw new Error('Expected live line result');
        assert.equal(entry.written, true);
        assert.equal(entry.skippedExisting, false);
        const expectedBuf = entry.lineId === 'ep00_l002' ? mp3FallbackBuf : expectedWav;
        assert.equal(entry.detectedFormat, entry.lineId === 'ep00_l002' ? 'mp3' : 'wav');
        assert.equal(entry.sha256, computeSha256(expectedBuf));
        assert.ok(fs.existsSync(entry.outputPath));
        if (entry.lineId !== 'ep00_l002') {
          assert.equal(entry.qa.durationSec, 0.5);
        }
      }

      const persistedReport = JSON.parse(
        fs.readFileSync(liveFirst.reportPath, 'utf8'),
      ) as typeof liveFirst;
      assert.equal(persistedReport.totalLines, 3);
      assert.equal(persistedReport.lines[0].audioEffect, 'sgc_intercom');
      assert.equal(persistedReport.lines[0].pacingMode, 'standard_banter');
      assert.equal(
        persistedReport.lines[0].ttsCacheKey,
        ep00PrologueManifest.dialogueGraph.nodes.ep00_elevator_summons.lines[0].ttsCacheKey,
      );

      // 2. Resume ep00_l001 (.wav), ep00_l002 (.mp3), ep00_l004 (.wav), and new ep00_l005 with --skip-existing
      const mp3FallbackPath = path.join(draftsDir, 'episodes', 'ep00', 'ep00_l002.mp3');

      const resumeRequests: string[] = [];
      const resumed = await renderEpisodeManifestVoices({
        episode: manifestPath,
        lines: ['ep00_l001', 'ep00_l002', 'ep00_l004', 'ep00_l005'],
        skipExisting: true,
        rootDir: tmpRoot,
        env: { ELEVENLABS_API_KEY: elKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request) => {
          resumeRequests.push(String(url));
          return new Response(new Uint8Array(pcmAudio), { status: 200 });
        }) as typeof fetch,
      });

      // ep00_l001 (.wav), ep00_l002 (.mp3), ep00_l004 (.wav) skipped; only ep00_l005 synthesized
      assert.equal(resumeRequests.length, 1);
      assert.ok(
        resumeRequests[0].includes(
          encodeURIComponent(ep00PrologueManifest.voiceProfiles.vp_boone.elevenlabsVoiceId ?? ''),
        ),
      );
      assert.equal(resumed.mode, 'live');
      assert.equal(resumed.skipExisting, true);
      assert.equal(resumed.totalLines, 4);
      assert.equal(resumed.renderedCount, 1);
      assert.equal(resumed.skippedExistingCount, 3);

      const [r1, r2, r3, r4] = resumed.lines;
      assert.equal(r1.skippedExisting, true);
      assert.equal(r1.written, false);
      if (r1.mode !== 'live') throw new Error('Expected live r1');
      assert.equal(r1.detectedFormat, 'wav');
      assert.equal(r1.sha256, computeSha256(expectedWav));
      assert.equal(r1.qa.durationSec, 0.5);
      assert.ok(typeof r1.qa.spokenWpm === 'number' && r1.qa.spokenWpm > 0);

      assert.equal(r2.skippedExisting, true);
      assert.equal(r2.written, false);
      if (r2.mode !== 'live') throw new Error('Expected live r2');
      assert.equal(r2.outputPath, mp3FallbackPath);
      assert.equal(r2.detectedFormat, 'mp3');
      assert.equal(r2.sha256, computeSha256(mp3FallbackBuf));
      assert.equal(r2.bytes, mp3FallbackBuf.byteLength);

      assert.equal(r3.skippedExisting, true);
      assert.equal(r3.written, false);

      assert.equal(r4.skippedExisting, false);
      assert.equal(r4.written, true);
      if (r4.mode !== 'live') throw new Error('Expected live r4');
      assert.equal(r4.detectedFormat, 'wav');

      const updatedReport = JSON.parse(
        fs.readFileSync(resumed.reportPath, 'utf8'),
      ) as typeof resumed;
      assert.equal(updatedReport.totalLines, 4);
      assert.equal(updatedReport.renderedCount, 1);
      assert.equal(updatedReport.skippedExistingCount, 3);

      // 3. Re-running with all 4 lines present requires zero API calls and zero API keys
      let zeroFetchCalls = 0;
      const allSkipped = await renderEpisodeManifestVoices({
        episode: manifestPath,
        lines: ['ep00_l001', 'ep00_l002', 'ep00_l004', 'ep00_l005'],
        skipExisting: true,
        rootDir: tmpRoot,
        env: {},
        live: true,
        fetchImpl: (async () => {
          zeroFetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(zeroFetchCalls, 0);
      assert.equal(allSkipped.renderedCount, 0);
      assert.equal(allSkipped.skippedExistingCount, 4);

      // 4. Rejects missing voice ID on custom manifest
      const badManifestDir = path.join(tmpRoot, 'bad-manifest');
      fs.mkdirSync(badManifestDir, { recursive: true });
      const customManifest = JSON.parse(JSON.stringify(ep00PrologueManifest)) as EpisodeManifest;
      delete customManifest.voiceProfiles.vp_hammond.elevenlabsVoiceId;
      const badManifestPath = path.join(badManifestDir, 'ep99-manifest.json');
      fs.writeFileSync(badManifestPath, JSON.stringify(customManifest), 'utf8');
      await assert.rejects(
        renderEpisodeManifestVoices({
          episode: badManifestPath,
          lines: ['ep00_l001'],
          rootDir: tmpRoot,
          env: {},
        }),
        /missing elevenlabsVoiceId/,
      );
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('invalidates --skip-existing cache on ttsCacheKey, phonetic dictionary version_id, voice, pacingMode, sha256, or malformed report while skipping pure-English lines', async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-ep00-cache-invalidation-'));
    try {
      const draftsDir = path.join(tmpRoot, '.sg2-vault', 'drafts');
      const dictRegistryPath = path.join(draftsDir, DEFAULT_ELEVENLABS_DICTIONARIES_PATH);
      fs.mkdirSync(draftsDir, { recursive: true });
      const writeDicts = (colVersion: string, schVersion: string) => {
        fs.writeFileSync(
          dictRegistryPath,
          JSON.stringify({
            colloquial_earth_military: {
              pronunciation_dictionary_id: 'dict_col_1',
              version_id: colVersion,
            },
            scholarly_or_native: {
              pronunciation_dictionary_id: 'dict_sch_1',
              version_id: schVersion,
            },
          }),
          'utf8',
        );
      };
      writeDicts('ver_col_1', 'ver_sch_1');

      const manifest = JSON.parse(JSON.stringify(ep00PrologueManifest)) as EpisodeManifest;
      const manifestPath = path.join(tmpRoot, 'custom-ep00-manifest.json');
      const writeManifest = () => {
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
      };
      writeManifest();

      // Target: ep00_l002 (contains "MALP" -> phoneticHint non-empty) and ep00_l007 (pure English -> phoneticHint === '')
      const targetLines = ['ep00_l002', 'ep00_l007'];
      const elKey = 'el-cache-invalidation-test';
      const pcmV1 = buildRawPcm16LeBuffer(24000, 0.5, 4096, 1);
      const pcmV2 = buildRawPcm16LeBuffer(24000, 0.6, 8192, 1);
      let activePcm = pcmV1;
      const synthesizedTexts: string[] = [];

      const runLive = (skipExisting: boolean) =>
        renderEpisodeManifestVoices({
          episode: manifestPath,
          lines: targetLines,
          skipExisting,
          rootDir: tmpRoot,
          env: { ELEVENLABS_API_KEY: elKey },
          live: true,
          fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
            const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
            synthesizedTexts.push(String(body.text ?? ''));
            return new Response(new Uint8Array(activePcm), { status: 200 });
          }) as typeof fetch,
        });

      // 1. Initial live render writes .wav files + episode-voice-report.json
      const firstRun = await runLive(false);
      assert.equal(firstRun.renderedCount, 2);
      assert.equal(synthesizedTexts.length, 2);
      const l002Meta = firstRun.lines.find((l) => l.lineId === 'ep00_l002');
      const l007Meta = firstRun.lines.find((l) => l.lineId === 'ep00_l007');
      assert.ok(l002Meta && l002Meta.phoneticHint.length > 0);
      assert.ok(l007Meta && l007Meta.phoneticHint === '');

      // 2. Unchanged manifest + dict + files -> both skipped
      synthesizedTexts.length = 0;
      const cleanResume = await runLive(true);
      assert.equal(cleanResume.renderedCount, 0);
      assert.equal(cleanResume.skippedExistingCount, 2);
      assert.equal(synthesizedTexts.length, 0);

      // 3. Dictionary version_id bump: phonetic line (ep00_l002) re-renders; pure-English line (ep00_l007) still skips!
      writeDicts('ver_col_2', 'ver_sch_1');
      activePcm = pcmV2;
      synthesizedTexts.length = 0;
      const afterDictBump = await runLive(true);
      assert.equal(afterDictBump.renderedCount, 1);
      assert.equal(afterDictBump.skippedExistingCount, 1);
      assert.equal(synthesizedTexts.length, 1);
      assert.match(synthesizedTexts[0], /MALP Bay/);
      const l002Updated = afterDictBump.lines.find((l) => l.lineId === 'ep00_l002');
      const l007Skipped = afterDictBump.lines.find((l) => l.lineId === 'ep00_l007');
      assert.equal(l002Updated?.written, true);
      assert.equal(l002Updated?.skippedExisting, false);
      assert.equal(l007Skipped?.written, false);
      assert.equal(l007Skipped?.skippedExisting, true);
      if (l002Updated?.mode !== 'live') throw new Error('Expected live l002Updated');
      assert.equal(l002Updated.sha256, computeSha256(buildTestWavBuffer(24000, 0.6, 8192, 1)));

      // 4. ttsCacheKey change on ep00_l007 (edited text) -> ep00_l007 re-renders; ep00_l002 skips!
      const mercerNode = manifest.dialogueGraph.nodes.ep00_armory_mercer_lanes;
      const editedText = 'Nobody told Dr. Sterling this squad packs carbines instead of tweed blazers?';
      mercerNode.lines[0].text = editedText;
      mercerNode.lines[0].ttsCacheKey = computeTtsCacheKey(
        mercerNode.lines[0].voiceProfile,
        editedText,
        mercerNode.lines[0].toneInstruction,
        mercerNode.lines[0].audioEffect,
      );
      writeManifest();
      synthesizedTexts.length = 0;
      const afterTextEdit = await runLive(true);
      assert.equal(afterTextEdit.renderedCount, 1);
      assert.equal(afterTextEdit.skippedExistingCount, 1);
      assert.equal(synthesizedTexts.length, 1);
      assert.equal(synthesizedTexts[0], editedText);
      assert.equal(afterTextEdit.lines.find((l) => l.lineId === 'ep00_l007')?.written, true);
      assert.equal(afterTextEdit.lines.find((l) => l.lineId === 'ep00_l002')?.skippedExisting, true);

      // 5. Voice ID change on vp_mercer -> ep00_l007 re-renders; ep00_l002 skips
      manifest.voiceProfiles.vp_mercer.elevenlabsVoiceId = 'ElVoiceMercerV2';
      writeManifest();
      synthesizedTexts.length = 0;
      const afterVoiceEdit = await runLive(true);
      assert.equal(afterVoiceEdit.renderedCount, 1);
      assert.equal(afterVoiceEdit.skippedExistingCount, 1);
      assert.equal(afterVoiceEdit.lines.find((l) => l.lineId === 'ep00_l007')?.written, true);
      assert.equal(afterVoiceEdit.lines.find((l) => l.lineId === 'ep00_l002')?.skippedExisting, true);

      // 6. pacingMode change on ep00_l007 -> ep00_l007 re-renders; ep00_l002 skips
      mercerNode.lines[0].pacingMode = 'reflective';
      writeManifest();
      synthesizedTexts.length = 0;
      const afterPacingEdit = await runLive(true);
      assert.equal(afterPacingEdit.renderedCount, 1);
      assert.equal(afterPacingEdit.skippedExistingCount, 1);
      assert.equal(afterPacingEdit.lines.find((l) => l.lineId === 'ep00_l007')?.written, true);

      // 7. On-disk SHA-256 mismatch on ep00_l002 -> ep00_l002 re-renders; ep00_l007 skips
      if (l002Updated.mode !== 'live') throw new Error('Expected live l002Updated');
      fs.writeFileSync(l002Updated.outputPath, buildTestWavBuffer(24000, 0.4, 2048, 1));
      synthesizedTexts.length = 0;
      const afterCorruptWav = await runLive(true);
      assert.equal(afterCorruptWav.renderedCount, 1);
      assert.equal(afterCorruptWav.skippedExistingCount, 1);
      assert.equal(afterCorruptWav.lines.find((l) => l.lineId === 'ep00_l002')?.written, true);

      // 8. Malformed episode-voice-report.json is safely ignored and re-renders both lines
      fs.writeFileSync(firstRun.reportPath, '{broken json', 'utf8');
      synthesizedTexts.length = 0;
      const afterMalformedReport = await runLive(true);
      assert.equal(afterMalformedReport.renderedCount, 2);
      assert.equal(afterMalformedReport.skippedExistingCount, 0);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});

describe('addElevenLabsSharedVoice and --add-shared-voice CLI', () => {
  it('supports dry-run, auto-lookup live import, explicit publicOwnerId, key redaction, and CLI args', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-shared-voice-'));
    try {
      const elKey = 'el-shared-secret-333';

      // Validation rejections
      await assert.rejects(
        addElevenLabsSharedVoice({ voiceId: '   ', voiceName: 'SG2 Hammond', rootDir: tmpDir, env: {} }),
        /voiceId/,
      );
      await assert.rejects(
        addElevenLabsSharedVoice({
          voiceId: '../escape',
          voiceName: 'SG2 Hammond',
          rootDir: tmpDir,
          env: {},
        }),
        /voiceId/,
      );
      await assert.rejects(
        addElevenLabsSharedVoice({
          voiceId: 'SharedVoice01',
          voiceName: 'Sounds like Don S. Davis',
          rootDir: tmpDir,
          env: {},
        }),
        /Forbidden likeness/,
      );
      await assert.rejects(
        addElevenLabsSharedVoice({
          voiceId: 'SharedVoice01',
          voiceName: 'SG2 Hammond',
          publicOwnerId: 'bad/owner',
          rootDir: tmpDir,
          env: {},
        }),
        /publicOwnerId/,
      );

      // Dry-run without publicOwnerId (0 fetch calls)
      let dryCalls = 0;
      const dryNoOwner = await addElevenLabsSharedVoice({
        voiceId: 'SharedVoice01',
        voiceName: 'SG2 Hammond Pilot',
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          dryCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(dryCalls, 0);
      assert.deepEqual(dryNoOwner, {
        mode: 'dry-run',
        added: false,
        provider: 'elevenlabs',
        sharedVoiceId: 'SharedVoice01',
        publicOwnerId: null,
        name: 'SG2 Hammond Pilot',
        lookupEndpoint: `${ELEVENLABS_SHARED_VOICES_URL}?search=SharedVoice01`,
        addEndpoint: `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/{publicOwnerId}/SharedVoice01`,
      });

      // Dry-run with explicit publicOwnerId
      const dryWithOwner = await addElevenLabsSharedVoice({
        voiceId: 'SharedVoice01',
        voiceName: 'SG2 Hammond Pilot',
        publicOwnerId: 'owner_abc123',
        rootDir: tmpDir,
        env: {},
      });
      assert.deepEqual(dryWithOwner, {
        mode: 'dry-run',
        added: false,
        provider: 'elevenlabs',
        sharedVoiceId: 'SharedVoice01',
        publicOwnerId: 'owner_abc123',
        name: 'SG2 Hammond Pilot',
        lookupEndpoint: `${ELEVENLABS_SHARED_VOICES_URL}?search=SharedVoice01`,
        addEndpoint: `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/owner_abc123/SharedVoice01`,
      });

      // Live requires ELEVENLABS_API_KEY
      await assert.rejects(
        addElevenLabsSharedVoice({
          voiceId: 'SharedVoice01',
          voiceName: 'SG2 Hammond Pilot',
          live: true,
          rootDir: tmpDir,
          env: {},
        }),
        /Missing ELEVENLABS_API_KEY/,
      );

      // Live with omitted publicOwnerId: GET /v1/shared-voices?search=... -> POST /v1/voices/add/{owner}/{id}
      const requests: Array<{ method: string; url: string; key: string; body?: string }> = [];
      const liveAuto = await addElevenLabsSharedVoice({
        voiceId: 'SharedVoice01',
        voiceName: 'SG2 Hammond Pilot',
        live: true,
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          const method = init?.method ?? 'GET';
          const headers = (init?.headers ?? {}) as Record<string, string>;
          requests.push({
            method,
            url: String(url),
            key: headers['xi-api-key'] ?? '',
            ...(init?.body !== undefined ? { body: String(init.body) } : {}),
          });
          if (method === 'GET') {
            return new Response(
              JSON.stringify({
                voices: [
                  { voice_id: 'OtherVoice99', public_owner_id: 'wrong_owner' },
                  { voice_id: 'SharedVoice01', public_owner_id: 'owner_resolved_77' },
                ],
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            );
          }
          return new Response(JSON.stringify({ voice_id: 'AccountVoice900' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }) as typeof fetch,
      });

      assert.equal(requests.length, 2);
      assert.equal(requests[0].method, 'GET');
      assert.equal(requests[0].url, `${ELEVENLABS_SHARED_VOICES_URL}?search=SharedVoice01`);
      assert.equal(requests[0].key, elKey);
      assert.equal(requests[1].method, 'POST');
      assert.equal(
        requests[1].url,
        `${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/owner_resolved_77/SharedVoice01`,
      );
      assert.equal(requests[1].key, elKey);
      assert.deepEqual(JSON.parse(requests[1].body ?? '{}'), { new_name: 'SG2 Hammond Pilot' });
      assert.deepEqual(liveAuto, {
        mode: 'live',
        added: true,
        provider: 'elevenlabs',
        sharedVoiceId: 'SharedVoice01',
        publicOwnerId: 'owner_resolved_77',
        voiceId: 'AccountVoice900',
        name: 'SG2 Hammond Pilot',
      });

      // Live with explicit publicOwnerId skips GET search
      const explicitRequests: string[] = [];
      const liveExplicit = await addElevenLabsSharedVoice({
        voiceId: 'SharedVoice02',
        voiceName: 'SG2 Talia Pilot',
        publicOwnerId: 'owner_explicit_88',
        live: true,
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey },
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          explicitRequests.push(`${init?.method ?? 'GET'} ${String(url)}`);
          return new Response(JSON.stringify({ voice_id: 'AccountVoice901' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }) as typeof fetch,
      });
      assert.deepEqual(explicitRequests, [
        `POST ${ELEVENLABS_ADD_SHARED_VOICE_BASE_URL}/owner_explicit_88/SharedVoice02`,
      ]);
      assert.equal(liveExplicit.mode, 'live');
      if (liveExplicit.mode !== 'live') throw new Error('Expected live shared-voice result');
      assert.equal(liveExplicit.voiceId, 'AccountVoice901');

      // Missing voice in search + HTTP error key redaction
      await assert.rejects(
        addElevenLabsSharedVoice({
          voiceId: 'MissingShared01',
          voiceName: 'Missing Voice',
          live: true,
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          fetchImpl: (async () =>
            new Response(JSON.stringify({ voices: [] }), { status: 200 })) as typeof fetch,
        }),
        /not found/,
      );

      await assert.rejects(
        addElevenLabsSharedVoice({
          voiceId: 'SharedVoice01',
          voiceName: 'SG2 Hammond Pilot',
          live: true,
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: elKey },
          fetchImpl: (async () =>
            new Response(`Forbidden ${elKey}`, { status: 403 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 403/);
          assert.equal(err.message.includes(elKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );

      // CLI parsing and mutual exclusion
      const cliParsed = parseVoiceRenderCliArgs([
        '--add-shared-voice',
        ' SharedVoice01 ',
        '--voice-name',
        'SG2 Hammond',
        '--public-owner-id',
        ' owner_1 ',
        '--live',
      ]);
      assert.equal(cliParsed.mode, 'add-shared-voice');
      assert.equal(cliParsed.provider, 'elevenlabs');
      assert.equal(cliParsed.addSharedVoiceId, 'SharedVoice01');
      assert.equal(cliParsed.voiceName, 'SG2 Hammond');
      assert.equal(cliParsed.publicOwnerId, 'owner_1');
      assert.equal(cliParsed.live, true);

      for (const badArgs of [
        ['--add-shared-voice', '   ', '--voice-name', 'SG2'],
        ['--add-shared-voice', 'SharedVoice01'],
        ['--add-shared-voice', 'SharedVoice01', '--voice-name', 'SG2', '--provider', 'openai'],
        ['--add-shared-voice', 'SharedVoice01', '--voice-name', 'SG2', '--delete-voice', 'v1'],
        ['--add-shared-voice', 'SharedVoice01', '--voice-name', 'SG2', '--save-voice', 'g1', '--voice-description', 'D'],
        ['--add-shared-voice', 'SharedVoice01', '--voice-name', 'SG2', '--sync-dictionaries'],
        ['--add-shared-voice', 'SharedVoice01', '--voice-name', 'SG2', '--plan', 'p.json'],
        ['--add-shared-voice', 'SharedVoice01', '--voice-name', 'SG2', '--episode', 'ep00'],
        ['--add-shared-voice', 'SharedVoice01', '--voice-name', 'SG2', '--text', 'Hi'],
        ['--voice', 'cedar', '--text', 'Hi', '--out', 'x.wav', '--public-owner-id', 'owner_1'],
      ]) {
        assert.throws(() => parseVoiceRenderCliArgs(badArgs));
      }

      // CLI dry-run execution
      const repoRoot = path.resolve(import.meta.dirname, '..');
      const stdout = execFileSync(
        process.execPath,
        [
          'src/assets/render-voice.ts',
          '--add-shared-voice',
          'SharedVoice01',
          '--voice-name',
          'SG2 Hammond Pilot',
        ],
        { cwd: repoRoot, encoding: 'utf8' },
      );
      assert.match(stdout, /DRY-RUN add-shared-voice/);
      const cliJson = JSON.parse(stdout.slice(stdout.indexOf('{'))) as {
        mode: string;
        added: boolean;
        sharedVoiceId: string;
        publicOwnerId: string | null;
      };
      assert.equal(cliJson.mode, 'dry-run');
      assert.equal(cliJson.added, false);
      assert.equal(cliJson.sharedVoiceId, 'SharedVoice01');
      assert.equal(cliJson.publicOwnerId, null);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('ElevenLabs model-gated v3 tags, --voice-tag, and --speed', () => {
  it('suppresses v3 tags on non-eleven_v3 models, wires --speed, and applies --voice-tag on standard_banter only', async () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-v2-tag-speed-'));
    try {
      // 1. Direct applyElevenLabsPacingTag checks
      assert.equal(
        applyElevenLabsPacingTag('Move out.', 'high_octane', 'eleven_multilingual_v2'),
        'Move out.',
      );
      assert.equal(
        applyElevenLabsPacingTag('Move out.', 'reflective', 'eleven_multilingual_v2'),
        'Move out.',
      );
      assert.equal(
        applyElevenLabsPacingTag('Move out.', 'standard_banter', 'eleven_multilingual_v2', '[briskly]'),
        'Move out.',
      );
      assert.equal(
        applyElevenLabsPacingTag('Move out.', 'standard_banter', 'eleven_v3', '[briskly]'),
        '[briskly] Move out.',
      );
      assert.equal(
        applyElevenLabsPacingTag('[sighs] Move out.', 'standard_banter', 'eleven_v3', '[briskly]'),
        '[sighs] Move out.',
      );
      assert.equal(
        applyElevenLabsPacingTag('Move out.', 'high_octane', 'eleven_v3', '[briskly]'),
        '[tense] [rushed] Move out.',
      );
      assert.equal(
        applyElevenLabsPacingTag('Move out.', 'reflective', 'eleven_v3', '[briskly]'),
        '[quietly] Move out.',
      );

      // 2. buildElevenLabsVoiceRequest: eleven_multilingual_v2 suppresses v3 tags and accepts speed
      const v2Req = buildElevenLabsVoiceRequest({
        voice: 'ElVoiceHammond01',
        text: 'Major Mercer, orientation convenes at 0800 hours.',
        model: 'eleven_multilingual_v2',
        pacingMode: 'high_octane',
        voiceTag: '[briskly]',
        speed: 1.12,
        stability: 0.4,
      });
      assert.equal(v2Req.spokenText, 'Major Mercer, orientation convenes at oh eight hundred hours.');
      assert.equal(v2Req.speed, 1.12);
      assert.deepEqual(JSON.parse(v2Req.body), {
        text: 'Major Mercer, orientation convenes at oh eight hundred hours.',
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.4, speed: 1.12 },
      });

      const v2SpeedOnly = buildElevenLabsVoiceRequest({
        voice: 'ElVoiceHammond01',
        text: 'Hold position.',
        model: 'eleven_multilingual_v2',
        speed: 0.85,
      });
      assert.deepEqual(JSON.parse(v2SpeedOnly.body), {
        text: 'Hold position.',
        model_id: 'eleven_multilingual_v2',
        voice_settings: { speed: 0.85 },
      });

      // speed rejected on eleven_v3 and outside 0.7..1.2
      assert.throws(
        () =>
          buildElevenLabsVoiceRequest({
            voice: 'ElVoiceHammond01',
            text: 'Hold position.',
            model: 'eleven_v3',
            speed: 1.1,
          }),
        /--speed is not supported for model eleven_v3/,
      );
      for (const badSpeed of [0.69, 1.21, Number.NaN]) {
        assert.throws(
          () =>
            buildElevenLabsVoiceRequest({
              voice: 'ElVoiceHammond01',
              text: 'Hold position.',
              model: 'eleven_multilingual_v2',
              speed: badSpeed,
            }),
          /Invalid ElevenLabs speed/,
        );
      }

      // voiceTag validation
      for (const badTag of ['briskly', '[a]', `[${'x'.repeat(81)}]`, '[a] [b]', '[Sounds like Don S. Davis]']) {
        assert.throws(
          () =>
            buildElevenLabsVoiceRequest({
              voice: 'ElVoiceHammond01',
              text: 'Hold position.',
              voiceTag: badTag,
            }),
          /voiceTag|Forbidden likeness/,
        );
      }

      // 3. renderVoiceAsset & renderEpisodeManifestVoices preserve DialogueLineSpec.text & ttsCacheKey
      const epTagResult = await renderEpisodeManifestVoices({
        episode: 'ep00',
        lines: ['ep00_l001', 'ep00_l035', 'ep00_l061'],
        voiceTag: '[briskly]',
        rootDir: repoRoot,
        vaultDir: tmpDir,
        env: {},
      });
      const [epLine001, epLine035, epLine061] = epTagResult.lines;
      assert.equal(
        epLine001.text,
        ep00PrologueManifest.dialogueGraph.nodes.ep00_elevator_summons.lines[0].text,
      );
      assert.equal(
        epLine001.ttsCacheKey,
        ep00PrologueManifest.dialogueGraph.nodes.ep00_elevator_summons.lines[0].ttsCacheKey,
      );
      assert.equal(epLine001.voiceTag, '[briskly]');
      assert.ok(epLine001.spokenText.startsWith('[briskly] '));
      assert.ok(epLine035.spokenText.startsWith('[quietly] '));
      assert.ok(epLine061.spokenText.startsWith('[tense] [rushed] '));

      const epV2Result = await renderEpisodeManifestVoices({
        episode: 'ep00',
        lines: ['ep00_l001', 'ep00_l061'],
        model: 'eleven_multilingual_v2',
        speed: 1.15,
        voiceTag: '[briskly]',
        rootDir: repoRoot,
        vaultDir: tmpDir,
        env: {},
      });
      assert.equal(epV2Result.lines[0].speed, 1.15);
      assert.equal(epV2Result.lines[0].spokenText.startsWith('['), false);
      assert.equal(epV2Result.lines[1].spokenText.startsWith('['), false);

      await assert.rejects(
        renderEpisodeManifestVoices({
          episode: 'ep00',
          lines: ['ep00_l001'],
          speed: 1.1,
          rootDir: repoRoot,
          vaultDir: tmpDir,
          env: {},
        }),
        /--speed is not supported for model eleven_v3/,
      );

      // 4. CLI parsing for --voice-tag & --speed
      const tagCli = parseVoiceRenderCliArgs([
        '--provider',
        'elevenlabs',
        '--voice',
        'ElVoiceHammond01',
        '--text',
        'Briefing at 0800 hours.',
        '--voice-tag',
        '[briskly]',
        '--out',
        'hammond.wav',
      ]);
      assert.equal(tagCli.voiceTag, '[briskly]');

      const epSpeedCli = parseVoiceRenderCliArgs([
        '--episode',
        'ep00',
        '--model',
        'eleven_multilingual_v2',
        '--speed',
        '1.1',
        '--voice-tag',
        '[briskly]',
      ]);
      assert.equal(epSpeedCli.model, 'eleven_multilingual_v2');
      assert.equal(epSpeedCli.speed, 1.1);
      assert.equal(epSpeedCli.voiceTag, '[briskly]');

      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'elevenlabs',
            '--voice',
            'ElVoiceHammond01',
            '--text',
            'Hold.',
            '--speed',
            '1.1',
            '--out',
            'x.wav',
          ]),
        /--speed is not supported for model eleven_v3/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--provider',
            'openai',
            '--voice',
            'cedar',
            '--text',
            'Hold.',
            '--voice-tag',
            '[briskly]',
            '--out',
            'x.wav',
          ]),
        /--voice-tag is supported only for --provider elevenlabs/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('postProcessVoiceAudioBuffer and --tempo / --max-pause-sec pacing controls', () => {
  it('supports no-op bypass, bounds validation, mocked FFmpeg filter chains, and --live WAV QA normalization', async () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-voice-pp-test-'));
    try {
      const inputWav = buildTestWavBuffer(24000, 1.0, 4096, 1);

      // 1. Inactive filters bypass FFmpeg completely
      let execCalls = 0;
      const noop1 = postProcessVoiceAudioBuffer({
        audioBuffer: inputWav,
        detectedFormat: 'wav',
        execFfmpegImpl: () => {
          execCalls += 1;
          return { status: 0 };
        },
      });
      const noop2 = postProcessVoiceAudioBuffer({
        audioBuffer: inputWav,
        detectedFormat: 'wav',
        tempo: 1.0,
        execFfmpegImpl: () => {
          execCalls += 1;
          return { status: 0 };
        },
      });
      assert.equal(execCalls, 0);
      assert.deepEqual(noop1.filtersApplied, []);
      assert.deepEqual(noop2.filtersApplied, []);
      assert.equal(noop1.buffer, inputWav);
      assert.equal(noop2.detectedFormat, 'wav');

      // 2. Bounds rejections and missing FFmpeg binary check
      for (const badTempo of [0.79, 1.51, Number.NaN]) {
        assert.throws(
          () =>
            postProcessVoiceAudioBuffer({
              audioBuffer: inputWav,
              detectedFormat: 'wav',
              tempo: badTempo,
            }),
          /Invalid voice tempo/,
        );
      }
      for (const badPause of [0.14, 1.51, Number.NaN]) {
        assert.throws(
          () =>
            postProcessVoiceAudioBuffer({
              audioBuffer: inputWav,
              detectedFormat: 'wav',
              maxPauseSec: badPause,
            }),
          /Invalid maxPauseSec/,
        );
      }
      assert.throws(
        () =>
          postProcessVoiceAudioBuffer({
            audioBuffer: inputWav,
            detectedFormat: 'wav',
            tempo: 1.15,
            env: { FFMPEG_BIN: path.join(tmpDir, 'missing-ffmpeg') },
          }),
        /FFMPEG_BIN|ffmpeg/i,
      );

      // 3. Mocked execFfmpegImpl verifies filter order, args, temp dir cleanup, and failure handling
      const fakeFfmpeg = path.join(tmpDir, 'fake-ffmpeg');
      fs.writeFileSync(fakeFfmpeg, '#!/bin/sh\n', { mode: 0o755 });
      const tightenedWav = buildTestWavBuffer(24000, 1.5, 4096, 1);
      let capturedBin = '';
      let capturedArgs: string[] = [];
      let capturedInBytes = Buffer.alloc(0);
      let tempSubdir = '';

      const processed = postProcessVoiceAudioBuffer({
        audioBuffer: buildTestMp3Buffer(30),
        detectedFormat: 'mp3',
        tempo: 1.15,
        maxPauseSec: 0.25,
        env: { FFMPEG_BIN: fakeFfmpeg },
        execFfmpegImpl: (bin, args) => {
          capturedBin = bin;
          capturedArgs = args;
          const inPath = args[args.indexOf('-i') + 1];
          const outPath = args[args.length - 1];
          tempSubdir = path.dirname(outPath);
          capturedInBytes = fs.readFileSync(inPath);
          assert.ok(inPath.endsWith('.mp3'));
          assert.ok(outPath.endsWith('.wav'));
          fs.writeFileSync(outPath, tightenedWav);
          return { status: 0, stderr: '' };
        },
      });
      assert.equal(capturedBin, fakeFfmpeg);
      assert.equal(capturedInBytes.byteLength, buildTestMp3Buffer(30).byteLength);
      assert.equal(fs.existsSync(tempSubdir), false);
      assert.deepEqual(processed.filtersApplied, [
        'silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-42dB:window=0.02',
        'atempo=1.15',
      ]);
      assert.equal(processed.detectedFormat, 'wav');
      assert.deepEqual(processed.buffer, tightenedWav);
      assert.equal(
        capturedArgs[capturedArgs.indexOf('-af') + 1],
        'silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-42dB:window=0.02,atempo=1.15',
      );
      assert.equal(capturedArgs[capturedArgs.indexOf('-c:a') + 1], 'pcm_s16le');
      assert.equal(capturedArgs[capturedArgs.indexOf('-ar') + 1], '24000');
      assert.equal(capturedArgs[capturedArgs.indexOf('-ac') + 1], '1');

      // Non-zero exit cleans temp dir and throws cleanly
      let failedTempDir = '';
      assert.throws(
        () =>
          postProcessVoiceAudioBuffer({
            audioBuffer: inputWav,
            detectedFormat: 'wav',
            tempo: 1.1,
            env: { FFMPEG_BIN: fakeFfmpeg },
            execFfmpegImpl: (_bin, args) => {
              failedTempDir = path.dirname(args[args.length - 1]);
              return { status: 1, stderr: 'filter error simulated' };
            },
          }),
        /exited with code 1: filter error simulated/,
      );
      assert.equal(fs.existsSync(failedTempDir), false);

      // 4. Live renderVoiceAsset: runs post-processing BEFORE sha256 & QA, normalizing .mp3 -> .wav
      const elKey = 'el-pp-secret-111';
      const rawMp3 = buildTestMp3Buffer(120); // ~3.13s MP3
      const fastWav = buildTestWavBuffer(24000, 1.5, 4096, 1); // 1.5s WAV -> 6 words = 240 WPM
      const livePp = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceHammond01',
        text: 'Briefing starts at zero eight hundred.',
        outName: 'tts/hammond_tight.mp3',
        outputFormat: 'mp3_44100_192',
        tempo: 1.2,
        maxPauseSec: 0.25,
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: elKey, FFMPEG_BIN: fakeFfmpeg },
        live: true,
        fetchImpl: (async () =>
          new Response(new Uint8Array(rawMp3), { status: 200 })) as typeof fetch,
        execFfmpegImpl: (_bin, args) => {
          fs.writeFileSync(args[args.length - 1], fastWav);
          return { status: 0 };
        },
      });
      if (livePp.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(livePp.detectedFormat, 'wav');
      assert.equal(
        livePp.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'tts', 'hammond_tight.wav'),
      );
      assert.equal(livePp.sha256, computeSha256(fastWav));
      assert.equal(livePp.qa.durationSec, 1.5);
      assert.equal(livePp.qa.spokenWpm, 240);
      assert.equal(livePp.tempo, 1.2);
      assert.equal(livePp.maxPauseSec, 0.25);
      assert.deepEqual(livePp.filtersApplied, [
        'silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-42dB:window=0.02',
        'atempo=1.2',
      ]);

      // 5. Live renderEpisodeManifestVoices with post-processing + --skip-existing resume
      const epPpLive = await renderEpisodeManifestVoices({
        episode: 'ep00',
        lines: ['ep00_l001'],
        outputFormat: 'mp3_44100_192',
        tempo: 1.15,
        maxPauseSec: 0.3,
        rootDir: repoRoot,
        vaultDir: path.join(tmpDir, 'ep-vault'),
        env: { ELEVENLABS_API_KEY: elKey, FFMPEG_BIN: fakeFfmpeg },
        live: true,
        fetchImpl: (async () =>
          new Response(new Uint8Array(rawMp3), { status: 200 })) as typeof fetch,
        execFfmpegImpl: (_bin, args) => {
          fs.writeFileSync(args[args.length - 1], fastWav);
          return { status: 0 };
        },
      });
      assert.equal(epPpLive.renderedCount, 1);
      const epPpLine = epPpLive.lines[0];
      if (epPpLine.mode !== 'live') throw new Error('Expected live episode line');
      assert.equal(epPpLine.detectedFormat, 'wav');
      assert.equal(epPpLine.sha256, computeSha256(fastWav));
      assert.equal(epPpLine.tempo, 1.15);
      assert.equal(epPpLine.maxPauseSec, 0.3);

      let resumedFetches = 0;
      const epPpResume = await renderEpisodeManifestVoices({
        episode: 'ep00',
        lines: ['ep00_l001'],
        outputFormat: 'mp3_44100_192',
        tempo: 1.15,
        maxPauseSec: 0.3,
        skipExisting: true,
        rootDir: repoRoot,
        vaultDir: path.join(tmpDir, 'ep-vault'),
        env: {},
        live: true,
        fetchImpl: (async () => {
          resumedFetches += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(resumedFetches, 0);
      assert.equal(epPpResume.skippedExistingCount, 1);
      assert.equal(epPpResume.lines[0].sha256, computeSha256(fastWav));

      // 6. CLI parsing for --tempo & --max-pause-sec
      const singlePpCli = parseVoiceRenderCliArgs([
        '--provider',
        'openai',
        '--voice',
        'cedar',
        '--text',
        'Check the gate.',
        '--tempo',
        '1.15',
        '--max-pause-sec',
        '0.25',
        '--out',
        'mercer.mp3',
      ]);
      assert.equal(singlePpCli.tempo, 1.15);
      assert.equal(singlePpCli.maxPauseSec, 0.25);

      const epPpCli = parseVoiceRenderCliArgs([
        '--episode',
        'ep00',
        '--tempo',
        '1.2',
        '--max-pause-sec',
        '0.3',
      ]);
      assert.equal(epPpCli.tempo, 1.2);
      assert.equal(epPpCli.maxPauseSec, 0.3);

      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--voice',
            'cedar',
            '--text',
            'Hi.',
            '--tempo',
            '2.0',
            '--out',
            'x.wav',
          ]),
        /Invalid voice tempo/,
      );
      assert.throws(
        () =>
          parseVoiceRenderCliArgs([
            '--voice',
            'cedar',
            '--text',
            'Hi.',
            '--max-pause-sec',
            '0.05',
            '--out',
            'x.wav',
          ]),
        /Invalid maxPauseSec/,
      );

      // 7. Real ffmpeg integration smoke test if discoverFfmpegBinary finds ffmpeg
      const realFfmpeg = discoverFfmpegBinary();
      if (realFfmpeg) {
        const toneA = buildRawPcm16LeBuffer(24000, 0.4, 6000, 1);
        const silence = Buffer.alloc(Math.round(24000 * 0.6) * 2);
        const toneB = buildRawPcm16LeBuffer(24000, 0.4, 6000, 1);
        const gappedWav = wrapPcm16LeToWav(Buffer.concat([toneA, silence, toneB]), 24000, 1);

        const realProcessed = postProcessVoiceAudioBuffer({
          audioBuffer: gappedWav,
          detectedFormat: 'wav',
          tempo: 1.25,
          maxPauseSec: 0.2,
        });
        assert.equal(realProcessed.detectedFormat, 'wav');
        assert.ok(realProcessed.buffer.byteLength < gappedWav.byteLength);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('ElevenLabs pcm_24000 negative sample wrapping and --profile-pacing presets', () => {
  it('wraps pcm_24000 raw PCM starting with 0xff 0xff (-1 sample) into a valid RIFF wav instead of misclassifying as mp3', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-pcm-neg1-'));
    try {
      const rawPcm = buildRawPcm16LeBuffer(24000, 1.0, 4096, 1);
      // Force initial samples to -1 (0xff, 0xff) followed by 0x00, 0x00, which mimics an MPEG frame sync header
      rawPcm[0] = 0xff;
      rawPcm[1] = 0xff;
      rawPcm[2] = 0x00;
      rawPcm[3] = 0x00;
      assert.equal(detectAudioFormat(rawPcm), 'mp3');

      const expectedWav = wrapPcm16LeToWav(rawPcm, 24000, 1);
      const res = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceKasuf01',
        text: 'You must return before sunset.',
        outName: 'tts/kasuf_neg1.mp3',
        outputFormat: 'pcm_24000',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: 'el-neg1-secret-111' },
        live: true,
        fetchImpl: (async () =>
          new Response(new Uint8Array(rawPcm), { status: 200 })) as typeof fetch,
      });

      if (res.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(res.detectedFormat, 'wav');
      assert.equal(res.outputFormat, 'pcm_24000');
      assert.equal(
        res.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'tts', 'kasuf_neg1.wav'),
      );
      const written = fs.readFileSync(res.outputPath);
      assert.equal(detectAudioFormat(written), 'wav');
      assert.deepEqual(written, expectedWav);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('wraps OpenRouter SSE pcm16 starting with 0xff 0xff (-1 sample) into a valid RIFF wav instead of misclassifying as mp3', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-or-pcm-neg1-'));
    try {
      const rawPcm = buildRawPcm16LeBuffer(24000, 1.0, 4096, 1);
      // Force initial samples to -1, +1 (0xff, 0xff, 0x01, 0x00), which mimics an MPEG frame sync header
      rawPcm[0] = 0xff;
      rawPcm[1] = 0xff;
      rawPcm[2] = 0x01;
      rawPcm[3] = 0x00;
      assert.equal(detectAudioFormat(rawPcm), 'mp3');

      const expectedWav = wrapPcm16LeToWav(rawPcm, 24000, 1);
      const sseBody = [
        `data: ${JSON.stringify({
          choices: [
            {
              delta: {
                audio: {
                  data: rawPcm.toString('base64'),
                  transcript: 'Hold your fire, men of Earth.',
                },
              },
            },
          ],
        })}`,
        'data: [DONE]',
        '',
      ].join('\n');

      const res = await renderVoiceAsset({
        provider: 'openrouter',
        voice: 'echo',
        text: 'Hold your fire, men of Earth.',
        outName: 'auditions/greeter_neg1.wav',
        rootDir: tmpDir,
        env: { OPENROUTER_API_KEY: 'sk-or-neg1-secret-111' },
        live: true,
        fetchImpl: (async () =>
          new Response(sseBody, {
            status: 200,
            headers: { 'Content-Type': 'text/event-stream' },
          })) as typeof fetch,
      });

      if (res.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(res.qa.sampleRate, 24000);
      assert.equal(res.qa.durationSec, 1);
      const written = fs.readFileSync(res.outputPath);
      assert.equal(detectAudioFormat(written), 'wav');
      assert.deepEqual(written, expectedWav);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('resolves DEFAULT_PROFILE_PACING_OVERRIDES only when profilePacing is true and preserves explicit overrides', () => {
    assert.deepEqual(DEFAULT_PROFILE_PACING_OVERRIDES.vp_hammond, {
      standard_banter: {
        voiceTag: '[brisk, matter-of-fact]',
        maxPauseSec: 0.25,
        tempo: 1.08,
      },
      reflective: {
        maxPauseSec: 0.35,
        tempo: 1.04,
      },
    });
    assert.equal(DEFAULT_PROFILE_PACING_OVERRIDES.vp_kasuf, undefined);

    // Disabled by default (profilePacing omitted or false)
    assert.deepEqual(
      resolveEffectiveVoicePacing({
        voiceProfileId: 'vp_hammond',
        pacingMode: 'standard_banter',
      }),
      {
        voiceTag: undefined,
        stability: undefined,
        maxPauseSec: undefined,
        tempo: undefined,
      },
    );
    assert.deepEqual(
      resolveEffectiveVoicePacing({
        profilePacing: false,
        voiceProfileId: 'vp_hammond',
        pacingMode: 'standard_banter',
        tempo: 1.05,
      }),
      {
        voiceTag: undefined,
        stability: undefined,
        maxPauseSec: undefined,
        tempo: 1.05,
      },
    );

    // Enabled for vp_hammond standard_banter and reflective
    assert.deepEqual(
      resolveEffectiveVoicePacing({
        profilePacing: true,
        voiceProfileId: 'vp_hammond',
        pacingMode: 'standard_banter',
      }),
      {
        voiceTag: '[brisk, matter-of-fact]',
        stability: undefined,
        maxPauseSec: 0.25,
        tempo: 1.08,
      },
    );
    assert.deepEqual(
      resolveEffectiveVoicePacing({
        profilePacing: true,
        voiceProfileId: 'vp_hammond',
        pacingMode: 'reflective',
      }),
      {
        voiceTag: undefined,
        stability: undefined,
        maxPauseSec: 0.35,
        tempo: 1.04,
      },
    );

    // Explicit fields win over presets (including explicit stability=0.5 or 1)
    assert.deepEqual(
      resolveEffectiveVoicePacing({
        profilePacing: true,
        voiceProfileId: 'vp_hammond',
        pacingMode: 'standard_banter',
        voiceTag: '[calmly]',
        stability: 0.5,
        maxPauseSec: 0.35,
        tempo: 1.1,
      }),
      {
        voiceTag: '[calmly]',
        stability: 0.5,
        maxPauseSec: 0.35,
        tempo: 1.1,
      },
    );

    // Non-overridden profiles (vp_kasuf, vp_mercer) stay untouched
    for (const profileId of ['vp_kasuf', 'vp_mercer']) {
      assert.deepEqual(
        resolveEffectiveVoicePacing({
          profilePacing: true,
          voiceProfileId: profileId,
          pacingMode: 'standard_banter',
        }),
        {
          voiceTag: undefined,
          stability: undefined,
          maxPauseSec: undefined,
          tempo: undefined,
        },
      );
    }
  });

  it('parses --profile-pacing in single and episode modes and rejects it in incompatible modes', () => {
    const singleParsed = parseVoiceRenderCliArgs([
      '--provider',
      'elevenlabs',
      '--voice',
      'ElVoiceHammond01',
      '--voice-profile',
      'vp_hammond',
      '--text',
      'Chevron seven is locked.',
      '--profile-pacing',
      '--out',
      'hammond.wav',
    ]);
    assert.equal(singleParsed.mode, 'single');
    assert.equal(singleParsed.profilePacing, true);

    const epParsed = parseVoiceRenderCliArgs([
      '--episode',
      'ep00',
      '--profile-pacing',
      '--tempo',
      '1.18',
    ]);
    assert.equal(epParsed.mode, 'episode');
    assert.equal(epParsed.profilePacing, true);
    assert.equal(epParsed.tempo, 1.18);

    for (const badArgs of [
      ['--plan', 'docs/voice-audition-plan.json', '--profile-pacing'],
      ['--sync-dictionaries', '--profile-pacing'],
      [
        '--save-voice',
        'gen_01',
        '--voice-name',
        'TestVoice',
        '--voice-description',
        'Twenty chars minimum description here.',
        '--profile-pacing',
      ],
      ['--delete-voice', 'Voice01', '--profile-pacing'],
      ['--add-shared-voice', 'Shared01', '--voice-name', 'TestVoice', '--profile-pacing'],
    ]) {
      assert.throws(() => parseVoiceRenderCliArgs(badArgs));
    }
  });

  it('applies --profile-pacing in single-line and --episode dry-run + live execution while letting explicit overrides win', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-profile-pacing-'));
    try {
      const repoRoot = process.cwd();
      const fakeFfmpeg = path.join(tmpDir, 'fake-ffmpeg');
      fs.writeFileSync(fakeFfmpeg, '#!/bin/sh\nexit 0\n', { mode: 0o755 });

      // 1. Single-line dry-run: vp_hammond standard_banter and reflective get presets; explicit overrides win; vp_kasuf gets no preset
      const hammondStdDry = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceHammond01',
        voiceProfileId: 'vp_hammond',
        pacingMode: 'standard_banter',
        text: 'Chevron seven is locked.',
        outName: 'tts/hammond_std_preset.mp3',
        profilePacing: true,
        rootDir: tmpDir,
        env: {},
      });
      if (hammondStdDry.mode !== 'dry-run') throw new Error('Expected dry-run');
      assert.equal(hammondStdDry.voiceTag, '[brisk, matter-of-fact]');
      assert.equal(hammondStdDry.stability, undefined);
      assert.equal(hammondStdDry.maxPauseSec, 0.25);
      assert.equal(hammondStdDry.tempo, 1.08);
      assert.equal(
        hammondStdDry.spokenText,
        '[brisk, matter-of-fact] Chevron seven is locked.',
      );
      assert.equal(
        hammondStdDry.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'tts', 'hammond_std_preset.wav'),
      );

      const hammondReflectiveDry = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceHammond01',
        voiceProfileId: 'vp_hammond',
        pacingMode: 'reflective',
        text: 'We owe those people better.',
        outName: 'tts/hammond_reflective_preset.mp3',
        profilePacing: true,
        rootDir: tmpDir,
        env: {},
      });
      if (hammondReflectiveDry.mode !== 'dry-run') throw new Error('Expected dry-run');
      assert.equal(hammondReflectiveDry.voiceTag, undefined);
      assert.equal(hammondReflectiveDry.stability, undefined);
      assert.equal(hammondReflectiveDry.maxPauseSec, 0.35);
      assert.equal(hammondReflectiveDry.tempo, 1.04);
      assert.equal(hammondReflectiveDry.spokenText, '[quietly] We owe those people better.');
      assert.equal(
        hammondReflectiveDry.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'tts', 'hammond_reflective_preset.wav'),
      );

      const hammondOverrideDry = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceHammond01',
        voiceProfileId: 'vp_hammond',
        pacingMode: 'standard_banter',
        text: 'Chevron seven is locked.',
        outName: 'tts/hammond_override.wav',
        profilePacing: true,
        tempo: 1.15,
        voiceTag: '[calmly]',
        stability: 0.5,
        maxPauseSec: 0.35,
        rootDir: tmpDir,
        env: {},
      });
      if (hammondOverrideDry.mode !== 'dry-run') throw new Error('Expected dry-run');
      assert.equal(hammondOverrideDry.voiceTag, '[calmly]');
      assert.equal(hammondOverrideDry.stability, 0.5);
      assert.equal(hammondOverrideDry.maxPauseSec, 0.35);
      assert.equal(hammondOverrideDry.tempo, 1.15);
      assert.equal(hammondOverrideDry.spokenText, '[calmly] Chevron seven is locked.');

      const kasufDry = await renderVoiceAsset({
        provider: 'elevenlabs',
        voice: 'ElVoiceKasuf01',
        voiceProfileId: 'vp_kasuf',
        pacingMode: 'standard_banter',
        text: 'My people saw the sky burn.',
        outName: 'tts/kasuf_no_preset.mp3',
        profilePacing: true,
        rootDir: tmpDir,
        env: {},
      });
      if (kasufDry.mode !== 'dry-run') throw new Error('Expected dry-run');
      assert.equal(kasufDry.voiceTag, undefined);
      assert.equal(kasufDry.stability, undefined);
      assert.equal(kasufDry.maxPauseSec, undefined);
      assert.equal(kasufDry.tempo, undefined);
      assert.equal(kasufDry.spokenText, 'My people saw the sky burn.');
      assert.equal(
        kasufDry.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'tts', 'kasuf_no_preset.mp3'),
      );

      // 2. --episode dry-run on ep00: vp_hammond gets preset while vp_mercer stays untouched
      const ep00Dry = await renderEpisodeManifestVoices({
        episode: 'ep00',
        lines: ['ep00_l001', 'ep00_l007'],
        profilePacing: true,
        rootDir: repoRoot,
        vaultDir: path.join(tmpDir, 'ep00-vault'),
        env: {},
      });
      const hammondDry = ep00Dry.lines.find((l) => l.lineId === 'ep00_l001');
      const mercerDry = ep00Dry.lines.find((l) => l.lineId === 'ep00_l007');
      assert.ok(hammondDry && mercerDry);
      assert.equal(hammondDry.voiceTag, '[brisk, matter-of-fact]');
      assert.equal(hammondDry.maxPauseSec, 0.25);
      assert.equal(hammondDry.tempo, 1.08);
      assert.equal(mercerDry.voiceTag, undefined);
      assert.equal(mercerDry.maxPauseSec, undefined);
      assert.equal(mercerDry.tempo, undefined);

      // 3. --episode live + --skip-existing on custom manifest covering vp_hammond, vp_kasuf, vp_mercer
      const customManifest = JSON.parse(
        JSON.stringify(ep00PrologueManifest),
      ) as EpisodeManifest;
      customManifest.voiceProfiles.vp_kasuf = {
        ...structuredClone(customManifest.voiceProfiles.vp_hammond),
        id: 'vp_kasuf',
        characterName: 'Kasuf',
        unitId: 'abydos_kasuf',
        cultureVoiceId: 'culture_abydonian',
        actorPrompt: 'Older weathered desert elder with earnest steady cadence.',
        elevenlabsVoiceId: 'ElVoiceKasufTest01',
        openaiVoice: 'ballad',
      };
      const firstNode = Object.values(customManifest.dialogueGraph.nodes)[0];
      const kasufStdText = 'The desert remembers what the sky sends.';
      const kasufStdTone = 'Urgent elder warning.';
      const kasufHoText = 'Move into the ridge cover now.';
      const kasufHoTone = 'Rapid warning.';
      firstNode.lines.push(
        {
          id: 'ep00_kasuf_std',
          voiceProfile: 'vp_kasuf',
          speakerName: 'Kasuf',
          text: kasufStdText,
          toneInstruction: kasufStdTone,
          pacingMode: 'standard_banter',
          audioEffect: 'none',
          ttsCacheKey: computeTtsCacheKey('vp_kasuf', kasufStdText, kasufStdTone, 'none'),
        },
        {
          id: 'ep00_kasuf_ho',
          voiceProfile: 'vp_kasuf',
          speakerName: 'Kasuf',
          text: kasufHoText,
          toneInstruction: kasufHoTone,
          pacingMode: 'high_octane',
          audioEffect: 'none',
          ttsCacheKey: computeTtsCacheKey('vp_kasuf', kasufHoText, kasufHoTone, 'none'),
        },
      );
      const customManifestPath = path.join(tmpDir, 'custom-ep-manifest.json');
      fs.writeFileSync(customManifestPath, JSON.stringify(customManifest, null, 2), 'utf8');

      const rawMp3 = buildTestMp3Buffer(120);
      const fastWav = buildTestWavBuffer(24000, 1.5, 4096, 1);
      const capturedBodies: Array<{ url: string; body: Record<string, unknown> }> = [];
      const epVault = path.join(tmpDir, 'custom-ep-vault');
      const targetLines = ['ep00_l001', 'ep00_kasuf_std', 'ep00_kasuf_ho', 'ep00_l007'];

      const customLive = await renderEpisodeManifestVoices({
        episode: customManifestPath,
        lines: targetLines,
        outputFormat: 'mp3_44100_192',
        profilePacing: true,
        rootDir: tmpDir,
        vaultDir: epVault,
        env: { ELEVENLABS_API_KEY: 'el-profile-pacing-secret', FFMPEG_BIN: fakeFfmpeg },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          capturedBodies.push({
            url: String(url),
            body: JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>,
          });
          return new Response(new Uint8Array(rawMp3), { status: 200 });
        }) as typeof fetch,
        execFfmpegImpl: (_bin, args) => {
          fs.writeFileSync(args[args.length - 1], fastWav);
          return { status: 0 };
        },
      });

      assert.equal(customLive.renderedCount, 4);
      const lHammond = customLive.lines.find((l) => l.lineId === 'ep00_l001');
      const lKasufStd = customLive.lines.find((l) => l.lineId === 'ep00_kasuf_std');
      const lKasufHo = customLive.lines.find((l) => l.lineId === 'ep00_kasuf_ho');
      const lMercer = customLive.lines.find((l) => l.lineId === 'ep00_l007');
      if (
        !lHammond ||
        lHammond.mode !== 'live' ||
        !lKasufStd ||
        lKasufStd.mode !== 'live' ||
        !lKasufHo ||
        lKasufHo.mode !== 'live' ||
        !lMercer ||
        lMercer.mode !== 'live'
      ) {
        throw new Error('Expected live results for all 4 lines');
      }

      assert.equal(lHammond.detectedFormat, 'wav');
      assert.equal(lHammond.tempo, 1.08);
      assert.equal(lHammond.maxPauseSec, 0.25);
      assert.equal(lHammond.voiceTag, '[brisk, matter-of-fact]');

      // Kasuf had no preset, so both standard_banter and high_octane stayed un-accelerated mp3
      assert.equal(lKasufStd.detectedFormat, 'mp3');
      assert.equal(lKasufStd.tempo, undefined);
      assert.equal(lKasufStd.maxPauseSec, undefined);
      assert.equal(lKasufStd.stability, undefined);
      assert.equal(lKasufStd.voiceTag, undefined);
      assert.equal(lKasufStd.spokenText, kasufStdText);

      assert.equal(lKasufHo.detectedFormat, 'mp3');
      assert.equal(lKasufHo.tempo, undefined);
      assert.equal(lKasufHo.maxPauseSec, undefined);
      assert.equal(lKasufHo.stability, 0);
      assert.equal(lKasufHo.spokenText, '[tense] [rushed] Move into the ridge cover now.');

      // Mercer had no preset, so output stayed mp3 with no post-processing
      assert.equal(lMercer.detectedFormat, 'mp3');
      assert.equal(lMercer.tempo, undefined);
      assert.equal(lMercer.maxPauseSec, undefined);

      // Verify ElevenLabs request bodies for Kasuf standard_banter (untouched) and high_octane (applyElevenLabsPacingTag + stability=0)
      const kasufStdReq = capturedBodies.find(
        (c) =>
          c.url.includes('/ElVoiceKasufTest01') &&
          typeof c.body.text === 'string' &&
          c.body.text.includes('The desert remembers'),
      );
      assert.ok(kasufStdReq);
      assert.equal(kasufStdReq.body.text, kasufStdText);
      assert.equal(kasufStdReq.body.voice_settings, undefined);

      const kasufHoReq = capturedBodies.find(
        (c) =>
          c.url.includes('/ElVoiceKasufTest01') &&
          typeof c.body.text === 'string' &&
          c.body.text.includes('Move into the ridge cover now.'),
      );
      assert.ok(kasufHoReq);
      assert.equal(
        kasufHoReq.body.text,
        '[tense] [rushed] Move into the ridge cover now.',
      );
      assert.deepEqual(kasufHoReq.body.voice_settings, { stability: 0 });

      // Resume with --skip-existing must find .wav for vp_hammond and .mp3 for vp_kasuf and vp_mercer
      let resumeFetchCount = 0;
      const customResume = await renderEpisodeManifestVoices({
        episode: customManifestPath,
        lines: targetLines,
        outputFormat: 'mp3_44100_192',
        profilePacing: true,
        skipExisting: true,
        rootDir: tmpDir,
        vaultDir: epVault,
        env: {},
        live: true,
        fetchImpl: (async () => {
          resumeFetchCount += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(resumeFetchCount, 0);
      assert.equal(customResume.skippedExistingCount, 4);
      assert.equal(customResume.lines.find((l) => l.lineId === 'ep00_l001')?.detectedFormat, 'wav');
      assert.equal(
        customResume.lines.find((l) => l.lineId === 'ep00_kasuf_std')?.detectedFormat,
        'mp3',
      );
      assert.equal(
        customResume.lines.find((l) => l.lineId === 'ep00_kasuf_ho')?.detectedFormat,
        'mp3',
      );
      assert.equal(customResume.lines.find((l) => l.lineId === 'ep00_l007')?.detectedFormat, 'mp3');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
