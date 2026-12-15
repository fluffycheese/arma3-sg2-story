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

| Category | Entity ID | Role / Placement | Voice Profile / Notes |
|---|---|---|---|
| **Units** | `sg2_mercer` | Major Callum "Cal" Mercer (Player, SG-2 Leader) | `vp_mercer` (Spawns at `zone_sgc_elevator`; joins squad table in `zone_sgc_briefing`) |
| **Units** | `sg2_boone` | Master Chief Marcus "Mac" Boone (Heavy Tactical & Recon) | `vp_boone` (Beat 1A in `zone_sgc_armory` -> Briefing Table) |
| **Units** | `sg2_sterling` | Dr. Julian "Jules" Sterling (Slot 4 Linguist) | `vp_sterling` (Beat 1B in `zone_sgc_controlroom` -> Briefing Table) |
| **Units** | `sg2_hale` | Capt. Simon Hale (Combat Engineer) | `vp_hale` (Beat 1C in `zone_sgc_malpbay` -> Briefing Table) |
| **Units** | `npc_fraiser` | Dr. Janet Fraiser (SGC Chief Medical Officer) | `vp_fraiser` (Beat 2 in `zone_sgc_infirmary`) |
| **Units** | `npc_hammond` | Maj. Gen. George S. Hammond (SGC Commander) | `vp_hammond` (`sgc_intercom` PA at spawn; Beats 3 & 4 in `zone_sgc_briefing`) |
| **Zones** | `zone_sgc_elevator` | Spawn: Level 28 Elevator Landing | Mercer arrives unescorted and hears Hammond's `sgc_intercom` summons |
| **Zones** | `zone_sgc_armory` | Beat 1A: SGC Armory | Boone habitat scene (captured Chulak gear & Teal'c interview) |
| **Zones** | `zone_sgc_controlroom` | Beat 1B: SGC Control Room | Sterling habitat scene (Cartouche vs. 39 Gate glyphs, Tuesday lunch tie) |
| **Zones** | `zone_sgc_malpbay` | Beat 1C: MALP Maintenance Bay | Hale habitat scene (12-Hertz MALP zeroing; reached via 3D Gate Room walk) |
| **Zones** | `zone_sgc_infirmary` | Beat 2: SGC Infirmary | Closed-door Fraiser medical/psych review of all three hand-picked teammates |
| **Zones** | `zone_sgc_briefing` | Beats 3 & 4: SGC Briefing Room | 8-Commander Seminar (`inquiry_hub`) + continuous 2D Hammond 1-on-1 |
| **Triggers** | `trig_ep00_observation_finale` | Briefing Room Observation Window Trigger | Fires on `ep00_observation_finale_commit` inside `zone_sgc_briefing` -> 2D zoom (`backdrop_scene_sgc_observation_finale`) into `intro_s01_sterling.mp4` |

- **Ambient Briefing Presence:** 7 silent ambient SG team leaders sit around the Briefing Table in `zone_sgc_briefing` (representing the remaining authorized SG teams alongside SG-2 while SG-1 is off-world).
- **3D `Gate Room` Walkthrough:** Between `zone_sgc_controlroom` and `zone_sgc_malpbay`, Mercer walks unescorted across the 3D `Gate Room` floor past the dormant Stargate (architectural traversal only, zero passive cutscene lock).

---

## 3. Scene-by-Scene Narrative Breakdown

Streamlined **`5 Reactive Lanes + 2 Distinct Hubs`** pacing architecture ([`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md)): every `player_lanes` choice triggers distinct voiced NPC reactivity (zero silent convergence), solo traversal menus and Beat 1 mini-`inquiry_hub`s are eliminated, and each lore topic has one primary `inquiry_hub` owner.

### Spawn: Level 28 Elevator (`zone_sgc_elevator`) - Unescorted Morning PA Summons
- **Participants:** `sg2_mercer` (`vp_mercer`), `npc_hammond` (`vp_hammond`, `audioEffect: 'sgc_intercom'`).
- **Beat:** As a former Cheyenne Mountain security officer, Major Mercer needs no NCO escort. Stepping off the Level 28 elevator, he hears General Hammond deliver a 2-line `sgc_intercom` PA summons ordering SG-2's final morning readiness check-ins ahead of the 0800 All-SG-Leaders Briefing, followed by an immediate 1-click exit to walk to the Armory (zero solo self-talk `player_lanes` menu).

### Beat 1A: Armory (`zone_sgc_armory`) - Master Chief Mac Boone
- **Participants:** `sg2_mercer` (`vp_mercer`), `sg2_boone` (`vp_boone`).
- **Beat:** Brisk ~35-second habitat check-in. Boone strips and inspects captured Chulak Jaffa staff weapons and armor following two weeks of live-fire range tests and his personal **Teal'c** doctrine interview, warning Mercer with dry gallows humor that their civilian linguist showed up wearing an SGC tactical vest over tweed and packing three Waterman fountain pens like field hardware (2-3 line intro -> 1 consequence-free 3-lane `player_lanes` choice [`sardonic`, `diplomatic`, `pragmatic`] -> 1 distinct voiced in-character Boone reaction -> 1-click cross-zone walk to `zone_sgc_controlroom`; zero mini-`inquiry_hub`).

### Beat 1B: Control Room (`zone_sgc_controlroom`) - Dr. Julian "Jules" Sterling
- **Participants:** `sg2_mercer` (`vp_mercer`), `sg2_sterling` (`vp_sterling`).
- **Beat:** Brisk ~35-second habitat check-in overlooking the dormant Stargate. Sterling matches Daniel Jackson's Abydos Cartouche rubbings against the Stargate's 39 glyphs while nursing a bent Waterman fountain pen nib, planting his warm Tuesday lunch friendship with **Capt. Simon Hale** and the dry *"leave breadcrumbs we can read"* callback (2-3 line intro -> 1 consequence-free 3-lane `player_lanes` choice [`sardonic`, `diplomatic`, `pragmatic`] -> 1 distinct voiced in-character Sterling reaction -> 1-click cross-zone walk through the 3D `Gate Room` to `zone_sgc_malpbay`; zero mini-`inquiry_hub`).

### Beat 1C: 3D `Gate Room` Walkthrough -> MALP Maintenance Bay (`zone_sgc_malpbay`) - Capt. Simon Hale
- **Participants:** `sg2_mercer` (`vp_mercer`), `sg2_hale` (`vp_hale`).
- **Beat:** Mercer walks unescorted across the 3D `Gate Room` floor into the MALP Maintenance Bay for a brisk ~35-second habitat check-in, finding Hale zeroing a 12-Hertz MALP sensor asymmetry and correcting Mercer's rough estimate to *"one hundred and fourteen seconds"* (2-3 line intro -> 1 consequence-free 3-lane `player_lanes` choice [`sardonic`, `diplomatic`, `pragmatic`] -> 1 distinct voiced in-character Hale reaction -> 1-click cross-zone walk to `zone_sgc_infirmary`; zero mini-`inquiry_hub`). Hale's optional **MALP** and **GDO** Iris lore moves cleanly into the single Seminar `inquiry_hub` in Beat 3 so zero exposition is duplicated.

### Beat 2: Infirmary (`zone_sgc_infirmary`) - Dr. Janet Fraiser
- **Participants:** `sg2_mercer` (`vp_mercer`), `npc_fraiser` (`vp_fraiser`).
- **Beat:** Closed-door pre-deployment medical and psychological review. Dr. Fraiser challenges Mercer on all three hand-picked teammates across a **3-file clinical/psych `inquiry_hub`** (looping cleanly):
  - **Hale:** acute symmetry OCD and sensory-overload risk under chaotic gunfire.
  - **Boone:** bereavement insomnia and captive-pen / endangered-youth PTSD triggers.
  - **Sterling:** unhardened civilian conditioning and zero combat instincts.
- Exiting the files leads to Mercer's reactive 3-lane Roster Defense (`player_lanes`: `sardonic`, `diplomatic`, `pragmatic`) -> 1 distinct voiced Fraiser reaction per lane -> 1-click cross-zone walk to `zone_sgc_briefing`. Zero flags emitted.

### Beat 3: Briefing Room (`zone_sgc_briefing`) - All-SG-Leaders Orientation Seminar (8 of 9 SG Leaders)
- **Participants:** `sg2_mercer`, `sg2_hale`, `sg2_boone`, `sg2_sterling`, `npc_hammond` (plus 7 silent ambient SG team leaders).
- **Beat:** With SG-1 off-world, SG-2 sits together as a four-man squad for the first time alongside 7 other silent SG leaders. Features the Episode's **single 4-topic franchise-lore `inquiry_hub`** (with Hale, Boone, and Sterling presenting from the opposite Briefing Room presentation screen & spiral-staircase end `backdrop_portrait_sgc_briefing_podium`, skippable immediately in 1 click by returning *SG-1* fans with zero penalty):
  1. **Hale (`sg2_hale`):** Wormhole physics, the 38-minute open window, **MALP** telemetry, and **GDO** Iris authentication.
  2. **Boone (`sg2_boone`):** Early-Season-1 Chulak arsenal (`Ma'tok` staff weapons, Jaffa stun/shock grenades, scale armor live-fire findings), larval symbiote pouches, and **Teal'c** tactical doctrine.
  3. **Sterling (`sg2_sterling`):** System Lords, Ra's fall on Abydos, and Daniel Jackson's Abydos Cartouche.
  4. **Hammond (`npc_hammond`):** Major Kawalsky's loss after *The Enemy Within* and symbiote containment protocols.
- Hammond closes the seminar by announcing routine off-world orientation on **Abydos** with **SG-2** deploying first -> crisp 1-click voiced Mercer acknowledgment (`narrative`, no duplicate 3-lane menu in the same scene; zero Abydos threat spoilers).

### Beat 4: Continuous 2D Private Hammond 1-on-1 & Observation Window Cold-Open (`zone_sgc_briefing` -> `trig_ep00_observation_finale`)
- **Participants:** `sg2_mercer` (`vp_mercer`), `npc_hammond` (`vp_hammond`).
- **Beat:** Flowing seamlessly in 2D inside `zone_sgc_briefing` without an Arma 3 walk gap (same `zoneId`), Hammond dismisses the other 7 team leaders and SG-2's specialists to speak privately with Mercer. He addresses disbanding Kawalsky's former SG-2, Mercer's Khafji CSAR extraction reprimand, watching Washington oversight, and Fraiser's quiet sign-off. Stepping to the Observation Window as the Stargate spins up below for a scheduled check-in/probe test, they trade a final reactive 3-lane quip (`sardonic`, `diplomatic`, `pragmatic`) + 1 distinct voiced Hammond reply line per lane.
- **Cold-Open Commit:** Terminal node `ep00_observation_finale_commit` triggers `trig_ep00_observation_finale` (`commitTrigger: 'prologue_cold_open'`), transitioning directly into the `16:9` 2D Observation Window zoom (`backdrop_scene_sgc_observation_finale`) and launching `intro_s01_sterling.mp4` (`B-006` shippable stand-in for `B-014`).

---

## 4. Episode 0 Decision Graph

```mermaid
flowchart TD
    START["Spawn: zone_sgc_elevator (Hammond 2-Line sgc_intercom PA, 1-Click Exit)"] -->|"Cross-Zone Walk to Armory"| ARMORY["Beat 1A: zone_sgc_armory (Boone 3-Line Range & Tweed Intro)"]
    ARMORY --> ARMORY_LANES{"Mercer 3-Lane Roleplay (Boone)"}
    ARMORY_LANES -->|"sardonic / diplomatic / pragmatic"| ARMORY_REACT["Boone Voiced In-Character Reaction (1 Line per Lane)"]
    ARMORY_REACT -->|"Cross-Zone Walk to Control Room"| CTRL["Beat 1B: zone_sgc_controlroom (Sterling Cartouche & Nib Intro)"]
    CTRL --> CTRL_LANES{"Mercer 3-Lane Roleplay (Sterling)"}
    CTRL_LANES -->|"sardonic / diplomatic / pragmatic"| CTRL_REACT["Sterling Voiced In-Character Reaction (1 Line per Lane)"]
    CTRL_REACT -->|"Cross-Zone 3D Gate Room Walk"| MALP["Beat 1C: zone_sgc_malpbay (Hale 12Hz MALP Intro)"]
    MALP --> MALP_LANES{"Mercer 3-Lane Roleplay (Hale)"}
    MALP_LANES -->|"sardonic / diplomatic / pragmatic"| MALP_REACT["Hale Voiced In-Character Reaction (1 Line per Lane)"]
    MALP_REACT -->|"Cross-Zone Walk to Infirmary"| INF["Beat 2: zone_sgc_infirmary (Fraiser Closed-Door Review)"]
    INF --> INF_HUB{"3-File Clinical/Psych inquiry_hub"}
    INF_HUB -->|"File 1: Hale (Symmetry / Overload)"| INF_HUB
    INF_HUB -->|"File 2: Boone (Insomnia / Triggers)"| INF_HUB
    INF_HUB -->|"File 3: Sterling (Civilian Readiness)"| INF_HUB
    INF_HUB -->|"Defend Roster"| INF_DEF{"Mercer 3-Lane Roster Defense"}
    INF_DEF -->|"sardonic / diplomatic / pragmatic"| INF_REACT["Fraiser Voiced Reaction (1 Line per Lane)"]
    INF_REACT -->|"Cross-Zone Walk to Briefing Room"| BRIEF["Beat 3: zone_sgc_briefing (8-Leader Seminar)"]
    BRIEF --> HUB{"Single 4-Topic Franchise-Lore inquiry_hub (Podium View, 1-Click Skip)"}
    HUB -->|"Topic 1: Hale (Wormhole / MALP / GDO)"| HUB
    HUB -->|"Topic 2: Boone (Ma'tok / Shock Grenades / Teal'c)"| HUB
    HUB -->|"Topic 3: Sterling (System Lords / Cartouche)"| HUB
    HUB -->|"Topic 4: Hammond (Kawalsky / Symbiotes)"| HUB
    HUB -->|"Proceed to Orders"| ORDERS["Hammond Abydos Orders -> 1-Click Voiced Mercer Ack (narrative)"]
    ORDERS -->|"Continuous 2D (Same zoneId)"| PRIV["Beat 4: zone_sgc_briefing Private Hammond 1-on-1 (Khafji & Oversight)"]
    PRIV -->|"Continuous 2D"| OBS["Observation Window: Stargate Spins Up Below"]
    OBS --> OBS_LANES{"Mercer Final 3-Lane Quip"}
    OBS_LANES -->|"sardonic / diplomatic / pragmatic"| OBS_REPLY["Hammond Voiced 1-Line Reply per Lane"]
    OBS_REPLY --> COMMIT["ep00_observation_finale_commit -> trig_ep00_observation_finale"]
    COMMIT --> VIDEO["prologue_cold_open: backdrop_scene_sgc_observation_finale -> intro_s01_sterling.mp4"]
```

### Multi-Line Playback & Cross-Zone Walk Boundary Contract (`ADR-0011`)
- **Multi-Line Sequential Playback:** Multi-line `DialogueNodeSpec.lines[0..n-1]` play/step sequentially in order (honoring per-line `ttsCacheKey`, `audioEffect`, `pacingMode`, and optional `backdropId`/`backdropFlip`) before `choices[]` activate.
- **Cross-Zone 3D Walk Boundary (`currentNode.zoneId !== nextNode.zoneId`):** Any choice edge crossing zones (`zone_sgc_elevator` -> `zone_sgc_armory` -> `zone_sgc_controlroom` -> 3D `Gate Room` walk -> `zone_sgc_malpbay` -> `zone_sgc_infirmary` -> `zone_sgc_briefing`) closes 2D **Portrait Dialogue** and sets the 3D HUD objective waypoint to `nextNode.zoneId`. Same-`zoneId` edges (including all `inquiry_hub` loops, `player_lanes` reactions, and the Beat 3 -> Beat 4 handoff inside `zone_sgc_briefing`) continue seamlessly in 2D.

---

## 5. Prologue State & Consequence-Free RPG Rule

Per [`ADR-0003`](../adr/0003-staged-episode-state-and-debrief-commit.md) and [`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md), Episode 0 is a strictly non-combat, consequence-free character and Stargate lore introduction:
- **`worldStateFlags: {}` (`0` Flags Emitted):** No **World State Flags**, **SGC Research Unlocks**, or **Off-World Alliances** are staged or committed during `ep00`.
- **`recapSelector.questions: []`:** Because `ep00` emits zero flags, Episode 1 (`ep01`) launches directly without a pre-game **Recap Selector** quiz. Persistent **Season Dossier** mutations begin in `ep01`, and **Recap Selector** quizzes begin in `ep02+`.
- **Zero Artificial Bottlenecks:** `ep00` contains zero `specialist_bottleneck` / **Brute-Force Fallback** nodes; SG-2's first field **Specialist Interjection** occurs in Episode 1 Act 1 on Abydos.
