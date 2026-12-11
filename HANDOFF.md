# Operational & Architecture Runbook: `arma3-sg2-story`

> **Status:** Permanent Operational Runbook for `arma3-sg2-story` (updated `2026-12-11`). Authoritative upstream Writers' Room and narrative contract source for the **Stargate SG-2** episodic Arma 3 mod ecosystem.

---

## 1. Three-Repository Boundaries & Upstream Ownership

The **Stargate SG-2** project spans three repositories operating on branch `dev` (promoted via `dev -> staging -> main`):

| Repository | Local Path | Boundary & Data Direction |
|---|---|---|
| **`arma3-sg2-story`** | `/home/sj-adm/git/arma3-sg2-story` | **Authoritative Upstream Source of Truth (This Repo).** Owns `CONTEXT.md`, `docs/adr/`, `docs/CHARACTER-BIBLE.md`, `docs/VOICE-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, `docs/BACKLOG.md`, `docs/episodes/*.md`, TypeScript **Dialogue Graphs**, and exported **Episode Manifests** (`dist/episodes/epXX-manifest.json`). Contains zero SQF or `mission.sqm` files. |
| **`arma3-sg2-mod`** | `/home/sj-adm/git/arma3-sg2-mod` | **Downstream Arma 3 Compiler & Mod Catalog Owner (Read-Only Consumer of Story).** Owns the **Approved Mod Catalog** and reads `CONTEXT.md`, ADRs, and compiled **Episode Manifests** from `arma3-sg2-story` to emit `.sqf`/`.hpp` scripts and SHA-256 cached TTS `.ogg` audio matched to Eden **Thin Spatial Maps**. |
| **`arma3-sg2-portal`** | `/home/sj-adm/git/arma3-sg2-portal` | **Downstream Showcase Portal (Read-Only Consumer).** Mirrors `CONTEXT.md` and `docs/adr/*.md` byte-for-byte and renders dual-mode Astro views from `CHARACTER-BIBLE.md` and `SEASON-1-BIBLE.md`. |

### Strict Cross-Repo Rule
- Agents inside `arma3-sg2-story` MUST **NEVER** write, edit, or commit files in `../arma3-sg2-mod` or `../arma3-sg2-portal`.
- Downstream repos pull synced artifacts read-only only after `arma3-sg2-story` changes pass `LORE-VALIDATOR` and promote to `main`.

---

## 2. Episode 0 `/grill-with-docs` Architectural & Narrative Decisions

1. **Episode 0 Scope ("Prologue: The Second Chance", `ep00`)**:
   - Playable 10 to 15 minute walkable **SGC Hub** teaser prologue set inside Cheyenne Mountain immediately post-S01E03 (*The Enemy Within*) and prior to Episode 1's Abydos deployment.
   - Exercises all core narrative mechanics inside the SGC before first gunfire: 3-lane **Portrait Dialogue** (`sardonic`, `diplomatic`, `pragmatic`), **Specialist Interjections**, squad formation assembly, and a mandatory **Brute-Force Fallback**.
2. **Three-Stop Walkable SGC Hub Flow (`docs/episodes/ep00-prologue.md`)**:
   - **Stop 1 (`zone_sgc_briefing`):** General Hammond (`npc_hammond`) delivers Mercer's second-chance briefing; **Jules Sterling** (`sg2_sterling`) joins Slot 4 and performs his first **Specialist Interjection** on Daniel Jackson's Cartouche notes (`flag_ep0_cartouche_notes`), while Mercer sets his command stance (`flag_ep0_command_stance`).
   - **Stop 2A (`zone_sgc_infirmary`):** **Dr. Janet Fraiser** (`npc_fraiser`) clears SG-2 and reveals **Mac Boone**'s recall and PTSD triggers (`flag_ep0_fraiser_boone_trust`).
   - **Stop 2B (`zone_sgc_armory`):** **Capt. Simon Hale** (`sg2_hale`) and **Master Chief Mac Boone** (`sg2_boone`) complete loadout checks and attach to Mercer's formation (`nearby`).
   - **Stop 3 (`zone_sgc_gateroom` -> `trig_gate_transit_abydos`):** Ramp readiness bottleneck unlocks Hale + Boone's calibrated **Specialist Interjection** (`flag_ep0_armory_calibrated`) when assembled, or triggers Mercer's **Brute-Force Fallback** (`flag_ep0_rushed_dispatch`) if skipped or rushed.
3. **Outbound Gate Transit Commit Exception (`ADR-0003` Update)**:
   - Off-world Episodes (`ep01` to `ep10`) stage choices in transient `missionNamespace` and flush to persistent `profileNamespace` (**Season Dossier**) at **Episode Debrief** after return **Gate Transit**.
   - Because `ep00` takes place solely inside the **SGC Hub**, it commits its staged choices to the **Season Dossier** upon outbound **Gate Transit** (`trig_gate_transit_abydos`) to Abydos, and Episode 1's **Recap Selector** lets players configure `ep00` flags if starting directly at `ep01`.

---

## 3. Season 1 Consequence Matrix Summary (Zero Orphan Flags)

All 13 registered identifiers in Section 6 of [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md) carry guaranteed downstream payoffs into Episode 1 and the Episode 10 ("Obelisk Triad") **4-to-2 Ha'tak Mothership** Finale:
- **Episode 0 Flags (5):** `flag_ep0_cartouche_notes`, `flag_ep0_command_stance`, `flag_ep0_fraiser_boone_trust`, `flag_ep0_armory_calibrated`, `flag_ep0_rushed_dispatch`.
- **Episode 1 Flags (5):** `flag_ep1_jaffa_intel`, `flag_ep1_talia_oath`, `flag_ep1_sterling_cipher`, `flag_ep1_silent_vault`, `flag_ep1_garrison_alert`.
- **SGC Research Unlock & Off-World Alliances (3):** `unlock_phase_scanner`, `alliance_abydos_elders`, `alliance_rebel_jaffa`.

---

## 4. Branching & Promotion Workflow (`dev -> staging -> main`)

1. Author all Bible, storyboard, TypeScript **Dialogue Graph**, and manifest updates on `dev`.
2. Run `LORE-VALIDATOR` (`npm run build && npm run audit:gates` once initialized, plus symlink, guide budget, zero-orphan, and zero-em-dash checks).
3. Promote only via fast-forward merges after Stage 3 sign-off:
   ```bash
   git checkout staging && git merge --ff-only dev && git push origin staging
   git checkout main && git merge --ff-only staging && git push origin main
   git checkout dev
   ```
