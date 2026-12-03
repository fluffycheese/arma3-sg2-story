# Stargate SG-2 Writers' Room & Narrative Engine (`arma3-sg2-story`) - Agent Guidelines

Welcome to `arma3-sg2-story`. This is the **always-read core** guideline for all AI agents and contributors operating in this repository. It is intentionally concise to preserve context tokens; load the specialist guides in the Agent Routing Table below only when relevant to your current stage.

---

## Narrative & Engineering Mindset: Canon Integrity, Choice Agency & Zero Orphan State

This repository is the authoritative upstream source of truth for **Stargate SG-2**: Season narrative arcs, the **Canon Timeline Ledger**, **Character Bibles**, per-Episode specifications, TypeScript **Dialogue Graphs**, and schema-validated **Episode Manifests** (`dist/episodes/epXX-manifest.json`). It contains zero Arma 3 SQF code or `mission.sqm` files.

We operate under five non-negotiable rules:

### 1. Canon Scaffolding & Original Stakes
- Operate parallel to *Stargate SG-1* Season 1 events without contradicting TV canon.
- SG-2's choices carry real weight because SG-2 faces its own antagonists (**Lord Khnum** and his **P9X-777** fleet-relay dockyard) and consequences (secretly cutting Apophis's Season 1 Finale fleet from 4 Ha'tak motherships down to 2 in *Within the Serpent's Grasp*).

### 2. Choice Integrity Over Linear Prose
- Every significant encounter must preserve player agency across three dialogue lanes (`sardonic`, `diplomatic`, `pragmatic`), showcase **Specialist Interjections**, and guarantee a mandatory **Brute-Force Fallback** whenever a specialist is **Incapacitated** or absent.
- Permanent **SG-2** squadmates cannot permanently die mid-Episode; they enter **Incapacitated** until treated at the **SGC Hub** Infirmary between Episodes.

### 3. Zero Orphan Flags
- Every **World State Flag**, **Alien Artifact**, **SGC Research Unlock**, and **Off-World Alliance** emitted in Episodes 0 to 5 must have an explicit downstream payoff documented in the Season Consequence Matrix ([`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md)) and verified across compiled manifests.

### 4. Strict Upstream Ownership & Read-Only Downstream Consumers
- `arma3-sg2-story` is the upstream source of truth for [`CONTEXT.md`](CONTEXT.md), [`docs/adr/*.md`](docs/adr/), [`docs/CHARACTER-BIBLE.md`](docs/CHARACTER-BIBLE.md), [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md), and exported `dist/episodes/epXX-manifest.json` contracts.
- Agents operating inside `arma3-sg2-story` MUST **NEVER** write, edit, or commit inside `/home/stevej/git/arma3-sg2-mod` or `/home/stevej/git/arma3-sg2-portal`. Downstream repos pull updates read-only after promotion to `main`.

### 5. Canonical Terminology, Strict `.yaml` Extensions & Zero Em-Dashes
- Stick strictly to the 25 canonical terms defined in [`CONTEXT.md`](CONTEXT.md) (avoiding deprecated synonyms listed under `_Avoid_`).
- Always use `.yaml` (never `.yml`) for any YAML configuration files.
- Never use em-dashes (Unicode U+2014 or HTML em-dash entity) anywhere in dialogue lines, documentation, code comments, specs, or commit messages (use colons `:`, spaced hyphens ` - `, middots ` · `, commas, or parentheses instead).

---

## AI Agent Workflow & 4-Stage Sub-Agent Pipeline

> [!IMPORTANT]
> **Sub-agents MUST be used to split canon recon, narrative architecture, TypeScript Dialogue Graph authoring, and deterministic lore/schema validation.**
> Loading TV canon notes, rewriting Bible specs, authoring multi-branch Dialogue Graphs, and validating gates in a single context risks drift and missed checks.

### The 4-Stage Sub-Agent Pipeline

0. **Stage 0: Lore Researcher Sub-Agent ([`docs/agents/LORE-RESEARCHER.md`](docs/agents/LORE-RESEARCHER.md))**:
   - **Mode 1 (Stage 0 Canon Recon)**: Cross-references *Stargate SG-1* Season 1 episodes, factions, planets, and Goa'uld technology against the **Canon Timeline Ledger** before introducing new lore. Uses `TypeName: "self"` (`Model: "flash"`) if live web lookup is required.
   - **Mode 2 (Cross-Repo Drift Audit)**: Runs standalone read-only parity checks comparing `CONTEXT.md`, `docs/adr/`, and manifest contracts against `../arma3-sg2-mod` and `../arma3-sg2-portal`.
1. **Stage 1: Architect & Bible Sub-Agent ([`docs/agents/ARCHITECT-BIBLE.md`](docs/agents/ARCHITECT-BIBLE.md))**:
   - Owns **Markdown Sources of Truth**: [`CONTEXT.md`](CONTEXT.md), [`docs/adr/*.md`](docs/adr/), [`docs/CHARACTER-BIBLE.md`](docs/CHARACTER-BIBLE.md), [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md), `docs/episodes/epXX-*.md`, [`README.md`](README.md), [`HANDOFF.md`](HANDOFF.md), [`AGENTS.md`](AGENTS.md), and `docs/agents/*.md`.
   - Executes **FIRST** whenever domain terms, ADRs, Character Bibles, Season arcs, or Episode storyboards change.
2. **Stage 2: Dialogue Writer Sub-Agent ([`docs/agents/DIALOGUE-WRITER.md`](docs/agents/DIALOGUE-WRITER.md))**:
   - Owns **TypeScript Schema, Dialogue Graphs, Compiler & Audit Scripts**: `src/schema/manifest.ts`, `src/episodes/epXX-*.ts`, `src/build-manifests.ts`, `dist/episodes/epXX-manifest.json`, and `scripts/audit-gates.mjs`.
   - Compiles locked Stage 1 storyboards into schema-validated **Episode Manifests** and Mermaid decision graphs.
3. **Stage 3: Lore Validator Sub-Agent ([`docs/agents/LORE-VALIDATOR.md`](docs/agents/LORE-VALIDATOR.md))**:
   - Runs `npm run build && npm run audit:gates` (and `npm run check` when TypeScript is present) and audits **4 Quality Gates**: Build/Schema/Hygiene, Canon & Character Voice Fidelity, Choice Integrity & Brute-Force Fallbacks, and Zero Orphan Flags & Spatial Parity.

### Dynamic Stage Selection Matrix (Do Not Burn Tokens on Unneeded Stages)

| Task Scope / Example | Stage 0 (`LORE-RESEARCHER`) | Stage 1 (`ARCHITECT-BIBLE`) | Stage 2 (`DIALOGUE-WRITER`) | Stage 3 (`LORE-VALIDATOR`) |
|---|---|---|---|---|
| **Pure Markdown / Bible / ADR / Glossary update** (no `.ts` edits) | Optional (if new SG-1 lore) | **Run First** | Skip | **Run** (Gates 1-4) |
| **Episode Dialogue Graph & Manifest update** (locked storyboard) | Skip | Skip | **Run** (`Model: "pro"`) | **Run** (Gates 1-4) |
| **New Episode / Major Arc Onboarding** (Canon -> Storyboard -> Graph) | **Run First** (`flash`) | **Run Second** (`flash`) | **Run Third** (`pro`) | **Run** (Gates 1-4) |
| **Schema / Compiler / Audit Script enhancement** | Skip | Skip (unless ADR changes) | **Run** (`flash` / `pro`) | **Run** (Gates 1-4) |
| **Standalone Cross-Repo Drift Audit** | **Run (Mode 2)** (`flash`) | Skip | Skip | Skip |

> [!CAUTION]
> **Pipeline Separation & Asynchronous Sub-Agent Turn Discipline**:
> 1. **Never combine stages**: Never combine Stage 1 (`ARCHITECT-BIBLE`), Stage 2 (`DIALOGUE-WRITER`), and Stage 3 (`LORE-VALIDATOR`) into a single sub-agent. Never run Stage 2 before Stage 1 locks the Episode storyboard or Bible spec.
> 2. **One sub-agent active at a time**: Never invoke the next stage's sub-agent until the current sub-agent has returned its completion `<SYSTEM_MESSAGE>`.
> 3. **Immediate turn termination after `invoke_subagent`**: `invoke_subagent` is an asynchronous background launch. Immediately after calling `invoke_subagent`, output at most a 1-sentence status message (e.g. *"Launched Stage 2 (Dialogue Writer, `pro` model); waiting for completion."*) and **end your turn immediately** with zero further tool calls and zero speculative completion summaries.
> 4. **Clean up idle sub-agents**: After Stage 3 (`LORE-VALIDATOR`) finishes or before starting a new pipeline, terminate idle sub-agents via `manage_subagents` (`kill_all`).
> 5. **Circuit Breaker**: If a Stage 1 or Stage 2 specialist fails the same Validator gate **twice consecutively**, or any sub-agent hits **3 consecutive command/build failures** on the same issue, halt immediately and escalate to the Coordinator (and user).
> 6. **Explicit Leaf Worker Models**: Use `Model: "flash"` for `LORE-RESEARCHER`, `ARCHITECT-BIBLE`, and `LORE-VALIDATOR`, and `Model: "pro"` for deep multi-branch Episode **Dialogue Graph** authoring in `DIALOGUE-WRITER`. **NEVER** use `Model: "inherit"` on Stage 0-3 leaf workers. Always state the chosen model when spawning a sub-agent.

---

## Git Branching & Promotion Workflow (`dev` -> `staging` -> `main`)

1. **`dev` (Active Working Branch)**: Commit all daily authoring and sub-agent work on `dev` after verifying `npm run build && npm run audit:gates` (when package scripts are present).
2. **`staging` & `main` Promotion**: Promote only after Stage 3 (`LORE-VALIDATOR`) passes all 4 gates:
   ```bash
   git checkout staging && git merge --ff-only dev && git push origin staging
   git checkout main && git merge --ff-only staging && git push origin main
   git checkout dev
   ```
3. **Downstream Sync**: Whenever [`CONTEXT.md`](CONTEXT.md), [`docs/adr/*.md`](docs/adr/), or `dist/episodes/epXX-manifest.json` updates on `main`, `../arma3-sg2-mod` and `../arma3-sg2-portal` pull those artifacts read-only.

---

## Strict Anti-Patterns (Do NOT Do These - Ever)

1. **Never Mutate Downstream Companion Repos**: Never write, edit, or commit inside `../arma3-sg2-mod` or `../arma3-sg2-portal`.
2. **Never Omit a Brute-Force Fallback**: Every specialist bottleneck in a Dialogue Graph must stay solvable when the specialist is **Incapacitated** or not nearby.
3. **Never Leave Orphan Flags**: Never emit a `flag_*`, `unlock_*`, or `alliance_*` without registering its downstream payoff in [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md).
4. **Never Break TV Canon or Character Voices**: Respect the **Canon Timeline Ledger** and [`docs/CHARACTER-BIBLE.md`](docs/CHARACTER-BIBLE.md) voice signatures (Mercer dry sarcasm, Sterling academic fussiness, Talia formal literalism, Hale symmetry OCD, Boone PTSD hyper-vigilance).
5. **No `.yml` Extensions or Em-Dashes**: Always use `.yaml` and never insert em-dashes in dialogue, docs, schemas, or commits.

---

## Domain Knowledge & Artifact Map

| Artifact | Purpose | Owner Stage |
|---|---|---|
| [`CONTEXT.md`](CONTEXT.md) | 25 canonical domain terms & `_Avoid_` list | Stage 1 (`ARCHITECT-BIBLE`) |
| [`docs/adr/0001..0005-*.md`](docs/adr/) | Core architectural decisions across all 3 repos | Stage 1 (`ARCHITECT-BIBLE`) |
| [`docs/CHARACTER-BIBLE.md`](docs/CHARACTER-BIBLE.md) | SG-2 & SGC Hub personalities, idioms & `vp_*` Voice Profiles | Stage 1 (`ARCHITECT-BIBLE`) |
| [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md) | Canon anchor, Khnum 4-to-2 Finale arc, Ep 0-6 roadmap & Consequence Matrix | Stage 1 (`ARCHITECT-BIBLE`) |
| `docs/episodes/epXX-*.md` | Per-Episode storyboard, entity IDs, Mermaid graph & flag table | Stage 1 (`ARCHITECT-BIBLE`) |
| `src/schema/`, `src/episodes/`, `dist/episodes/` | TypeScript **Dialogue Graph** schemas, sources & compiled `epXX-manifest.json` | Stage 2 (`DIALOGUE-WRITER`) |

---

## Agent Routing Table

| Pipeline Stage | Assigned Guide | Key Objective |
|---|---|---|
| **Stage 0: Lore Researcher** | [`docs/agents/LORE-RESEARCHER.md`](docs/agents/LORE-RESEARCHER.md) | SG-1 Season 1 canon checks against Canon Timeline Ledger & cross-repo drift audits (`flash`). |
| **Stage 1: Architect & Bible** | [`docs/agents/ARCHITECT-BIBLE.md`](docs/agents/ARCHITECT-BIBLE.md) | Maintain `CONTEXT.md`, ADRs, Bibles, Episode storyboards, `README.md`, `HANDOFF.md`, and guides (`flash`). |
| **Stage 2: Dialogue Writer** | [`docs/agents/DIALOGUE-WRITER.md`](docs/agents/DIALOGUE-WRITER.md) | Author TypeScript **Dialogue Graphs**, compile `epXX-manifest.json`, and maintain `audit-gates.mjs` (`pro`). |
| **Stage 3: Lore Validator** | [`docs/agents/LORE-VALIDATOR.md`](docs/agents/LORE-VALIDATOR.md) | Run `npm run build && npm run audit:gates` and sign off across Gates 1-4 (`flash`). |
