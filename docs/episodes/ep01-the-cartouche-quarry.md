# Episode 1 Storyboard & Wiring Specification: "The Cartouche Quarry"

> **Episode ID:** `ep01` | **Title:** `The Cartouche Quarry` | **Status:** `LOCKED` (all required mods `verified` on Arma 3 2.18+)
> **Structural Archetype:** `Expedition Trail` | **Runtime:** ~75 to 90 minutes | **Scope:** 3 Compulsory Major POIs + 3 Optional Tactical Side POIs
> **Tactical Pillars (5/5):** RPG Dialogue, Stealth/Recon, Medium-Range Maneuver, Interior/Compound CQB, Planet-Specific Environmental/ROE Modifier (Abydos sandstorm low-visibility & scholar-hostage preservation ROE)
> **Protagonist:** `protagonistUnitId: "sg2_mercer"` (single local 2D POV override `povUnitId: "sg2_sterling"` at the Abydos DHD vignette; zero 3D camera cuts, zero `selectPlayer`, zero passive cutscenes)
> **Commit Trigger:** `commitTrigger: "episode_debrief"` | **Opening Credits:** `openingCredits.videoVariant: "sterling"` (`intro_s01_sterling.mp4`, zero Talia reveal) | **Recap Selector:** `recapSelector.questions: []` (first **Episode** mutating the **Season Dossier**; launches directly without a quiz)

---

## 1. Canon Timeline Anchor & Verified Modpack Status

### 1.1 Canon Timeline Anchor
Set **immediately following `ep00`** (roughly two to three weeks after *Stargate SG-1* Season 1 Episode 3, *The Enemy Within*, across the *Emancipation* / *The Broca Divide* early stand-up window in [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md) §6.1):
- Under post-*Children of the Gods* SGC standing SOP, Major General George Hammond dispatches the newly constituted four-person **SG-2** on a routine post-raid orientation deployment to Abydos. Neither SGC leadership nor SG-2 has any foreknowledge of **First Prime Bak'en**'s raid.
- Because **Apophis** raided Abydos three weeks earlier (abducting Sha're and Skaara), Hammond frames Abydos terrain hazards (open dunes around the Pyramid, Nagada's walled streets, and old mine workings) as standard post-raid contingency SOP rather than an active emergency.
- Off-world on Abydos, **First Prime Bak'en** commands House Khnum's covert **crimson-red `Ram-Guard`** independently from Apophis's steel-grey Serpent Guards so **Lord Khnum**'s hunt for Ra's **Atmospheric-Energy Relays** never leaks to Apophis. `ep01` preserves strict early-Season suspense: Bak'en reveals zero Chulak/`Shak'l` backstory during the Quarry standoff, and after **Dr. Julian "Jules" Sterling** steps through the Abydos Stargate at the end of `ep01`, players **never see or control Sterling again until `ep10`**.
- **Adjacent-Episode Anti-Clone Rule ([`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md)):** Contrasts cleanly against `ep00` (non-combat **SGC Hub** Prologue, `prologue_cold_open`) and `ep02` (*Iron Harvest*, `Hub-and-Spoke Powderkeg`, `Covert` opening insertion on temperate P3X-412). `ep01` opens on a calm `First Contact` Abydos arrival and ends with a hot 500m Gate retreat and **Episode Debrief** commitment.

### 1.2 Verified Modpack Status (`status: "verified"`, Arma 3 2.18+)
All required dependencies are `Verified` in `../arma3-sg2-mod` (**Approved Mod Catalog**), unlocking Stage 1 storyboard lock and Stage 2 **Dialogue Graph** authoring:

| Tier | Identifier | Verified Notes & Asset Scope |
|---|---|---|
| **Season Core Modpack (14)** | `cba_a3` | Core framework & event hooks |
| **Season Core Modpack (14)** | `stargate_workshop_core` | Native `Stargate ARMA Beta` (`1100647027`) core assets |
| **Season Core Modpack (14)** | `sgc_identities_female_heads` | Female SGC/off-world head identities |
| **Season Core Modpack (14)** | `sgc_identities_female_base` | Female base body identities |
| **Season Core Modpack (14)** | `sgc_uniforms_base_and_tactical` | SGC uniforms & native Abydonian desert robes (`TRYK_U_taki_*`, `TRYK_ZARATAKI*`, `TRYK_Shemagh*`); `ep01_abydonian_civilians` is retired |
| **Season Core Modpack (14)** | `sgc_uniforms_tryk_fix` | Stability fix for TRYK uniform configs |
| **Season Core Modpack (14)** | `sgc_uniforms_us_equipment_abbott` | 1997 US tactical vests & field gear |
| **Season Core Modpack (14)** | `sgc_uniforms_rds_civilians` | Civilian base identities & garments |
| **Season Core Modpack (14)** | `sgc_weapons_core` | CUP Weapons (`P90`, `MP5A5`, `MP5SD6`, `M4A1`, `M16A2`, `M9`, suppressed variants) |
| **Season Core Modpack (14)** | `sg2_gameplay_hatg` | Tactical gameplay / interaction support |
| **Season Core Modpack (14)** | `sg2_movement_em` | Enhanced Movement core |
| **Season Core Modpack (14)** | `sg2_movement_emr` | Enhanced Movement Rework (`EMR` vaulting across rock outcroppings & Stealth Fissure) |
| **Season Core Modpack (14)** | `sg2_ai_lambs_suppression` | AI suppression & squad fire-and-movement realism |
| **Season Core Modpack (14)** | `sg2_ui_dui_squad_radar` | Squad situational radar HUD |
| **Episode Add-On Modpack (2)** | `ep01_terrain_abydos_great_dunes` | `Great Dunes` terrain (Workshop `2649072767`, disposable per-Episode) |
| **Episode Add-On Modpack (2)** | `ep01_abydos_ruins_props` | `JBAD` ruins & compound props (Workshop `520618345`, disposable per-Episode) |

**Locked Native `Stargate ARMA Beta` (`1100647027`) Asset Palette:**
- **Factions / Units:** Bare-headed crimson-red **Ram-Guard** (`sga_jaffa_red`, caped patrol leader `sga_jaffa_red_leader`; zero custom armor retexture needed; strictly avoid red Serpent helmets to maintain unmistakable visual IFF against Apophis's steel-grey Serpent Guards).
- **Stargate & Air Assets:** `Land_KN7_Abydos_Pyramid`, `sga_dhd_simple` (never `sga_dhd_static`), `SG_DeathGlider_heli` (overhead circling paths + 500m parked static encounter).
- **Ruins & Compound Props:** `sga_egypt_ruin_wall_sand`, `sga_egypt_ruins_gate_sand`, `sga_temple_large_ruin_sand`, `WL_BigTent_Brown`, `wl_lowTent_Brown`, `Tent_carpet1`, `Medieval_well`, `Naquida_Crate_wl` (never `Single_block_nq_wl`).

**Pre-Staged Media References (Stage 2b/2c/2d Coordination):**
- **Backdrops (Pre-Staged):** `backdrop_portrait_sgc_commissary_a`, `backdrop_portrait_sgc_commissary_b`, `backdrop_portrait_sgc_briefing_head`, `backdrop_portrait_sgc_armory_a`, `backdrop_portrait_sgc_armory_b`, `backdrop_portrait_sgc_gateroom_left`, `backdrop_portrait_sgc_gateroom_right`, `backdrop_portrait_abydos_dunes_left`, `backdrop_portrait_abydos_dunes_right`, `backdrop_portrait_abydos_dunes_pyramid`, `backdrop_portrait_abydos_minecamp`, `backdrop_portrait_abydos_nagada_a`, `backdrop_portrait_abydos_nagada_b`, `backdrop_portrait_abydos_study`, `backdrop_portrait_abydos_quarry_a`, `backdrop_portrait_abydos_quarry_b`, `backdrop_portrait_abydos_quarry_c`, `backdrop_scene_ep01_abydos_pyramid`.
- **Music Cues (Pre-Staged):** `cue_sgc_hub_ambient`, `cue_abydos_explore`, `cue_jaffa_covert`, `cue_jaffa_combat`, `cue_debrief_resolve`.

---

## 2. Required Thin Spatial Map (`mission.sqm`) Entity IDs & Spatial Scale Guidance

All named entity identifiers below MUST exist verbatim in the Episode 1 **Thin Spatial Map** (`mission.sqm`) consumed by `../arma3-sg2-mod` (**exact 13 `Units`, 9 `Zones`, and 20 `Triggers`**):

### 2.1 Named `Units` (13)

| Entity ID | Character / Role | Voice Profile | Portrait / Kit (`SGC Hub` vs. Abydos) |
|---|---|---|---|
| `sg2_mercer` | Major Callum "Cal" Mercer (Player, SG-2 Leader) | `vp_mercer` | **SGC Hub:** `portrait_mercer_onbase` (unarmed `kit_on_base_blue`). **Abydos:** `portrait_mercer_desert` (`kit_03_desert` recommended; `kit_01_onbase` mismatch banter hook in `zone_sgc_gateroom`). |
| `sg2_boone` | Master Chief Marcus "Mac" Boone (Heavy Tactical & Recon) | `vp_boone` | **SGC Hub:** `portrait_boone_onbase` (`kit_on_base_blue`). **Abydos:** `portrait_boone_desert`. |
| `sg2_hale` | Capt. Simon Hale (Combat Engineer) | `vp_hale` | **SGC Hub:** `portrait_hale_onbase` (`kit_on_base_blue`). **Abydos:** `portrait_hale_desert`. |
| `sg2_sterling` | Dr. Julian "Jules" Sterling (Slot 4 Linguist -> Abducted) | `vp_sterling` | **SGC Hub:** `portrait_sterling_onbase` (`kit_on_base_blue`). **Abydos:** `portrait_sterling_desert` (including pure 2D DHD vignette `povUnitId: "sg2_sterling"`). |
| `sg2_talia` | Talia of Abydos (Hostage -> Slot 4 Attaché) | `vp_talia` | `portrait_talia_abydos` (unarmed hostage initially; receives borrowed `M9` sidearm at Quarry rockfall with defensive stay-close posture; full SGC Armory training/weapons begin `ep02`). Also represents rescued Quarry scholars (`flag_ep1_scholars_saved`) during `Pel'kesh` handoff dialogue rather than adding a 6th Tier 3 speaker. |
| `npc_hammond` | Maj. Gen. George S. Hammond (SGC Commander) | `vp_hammond` | `portrait_hammond` (`kit_on_base_blue` USAF Service Dress; `sgc_intercom` PA summons + Briefing + **Episode Debrief**). |
| `npc_kasuf` | Kasuf (Nagada Elder) | `vp_kasuf` | `portrait_kasuf` (Right-gazing; native Abydonian robes). |
| `npc_baken` | First Prime Bak'en (House Khnum **Ram-Guard**) | `vp_baken` | `portrait_baken` (Right-gazing; crimson bare-headed `sga_jaffa_red_leader` loadout with gold Ram-horn forehead scar). |
| `npc_abydos_greeter` | Gate Arrival Abydonian Greeter (Tier 3 Guest) | `vp_ep01_greeter` *(Stage 2b)* | `portrait_ep01_greeter_right` *(Stage 2c, Right-gazing `10-15 deg`)*; `TRYK_U_taki_*` / `TRYK_Shemagh*`. |
| `npc_abydos_watcher` | Hidden Watcher Camp Scout (Tier 3 Guest) | `vp_ep01_watcher` *(Stage 2b)* | `portrait_ep01_watcher_right` *(Stage 2c, Right-gazing `10-15 deg`)*; `TRYK_ZARATAKI*`. |
| `npc_nagada_scribe` | Rescued Nagada Scribe (Tier 3 Guest) | `vp_ep01_scribe` *(Stage 2b)* | `portrait_ep01_scribe_right` *(Stage 2c, Right-gazing `10-15 deg`)*; native robes. |
| `npc_abydos_hostage` | Escaped Quarry Hostage Runner (Tier 3 Guest) | `vp_ep01_hostage` *(Stage 2b)* | `portrait_ep01_hostage_right` *(Stage 2c, Right-gazing `10-15 deg`)*; dusty robes. |
| `npc_ramguard_leader` | Caped **Ram-Guard** Patrol Leader (Tier 3 Guest) | `vp_ep01_ramguard_leader` *(Stage 2b)* | `portrait_ep01_ramguard_leader_right` *(Stage 2c, Right-gazing `10-15 deg`)*; caped `sga_jaffa_red_leader`, debuts **`Yielded State`**. |

*Note: Anonymous `sga_jaffa_red` patrols and non-speaking rescued Quarry scholar hostages are ambient units excluded from the 13 named dialogue `Units` contract.*

### 2.2 Named `Zones` (9)

| Entity ID | Location & Purpose | Backdrops & Spatial Notes |
|---|---|---|
| `zone_sgc_commissary` | **SGC Hub** Cold-Open: Commissary (~60s Sterling & Hale coffee/lunch beat) | `backdrop_portrait_sgc_commissary_a`, `backdrop_portrait_sgc_commissary_b` |
| `zone_sgc_briefing` | **SGC Hub** Dispatch Orders + Return **Episode Debrief** | `backdrop_portrait_sgc_briefing_head` |
| `zone_sgc_armory` | **SGC Hub** Deployment Kit Selector (`B-004`) & Boone Caped-Leader Briefing | `backdrop_portrait_sgc_armory_a`, `backdrop_portrait_sgc_armory_b` |
| `zone_sgc_gateroom` | **SGC Hub** Outbound / Return **Gate Transit** & `kit_01_onbase` Banter Hook | `backdrop_portrait_sgc_gateroom_left`, `backdrop_portrait_sgc_gateroom_right` |
| `zone_abydos_dunes` | Abydos Pyramid, `sga_dhd_simple`, Greeter Arrival, Opt POI #1 Watcher Camp, DHD Vignette & 500m Escape | `backdrop_portrait_abydos_dunes_left`, `backdrop_portrait_abydos_dunes_right`, `backdrop_portrait_abydos_dunes_pyramid`, `backdrop_scene_ep01_abydos_pyramid` |
| `zone_abydos_minecamp` | Major POI #1: Abandoned Naquadah Camp & Well (1994 Film Site) | `backdrop_portrait_abydos_minecamp` |
| `zone_abydos_nagada` | Major POI #2: Walled City of Nagada, Opt POI #2 Scribe & Talia's Study | `backdrop_portrait_abydos_nagada_a`, `backdrop_portrait_abydos_nagada_b`, `backdrop_portrait_abydos_study` |
| `zone_abydos_forward_camp` | Opt POI #3: Jaffa Forward Camp (**`Yielded State`** Caped Ram-Guard Leader) | Reuses pre-staged `backdrop_portrait_abydos_dunes_left` / `backdrop_portrait_abydos_dunes_right` (zero extra backdrop render) |
| `zone_abydos_quarry` | Major POI #3: Sunken Box-Canyon Quarry + Single Roofed Inner Vault | `backdrop_portrait_abydos_quarry_a`, `backdrop_portrait_abydos_quarry_b`, `backdrop_portrait_abydos_quarry_c` |

### 2.3 Named `Triggers` (20)

| Trigger ID | Zone | Event / Wiring |
|---|---|---|
| `trig_ep01_armory_kit` | `zone_sgc_armory` | Opens Deployment Kit selector (`B-004`, `kit_03_desert` recommended; records local `kit_01_onbase` selection state) & Boone briefing |
| `trig_ep01_gate_outbound` | `zone_sgc_gateroom` | Fires `kit_01_onbase` mismatch **Field Banter** (if applicable) and executes outbound **Gate Transit** to `zone_abydos_dunes` |
| `trig_ep01_gate_greeter` | `zone_abydos_dunes` | Gate arrival `First Contact` **Portrait Dialogue** with `npc_abydos_greeter` (Sterling interjection vs. Fallback) |
| `trig_ep01_opt1_watcher` | `zone_abydos_dunes` | Opt POI #1 hidden watcher camp **Portrait Dialogue** with `npc_abydos_watcher` (marks Jaffa routes; emits `flag_ep1_jaffa_intel`) |
| `trig_ep01_poi1_minecamp` | `zone_abydos_minecamp` | Major POI #1 discovery of murdered scout + Boone **Specialist Interjection** vs. hasty ambush **Brute-Force Fallback** |
| `trig_ep01_sandstorm_start` | `zone_abydos_minecamp` | Starts rolling sandstorm low-visibility modifier & triggers outcome-reactive overland **Field Banter** exiting Mine Camp |
| `trig_ep01_sandstorm_clear` | `zone_abydos_nagada` | Clears sandstorm approaching Nagada's walled perimeter gate |
| `trig_ep01_poi2_kasuf` | `zone_abydos_nagada` | Major POI #2 `npc_kasuf` **Portrait Dialogue** (hostage briefing + two Quarry approaches) |
| `trig_ep01_opt2_scribe` | `zone_abydos_nagada` | Opt POI #2 Jaffa scroll-burning patrol & `npc_nagada_scribe` rescue (clay seal translation + Stealth Fissure landmark) |
| `trig_ep01_talia_study` | `zone_abydos_nagada` | Light-touch inspection of Daniel & Sha're's quarters / Talia's study (1994 jacket, Sterling respect, Boone paternal seed) |
| `trig_ep01_hostage_chase` | `zone_abydos_nagada` | Escaped `npc_abydos_hostage` canyon chase; surviving hostage boosts urgency and marks Opt POI #3 |
| `trig_ep01_opt3_forward_camp` | `zone_abydos_forward_camp` | Opt POI #3 **`Yielded State`** on caped `npc_ramguard_leader` (Boone interrogation vs. Fallback; `flag_ep1_jaffa_intel` & fewer Gate chasers) |
| `trig_ep01_poi3_main_entrance` | `zone_abydos_quarry` | Major POI #3 Main Guarded Entrance assault breach (high risk to scholar hostages; uncontested exit out) |
| `trig_ep01_poi3_stealth_fissure` | `zone_abydos_quarry` | Major POI #3 `EMR`-vaulted Hidden Stealth Fissure covert entry (emits `flag_ep1_scholars_saved`; cave-in noise triggers interior exit wave) |
| `trig_ep01_vault_standoff` | `zone_abydos_quarry` | Single Roofed Inner Vault Bak'en standoff, Sterling cross-over, rockfall barrier + dust FX (seals fissure), and borrowed `M9` Slot-4 swap |
| `trig_ep01_vault_pelkesh` | `zone_abydos_quarry` | Dropped `Pel'kesh` recovery: Hale interjection (`flag_ep1_silent_vault`) vs. Fallback (`flag_ep1_garrison_alert`) + SGC vs. Abydos choice |
| `trig_ep01_dhd_sterling_pov` | `zone_abydos_dunes` | Retreat waypoint pausing combat for pure 2D `povUnitId: "sg2_sterling"` DHD vignette (drops Waterman nib + `flag_ep1_sterling_cipher`) |
| `trig_ep01_glider_banter` | `zone_abydos_dunes` | 500m retreat passing Bak'en's unmanned parked `SG_DeathGlider_heli`; triggers non-blocking `Field Banter` |
| `trig_ep01_gate_return_holdout` | `zone_abydos_dunes` | Starts 5-8s `"Dial Earth & Transmit GDO"` holdout under fire at `sga_dhd_simple`, followed by atomic return **Gate Transit** |
| `trig_ep01_debrief_commit` | `zone_sgc_briefing` | Final **Episode Debrief** with `npc_hammond` (Teal'c precedent `flag_ep1_talia_oath`) committing staged flags to **Season Dossier** |

### 2.4 Spatial Scale & Terrain Guidance
- **Wider Circular Expedition Loop:** Lay out rolling `Great Dunes` dunes in a broad loop (avoiding cramped straight corridors): Pyramid/Gate -> Opt POI #1 (optional side offset) -> larger **Mine Camp** (Major POI #1) -> sweeping sandstorm arc across open dunes with sporadic inter-POI sandstone rock outcroppings (hard cover + `EMR` vaulting lanes) -> larger **walled Nagada** (Major POI #2) -> canyon chase corridor & **Forward Camp** (Opt POI #3) -> **Sunken Box-Canyon Quarry** (Major POI #3) -> crisp 500m+ final retreat vector straight back to `Land_KN7_Abydos_Pyramid` and `sga_dhd_simple`.
- **Localized Terrain Pads Only:** Flatten terrain strictly underneath compounds (Pyramid apron, Mine Camp, Nagada walled city, Forward Camp, Quarry Vault floor) so surrounding Abydos retains natural rolling dune silhouettes and sightline breaks.
- **Larger Walled Nagada:** High `sga_egypt_ruin_wall_sand` perimeter walls with `sga_egypt_ruins_gate_sand` portals enclosing wider mudbrick alleyways so Opt POI #2's scroll-burning patrol chase plays as genuine urban CQB separate from Kasuf's courtyard and Daniel & Sha're's quarters (Talia's Study).
- **Larger Mine Camp:** Expanded Arabian canopy layout (`WL_BigTent_Brown`, `wl_lowTent_Brown`, `Tent_carpet1`) framing `Medieval_well` and stacked `Naquida_Crate_wl` crates with flanking dune ridges for Boone's `Covert` vantage.
- **Sunken Box-Canyon Quarry + Single Roofed Inner Vault:** Avoid fragile modular cave packs. Carve a sunken box-canyon Quarry on natural `Great Dunes` terrain framed by tall sandstone rock/quarry walls: **Main Guarded Entrance**, **`EMR`-vaulted Hidden Stealth Fissure**, and exit holdout all sit on reliable open terrain funneling into one roofed pre-built sandstone temple vault (`sga_temple_large_ruin_sand`) holding the Relay glyph wall, Bak'en standoff, and rockfall barrier prop.
- **Air Threat Framing:** Define repeatable overhead circling splines for `SG_DeathGlider_heli` leaving the Quarry and converging above `Land_KN7_Abydos_Pyramid`, plus one unmanned static parked `SG_DeathGlider_heli` directly beside the 500m final approach corridor.

---

## 3. Scene-by-Scene Narrative Breakdown (All 9 Beats)

All scenes enforce [`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md): **single-owner exposition** (no duplicated lore across hubs), **zero solo traversal menus**, **zero stacked same-speaker `player_lanes` menus**, **voiced Mercer choices** (`vp_mercer`, matching the verbatim quoted button label; `vp_sterling` strictly inside Beat 8's pure 2D vignette; unvoiced clicks strictly for zone exits and `"Return to..."` navigation), and **distinct voiced NPC reactivity** on every `player_lanes` choice (zero silent convergence). **Cross-zone 3D walk boundaries** (`nextNode.zoneId !== currentNode.zoneId`) close 2D **Portrait Dialogue** and update the 3D HUD waypoint automatically.

### Beat 1: SGC Hub Orientation Dispatch (~5 min)
- **Zone Progression:** `zone_sgc_commissary` -> `zone_sgc_briefing` -> `zone_sgc_armory` -> `zone_sgc_gateroom` (all unarmed `kit_on_base_blue` until Armory kit draw).
- **1A - Commissary Cold-Open (`zone_sgc_commissary`, ~60s):**
  - *Participants:* `sg2_mercer` (`portrait_mercer_onbase`), `sg2_sterling` (`portrait_sterling_onbase`), `sg2_hale` (`portrait_hale_onbase`).
  - *Action:* Spawning directly at breakfast, Mercer catches **Sterling** and **Hale** sharing pre-deployment coffee/lunch (paying off `ep00`'s Tuesday lunch bond; Sterling neatly polishes his three Waterman fountain pens while Hale straightens coffee mugs into exact symmetry). `zone_sgc_archlab` is intentionally reserved for `ep02` when Talia moves into Sterling's empty lab.
  - *Choices (`player_lanes`, single turn, distinct voiced reactivity):*
    - `sardonic`: `"Leaving the museum behind? Try not to critique the dust."` -> **Sterling** sighs stiffly and insists sand is an abrasive hazard to nib metallurgy (`ep01_comm_react_sardonic`).
    - `diplomatic`: `"Glad somebody eats before a first hop. Ready, gentlemen?"` -> **Hale** replies with exact caloric readiness figures and warm nod to Sterling (`ep01_comm_react_diplomatic`).
    - `pragmatic`: `"Gear check in ten. Pens don't stop plasma."` -> **Sterling** taps his satchel defensively while **Hale** validates the tactical priority (`ep01_comm_react_pragmatic`).
  - *Transition:* Hammond's brief `sgc_intercom` PA summons SG-2 -> unvoiced cross-zone walk to `zone_sgc_briefing`.
- **1B - Briefing Room Orders (`zone_sgc_briefing`):**
  - *Participants:* `sg2_mercer`, `npc_hammond` (`portrait_hammond`).
  - *Action:* Single-owner post-raid orientation order (zero repeat `ep00` seminar, zero foreknowledge of Bak'en's raid, zero **Recap Selector** quiz). Hammond notes Apophis raided Abydos three weeks ago and frames the terrain profile (Pyramid dunes, walled Nagada, and old mine workings) as standard post-raid SGC contingency SOP. Mercer gives one crisp voiced acknowledgment (`narrative`, no duplicate 3-lane menu) -> unvoiced cross-zone walk to `zone_sgc_armory`.
- **1C - Armory Kit Selector & Boone Shakedown (`zone_sgc_armory`, `trig_ep01_armory_kit`):**
  - *Participants:* `sg2_mercer`, `sg2_boone` (`portrait_boone_onbase`).
  - *Action:* Opens Deployment Kit selector (`B-004`, `kit_03_desert` recommended; selecting `kit_01_onbase` sets transient local state for Gate Room mismatch banter). Single-owner weapons & doctrine briefing from **Boone**: recommends `P90`/`MP5A5` for CQB, `M4A1`/`M16A2` for mid-range, and suppressed variants (`MP5SD6`, suppressed `P90`, `M4A1`, `M16A2`, `M9`) for `Covert` ops, alongside his **Teal'c** debrief doctrine on **caped Jaffa patrol leaders** (dropping or yielding a caped leader triggers escort command disruption, breaking squad morale and accuracy).
  - *Choices (`player_lanes`, distinct voiced Boone reaction per lane):*
    - `sardonic`: `"Pointy hats and shiny capes. Sounds easy to spot."` -> Boone warns Mercer not to mock a Jaffa commander under live plasma fire (`ep01_armory_react_sardonic`).
    - `diplomatic`: `"Drop the commander, spare the grunts if they fold."` -> Boone approves tight escalation discipline grounded in Teal'c's notes (`ep01_armory_react_diplomatic`).
    - `pragmatic`: `"Center mass on the cape, suppress the flank. Got it."` -> Boone nods grimly and checks Mercer's extra magazines (`ep01_armory_react_pragmatic`).
  - *Transition:* Unvoiced cross-zone walk to `zone_sgc_gateroom` -> `trig_ep01_gate_outbound` executes outbound **Gate Transit** (`zone_abydos_dunes`).

### Beat 2: Gate Arrival (`First Contact` Greeter) & Optional POI #1 (`zone_abydos_dunes`)
- **Arrival (`trig_ep01_gate_greeter`):**
  - *Participants:* `sg2_mercer` (`portrait_mercer_desert`), `sg2_sterling` (`portrait_sterling_desert`), `npc_abydos_greeter` (`vp_ep01_greeter`, `portrait_ep01_greeter_right`).
  - *Posture:* `First Contact` (weapons lowered). The greeter explains nervously that the scout sent to summon Kasuf from Nagada never returned and urges SG-2 to inspect the Abandoned Naquadah Mine's water well.
  - *Specialist Bottleneck & Fallback:*
    - **Specialist Interjection (`sterling`, `requiresConsciousNearby`):** SG-2's **first field Specialist Interjection** of Season 1. Sterling greets the nervous Abydonian in formal pre-Ra dialect, calming him completely. The grateful greeter marks the hidden **Watcher Camp** (**Optional POI #1**) on SG-2's map -> unlocks `trig_ep01_opt1_watcher` waypoint.
    - **Brute-Force Fallback (`mercer`, always reachable):** Mercer lowers his carbine and uses crisp hand signs plus `"Kasuf"` -> calms the greeter enough to point straight toward Major POI #1 (`zone_abydos_minecamp`), bypassing the Opt POI #1 map hint.
  - *Greeter Voiced Lane Response (after bottleneck resolution, distinct NPC reply):* `npc_abydos_greeter` reacts warmly if Sterling spoke (asking blessing for the scholars) vs. cautiously curt if Mercer gestured (warning SG-2 to keep rifles down near Nagada).
- **Optional POI #1: Hidden Abydonian Watcher Camp (`trig_ep01_opt1_watcher`, `zone_abydos_dunes`):**
  - *Participants:* `sg2_mercer`, `npc_abydos_watcher` (`vp_ep01_watcher`, `portrait_ep01_watcher_right`).
  - *Action:* Nestled behind dune rock outcroppings off the main trail. Watcher reports crimson-robed Jaffa (different from Apophis's steel-grey guards) patrolling the ridge between the well and Nagada. Grants live tactical map markers for Jaffa patrol routes and emits **`flag_ep1_jaffa_intel`**.
  - *Choices (`player_lanes`, distinct voiced Watcher reply):* `sardonic` (dry note on red capes standing out in yellow sand) / `diplomatic` (promise to share word with Kasuf) / `pragmatic` (log patrol intervals and bearing markers) -> cross-zone walk toward `zone_abydos_minecamp`.

### Beat 3: Major POI #1 - Abandoned Naquadah Camp & Well (`zone_abydos_minecamp`, `trig_ep01_poi1_minecamp`)
- **Site Setup (1994 Film Site):** `WL_BigTent_Brown`, `wl_lowTent_Brown`, `Tent_carpet1`, `Medieval_well`, and `Naquida_Crate_wl` crates. SG-2 finds the murdered Abydonian scout beside the stone wellhead.
- **Specialist Bottleneck & Fallback:**
  - *Participants:* `sg2_mercer`, `sg2_boone` (`portrait_boone_desert`), `sg2_hale` (`portrait_hale_desert`), `sg2_sterling` (`portrait_sterling_desert`).
  - **Specialist Interjection (`boone`, `requiresConsciousNearby`):** Boone inspects `Ma'tok` plasma scorch marks and fresh boot impressions in the sand, spotting a returning crimson **Ram-Guard** killer patrol cresting the dune ridge in time for SG-2 to hold a `Covert` vantage. Unlocks a tactical posture choice (`Covert` ambush vs. let them pass cleanly).
  - **Brute-Force Fallback (`mercer`, always reachable):** Without Boone's tracking read, Mercer inspects the wellhead too long; the returning patrol rounds the canopies immediately, forcing a hasty `Hostile` ambush (transient local outcome shapes Beat 4 **Field Banter**).
- **Post-Contact Team Reactivity (`player_lanes`, distinct voiced Hale/Boone/Sterling reaction per choice):**
  - `sardonic`: `"Welcome committee seems short on hospitality."` -> **Sterling** sharply notes plasma burns are an archaeological atrocity (`ep01_poi1_react_sardonic`).
  - `diplomatic`: `"Bury him fast if we can. Kasuf deserves answers."` -> **Boone** quietly respects Mercer's priority while keeping watch (`ep01_poi1_react_diplomatic`).
  - `pragmatic`: `"Check the crates for intel, move before dust swallows our tracks."` -> **Hale** flags zero Apophis serial markings on the `Naquida_Crate_wl` seals (`ep01_poi1_react_pragmatic`).
- *Transition:* Exiting `zone_abydos_minecamp` crosses `trig_ep01_sandstorm_start` toward `zone_abydos_nagada`.

### Beat 4: Sandstorm Overland Journey (`zone_abydos_minecamp` -> `zone_abydos_nagada`)
- **Environmental Modifier (`trig_ep01_sandstorm_start` -> `trig_ep01_sandstorm_clear`):** Rolling low-visibility Abydos sandstorm sweeps the `Great Dunes`, forcing sudden close-range contacts with lost `sga_jaffa_red` patrols across sporadic inter-POI sandstone rock outcroppings providing hard cover and `EMR` vaulting flank routes.
- **Dialogue Mode:** Strictly non-blocking **Field Banter** (zero menu pauses during combat/movement; see §4 table): outcome-specific banter reacting to POI #1 (`fb_ep01_sandstorm_stealth` vs. `fb_ep01_sandstorm_ambushed`), dune contact barks (`fb_ep01_sandstorm_contact`), and clearing Nagada wall approach (`fb_ep01_nagada_arrival`).

### Beat 5: Major POI #2 - Walled City of Nagada (`zone_abydos_nagada`)
- **5A - Kasuf Briefing (`trig_ep01_poi2_kasuf`):**
  - *Participants:* `sg2_mercer`, `npc_kasuf` (`vp_kasuf`, `portrait_kasuf`).
  - *Action:* Single-owner Nagada crisis briefing. Kasuf reveals red-armored Jaffa seized **Talia** and Abydonian scholars and dragged them to the ancient Quarry Mines, outlining two approaches (heavily guarded **Main Guarded Entrance** vs. an unmapped **Hidden Stealth Fissure**), and lightly establishes that Daniel Jackson and Sha're treated orphaned Talia like family / a younger sister (losing her weeks after Sha're and Skaara's abduction would devastate Daniel's Abydos family).
  - *Choices (`player_lanes`, distinct voiced Kasuf reply):*
    - `sardonic`: `"Another day, another kidnapping. At least we packed sunscreen."` -> Kasuf shakes his head somberly, warning these red-robed warriors do not laugh (`ep01_kasuf_react_sardonic`).
    - `diplomatic`: `"Daniel trusted us with his family. We're bringing Talia home."` -> Kasuf presses his hands together gratefully, invoking Daniel's name (`ep01_kasuf_react_diplomatic`).
    - `pragmatic`: `"How many guns at the main gate, and who knows the back way?"` -> Kasuf points to the alleys where patrols are hunting scribes tonight (`ep01_kasuf_react_pragmatic`).
- **5B - Optional POI #2: Scribe Rescue & Literacy Ban (`trig_ep01_opt2_scribe`):**
  - *Participants:* `sg2_mercer`, `sg2_sterling`, `npc_nagada_scribe` (`vp_ep01_scribe`, `portrait_ep01_scribe_right`).
  - *Action:* Track burning-scroll smoke and panicked civilians through Nagada's walled alleys to stop a crimson Jaffa patrol executing scribes (honoring the 1994 film's literacy ban).
  - **Specialist Interjection (`sterling`, `requiresConsciousNearby`):** Sterling retrieves a broken pre-dynastic clay seal from the Jaffa captain's pouch and translates the crest on the spot -> delivers an **early non-Apophis House Khnum clue** AND the scribe supplies the exact bypass landmark for the Quarry's **`EMR`-vaulted Hidden Stealth Fissure** (`trig_ep01_poi3_stealth_fissure`).
  - **Brute-Force Fallback (`mercer`, always reachable):** Mercer clears the patrol and calms `npc_nagada_scribe` directly -> still receives the exact **Hidden Stealth Fissure** bypass landmark verbally (keeping the stealth route 100% reachable even if Sterling is **Incapacitated**), without the early House Khnum clay seal translation.
  - *Scribe Voiced Lane Response:* Distinct gratitude vs. urgent haste reply based on branch (`ep01_scribe_react_scholar` vs. `ep01_scribe_react_pragmatic`).
- **5C - Light-Touch Inspection: Daniel & Sha're's Home / Talia's Study (`trig_ep01_talia_study`):**
  - *Participants:* `sg2_mercer`, `sg2_sterling`, `sg2_boone`.
  - *Action:* Brief, restrained environmental **Portrait Dialogue** (zero exposition dump; `backdrop_portrait_abydos_study`). Spot Daniel's weathered 1994 olive-drab field jacket peg (empty because Talia was wearing it when taken), neatly indexed papyrus rubbings beside textbook margin notes, and a faded family talisman. Earns **Sterling**'s genuine scholarly respect for Talia before the Quarry caves and plants a quiet, unspoken paternal beat for **Boone** (no daughter spoiler yet).
  - *Choices (`player_lanes`, distinct voiced reaction):*
    - `sardonic`: `"Daniel leaves better notes than most Pentagon analysts."` -> Sterling smiles faintly, admitting Talia's Old Kingdom paleography rivals Oxford (`ep01_study_react_sardonic`).
    - `diplomatic`: `"Kid taught herself three languages by oil lamp. We're not leaving her."` -> Boone quietly adjusts his sling strap, saying simply, `"Copy that, Boss"` (`ep01_study_react_diplomatic`).
    - `pragmatic`: `"Grab nothing that isn't intel. Lock the door behind us."` -> Sterling returns the clay lamp gently to symmetry beside Hale's approving nod (`ep01_study_react_pragmatic`).
- *Transition:* Unvoiced cross-zone walk out Nagada's rear portal toward the canyon approaches (`zone_abydos_forward_camp` / `zone_abydos_quarry`).

### Beat 6: Escaped Hostage Chase & Optional POI #3 (`zone_abydos_forward_camp`)
- **6A - Escaped Hostage Intercept (`trig_ep01_hostage_chase`):**
  - *Participants:* `sg2_mercer`, `npc_abydos_hostage` (`vp_ep01_hostage`, `portrait_ep01_hostage_right`).
  - *Action:* Across the canyon approaches, SG-2 intercepts crimson Jaffa hunting an escaped Abydonian hostage. If the hostage survives, urgency around Talia escalates (she stayed behind in the vault so he could slip out) and he pinpoints **Optional POI #3** (`zone_abydos_forward_camp`). If the hostage falls before SG-2 intervenes, a recovered patrol scroll still leaves Forward Camp optional to discover along the flank ridge (keeping Opt POI #3 discoverable).
  - *Choices (`player_lanes`, distinct voiced hostage reply if alive):* `sardonic` / `diplomatic` / `pragmatic` -> direct unvoiced walk to `zone_abydos_forward_camp` or straight toward `zone_abydos_quarry`.
- **6B - Optional POI #3: Jaffa Forward Camp (`trig_ep01_opt3_forward_camp`, **`Yielded State`** Debut):**
  - *Participants:* `sg2_mercer`, `sg2_boone`, `npc_ramguard_leader` (`vp_ep01_ramguard_leader`, `portrait_ep01_ramguard_leader_right`, caped `sga_jaffa_red_leader`).
  - *Action:* Dropping his escort or breaking his health triggers **`Yielded State`** on `npc_ramguard_leader` (proving Boone's Armory briefing live: his crimson escorts lose accuracy and morale once their caped leader drops or yields).
  - **Specialist Interjection (`boone`, `requiresConsciousNearby`):** Boone uses Teal'c's Chulak doctrine to press the yielded veteran soldier-to-soldier -> cleanly extracts House Khnum's patrol rally plan and crimson insignia meaning (no Apophis affiliation). Emits **`flag_ep1_jaffa_intel`** and **reduces chasing Jaffa** during the 500m Gate retreat.
  - **Brute-Force Fallback (`mercer`, always reachable):** Mercer bluffs aggressively with a drawn carbine -> extracts partial patrol rally timings (emits **`flag_ep1_jaffa_intel`** and **reduces chasing Jaffa** at the Gate retreat, missing Boone's nuanced caste-rank recognition).
  - **Disposition Choice (`player_lanes`, distinct voiced leader/Boone reaction; spare vs. execute stays transient Episode-local state, zero orphan flags):**
    - `sardonic`: `"Nice cape. Shame you have to sit out the rest of the sandstorm."` -> Bound leader stares coldly; Boone tapes his communicator smashed (`ep01_opt3_react_sardonic`).
    - `diplomatic`: `"Bind him out of the sun. Leave him water."` -> Leader murmurs quiet shock at Tau'ri restraint (`ep01_opt3_react_diplomatic`).
    - `pragmatic`: `"Can't risk him calling the Gate. End it."` -> Mercer/Boone executes threat cleanly; leader accepts fate silently as Boone's jaw tightens (`ep01_opt3_react_pragmatic`).

### Beat 7: Major POI #3 - Ancient Quarry Mines (`zone_abydos_quarry`)
- **7A - Route Choice & Box-Canyon Entry:**
  - **Main Guarded Entrance (`trig_ep01_poi3_main_entrance`):** Pitched assault in across fortified canyon walls; firefight noise forces Jaffa executioners to kill the scholar hostages (`flag_ep1_scholars_saved` **not** emitted), leaving an **uncontested exit** afterward.
  - **`EMR`-Vaulted Hidden Stealth Fissure (`trig_ep01_poi3_stealth_fissure`):** Flanking sandstone ledge crossed via `EMR` (`sg2_movement_emr`) bypasses the outer guards and saves the scholar hostages (emits **`flag_ep1_scholars_saved`**); later cave-in noise alerts the intact entrance garrison, forcing an **interior wave holdout** on exit.
- **7B - Single Roofed Inner Vault: Bak'en Standoff, Rockfall & Slot-4 Swap (`trig_ep01_vault_standoff`):**
  - *Participants:* `sg2_mercer`, `sg2_boone`, `sg2_hale`, `sg2_sterling`, `sg2_talia` (`portrait_talia_abydos`), `npc_baken` (`vp_baken`, `portrait_baken`).
  - *Action:* Inside the single roofed `sga_temple_large_ruin_sand` chamber, **First Prime Bak'en** holds his `Ma'tok` staff weapon directly against **Talia** before Ra's glowing Relay glyph wall. Talia wears Daniel's faded 1994 olive-drab field jacket (unarmed). Bak'en speaks in cold, clipped cadence with zero contractions and zero gloating: furious Talia cannot translate the dead Akkadian and hieratic half of Ra's **archaic polyglot priestly cipher**.
  - *Mercer's 3-Lane Standoff Opening (`player_lanes`, Bak'en reacts distinctly with icy literal indifference to sarcasm, respect to Boone/soldier grit, or leverage calculus):*
    - `sardonic`: `"Let her go and I'll throw in a complimentary tour of Colorado."` -> Bak'en dismisses the nonsense flatly, tightening grip on Talia (`ep01_baken_react_sardonic`).
    - `diplomatic`: `"The girl isn't a scholar of Akkad. Take the trade terms cleanly."` -> Bak'en pauses a beat, eyeing Mercer's discipline (`ep01_baken_react_diplomatic`).
    - `pragmatic`: `"Stand down or we drop the room on both of us."` -> Bak'en acknowledges Mercer's willingness to bleed, aiming staff higher (`ep01_baken_react_pragmatic`).
  - *Sterling's Sacrifice:* Identifying the polyglot cipher (Old Kingdom hieratic, Akkadian, Proto-Sinaitic), **Sterling** steps forward over Mercer's and Boone's objections and crosses *behind* Bak'en and Talia to prove he can read the wall. The instant translation proof lands, Bak'en **shoves Talia directly into SG-2's line of fire** (stalling shots) and fires a staff blast into the vault archway, triggering a **rockfall barrier prop + dust FX** separating SG-2 + Talia from Bak'en + Sterling and collapsing the stealth fissure. Bak'en retreats with Sterling toward his waiting **Death Glider**.
  - *Talia Joins (Slot-4 Provisional Swap):* Shaken but unbroken, **Talia** receives Mercer's **borrowed `M9` sidearm** with a defensive stay-close posture (full SGC Armory training/weapons begin `ep02`) and swears her oath to bring Sterling home (initial half of **`flag_ep1_talia_oath`**, finalized at **Episode Debrief**).
- **7C - `Pel'kesh` Recovery & Binary Dilemma (`trig_ep01_vault_pelkesh`):**
  - *Participants:* `sg2_mercer`, `sg2_hale`, `sg2_boone`, `sg2_talia` (also voicing the surviving scholars' plea if `flag_ep1_scholars_saved` is true).
  - *Action:* Amid the rubble, SG-2 discovers Bak'en's dropped **`Pel'kesh`** (`pehl-KESH`, House Khnum Command Seal, **Alien Artifact**).
  - **Specialist Interjection (`hale`, `requiresConsciousNearby`):** Hale isolates the device's base-8 capacitor leads symmetrically and decouples the housing without triggering its pulse beacon -> emits **`flag_ep1_silent_vault`** (clean 500m Gate retreat beacon silence + signal telemetry preserved for `ep09`).
  - **Brute-Force Fallback (`mercer`, always reachable):** Mercer pries the seal loose from the stone socket by hand -> triggers its beacon surge -> emits **`flag_ep1_garrison_alert`** (escalating Abydos pursuit and raising Khnum's dockyard readiness in `ep02` / `ep10`).
  - **Binary `Pel'kesh` Choice (available regardless of Main Entrance vs. Stealth Fissure):**
    - *Leave `Pel'kesh` with the Abydonians* -> emits **`alliance_abydos_elders`**. If `flag_ep1_scholars_saved` is true, **Talia** accepts direct handoff on behalf of the surviving scholars; if the Main Guarded Entrance cost the scholars' lives, **Talia** seals the `Pel'kesh` inside her **Quarry-Rim Watcher Cache** dead-drop marked with an Abydonian runner sigil for Kasuf's scouts. Distinct voiced reaction: **Talia** vows elders will warn Earth and slip disguised Cartouche resonance coordinates (`ep05`/`ep06`), while **Hale** bites back frustration over losing lab hardware (`ep01_pelkesh_react_abydos`).
    - *Bring `Pel'kesh` back to the SGC* -> emits **`unlock_khnum_pelkesh`**. Distinct voiced reaction: **Hale** immediately promises after-hours decoding (`ep05`/`ep06` *"anomalous Naquadah energy surveys"* + `ep10` forged Jaffa order), while **Talia** warns Abydos remains blind until Earth shares warning (`ep01_pelkesh_react_sgc`).
- *Transition:* Exit Quarry (uncontested if Main Entrance; interior wave holdout if Stealth Fissure) -> `fb_ep01_quarry_exit_glider` as Bak'en's Death Glider streaks toward the Pyramid.

### Beat 8: Retreat, Pure 2D POV Sterling DHD Vignette & 500m Gate Escape (`zone_abydos_dunes`)
- **8A - Pure 2D Interactive `Portrait Dialogue` POV Shift (`trig_ep01_dhd_sterling_pov`):**
  - *Participants:* `sg2_sterling` (`povUnitId: "sg2_sterling"`, `vp_sterling`, `portrait_sterling_desert`), `npc_baken` (`vp_baken`, `portrait_baken`).
  - *Technical Contract:* Node-level protagonist override `povUnitId: "sg2_sterling"` strictly inside 2D **Portrait Dialogue** (**zero 3D engine camera cuts, zero `selectPlayer`, zero passive cutscenes**). Crossing the retreat waypoint pauses combat while **Bak'en** holds an **obscured handheld communicator in his palm** to summon all remaining Jaffa patrols to the Gate.
  - *Unconditional Breadcrumb:* **Sterling** automatically drops his crushed **Waterman fountain pen nib** beside `sga_dhd_simple` (guaranteed `ep02` address lead).
  - *3-Lane Cipher Choice (voiced `vp_sterling`, emits **`flag_ep1_sterling_cipher`**, distinct voiced Bak'en reaction):*
    - `diplomatic` (`"patrol_delay"`): Politely stalls on a glyph inflection -> delays converging `ep01` 500m Gate chase patrols + earns Bak'en's `ep10` composure callback (`ep01_dhd_react_delay`).
    - `sardonic` (`"route_intel"`): Baits Bak'en over careless staging etiquette -> provokes a brief tactical slip yielding an `ep02` covert intel edge (`ep01_dhd_react_intel`).
    - `pragmatic` (`"hazard_cipher"`): Scratches a discrete USAF/hieratic survival mark onto the DHD plinth before stepping up the ramp -> enables early `ep02`-`ep08` code recognition and `ep10` trap avoidance (`ep01_dhd_react_hazard`).
  - Bak'en marches Sterling through the open wormhole. **Sterling is neither seen nor controlled again until `ep10`.** Control snaps straight back to `sg2_mercer` inside the 500m retreat approach.
- **8B - 500m Chase, Parked Death Glider & DHD Holdout (`trig_ep01_glider_banter` -> `trig_ep01_gate_return_holdout`):**
  - Converging crimson Jaffa patrols close in beneath circling `SG_DeathGlider_heli` passes (density reduced by `flag_ep1_jaffa_intel` and `flag_ep1_sterling_cipher: "patrol_delay"`, escalated by `flag_ep1_garrison_alert`).
  - Passing Bak'en's unmanned parked `SG_DeathGlider_heli` fires non-blocking **`Field Banter`** (`fb_ep01_parked_glider`): **Hale** briefly stops under fire to stare at the craft, **Boone** barks at him to move, bewildered **Talia** asks what is wrong with him, and **Mercer** orders Hale off the machine (`requiresConscious` fallback if Hale or Boone is **Incapacitated**).
  - At `sga_dhd_simple`, SG-2 triggers a **5-8s `"Dial Earth & Transmit GDO"` holdout under fire** (`fb_ep01_dhd_holdout`) before atomic return **Gate Transit** drops them onto the SGC Gate Room ramp (`zone_sgc_gateroom`).

### Beat 9: SGC Hub `Episode Debrief` (~5 min, `zone_sgc_briefing`, `trig_ep01_debrief_commit`)
- *Participants:* `sg2_mercer` (`portrait_mercer_onbase`), `sg2_talia` (`portrait_talia_abydos`), `npc_hammond` (`portrait_hammond`).
- *Action:* Following return **Gate Transit**, Mercer walks unescorted from `zone_sgc_gateroom` to `zone_sgc_briefing` to face **General Hammond** over losing **Sterling**. Hammond reviews recovered intelligence (`unlock_khnum_pelkesh` vs. `alliance_abydos_elders`, `flag_ep1_scholars_saved`, `flag_ep1_garrison_alert`). To attach **Talia** to SG-2 Slot 4, Mercer explicitly cites the recent **Teal'c precedent**.
- *Choices (`player_lanes`, distinct voiced Hammond reply):*
  - `sardonic`: `"One alien linguist down, one volunteered with better field shoes."` -> Hammond gives a wry scowl, reminding Mercer the Pentagon reads transcripts (`ep01_debrief_react_sardonic`).
  - `diplomatic`: `"You gave SG-1 Teal'c because he knew the enemy. Talia knows Jules's trail."` -> Hammond weighs the Teal'c precedent and quietly grants provisional Slot-4 approval (`ep01_debrief_react_diplomatic`).
  - `pragmatic`: `"Only translator who can read Bak'en's ciphers and spot Kasuf's codes. I need her."` -> Hammond stamps provisional authorization contingent on Dr. Fraiser's clearance and `ep02` Armory training (`ep01_debrief_react_pragmatic`).
- *Commit:* Terminal node emits the final confirmation of **`flag_ep1_talia_oath`** and commits all staged `ep01` **World State Flags**, **SGC Research Unlocks**, and **Off-World Alliances** to the **Season Dossier** (`commitTrigger: "episode_debrief"`).

---

## 4. Non-Blocking `Field Banter` Blueprint Table

All entries play during real-time movement or combat without halting player control or opening a choice menu (`ADR-0011`). Every non-Mercer speaker enforces `requiresConscious` guards with an explicit fallback so no silent dead air occurs if a squadmate is **Incapacitated**:

| `banterId` | Trigger / Condition | Zone | Participants | `requiresConscious` | `fallbackBanterId` | Flag / State Gate |
|---|---|---|---|---|---|---|
| `fb_ep01_gateroom_onbase_kit` | `trig_ep01_gate_outbound` | `zone_sgc_gateroom` | `sg2_mercer`, `sg2_boone` | `sg2_boone` | `fb_ep01_gateroom_onbase_solo` | Transient local state: deployed in `kit_01_onbase` |
| `fb_ep01_dunes_first_step` | Post-`trig_ep01_gate_greeter` walk | `zone_abydos_dunes` | `sg2_mercer`, `sg2_sterling`, `sg2_hale` | `sg2_sterling`, `sg2_hale` | `fb_ep01_dunes_move_fallback` | Always (first off-world step) |
| `fb_ep01_sandstorm_stealth` | `trig_ep01_sandstorm_start` | `zone_abydos_minecamp` | `sg2_mercer`, `sg2_boone`, `sg2_hale` | `sg2_boone` | `fb_ep01_sandstorm_move_fallback` | Transient local state: POI #1 `Covert` vantage resolved |
| `fb_ep01_sandstorm_ambushed` | `trig_ep01_sandstorm_start` | `zone_abydos_minecamp` | `sg2_mercer`, `sg2_boone`, `sg2_sterling` | `sg2_boone`, `sg2_sterling` | `fb_ep01_sandstorm_move_fallback` | Transient local state: POI #1 `Hostile` ambush |
| `fb_ep01_sandstorm_contact` | First dune rock outcropping contact | `zone_abydos_minecamp` | `sg2_mercer`, `sg2_boone` | `sg2_boone` | `fb_ep01_sandstorm_move_fallback` | Sandstorm active + `Hostile` patrol sighting |
| `fb_ep01_nagada_arrival` | `trig_ep01_sandstorm_clear` | `zone_abydos_nagada` | `sg2_mercer`, `sg2_sterling` | `sg2_sterling` | `fb_ep01_nagada_arrival_solo` | Sandstorm cleared within 150m of Nagada walls |
| `fb_ep01_hostage_intercept` | `trig_ep01_hostage_chase` | `zone_abydos_nagada` | `sg2_mercer`, `sg2_boone` | `sg2_boone` | `fb_ep01_hostage_solo` | Canyon chase spotted |
| `fb_ep01_quarry_post_rockfall` | Post-rockfall dust clear | `zone_abydos_quarry` | `sg2_mercer`, `sg2_boone`, `sg2_hale`, `sg2_talia` | `sg2_boone`, `sg2_hale` | `fb_ep01_quarry_post_rockfall_min` | After `trig_ep01_vault_standoff` |
| `fb_ep01_quarry_exit_glider` | Exiting Box-Canyon Quarry | `zone_abydos_quarry` | `sg2_mercer`, `sg2_talia`, `sg2_boone` | `sg2_boone` | `fb_ep01_quarry_exit_solo` | Circling `SG_DeathGlider_heli` overhead |
| `fb_ep01_parked_glider` | `trig_ep01_glider_banter` (500m approach) | `zone_abydos_dunes` | `sg2_hale`, `sg2_boone`, `sg2_talia`, `sg2_mercer` | `sg2_hale`, `sg2_boone` | `fb_ep01_parked_glider_fallback` | Passing unmanned parked `SG_DeathGlider_heli` (fallback covers Mercer + Talia urging pace if Hale or Boone is **Incapacitated**) |
| `fb_ep01_dhd_holdout` | `trig_ep01_gate_return_holdout` | `zone_abydos_dunes` | `sg2_mercer`, `sg2_boone`, `sg2_talia` | `sg2_boone` | `fb_ep01_dhd_holdout_solo` | 5-8s `"Dial Earth & Transmit GDO"` holdout active |

---

## 5. Episode 1 Decision Graph

```mermaid
flowchart TD
    START["Beat 1A: zone_sgc_commissary (Sterling & Hale Coffee Cold-Open, 3-Lane Banter)"] -->|"Unvoiced Walk"| BRIEF["Beat 1B: zone_sgc_briefing (Hammond Routine Abydos SOP Orders)"]
    BRIEF -->|"Unvoiced Walk"| ARM["Beat 1C: zone_sgc_armory (trig_ep01_armory_kit, Kit B-004 & Boone Caped-Leader Doctrine)"]
    ARM -->|"Unvoiced Walk"| GATE_OUT["zone_sgc_gateroom (trig_ep01_gate_outbound, Optional kit_01_onbase Banter)"]
    GATE_OUT -->|"Gate Transit"| ARRIVE["Beat 2: zone_abydos_dunes (trig_ep01_gate_greeter, First Contact)"]
    ARRIVE -->|"Sterling Interjection"| OPT1["Opt POI #1: trig_ep01_opt1_watcher (Routes Marked, flag_ep1_jaffa_intel)"]
    ARRIVE -->|"Brute-Force Fallback (Mercer)"| POI1["Beat 3: Major POI #1 zone_abydos_minecamp (trig_ep01_poi1_minecamp)"]
    OPT1 --> POI1
    POI1 -->|"Boone Interjection"| POI1_COV["Covert Vantage (Ambush or Pass)"]
    POI1 -->|"Brute-Force Fallback"| POI1_AMB["Hasty Hostile Ambush"]
    POI1_COV --> SAND["Beat 4: trig_ep01_sandstorm_start (Field Banter & Dune Rock Contacts)"]
    POI1_AMB --> SAND
    SAND -->|"trig_ep01_sandstorm_clear"| KASUF["Beat 5A: Major POI #2 zone_abydos_nagada (trig_ep01_poi2_kasuf)"]
    KASUF --> OPT2["Beat 5B: Opt POI #2 trig_ep01_opt2_scribe (Clay Seal + Fissure Landmark)"]
    OPT2 --> STUDY["Beat 5C: trig_ep01_talia_study (1994 Jacket & Light-Touch Arc Seed)"]
    STUDY --> CHASE["Beat 6A: trig_ep01_hostage_chase (Escaped Hostage Canyon Intercept)"]
    CHASE --> OPT3["Beat 6B: Opt POI #3 zone_abydos_forward_camp (trig_ep01_opt3_forward_camp, Yielded State)"]
    CHASE -->|"Skip Optional Camp"| QUARRY_SPLIT{"Beat 7A: zone_abydos_quarry Entry Route"}
    OPT3 -->|"Boone or Fallback: flag_ep1_jaffa_intel + Fewer Gate Chasers"| QUARRY_SPLIT
    QUARRY_SPLIT -->|"trig_ep01_poi3_main_entrance (Scholars Lost, Clear Exit)"| VAULT["Beat 7B: trig_ep01_vault_standoff (Inner Vault: Bak'en, Sterling Swap, Rockfall, M9)"]
    QUARRY_SPLIT -->|"trig_ep01_poi3_stealth_fissure (EMR Vault, flag_ep1_scholars_saved, Wave Exit)"| VAULT
    VAULT --> PEL_CHECK{"Beat 7C: trig_ep01_vault_pelkesh Decouple"}
    PEL_CHECK -->|"Hale Interjection"| SILENT["flag_ep1_silent_vault"]
    PEL_CHECK -->|"Brute-Force Fallback"| ALERT["flag_ep1_garrison_alert"]
    SILENT --> PEL_BIN{"Pel'kesh Binary Choice"}
    ALERT --> PEL_BIN
    PEL_BIN -->|"Leave on Abydos (Scholars or Watcher Cache)"| ALLY["alliance_abydos_elders"]
    PEL_BIN -->|"Return to SGC"| UNLOCK["unlock_khnum_pelkesh"]
    ALLY --> DHD_POV["Beat 8A: trig_ep01_dhd_sterling_pov (Pure 2D povUnitId: sg2_sterling)"]
    UNLOCK --> DHD_POV
    DHD_POV -->|"Waterman Nib + 3-Lane Cipher (patrol_delay / route_intel / hazard_cipher)"| ESCAPE["Beat 8B: trig_ep01_glider_banter (500m Parked Glider Field Banter)"]
    ESCAPE --> HOLDOUT["trig_ep01_gate_return_holdout (5-8s Dial Earth & GDO Holdout)"]
    HOLDOUT -->|"Return Gate Transit"| DEBRIEF["Beat 9: zone_sgc_briefing (trig_ep01_debrief_commit, Teal'c Precedent, flag_ep1_talia_oath)"]
```

### Multi-Line Playback & Cross-Zone Walk Boundary Contract (`ADR-0011`)
- **Multi-Line Sequential Playback:** Multi-line `DialogueNodeSpec.lines[0..n-1]` play/step sequentially in order (honoring per-line `ttsCacheKey`, `audioEffect`, `pacingMode`, and optional `backdropId`/`backdropFlip`) before `choices[]` activate.
- **Cross-Zone 3D Walk Boundary (`currentNode.zoneId !== nextNode.zoneId`):** Any choice edge crossing zones (`zone_sgc_commissary` -> `zone_sgc_briefing` -> `zone_sgc_armory` -> `zone_sgc_gateroom` -> **Gate Transit** -> `zone_abydos_dunes` -> `zone_abydos_minecamp` -> `zone_abydos_nagada` -> `zone_abydos_forward_camp` -> `zone_abydos_quarry` -> `zone_abydos_dunes` -> **Gate Transit** -> `zone_sgc_gateroom` -> `zone_sgc_briefing`) closes 2D **Portrait Dialogue** and sets the 3D HUD objective waypoint to `nextNode.zoneId`. Same-`zoneId` edges (including all `player_lanes` reactions, `Pel'kesh` decoupling/choice, and the pure 2D `povUnitId: "sg2_sterling"` vignette inside `zone_abydos_dunes`) execute seamlessly in 2D.

---

## 6. World State Flag Payoff Table (Season 1 Consequence Matrix Parity)

Exact 1:1 parity with all **8** `ep01` entries in [`docs/season-1/consequences.yaml`](../season-1/consequences.yaml) (zero orphan flags; committed to the **Season Dossier** upon `trig_ep01_debrief_commit`):

| `flag_id` | Type | Emitted In | Downstream Payoff |
|---|---|---|---|
| `flag_ep1_jaffa_intel` | World State Flag | Ep 1 (Optional POI #1 / Optional POI #3 Jaffa Intel) | Marks Jaffa patrol routes on Abydos, reduces Gate pursuit waves in Ep 1, and identifies House Khnum insignias in Ep 9 rebel parleys. |
| `flag_ep1_scholars_saved` | World State Flag | Ep 1 (Major POI #3, Hidden Stealth Entrance) | Saves Abydonian scholar hostages, preserving literacy allies for Ep 2+ translation checks and strengthening Abydonian backing in Ep 10. |
| `flag_ep1_talia_oath` | World State Flag | Ep 1 (Major POI #3 & **Episode Debrief**) | Permanently binds Talia into SG-2 Slot 4 via Hammond's Teal'c-precedent authorization, unlocking her cipher **Specialist Interjections** in Ep 2 to Ep 10. |
| `flag_ep1_sterling_cipher` | World State Flag | Ep 1 (Playable Sterling DHD POV Portrait Dialogue vignette) | 3-value enum (`patrol_delay` \| `route_intel` \| `hazard_cipher`; dropped Waterman pen nib always unlocks Ep 2 unconditionally): `patrol_delay` delays converging Ep 1 Gate pursuit waves and earns Bak'en's Ep 10 composure callback; `route_intel` unlocks Bak'en's staging slip intel in Ep 2; `hazard_cipher` grants early USAF/hieratic survival-code recognition across Ep 2 to Ep 8, preventing Ep 10 ambush traps. |
| `flag_ep1_silent_vault` | World State Flag | Ep 1 (Major POI #3, Hale `Pel'kesh` Interjection) | Cleanly decouples Bak'en's `Pel'kesh` without triggering a beacon surge during the 500m Gate retreat and preserves signal telemetry for Ep 9. |
| `flag_ep1_garrison_alert` | World State Flag | Ep 1 (Major POI #3, `Pel'kesh` Brute-Force Fallback) | Triggers Bak'en's beacon during extraction, escalating Jaffa pursuit on Abydos and raising Khnum's dockyard readiness in Ep 2 / Ep 10. |
| `unlock_khnum_pelkesh` | SGC Research Unlock | Ep 1 (Major POI #3, return `Pel'kesh` to SGC) | Hale decodes passive House Khnum routing headers after-hours in Ep 5 / Ep 6 (laundered as *"anomalous Naquadah energy surveys"*), then cracks the full command seal at the Ep 10 briefing to transmit one short-range active forged Jaffa relocation order on P9X-777 for a stealthier Finale assault before the device burns out. |
| `alliance_abydos_elders` | Off-World Alliance | Ep 1 (Major POI #3, leave `Pel'kesh` on Abydos) | Provides Abydonians prior warning against returning House Khnum forces without breaking canon, slips passive `Pel'kesh`-triggered Cartouche coordinates inside disguised personal dispatches to Talia plus Ra-diaspora laborer kinship tokens in Ep 5 / Ep 6, and secures Abydonian combat support in Ep 10. |

*Transient Episode-Local State (Not Registered in **Season Dossier**):* Selections such as `kit_01_onbase` Gate Room mismatch banter, POI #1 `Covert` vantage vs. `Hostile` ambush outcome, Opt POI #2 early clay seal flavor text, and sparing vs. executing `npc_ramguard_leader` at Opt POI #3 live strictly in transient mission scope and emit zero un-registered `flag_*`, `unlock_*`, or `alliance_*` IDs.
