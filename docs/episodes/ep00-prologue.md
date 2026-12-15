# Episode 0 Storyboard & Wiring Specification: "Prologue: The Second Chance"

> **Episode ID:** `ep00` | **Title:** `Prologue: The Second Chance` | **Location:** **SGC Hub** (Cheyenne Mountain) -> Observation Window Cold-Open | **Commit Trigger:** `prologue_cold_open`

---

## 1. Canon Timeline Anchor

Set strictly **roughly two to three weeks after *Stargate SG-1* Season 1 Episode 3 (*The Enemy Within*)**:
- Major Kawalsky is dead, his previous SG-2 has been disbanded, and **SG-1** is currently off-world after returning from Abydos with Daniel Jackson's Cartouche.
- Under the Presidential directive establishing **9 four-person SG teams** (`SG-1` through `SG-9`), that two-to-three-week stand-up window covers Pentagon vetting, **Dr. Janet Fraiser**'s pre-deployment medical workups, and **Master Chief Marcus "Mac" Boone** running live-fire range tests on captured Chulak Jaffa gear plus personally interviewing **Teal'c** on Jaffa doctrine ahead of the 8-commander seminar.
- Major General George S. Hammond reassigns reprimanded USAF CSAR officer **Major Callum "Cal" Mercer** out of Cheyenne Mountain security to command the rebuilt **SG-2**, allowing Mercer to personally hand-pick his four-person roster: **Master Chief Marcus "Mac" Boone**, **Dr. Julian "Jules" Sterling**, and **Capt. Simon Hale**.
- `ep00` preserves zero premature Kasuf or Abydos emergency spoilers: `ep01` is pitched in `ep00` strictly as a routine off-world orientation on Abydos.

---

## 2. Required Thin Spatial Map (`mission.sqm`) Entity IDs

All entity identifiers below MUST exist verbatim in the Episode 0 **Thin Spatial Map** (`mission.sqm`) consumed by `../arma3-sg2-mod` along the locked `HHD_SGC_FULL` route:

| Category | Entity ID | Role / Placement | Voice Profile, Uniform & Portrait Notes |
|---|---|---|---|
| **Units** | `sg2_mercer` | Major Callum "Cal" Mercer (Player, SG-2 Leader) | `vp_mercer`, `portrait_mercer_onbase` (`kit_on_base_blue`; spawns at `zone_sgc_elevator`) |
| **Units** | `sg2_boone` | Master Chief Marcus "Mac" Boone (Heavy Tactical & Recon) | `vp_boone`, `portrait_boone_onbase` (`kit_on_base_blue`; Beat 1A in `zone_sgc_armory` -> Briefing Table) |
| **Units** | `sg2_sterling` | Dr. Julian "Jules" Sterling (Slot 4 Linguist) | `vp_sterling`, `portrait_sterling_onbase` (`kit_on_base_blue`; Beat 1B in `zone_sgc_controlroom` -> Briefing Table) |
| **Units** | `sg2_hale` | Capt. Simon Hale (Combat Engineer) | `vp_hale`, `portrait_hale_onbase` (`kit_on_base_blue`; Beat 1C in `zone_sgc_malpbay` -> Briefing Table) |
| **Units** | `npc_fraiser` | Dr. Janet Fraiser (SGC Chief Medical Officer) | `vp_fraiser`, `portrait_fraiser` (`kit_on_base_blue` lab coat; Beat 2 in `zone_sgc_infirmary`) |
| **Units** | `npc_hammond` | Maj. Gen. George Hammond (SGC Commander) | `vp_hammond`, `portrait_hammond` (`kit_on_base_blue` USAF Service Dress; `sgc_intercom` PA at spawn; Beats 3 & 4 in `zone_sgc_briefing`) |
| **Zones** | `zone_sgc_elevator` | Spawn: Level 28 Elevator Landing | Mercer arrives unescorted and hears Hammond's `sgc_intercom` summons |
| **Zones** | `zone_sgc_armory` | Beat 1A: SGC Armory | Boone habitat scene (captured Chulak gear & Teal'c interview) |
| **Zones** | `zone_sgc_controlroom` | Beat 1B: SGC Control Room | Sterling habitat scene (Cartouche vs. 39 Gate glyphs, Tuesday lunch tie) |
| **Zones** | `zone_sgc_malpbay` | Beat 1C: MALP Maintenance Bay | Hale habitat scene (12-Hertz MALP zeroing; reached via 3D Gate Room walk) |
| **Zones** | `zone_sgc_infirmary` | Beat 2: SGC Infirmary | Closed-door Fraiser guarded medical/psych review of all three hand-picked teammates |
| **Zones** | `zone_sgc_briefing` | Beats 3 & 4: SGC Briefing Room | 8-Commander 2-level Seminar (`ep00_briefing_seminar_hub`) + continuous 2D Hammond 1-on-1 |
| **Triggers** | `trig_ep00_observation_finale` | Briefing Room Observation Window Trigger | Fires on `ep00_observation_finale_commit` inside `zone_sgc_briefing` -> 2D zoom (`backdrop_scene_sgc_observation_finale`) into `intro_s01_sterling.mp4` |

- **On-Base Blue Uniforms (`kit_on_base_blue`) & Past-Tense Armor Reference:** Throughout `ep00`, all four members of SG-2 wear unarmed `kit_on_base_blue` (`portrait_{mercer,boone,sterling,hale}_onbase`, zero Kevlar vests or field weapons inside the **SGC Hub**). In Beat 1A, Boone refers to Sterling's Kevlar-over-tweed fitting with Quartermaster Davis in the **past tense** (recounting yesterday's pre-deployment kit draw) rather than Sterling wearing Kevlar during the morning walk.
- **Recurring Episode Cold-Open Habitat Pattern (`ep01+`):** While `ep00` introduces SG-2 across their morning readiness stations (`zone_sgc_armory`, `zone_sgc_controlroom`, `zone_sgc_malpbay`), subsequent Episodes (`ep01+`) rotate brisk 1-on-1 squad cold-open conversations across `zone_sgc_commissary` (Commissary), `zone_sgc_sciencelab` (Hale's physics/R&D lab), and `zone_sgc_archlab` (Sterling and Talia's archaeology lab).
- **Ambient Briefing Presence:** 7 silent ambient SG team leaders sit around the Briefing Table in `zone_sgc_briefing` (representing the remaining authorized SG teams alongside SG-2 while SG-1 is off-world).
- **3D `Gate Room` Walkthrough:** Between `zone_sgc_controlroom` and `zone_sgc_malpbay`, Mercer walks unescorted across the 3D `Gate Room` floor past the dormant Stargate (architectural traversal only, zero passive cutscene lock).

---

## 3. Scene-by-Scene Narrative Breakdown

Streamlined **`5 Reactive Lanes + 2 Distinct Hubs`** pacing architecture ([`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md)): every `player_lanes` choice triggers distinct voiced NPC reactivity (zero silent convergence), solo traversal menus and Beat 1 mini-`inquiry_hub`s are eliminated, and each lore topic has one primary `inquiry_hub` owner.

- **Voiced Mercer Player Choice Rule:** Every spoken player choice (`sardonic` / `diplomatic` / `pragmatic` lanes across Beats 1A, 1B, 1C, Beat 2 Roster Defense, and Beat 4 Observation Window, plus all `inquiry_hub` spoken topic questions in Beat 2 and Beat 3, Seminar speaker handoffs, and `"Proceed to Deployment Orders"`) routes through a voiced `vp_mercer` node (`portrait_mercer_onbase`) whose spoken line matches the verbatim quoted button label. Physical zone-exit navigation clicks and `"Return to..."` navigation clicks remain strictly unvoiced.

### Spawn: Level 28 Elevator (`zone_sgc_elevator`) - Unescorted Morning PA Summons
- **Participants:** `sg2_mercer` (`vp_mercer`, `portrait_mercer_onbase`), `npc_hammond` (`vp_hammond`, `audioEffect: 'sgc_intercom'`).
- **Beat:** As a former Cheyenne Mountain security officer, Major Mercer needs no NCO escort. Stepping off the Level 28 elevator, he hears General Hammond deliver a 2-line `sgc_intercom` PA summons ordering SG-2's final morning readiness check-ins ahead of the 0800 All-SG-Leaders Briefing, followed by an immediate unvoiced 1-click exit to walk to the Armory (zero solo self-talk `player_lanes` menu).

### Beat 1A: Armory (`zone_sgc_armory`) - Master Chief Mac Boone
- **Participants:** `sg2_mercer` (`vp_mercer`, `portrait_mercer_onbase`), `sg2_boone` (`vp_boone`, `portrait_boone_onbase`).
- **Beat:** Brisk ~35-second habitat check-in in unarmed `kit_on_base_blue`. Boone strips and inspects captured Chulak Jaffa `Ma'tok` staff weapons and scale armor following two weeks of live-fire range tests and his personal **Teal'c** doctrine interview, recalling with dry gallows humor how during yesterday's kit fitting with **Quartermaster Davis**, their civilian linguist tried strapping Kevlar over Harris tweed and packed three Waterman fountain pens like field hardware (past tense; Sterling is in unarmed on-base attire this morning). Structure: 2-3 line intro -> 1 consequence-free 3-lane `player_lanes` choice (`sardonic`, `diplomatic`, `pragmatic`), each routing through a voiced `vp_mercer` (`portrait_mercer_onbase`) line matching the verbatim quoted button label -> 1 distinct voiced in-character Boone reaction -> 1 unvoiced cross-zone walk click to `zone_sgc_controlroom` (zero mini-`inquiry_hub`).

### Beat 1B: Control Room (`zone_sgc_controlroom`) - Dr. Julian "Jules" Sterling
- **Participants:** `sg2_mercer` (`vp_mercer`, `portrait_mercer_onbase`), `sg2_sterling` (`vp_sterling`, `portrait_sterling_onbase`).
- **Beat:** Brisk ~35-second habitat check-in overlooking the dormant Stargate in unarmed `kit_on_base_blue`. Sterling matches Daniel Jackson's Abydos Cartouche rubbings against the Stargate's 39 glyphs while nursing a bent Waterman fountain pen nib, planting his warm Tuesday lunch friendship with **Capt. Simon Hale** and the dry *"leave breadcrumbs we can read"* callback. Structure: 2-3 line intro -> 1 consequence-free 3-lane `player_lanes` choice (`sardonic`, `diplomatic`, `pragmatic`), each routing through a voiced `vp_mercer` (`portrait_mercer_onbase`) line matching the verbatim quoted button label -> 1 distinct voiced in-character Sterling reaction -> 1 unvoiced cross-zone walk click through the 3D `Gate Room` to `zone_sgc_malpbay` (zero mini-`inquiry_hub`).

### Beat 1C: 3D `Gate Room` Walkthrough -> MALP Maintenance Bay (`zone_sgc_malpbay`) - Capt. Simon Hale
- **Participants:** `sg2_mercer` (`vp_mercer`, `portrait_mercer_onbase`), `sg2_hale` (`vp_hale`, `portrait_hale_onbase`).
- **Beat:** Mercer walks unescorted across the 3D `Gate Room` floor into the MALP Maintenance Bay for a brisk ~35-second habitat check-in in unarmed `kit_on_base_blue`, finding Hale zeroing a 12-Hertz MALP sensor asymmetry and correcting Mercer's rough estimate to *"one hundred and fourteen seconds"*. Structure: 2-3 line intro -> 1 consequence-free 3-lane `player_lanes` choice (`sardonic`, `diplomatic`, `pragmatic`), each routing through a voiced `vp_mercer` (`portrait_mercer_onbase`) line matching the verbatim quoted button label -> 1 distinct voiced in-character Hale reaction -> 1 unvoiced cross-zone walk click to `zone_sgc_infirmary` (zero mini-`inquiry_hub`; Hale's optional **MALP** and **GDO** Iris lore lives in Beat 3's Seminar).

### Beat 2: Infirmary (`zone_sgc_infirmary`) - Dr. Janet Fraiser (Single-Level Guarded Medical Review)
- **Participants:** `sg2_mercer` (`vp_mercer`, `portrait_mercer_onbase`), `npc_fraiser` (`vp_fraiser`, `portrait_fraiser`).
- **Beat:** Closed-door pre-deployment medical and psychological review. Dr. Fraiser challenges Mercer on all three hand-picked teammates across a **single-level 4-button `inquiry_hub`** (`ep00_infirmary_hub`: `3` clinical files + `"Defend SG-2's roster"`). Selecting any file routes through a voiced `vp_mercer` (`portrait_mercer_onbase`) question matching the verbatim quoted button label -> Fraiser's response -> 1 unvoiced `"Return to Infirmary medical folders"` click:
  1. **Capt. Simon Hale:** Crisp clinical summary flagging acute symmetry OCD and sensory-overload risk under chaotic gunfire, pairing with Fraiser's instruction to keep tasks tidy and give crisp verbal orders.
  2. **Master Chief Mac Boone:** Guarded clinical red-flag tease holding back the explicit 12-year-old daughter spoiler for mid-Season: notes 20 years of SEAL mileage, 4-hour chronic insomnia logs, elevated physiological stress around confined spaces, and a tendency to treat himself as an expendable shield, advising Mercer to ask Mac why he left the Teams when Mac is ready.
  3. **Dr. Julian "Jules" Sterling:** Humanized assessment noting "museum lungs" and unhardened civilian conditioning alongside Sterling cheerfully lecturing Fraiser on pre-dynastic grammar throughout his blood draw.
- Selecting `"Defend SG-2's roster"` routes through a voiced `vp_mercer` (`portrait_mercer_onbase`) opening defense into Mercer's reactive 3-lane Roster Defense (`player_lanes`: `sardonic`, `diplomatic`, `pragmatic`), where each lane plays Mercer's voiced line matching the verbatim quoted button label -> 1 distinct voiced Fraiser reaction per lane -> 1 unvoiced cross-zone walk click to `zone_sgc_briefing`. Zero flags emitted.

### Beat 3: Briefing Room (`zone_sgc_briefing`) - 2-Level 4-Speaker Newcomer Seminar (8 of 9 SG Leaders)
- **Participants:** `sg2_mercer` (`portrait_mercer_onbase`), `sg2_hale` (`portrait_hale_onbase`), `sg2_boone` (`portrait_boone_onbase`), `sg2_sterling` (`portrait_sterling_onbase`), `npc_hammond` (`portrait_hammond`), plus 7 silent ambient SG team leaders.
- **Beat:** With SG-1 off-world, SG-2 sits together as a four-man squad for the first time alongside 7 silent SG leaders. Hammond opens the briefing (`ep00_briefing_seminar_open`) and opens the **2-level 4-speaker Newcomer Seminar** (`ep00_briefing_seminar_hub`, strictly **`<= 5` choices per node**):
  - **Main Seminar Table (`ep00_briefing_seminar_hub`, `5` choices):**
    - Selecting any of the 4 speakers plays **Mercer's voiced handoff** (`vp_mercer`, `portrait_mercer_onbase`, matching the verbatim quoted button label), a rewritten **2-line speaker & specialty intro**, and opens that speaker's **4-choice sub-hub** (`3` de-duplicated newcomer sub-topics + `1` unvoiced `"Return to main Seminar topics"` click). Inside each sub-hub, selecting any sub-topic plays Mercer's voiced question (`vp_mercer`, `portrait_mercer_onbase`, matching the verbatim quoted button label) -> the speaker's answer -> 1 unvoiced navigation click back to that speaker's sub-hub:
    1. **Capt. Simon Hale (`sg2_hale`, `portrait_hale_onbase`):** *Stargate & Wormhole Operations* (`backdrop_portrait_sgc_briefing_podium`) - 2-line intro on the superconducting `Naquadah` ring -> sub-hub (`ep00_briefing_hale_hub`):
       - **Sub-Topic 1:** One-way matter transit (incoming wormhole fatal) & 38-minute hard ceiling + two-way radio.
       - **Sub-Topic 2:** 7-symbol `DHD` constellations + Point of Origin vs. SGC dialing supercomputer.
       - **Sub-Topic 3:** Unmanned `MALP` rovers, titanium `Iris`, and encrypted wrist `GDO` beacons.
       - **Choice 4:** `"Return to main Seminar topics"` (unvoiced navigation -> `ep00_briefing_seminar_hub`).
    2. **Master Chief Mac Boone (`sg2_boone`, `portrait_boone_onbase`):** *Jaffa Biology, Chulak Arsenal & Field Tactics* (`backdrop_portrait_sgc_briefing_podium`) - 2-line intro on `Jaffa` shock armies & `Teal'c` debrief -> sub-hub (`ep00_briefing_boone_hub`):
       - **Sub-Topic 1:** `Jaffa` biology, abdominal larval pouches granting healing/strength, and gold-branded `First Primes`.
       - **Sub-Topic 2:** Early Chulak arsenal (`Ma'tok` plasma staves built for terror over rifle sights + twin-cannon winged `Death Gliders` from the Chulak ridge [`S01E02`]).
       - **Sub-Topic 3:** Folding Serpent helmets (restricted peripheral vision), cracking scale plates with steel-core carbine bursts, and flanking/covering scholars.
       - **Choice 4:** `"Return to main Seminar topics"` (unvoiced navigation -> `ep00_briefing_seminar_hub`).
    3. **Dr. Julian "Jules" Sterling (`sg2_sterling`, `portrait_sterling_onbase`):** *Ancient History, The Goa'uld & The Cartouche* (`backdrop_portrait_sgc_briefing_podium`, strictly zero overlap with Hammond's recent SGC raid) - 2-line intro on `Goa'uld` dialects descending from Earth's dead languages -> sub-hub (`ep00_briefing_sterling_hub`):
       - **Sub-Topic 1:** Parasitic `System Lords`, snake-like host possession, longevity devices, and scavenging older alien relics rather than inventing all their own science.
       - **Sub-Topic 2:** Earth (`Tau'ri`) Giza uprising & `Ra`'s overthrow above `Abydos` leaving a violent System Lord power vacuum.
       - **Sub-Topic 3:** `Daniel Jackson`'s `Abydos` Cartouche (hundreds of stellar-drift-corrected gate coordinates populated by transplanted human cultures).
       - **Choice 4:** `"Return to main Seminar topics"` (unvoiced navigation -> `ep00_briefing_seminar_hub`).
    4. **Maj. Gen. George Hammond (`npc_hammond`, `portrait_hammond`):** *SGC Reactivation, Apophis & Containment* (`backdrop_portrait_sgc_briefing_head`) - 2-line intro on pulling the tarp off the Stargate 3 weeks ago & standing up 9 four-person SG teams -> sub-hub (`ep00_briefing_hammond_hub`):
       - **Sub-Topic 1:** `Apophis`'s Gate Room raid, `Abydos` abductions (`Sha're` & `Skaara`), and `Col. O'Neill`'s `SG-1` escaping `Chulak` with defecting First Prime `Teal'c`.
       - **Sub-Topic 2:** Full *The Enemy Within* context on **Major Charles Kawalsky** (original `SG-2` CO infected in the neck by an infant `Goa'uld` on `Chulak`, blackouts, death in surgery, disbanding original `SG-2`, and mandatory post-mission quarantine).
       - **Sub-Topic 3:** Earth's strategic vulnerability & the SG mandate (securing **Alien Artifacts** for Earth defense and forging **Off-World Alliances** under strict `ROE`).
       - **Choice 4:** `"Return to main Seminar topics"` (unvoiced navigation -> `ep00_briefing_seminar_hub`).
    5. **`"Proceed to Deployment Orders"` (Choice 5, Skippable Anytime):** Plays Mercer's voiced baseline sign-off (`vp_mercer`, `portrait_mercer_onbase`) skipping straight to Hammond's routine **Abydos** orientation orders (`ep00_briefing_orders`), followed by a crisp voiced Mercer acknowledgment (`ep00_briefing_orders_reply`, `portrait_mercer_onbase`, no duplicate 3-lane menu; zero Abydos threat spoilers) and unvoiced transition into Beat 4.

### Beat 4: Continuous 2D Private Hammond 1-on-1 & Observation Window Cold-Open (`zone_sgc_briefing` -> `trig_ep00_observation_finale`)
- **Participants:** `sg2_mercer` (`vp_mercer`, `portrait_mercer_onbase`), `npc_hammond` (`vp_hammond`, `portrait_hammond`).
- **Beat:** Flowing seamlessly in 2D inside `zone_sgc_briefing` without an Arma 3 walk gap (same `zoneId`), Hammond dismisses the other 7 team leaders and SG-2's specialists to speak privately with Mercer. He addresses disbanding Kawalsky's former SG-2, Mercer's Khafji CSAR extraction reprimand, watching Washington oversight, and Fraiser's quiet sign-off. Stepping to the Observation Window as the Stargate spins up below for a scheduled check-in/probe test, they trade a final reactive 3-lane quip (`sardonic`, `diplomatic`, `pragmatic`, each routed via voiced `vp_mercer` `portrait_mercer_onbase` matching the verbatim quoted button label) + 1 distinct voiced Hammond reply line per lane.
- **Cold-Open Commit:** Terminal node `ep00_observation_finale_commit` triggers `trig_ep00_observation_finale` (`commitTrigger: 'prologue_cold_open'`), transitioning directly into the `16:9` 2D Observation Window zoom (`backdrop_scene_sgc_observation_finale`) and launching `intro_s01_sterling.mp4` (`B-006` shippable stand-in for `B-014`).

---

## 4. Episode 0 Decision Graph

```mermaid
flowchart TD
    START["Spawn: zone_sgc_elevator (Hammond sgc_intercom PA, Unvoiced 1-Click Exit)"] -->|"Cross-Zone Walk to Armory"| ARMORY["Beat 1A: zone_sgc_armory (Boone onbase, Chulak Gear & Past-Tense Davis Fitting)"]
    ARMORY --> ARMORY_LANES{"Mercer 3-Lane Roleplay (Voiced vp_mercer onbase)"}
    ARMORY_LANES -->|"sardonic / diplomatic / pragmatic"| ARMORY_REACT["Boone Voiced Reaction (portrait_boone_onbase)"]
    ARMORY_REACT -->|"Unvoiced Walk to Control Room"| CTRL["Beat 1B: zone_sgc_controlroom (Sterling onbase, Cartouche & Pen Nib)"]
    CTRL --> CTRL_LANES{"Mercer 3-Lane Roleplay (Voiced vp_mercer onbase)"}
    CTRL_LANES -->|"sardonic / diplomatic / pragmatic"| CTRL_REACT["Sterling Voiced Reaction (portrait_sterling_onbase)"]
    CTRL_REACT -->|"Unvoiced 3D Gate Room Walk"| MALP["Beat 1C: zone_sgc_malpbay (Hale onbase, 12Hz MALP)"]
    MALP --> MALP_LANES{"Mercer 3-Lane Roleplay (Voiced vp_mercer onbase)"}
    MALP_LANES -->|"sardonic / diplomatic / pragmatic"| MALP_REACT["Hale Voiced Reaction (portrait_hale_onbase)"]
    MALP_REACT -->|"Unvoiced Walk to Infirmary"| INF["Beat 2: zone_sgc_infirmary (Fraiser Guarded Review)"]
    INF --> INF_HUB{"Single-Level 4-Button inquiry_hub"}
    INF_HUB -->|"Voiced Mercer Q: Hale (Symmetry / Overload)"| INF_HALE["Fraiser File 1 -> Unvoiced Return"]
    INF_HUB -->|"Voiced Mercer Q: Boone (SEAL Mileage / Red Flags)"| INF_BOONE["Fraiser File 2 (No Daughter Spoiler) -> Unvoiced Return"]
    INF_HUB -->|"Voiced Mercer Q: Sterling (Museum Lungs / Grammar)"| INF_STER["Fraiser File 3 -> Unvoiced Return"]
    INF_HALE --> INF_HUB
    INF_BOONE --> INF_HUB
    INF_STER --> INF_HUB
    INF_HUB -->|"Voiced Mercer: Defend SG-2's Roster"| INF_DEF{"Mercer 3-Lane Roster Defense (Voiced vp_mercer onbase)"}
    INF_DEF -->|"sardonic / diplomatic / pragmatic"| INF_REACT["Fraiser Voiced Reaction (1 Line per Lane)"]
    INF_REACT -->|"Unvoiced Walk to Briefing Room"| BRIEF["Beat 3: zone_sgc_briefing (8-Leader Seminar Open)"]
    BRIEF --> SEM_HUB{"ep00_briefing_seminar_hub (5 Choices, Skippable)"}
    SEM_HUB -->|"1. Voiced Mercer Handoff: Hale"| HALE_INTRO["Hale Podium 2-Line Naquadah Intro"]
    HALE_INTRO --> HALE_HUB{"Hale Sub-Hub (4 Choices)"}
    HALE_HUB -->|"3 Sub-Topics (Voiced Mercer Q -> Hale Reply -> Unvoiced Return)"| HALE_HUB
    HALE_HUB -->|"4. Unvoiced Return to Main Seminar"| SEM_HUB
    SEM_HUB -->|"2. Voiced Mercer Handoff: Boone"| BOONE_INTRO["Boone Podium 2-Line Jaffa Intro"]
    BOONE_INTRO --> BOONE_HUB{"Boone Sub-Hub (4 Choices)"}
    BOONE_HUB -->|"3 Sub-Topics (Ma'tok, Death Gliders, Scale Armor)"| BOONE_HUB
    BOONE_HUB -->|"4. Unvoiced Return to Main Seminar"| SEM_HUB
    SEM_HUB -->|"3. Voiced Mercer Handoff: Sterling"| STER_INTRO["Sterling Podium 2-Line Goa'uld Linguistics Intro"]
    STER_INTRO --> STER_HUB{"Sterling Sub-Hub (4 Choices)"}
    STER_HUB -->|"3 Sub-Topics (System Lords, Ra/Tau'ri, Cartouche)"| STER_HUB
    STER_HUB -->|"4. Unvoiced Return to Main Seminar"| SEM_HUB
    SEM_HUB -->|"4. Voiced Mercer Handoff: Hammond"| HAM_INTRO["Hammond Head 2-Line Reactivation Intro"]
    HAM_INTRO --> HAM_HUB{"Hammond Sub-Hub (4 Choices)"}
    HAM_HUB -->|"3 Sub-Topics (Apophis/Teal'c, Kawalsky, SG Mandate)"| HAM_HUB
    HAM_HUB -->|"4. Unvoiced Return to Main Seminar"| SEM_HUB
    SEM_HUB -->|"5. Proceed to Deployment Orders (Voiced Mercer)"| ORDERS["Hammond Abydos Orders -> Voiced Mercer Ack"]
    ORDERS -->|"Continuous 2D (Same zoneId)"| PRIV["Beat 4: zone_sgc_briefing Private Hammond 1-on-1 (Khafji & Oversight)"]
    PRIV -->|"Continuous 2D"| OBS["Observation Window: Stargate Spins Up Below"]
    OBS --> OBS_LANES{"Mercer Final 3-Lane Quip (Voiced vp_mercer onbase)"}
    OBS_LANES -->|"sardonic / diplomatic / pragmatic"| OBS_REPLY["Hammond Voiced 1-Line Reply per Lane"]
    OBS_REPLY --> COMMIT["ep00_observation_finale_commit -> trig_ep00_observation_finale"]
    COMMIT --> VIDEO["prologue_cold_open: backdrop_scene_sgc_observation_finale -> intro_s01_sterling.mp4"]
```

### Multi-Line Playback & Cross-Zone Walk Boundary Contract (`ADR-0011`)
- **Multi-Line Sequential Playback:** Multi-line `DialogueNodeSpec.lines[0..n-1]` play/step sequentially in order (honoring per-line `ttsCacheKey`, `audioEffect`, `pacingMode`, and optional `backdropId`/`backdropFlip`) before `choices[]` activate.
- **Cross-Zone 3D Walk Boundary (`currentNode.zoneId !== nextNode.zoneId`):** Any choice edge crossing zones (`zone_sgc_elevator` -> `zone_sgc_armory` -> `zone_sgc_controlroom` -> 3D `Gate Room` walk -> `zone_sgc_malpbay` -> `zone_sgc_infirmary` -> `zone_sgc_briefing`) closes 2D **Portrait Dialogue** and sets the 3D HUD objective waypoint to `nextNode.zoneId`. Same-`zoneId` edges (including all `inquiry_hub` / sub-hub loops, voiced `vp_mercer` player choice nodes, `player_lanes` reactions, and the Beat 3 -> Beat 4 handoff inside `zone_sgc_briefing`) continue seamlessly in 2D.

---

## 5. Prologue State & Consequence-Free RPG Rule

Per [`ADR-0003`](../adr/0003-staged-episode-state-and-debrief-commit.md) and [`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md), Episode 0 is a strictly non-combat, consequence-free character and Stargate lore introduction:
- **`worldStateFlags: {}` (`0` Flags Emitted):** No **World State Flags**, **SGC Research Unlocks**, or **Off-World Alliances** are staged or committed during `ep00`.
- **`recapSelector.questions: []`:** Because `ep00` emits zero flags, Episode 1 (`ep01`) launches directly without a pre-game **Recap Selector** quiz. Persistent **Season Dossier** mutations begin in `ep01`, and **Recap Selector** quizzes begin in `ep02+`.
- **Zero Artificial Bottlenecks:** `ep00` contains zero `specialist_bottleneck` / **Brute-Force Fallback** nodes; SG-2's first field **Specialist Interjection** occurs in Episode 1 Act 1 on Abydos.
