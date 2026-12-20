# Downstream Integration Handoff (`arma3-sg2-mod`, Pre-`ep01` Gate)

> [!WARNING]
> **Temporary Throwaway Delta File (`dev` Only):** This file is an ephemeral handoff delta on `dev`. It MUST NEVER be referenced in permanent docs (`README.md`, `AGENTS.md`, `CONTEXT.md`, ADRs, agent guides, Bibles, or storyboards) and MUST be deleted once `arma3-sg2-mod` finishes syncing and verifying the `ep01` checklist below.

> **Strictly Read-Only Boundary:** Per [`ADR-0005`](adr/0005-three-repo-architecture-story-mod-and-portal.md), agents inside `arma3-sg2-story` NEVER write, edit, or commit inside `../arma3-sg2-mod` or `../arma3-sg2-portal`. Downstream repos read this handoff from `../arma3-sg2-story/docs/DOWNSTREAM-HANDOFF.md`.

---

## 1. `B-011` Manifest Schema & Consequence Sync

1. **Sync `src/schema/manifest.ts` from `../arma3-sg2-story/src/schema/manifest.ts`:**
   - `DialogueNodeSpec.povUnitId?: string`: optional unit ID in `spatialEntities.units` for camera-anchored interactive **Portrait Dialogue** POV shifts (zero `selectPlayer` swap).
   - `FieldBanterSpec` and `EpisodeManifest.fieldBanter?: FieldBanterSpec[]`:
     - Fields: `id`, `triggerId`, `playOnce?`, `cooldownSeconds?`, `requiresConscious?`, `fallbackBanterId?`, `requiresFlags?`, `forbiddenFlags?`, and `lines: DialogueLineSpec[]`.
     - Reuses deterministic `computeTtsCacheKey` (including 4-part `audioEffect` suffix), `curatedAudioSha256`, and `src/assets/voice/episode-batch.ts` `--episode` synthesis.
2. **Note Consequence Matrix Update (`../arma3-sg2-story/docs/season-1/consequences.yaml`):**
   - `flag_ep1_sterling_cipher` is now a 3-value `enum`: `"patrol_delay"` | `"route_intel"` | `"hazard_cipher"` (`ep01` added to `payoffEpisodes`).
   - Sterling's dropped Waterman pen nib always unlocks `ep02` unconditionally; `"patrol_delay"` delays converging `ep01` 500m Gate pursuit waves and earns an `ep10` Bak'en composure callback, `"route_intel"` unlocks Bak'en's staging slip intel in `ep02`, and `"hazard_cipher"` grants early USAF/hieratic survival-code recognition across `ep02` to `ep08`.

---

## 2. `ep01` Workshop Mods to Verify (`scouted -> verified` in `docs/mod-catalog.json`)

1. **`ep01_abydonian_civilians` (`episode_addon`):**
   - Verify *Iraqi/Syrian Style Civilians* (`931560748`) or an alternative for Kasuf, Abydonian villagers/scholars, and desert robes/headscarves.
   - Confirm pairing with verified `Female Base` (`3512123477`) for Talia's olive Daniel jacket over Abydonian attire.
2. **`ep01_abydos_ruins_props` (`episode_addon`):**
   - Verify *JBAD* (`520618345`) or an alternative for **Nagada** mudbrick/sandstone buildings, the abandoned well/mine camp, rock monoliths, and **one walkable roofed sandstone temple vault** on verified **Great Dunes** (`2649072767`).
   - **Locked Quarry Architecture (Option A):** **Sunken Box-Canyon Quarry + Single Roofed Inner Vault Chamber** on natural `Great Dunes` terrain. Zero modular subterranean cave pack is required.
3. **6 `scouted` Season Core Modpack Combat/Tactical Mods:**
   - `sgc_weapons_core`: **CUP Weapons** (`497660133`, ~2.3 GB)
   - `sg2_gameplay_hatg`: **HATG** (`3346427969`, confirm CBA settings do not overwrite `setUnitTrait ["camouflageCoef", ...]`)
   - `sg2_movement_em` (`333310405`) + `sg2_movement_emr` (`2034363662`) for vaulting/climbing the Quarry **Hidden Stealth Fissure** and ruins
   - `sg2_ai_lambs_suppression` (`1808238502`, confirm zero waypoint/FSM interference)
   - `sg2_ui_dui_squad_radar` (`1638341685`)

---

## 3. `Stargate ARMA Beta` (`1100647027`) Asset Audit

1. **Crimson-Red `Ram-Guard` & First Prime Bak'en:**
   - Check whether `1100647027` includes a native red/crimson Jaffa variant.
   - **Locked Fallback (Option A):** If absent, scope a lightweight `< 2 MB` `@SG2_Core` `hiddenSelectionsTextures` crimson-red **Ram-Guard** retexture so 3D IFF clearly contrasts with Apophis's steel-grey Serpent Guards.
2. **Death Glider:**
   - Confirm a scriptable flying Death Glider (`BIS_fnc_unitPlay` or predefined circling path) AND a safe static/parked prop for the 500m Gate escape beat.
3. **Abydos Pyramid & DHD:**
   - Confirm walkable Pyramid exterior/ramp and Abydos DHD placement on `Great Dunes` for the camera-anchored Sterling vignette and 500m escape.

---

## 4. `ep01` Runtime Capabilities to Prototype / Verify

1. **Same-Terrain `SGC Hub` <-> Abydos `Gate Transit`** + `B-004` Armory Deployment Kit Selector (`kit_01_onbase` -> `kit_03_desert` / `kit_02_temperate`) + return **Episode Debrief** commit (`ADR-0002`, `ADR-0003`).
2. **Sandstorm Environmental Modifier:** Low-visibility dust/fog + wind audio + AI `spotDistance` drop without frame-rate spikes.
3. **Quarry Box-Canyon Rockfall Barrier:** Spawn/unhide rockfall prop + dust/shake FX sealing the inner vault archway and stealth fissure mid-encounter while keeping AI navigation intact.
4. **`Yielded State` Debut (Optional POI #3):** One named crimson-red **Ram-Guard** patrol leader transitions cleanly via `HandleDamage` -> `setCaptive true` + `addAction` **Portrait Dialogue** interrogation (with **Boone** **Specialist Interjection** and **Mercer** **Brute-Force Fallback**).
5. **Non-Blocking `fieldBanter[]` Playback (`B-011`):** Trigger- and flag-gated exchanges honoring `requiresConscious`, `fallbackBanterId`, and `cooldownSeconds` (including the Parked Death Glider beat).
6. **Camera-Anchored Interactive `povUnitId` `Portrait Dialogue`:** Pause combat, frame captive **Sterling** and **Bak'en** at the Abydos DHD, execute the 3-lane choice (`flag_ep1_sterling_cipher` enum), and return straight to **Mercer** with zero `selectPlayer` swap.
7. **Dynamic Slot-4 Squad Swap (`sg2_sterling` -> `sg2_talia`):** Deploy with Sterling, separate at the rockfall, and attach Talia via `attachSquadmates` for the Gate escape and debrief.

---

## 5. Gate to Unlock `ep01` Storyboarding

1. Update the verified entries in `arma3-sg2-mod/docs/mod-catalog.json` to `status: "verified"` with populated `workshopId`s, download footprints, and verified classnames/notes (and note whether a `< 2 MB` `@SG2_Core` **Ram-Guard** retexture is needed).
2. Once verified, `arma3-sg2-story` can delete `docs/DOWNSTREAM-HANDOFF.md` and lock Stage 1 `docs/episodes/ep01-the-cartouche-quarry.md`.
