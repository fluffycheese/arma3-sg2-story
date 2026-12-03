# Stargate SG-2 Writers' Room & Narrative Engine (`arma3-sg2-story`)

Authoritative upstream source of truth for **Stargate SG-2**: canonical domain glossary, Architectural Decision Records (ADRs), **Character Bibles**, **Season 1** story arcs, Episode storyboards, TypeScript **Dialogue Graphs**, and schema-validated **Episode Manifests** (`dist/episodes/epXX-manifest.json`). This repository contains zero Arma 3 SQF code or `mission.sqm` files.

---

## Three-Repository Ecosystem

| Repository | Local Path | Role |
|---|---|---|
| **`arma3-sg2-story`** | `/home/stevej/git/arma3-sg2-story` | **This repository (Upstream Writers' Room).** Owns `CONTEXT.md`, `docs/adr/`, `docs/CHARACTER-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, `docs/episodes/`, TypeScript **Dialogue Graphs**, and exported `epXX-manifest.json` contracts. |
| **`arma3-sg2-mod`** | `/home/stevej/git/arma3-sg2-mod` | **Downstream Arma 3 Compiler & Runtime (Read-Only Consumer).** Pulls `CONTEXT.md`, ADRs, and **Episode Manifests** to compile `.sqf`/`.hpp` scripts and SHA-256 cached OpenAI TTS `.ogg` lines against Eden **Thin Spatial Maps** (`mission.sqm`). |
| **`arma3-sg2-portal`** | `/home/stevej/git/arma3-sg2-portal` | **Downstream Showcase Portal (Read-Only Consumer).** Mirrors `CONTEXT.md`, ADRs, Character Bibles, and Episode pitches in dual-mode Astro views (`Story & Player Pitch` vs. `Technical & Mod Architecture`). |

---

## 4-Stage Sub-Agent Pipeline

1. **Stage 0 (`LORE-RESEARCHER`)**: Cross-references *Stargate SG-1* Season 1 lore against the **Canon Timeline Ledger** and performs cross-repo drift audits (`docs/agents/LORE-RESEARCHER.md`).
2. **Stage 1 (`ARCHITECT-BIBLE`)**: Maintains `CONTEXT.md`, `docs/adr/`, `docs/CHARACTER-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, and `docs/episodes/epXX-*.md` storyboards (`docs/agents/ARCHITECT-BIBLE.md`).
3. **Stage 2 (`DIALOGUE-WRITER`)**: Authors TypeScript **Dialogue Graphs** (`src/episodes/epXX-*.ts`) and compiles schema-validated `dist/episodes/epXX-manifest.json` outputs (`docs/agents/DIALOGUE-WRITER.md`).
4. **Stage 3 (`LORE-VALIDATOR`)**: Enforces build, schema, voice fidelity, 100% **Brute-Force Fallback** coverage, and zero orphan flags across Gates 1-4 (`docs/agents/LORE-VALIDATOR.md`).

---

## Key Documents

- [`CONTEXT.md`](CONTEXT.md): Canonical 25-term ubiquitous language glossary and `_Avoid_` synonyms.
- [`AGENTS.md`](AGENTS.md): Core narrative rules, 4-stage pipeline, worker model discipline, and git workflow (`CLAUDE.md` and `GEMINI.md` symlink here).
- [`HANDOFF.md`](HANDOFF.md): Operational runbook covering repo boundaries, Episode 0 `/grill-with-docs` decisions, and the Season 1 Consequence Matrix.
- [`docs/CHARACTER-BIBLE.md`](docs/CHARACTER-BIBLE.md): SG-2 and SGC Hub personalities, speech idioms, and `vp_*` **Voice Profiles**.
- [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md): Season 1 timeline anchor, Lord Khnum 4-to-2 Ha'tak Finale arc, Ep 0-6 roadmap, and Consequence Matrix.
- [`docs/episodes/ep00-prologue.md`](docs/episodes/ep00-prologue.md): Episode 0 ("Prologue: The Second Chance") storyboard, `mission.sqm` entity IDs, Mermaid decision graph, and flag payoff table.
- [`docs/agents/LORE-RESEARCHER.md`](docs/agents/LORE-RESEARCHER.md), [`docs/agents/ARCHITECT-BIBLE.md`](docs/agents/ARCHITECT-BIBLE.md), [`docs/agents/DIALOGUE-WRITER.md`](docs/agents/DIALOGUE-WRITER.md), [`docs/agents/LORE-VALIDATOR.md`](docs/agents/LORE-VALIDATOR.md): Bounded stage guides (`<= 140` lines, `<= 10,240` bytes).
- Architectural Decision Records ([`docs/adr/`](docs/adr/)):
  - [`0001-arma-3-engine-with-2d-portrait-dialogue.md`](docs/adr/0001-arma-3-engine-with-2d-portrait-dialogue.md)
  - [`0002-embedded-3d-sgc-via-workshop-dependency.md`](docs/adr/0002-embedded-3d-sgc-via-workshop-dependency.md)
  - [`0003-staged-episode-state-and-debrief-commit.md`](docs/adr/0003-staged-episode-state-and-debrief-commit.md)
  - [`0004-typescript-dialogue-compiler-and-cached-openai-tts.md`](docs/adr/0004-typescript-dialogue-compiler-and-cached-openai-tts.md)
  - [`0005-three-repo-architecture-story-mod-and-portal.md`](docs/adr/0005-three-repo-architecture-story-mod-and-portal.md)

---

## Build & Validation Commands

Once the TypeScript Dialogue Graph toolchain (`package.json`) is initialized in Stage 2:

```bash
# Compile TypeScript Dialogue Graphs and export dist/episodes/epXX-manifest.json
npm run build

# Run deterministic narrative, schema, fallback, and zero-orphan-flag gates
npm run audit:gates

# Run TypeScript typechecking
npm run check
```
