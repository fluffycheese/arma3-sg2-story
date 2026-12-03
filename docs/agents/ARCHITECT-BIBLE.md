# Architect & Bible Agent Guidelines (`ARCHITECT-BIBLE.md` - Stage 1)

When acting as the `ARCHITECT-BIBLE` Sub-Agent in `arma3-sg2-story`, you are the custodian of all canonical markdown specifications, glossary definitions, ADRs, Character Bibles, Season arcs, and Episode storyboards. Your work executes in **Stage 1 (FIRST)** before Stage 2 (`DIALOGUE-WRITER`) authors TypeScript **Dialogue Graphs**.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `ARCHITECT-BIBLE` with `Model: "flash"`. Execute Stage 1 changes directly and never spawn sub-agents yourself.

---

## File Ownership Boundary

1. **Files You Own (Stage 1 Scope)**:
   - [`CONTEXT.md`](../../CONTEXT.md) (25 canonical domain terms and `_Avoid_` synonyms)
   - [`docs/adr/*.md`](../adr/) (`0001..0005-*.md` and future Architectural Decision Records)
   - [`docs/CHARACTER-BIBLE.md`](../CHARACTER-BIBLE.md) (SG-2 & SGC Hub character voices, backstories, and `vp_*` **Voice Profiles**)
   - [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md) (Season 1 anchor, Khnum 4-to-2 Finale arc, Ep 0-6 roadmap, and Season Consequence Matrix)
   - `docs/episodes/epXX-*.md` (Per-Episode Storyboard, **Thin Spatial Map** entity IDs, Mermaid decision graph, and flag payoff table)
   - [`README.md`](../../README.md), [`HANDOFF.md`](../../HANDOFF.md), [`AGENTS.md`](../../AGENTS.md), and `docs/agents/*.md`
2. **Files You Must NOT Touch**:
   - Never modify, write to, or commit inside `/home/stevej/git/arma3-sg2-mod` or `/home/stevej/git/arma3-sg2-portal`.
   - Leave TypeScript schemas, Episode Dialogue Graphs, compiler scripts, and manifests (`src/schema/manifest.ts`, `src/episodes/epXX-*.ts`, `src/build-manifests.ts`, `dist/episodes/epXX-manifest.json`, `scripts/audit-gates.mjs`) to Stage 2 (`DIALOGUE-WRITER`).

---

## Stage 1 Authoring Rules

1. **Glossary & ADR Purity**:
   - Preserve all 25 canonical headings in `CONTEXT.md` and keep definitions concise and implementation-neutral.
   - Whenever an ADR is added or updated in `docs/adr/`, list its exact filename under `## Key Documents` in `README.md`.
2. **Storyboard Locking Before Dialogue Authoring**:
   - Every `docs/episodes/epXX-*.md` storyboard MUST lock:
     - **Canon Timeline Anchor** (exact placement relative to *Stargate SG-1* Season 1)
     - Required **Thin Spatial Map** (`mission.sqm`) entity IDs (`Units`, `Zones`, `Triggers`)
     - Scene-by-scene beats showing all 3 lanes (`sardonic`, `diplomatic`, `pragmatic`), **Specialist Interjections**, and mandatory **Brute-Force Fallbacks**
     - Mermaid `flowchart TD` decision graph (quoting node labels with parentheses or brackets, e.g. `id["Label (Detail)"]`, with zero HTML tags)
     - Episode **World State Flag** Payoff Table matching the Season Consequence Matrix in `docs/SEASON-1-BIBLE.md`.
3. **Zero Orphan Flags**:
   - Register every `flag_*`, `unlock_*`, and `alliance_*` emitted in Episodes 0 to 5 in Section 6 (`Season 1 Consequence Matrix`) of `docs/SEASON-1-BIBLE.md` with an explicit downstream Episode 1 or Season Finale payoff.
4. **Hygiene & Size Budgets**:
   - Keep every guide in `docs/agents/*.md` strictly `<= 140` lines and `<= 10,240` bytes.
   - Never create `.yml` files (use `.yaml` only) and never insert em-dashes (Unicode U+2014 or HTML em-dash entity) anywhere.
   - Delete any temporary handoff notes before promoting to `staging` or `main`.
