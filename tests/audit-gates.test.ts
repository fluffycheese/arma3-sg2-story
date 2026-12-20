import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { parseAuditGatesCliArgs, runAuditGates } from '../scripts/audit-gates.mjs';
import { runPrecommitChecks } from '../scripts/precommit.mjs';
import { compileEpisodeManifest } from '../src/build-manifests.ts';
import type { EpisodeManifest } from '../src/schema/manifest.ts';

const GUIDE_NAMES = [
  'ART-DIRECTOR.md',
  'COORDINATOR.md',
  'DIALOGUE-WRITER.md',
  'LORE-MOD-RESEARCHER.md',
  'LORE-VALIDATOR.md',
  'MUSIC-DIRECTOR.md',
  'STORY-ARCHITECT.md',
  'VOICE-DIRECTOR.md',
];

function createMinimalValidFixtureRoot(): string {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-gates-fixture-'));

  const agentsLines = [
    '# Fixture AGENTS',
    'Use the 2 canonical terms in CONTEXT.md.',
    ...GUIDE_NAMES.map((g) => `- docs/agents/${g}`),
  ];
  fs.writeFileSync(path.join(tmpDir, 'AGENTS.md'), `${agentsLines.join('\n')}\n`, 'utf8');
  fs.symlinkSync('AGENTS.md', path.join(tmpDir, 'CLAUDE.md'));
  fs.symlinkSync('AGENTS.md', path.join(tmpDir, 'GEMINI.md'));

  fs.mkdirSync(path.join(tmpDir, 'docs/agents'), { recursive: true });
  for (const guide of GUIDE_NAMES) {
    fs.writeFileSync(path.join(tmpDir, 'docs/agents', guide), `# ${guide}\n`, 'utf8');
  }

  fs.writeFileSync(path.join(tmpDir, '.gitignore'), '.sg2-vault/\n.env\n', 'utf8');
  fs.writeFileSync(
    path.join(tmpDir, 'example.env'),
    [
      'SG2_R2_BUCKET=sg2-media-vault',
      'CLOUDFLARE_ACCOUNT_ID=',
      'R2_ACCESS_KEY_ID=',
      'R2_SECRET_ACCESS_KEY=',
      'OPENAI_API_KEY=',
      'OPENROUTER_API_KEY=',
      'ELEVENLABS_API_KEY=',
      'OPENAI_IMAGE_MODEL=gpt-image-1.5',
      'OPENROUTER_MUSIC_PILOT_MODEL=google/lyria-3-clip-preview',
      'OPENROUTER_MUSIC_MASTER_MODEL=google/lyria-3-pro-preview',
      'ELEVENLABS_MUSIC_MODEL=music_v2_5',
      'OPENAI_TTS_MODEL=gpt-4o-mini-tts',
    ].join('\n') + '\n',
    'utf8',
  );

  fs.writeFileSync(
    path.join(tmpDir, 'CONTEXT.md'),
    ['**Season**: test', '**Episode**: test'].join('\n\n') + '\n',
    'utf8',
  );

  fs.mkdirSync(path.join(tmpDir, 'docs/adr'), { recursive: true });
  fs.writeFileSync(path.join(tmpDir, 'docs/adr/0001-first.md'), '# ADR 1\n', 'utf8');
  fs.writeFileSync(path.join(tmpDir, 'docs/adr/0002-second.md'), '# ADR 2\n', 'utf8');
  fs.writeFileSync(
    path.join(tmpDir, 'README.md'),
    '0001-first.md\n0002-second.md\n',
    'utf8',
  );

  for (const doc of ['VOICE-BIBLE.md', 'ART-BIBLE.md', 'MUSIC-BIBLE.md', 'BACKLOG.md', 'SEASON-1-BIBLE.md']) {
    fs.writeFileSync(path.join(tmpDir, 'docs', doc), `# ${doc}\n`, 'utf8');
  }
  fs.mkdirSync(path.join(tmpDir, 'docs/episodes'), { recursive: true });
  fs.writeFileSync(
    path.join(tmpDir, 'docs/episodes/ep00-prologue.md'),
    '# Ep00\n```mermaid\nflowchart TD\n  A --> B\n```\n',
    'utf8',
  );

  return tmpDir;
}

describe('audit-gates runner, --gate filtering, and --json output', () => {
  it('parses --gate (repeatable and comma-separated) and --json flags cleanly', () => {
    assert.deepEqual(parseAuditGatesCliArgs([]), {
      gates: [1, 2, 3, 4],
      json: false,
      help: false,
    });
    assert.deepEqual(parseAuditGatesCliArgs(['--gate', '3', '--gate', '1', '--json']), {
      gates: [1, 3],
      json: true,
      help: false,
    });
    assert.deepEqual(parseAuditGatesCliArgs(['--gate=4,2', '--gate', '2,1']), {
      gates: [1, 2, 4],
      json: false,
      help: false,
    });

    assert.throws(() => parseAuditGatesCliArgs(['--gate', '5']), /Invalid gate/);
    assert.throws(() => parseAuditGatesCliArgs(['--gate']), /Missing value/);
    assert.throws(() => parseAuditGatesCliArgs(['--bogus']), /Unknown audit:gates argument/);
  });

  it('emits an empty JSON array on the clean repository via CLI --json', () => {
    const stdout = execFileSync(process.execPath, ['scripts/audit-gates.mjs', '--json'], {
      cwd: process.cwd(),
      encoding: 'utf8',
    });
    const parsed = JSON.parse(stdout) as unknown;
    assert.deepEqual(parsed, []);
  });

  it('allows >140 lines in agent guides under 10240 bytes while catching Gate 1/2 violations in --json format', () => {
    const tmpDir = createMinimalValidFixtureRoot();
    try {
      // >140 lines but well under 10,240 bytes must PASS Gate 1 (ADR-0012 decision 5)
      const longGuide = Array.from({ length: 180 }, (_, idx) => `Line ${idx + 1}`).join('\n');
      assert.ok(Buffer.byteLength(longGuide, 'utf8') < 10240);
      fs.writeFileSync(path.join(tmpDir, 'docs/agents/DIALOGUE-WRITER.md'), longGuide, 'utf8');

      const cleanResult = runAuditGates({
        rootDir: tmpDir,
        gates: [1, 2],
        skipSiblingCheck: true,
      });
      assert.equal(cleanResult.passed, true);
      assert.deepEqual(cleanResult.violations, []);

      // Inject Gate 1 + Gate 2 violations
      fs.writeFileSync(path.join(tmpDir, 'docs/agents/COORDINATOR.md'), 'x'.repeat(10241), 'utf8');
      fs.writeFileSync(path.join(tmpDir, 'docs/bad.yml'), 'key: val\n', 'utf8');
      const emDash = String.fromCharCode(0x2014);
      const syntheticHome = ['/ho', 'me/alice/work'].join('');
      fs.mkdirSync(path.join(tmpDir, 'src'), { recursive: true });
      fs.writeFileSync(
        path.join(tmpDir, 'src/sample.ts'),
        `const a = 'bad ${emDash} dash';\nconst p = '${syntheticHome}';\n`,
        'utf8',
      );
      // ADR numbering gap (0001, 0002, 0004 missing 0003) and wrong CONTEXT.md term count
      fs.writeFileSync(path.join(tmpDir, 'docs/adr/0004-fourth.md'), '# ADR 4\n', 'utf8');
      fs.writeFileSync(path.join(tmpDir, 'CONTEXT.md'), '**Season**: test\n', 'utf8');

      const failing = runAuditGates({
        rootDir: tmpDir,
        gates: [1, 2],
        skipSiblingCheck: true,
      });
      assert.equal(failing.passed, false);

      for (const v of failing.violations) {
        assert.deepEqual(Object.keys(v).sort(), ['file', 'gate', 'line', 'message', 'rule']);
        assert.equal(typeof v.gate, 'string');
        assert.equal(typeof v.rule, 'string');
        assert.equal(typeof v.file, 'string');
        assert.ok(v.line === null || typeof v.line === 'number');
        assert.equal(typeof v.message, 'string');
      }

      const rules = new Set(failing.violations.map((v) => v.rule));
      assert.ok(rules.has('Agent Guide Size Budget'));
      assert.ok(rules.has('Strict .yaml Extension'));
      assert.ok(rules.has('Zero Em-Dashes'));
      assert.ok(rules.has('Zero Hardcoded Home Paths'));
      assert.ok(rules.has('Required ADRs'));
      assert.ok(rules.has('Canonical Glossary Completeness'));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches likeness violations and missing schema README inside docs/art/ in Gate 2', () => {
    const tmpDir = createMinimalValidFixtureRoot();
    try {
      const backdropsDir = path.join(tmpDir, 'docs/art/backdrops');
      fs.mkdirSync(backdropsDir, { recursive: true });
      fs.writeFileSync(
        path.join(backdropsDir, 'backdrop_bad.yaml'),
        'id: backdrop_bad\nkind: backdrop\ncategory: portrait_backdrop\nstatus: locked\nr2Key: backdrops/portrait/bad.png\nprompt: Looks like Richard Dean Anderson\n',
        'utf8',
      );
      const failing = runAuditGates({
        rootDir: tmpDir,
        gates: [2],
        skipSiblingCheck: true,
      });
      assert.equal(failing.passed, false);
      const rules = new Set(failing.violations.map((v) => v.rule));
      assert.ok(rules.has('Art Registry Zero-Likeness'));
      assert.ok(rules.has('Art Registry Schema Docs'));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches likeness/composer violations and missing schema README inside docs/voice/ and docs/music/ in Gate 2', () => {
    const tmpDir = createMinimalValidFixtureRoot();
    try {
      const voiceProfilesDir = path.join(tmpDir, 'docs/voice/profiles');
      const musicCuesDir = path.join(tmpDir, 'docs/music/cues');
      fs.mkdirSync(voiceProfilesDir, { recursive: true });
      fs.mkdirSync(musicCuesDir, { recursive: true });

      fs.writeFileSync(
        path.join(voiceProfilesDir, 'vp_bad.yaml'),
        [
          'id: vp_bad',
          'characterName: Bad Voice',
          'castingTier: regular',
          'cultureVoiceId: culture_sgc_usaf',
          'phoneticRegister: colloquial_earth_military',
          'status: locked',
          'actorPrompt: Sounds like Michael Shanks in the studio.',
        ].join('\n'),
        'utf8',
      );
      fs.writeFileSync(
        path.join(musicCuesDir, 'cue_bad.yaml'),
        [
          'id: cue_bad',
          'kind: music_track',
          'mode: one_shot',
          'status: planned',
          'promptFallback: In the style of Joel Goldsmith.',
        ].join('\n'),
        'utf8',
      );

      const failing = runAuditGates({
        rootDir: tmpDir,
        gates: [2],
        skipSiblingCheck: true,
      });
      assert.equal(failing.passed, false);
      const rules = new Set(failing.violations.map((v) => v.rule));
      assert.ok(rules.has('Voice Registry Zero-Likeness & Zero-Mimicry'));
      assert.ok(rules.has('Voice Registry Schema Docs'));
      assert.ok(rules.has('Music Registry Zero-Composer & Zero-Mimicry'));
      assert.ok(rules.has('Music Registry Schema Docs'));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('validates Season 1 Consequence Matrix YAML and zero-orphan flag parity in Gate 4', () => {
    const tmpDir = createMinimalValidFixtureRoot();
    try {
      // Missing docs/season-1/consequences.yaml must fail Gate 4
      const missingRes = runAuditGates({
        rootDir: tmpDir,
        gates: [4],
        skipSiblingCheck: true,
      });
      assert.equal(missingRes.passed, false);
      assert.ok(missingRes.violations.some((v) => v.rule === 'Season Consequence Matrix Schema'));

      // Add consequences.yaml without docs/season-1/README.md -> catches missing schema README
      const seasonDir = path.join(tmpDir, 'docs/season-1');
      fs.mkdirSync(seasonDir, { recursive: true });
      fs.writeFileSync(
        path.join(seasonDir, 'consequences.yaml'),
        [
          'id: consequences',
          'season: season-1',
          'entries:',
          '  - id: flag_ep1_test',
          '    kind: world_state_flag',
          '    type: World State Flag',
          '    sourceEpisode: ep01',
          '    emittedIn: "Ep 1 (Test POI #1)"',
          '    payoffEpisodes:',
          '      - ep10',
          '    downstreamPayoff: "Test payoff in Ep 10."',
        ].join('\n'),
        'utf8',
      );
      const noReadmeRes = runAuditGates({
        rootDir: tmpDir,
        gates: [4],
        skipSiblingCheck: true,
      });
      assert.equal(noReadmeRes.passed, false);
      assert.ok(noReadmeRes.violations.some((v) => v.rule === 'Season Consequence Schema Docs'));

      fs.writeFileSync(path.join(seasonDir, 'README.md'), '# Consequence Registry\n', 'utf8');

      // Write a compiled manifest fixture containing an orphan flag + kind mismatch + registered flag
      fs.mkdirSync(path.join(tmpDir, 'dist/episodes'), { recursive: true });
      const baseManifest = {
        spatialEntities: {
          units: ['sg2_mercer', 'sg2_sterling', 'sg2_hale', 'sg2_boone', 'npc_hammond', 'npc_fraiser'],
          zones: [
            'zone_sgc_elevator',
            'zone_sgc_armory',
            'zone_sgc_controlroom',
            'zone_sgc_malpbay',
            'zone_sgc_infirmary',
            'zone_sgc_briefing',
          ],
          triggers: ['trig_ep00_observation_finale'],
        },
        worldStateFlags: {
          flag_ep1_test: {
            id: 'flag_ep1_test',
            kind: 'world_state_flag',
            downstreamPayoff: 'Test payoff in Ep 10.',
          },
          flag_ep1_orphan: {
            id: 'flag_ep1_orphan',
            kind: 'world_state_flag',
            downstreamPayoff: 'Unregistered flag.',
          },
        },
      };
      fs.writeFileSync(
        path.join(tmpDir, 'dist/episodes/ep00-manifest.json'),
        JSON.stringify(baseManifest, null, 2),
        'utf8',
      );
      fs.writeFileSync(
        path.join(tmpDir, 'docs/episodes/ep00-prologue.md'),
        [
          '# Ep00',
          '`sg2_mercer` `sg2_sterling` `sg2_hale` `sg2_boone` `npc_hammond` `npc_fraiser`',
          '`zone_sgc_elevator` `zone_sgc_armory` `zone_sgc_controlroom` `zone_sgc_malpbay` `zone_sgc_infirmary` `zone_sgc_briefing`',
          '`trig_ep00_observation_finale`',
          '| `flag_ep1_test` | World State Flag | Ep 1 | Test payoff in Ep 10. |',
          '| `flag_ep1_orphan` | World State Flag | Ep 1 | Unregistered flag. |',
          '```mermaid',
          'flowchart TD',
          '  A --> B',
          '```',
        ].join('\n'),
        'utf8',
      );

      const orphanRes = runAuditGates({
        rootDir: tmpDir,
        gates: [4],
        skipSiblingCheck: true,
      });
      assert.equal(orphanRes.passed, false);
      assert.deepEqual(
        orphanRes.violations.map((v) => v.rule),
        ['Season Consequence Matrix Parity'],
      );

      // Kind mismatch against consequences.yaml -> catches Season Consequence Matrix Kind Parity
      delete baseManifest.worldStateFlags.flag_ep1_orphan;
      baseManifest.worldStateFlags.flag_ep1_test.kind = 'sgc_research_unlock';
      fs.writeFileSync(
        path.join(tmpDir, 'dist/episodes/ep00-manifest.json'),
        JSON.stringify(baseManifest, null, 2),
        'utf8',
      );
      const kindMismatchRes = runAuditGates({
        rootDir: tmpDir,
        gates: [4],
        skipSiblingCheck: true,
      });
      assert.equal(kindMismatchRes.passed, false);
      assert.deepEqual(
        kindMismatchRes.violations.map((v) => v.rule),
        ['Season Consequence Matrix Kind Parity'],
      );

      // Restore matching kind -> Gate 4 passes via YAML without any markdown table in SEASON-1-BIBLE.md
      baseManifest.worldStateFlags.flag_ep1_test.kind = 'world_state_flag';
      fs.writeFileSync(
        path.join(tmpDir, 'dist/episodes/ep00-manifest.json'),
        JSON.stringify(baseManifest, null, 2),
        'utf8',
      );
      const cleanGate4 = runAuditGates({
        rootDir: tmpDir,
        gates: [4],
        skipSiblingCheck: true,
      });
      assert.equal(cleanGate4.passed, true);
      assert.deepEqual(cleanGate4.violations, []);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('validates multi-episode manifests (ep00 + ep01 without assetLock) cleanly across Gates 2, 3, and 4', () => {
    const tmpDir = createMinimalValidFixtureRoot();
    try {
      fs.mkdirSync(path.join(tmpDir, 'docs/voice/cultures'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'docs/voice/profiles'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'docs/art/profiles'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'docs/art/backdrops'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'docs/music/cues'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'docs/season-1'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'dist/episodes'), { recursive: true });

      fs.writeFileSync(path.join(tmpDir, 'docs/voice/README.md'), '# Voice Registry\n', 'utf8');
      fs.writeFileSync(path.join(tmpDir, 'docs/art/README.md'), '# Art Registry\n', 'utf8');
      fs.writeFileSync(path.join(tmpDir, 'docs/music/README.md'), '# Music Registry\n', 'utf8');
      fs.writeFileSync(path.join(tmpDir, 'docs/season-1/README.md'), '# Consequence Registry\n', 'utf8');
      fs.copyFileSync(
        path.join(process.cwd(), 'docs/voice/phonetics.yaml'),
        path.join(tmpDir, 'docs/voice/phonetics.yaml'),
      );

      fs.writeFileSync(
        path.join(tmpDir, 'docs/voice/cultures/culture_test.yaml'),
        [
          'id: culture_test',
          'originScope: Test',
          'defaultPhoneticRegister: colloquial_earth_military',
          'dialectRootAndAccent: Clean North American English',
          'cadenceFormalityAndSpeechRules: Direct concise cadence',
        ].join('\n'),
        'utf8',
      );
      fs.writeFileSync(
        path.join(tmpDir, 'docs/voice/profiles/vp_mercer.yaml'),
        [
          'id: vp_mercer',
          'characterName: Major Jack Mercer',
          'unitId: sg2_mercer',
          'role: SG-2 Team Leader',
          'castingTier: regular',
          'cultureVoiceId: culture_test',
          'phoneticRegister: colloquial_earth_military',
          'status: locked',
          'ageRange: 38-44',
          'gender: male',
          'timbre: dry baritone',
          'accent: North American',
          'cadence: crisp deadpan',
          'deliveryTraits:',
          '  - dry wit',
          'actorPrompt: Calm tactical team leader.',
          'openaiVoice: ash',
          'elevenlabsVoiceId: test_el_mercer',
          'persona: Dry tactical team leader.',
          'defaultTone: Dry calm competence.',
        ].join('\n'),
        'utf8',
      );
      fs.writeFileSync(
        path.join(tmpDir, 'docs/voice/profiles/vp_ep01_guest.yaml'),
        [
          'id: vp_ep01_guest',
          'characterName: Abydos Guest',
          'unitId: npc_abydos_greeter',
          'role: Desert Guide',
          'castingTier: one_off_guest',
          'cultureVoiceId: culture_test',
          'phoneticRegister: scholarly_or_native',
          'status: locked',
          'ageRange: 30-40',
          'gender: male',
          'timbre: earnest tenor',
          'accent: North African rhythmic English',
          'cadence: earnest uncontracted',
          'deliveryTraits:',
          '  - watchful hospitality',
          'actorPrompt: Earnest desert guide.',
          'openaiVoice: echo',
          'elevenlabsVoiceId: test_el_guest',
          'persona: Earnest desert guide.',
          'defaultTone: Watchful earnest hospitality.',
        ].join('\n'),
        'utf8',
      );

      fs.writeFileSync(
        path.join(tmpDir, 'docs/art/profiles/vis_mercer.yaml'),
        [
          'id: vis_mercer',
          'characterName: Major Jack Mercer',
          'unitId: sg2_mercer',
          'castingTier: regular',
          'cultureVisualId: visual_sgc_usaf',
          'assets:',
          '  - id: portrait_mercer',
          '    kind: portrait',
          '    status: locked',
          '    r2Key: portraits/mercer.png',
        ].join('\n'),
        'utf8',
      );
      fs.writeFileSync(
        path.join(tmpDir, 'docs/art/profiles/vis_ep01_guest.yaml'),
        [
          'id: vis_ep01_guest',
          'characterName: Abydos Guest',
          'unitId: npc_abydos_greeter',
          'castingTier: one_off_guest',
          'cultureVisualId: visual_abydonian',
          'assets:',
          '  - id: portrait_ep01_guest',
          '    kind: portrait',
          '    status: pending',
          '    r2Key: portraits/ep01_guest.png',
        ].join('\n'),
        'utf8',
      );
      fs.writeFileSync(
        path.join(tmpDir, 'docs/art/backdrops/backdrop_ep01_test.yaml'),
        [
          'id: backdrop_ep01_test',
          'kind: backdrop',
          'category: portrait_backdrop',
          'status: pending',
          'r2Key: backdrops/portrait/ep01_test.png',
        ].join('\n'),
        'utf8',
      );

      fs.writeFileSync(
        path.join(tmpDir, 'docs/VOICE-BIBLE.md'),
        '# Voice Bible\n`culture_test` `vp_mercer` `vp_ep01_guest`\n',
        'utf8',
      );
      fs.writeFileSync(
        path.join(tmpDir, 'docs/ART-BIBLE.md'),
        '# Art Bible\n`portrait_mercer` `portrait_ep01_guest` `backdrop_ep01_test`\n',
        'utf8',
      );

      const ep00Units = ['sg2_mercer', 'sg2_sterling', 'sg2_hale', 'sg2_boone', 'npc_hammond', 'npc_fraiser'];
      const ep00Zones = [
        'zone_sgc_elevator',
        'zone_sgc_armory',
        'zone_sgc_controlroom',
        'zone_sgc_malpbay',
        'zone_sgc_infirmary',
        'zone_sgc_briefing',
      ];
      const ep00Triggers = ['trig_ep00_observation_finale'];

      const ep01Units = [
        'sg2_mercer',
        'sg2_boone',
        'sg2_hale',
        'sg2_sterling',
        'sg2_talia',
        'npc_hammond',
        'npc_kasuf',
        'npc_baken',
        'npc_abydos_greeter',
        'npc_abydos_watcher',
        'npc_nagada_scribe',
        'npc_abydos_hostage',
        'npc_ramguard_leader',
      ];
      const ep01Zones = [
        'zone_sgc_commissary',
        'zone_sgc_briefing',
        'zone_sgc_armory',
        'zone_sgc_gateroom',
        'zone_abydos_dunes',
        'zone_abydos_minecamp',
        'zone_abydos_nagada',
        'zone_abydos_forward_camp',
        'zone_abydos_quarry',
      ];
      const ep01Triggers = [
        'trig_ep01_armory_kit',
        'trig_ep01_gate_outbound',
        'trig_ep01_gate_greeter',
        'trig_ep01_opt1_watcher',
        'trig_ep01_poi1_minecamp',
        'trig_ep01_sandstorm_start',
        'trig_ep01_sandstorm_clear',
        'trig_ep01_poi2_kasuf',
        'trig_ep01_opt2_scribe',
        'trig_ep01_talia_study',
        'trig_ep01_hostage_chase',
        'trig_ep01_opt3_forward_camp',
        'trig_ep01_poi3_main_entrance',
        'trig_ep01_poi3_stealth_fissure',
        'trig_ep01_vault_standoff',
        'trig_ep01_vault_pelkesh',
        'trig_ep01_dhd_sterling_pov',
        'trig_ep01_glider_banter',
        'trig_ep01_gate_return_holdout',
        'trig_ep01_debrief_commit',
      ];
      const ep01Flags: Array<{
        id: string;
        kind: 'world_state_flag' | 'sgc_research_unlock' | 'off_world_alliance';
        type: 'World State Flag' | 'SGC Research Unlock' | 'Off-World Alliance';
      }> = [
        { id: 'flag_ep1_jaffa_intel', kind: 'world_state_flag', type: 'World State Flag' },
        { id: 'flag_ep1_scholars_saved', kind: 'world_state_flag', type: 'World State Flag' },
        { id: 'flag_ep1_talia_oath', kind: 'world_state_flag', type: 'World State Flag' },
        { id: 'flag_ep1_sterling_cipher', kind: 'world_state_flag', type: 'World State Flag' },
        { id: 'flag_ep1_silent_vault', kind: 'world_state_flag', type: 'World State Flag' },
        { id: 'flag_ep1_garrison_alert', kind: 'world_state_flag', type: 'World State Flag' },
        { id: 'unlock_khnum_pelkesh', kind: 'sgc_research_unlock', type: 'SGC Research Unlock' },
        { id: 'alliance_abydos_elders', kind: 'off_world_alliance', type: 'Off-World Alliance' },
      ];

      fs.writeFileSync(
        path.join(tmpDir, 'docs/season-1/consequences.yaml'),
        [
          'id: consequences',
          'season: season-1',
          'entries:',
          ...ep01Flags.flatMap((f) => [
            `  - id: ${f.id}`,
            `    kind: ${f.kind}`,
            `    type: ${f.type}`,
            '    sourceEpisode: ep01',
            '    emittedIn: "Ep 1"',
            '    payoffEpisodes:',
            '      - ep10',
            '    downstreamPayoff: "Test payoff in Ep 10."',
          ]),
        ].join('\n'),
        'utf8',
      );

      fs.writeFileSync(
        path.join(tmpDir, 'docs/episodes/ep00-prologue.md'),
        [
          '# Ep00',
          ...ep00Units.map((id) => `\`${id}\``),
          ...ep00Zones.map((id) => `\`${id}\``),
          ...ep00Triggers.map((id) => `\`${id}\``),
          '```mermaid',
          'flowchart TD',
          '  A --> B',
          '```',
        ].join('\n'),
        'utf8',
      );
      fs.writeFileSync(
        path.join(tmpDir, 'docs/episodes/ep01-the-cartouche-quarry.md'),
        [
          '# Ep01',
          ...ep01Units.map((id) => `\`${id}\``),
          ...ep01Zones.map((id) => `\`${id}\``),
          ...ep01Triggers.map((id) => `\`${id}\``),
          ...ep01Flags.map((f) => `| \`${f.id}\` | ${f.kind} | Ep 1 | Test payoff in Ep 10. |`),
          '```mermaid',
          'flowchart TD',
          '  A --> B',
          '```',
        ].join('\n'),
        'utf8',
      );

      const vpMercerSpec = {
        id: 'vp_mercer',
        characterName: 'Major Jack Mercer',
        unitId: 'sg2_mercer',
        role: 'SG-2 Team Leader',
        castingTier: 'regular' as const,
        cultureVoiceId: 'culture_test',
        ageRange: '38-44',
        gender: 'male',
        timbre: 'dry baritone',
        accent: 'North American',
        cadence: 'crisp deadpan',
        deliveryTraits: ['dry wit'],
        actorPrompt: 'Calm tactical team leader.',
        openaiVoice: 'ash',
        elevenlabsVoiceId: 'test_el_mercer',
        persona: 'Dry tactical team leader.',
        defaultTone: 'Dry calm competence.',
      };
      const vpGuestSpec = {
        id: 'vp_ep01_guest',
        characterName: 'Abydos Guest',
        unitId: 'npc_abydos_greeter',
        role: 'Desert Guide',
        castingTier: 'one_off_guest' as const,
        cultureVoiceId: 'culture_test',
        ageRange: '30-40',
        gender: 'male',
        timbre: 'earnest tenor',
        accent: 'North African rhythmic English',
        cadence: 'earnest uncontracted',
        deliveryTraits: ['watchful hospitality'],
        actorPrompt: 'Earnest desert guide.',
        openaiVoice: 'echo',
        elevenlabsVoiceId: 'test_el_guest',
        persona: 'Earnest desert guide.',
        defaultTone: 'Watchful earnest hospitality.',
      };

      const ep00Source: EpisodeManifest = {
        schemaVersion: '1.0.0',
        episodeId: 'ep00',
        title: 'Prologue',
        canonAnchor: 'Fixture',
        destination: 'SGC',
        protagonistUnitId: 'sg2_mercer',
        commitTrigger: 'prologue_cold_open',
        voiceProfiles: { vp_mercer: vpMercerSpec },
        spatialEntities: { units: ep00Units, zones: ep00Zones, triggers: ep00Triggers },
        worldStateFlags: {},
        recapSelector: { episodeId: 'ep00', title: 'Prologue', summary: 'Fixture', questions: [] },
        dialogueGraph: {
          entryNodeId: 'ep00_hub',
          nodes: {
            ep00_hub: {
              id: 'ep00_hub',
              sceneId: 's1',
              zoneId: 'zone_sgc_briefing',
              kind: 'inquiry_hub',
              speaker: 'vp_mercer',
              portraitId: 'portrait_mercer',
              lines: [
                {
                  id: 'ep00_l1',
                  voiceProfile: 'vp_mercer',
                  speakerName: 'Mercer',
                  text: 'Briefing status.',
                  toneInstruction: 'Calm.',
                  ttsCacheKey: 'placeholder',
                },
              ],
              choices: [
                { id: 'c_lore', label: 'Ask', nextNodeId: 'ep00_hub' },
                { id: 'c_next', label: 'Proceed', nextNodeId: 'ep00_lanes' },
              ],
            },
            ep00_lanes: {
              id: 'ep00_lanes',
              sceneId: 's1',
              zoneId: 'zone_sgc_briefing',
              kind: 'player_lanes',
              speaker: 'vp_mercer',
              portraitId: 'portrait_mercer',
              lines: [
                {
                  id: 'ep00_l2',
                  voiceProfile: 'vp_mercer',
                  speakerName: 'Mercer',
                  text: 'Your call.',
                  toneInstruction: 'Calm.',
                  ttsCacheKey: 'placeholder',
                },
              ],
              choices: [
                { id: 'l_sar', label: 'Sardonic', lane: 'sardonic', nextNodeId: 'ep00_end_a' },
                { id: 'l_dip', label: 'Diplomatic', lane: 'diplomatic', nextNodeId: 'ep00_end_b' },
                { id: 'l_pra', label: 'Pragmatic', lane: 'pragmatic', nextNodeId: 'ep00_end_b' },
              ],
            },
            ep00_end_a: {
              id: 'ep00_end_a',
              sceneId: 's1',
              zoneId: 'zone_sgc_briefing',
              triggerId: 'trig_ep00_observation_finale',
              kind: 'terminal',
              isTerminal: true,
              speaker: 'vp_mercer',
              portraitId: 'portrait_mercer',
              lines: [
                {
                  id: 'ep00_l3',
                  voiceProfile: 'vp_mercer',
                  speakerName: 'Mercer',
                  text: 'Moving out.',
                  toneInstruction: 'Dry.',
                  ttsCacheKey: 'placeholder',
                },
              ],
              choices: [],
            },
            ep00_end_b: {
              id: 'ep00_end_b',
              sceneId: 's1',
              zoneId: 'zone_sgc_briefing',
              kind: 'terminal',
              isTerminal: true,
              speaker: 'vp_mercer',
              portraitId: 'portrait_mercer',
              lines: [
                {
                  id: 'ep00_l4',
                  voiceProfile: 'vp_mercer',
                  speakerName: 'Mercer',
                  text: 'Copy that.',
                  toneInstruction: 'Calm.',
                  ttsCacheKey: 'placeholder',
                },
              ],
              choices: [],
            },
          },
        },
      };

      const ep01Source: EpisodeManifest = {
        schemaVersion: '1.0.0',
        episodeId: 'ep01',
        title: 'The Cartouche Quarry',
        canonAnchor: 'Fixture',
        destination: 'Abydos',
        protagonistUnitId: 'sg2_mercer',
        commitTrigger: 'episode_debrief',
        voiceProfiles: { vp_mercer: vpMercerSpec, vp_ep01_guest: vpGuestSpec },
        spatialEntities: { units: ep01Units, zones: ep01Zones, triggers: ep01Triggers },
        worldStateFlags: Object.fromEntries(
          ep01Flags.map((f) => [
            f.id,
            {
              id: f.id,
              kind: f.kind,
              valueType: 'boolean' as const,
              defaultValue: false,
              stagingNamespace: 'missionNamespace' as const,
              commitTarget: 'profileNamespace' as const,
              description: 'Fixture flag.',
              downstreamPayoff: 'Test payoff in Ep 10.',
            },
          ]),
        ),
        recapSelector: { episodeId: 'ep01', title: 'Ep01', summary: 'Fixture', questions: [] },
        dialogueGraph: {
          entryNodeId: 'ep01_lanes',
          nodes: {
            ep01_lanes: {
              id: 'ep01_lanes',
              sceneId: 's1',
              zoneId: 'zone_abydos_dunes',
              triggerId: 'trig_ep01_gate_greeter',
              kind: 'player_lanes',
              speaker: 'vp_ep01_guest',
              portraitId: 'portrait_ep01_guest',
              backdropId: 'backdrop_ep01_test',
              lines: [
                {
                  id: 'ep01_l1',
                  voiceProfile: 'vp_ep01_guest',
                  speakerName: 'Greeter',
                  text: 'Patrols crossed the ridge.',
                  toneInstruction: 'Urgent.',
                  ttsCacheKey: 'placeholder',
                },
              ],
              choices: [
                {
                  id: 'ep01_sar',
                  label: 'Sardonic',
                  lane: 'sardonic',
                  setFlags: { flag_ep1_jaffa_intel: true },
                  nextNodeId: 'ep01_vault',
                },
                {
                  id: 'ep01_dip',
                  label: 'Diplomatic',
                  lane: 'diplomatic',
                  nextNodeId: 'ep01_vault',
                },
                {
                  id: 'ep01_pra',
                  label: 'Pragmatic',
                  lane: 'pragmatic',
                  nextNodeId: 'ep01_vault',
                },
              ],
            },
            ep01_vault: {
              id: 'ep01_vault',
              sceneId: 's6',
              zoneId: 'zone_abydos_quarry',
              kind: 'specialist_bottleneck',
              speaker: 'vp_mercer',
              portraitId: 'portrait_mercer',
              lines: [
                {
                  id: 'ep01_l2',
                  voiceProfile: 'vp_mercer',
                  speakerName: 'Mercer',
                  text: 'How do we crack this?',
                  toneInstruction: 'Focused.',
                  ttsCacheKey: 'placeholder',
                },
              ],
              choices: [
                {
                  id: 'c_sterling',
                  label: 'Sterling reads glyphs',
                  specialist: 'sterling',
                  requiresConsciousNearby: ['sg2_sterling'],
                  nextNodeId: 'ep01_end',
                },
                {
                  id: 'c_hale',
                  label: 'Hale bypasses',
                  specialist: 'hale',
                  requiresConsciousNearby: ['sg2_hale'],
                  nextNodeId: 'ep01_end',
                },
                {
                  id: 'c_boone',
                  label: 'Boone breaches',
                  specialist: 'boone',
                  requiresConsciousNearby: ['sg2_boone'],
                  nextNodeId: 'ep01_end',
                },
                {
                  id: 'c_fallback',
                  label: 'Force it',
                  fallback: true,
                  nextNodeId: 'ep01_end',
                },
              ],
            },
            ep01_end: {
              id: 'ep01_end',
              sceneId: 's7',
              zoneId: 'zone_sgc_briefing',
              triggerId: 'trig_ep01_debrief_commit',
              kind: 'terminal',
              isTerminal: true,
              commitsSeasonDossier: true,
              speaker: 'vp_mercer',
              portraitId: 'portrait_mercer',
              lines: [
                {
                  id: 'ep01_l3',
                  voiceProfile: 'vp_mercer',
                  speakerName: 'Mercer',
                  text: 'Debrief logged.',
                  toneInstruction: 'Calm.',
                  ttsCacheKey: 'placeholder',
                },
              ],
              choices: [],
            },
          },
        },
      };

      fs.writeFileSync(
        path.join(tmpDir, 'dist/episodes/ep00-manifest.json'),
        `${JSON.stringify(compileEpisodeManifest(ep00Source), null, 2)}\n`,
        'utf8',
      );
      fs.writeFileSync(
        path.join(tmpDir, 'dist/episodes/ep01-manifest.json'),
        `${JSON.stringify(compileEpisodeManifest(ep01Source), null, 2)}\n`,
        'utf8',
      );

      const cleanMulti = runAuditGates({
        rootDir: tmpDir,
        gates: [2, 3, 4],
        skipSiblingCheck: true,
        ep00SourceManifest: ep00Source,
        ep01SourceManifest: ep01Source,
      });
      assert.equal(cleanMulti.passed, true, JSON.stringify(cleanMulti.violations));
      assert.deepEqual(cleanMulti.violations, []);

      // Verify Gate 2 catches an unindexed portraitId in ep01-manifest.json
      const brokenEp01: EpisodeManifest = {
        ...ep01Source,
        dialogueGraph: {
          ...ep01Source.dialogueGraph,
          nodes: {
            ...ep01Source.dialogueGraph.nodes,
            ep01_lanes: {
              ...ep01Source.dialogueGraph.nodes.ep01_lanes,
              portraitId: 'portrait_missing_ep01',
            },
          },
        },
      };
      fs.writeFileSync(
        path.join(tmpDir, 'dist/episodes/ep01-manifest.json'),
        `${JSON.stringify(compileEpisodeManifest(brokenEp01), null, 2)}\n`,
        'utf8',
      );
      const failingGate2 = runAuditGates({
        rootDir: tmpDir,
        gates: [2],
        skipSiblingCheck: true,
      });
      assert.equal(failingGate2.passed, false);
      const rules = new Set(failingGate2.violations.map((v) => v.rule));
      assert.ok(rules.has('Art Bible Portrait Parity'));
      assert.ok(rules.has('Art Registry Portrait Parity'));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('precommit Gate 1 subset checks', () => {
  it('flags em-dashes, .yml files, hardcoded home paths, and committed secrets while passing clean files', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-precommit-'));
    try {
      fs.mkdirSync(path.join(tmpDir, 'src'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'docs'), { recursive: true });

      fs.writeFileSync(path.join(tmpDir, 'src/clean.ts'), 'export const ok = 1;\n', 'utf8');
      fs.writeFileSync(path.join(tmpDir, 'docs/clean.yaml'), 'ok: true\n', 'utf8');

      const cleanRes = runPrecommitChecks({
        rootDir: tmpDir,
        files: ['src/clean.ts', 'docs/clean.yaml'],
        skipSiblingCheck: true,
      });
      assert.equal(cleanRes.passed, true);
      assert.deepEqual(cleanRes.violations, []);

      const emDash = String.fromCharCode(0x2014);
      const syntheticHome = ['/Us', 'ers/bob/repo'].join('');
      const syntheticKey = ['sk', '-proj-', 'a'.repeat(34)].join('');
      fs.writeFileSync(
        path.join(tmpDir, 'src/dirty.ts'),
        `const d = '${emDash}';\nconst h = '${syntheticHome}';\nconst k = '${syntheticKey}';\n`,
        'utf8',
      );
      fs.writeFileSync(path.join(tmpDir, 'docs/bad.yml'), 'bad: true\n', 'utf8');
      fs.writeFileSync(path.join(tmpDir, '.env'), 'OPENAI_API_KEY=abc\n', 'utf8');

      const dirtyRes = runPrecommitChecks({
        rootDir: tmpDir,
        files: ['src/dirty.ts', 'docs/bad.yml', '.env'],
        skipSiblingCheck: true,
      });
      assert.equal(dirtyRes.passed, false);
      const rules = new Set(dirtyRes.violations.map((v) => v.rule));
      assert.ok(rules.has('Zero Em-Dashes'));
      assert.ok(rules.has('Zero Hardcoded Home Paths'));
      assert.ok(rules.has('Zero Committed Secrets'));
      assert.ok(rules.has('Strict .yaml Extension'));
      assert.ok(rules.has('Zero Committed Secrets & Vault Binaries'));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
