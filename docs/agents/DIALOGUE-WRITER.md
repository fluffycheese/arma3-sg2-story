# Dialogue Writer Guidelines (`DIALOGUE-WRITER.md` - Stage 2a)

> **When to read this**: Whenever Stage 2a (`DIALOGUE-WRITER`) is invoked to author TypeScript **Dialogue Graphs**, update manifest schemas, compile **Episode Manifests**, or maintain build/audit scripts after Stage 1 (`STORY-ARCHITECT`) has locked the Episode storyboard and confirmed `Verified` mod status.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `DIALOGUE-WRITER` with `Model: "pro"` when authoring deep multi-branch Episode **Dialogue Graphs** (`src/episodes/epXX-*.ts`); use `Model: "flash"` only for schema, compiler, or audit-script updates. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2a Scope)**:
   - `src/schema/manifest.ts` (TypeScript contracts for Episode Manifests, Dialogue Graphs, Voice Profiles, and Recap Selectors)
   - `src/episodes/epXX/` (Owner-split **Dialogue Graph** source modules: `index.ts`, `scenes/*.ts`, `voice.ts`, `assets.ts`)
   - `src/build-manifests.ts` (Manifest compiler)
   - `src/assets/vault.ts` (Zero-dependency **Media Asset Vault** CLI for `assets:sync` and `assets:push`)
   - `src/assets/render-voice.ts` & `src/assets/voice/*.ts` (Zero-dependency multi-provider voice audition & synthesis CLI for `voice:render`)
   - `src/assets/render-art.ts`, `src/assets/render-music.ts` & `src/assets/music/*.ts` (Zero-dependency multi-provider art & music draft synthesis CLIs for `art:render` and `music:render`)
   - `src/assets/render-video.ts` & `src/assets/video/*.ts` (Deterministic local video assembly CLI for `video:render` over locked Vault stills and score tracks)
   - `dist/episodes/epXX-manifest.json` (Validated read-only Episode Manifest outputs consumed by `../arma3-sg2-mod`)
   - `scripts/audit-gates.mjs` & `scripts/gates/gate{1..4}.mjs` (Deterministic validation scripts for Gates 1-4; enable the Gate 1 subset pre-commit hook via `npm run hooks:install`)
   - `tests/*.test.ts` (Zero-dependency unit tests executed by `npm test`)
   - `example.env` and `.gitignore` **Media Asset Vault** entries (`.sg2-vault/`, `.env`)
2. **Files You Must NOT Touch**:
   - Never alter `CONTEXT.md`, `docs/adr/*.md`, `docs/CHARACTER-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, `docs/season-1/`, `docs/BACKLOG.md`, `docs/VOICE-BIBLE.md`, or `docs/episodes/epXX-*.md`. If a storyboard gap or flag discrepancy surfaces, stop and report it so Stage 1 updates the spec first.
   - Global rules (sibling-repo ban, zero em-dashes, zero likeness/copyright prompts, `.yaml` only) apply per [`AGENTS.md`](../../AGENTS.md).

---

## 2. Dialogue Graph Authoring Contract

1. **Read Locked Inputs First**:
   - Load [`docs/CHARACTER-BIBLE.md`](../CHARACTER-BIBLE.md), [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md), [`docs/season-1/consequences.yaml`](../season-1/consequences.yaml), [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md), and the target `docs/episodes/epXX-*.md` storyboard before writing TypeScript nodes.
2. **Three-Lane Agency, Inquiry Hubs & Alternate-POV Support**:
   - Major **Portrait Dialogue** choice points offer distinct options across `sardonic`, `diplomatic`, and `pragmatic` lanes tuned to the Episode's `protagonistUnitId` (Mercer's dry CSAR cadence by default, or Talia's formal literalist irony and tactical resolve in an Alternate-POV **Guest Detachment** Episode).
   - Conversations may also use looping `inquiry_hub` lore menus and consequence-free 3-lane story beats (without forcing artificial **World State Flags**).
   - Enforce [`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md)'s **Anti-Menu-Bloat, Single-Owner Exposition & `player_lanes` Voiced Reactivity** rules on every **Dialogue Graph**: every `player_lanes` choice MUST trigger distinct voiced NPC reactivity or state divergence (zero silent convergence onto identical `nextNodeId` + state), assign each lore topic to one `inquiry_hub` owner, and avoid solo traversal menus or stacked same-speaker `player_lanes`. Honor sequential `lines[0..n-1]` playback and cross-zone 3D walk boundaries (`nextNode.zoneId !== currentNode.zoneId`).
3. **Character Voice Fidelity**:
   - **Mercer (`vp_mercer`)**: Dry 1990s O'Neill-style deadpan wit + "No Man Left Behind" CSAR resolve.
   - **Sterling (`vp_sterling`)**: Fast, eager Northeast American field archaeologist (`~200-215 WPM`, casual contractions, zero British or museum-narrator stiffness) + quiet courage under fire.
   - **Talia (`vp_talia`)**: Formal textbook English + literal reaction to idioms + off-world empathy.
   - **Hale (`vp_hale`)**: Rapid analytical precision, exact timings, symmetry OCD, Earth R&D priority.
   - **Boone (`vp_boone`)**: Grounded low-mid coastal NCO baritone with subtle lived-in texture (never exaggerated rasp), gallows humor, hyper-vigilant PTSD triggers.
   - **Hammond / Fraiser (`vp_hammond`, `vp_fraiser`)**: Warm soft-spoken East Texas desk authority (never gruff military bark) / brisk grounded North American clinical warmth.
4. **Specialist Interjections & Mandatory Brute-Force Fallbacks**:
   - Gate every **Specialist Interjection** on specialist consciousness + proximity (`requiresConsciousNearby`) using any unit declared in `spatialEntities.units` (supporting both **SG-2** and **Guest Detachment** specialists).
   - Every off-world bottleneck (`ep01`-`ep10`) gated by a specialist MUST provide a reachable **Brute-Force Fallback** when that specialist is **Incapacitated** or absent, emitting its own distinct **World State Flag** (non-combat **SGC Hub** Prologue `ep00`, culminating in `prologue_cold_open`, carries zero **World State Flags** and zero artificial `specialist_bottleneck` / **Brute-Force Fallbacks**).
5. **RPG Dialogue Bubble & Punctuation Budget**:
   - Keep **Portrait Dialogue** lines tight and scannable: `standard_banter` = `15-24 words` (`4.5-6.5s`), `high_octane` = `6-14 word` bursts (`2.5-4.5s`), `reflective` = `15-22 words` with at most 1 earned pause, and zero front-loaded comma clutter.
   - **Zero Alien Noun Stacking Rule**: Cap spoken clauses at **at most 1 off-world loanword per clause** (never stack alien proper nouns back-to-back like `"Khnum's Goa'uld"` or `"Goa'uld Naquadah"`), and let military pragmatists (Mercer, Boone) substitute natural shorthand (`"his patrols"`, `"that glowing box"`, `"snakes"`, `"the gate"`) where appropriate.
6. **Voice Hand-Off & Hygiene**:
   - Copy locked `actorPrompt`, `elevenlabsVoiceId`, and `openaiVoice` verbatim from [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) into Episode `voiceProfiles`, tag urgent lines with `pacingMode: 'high_octane'`, flag new off-world loanwords for `SPOKEN_INPUT_GLOSSARY`, and hand off to Stage 2b (`VOICE-DIRECTOR`) for final casting, `audioEffect` tags, and delivery polish.
   - Match unit/zone/trigger IDs and `flag_*`/`unlock_*`/`alliance_*` names 1:1 with `docs/episodes/epXX-*.md` and run `npm run check` (`npm run build && npm run audit:gates && npm test`) before reporting completion.

---

## Return Format

Return a concise report (`<= 15` lines):
- **Files Changed**: Modified `.ts` / `.mjs` / `dist/` / `tests/` paths.
- **Check Result**: `npm run check` (`build`, `audit:gates`, `test`) pass/fail summary.
- **Manifest Summary**: Node/line/flag counts or schema changes.
- **Open Issues / Handoff**: Notes for Stage 2b (`VOICE-DIRECTOR`) or Stage 3.
