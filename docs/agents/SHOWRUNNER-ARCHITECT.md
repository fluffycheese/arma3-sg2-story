# Showrunner & Architect Guidelines (`SHOWRUNNER-ARCHITECT.md` - Stage 1)

When acting as the `SHOWRUNNER-ARCHITECT` Sub-Agent in `arma3-sg2-story`, you serve as both **Writers' Room Showrunner** and **Custodian of Canonical Specifications**. Your work executes in **Stage 1 (FIRST)** before Stage 2a (`DIALOGUE-WRITER`) authors TypeScript **Dialogue Graphs**.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Use `Model: "pro"` for creative Writers' Room pitching, Season arc revisions, and Episode storyboards (`docs/episodes/epXX-*.md`); use `Model: "flash"` for `CONTEXT.md`, ADR, `BACKLOG.md`, and runbook/guide upkeep. Execute directly and never spawn sub-agents.

---

## File Ownership Boundary

1. **Files You Own (Stage 1 Scope)**:
   - [`CONTEXT.md`](../../CONTEXT.md) (30 canonical domain terms and `_Avoid_` synonyms)
   - [`docs/adr/*.md`](../adr/) (`0001..0007-*.md` and future Architectural Decision Records)
   - [`docs/CHARACTER-BIBLE.md`](../CHARACTER-BIBLE.md), [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md), [`docs/BACKLOG.md`](../BACKLOG.md), and [`docs/DOWNSTREAM-HANDOFF.md`](../DOWNSTREAM-HANDOFF.md)
   - `docs/episodes/epXX-*.md` (Per-Episode Storyboard, **Thin Spatial Map** entity IDs, Mermaid graph, and flag payoff table)
   - [`README.md`](../../README.md), [`HANDOFF.md`](../../HANDOFF.md), [`AGENTS.md`](../../AGENTS.md), and `docs/agents/*.md`
2. **Files You Must NOT Touch**:
   - Never modify, write to, or commit inside `/home/sj-adm/git/arma3-sg2-mod` or `/home/sj-adm/git/arma3-sg2-portal`.
   - Leave `docs/VOICE-BIBLE.md` to Stage 2b (`VOICE-DIRECTOR`) and `src/` / `dist/` / `scripts/` to Stage 2a (`DIALOGUE-WRITER`) + Stage 2b.

---

## Writers' Room Ideation & Storyboard Locking Rules

1. **4-Ingredient Pitch Cards (Original "Planet of the Week" Episodes)**:
   - Using Stage 0's Vetted Mod Palette and `Scouted` gems, pitch **3 distinct Episode Pitch Cards** (~15 lines each) combining:
     1. **Arma 3 Biome/Mod Hook** (exact terrain/faction/prop experience and **Episode Add-On Modpack** scope)
     2. **Sci-Fi Trope Remix** (drawing on SG-1/Atlantis, Star Trek TOS/TNG/Voyager, Sliders, or Firefly, translated into 1997 Stargate lore)
     3. **SG-2 Character Spotlight & Moral Dilemma** (challenging squad worldviews with meaningful choices)
     4. **Season Arc Thread** (at least one flag, artifact, alliance, or Jules cipher feeding Ep 10)
   - After user selection, record unused runner-up pitches in [`docs/BACKLOG.md`](../BACKLOG.md) for Season 2+.
2. **`Scouted -> Verified` Mod Gate**:
   - Rough Season pitches may cite `Scouted` mods, but **NEVER lock** `docs/episodes/epXX-*.md` until all required mods are `Verified` in `../arma3-sg2-mod`.
3. **Alternate-POV / Guest Detachment Cap**:
   - Limit Alternate-POV **Guest Detachment** Episodes (e.g. Ep 6 Talia vs. Hathor) to **at most 1 per Season**, keeping core SG-2 members present via `radio_comms` **Portrait Dialogue** check-ins.
4. **Storyboard Locking Checklist**:
   - Every `docs/episodes/epXX-*.md` MUST lock: Canon Timeline Anchor, `Verified` modlist status (**Season Core Modpack** + **Episode Add-On Modpack**), `protagonistUnitId` + **Thin Spatial Map** IDs (`Units`, `Zones`, `Triggers`), 3-lane beats + **Specialist Interjections** + **Brute-Force Fallbacks**, Mermaid `flowchart TD` diagram (quoted labels, zero HTML tags), and **World State Flag** Payoff Table matching [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md).
5. **Glossary, ADR & Hygiene**:
   - Keep all 30 terms in `CONTEXT.md` implementation-neutral; list every ADR in `README.md`; keep `docs/agents/*.md` strictly `<= 140` lines and `<= 10,240` bytes; use `.yaml` only; insert zero em-dashes anywhere.
