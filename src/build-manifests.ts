/**
 * Episode Manifest Compiler & Schema Gate.
 * Populates deterministic SHA-256 TTS cache keys, validates contracts, and writes dist/episodes/*.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ep00PrologueManifest } from './episodes/ep00-prologue.ts';
import {
  computeTtsCacheKey,
  validateEpisodeManifest,
  type DialogueNodeSpec,
  type EpisodeManifest,
} from './schema/manifest.ts';

/**
 * Returns a fresh compiled EpisodeManifest with deterministic ttsCacheKey values populated on every line.
 */
export function compileEpisodeManifest(source: EpisodeManifest): EpisodeManifest {
  const compiledNodes: Record<string, DialogueNodeSpec> = {};

  for (const [nodeId, node] of Object.entries(source.dialogueGraph.nodes)) {
    compiledNodes[nodeId] = {
      ...node,
      lines: node.lines.map((line) => ({
        ...line,
        ttsCacheKey: computeTtsCacheKey(
          line.voiceProfile,
          line.text,
          line.toneInstruction,
          line.audioEffect,
        ),
      })),
      choices: node.choices.map((choice) => ({ ...choice })),
    };
  }

  return {
    ...source,
    dialogueGraph: {
      entryNodeId: source.dialogueGraph.entryNodeId,
      nodes: compiledNodes,
    },
  };
}

export function buildAllManifests(rootDir: string = process.cwd()): void {
  const targets: Array<{ manifest: EpisodeManifest; outRelPath: string }> = [
    {
      manifest: ep00PrologueManifest,
      outRelPath: 'dist/episodes/ep00-manifest.json',
    },
  ];

  for (const target of targets) {
    const compiled = compileEpisodeManifest(target.manifest);
    const errors = validateEpisodeManifest(compiled);
    if (errors.length > 0) {
      throw new Error(
        `[build-manifests] Validation failed for ${target.outRelPath}:\n${errors
          .map((err) => `  - ${err}`)
          .join('\n')}`,
      );
    }

    const outAbsPath = path.join(rootDir, target.outRelPath);
    fs.mkdirSync(path.dirname(outAbsPath), { recursive: true });
    fs.writeFileSync(outAbsPath, `${JSON.stringify(compiled, null, 2)}\n`, 'utf8');

    const nodeCount = Object.keys(compiled.dialogueGraph.nodes).length;
    const lineCount = Object.values(compiled.dialogueGraph.nodes).reduce(
      (acc, node) => acc + node.lines.length,
      0,
    );
    const flagCount = Object.keys(compiled.worldStateFlags).length;

    console.log(
      `[build-manifests] Compiled and validated ${target.outRelPath} (${nodeCount} nodes, ${lineCount} lines, ${flagCount} flags)`,
    );
  }
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  try {
    buildAllManifests();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(message);
    process.exit(1);
  }
}
