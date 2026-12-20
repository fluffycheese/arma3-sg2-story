# Downstream Integration Handoff (`arma3-sg2-mod`, Pre-`ep01` Gate)

> [!WARNING]
> **Temporary Throwaway Delta File (`dev` Only):** This file is an ephemeral handoff delta on `dev`. It MUST NEVER be referenced in permanent docs (`README.md`, `AGENTS.md`, `CONTEXT.md`, ADRs, agent guides, Bibles, or storyboards) and MUST be deleted once `arma3-sg2-mod` flips the remaining `ep01` mods to `status: "verified"`.

> **Strictly Read-Only Boundary:** Per [`ADR-0005`](adr/0005-three-repo-architecture-story-mod-and-portal.md), agents inside `arma3-sg2-story` NEVER write, edit, or commit inside `../arma3-sg2-mod` or `../arma3-sg2-portal`. Downstream repos read this handoff from `../arma3-sg2-story/docs/DOWNSTREAM-HANDOFF.md`.

---

## 1. `B-011` Manifest Schema & Consequence Sync (Complete)

- Synced `DialogueNodeSpec.povUnitId?: string`, `FieldBanterSpec` / `EpisodeManifest.fieldBanter?: FieldBanterSpec[]`, `ep01 -> jsp_dunes`, **Opening Credits**, and `ADR-0013` into `arma3-sg2-mod`.
- Consequence matrix (`docs/season-1/consequences.yaml`): `flag_ep1_sterling_cipher` 3-value `enum` (`"patrol_delay"` | `"route_intel"` | `"hazard_cipher"`) recorded and ready for `ep01`.

---

## 2. `ep01` Workshop Mods: Remaining Live Eden Verification Gate

- **`ep01_abydonian_civilians` (`931560748`): Retired.** Verified `TRYK` (`684872545` in **Season Core Modpack**) natively ships desert robes (`TRYK_U_taki_*`, `TRYK_ZARATAKI*`, `TRYK_Shemagh*`). Disposable `ep01` **Episode Add-On Modpack** is now a 2-mod pack: **Great Dunes** (`2649072767`, `116 MB`, `verified`) + **JBAD** (`520618345`, `3045 MB`, `scouted`).
- **Pending Live Eden Sign-Off on `abydos_sandbox.jsp_dunes` (zero RPT errors):**
  1. `sgc_weapons_core`: **CUP Weapons** (`497660133`, `6771 MB`)
  2. `sg2_gameplay_hatg`: **HATG** (`3346427969`, `3 MB`)
  3. `sg2_movement_em`: **Enhanced Movement** (`333310405`, `1 MB`)
  4. `sg2_movement_emr`: **Enhanced Movement Rework** (`2034363662`, `1 MB`)
  5. `sg2_ai_lambs_suppression`: **LAMBS_Suppression** (`1808238502`, `1 MB`)
  6. `sg2_ui_dui_squad_radar`: **DUI - Squad Radar** (`1638341685`, `2 MB`)
  7. `ep01_abydos_ruins_props`: **JBAD** (`520618345`, `3045 MB`)

---

## 3. `Stargate ARMA Beta` (`1100647027`) Asset Audit (Complete)

- **Crimson-Red `Ram-Guard` & First Prime Bak'en:** Native bare-headed crimson-red Jaffa exist (`sga_jaffa_red`, caped `sga_jaffa_red_leader`). **Zero `< 2 MB` `@SG2_Core` armor retexture is required.**
- **Abydos Pyramid, DHD & Props:** Verified `Land_KN7_Abydos_Pyramid`, `sga_dhd_static`, `sga_egypt_structure_sand`, `WL_BigTent_Brown`, `Medieval_well`, and Naquadah blocks/crates.
- **Death Glider:** Verified `SG_DeathGlider_heli` for scripted circling flight and parked prop.

---

## 4. `ep01` Runtime Capabilities (Complete)

All 7 `ep01` runtime capabilities are implemented and unit-tested in `arma3-sg2-mod`: same-terrain **Gate Transit** + `B-004` Armory Selector (`IDD 5500`) + 5-8s `"Dial Earth & Transmit GDO"` holdout, sandstorm modifier, quarry rockfall barrier, **`Yielded State`** + caped patrol leader command disruption, non-blocking **Field Banter** HUD strip, camera-anchored `povUnitId` **Portrait Dialogue**, and dynamic Slot-4 swap (`sg2_sterling` -> `sg2_talia` with borrowed M9 sidearm).

---

## 5. Gate to Unlock `ep01` Storyboarding

1. Complete the live Eden walkthrough on `abydos_sandbox.jsp_dunes` with zero RPT errors and flip the 7 remaining entries in `arma3-sg2-mod/docs/mod-catalog.json` to `status: "verified"`.
2. Once verified, `arma3-sg2-story` will delete `docs/DOWNSTREAM-HANDOFF.md` and lock Stage 1 `docs/episodes/ep01-the-cartouche-quarry.md`.
