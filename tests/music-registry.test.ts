import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  listAllMusicCueIds,
  listRenderableMusicCueIds,
  loadMusicRegistry,
  resolveMusicCueSpec,
} from '../src/assets/music-registry.ts';
import { parseMusicRenderCliArgs, runMusicRenderCli } from '../src/assets/render-music.ts';
import { ep00PrologueManifest } from '../src/episodes/ep00/index.ts';

describe('loadMusicRegistry and ep00 assetLock parity', () => {
  it('loads all structured docs/music/{cultures,leitmotifs,cues}/*.yaml registries cleanly', () => {
    const registry = loadMusicRegistry(process.cwd());

    assert.equal(registry.culturesById.size, 5);
    assert.equal(registry.leitmotifsById.size, 4);
    assert.equal(registry.cuesById.size, 6);
    assert.equal(registry.renderableCuesById.size, 1);

    const allIds = listAllMusicCueIds(process.cwd());
    assert.equal(allIds.length, 6);
    assert.ok(allIds.includes('theme_sg2_opening'));
    assert.ok(allIds.includes('cue_sgc_hub_ambient'));

    const renderableIds = listRenderableMusicCueIds(process.cwd());
    assert.deepEqual(renderableIds, ['theme_sg2_opening']);

    const theme = resolveMusicCueSpec('theme_sg2_opening', process.cwd());
    assert.ok(theme);
    assert.equal(theme.mode, 'one_shot');
    assert.equal(theme.status, 'locked');
    assert.equal(theme.r2Key, 'music/theme_sg2_opening.mp3');
    assert.equal(theme.planFile, 'docs/music/theme_sg2_opening.plan.json');
    assert.match(theme.promptFallback ?? '', /D minor/);

    // Verify 100% of ep00 assetLock music_track entries resolve in docs/music/cues/
    for (const [assetId, entry] of Object.entries(ep00PrologueManifest.assetLock ?? {})) {
      if (entry.kind !== 'music_track') continue;
      const found = registry.cuesById.get(assetId);
      assert.ok(found, `Missing Score Cue "${assetId}" in docs/music/cues/`);
      assert.equal(found.cue.r2Key, entry.r2Key);
      assert.equal(found.cue.sha256, entry.sha256);
      assert.equal(found.cue.mimeType, entry.mimeType);
    }
  });

  it('supports music:render --list and --cue dry-run across elevenlabs and openrouter', async () => {
    assert.equal(parseMusicRenderCliArgs(['--list']).list, true);
    const cueParsed = parseMusicRenderCliArgs(['--cue', 'theme_sg2_opening']);
    assert.equal(cueParsed.cueId, 'theme_sg2_opening');
    assert.equal(cueParsed.outName, '');
    assert.throws(
      () => parseMusicRenderCliArgs(['--cue', 'theme_sg2_opening', '--prompt', 'a']),
      /Specify only one/,
    );

    const logs: string[] = [];
    const origLog = console.log;
    console.log = (...args: unknown[]) => {
      logs.push(args.map((a) => String(a)).join(' '));
    };
    try {
      await runMusicRenderCli(['--list'], {}, process.cwd());
      const listed = JSON.parse(logs[0]) as { count: number; cues: Array<{ id: string }> };
      assert.equal(listed.count, 6);
      assert.ok(listed.cues.some((c) => c.id === 'theme_sg2_opening'));
      assert.ok(listed.cues.some((c) => c.id === 'cue_jaffa_combat'));

      logs.length = 0;
      await runMusicRenderCli(
        ['--provider', 'elevenlabs', '--cue', 'theme_sg2_opening', '--dry-run'],
        {},
        process.cwd(),
      );
      const elIdx = logs.findIndex((l) => l.trim().startsWith('{'));
      assert.ok(elIdx >= 0);
      const elDry = JSON.parse(logs[elIdx]) as {
        mode: string;
        provider: string;
        sectionCount: number;
        totalDurationMs: number;
        outputPath: string;
      };
      assert.equal(elDry.mode, 'dry-run');
      assert.equal(elDry.provider, 'elevenlabs');
      assert.equal(elDry.sectionCount, 4);
      assert.equal(elDry.totalDurationMs, 60000);
      assert.match(elDry.outputPath, /theme_sg2_opening\.mp3$/);

      logs.length = 0;
      await runMusicRenderCli(['--cue', 'theme_sg2_opening', '--dry-run'], {}, process.cwd());
      const orIdx = logs.findIndex((l) => l.trim().startsWith('{'));
      assert.ok(orIdx >= 0);
      const orDry = JSON.parse(logs[orIdx]) as {
        mode: string;
        provider: string;
        promptChars: number;
        outputPath: string;
      };
      assert.equal(orDry.mode, 'dry-run');
      assert.equal(orDry.provider, 'openrouter');
      assert.ok(orDry.promptChars > 1000);
      assert.match(orDry.outputPath, /theme_sg2_opening\.mp3$/);
    } finally {
      console.log = origLog;
    }
  });

  it('rejects mismatched filename/id, duplicate IDs, and invalid cue metadata across YAML files', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-music-reg-'));
    try {
      const cuesDir = path.join(tmpDir, 'docs/music/cues');
      const culturesDir = path.join(tmpDir, 'docs/music/cultures');
      fs.mkdirSync(cuesDir, { recursive: true });
      fs.mkdirSync(culturesDir, { recursive: true });

      fs.writeFileSync(
        path.join(cuesDir, 'cue_a.yaml'),
        'id: cue_wrong\nkind: music_track\nmode: loopable\nstatus: planned\n',
        'utf8',
      );
      assert.throws(() => loadMusicRegistry(tmpDir), /must match filename/);

      fs.unlinkSync(path.join(cuesDir, 'cue_a.yaml'));
      fs.writeFileSync(
        path.join(culturesDir, 'shared_id.yaml'),
        [
          'id: shared_id',
          'originScope: SGC',
          'acousticInstrumentation: Brass',
          'harmonicModesAndRhythmicPulse: 90 BPM',
          'mixGuardrails: Acoustic only',
        ].join('\n'),
        'utf8',
      );
      fs.writeFileSync(
        path.join(cuesDir, 'shared_id.yaml'),
        'id: shared_id\nkind: music_track\nmode: loopable\nstatus: planned\n',
        'utf8',
      );
      assert.throws(() => loadMusicRegistry(tmpDir), /duplicate Score Cue id "shared_id"/);

      fs.unlinkSync(path.join(cuesDir, 'shared_id.yaml'));
      fs.writeFileSync(
        path.join(cuesDir, 'cue_bad_mode.yaml'),
        'id: cue_bad_mode\nkind: music_track\nmode: bogus_mode\nstatus: planned\n',
        'utf8',
      );
      assert.throws(() => loadMusicRegistry(tmpDir), /invalid mode/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
