# Dialogue Writer Agent Guidelines (`DIALOGUE-WRITER.md` - Stage 2)

> **When to read this**: Whenever Stage 2 (`DIALOGUE-WRITER`) is invoked to author TypeScript **Dialogue Graphs**, update manifest schemas, compile **Episode Manifests**, or maintain manifest build/audit scripts after Stage 1 (`ARCHITECT-BIBLE`) has locked the Episode storyboard.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `DIALOGUE-WRITER` with `Model: "pro"` when authoring deep multi-branch Episode **Dialogue Graphs** (`src/episodes/epXX-*.ts`) to preserve voice nuance across all lanes; use `Model: "flash"` only for small schema or script fixes. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2 Scope)**:
   - `src/schema/manifest.ts` (TypeScript contracts for Episode Manifests, Dialogue Graphs, Voice Profiles, and Recap Selectors)
   - `src/episodes/epXX-*.ts` (Per-Episode Dialogue Graph source modules)
   - `src/build-manifests.ts` (Manifest compiler & Mermaid decision graph exporter)
   - `dist/episodes/epXX-manifest.json` (Validated read-only Episode Manifest outputs consumed by `../arma3-sg2-mod`)
   - `scripts/audit-gates.mjs` (Deterministic validation script for Gates 1-4)
2. **Files You Must NOT Touch**:
   - Never modify `../arma3-sg2-mod` or `../arma3-sg2-portal`.
   - Never alter `CONTEXT.md`, `docs/adr/*.md`, `docs/CHARACTER-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, or `docs/episodes/epXX-*.md` (owned by Stage 1 `ARCHITECT-BIBLE`); if a storyboard gap or flag discrepancy surfaces, stop and report it so Stage 1 updates the spec first.

---

## 2. Dialogue Graph Authoring Contract

1. **Read Locked Inputs First**:
   - Load [`docs/CHARACTER-BIBLE.md`](../CHARACTER-BIBLE.md), [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md), and the target `docs/episodes/epXX-*.md` storyboard before writing TypeScript nodes.
2. **Three-Lane Agency**:
   - Every major **Portrait Dialogue** choice point must offer distinct options across `sardonic`, `diplomatic`, and `pragmatic` lanes aligned with Mercer's dry CSAR cadence (`vp_mercer`).
3. **Character Voice Fidelity & Delivery Tags**:
   - **Mercer (`vp_mercer`)**: Dry 1990s O'Neill-style deadpan wit + "No Man Left Behind" CSAR resolve.
   - **Sterling (`vp_sterling`)**: Fussy British/New England academic complaints + quiet courage under fire.
   - **Talia (`vp_talia`)**: Formal textbook English + literal reaction to idioms + off-world empathy.
   - **Hale (`vp_hale`)**: Rapid analytical precision, exact timings, symmetry OCD, Earth R&D priority.
   - **Boone (`vp_boone`)**: Weathered tactical rasp, gallows humor, hyper-vigilant PTSD triggers.
   - **Hammond / Fraiser (`vp_hammond`, `vp_fraiser`)**: Authoritative SGC command cadence / clinical warmth.
4. **Specialist Interjections & Mandatory Brute-Force Fallbacks**:
   - Gate every **Specialist Interjection** on specialist consciousness + proximity (`nearby`) and bring the specialist's portrait and `vp_*` cue into the node.
   - Every bottleneck gated by a specialist MUST provide a reachable **Brute-Force Fallback** when that specialist is **Incapacitated** or absent, emitting its own distinct **World State Flag**.
5. **Entity ID, Flag & Copy Hygiene**:
   - Match every unit, zone, and trigger ID (`sg2_*`, `npc_*`, `zone_*`, `trig_*`) and `flag_*` / `unlock_*` / `alliance_*` identifier 1:1 with `docs/episodes/epXX-*.md`.
   - Preserve zero em-dashes (Unicode U+2014 or HTML em-dash entity) in every line of dialogue, tone instruction, and code comment, and run `npm run build && npm run audit:gates` before reporting completion.
