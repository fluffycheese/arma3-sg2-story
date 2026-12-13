import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  computeSha256,
  discoverCompiledManifestPaths,
  loadLocalEpisodeManifest,
  loadRepoEnv,
  pushLocalVaultAsset,
  resolveLocalManifestPath,
  resolveR2Config,
  resolveVaultPath,
  signR2Request,
  syncEpisodeVaultAssets,
} from '../src/assets/vault.ts';
import { ep00PrologueManifest } from '../src/episodes/ep00-prologue.ts';
import {
  validateEpisodeManifest,
  validateSafeRelativeR2Key,
  type EpisodeManifest,
} from '../src/schema/manifest.ts';

function cloneEp00Manifest(overrides?: Partial<EpisodeManifest>): EpisodeManifest {
  const cloned = JSON.parse(JSON.stringify(ep00PrologueManifest)) as EpisodeManifest;
  return { ...cloned, ...overrides };
}

describe('validateEpisodeManifest assetLock and validateSafeRelativeR2Key', () => {
  it('rejects unsafe r2Key traversal or malformed paths and accepts valid assetLock entries', () => {
    const unsafeKeys = ['../evil.jpg', '/abs.jpg', 'a\\b.jpg', 'a//b.jpg', ' leading.jpg', 'dir/', './x.jpg', 'a\0b.jpg'];
    for (const badKey of unsafeKeys) {
      assert.ok(
        validateSafeRelativeR2Key(badKey) !== null,
        `Expected validateSafeRelativeR2Key to reject "${badKey}"`,
      );

      const badManifest = cloneEp00Manifest({
        assetLock: {
          portrait_bad: {
            sha256: 'a'.repeat(64),
            kind: 'portrait',
            r2Key: badKey,
            mimeType: 'image/jpeg',
          },
        },
      });
      const errors = validateEpisodeManifest(badManifest);
      assert.ok(
        errors.some((e) => e.includes('assetLock["portrait_bad"]')),
        `Expected assetLock validation error for r2Key "${badKey}", got: ${errors.join('; ')}`,
      );
    }

    assert.equal(validateSafeRelativeR2Key('portraits/portrait_mercer.jpg'), null);
    assert.deepEqual(validateEpisodeManifest(ep00PrologueManifest), []);

    const withoutAssetLock = cloneEp00Manifest();
    delete withoutAssetLock.assetLock;
    assert.deepEqual(validateEpisodeManifest(withoutAssetLock), []);
  });
});

describe('signR2Request (AWS SigV4 for Cloudflare R2 S3)', () => {
  it('builds path-style R2 URLs, signs deterministically, and rejects unsafe accountId or r2Key', () => {
    const config = {
      accountId: 'cf-acct-99',
      accessKeyId: 'AKIAEXAMPLE123',
      secretAccessKey: 'supersecretkey456',
      bucket: 'sg2-media-vault',
    };
    const fixedDate = new Date('2026-12-12T18:00:00.000Z');
    const body = Buffer.from('hello-r2-vault', 'utf8');

    const signedPut = signR2Request({
      method: 'PUT',
      config,
      r2Key: 'portraits/portrait mercer.jpg',
      body,
      contentType: 'image/jpeg',
      now: fixedDate,
    });

    assert.equal(
      signedPut.url,
      'https://cf-acct-99.r2.cloudflarestorage.com/sg2-media-vault/portraits/portrait%20mercer.jpg',
    );
    assert.equal(signedPut.headers.host, 'cf-acct-99.r2.cloudflarestorage.com');
    assert.equal(signedPut.headers['x-amz-date'], '20261212T180000Z');
    assert.equal(signedPut.headers['x-amz-content-sha256'], computeSha256(body));
    assert.equal(signedPut.headers['content-type'], 'image/jpeg');
    assert.match(
      signedPut.headers.authorization,
      /^AWS4-HMAC-SHA256 Credential=AKIAEXAMPLE123\/20261212\/auto\/s3\/aws4_request, SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date, Signature=[a-f0-9]{64}$/,
    );

    const repeatPut = signR2Request({
      method: 'PUT',
      config,
      r2Key: 'portraits/portrait mercer.jpg',
      body,
      contentType: 'image/jpeg',
      now: fixedDate,
    });
    assert.deepEqual(signedPut, repeatPut);

    const signedGet = signR2Request({
      method: 'GET',
      config,
      r2Key: 'portraits/portrait_mercer.jpg',
      now: fixedDate,
    });
    assert.equal(
      signedGet.headers['x-amz-content-sha256'],
      computeSha256(Buffer.alloc(0)),
    );
    assert.equal(signedGet.headers['content-type'], undefined);

    assert.throws(
      () =>
        signR2Request({
          method: 'GET',
          config: { ...config, accountId: 'bad/acct' },
          r2Key: 'portraits/portrait_mercer.jpg',
        }),
      /accountId/,
    );
    assert.throws(
      () =>
        signR2Request({
          method: 'GET',
          config,
          r2Key: '../secret.jpg',
        }),
      /Unsafe r2Key/,
    );
  });
});

describe('loadRepoEnv, resolveR2Config, and resolveVaultPath', () => {
  it('parses repo-local .env with quotes/comments/export, supports overrides, and rejects unsafe bucket or accountId', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-story-env-'));
    try {
      assert.deepEqual(loadRepoEnv(tmpDir), {});
      assert.equal(resolveR2Config({ rootDir: tmpDir, env: {} }), null);

      fs.writeFileSync(
        path.join(tmpDir, '.env'),
        [
          '# Comment line',
          '',
          "export CLOUDFLARE_ACCOUNT_ID='acct0123-abc'",
          'R2_ACCESS_KEY_ID=r2key123',
          'R2_SECRET_ACCESS_KEY="r2secret456"',
        ].join('\n'),
        'utf8',
      );

      const loaded = loadRepoEnv(tmpDir);
      assert.equal(loaded.CLOUDFLARE_ACCOUNT_ID, 'acct0123-abc');
      assert.equal(loaded.R2_ACCESS_KEY_ID, 'r2key123');
      assert.equal(loaded.R2_SECRET_ACCESS_KEY, 'r2secret456');

      assert.deepEqual(resolveR2Config({ rootDir: tmpDir, env: {} }), {
        accountId: 'acct0123-abc',
        accessKeyId: 'r2key123',
        secretAccessKey: 'r2secret456',
        bucket: 'sg2-media-vault',
      });

      const overridden = resolveR2Config({
        rootDir: tmpDir,
        env: { SG2_R2_BUCKET: 'custom-bucket' },
      });
      assert.equal(overridden?.bucket, 'custom-bucket');

      assert.equal(
        resolveR2Config({
          rootDir: tmpDir,
          env: { R2_SECRET_ACCESS_KEY: '' },
        }),
        null,
      );

      assert.throws(
        () =>
          resolveR2Config({
            rootDir: tmpDir,
            env: { CLOUDFLARE_ACCOUNT_ID: 'bad/account id' },
          }),
        /CLOUDFLARE_ACCOUNT_ID/,
      );

      assert.throws(
        () =>
          resolveR2Config({
            rootDir: tmpDir,
            env: { SG2_R2_BUCKET: 'bad/bucket' },
          }),
        /SG2_R2_BUCKET/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects path traversal and unsafe characters in resolveVaultPath', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-story-path-'));
    try {
      const vaultDir = path.join(tmpDir, '.sg2-vault');
      for (const unsafe of ['../evil.jpg', '/abs.jpg', 'a\\b.jpg', 'a\0b.jpg', 'a//b.jpg', './x.jpg', 'dir/']) {
        assert.throws(() => resolveVaultPath(vaultDir, unsafe), /Unsafe r2Key/);
      }
      const safePath = resolveVaultPath(vaultDir, 'portraits/portrait_mercer.jpg');
      assert.equal(
        safePath,
        path.join(path.resolve(vaultDir), 'portraits', 'portrait_mercer.jpg'),
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('syncEpisodeVaultAssets & pushLocalVaultAsset 3-tier behavior', () => {
  it('handles Tier 1 local hits, Tier 2 R2 download & refresh, corrupted hashes, and Tier 3 offline/strict modes', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-story-sync-'));
    try {
      const vaultDir = path.join(tmpDir, '.sg2-vault');
      const localBytes = Buffer.from('local-hit-portrait-bytes', 'utf8');
      const remoteBytes = Buffer.from('remote-r2-portrait-bytes', 'utf8');

      const manifest = cloneEp00Manifest({
        assetLock: {
          portrait_mercer: {
            sha256: computeSha256(localBytes),
            kind: 'portrait',
            r2Key: 'portraits/portrait_mercer.jpg',
            mimeType: 'image/jpeg',
          },
          portrait_boone: {
            sha256: computeSha256(remoteBytes),
            kind: 'portrait',
            r2Key: 'portraits/portrait_boone.jpg',
            mimeType: 'image/jpeg',
          },
        },
      });

      // Seed Tier 1 local hit for portrait_mercer
      const mercerPath = resolveVaultPath(vaultDir, 'portraits/portrait_mercer.jpg');
      fs.mkdirSync(path.dirname(mercerPath), { recursive: true });
      fs.writeFileSync(mercerPath, localBytes);

      // Tier 1-only check: when all assets are local, 0 network calls occur even if env has credentials
      const allLocalManifest = cloneEp00Manifest({
        assetLock: {
          portrait_mercer: manifest.assetLock!.portrait_mercer,
        },
      });
      let networkCalls = 0;
      const tier1Res = await syncEpisodeVaultAssets(allLocalManifest, {
        rootDir: tmpDir,
        vaultDir,
        env: {
          CLOUDFLARE_ACCOUNT_ID: 'acct-test',
          R2_ACCESS_KEY_ID: 'key-test',
          R2_SECRET_ACCESS_KEY: 'secret-test',
        },
        fetchImpl: (async () => {
          networkCalls += 1;
          return new Response(localBytes, { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(networkCalls, 0);
      assert.equal(tier1Res.localHits, 1);

      // Tier 3: credential-free offline records missingOffline cleanly
      const offlineRes = await syncEpisodeVaultAssets(manifest, {
        rootDir: tmpDir,
        vaultDir,
        env: {},
      });
      assert.equal(offlineRes.totalAssets, 2);
      assert.equal(offlineRes.localHits, 1);
      assert.equal(offlineRes.r2Downloaded, 0);
      assert.deepEqual(offlineRes.missingOffline, ['portrait_boone']);

      // Tier 3 with --strict throws actionable error
      await assert.rejects(
        syncEpisodeVaultAssets(manifest, {
          rootDir: tmpDir,
          vaultDir,
          env: {},
          strict: true,
        }),
        /Strict vault sync failed.*portrait_boone/,
      );

      // Tier 2: bad R2 SHA-256 throws without writing
      const r2Env = {
        CLOUDFLARE_ACCOUNT_ID: 'acct-test',
        R2_ACCESS_KEY_ID: 'key-test',
        R2_SECRET_ACCESS_KEY: 'secret-test',
      };
      await assert.rejects(
        syncEpisodeVaultAssets(manifest, {
          rootDir: tmpDir,
          vaultDir,
          env: r2Env,
          fetchImpl: (async () =>
            new Response(Buffer.from('bad-r2-bytes', 'utf8'), { status: 200 })) as typeof fetch,
        }),
        /SHA-256/,
      );
      assert.equal(fs.existsSync(resolveVaultPath(vaultDir, 'portraits/portrait_boone.jpg')), false);

      // Tier 2: valid R2 download writes atomically and verifies SHA-256
      const fetchedUrls: string[] = [];
      const r2Res = await syncEpisodeVaultAssets(manifest, {
        rootDir: tmpDir,
        vaultDir,
        env: r2Env,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          fetchedUrls.push(String(url));
          const headers = init?.headers as Record<string, string>;
          assert.match(headers.authorization, /^AWS4-HMAC-SHA256 /);
          return new Response(remoteBytes, { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(r2Res.localHits, 1);
      assert.equal(r2Res.r2Downloaded, 1);
      assert.deepEqual(r2Res.missingOffline, []);
      assert.deepEqual(fetchedUrls, [
        'https://acct-test.r2.cloudflarestorage.com/sg2-media-vault/portraits/portrait_boone.jpg',
      ]);
      assert.deepEqual(
        fs.readFileSync(resolveVaultPath(vaultDir, 'portraits/portrait_boone.jpg')),
        remoteBytes,
      );

      // Corrupted local file throws in offline mode and refreshes from R2 when online
      fs.writeFileSync(mercerPath, Buffer.from('corrupted-local-bytes', 'utf8'));
      await assert.rejects(
        syncEpisodeVaultAssets(manifest, {
          rootDir: tmpDir,
          vaultDir,
          offline: true,
          env: r2Env,
        }),
        /integrity/,
      );

      const refreshRes = await syncEpisodeVaultAssets(manifest, {
        rootDir: tmpDir,
        vaultDir,
        env: r2Env,
        fetchImpl: (async () => new Response(localBytes, { status: 200 })) as typeof fetch,
      });
      assert.equal(refreshRes.localHits, 1);
      assert.equal(refreshRes.r2Downloaded, 1);
      assert.deepEqual(fs.readFileSync(mercerPath), localBytes);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('supports pushLocalVaultAsset in --dry-run and live mocked R2 PUT modes', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-story-push-'));
    try {
      const vaultDir = path.join(tmpDir, '.sg2-vault');
      const srcFile = path.join(tmpDir, 'draft_mercer.jpg');
      const payload = Buffer.from('synthetic-jpeg-payload', 'utf8');
      fs.writeFileSync(srcFile, payload);

      let fetchCalls = 0;
      const dryRunRes = await pushLocalVaultAsset({
        localFilePath: srcFile,
        r2Key: 'portraits/portrait_mercer.jpg',
        kind: 'portrait',
        rootDir: tmpDir,
        vaultDir,
        dryRun: true,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response(null, { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(fetchCalls, 0);
      assert.equal(dryRunRes.uploaded, false);
      assert.deepEqual(dryRunRes.entry, {
        sha256: computeSha256(payload),
        kind: 'portrait',
        r2Key: 'portraits/portrait_mercer.jpg',
        mimeType: 'image/jpeg',
      });
      assert.deepEqual(fs.readFileSync(dryRunRes.localVaultPath), payload);

      // Missing credentials without --dry-run throws clear error
      await assert.rejects(
        pushLocalVaultAsset({
          localFilePath: srcFile,
          r2Key: 'portraits/portrait_mercer.jpg',
          kind: 'portrait',
          rootDir: tmpDir,
          vaultDir,
          env: {},
        }),
        /CLOUDFLARE_ACCOUNT_ID/,
      );

      // Live PUT upload sends signed request and mirrors to .sg2-vault/
      let putUrl = '';
      let putMethod = '';
      let putContentType = '';
      let putAuth = '';
      const liveRes = await pushLocalVaultAsset({
        localFilePath: srcFile,
        r2Key: 'portraits/portrait_mercer.jpg',
        kind: 'portrait',
        rootDir: tmpDir,
        vaultDir,
        env: {
          CLOUDFLARE_ACCOUNT_ID: 'acct-live',
          R2_ACCESS_KEY_ID: 'key-live',
          R2_SECRET_ACCESS_KEY: 'secret-live',
        },
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          putUrl = String(url);
          putMethod = init?.method ?? '';
          const headers = init?.headers as Record<string, string>;
          putContentType = headers['content-type'] ?? '';
          putAuth = headers.authorization ?? '';
          return new Response(null, { status: 200 });
        }) as typeof fetch,
      });
      assert.equal(liveRes.uploaded, true);
      assert.equal(putMethod, 'PUT');
      assert.equal(
        putUrl,
        'https://acct-live.r2.cloudflarestorage.com/sg2-media-vault/portraits/portrait_mercer.jpg',
      );
      assert.equal(putContentType, 'image/jpeg');
      assert.match(putAuth, /^AWS4-HMAC-SHA256 /);
      assert.deepEqual(fs.readFileSync(liveRes.localVaultPath), payload);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('discoverCompiledManifestPaths & loadLocalEpisodeManifest', () => {
  it('discovers and validates dist/episodes/ep00-manifest.json with all 7 portraits, 7 character refs, and 11 SGC backdrops', () => {
    const paths = discoverCompiledManifestPaths();
    assert.ok(paths.some((p) => p.endsWith(path.join('dist', 'episodes', 'ep00-manifest.json'))));

    assert.equal(
      resolveLocalManifestPath('ep00'),
      path.join(process.cwd(), 'dist', 'episodes', 'ep00-manifest.json'),
    );

    const manifest = loadLocalEpisodeManifest('ep00');
    assert.equal(manifest.episodeId, 'ep00');
    assert.ok(manifest.assetLock, 'Expected ep00 manifest to define assetLock');

    const assetLock = manifest.assetLock;
    const expectedPortraitKeys = [
      'portrait_mercer',
      'portrait_boone',
      'portrait_fraiser',
      'portrait_hale',
      'portrait_hammond',
      'portrait_sterling',
      'portrait_talia',
    ];
    const expectedFullbodyKeys = [
      'fullbody_mercer_temperate',
      'fullbody_sterling_temperate',
      'fullbody_talia_temperate',
      'fullbody_hale_temperate',
      'fullbody_boone_temperate',
      'fullbody_hammond_onbase',
      'fullbody_fraiser_onbase',
    ];
    const expectedSgcBackdropKeys = [
      'backdrop_portrait_sgc_briefing_head',
      'backdrop_portrait_sgc_briefing_window',
      'backdrop_portrait_sgc_briefing_stairs',
      'backdrop_portrait_sgc_infirmary_a',
      'backdrop_portrait_sgc_infirmary_b',
      'backdrop_portrait_sgc_infirmary_c',
      'backdrop_portrait_sgc_armory_a',
      'backdrop_portrait_sgc_armory_b',
      'backdrop_portrait_sgc_gateroom_left',
      'backdrop_portrait_sgc_gateroom_right',
      'backdrop_portrait_sgc_controlroom',
    ];

    assert.equal(Object.keys(assetLock).length, 25);

    for (const key of expectedPortraitKeys) {
      const entry = assetLock[key];
      assert.ok(entry, `Expected required portrait key "${key}" in assetLock`);
      assert.equal(entry.kind, 'portrait');
      assert.equal(entry.r2Key, `portraits/${key}.png`);
      assert.equal(entry.mimeType, 'image/png');
      assert.match(entry.sha256, /^[a-f0-9]{64}$/);
    }

    for (const key of expectedFullbodyKeys) {
      const entry = assetLock[key];
      assert.ok(entry, `Expected required character_ref key "${key}" in assetLock`);
      assert.equal(entry.kind, 'character_ref');
      assert.equal(entry.r2Key, `character_refs/${key}.png`);
      assert.equal(entry.mimeType, 'image/png');
      assert.match(entry.sha256, /^[a-f0-9]{64}$/);
    }

    for (const key of expectedSgcBackdropKeys) {
      const entry = assetLock[key];
      assert.ok(entry, `Expected required backdrop key "${key}" in assetLock`);
      assert.equal(entry.kind, 'backdrop');
      assert.equal(entry.r2Key, `backdrops/portrait/${key.replace('backdrop_portrait_', '')}.png`);
      assert.equal(entry.mimeType, 'image/png');
      assert.match(entry.sha256, /^[a-f0-9]{64}$/);
    }

    assert.equal(
      manifest.dialogueGraph.nodes.ep00_gateroom_arrival.lines[0].backdropId,
      'backdrop_portrait_sgc_controlroom',
    );
    assert.equal(
      manifest.dialogueGraph.nodes.ep00_gateroom_climax.lines[0].backdropId,
      'backdrop_portrait_sgc_controlroom',
    );
  });
});

describe('validateEpisodeManifest optional backdropId and backdropFlip overrides', () => {
  it('accepts valid node and line backdropId and backdropFlip when matching backdrop exists in assetLock', () => {
    const validManifest = cloneEp00Manifest();
    const firstNodeKey = validManifest.dialogueGraph.entryNodeId;
    const firstNode = validManifest.dialogueGraph.nodes[firstNodeKey];
    assert.ok(firstNode && firstNode.lines.length > 0);

    validManifest.assetLock = {
      ...(validManifest.assetLock ?? {}),
      backdrop_portrait_sgc_controlroom: {
        sha256: 'b'.repeat(64),
        kind: 'backdrop',
        r2Key: 'backdrops/backdrop_portrait_sgc_controlroom.png',
        mimeType: 'image/png',
      },
      backdrop_portrait_sgc_gateroom: {
        sha256: 'c'.repeat(64),
        kind: 'backdrop',
        r2Key: 'backdrops/backdrop_portrait_sgc_gateroom.png',
        mimeType: 'image/png',
      },
    };

    firstNode.backdropId = 'backdrop_portrait_sgc_controlroom';
    firstNode.backdropFlip = true;
    firstNode.lines[0].backdropId = 'backdrop_portrait_sgc_gateroom';
    firstNode.lines[0].backdropFlip = false;

    assert.deepEqual(validateEpisodeManifest(validManifest), []);
  });

  it('rejects missing, non-backdrop, empty/whitespace backdropId and non-boolean backdropFlip on nodes and lines', () => {
    const baseManifest = cloneEp00Manifest();
    const firstNodeKey = baseManifest.dialogueGraph.entryNodeId;

    // 1. Missing backdropId in assetLock (node + line)
    const missingAssetManifest = cloneEp00Manifest();
    const missingNode = missingAssetManifest.dialogueGraph.nodes[firstNodeKey];
    missingNode.backdropId = 'backdrop_missing_node';
    missingNode.lines[0].backdropId = 'backdrop_missing_line';
    const missingErrors = validateEpisodeManifest(missingAssetManifest);
    assert.ok(
      missingErrors.some(
        (e) =>
          e.includes(`dialogueGraph.nodes["${firstNodeKey}"]`) &&
          e.includes('backdropId "backdrop_missing_node" has no matching backdrop entry in manifest.assetLock'),
      ),
      `Expected missing node backdropId error, got: ${missingErrors.join('; ')}`,
    );
    assert.ok(
      missingErrors.some(
        (e) =>
          e.includes(`dialogueGraph.nodes["${firstNodeKey}"].lines["${missingNode.lines[0].id}"]`) &&
          e.includes('backdropId "backdrop_missing_line" has no matching backdrop entry in manifest.assetLock'),
      ),
      `Expected missing line backdropId error, got: ${missingErrors.join('; ')}`,
    );

    // 2. backdropId pointing to a kind: 'portrait' entry
    const portraitKindManifest = cloneEp00Manifest();
    const portraitNode = portraitKindManifest.dialogueGraph.nodes[firstNodeKey];
    portraitNode.backdropId = 'portrait_mercer';
    portraitNode.lines[0].backdropId = 'portrait_hammond';
    const portraitKindErrors = validateEpisodeManifest(portraitKindManifest);
    assert.ok(
      portraitKindErrors.some(
        (e) =>
          e.includes(`dialogueGraph.nodes["${firstNodeKey}"]`) &&
          e.includes('backdropId "portrait_mercer" has no matching backdrop entry in manifest.assetLock'),
      ),
      `Expected non-backdrop node error, got: ${portraitKindErrors.join('; ')}`,
    );
    assert.ok(
      portraitKindErrors.some(
        (e) =>
          e.includes(`dialogueGraph.nodes["${firstNodeKey}"].lines["${portraitNode.lines[0].id}"]`) &&
          e.includes('backdropId "portrait_hammond" has no matching backdrop entry in manifest.assetLock'),
      ),
      `Expected non-backdrop line error, got: ${portraitKindErrors.join('; ')}`,
    );

    // 3. Empty/whitespace backdropId and non-boolean backdropFlip
    const malformedManifest = cloneEp00Manifest();
    const malformedNode = malformedManifest.dialogueGraph.nodes[firstNodeKey];
    malformedNode.backdropId = '   ';
    (malformedNode as unknown as { backdropFlip: unknown }).backdropFlip = 'yes';
    malformedNode.lines[0].backdropId = '';
    (malformedNode.lines[0] as unknown as { backdropFlip: unknown }).backdropFlip = 1;
    const malformedErrors = validateEpisodeManifest(malformedManifest);
    assert.ok(
      malformedErrors.some(
        (e) =>
          e.includes(`dialogueGraph.nodes["${firstNodeKey}"]`) &&
          e.includes('backdropId must be a non-empty string'),
      ),
      `Expected empty node backdropId error, got: ${malformedErrors.join('; ')}`,
    );
    assert.ok(
      malformedErrors.some(
        (e) =>
          e.includes(`dialogueGraph.nodes["${firstNodeKey}"]`) &&
          e.includes('backdropFlip must be a boolean'),
      ),
      `Expected non-boolean node backdropFlip error, got: ${malformedErrors.join('; ')}`,
    );
    assert.ok(
      malformedErrors.some(
        (e) =>
          e.includes(`dialogueGraph.nodes["${firstNodeKey}"].lines["${malformedNode.lines[0].id}"]`) &&
          e.includes('backdropId must be a non-empty string'),
      ),
      `Expected empty line backdropId error, got: ${malformedErrors.join('; ')}`,
    );
    assert.ok(
      malformedErrors.some(
        (e) =>
          e.includes(`dialogueGraph.nodes["${firstNodeKey}"].lines["${malformedNode.lines[0].id}"]`) &&
          e.includes('backdropFlip must be a boolean'),
      ),
      `Expected non-boolean line backdropFlip error, got: ${malformedErrors.join('; ')}`,
    );
  });
});
