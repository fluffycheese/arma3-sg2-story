# Dialogue Writer Guidelines (`DIALOGUE-WRITER.md` - Stage 2a)

> **When to read this**: Whenever Stage 2a (`DIALOGUE-WRITER`) is invoked to author TypeScript **Dialogue Graphs**, update manifest schemas, compile **Episode Manifests**, or maintain build/audit scripts after Stage 1 (`SHOWRUNNER-ARCHITECT`) has locked the Episode storyboard and confirmed `Verified` mod status.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `DIALOGUE-WRITER` with `Model: "pro"` when authoring deep multi-branch Episode **Dialogue Graphs** (`src/episodes/epXX-*.ts`); use `Model: "flash"` only for schema, compiler, or audit-script updates. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2a Scope)**:
   - `src/schema/manifest.ts` (TypeScript contracts for Episode Manifests, Dialogue Graphs, Voice Profiles, and Recap Selectors)
   - `src/episodes/epXX-*.ts` (Per-Episode **Dialogue Graph** source modules)
   - `src/build-manifests.ts` (Manifest compiler)
   - `src/assets/vault.ts` (Zero-dependency **Media Asset Vault** CLI for `assets:sync` and `assets:push`)
   - `src/assets/render-video.ts` (Deterministic local video assembly CLI for `video:render` over locked Vault stills and score tracks)
   - `dist/episodes/epXX-manifest.json` (Validated read-only Episode Manifest outputs consumed by `../arma3-sg2-mod`)
   - `scripts/audit-gates.mjs` (Deterministic validation script for Gates 1-4)
   - `tests/*.test.ts` (Zero-dependency unit tests executed by `npm test`)
   - `example.env` and `.gitignore` **Media Asset Vault** entries (`.sg2-vault/`, `.env`)
2. **Files You Must NOT Touch**:
   - Never modify `../arma3-sg2-mod` or `../arma3-sg2-portal`.
   - Never alter `CONTEXT.md`, `docs/adr/*.md`, `docs/CHARACTER-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, `docs/BACKLOG.md`, `docs/VOICE-BIBLE.md`, or `docs/episodes/epXX-*.md`. If a storyboard gap or flag discrepancy surfaces, stop and report it so Stage 1 updates the spec first.

---

## 2. Dialogue Graph Authoring Contract

1. **Read Locked Inputs First**:
   - Load [`docs/CHARACTER-BIBLE.md`](../CHARACTER-BIBLE.md), [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md), [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md), and the target `docs/episodes/epXX-*.md` storyboard before writing TypeScript nodes.
2. **Three-Lane Agency & Alternate-POV Support**:
   - Every major **Portrait Dialogue** choice point must offer distinct options across `sardonic`, `diplomatic`, and `pragmatic` lanes tuned to the Episode's `protagonistUnitId` (Mercer's dry CSAR cadence by default, or Talia's formal literalist irony and tactical resolve in an Alternate-POV **Guest Detachment** Episode).
3. **Character Voice Fidelity**:
   - **Mercer (`vp_mercer`)**: Dry 1990s O'Neill-style deadpan wit + "No Man Left Behind" CSAR resolve.
   - **Sterling (`vp_sterling`)**: Fussy British/New England academic complaints + quiet courage under fire.
   - **Talia (`vp_talia`)**: Formal textbook English + literal reaction to idioms + off-world empathy.
   - **Hale (`vp_hale`)**: Rapid analytical precision, exact timings, symmetry OCD, Earth R&D priority.
   - **Boone (`vp_boone`)**: Weathered tactical rasp, gallows humor, hyper-vigilant PTSD triggers.
   - **Hammond / Fraiser (`vp_hammond`, `vp_fraiser`)**: Authoritative SGC command cadence / clinical warmth.
4. **Specialist Interjections & Mandatory Brute-Force Fallbacks**:
   - Gate every **Specialist Interjection** on specialist consciousness + proximity (`requiresConsciousNearby`) using any unit declared in `spatialEntities.units` (supporting both **SG-2** and **Guest Detachment** specialists).
   - Every bottleneck gated by a specialist MUST provide a reachable **Brute-Force Fallback** when that specialist is **Incapacitated** or absent, emitting its own distinct **World State Flag**.
5. **Voice Hand-Off & Hygiene**:
   - Populate provisional `VoiceProfileSpec` entries from [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) and hand off to Stage 2b (`VOICE-DIRECTOR`) for final casting, `audioEffect` tags, and delivery polish.
   - Match unit/zone/trigger IDs and `flag_*`/`unlock_*`/`alliance_*` names 1:1 with `docs/episodes/epXX-*.md`, insert zero em-dashes anywhere, and run `npm run check` (`npm run build && npm run audit:gates && npm test`) before reporting completion.
