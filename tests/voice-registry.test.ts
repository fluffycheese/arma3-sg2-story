import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  DEFAULT_PROFILE_PACING_OVERRIDES,
  parseVoiceRenderCliArgs,
  runVoiceRenderCli,
} from '../src/assets/render-voice.ts';
import {
  listProfilePacingOverrides,
  listVoiceCultureIds,
  listVoiceProfileIds,
  loadPhoneticsRegistry,
  loadVoiceRegistry,
  resolveVoiceProfileSpec,
  toEpisodeVoiceProfileSpec,
} from '../src/assets/voice-registry.ts';
import {
  ELEVENLABS_DICTIONARY_NAMES,
  ELEVENLABS_REGISTER_ALIAS_ENTRIES,
  ELEVENLABS_SHARED_DICTIONARY_RULES,
  PHONETIC_GLOSSARY,
  SPOKEN_INPUT_GLOSSARY,
} from '../src/cast/phonetics.ts';
import {
  COLLOQUIAL_EARTH_CULTURES,
  COLLOQUIAL_EARTH_PROFILES,
  SCHOLARLY_OR_NATIVE_CULTURES,
  SCHOLARLY_OR_NATIVE_PROFILES,
  TIER1_VOICE_PROFILES,
} from '../src/cast/voice-profiles.ts';
import { ep00PrologueManifest } from '../src/episodes/ep00/index.ts';
import { ep01CartoucheQuarryManifest } from '../src/episodes/ep01/index.ts';

describe('loadVoiceRegistry, phonetics single source of truth, and ep00 parity', () => {
  it('loads all docs/voice/{cultures,profiles}/*.yaml and docs/voice/phonetics.yaml cleanly', () => {
    const registry = loadVoiceRegistry(process.cwd());

    assert.equal(registry.culturesById.size, 5);
    assert.equal(registry.profilesById.size, 17);
    assert.ok(registry.phonetics);
    assert.equal(registry.phonetics.phoneticGlossary.length, 22);
    assert.equal(registry.phonetics.spokenInputGlossary.length, 36);
    assert.equal(registry.phonetics.elevenlabsSharedDictionaryRules.length, 18);
    assert.equal(registry.phonetics.elevenlabsRegisterAliasEntries.length, 49);

    // Single source of truth parity with src/cast/phonetics.ts
    assert.deepEqual(PHONETIC_GLOSSARY, registry.phonetics.phoneticGlossary);
    assert.deepEqual(SPOKEN_INPUT_GLOSSARY, registry.phonetics.spokenInputGlossary);
    assert.deepEqual(
      ELEVENLABS_SHARED_DICTIONARY_RULES,
      registry.phonetics.elevenlabsSharedDictionaryRules,
    );
    assert.deepEqual(
      ELEVENLABS_REGISTER_ALIAS_ENTRIES,
      registry.phonetics.elevenlabsRegisterAliasEntries,
    );
    assert.equal(
      ELEVENLABS_DICTIONARY_NAMES.colloquial_earth_military,
      'sg2_colloquial_military',
    );
    assert.equal(ELEVENLABS_DICTIONARY_NAMES.scholarly_or_native, 'sg2_scholarly_native');

    // Single source of truth parity with src/cast/voice-profiles.ts and pacing.ts
    assert.equal(SCHOLARLY_OR_NATIVE_PROFILES.size, 13);
    assert.equal(COLLOQUIAL_EARTH_PROFILES.size, 4);
    assert.equal(SCHOLARLY_OR_NATIVE_CULTURES.size, 3);
    assert.equal(COLLOQUIAL_EARTH_CULTURES.size, 2);
    assert.deepEqual(
      listProfilePacingOverrides(process.cwd()),
      DEFAULT_PROFILE_PACING_OVERRIDES,
    );

    const profileIds = listVoiceProfileIds(process.cwd());
    const cultureIds = listVoiceCultureIds(process.cwd());
    assert.equal(profileIds.length, 17);
    assert.equal(cultureIds.length, 5);
    assert.ok(profileIds.includes('vp_talia'));
    assert.ok(profileIds.includes('vp_baken'));

    const baken = resolveVoiceProfileSpec('vp_baken', process.cwd());
    assert.ok(baken);
    assert.equal(baken.castingTier, 'recurring_guest');
    assert.equal(baken.cultureVoiceId, 'culture_jaffa');
    assert.equal(baken.elevenlabsVoiceId, 'YVZEUdYBt7m9hsnGPzRv');

    // 100% parity with ep00PrologueManifest.voiceProfiles and TIER1_VOICE_PROFILES
    for (const [vpId, manifestVp] of Object.entries(ep00PrologueManifest.voiceProfiles)) {
      const found = registry.profilesById.get(vpId);
      assert.ok(found, `Missing Voice Profile "${vpId}" in docs/voice/profiles/`);
      assert.deepEqual(toEpisodeVoiceProfileSpec(found.profile), manifestVp);
      assert.deepEqual(TIER1_VOICE_PROFILES[vpId], manifestVp);
      assert.ok(
        registry.culturesById.has(manifestVp.cultureVoiceId),
        `Missing Culture Voice Guide "${manifestVp.cultureVoiceId}" in docs/voice/cultures/`,
      );
    }

    // 100% parity with ep01CartoucheQuarryManifest.voiceProfiles
    for (const [vpId, manifestVp] of Object.entries(ep01CartoucheQuarryManifest.voiceProfiles)) {
      const found = registry.profilesById.get(vpId);
      assert.ok(found, `Missing Voice Profile "${vpId}" in docs/voice/profiles/`);
      assert.deepEqual(toEpisodeVoiceProfileSpec(found.profile), manifestVp);
      assert.ok(
        registry.culturesById.has(manifestVp.cultureVoiceId),
        `Missing Culture Voice Guide "${manifestVp.cultureVoiceId}" in docs/voice/cultures/`,
      );
    }
  });

  it('supports voice:render --list and --voice-profile dry-run resolution from docs/voice/', async () => {
    assert.equal(parseVoiceRenderCliArgs(['--list']).list, true);
    assert.throws(
      () => parseVoiceRenderCliArgs(['--list', '--episode', 'ep00']),
      /--list cannot be combined/,
    );

    const logs: string[] = [];
    const origLog = console.log;
    console.log = (...args: unknown[]) => {
      logs.push(args.map((a) => String(a)).join(' '));
    };
    try {
      await runVoiceRenderCli(['--list'], {}, process.cwd());
      const listed = JSON.parse(logs[0]) as {
        profileCount: number;
        cultureCount: number;
        profiles: Array<{ id: string }>;
      };
      assert.equal(listed.profileCount, 17);
      assert.equal(listed.cultureCount, 5);
      assert.ok(listed.profiles.some((p) => p.id === 'vp_mercer'));
      assert.ok(listed.profiles.some((p) => p.id === 'vp_khnum'));

      logs.length = 0;
      await runVoiceRenderCli(
        [
          '--provider',
          'elevenlabs',
          '--voice-profile',
          'vp_baken',
          '--text',
          "Drop your weapons near the Chappa'ai.",
          '--out',
          'baken_test.wav',
          '--dry-run',
        ],
        {},
        process.cwd(),
      );
      const jsonIdx = logs.findIndex((l) => l.trim().startsWith('{'));
      assert.ok(jsonIdx >= 0);
      const dry = JSON.parse(logs[jsonIdx]) as {
        mode: string;
        voice: string;
        phoneticRegister: string;
      };
      assert.equal(dry.mode, 'dry-run');
      assert.equal(dry.voice, 'YVZEUdYBt7m9hsnGPzRv');
      assert.equal(dry.phoneticRegister, 'scholarly_or_native');

      await assert.rejects(
        runVoiceRenderCli(
          [
            '--voice-profile',
            'vp_hathor',
            '--text',
            'Pending guest profile.',
            '--out',
            'hathor.wav',
            '--dry-run',
          ],
          {},
          process.cwd(),
        ),
        /has no locked voice ID/,
      );
    } finally {
      console.log = origLog;
    }
  });

  it('rejects mismatched filename/id, duplicate IDs, Tier 1 collisions, and missing phonetics.yaml', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-voice-reg-'));
    try {
      assert.throws(() => loadPhoneticsRegistry(tmpDir), /Missing phonetic registry file/);

      const culturesDir = path.join(tmpDir, 'docs/voice/cultures');
      const profilesDir = path.join(tmpDir, 'docs/voice/profiles');
      fs.mkdirSync(culturesDir, { recursive: true });
      fs.mkdirSync(profilesDir, { recursive: true });

      fs.writeFileSync(
        path.join(culturesDir, 'culture_a.yaml'),
        [
          'id: culture_wrong',
          'originScope: Test',
          'defaultPhoneticRegister: colloquial_earth_military',
          'dialectRootAndAccent: Test accent',
          'cadenceFormalityAndSpeechRules: Test rules',
        ].join('\n'),
        'utf8',
      );
      assert.throws(() => loadVoiceRegistry(tmpDir), /must match filename/);

      fs.writeFileSync(
        path.join(culturesDir, 'culture_a.yaml'),
        [
          'id: culture_a',
          'originScope: Test',
          'defaultPhoneticRegister: colloquial_earth_military',
          'dialectRootAndAccent: Test accent',
          'cadenceFormalityAndSpeechRules: Test rules',
        ].join('\n'),
        'utf8',
      );

      fs.writeFileSync(
        path.join(profilesDir, 'vp_one.yaml'),
        [
          'id: vp_one',
          'characterName: One',
          'castingTier: regular',
          'cultureVoiceId: culture_a',
          'phoneticRegister: colloquial_earth_military',
          'status: locked',
          'openaiVoice: cedar',
        ].join('\n'),
        'utf8',
      );
      fs.writeFileSync(
        path.join(profilesDir, 'vp_two.yaml'),
        [
          'id: vp_two',
          'characterName: Two',
          'castingTier: regular',
          'cultureVoiceId: culture_a',
          'phoneticRegister: colloquial_earth_military',
          'status: locked',
          'openaiVoice: Cedar',
        ].join('\n'),
        'utf8',
      );
      assert.throws(() => loadVoiceRegistry(tmpDir), /Tier 1 openaiVoice "Cedar" collides/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
