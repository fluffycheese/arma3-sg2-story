# arma3-sg2-story - Writers' Room & Narrative Agent Guidelines

Welcome to `arma3-sg2-story`. This repository is the authoritative upstream source of truth for **Stargate SG-2**: Season narrative arcs, the **Canon Timeline Ledger**, **Character Bibles**, **Dialogue Graphs**, and compiled **Episode Manifests**. It contains zero Arma 3 SQF code or `mission.sqm` files.

---

## 1. Engineering & Writing Philosophy

1. **Canon Scaffolding, Original Stakes:** Operate parallel to *Stargate SG-1* Season 1 events without breaking TV canon. SG-2's choices carry real weight because SG-2 faces its own antagonists and consequences.
2. **Choice Integrity Over Linear Prose:** Every significant encounter must preserve player agency across three lanes (**Sardonic**, **Diplomatic**, **Pragmatic**), showcase **Specialist Interjections**, and guarantee a **Brute-Force Fallback** whenever a specialist is **Incapacitated** or absent.
3. **Zero Orphan Flags:** Every **World State Flag**, **Alien Artifact**, **SGC Research Unlock**, and **Off-World Alliance** emitted in Episodes 1 to 5 must have an explicit downstream payoff documented in the Season Consequence Matrix.
4. **No Em-Dashes:** Never use em-dashes in dialogue lines, documentation, or specifications (use colons, commas, parentheses, or spaced hyphens ` - `).

---

## 2. Sub-Agent Pipeline (`LORE-RESEARCHER` -> `ARCHITECT-BIBLE` -> `DIALOGUE-WRITER` -> `LORE-VALIDATOR`)

- **Stage 0 (`LORE-RESEARCHER`)**: Cross-references *Stargate SG-1* TV episodes, factions, planets, and Goa'uld technology against the **Canon Timeline Ledger** before introducing new lore.
- **Stage 1 (`ARCHITECT-BIBLE`)**: Owns [`CONTEXT.md`](CONTEXT.md), [`docs/adr/`](docs/adr/), [`docs/CHARACTER-BIBLE.md`](docs/CHARACTER-BIBLE.md), [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md), and per-Episode storyboard outlines. Updates specs before dialogue is written.
- **Stage 2 (`DIALOGUE-WRITER`)**: Authors TypeScript/JSON **Dialogue Graphs**, **Voice Profile** delivery tags, and **Recap Selector** entries, exporting schema-validated **Episode Manifests** (`dist/episodes/epXX-manifest.json`) and Mermaid decision graphs.
- **Stage 3 (`LORE-VALIDATOR`)**: Audits canon timeline consistency, Character Bible voice fidelity (Mercer wit, Talia literalism, Hale OCD precision, Boone PTSD triggers), equal Specialist Interjection balance, 100% **Brute-Force Fallback** coverage, and zero orphan **World State Flags**.

### Turn & Worker Model Discipline
- Never combine Stage 1 (`ARCHITECT-BIBLE`), Stage 2 (`DIALOGUE-WRITER`), and Stage 3 (`LORE-VALIDATOR`) into a single sub-agent.
- Run one sub-agent at a time and end the coordinator turn immediately after `invoke_subagent`.
- Always provision explicit leaf worker models (`flash` for research, docs, and validation; `pro` for deep multi-branch Episode Dialogue Graph authoring), never `inherit`.

---

## 3. Git Workflow & Downstream Sync

1. All authoring happens on `dev`; merge to `staging` and `main` only after `LORE-VALIDATOR` passes.
2. Never edit files in `../arma3-sg2-mod` or `../arma3-sg2-portal` from this repository.
3. Whenever [`CONTEXT.md`](CONTEXT.md), [`docs/adr/`](docs/adr/), or an **Episode Manifest** updates on `main`, downstream repositories pull those artifacts read-only.
