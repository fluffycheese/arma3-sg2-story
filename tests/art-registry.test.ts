import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  listRenderableArtAssetIds,
  loadArtRegistry,
  parseYaml,
  resolveArtAssetSpec,
} from '../src/assets/art-registry.ts';
import { ep00PrologueManifest } from '../src/episodes/ep00/index.ts';
import { ep01CartoucheQuarryManifest } from '../src/episodes/ep01/index.ts';

describe('parseYaml zero-dependency subset parser', () => {
  it('parses nested mappings, sequences, inline collections, quotes, and block scalars preserving #hex codes', () => {
    const sample = [
      '# Leading comment',
      'id: vis_sample # inline comment',
      'sha256: 089bc2e39441413bbafb02559f1f5e37fc70f873b608da3785cbe43174285e41',
      'numericStringHex: 67145e2',
      'count: 14',
      'flippable: true',
      'tags: [alpha, "beta: two", \'it\'\'s\']',
      'meta: {a: 1, b: false}',
      'prompt: |-',
      '  Dark clearly inked portrait with #0b0f14 shadow and #38bdf8 cyan rim.',
      'assets:',
      '  - id: asset_one',
      '    refs:',
      '      - portraits/a.png',
      '      - portraits/b.png',
      '  - id: asset_two',
      '    notes: >-',
      '      Line one',
      '      line two',
      '',
    ].join('\n');

    const parsed = parseYaml(sample) as Record<string, unknown>;
    assert.equal(parsed.id, 'vis_sample');
    assert.equal(parsed.sha256, '089bc2e39441413bbafb02559f1f5e37fc70f873b608da3785cbe43174285e41');
    assert.equal(parsed.numericStringHex, '67145e2');
    assert.equal(parsed.count, 14);
    assert.equal(parsed.flippable, true);
    assert.deepEqual(parsed.tags, ['alpha', 'beta: two', "it's"]);
    assert.deepEqual(parsed.meta, { a: 1, b: false });
    assert.equal(
      parsed.prompt,
      'Dark clearly inked portrait with #0b0f14 shadow and #38bdf8 cyan rim.',
    );
    assert.deepEqual(parsed.assets, [
      { id: 'asset_one', refs: ['portraits/a.png', 'portraits/b.png'] },
      { id: 'asset_two', notes: 'Line one line two' },
    ]);

    assert.throws(() => parseYaml('\tid: bad_tab'), /tabs are not allowed/);
  });
});

describe('loadArtRegistry and ep00 assetLock parity', () => {
  it('loads all structured docs/art/{profiles,backdrops,shotlists}/*.yaml registries cleanly', () => {
    const registry = loadArtRegistry(process.cwd());

    assert.equal(registry.profilesById.size, 18);
    assert.equal(registry.profileAssetsById.size, 56);
    assert.equal(registry.backdropsById.size, 52);
    assert.equal(registry.shotlistsById.size, 2);
    assert.equal(registry.videoMastersById.size, 2);
    assert.equal(registry.renderableAssetsById.size, 104);

    const resolvedMercer = resolveArtAssetSpec('portrait_mercer', process.cwd());
    assert.ok(resolvedMercer);
    assert.equal(resolvedMercer.kind, 'portrait');
    assert.equal(resolvedMercer.size, '1024x1024');
    assert.equal(resolvedMercer.background, 'transparent');
    assert.match(resolvedMercer.prompt ?? '', /#0b0f14/);

    const resolvedKasuf = resolveArtAssetSpec('portrait_kasuf', process.cwd());
    assert.ok(resolvedKasuf);
    assert.equal(resolvedKasuf.status, 'pre_staged');
    assert.match(registry.profileAssetsById.get('portrait_kasuf')?.asset.sha256 ?? '', /^[a-f0-9]{64}$/);
    assert.equal(resolvedKasuf.kind, 'portrait');
    assert.equal(resolvedKasuf.size, '1024x1024');
    assert.equal(resolvedKasuf.background, 'transparent');

    const resolvedMinecamp = resolveArtAssetSpec('backdrop_portrait_abydos_minecamp', process.cwd());
    assert.ok(resolvedMinecamp);
    assert.equal(resolvedMinecamp.status, 'pre_staged');
    assert.match(
      registry.backdropsById.get('backdrop_portrait_abydos_minecamp')?.backdrop.sha256 ?? '',
      /^[a-f0-9]{64}$/,
    );
    assert.equal(resolvedMinecamp.size, '1024x1024');
    assert.equal(resolvedMinecamp.background, 'opaque');
    assert.deepEqual(resolvedMinecamp.refs, ['.sg2-vault/backdrops/portrait/abydos_dunes_left.png']);
    assert.equal(
      registry.backdropsById.get('backdrop_portrait_abydos_minecamp')?.backdrop.flippable,
      true,
    );

    const resolvedHero = resolveArtAssetSpec('backdrop_scene_sgc_gate_hero_sterling', process.cwd());
    assert.ok(resolvedHero);
    assert.equal(resolvedHero.size, '1536x864');
    assert.equal(resolvedHero.renderSize, '1536x1024');
    assert.equal(resolvedHero.background, 'opaque');

    const ids = listRenderableArtAssetIds(process.cwd());
    assert.equal(ids.length, 104);
    assert.ok(ids.includes('intro_s01_khnum_pharaoh_bust_05'));

    // Verify 100% of ep00 assetLock visual/video assets resolve in docs/art/
    for (const [assetId, entry] of Object.entries(ep00PrologueManifest.assetLock ?? {})) {
      if (entry.kind === 'portrait' || entry.kind === 'character_ref') {
        const found = registry.profileAssetsById.get(assetId);
        assert.ok(found, `Missing profile asset "${assetId}" in docs/art/profiles/`);
        assert.equal(found.asset.r2Key, entry.r2Key);
      } else if (entry.kind === 'backdrop') {
        const found = registry.backdropsById.get(assetId);
        assert.ok(found, `Missing backdrop "${assetId}" in docs/art/backdrops/`);
        assert.equal(found.backdrop.r2Key, entry.r2Key);
        assert.equal(found.backdrop.sha256, entry.sha256);
      } else if (entry.kind === 'video_clip') {
        const found = registry.videoMastersById.get(assetId);
        assert.ok(found, `Missing video master "${assetId}" in docs/art/shotlists/`);
        assert.equal(found.master.r2Key, entry.r2Key);
        assert.equal(found.master.sha256, entry.sha256);
      }
    }

    // Verify 100% of ep01 referenced portraitIds and backdropIds resolve in docs/art/
    const ep01Portraits = new Set<string>();
    const ep01Backdrops = new Set<string>();
    for (const node of Object.values(ep01CartoucheQuarryManifest.dialogueGraph.nodes)) {
      if (node.portraitId) ep01Portraits.add(node.portraitId);
      if (node.backdropId) ep01Backdrops.add(node.backdropId);
      for (const line of node.lines) {
        if (line.backdropId) ep01Backdrops.add(line.backdropId);
      }
    }
    for (const banter of ep01CartoucheQuarryManifest.fieldBanter ?? []) {
      for (const line of banter.lines) {
        if (line.backdropId) ep01Backdrops.add(line.backdropId);
      }
    }
    assert.ok(ep01Portraits.size > 0);
    assert.ok(ep01Backdrops.size > 0);
    for (const portraitId of ep01Portraits) {
      const found = registry.profileAssetsById.get(portraitId);
      assert.ok(found, `Missing ep01 portrait "${portraitId}" in docs/art/profiles/`);
      assert.equal(found.asset.kind, 'portrait');
    }
    for (const backdropId of ep01Backdrops) {
      const found = registry.backdropsById.get(backdropId);
      assert.ok(found, `Missing ep01 backdrop "${backdropId}" in docs/art/backdrops/`);
    }
  });

  it('rejects mismatched filename/id and duplicate asset IDs across YAML files', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-art-reg-'));
    try {
      const backdropsDir = path.join(tmpDir, 'docs/art/backdrops');
      fs.mkdirSync(backdropsDir, { recursive: true });
      fs.writeFileSync(
        path.join(backdropsDir, 'backdrop_a.yaml'),
        'id: backdrop_wrong\nkind: backdrop\ncategory: portrait_backdrop\nstatus: locked\nr2Key: backdrops/portrait/a.png\n',
        'utf8',
      );
      assert.throws(() => loadArtRegistry(tmpDir), /must match filename/);

      fs.writeFileSync(
        path.join(backdropsDir, 'backdrop_a.yaml'),
        'id: backdrop_a\nkind: backdrop\ncategory: portrait_backdrop\nstatus: locked\nr2Key: backdrops/portrait/a.png\n',
        'utf8',
      );
      const profilesDir = path.join(tmpDir, 'docs/art/profiles');
      fs.mkdirSync(profilesDir, { recursive: true });
      fs.writeFileSync(
        path.join(profilesDir, 'vis_dup.yaml'),
        [
          'id: vis_dup',
          'characterName: Dup Test',
          'castingTier: regular',
          'cultureVisualId: visual_sgc_usaf',
          'assets:',
          '  - id: backdrop_a',
          '    kind: portrait',
          '    status: locked',
        ].join('\n'),
        'utf8',
      );
      assert.throws(() => loadArtRegistry(tmpDir), /duplicate backdrop id "backdrop_a"/);

      fs.unlinkSync(path.join(backdropsDir, 'backdrop_a.yaml'));
      fs.writeFileSync(
        path.join(profilesDir, 'vis_dup2.yaml'),
        [
          'id: vis_dup2',
          'characterName: Dup Test 2',
          'castingTier: regular',
          'cultureVisualId: visual_sgc_usaf',
          'assets:',
          '  - id: backdrop_a',
          '    kind: portrait',
          '    status: locked',
        ].join('\n'),
        'utf8',
      );
      assert.throws(() => loadArtRegistry(tmpDir), /duplicate art asset id "backdrop_a"/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
