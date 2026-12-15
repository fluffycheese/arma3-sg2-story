# Episode 0 Storyboard & Wiring Specification: "Prologue: The Second Chance"

> **Episode ID:** `ep00` | **Title:** `Prologue: The Second Chance` | **Location:** **SGC Hub** (Cheyenne Mountain) -> Outbound **Gate Transit** to Abydos

---

## 1. Canon Timeline Anchor

Set roughly two to three weeks after *Stargate SG-1* Season 1 Episode 3 (*The Enemy Within*):
- Major Kawalsky is dead, leaving SG-2 leaderless.
- SG-1 has returned from Abydos with Daniel Jackson's Cartouche, revealing hundreds of Stargate addresses.
- Under General Hammond's canonical *Children of the Gods* directive establishing **4-person SG teams**, Major General George S. Hammond reassigns reprimanded USAF CSAR officer **Major Callum "Cal" Mercer** to rebuild SG-2 for an immediate survey deployment to Abydos alongside **Capt. Simon Hale**, **Master Chief Marcus "Mac" Boone**, and civilian Near-Eastern philologist **Dr. Julian "Jules" Sterling**.

---

## 2. Required Thin Spatial Map (`mission.sqm`) Entity IDs

All entity identifiers below MUST exist verbatim in the Episode 0 **Thin Spatial Map** (`mission.sqm`) consumed by `../arma3-sg2-mod`:

| Category | Entity ID | Role / Placement | Voice Profile / Notes |
|---|---|---|---|
| **Units** | `sg2_mercer` | Major Callum "Cal" Mercer (Player, SG-2 Leader) | `vp_mercer` (Starts in Briefing Room) |
| **Units** | `sg2_sterling` | Dr. Julian "Jules" Sterling (Slot 4 Linguist) | `vp_sterling` (Briefing Room -> joins formation) |
| **Units** | `sg2_hale` | Capt. Simon Hale (Combat Engineer) | `vp_hale` (Starts in Armory -> joins formation) |
| **Units** | `sg2_boone` | Master Chief Marcus "Mac" Boone (Heavy Recon) | `vp_boone` (Starts in Armory -> joins formation) |
| **Units** | `npc_hammond` | Maj. Gen. George S. Hammond (SGC Commander) | `vp_hammond` (Stationed in Briefing Room) |
| **Units** | `npc_fraiser` | Dr. Janet Fraiser (SGC Chief Medical Officer) | `vp_fraiser` (Stationed in Infirmary) |
| **Zones** | `zone_sgc_briefing` | Stop 1: SGC Briefing Room | Orders, Jules introduction & Cartouche review |
| **Zones** | `zone_sgc_infirmary` | Stop 2A: SGC Infirmary | Pre-deployment clearance & Boone recall briefing |
| **Zones** | `zone_sgc_armory` | Stop 2B: SGC Armory | Gear prep & attaches Hale + Boone (`nearby`) |
| **Zones** | `zone_sgc_gateroom` | Stop 3: SGC Gate Room & Embarkation Ramp | Final specialist check / Brute-Force Fallback |
| **Triggers** | `trig_gate_transit_abydos` | Active Stargate Event Horizon | Outbound **Gate Transit** & `ep00` **Season Dossier** commit |

---

## 3. Scene-by-Scene Narrative Breakdown

### Stop 1: Briefing Room (`zone_sgc_briefing`) - Orders & Academic Friction
- **Participants:** `sg2_mercer` (`vp_mercer`), `npc_hammond` (`vp_hammond`), `sg2_sterling` (`vp_sterling`).
- **Beat 1 (Command Second Chance):** General Hammond addresses Mercer's Khafji CSAR reprimand and sets strict operational accountability for SG-2's deployment to Abydos.
- **Beat 2 (Three-Lane Command Stance):** Player responds to Hammond across three lanes:
  - `sardonic`: Dry O'Neill-style understatement about Pentagon brass and babysitting scholars.
  - `diplomatic`: Respectful acknowledgment of Hammond's trust and commitment to crew accountability.
  - `pragmatic`: Crisp tactical confirmation of ROE, containment, and return **GDO** windows.
  - Emits `flag_ep0_command_stance`.
- **Beat 3 (Jules Sterling's First Specialist Interjection):** Dr. Jules Sterling enters in tweed under an ill-fitting tactical vest. When conscious and nearby (`sg2_sterling`), he interjects on Daniel Jackson's Abydos Cartouche rubbings, spotting non-Ra astronomical drift annotations (`flag_ep0_cartouche_notes`).

### Stop 2A: Infirmary (`zone_sgc_infirmary`) - Medical Clearance & Boone's Recall
- **Participants:** `sg2_mercer` (`vp_mercer`), `npc_fraiser` (`vp_fraiser`).
- **Beat 1 (Fit-for-Duty Sign-Off):** Dr. Janet Fraiser clears Mercer, Hale, and Sterling for **Gate Transit**, then speaks privately about **Mac Boone** (`sg2_boone`), noting his recent recall, chronic insomnia, and acute sensitivity around captive holding pens.
- **Beat 2 (Three-Lane Response):**
  - `sardonic`: Deflects with dry dark humor while promising not to let Boone wander off alone.
  - `diplomatic`: Commits transparently to keeping Fraiser informed and watching Boone's triggers.
  - `pragmatic`: Requests tactical field thresholds only, keeping medical chatter off squad comms.
  - Emits `flag_ep0_fraiser_boone_trust` (truthful trust vs. command distance).

### Stop 2B: Armory (`zone_sgc_armory`) - Squad Assembly & Formation Attachment
- **Participants:** `sg2_mercer` (`vp_mercer`), `sg2_hale` (`vp_hale`), `sg2_boone` (`vp_boone`), `sg2_sterling` (`vp_sterling`).
- **Beat 1 (Loadout & Voice Contrast):** Capt. Simon Hale (`vp_hale`) methodically aligns C4 blocks and **GDO** frequency crystals while correcting Mercer's timing estimates ("one hundred and fourteen seconds, Major"). Master Chief Mac Boone (`vp_boone`) inspects heavy suppression gear and ribs Jules's three fountain pens.
- **Beat 2 (Formation State Change):** Completing Armory dialogue attaches `sg2_hale` and `sg2_boone` to Mercer's active squad formation (`nearby`), enabling their Gate Room **Specialist Interjections**. (Players who bypass the Armory proceed directly to the Gate Room, triggering the **Brute-Force Fallback**.)

### Stop 3: Gate Room Ramp (`zone_sgc_gateroom` -> `trig_gate_transit_abydos`) - Readiness Bottleneck
- **Participants:** `sg2_mercer`, `sg2_sterling`, plus `sg2_hale` and `sg2_boone` if assembled (`nearby`).
- **Specialist Interjection Path (`hale` + `boone` conscious and `nearby`):**
  - Hale verifies **GDO** Iris carrier harmonics while Boone confirms squad stagger, muzzle discipline, and heavy ammo loadouts.
  - Emits `flag_ep0_armory_calibrated`.
- **Mandatory Brute-Force Fallback Path (Hale/Boone absent or player forces immediate step-off):**
  - Mercer waves off final Armory/ramp specialist calibration and orders SG-2 onto the ramp under hasty standard-issue protocols (`sardonic`, `diplomatic`, or `pragmatic` justification).
  - Emits `flag_ep0_rushed_dispatch`.
- **Outbound Gate Transit Commit:** Entering `trig_gate_transit_abydos` executes seamless **Gate Transit** to Abydos and flushes all staged `ep00` **World State Flags** to `profileNamespace` (**Season Dossier**) per [`ADR-0003`](../adr/0003-staged-episode-state-and-debrief-commit.md).

---

## 4. Episode 0 Decision Graph

```mermaid
flowchart TD
    START["Start Ep 0: SGC Hub (zone_sgc_briefing)"] --> BRIEF["Briefing Room: Hammond & Mercer"]
    BRIEF --> LANE1{"Command Stance Choice"}
    LANE1 -->|"sardonic"| STANCE["Stage flag_ep0_command_stance (sardonic)"]
    LANE1 -->|"diplomatic"| STANCE
    LANE1 -->|"pragmatic"| STANCE
    STANCE --> JULES_INT["Specialist Interjection: Jules Sterling (sg2_sterling nearby)"]
    JULES_INT -->|"Inspects Cartouche Notes"| CART["Stage flag_ep0_cartouche_notes"]
    CART --> HUB_CHOICE{"Explore SGC Hub Stops"}

    HUB_CHOICE -->|"Stop 2A: zone_sgc_infirmary"| INF["Infirmary: Dr. Fraiser on Mac Boone"]
    INF --> FRAISER_LANE{"Three-Lane Response (sardonic / diplomatic / pragmatic)"}
    FRAISER_LANE --> TRUST["Stage flag_ep0_fraiser_boone_trust"]
    TRUST --> HUB_CHOICE

    HUB_CHOICE -->|"Stop 2B: zone_sgc_armory"| ARM["Armory: Hale & Boone Join Formation (nearby)"]
    ARM --> RAMP["Stop 3: Gate Room Ramp (zone_sgc_gateroom)"]
    HUB_CHOICE -->|"Skip Armory Direct to Ramp"| RAMP

    RAMP --> CHECK{"Hale & Boone Conscious and Nearby?"}
    CHECK -->|"Yes (Specialist Interjection)"| SPEC["Hale GDO Sync + Boone Loadout Check"]
    SPEC --> CALIB["Stage flag_ep0_armory_calibrated"]
    CHECK -->|"No or Player Rushes Step-Off (Brute-Force Fallback)"| BRUTE["Mercer Orders Hasty Standard-Issue Step-Off"]
    BRUTE --> RUSH["Stage flag_ep0_rushed_dispatch"]

    CALIB --> TRANSIT["Enter trig_gate_transit_abydos (Outbound Gate Transit to Abydos)"]
    RUSH --> TRANSIT
    TRANSIT --> COMMIT["Commit Staged ep00 Flags to Season Dossier (profileNamespace)"]
```

---

## 5. Episode 0 World State Flag Payoff Table

| Flag ID | Trigger Source | Staging Behavior | Downstream Payoff (Ep 1 & Season 1) |
|---|---|---|---|
| `flag_ep0_cartouche_notes` | Briefing Room (`sg2_sterling` **Specialist Interjection**) | Staged in `missionNamespace`; committed at `trig_gate_transit_abydos` | Expands Jules's Pre-Ra translation insight in Ep 1 Encounter 1 & 3 and aids Ep 2 / Ep 10 Obelisk cipher decoding. |
| `flag_ep0_command_stance` | Briefing Room (Mercer 3-lane choice with `npc_hammond`) | Staged in `missionNamespace`; committed at `trig_gate_transit_abydos` | Tunes Hammond's opening dialogue and Pentagon scrutiny threshold at Ep 1 **Episode Debrief** and Ep 9. |
| `flag_ep0_fraiser_boone_trust` | Infirmary (`npc_fraiser` briefing on `sg2_boone`) | Staged in `missionNamespace`; committed at `trig_gate_transit_abydos` | Alters Fraiser's post-mission medical trust and unlocks an empathy bonus calming Boone's PTSD spike in Ep 5. |
| `flag_ep0_armory_calibrated` | Gate Room (`sg2_hale` + `sg2_boone` **Specialist Interjection**) | Staged in `missionNamespace`; committed at `trig_gate_transit_abydos` | Grants Hale's harmonic bypass bonus on Ep 1's sealed Naquadah lock and prevents early **GDO** telemetry jitter. |
| `flag_ep0_rushed_dispatch` | Gate Room (**Brute-Force Fallback** when Hale/Boone skipped or rushed) | Staged in `missionNamespace`; committed at `trig_gate_transit_abydos` | Triggers Hammond's stricter readiness critique at Ep 1 **Episode Debrief** and denies calibration bonus in Ep 1. |
