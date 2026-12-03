# Lore Validator Agent Guidelines (`LORE-VALIDATOR.md` - Stage 3 QA Sign-Off)

The `LORE-VALIDATOR` Sub-Agent serves as the deterministic narrative and schema quality gate for `arma3-sg2-story`. No milestone on `dev`, `staging`, or `main` is complete until `LORE-VALIDATOR` (`Model: "flash"`) passes all **4 Quality Gates** and emits the Universal Sign-Off Table.

---

## Execution Order

1. When TypeScript build and audit scripts exist (`package.json`), run deterministic verification first:
   ```bash
   npm run build && npm run audit:gates
   ```
   (And `npm run check` if configured.)
2. When verifying documentation-only milestones prior to TypeScript compiler setup, verify root symlinks (`CLAUDE.md`, `GEMINI.md`), `docs/agents/*.md` size budgets (`wc -l -c`), ADR parity in `README.md`, Season Consequence Matrix completeness, and zero em-dashes across all markdown files.
3. Inspect `git status -s` and `git diff --stat` to confirm no unintended files, `.yml` configs, temporary handoffs (`TEMP-HANDOFF.md`), or downstream repo mutations occurred.

---

## Gate 1: Build, Manifest Schema, Symlinks & Hygiene

- [ ] `npm run build && npm run audit:gates` exits `0` (`PASS`) when `package.json` is present, and every compiled `dist/episodes/epXX-manifest.json` validates against `src/schema/manifest.ts`.
- [ ] `CLAUDE.md` and `GEMINI.md` exist at the repository root and symlink directly to `AGENTS.md`.
- [ ] Every guide in `docs/agents/*.md` is `<= 140` lines and `<= 10,240` bytes.
- [ ] Zero `.yml` files exist outside `node_modules/` and no temporary handoff files remain.
- [ ] Zero em-dashes (Unicode U+2014 or HTML em-dash entity) appear in any `.md`, `.ts`, `.js`, `.mjs`, or `.json` file.

---

## Gate 2: Canon Timeline, Glossary & Character Voice Fidelity

- [ ] All 25 canonical terms in `CONTEXT.md` remain intact and `README.md` lists every ADR in `docs/adr/` by exact filename.
- [ ] Episode timelines and Goa'uld/SGC lore conform to the **Canon Timeline Ledger** in `docs/SEASON-1-BIBLE.md` without breaking *Stargate SG-1* Season 1 canon.
- [ ] All dialogue and storyboards stay true to `docs/CHARACTER-BIBLE.md` voices (Mercer wit, Sterling academic fussiness, Talia literalism, Hale OCD precision, Boone PTSD triggers) and assign valid `vp_*` **Voice Profiles**.

---

## Gate 3: Choice Integrity, Specialist Balance & Brute-Force Fallbacks

- [ ] Major **Portrait Dialogue** encounters preserve 3-lane player agency (`sardonic`, `diplomatic`, `pragmatic`).
- [ ] **Specialist Interjections** are balanced across active **SG-2** members and specify consciousness/proximity preconditions.
- [ ] 100% of specialist bottlenecks provide a verified **Brute-Force Fallback** when a specialist is **Incapacitated** or absent, emitting a distinct **World State Flag** (zero soft-locks).

---

## Gate 4: Zero Orphan Flags, Spatial Parity & Repo Boundaries

- [ ] Every emitted `flag_*`, `unlock_*`, and `alliance_*` in `docs/episodes/epXX-*.md` and compiled manifests appears in Section 6 (`Season 1 Consequence Matrix`) of `docs/SEASON-1-BIBLE.md` with an explicit downstream payoff.
- [ ] Required **Thin Spatial Map** (`mission.sqm`) IDs (`sg2_*`, `npc_*`, `zone_*`, `trig_*`) match 1:1 between `docs/episodes/epXX-*.md` and compiled manifests.
- [ ] Neither `../arma3-sg2-mod` nor `../arma3-sg2-portal` contains any edits (`git status -s` clean).

---

## Remediation Protocol & Universal Sign-Off Table

If any gate fails:
1. Do not edit files ad-hoc or issue a conditional pass.
2. Return a structured failure report naming the failing gate, responsible stage (`ARCHITECT-BIBLE` or `DIALOGUE-WRITER`), exact `file:line`, observed violation, and required fix.
3. **Circuit Breaker**: If the same gate fails twice consecutively after remediation, halt immediately and escalate to the Coordinator and user.

Every `LORE-VALIDATOR` sign-off MUST end with this table:

| Audit Gate | Status | Notes |
|---|---|---|
| Gate 1: Build, Manifests, Symlinks & Hygiene | PASS / FAIL | `npm run build`, `npm run audit:gates`, symlinks, guide budgets, zero em-dashes |
| Gate 2: Canon, Glossary & Voice Fidelity | PASS / FAIL | `CONTEXT.md` 25 terms, `README.md` ADR index, Canon Timeline & `CHARACTER-BIBLE.md` |
| Gate 3: Choice Integrity & Fallbacks | PASS / FAIL | 3 lanes (`sardonic`/`diplomatic`/`pragmatic`), Specialist Interjections, 100% Brute-Force Fallbacks |
| Gate 4: Zero Orphan Flags & Spatial Parity | PASS / FAIL | Season Consequence Matrix coverage, `mission.sqm` entity ID parity, clean sibling repos |
