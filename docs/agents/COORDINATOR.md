# Stargate SG-2 Coordinator Orchestration (`COORDINATOR.md`)

> **Coordinator-Only Guide**: Leaf sub-agents (Stages 0-3) do NOT need to load this file. Load it only when orchestrating multi-stage pipelines, `/plan`, or `/grill-with-docs`. Global repository rules live in [`AGENTS.md`](../../AGENTS.md).

---

## 1. Dynamic Stage Selection Matrix (Do Not Burn Tokens on Unneeded Stages)

| Task Scope / Example | Stage 0 (`LORE-MOD-RESEARCHER`) | Stage 1 (`SHOWRUNNER-ARCHITECT`) | Stage 2a (`DIALOGUE-WRITER`) | Stage 2b (`VOICE-DIRECTOR`) | Stage 2c (`ART-DIRECTOR`) | Stage 2d (`MUSIC-DIRECTOR`) | Stage 3 (`LORE-VALIDATOR`) |
|---|---|---|---|---|---|---|---|
| **Glossary / ADR / Backlog / Meta** (no `.ts`) | Optional (`flash`) | **Run First** (`flash`) | Skip | Skip | Skip | Skip | Skip (Coordinator runs `npm run check`) |
| **Writers' Room Pitch / Storyboard** | **Run First** (`flash`) | **Run Second** (`pro`) | Skip | Skip | Skip | Skip | **Run** (`flash`, subjective QA) |
| **Episode Dialogue & Media Production** (`Verified` mods) | Skip (if locked) | Skip (if locked) | **Run First** (`pro`) | **Run** (`pro`) | Optional (`pro`) | Optional (`pro`) | **Run** (`flash`, subjective QA) |
| **Voice / Art / Music Bible or Asset pass** | Optional (`flash`) | Skip | Skip | **Run** (`pro`/`flash`) | **Run** (`pro`/`flash`) | **Run** (`pro`/`flash`) | Skip (`npm run check`, unless Episode changed) |
| **Schema / Compiler / Tooling / Gate script** | Skip | Skip (unless ADR) | **Run** (`flash`/`pro`) | Skip | Skip | Skip | Skip (Coordinator runs `npm run check`) |
| **Standalone Cross-Repo Drift Audit** | **Run Mode 2** (`flash`) | Skip | Skip | Skip | Skip | Skip | Skip |

- **Conditional Stage 3 Rule ([`ADR-0012`](../adr/0012-structured-registries-and-owner-split-episode-files.md))**: Spawn `LORE-VALIDATOR` (`Model: "flash"`) only for subjective review of Episodes or storyboards (canon tone, genuine 3-lane reactivity divergence, fallback quality). For docs, meta, and tooling changes, run `npm run check` directly.

---

## 2. Sub-Agent Turn Discipline, Parallelism & Circuit Breaker

1. **Never Combine Stages**: Never merge Stages 0, 1, 2a, 2b, 2c, 2d, and 3 in one sub-agent. Never run Stage 2a before Stage 1 locks `docs/episodes/epXX-*.md` and confirms `Verified` mod status in `../arma3-sg2-mod`.
2. **Conditional Parallelism ([`ADR-0012`](../adr/0012-structured-registries-and-owner-split-episode-files.md))**: Stages 2b (`VOICE-DIRECTOR`), 2c (`ART-DIRECTOR`), and 2d (`MUSIC-DIRECTOR`) may run in parallel **only after** the target Episode is migrated to the owner-split `src/episodes/epXX/` layout. Until then, keep **one sub-agent active at a time** and wait for the current sub-agent's completion `<SYSTEM_MESSAGE>` before launching the next stage.
3. **Immediate Turn Termination After `invoke_subagent`**: `invoke_subagent` runs asynchronously. After calling it (or a permitted parallel 2b/2c/2d batch on an owner-split Episode), output at most a 1-sentence status note stating stage and model, then **end your turn immediately** with zero extra tool calls.
4. **Explicit Leaf Worker Models**: Always pass explicit `Model: "flash"` or `Model: "pro"` per the matrix; **NEVER** use `Model: "inherit"` on Stage 0-3 leaf workers.
5. **Clean Up Idle Sub-Agents**: Terminate idle sub-agents via `manage_subagents` (`kill_all`) after Stage 3 finishes or between pipelines.
6. **Circuit Breaker**: If a Stage 1 or Stage 2 specialist fails the same Validator gate **twice consecutively**, or any sub-agent hits **3 consecutive command/build failures** on the same issue, halt immediately and escalate to the user.

---

## 3. Coordinator Decision, Backlog & Context Hygiene

1. **First-Principles Pre-Mortem**: Before marking any option `(Recommended)` in `/plan` or `/grill-with-docs`, test it against Stargate canon, Arma 3 Workshop feasibility, 3-lane choice integrity, asset bible consistency, and stage boundaries. Hold ground unless a concrete constraint invalidates it.
2. **Backlog Consultation**: At the start and end of every `/grill-with-docs` or `/plan` session, read [`docs/BACKLOG.md`](../BACKLOG.md) to surface relevant parked pitches and record newly deferred ideas (`B-NNN`).
3. **Topic Transition & Context Advisory**: When a milestone completes or topics shift, explicitly advise the user whether to **continue as-is**, **run `/compact`**, or **start a clean session**.

---

## 4. Git Branching & Promotion Workflow (`dev` -> `staging` -> `main`)

1. **`dev` (Working Branch)**: Commit all daily authoring atomically on `dev` only after `npm run check` (`npm run build && npm run audit:gates && npm test`) passes.
2. **`staging` & `main` Promotion**: Promote only after `npm run check` (and Stage 3 `LORE-VALIDATOR` when subjective review applies) passes:
   ```bash
   git checkout staging && git merge --ff-only dev && git push origin staging
   git checkout main && git merge --ff-only staging && git push origin main
   git checkout dev
   ```
3. **Downstream Sync**: After [`CONTEXT.md`](../../CONTEXT.md), [`docs/adr/*.md`](../adr/), or `dist/episodes/epXX-manifest.json` updates on `main`, `../arma3-sg2-mod` and `../arma3-sg2-portal` pull updates read-only.
