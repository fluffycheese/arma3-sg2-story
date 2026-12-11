# Downstream Integration Handoff (`arma3-sg2-mod` & `arma3-sg2-portal`)

> **Strictly Read-Only Boundary:** Per [`ADR-0005`](adr/0005-three-repo-architecture-story-mod-and-portal.md), agents inside `arma3-sg2-story` NEVER edit `../arma3-sg2-mod` or `../arma3-sg2-portal`. Downstream repos pull these updates once `dev` promotes to `main`.

---

## 1. Handoff Tasks for `arma3-sg2-mod`

1. **Pull Upstream Contracts & Fix Local Path Drift:**
   - Pull `CONTEXT.md` (now 30 canonical terms) and `docs/adr/0001..0007-*.md` byte-for-byte once promoted to `main`.
   - Replace stale legacy home directory paths in `AGENTS.md` and guides with `/home/sj-adm/git/...`.
2. **Build the Authoritative Approved Mod Catalog ([`ADR-0006`](adr/0006-approved-mod-catalog-and-episode-addon-modpacks.md)):**
   - Create an owned catalog artifact (e.g. `docs/MOD-CATALOG.md` or structured `.yaml`) tracking Workshop ID, title, category (`terrain`, `faction`, `creature`, `props`, `utility`), dependencies, download footprint, last-updated/Arma 3 2.18+ status, modpack tier (**Season Core Modpack** vs. disposable **Episode Add-On Modpack**), and verification status (`Scouted` -> `Verified`).
   - Enforce tiered guardrails: scripted/AI/creature mods updated within 24 months or verified working on Arma 3 2.18+; static terrains/props confirmed error-free; public Steam Workshop only; no required paid CDLCs unless approved; zero conflicts with `CBA_A3` or the Stargate Workshop mod (no hidden ACE3 requirement).
   - **Priority Verification Targets for Season 1:**
     - **Core:** `CBA_A3`, Stargate Workshop mod (3D **SGC Hub**, Gate, DHD, Staff/Zat/Jaffa), plus desert/temperate/rainforest terrains for Ep 1, Ep 2, Ep 5.
     - **Ep 3 (*Broca Divide* crossover):** Modern, maintained zombie/infected behavior + character model mod.
     - **Ep 4 (Candidate Seed `B-002`):** Maintained 1400AD medieval pack and dependencies.
     - **Ep 8 (*Solitudes* crossover):** Arctic/snow terrain + cold-weather/winter military gear.
3. **Update TTS Pipeline & Compiler ([`ADR-0007`](adr/0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md)):**
   - Update `src/tts/` and manifest types to consume provider-agnostic `VoiceProfileSpec` fields (`actorPrompt`, `castingTier`, `cultureVoiceId`, `ageRange`, `gender`, `timbre`, `accent`, `cadence`, `deliveryTraits`, optional `openaiVoice`) plus per-line `audioEffect` (`none`, `goauld_symbiote`, `radio_comms`, `sgc_intercom`).
   - Preserve exact cache-key parity: hash `${voiceProfile}|${lineText}|${toneInstruction}` when `audioEffect` is omitted or `'none'`, and append `|${audioEffect}` only when non-`'none'`.
4. **Support `protagonistUnitId` & Generalized `SpecialistId`:**
   - Update mission compiler/runtime to read `manifest.protagonistUnitId` (default `sg2_mercer`) so Alternate-POV **Guest Detachment** Episodes (e.g. Ep 6 `sg2_talia`) attach the player to the declared unit and evaluate `requiresConsciousNearby` dynamically for any declared `spatialEntities.units` specialist.

---

## 2. Handoff Tasks for `arma3-sg2-portal`

1. **Pull Upstream Contracts & Fix Local Path Drift:**
   - Pull `CONTEXT.md` (30 terms) and `docs/adr/0001..0007-*.md` byte-for-byte once promoted to `main`.
   - Fix any stale legacy home directory paths in `AGENTS.md` / docs to `/home/sj-adm/git/...`.
2. **Update Dual-Mode Showcase Views (`.plain-only` & `.tech-only`):**
   - Update `src/pages/episodes.astro` for the **Ep 0 + 10-Episode Season 1** slate (including Ep 3 *Broca Divide*, Ep 6 *Hathor* Alternate POV, Ep 8 *Solitudes* + Khnum, Ep 10 Finale) and document the **Season Core Modpack** + disposable **Episode Add-On Modpack** player workflow.
   - Surface the **Voice Bible** 3-tier casting and **Culture Voice Guide** overview on `src/pages/characters.astro` and `src/pages/architecture.astro`.
