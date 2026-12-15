/**
 * Filesystem discovery helpers: ffmpeg binary lookup and Vault/draft asset path resolution.
 */

import fs from 'node:fs';
import path from 'node:path';
import { validateSafeRelativeR2Key } from '../../schema/manifest.ts';
import type { ResolvedAssetPath } from './types.ts';

const NIX_FFMPEG_BIN_RE = /-ffmpeg-[^-]+-bin$/;

/**
 * Dynamically discovers the ffmpeg binary:
 * 1. Explicit env.FFMPEG_BIN (fails loudly if set to a missing path)
 * 2. PATH lookup for executable "ffmpeg"
 * 3. Dynamic scan of /nix/store matching *-ffmpeg-*-bin with bin/ffmpeg
 */
export function discoverFfmpegBinary(options?: {
  env?: Record<string, string | undefined>;
  nixStoreDir?: string;
}): string | null {
  const env = options?.env ?? process.env;
  const explicit = (env.FFMPEG_BIN ?? '').trim();
  if (explicit) {
    if (!fs.existsSync(explicit) || !fs.statSync(explicit).isFile()) {
      throw new Error(`Configured FFMPEG_BIN "${explicit}" does not exist or is not a file`);
    }
    return explicit;
  }

  const pathEnv = env.PATH ?? '';
  for (const dir of pathEnv.split(path.delimiter)) {
    if (!dir) continue;
    const candidate = path.join(dir, 'ffmpeg');
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        fs.accessSync(candidate, fs.constants.X_OK);
        return candidate;
      }
    } catch {
      // Ignore non-executable candidates
    }
  }

  const nixStoreDir = options?.nixStoreDir ?? '/nix/store';
  if (fs.existsSync(nixStoreDir)) {
    try {
      const entries = fs
        .readdirSync(nixStoreDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && NIX_FFMPEG_BIN_RE.test(entry.name))
        .map((entry) => entry.name)
        .sort()
        .reverse();
      for (const entryName of entries) {
        const candidate = path.join(nixStoreDir, entryName, 'bin', 'ffmpeg');
        try {
          if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
            fs.accessSync(candidate, fs.constants.X_OK);
            return candidate;
          }
        } catch {
          // Continue searching
        }
      }
    } catch {
      // Ignore unreadable nix store dir
    }
  }

  return null;
}

/**
 * Resolves a relative vault asset path by checking <vaultDir>/<relPath> first,
 * falling back to <vaultDir>/drafts/<basename> for low-cost draft piloting.
 */
export function resolveVaultOrDraftAssetPath(
  vaultDir: string,
  relPath: string,
): ResolvedAssetPath {
  const relErr = validateSafeRelativeR2Key(relPath);
  if (relErr) {
    throw new Error(`Unsafe video plan asset path: ${relErr}`);
  }
  const absVaultDir = path.resolve(vaultDir);
  const primaryPath = path.resolve(absVaultDir, relPath);
  if (fs.existsSync(primaryPath) && fs.statSync(primaryPath).isFile()) {
    return { relPath, resolvedPath: primaryPath, source: 'vault' };
  }
  const draftFallbackPath = path.resolve(absVaultDir, 'drafts', path.basename(relPath));
  if (fs.existsSync(draftFallbackPath) && fs.statSync(draftFallbackPath).isFile()) {
    return { relPath, resolvedPath: draftFallbackPath, source: 'draft' };
  }
  return { relPath, resolvedPath: primaryPath, source: 'missing' };
}
