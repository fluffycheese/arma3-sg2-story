# Lore Validator Agent Guidelines (`LORE-VALIDATOR.md` - Stage 3 QA Sign-Off)

The `LORE-VALIDATOR` Sub-Agent provides subjective narrative, voice-hygiene, mod-gate, and schema QA for `arma3-sg2-story` (`Model: "flash"`). Per [`ADR-0012`](../adr/0012-structured-registries-and-owner-split-episode-files.md), invoke Stage 3 for Episode and storyboard changes; for docs, meta, and tooling changes, the Coordinator runs `npm run check` directly. Global rules apply per [`AGENTS.md`](../../AGENTS.md).

---

## Execution Order

1. Run deterministic verification first:
   ```bash
   npm run check
   ```
   (`npm run build && npm run audit:gates && npm test`). Whenever `assetLock` entries change, also run `npm run assets:sync -- --offline --strict`.
2. Verify `docs/agents/*.md` size budgets (`wc -c docs/agents/*.md`), root symlinks (`CLAUDE.md`, `GEMINI.md`), zero stale legacy home paths, and zero em-dashes across all text files.
3. Inspect `git status -s` and `git diff --stat` to confirm no unintended files, `.yml` configs, leftover throwaway handoff files, or sibling repo mutations occurred.

---

## Gate 1: Build, Manifest Schema, Symlinks & Hygiene

- [ ] `npm run check` (`npm run build && npm run audit:gates && npm test`) exits `0` (`PASS`), and every `dist/episodes/epXX-manifest.json` validates against `src/schema/manifest.ts`.
- [ ] `CLAUDE.md` and `GEMINI.md` exist at the repository root and symlink directly to `AGENTS.md`.
- [ ] Exactly the 8 canonical agent guides exist in `docs/agents/` (`LORE-MOD-RESEARCHER.md`, `SHOWRUNNER-ARCHITECT.md`, `DIALOGUE-WRITER.md`, `VOICE-DIRECTOR.md`, `ART-DIRECTOR.md`, `MUSIC-DIRECTOR.md`, `LORE-VALIDATOR.md`, `COORDINATOR.md`), each `<= 10,240` bytes.
- [ ] Zero `.yml` files, zero stale home or absolute path references, zero references to throwaway handoff files in permanent docs (`README.md`, `AGENTS.md`, `CONTEXT.md`, ADRs, agent guides, Bibles, storyboards; delete throwaway handoff files once actioned), zero em-dashes (U+2014 or HTML em-dash entity) exist anywhere, and `.gitignore` (`.sg2-vault/`, `.env`) plus `example.env` maintain zero-secret hygiene.

---

## Gate 2: Canon, Glossary, Mod Gate, Voice, Visual & Musical Fidelity

- [ ] All 36 canonical terms in `CONTEXT.md` remain intact; `README.md` lists every ADR (`0001..0012+`) in `docs/adr/` by exact filename; `docs/BACKLOG.md` exists.
- [ ] Storyboards and manifests conform to [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md) without contradicting *Stargate SG-1* Season 1 canon, and any locked Episode (`ep01+`) confirms `Verified` mod status in `../arma3-sg2-mod`.
- [ ] All `vp_*` profiles and `cultureVoiceId` references align with [`docs/CHARACTER-BIBLE.md`](../CHARACTER-BIBLE.md), [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md), and [`docs/voice/`](../voice/README.md) (`{cultures,profiles}/*.yaml`, `phonetics.yaml`), Episode `voiceProfiles` preserve locked `elevenlabsVoiceId` / `openaiVoice` parity with `docs/voice/profiles/*.yaml` (with unique Tier 1 `openaiVoice` hints), and zero real-world actor names or impersonation cues appear in prompts.
- [ ] [`docs/ART-BIBLE.md`](../ART-BIBLE.md) and [`docs/art/`](../art/README.md) (`{profiles,backdrops,shotlists}/*.yaml`) preserve Zero-Likeness, Zero-Living-Artist, and Zero-Baked-HUD-Text hygiene, and all `portrait_*`, `character_ref`, `backdrop_*` (`kind: 'backdrop'`), and `video_clip` (`kind: 'video_clip'`) IDs match 1:1 across `docs/art/`, `docs/ART-BIBLE.md`, compiled manifests, and `assetLock` entries.
- [ ] [`docs/MUSIC-BIBLE.md`](../MUSIC-BIBLE.md) and [`docs/music/`](../music/README.md) (`{cultures,leitmotifs,cues}/*.yaml`, `*.plan.json`) preserve Zero-Composer, Zero-Franchise-Title, Zero-Copyrighted-Audio-Ref, and Zero-Mimicry hygiene, and any `kind: 'music_track'` `assetLock` entries match compiled manifests, `docs/music/cues/*.yaml`, and `docs/MUSIC-BIBLE.md` cue IDs.

---

## Gate 3: Choice Integrity, Specialist Balance & Brute-Force Fallbacks

- [ ] Major **Portrait Dialogue** encounters preserve 3-lane agency (`sardonic`, `diplomatic`, `pragmatic`) tuned to `protagonistUnitId` (supporting looping `inquiry_hub` lore menus and consequence-free story beats; Alternate-POV **Guest Detachment** Episodes remain `<= 1` per Season).
- [ ] Enforce [`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md)'s **Anti-Menu-Bloat, Single-Owner Exposition & `player_lanes` Voiced Reactivity** check: every `player_lanes` choice yields distinct voiced NPC reactivity or state divergence (zero silent convergence), with zero solo traversal menus, zero duplicate lore across multiple `inquiry_hub`s, and zero stacked same-speaker `player_lanes` in one scene.
- [ ] **Specialist Interjections** specify `requiresConsciousNearby` units declared in `spatialEntities.units`.
- [ ] 100% of off-world specialist bottlenecks (`ep01`-`ep10`) provide a verified **Brute-Force Fallback** when a specialist is **Incapacitated** or absent, emitting a distinct **World State Flag** (zero soft-locks; non-combat **SGC Hub** Prologue `ep00` with `commitTrigger: 'prologue_cold_open'` carries zero artificial `specialist_bottleneck` / **Brute-Force Fallbacks**).

---

## Gate 4: Zero Orphan Flags, Spatial Parity & Repo Boundaries

- [ ] Every emitted `flag_*`, `unlock_*`, and `alliance_*` in `docs/episodes/epXX-*.md` and compiled manifests appears in [`docs/season-1/consequences.yaml`](../season-1/consequences.yaml) (`Season 1 Consequence Matrix`, indexed from [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md) §7) with an explicit downstream payoff (`ep00` emits zero **World State Flags** and empty `recapSelector.questions`).
- [ ] Required **Thin Spatial Map** (`mission.sqm`) IDs (`sg2_*`, `npc_*`, `zone_*`, `trig_*`) match 1:1 between `docs/episodes/epXX-*.md` and compiled manifests.
- [ ] Neither `../arma3-sg2-mod` nor `../arma3-sg2-portal` contains any edits (`git status -s` clean).

---

## Return Format

Return the 4-gate sign-off table plus any failures (`<= 15` lines total):
| Audit Gate | Status | Notes |
|---|---|---|
| Gate 1: Build, Manifests, Symlinks & Hygiene | PASS / FAIL | `npm run check`, symlinks, agent guide budgets, global hygiene |
| Gate 2: Canon, Mod Gate, Voice, Visual & Musical Fidelity | PASS / FAIL | `CONTEXT.md`, ADRs, Bibles, zero-likeness/composer, `Verified` mods |
| Gate 3: Choice Integrity & Fallbacks | PASS / FAIL | 3 lanes, `protagonistUnitId`, Specialist Interjections, Fallbacks |
| Gate 4: Zero Orphan Flags & Spatial Parity | PASS / FAIL | `docs/season-1/consequences.yaml`, `mission.sqm` ID parity, clean siblings |
- **Failures (if any)**: `[Gate | Stage] file:line -> violation and fix`. Escalate if same gate fails twice.
