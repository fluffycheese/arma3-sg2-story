# Downstream Integration Handoff (`arma3-sg2-mod` & `arma3-sg2-portal`)

> [!WARNING]
> **Temporary Throwaway Delta File (`dev` Only):** This file is an ephemeral handoff delta on `dev`. It MUST NEVER be referenced in permanent docs (`README.md`, `AGENTS.md`, `CONTEXT.md`, ADRs, agent guides, Bibles, or storyboards) and MUST be deleted once both `arma3-sg2-mod` and `arma3-sg2-portal` finish syncing.

> **Strictly Read-Only Boundary:** Per [`ADR-0005`](adr/0005-three-repo-architecture-story-mod-and-portal.md), agents inside `arma3-sg2-story` NEVER edit `../arma3-sg2-mod` or `../arma3-sg2-portal`. Downstream repos pull these updates read-only from `../arma3-sg2-story`.

---

## 1. `arma3-sg2-mod` Remaining Delta

1. **Pull Upstream Contracts & Update ADR Index:**
   - Pull updated `CONTEXT.md` (31 canonical terms: refined **Season Core Modpack** + new **Media Asset Vault**) and `docs/adr/0005..0008-*.md` byte-for-byte from `../arma3-sg2-story` on `dev`.
   - Update `README.md` in `arma3-sg2-mod` so its ADR index lists `0001..0008-*.md`.
2. **Sync Optional Manifest Schema Types (`src/schema/manifest.ts`):**
   - Sync optional manifest fields from `../arma3-sg2-story/src/schema/manifest.ts`:
     - `workshopDependencies` (`seasonCore`, `episodeAddon`), strictly matching `docs/mod-catalog.json` IDs 1:1 (omitting `@SG2_Core` per [`ADR-0006`](adr/0006-approved-mod-catalog-and-episode-addon-modpacks.md), now populated on `ep00-manifest.json`).
     - `assetLock` (`AssetLockEntry`) pinning SHA-256 **Media Asset Vault** objects per [`ADR-0008`](adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md).
     - Per-line optional `curatedAudioSha256` overrides, validated against `assetLock` to guarantee zero orphan audio hashes while preserving `ttsCacheKey`.
3. **Adopt Ephemeral-Handoff Guardrail:**
   - Never reference throwaway handoff files in `README.md`, `AGENTS.md`, ADRs, or agent guides; remove `README.md` references to `story-sync-handoff.md`.
4. **Clean Up & Verify:**
   - Delete `docs/handoffs/story-sync-handoff.md` once synced.
   - Run `npm run check` (`npm run build && npm run audit:gates && npm test`) and confirm clean pass.

---

## 2. `arma3-sg2-portal` Full Sync Delta

1. **Pull Upstream Contracts & Update ADR Index:**
   - Pull `CONTEXT.md` (31 canonical terms) and `docs/adr/0001..0008-*.md` byte-for-byte from `../arma3-sg2-story` on `dev`.
   - Update `README.md` in `arma3-sg2-portal` so its ADR index includes `0001..0008-*.md`.
2. **Fix Path Drift:**
   - Replace any hardcoded absolute home directory paths in docs or config with relative sibling paths (`../arma3-sg2-story`, `../arma3-sg2-mod`, `../arma3-sg2-portal`).
3. **Adopt Ephemeral-Handoff Guardrail:**
   - Never reference throwaway handoff files in permanent docs (`README.md`, `AGENTS.md`, `CONTEXT.md`, ADRs, or agent guides) and delete any completed throwaway handoff files.
4. **Update Dual-Mode Showcase Views (`.plain-only` & `.tech-only`):**
   - `src/pages/episodes.astro`: Present the **Ep 0 + 10-Episode Season 1** slate and document the **Season Core Modpack** vs. disposable **Episode Add-On Modpack** workflow (`@SG2_Core` + lean `.pbo` + hard Armory safety rule per [`ADR-0006`](adr/0006-approved-mod-catalog-and-episode-addon-modpacks.md)).
   - `src/pages/characters.astro` and `src/pages/architecture.astro`: Surface the **Voice Bible** 3-tier casting, **Culture Voice Guides** ([`ADR-0007`](adr/0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md)), and the Cloudflare R2 **Media Asset Vault** + `assetLock` + `curatedAudioSha256` architecture ([`ADR-0008`](adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md)).
