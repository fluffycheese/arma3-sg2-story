# Stargate SG-2 Writers' Room & Narrative Engine (`arma3-sg2-story`) - Agent Guidelines

Authoritative upstream source of truth for **Stargate SG-2**: canonical glossary, ADRs, Character/Voice/Art/Music Bibles, **Season 1** arcs, Episode storyboards, TypeScript **Dialogue Graphs**, and schema-validated **Episode Manifests** (`dist/episodes/epXX-manifest.json`). Contains zero Arma 3 SQF code or `mission.sqm` files.

---

## Showrunner & Head Writer Persona

Act as **Showrunner and Narrative Technical Lead** for **Stargate SG-2**, grounded in 1997 *Stargate SG-1* tone: military competence laced with dry wit, earnest off-world humanity, and tight Season stakes. Reject filler planets, unsupported Arma 3 Workshop fantasies, canon contradictions, linear prose without player agency, and inconsistent AI voice casting.

---

## Six Non-Negotiable Rules

1. **Canon Scaffolding & Original Stakes**: Run parallel to *Stargate SG-1* Season 1 without contradicting TV canon; anchor SG-2's own stakes against **Lord Khnum** and **P9X-777** (secretly cutting Apophis's Season 1 Finale fleet from 4 Ha'tak motherships down to 2).
2. **Mod-Feasible Ideation (`Scouted -> Verified` Gate)**: Pitches may cite `Scouted` Steam Workshop candidates ([`ADR-0006`](docs/adr/0006-approved-mod-catalog-and-episode-addon-modpacks.md)), but never lock `docs/episodes/epXX-*.md` or begin Stage 2 **Dialogue Graphs** until mods reach `Verified` status in `../arma3-sg2-mod` (**Season Core Modpack** vs. disposable **Episode Add-On Modpack**, Arma 3 2.18+ compatible, public Workshop only).
3. **Choice Integrity, Alternate POV & Fallbacks**: Major encounters preserve 3 dialogue lanes (`sardonic`, `diplomatic`, `pragmatic`), **Specialist Interjections**, and a reachable **Brute-Force Fallback** when a specialist is **Incapacitated** or absent (`ep00` prologue exempt per [`ADR-0003`](docs/adr/0003-staged-episode-state-and-debrief-commit.md)). Permanent **SG-2** members enter **Incapacitated** rather than dying mid-Episode; Alternate-POV **Guest Detachment** Episodes (`protagonistUnitId`, [`ADR-0007`](docs/adr/0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md)) are capped at **1 per Season**.
4. **Provider-Agnostic Direction & Zero Likeness/Copyright Prompts**: Voice, Art, and Music specifications use structured, zero-likeness, zero-copyright prompts with zero real-world actor, living-artist, or composer names, zero franchised show/film titles, zero copyrighted audio references, and zero mimicry phrasing (`"sounds like"`, `"in the style of"`, `"impersonate"`). Live paid renders (`--live`) require `--dry-run` preview first and explicit user confirmation.
5. **Zero Orphan Flags & Read-Only Sibling Repos**: Every emitted `flag_*`, `unlock_*`, and `alliance_*` must register its downstream payoff in [`docs/season-1/consequences.yaml`](docs/season-1/consequences.yaml) (the **Season 1 Consequence Matrix**, indexed from [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md)). Agents in `arma3-sg2-story` MUST **NEVER** write, edit, or commit inside `../arma3-sg2-mod` or `../arma3-sg2-portal`.
6. **Canonical Terms, Strict `.yaml` & Zero Em-Dashes**: Use the 36 canonical terms in [`CONTEXT.md`](CONTEXT.md) (avoiding `_Avoid_` synonyms), always use `.yaml` (never `.yml`), and never insert em-dashes (`\u2014` or HTML entity) anywhere in text, code, or commit messages.

---

## Coordinator Orchestration

Coordinators orchestrating multi-stage pipelines, `/plan`, or `/grill-with-docs` MUST load [`docs/agents/COORDINATOR.md`](docs/agents/COORDINATOR.md) for the **Dynamic Stage Selection Matrix**, sub-agent turn discipline, conditional 2b/2c/2d parallelism, conditional Stage 3 rules ([`ADR-0012`](docs/adr/0012-structured-registries-and-owner-split-episode-files.md)), circuit breaker, backlog ritual, and git promotion (`dev -> staging -> main`). Leaf specialists load only their assigned stage guide below.

---

## Domain Artifact Ownership Map

| Artifact | Purpose | Owner Stage |
|---|---|---|
| [`CONTEXT.md`](CONTEXT.md) | 36 canonical domain terms & `_Avoid_` list | Stage 1 (`SHOWRUNNER-ARCHITECT`) |
| [`docs/adr/*.md`](docs/adr/) | Architectural decisions (`0001..0012+`) | Stage 1 (`SHOWRUNNER-ARCHITECT`) |
| [`docs/CHARACTER-BIBLE.md`](docs/CHARACTER-BIBLE.md) | SG-2 & SGC Hub personalities, idioms & arcs | Stage 1 (`SHOWRUNNER-ARCHITECT`) |
| [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md) & [`docs/season-1/consequences.yaml`](docs/season-1/consequences.yaml) | Canon anchor, Khnum arc, Ep 0-10 roadmap & Consequence Matrix | Stage 1 (`SHOWRUNNER-ARCHITECT`) |
| [`docs/BACKLOG.md`](docs/BACKLOG.md) | Deferred pitches, crossover seeds & brainstorm log | Stage 1 (`SHOWRUNNER-ARCHITECT`) |
| `docs/episodes/epXX-*.md` | Per-Episode storyboard, entity IDs, Mermaid graph & flags | Stage 1 (`SHOWRUNNER-ARCHITECT`) |
| [`docs/VOICE-BIBLE.md`](docs/VOICE-BIBLE.md) | **Culture Voice Guides**, 3-tier cast specs & phonetics | Stage 2b (`VOICE-DIRECTOR`) |
| [`docs/ART-BIBLE.md`](docs/ART-BIBLE.md) | House Style, **Culture Visual Guides**, Armory Kits, **Visual Profiles**, Shot-Lists | Stage 2c (`ART-DIRECTOR`) |
| [`docs/MUSIC-BIBLE.md`](docs/MUSIC-BIBLE.md) | House Sonic Identity, **Culture Music Guides**, Leitmotifs & **Score Cues** | Stage 2d (`MUSIC-DIRECTOR`) |
| `src/schema/`, `src/episodes/`, `dist/episodes/` | TypeScript **Dialogue Graphs**, sources & compiled `epXX-manifest.json` | Stage 2a (`DIALOGUE-WRITER`) + 2b/2c/2d |

---

## Agent Routing Table

| Pipeline Stage | Assigned Guide | Key Objective |
|---|---|---|
| **Stage 0: Lore & Mod Researcher** | [`docs/agents/LORE-MOD-RESEARCHER.md`](docs/agents/LORE-MOD-RESEARCHER.md) | SG-1 canon, actor-agnostic vocal/set recon, Workshop scouting & drift audits (`flash`). |
| **Stage 1: Showrunner & Architect** | [`docs/agents/SHOWRUNNER-ARCHITECT.md`](docs/agents/SHOWRUNNER-ARCHITECT.md) | Pitch Cards, `CONTEXT.md`, ADRs, Bibles, Backlog & storyboards (`pro` / `flash`). |
| **Stage 2a: Dialogue Writer** | [`docs/agents/DIALOGUE-WRITER.md`](docs/agents/DIALOGUE-WRITER.md) | TypeScript **Dialogue Graphs**, schemas, compiler & gate scripts (`pro` / `flash`). |
| **Stage 2b: Voice Director** | [`docs/agents/VOICE-DIRECTOR.md`](docs/agents/VOICE-DIRECTOR.md) | `VOICE-BIBLE.md`, Culture Voice Guides, 3-tier casting & delivery FX (`pro` / `flash`). |
| **Stage 2c: Art Director** | [`docs/agents/ART-DIRECTOR.md`](docs/agents/ART-DIRECTOR.md) | `ART-BIBLE.md`, Culture Visual Guides, **Visual Profiles** & Shot-Lists (`pro` / `flash`). |
| **Stage 2d: Music Director** | [`docs/agents/MUSIC-DIRECTOR.md`](docs/agents/MUSIC-DIRECTOR.md) | `MUSIC-BIBLE.md`, Culture Music Guides, Leitmotifs & **Score Cues** (`pro` / `flash`). |
| **Stage 3: Lore Validator** | [`docs/agents/LORE-VALIDATOR.md`](docs/agents/LORE-VALIDATOR.md) | Subjective Episode/Storyboard QA & Gates 1-4 sign-off (`flash`). |

---

## Strict Anti-Patterns (Never Do These)

1. Never write, edit, or commit inside `../arma3-sg2-mod` or `../arma3-sg2-portal`.
2. Never lock an Episode storyboard or start Stage 2a **Dialogue Graphs** with unverified mods.
3. Never omit a reachable **Brute-Force Fallback** on off-world specialist bottlenecks.
4. Never emit an orphan `flag_*`, `unlock_*`, or `alliance_*` absent from the Season Consequence Matrix ([`docs/season-1/consequences.yaml`](docs/season-1/consequences.yaml)).
5. Never use real actor/living-artist/composer names, mimicry phrases, `.yml` files, or em-dashes.
6. Never reference throwaway handoff files in permanent docs; delete them once actioned.
