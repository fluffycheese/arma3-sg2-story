# Season 1 Narrative Bible & Episode Story Arcs

## 1. Canon Timeline Anchor

Season 1 opens immediately after *Stargate SG-1* Season 1 Episode 3 (*The Enemy Within*). Original SG-2 commander Major Kawalsky is lost, SG-1 has returned from Abydos with Daniel Jackson's Cartouche, and General Hammond has implemented his canonical directive from *Children of the Gods*: deploy **four-person SG teams** through the Stargate.

Hammond quietly assigns reprimanded USAF rescue commander **Major Callum "Cal" Mercer** to lead the rebuilt **SG-2** alongside **Capt. Simon Hale**, **Master Chief Marcus "Mac" Boone**, and civilian philologist **Dr. Julian "Jules" Sterling**.

## 2. Season 1 Antagonist & Canon Finale Tie-In ("4 Motherships -> 2 Motherships")

To deliver high-stakes Season consequences that amplify *Stargate SG-1* TV canon without contradicting a single episode, **SG-2** faces **Lord Khnum**, an ambitious Goa'uld shipwright and fleet-relay architect allied with **Apophis**.

- **The Secret Alliance for Earth's Invasion (*Within the Serpent's Grasp*):** While Apophis and Klorel prepare **2 Ha'tak motherships** for the Season 1 assault on Earth, Lord Khnum has pledged **2 additional Ha'tak motherships** built in a hidden volcanic staging dockyard on **P9X-777**. To synchronize and fuel his two vessels across uncharted sector routes, Khnum is restoring three **Pre-Ra Naquadah Relay Obelisks** mapped inside the Abydos caves and needs an Earth/Abydonian linguist to crack the star-drift ciphers.
- **Why SG-2's "No Man Left Behind" Hunt Saves Earth:** When Khnum abducts **Dr. Julian "Jules" Sterling** in Episode 1 to force him to translate the Obelisks, Mercer's fierce refusal to leave a scientist behind puts SG-2 on Khnum's trail across five planets. By destroying Khnum and sabotaging his 2 motherships in their launch cradles during the Episode 6 Season Finale, **SG-2 secretly cuts Apophis's Earth invasion force from 4 Ha'tak motherships down to 2**, explaining how SG-1 had a fighting chance boarding Apophis and Klorel's two ships in the TV Season 1 Finale.
- **How Player Choices Shape Episode 6:** Because Khnum's two motherships must fall before they launch for Earth, your **SGC Research Unlocks**, **Off-World Alliances**, and **World State Flags** from Episodes 0 to 5 determine **whether SG-2 reaches Khnum's inner sanctum in time to rescue Jules alive and un-implanted** (versus a tragic sacrifice or Goa'uld host dilemma) and which off-world allies survive the final battle.

---

## 3. Episode 0 Teaser Prologue: "Prologue: The Second Chance" (SGC Hub -> Abydos Gate Transit)

**Purpose:** A playable 10 to 15 minute walkable **SGC Hub** onboarding slice set inside Cheyenne Mountain prior to SG-2's first off-world deployment. It introduces all four launch squadmates, teaches **Portrait Dialogue** lanes (`sardonic`, `diplomatic`, `pragmatic`), showcases **Specialist Interjections** alongside a mandatory **Brute-Force Fallback**, and concludes with outbound **Gate Transit** to Abydos that commits staged `ep00` flags to the **Season Dossier**.

1. **Stop 1: Briefing Room (`zone_sgc_briefing`) - Orders & Academic Friction:**
   - **Major General George S. Hammond** (`npc_hammond`, `vp_hammond`) briefs **Major Cal Mercer** (`sg2_mercer`, `vp_mercer`) on the aftermath of Kawalsky's loss, Pentagon scrutiny over Mercer's Khafji reprimand, and the canonical directive authorizing four-person SG teams.
   - **Dr. Julian "Jules" Sterling** (`sg2_sterling`, `vp_sterling`) arrives in tweed with three fountain pens to assume Slot 4, immediately sparking O'Neill-style scientist banter.
   - **Jules's First Specialist Interjection:** While Hammond outlines the Abydos Cartouche survey, Jules examines Daniel Jackson's deep-quarry glyph rubbings and spots pre-Ra astronomical drift markers (`flag_ep0_cartouche_notes`).
   - **Dialogue Choice (Command Stance):** Mercer establishes his leadership tone before Hammond (`sardonic`, `diplomatic`, or `pragmatic`), staging `flag_ep0_command_stance`.
2. **Stop 2A: Infirmary (`zone_sgc_infirmary`) - Medical Clearance & Boone's Recall:**
   - **Dr. Janet Fraiser** (`npc_fraiser`, `vp_fraiser`) completes pre-deployment clearances and privately pulls Mercer aside regarding **Master Chief Mac Boone**'s recent recall, chronic insomnia, and holding-pen PTSD triggers.
   - **Dialogue Choice:** Mercer can commit to watching Boone's back transparently or keep Fraiser at arm's length behind command privacy (`flag_ep0_fraiser_boone_trust`).
3. **Stop 2B: Armory (`zone_sgc_armory`) - Squad Assembly & Formation Attachment:**
   - **Capt. Simon Hale** (`sg2_hale`, `vp_hale`) is geometrically calibrating shaped charges and **GDO** transmitters while **Master Chief Mac Boone** (`sg2_boone`, `vp_boone`) inspects heavy suppression kits and gripes about babysitting another civilian academic.
   - Talking through loadout prep attaches Hale and Boone into Mercer's active formation (`nearby`), setting up their readiness checks at the Gate Room ramp.
4. **Stop 3: Gate Room Ramp (`zone_sgc_gateroom` -> `trig_gate_transit_abydos`) - Readiness Bottleneck & Gate Transit:**
   - With the Stargate dialed to Abydos and the event horizon open, SG-2 reaches the final pre-step checklist on the ramp.
   - **Specialist Interjections vs. Brute-Force Fallback:** If Hale and Boone are present (`nearby`) in formation, they perform a synchronized **GDO** / phase-harmonics and weapons-check interjection (`flag_ep0_armory_calibrated`). If the player bypasses the Armory assembly or orders an immediate jump without their specialist clearance, SG-2 executes the **Brute-Force Fallback** (`flag_ep0_rushed_dispatch`), stepping through under hasty standard-issue prep.
   - **Outbound Gate Transit Commit:** Stepping into `trig_gate_transit_abydos` transitions SG-2 to Abydos and flushes all staged `ep00` **World State Flags** permanently into the **Season Dossier** (per `ADR-0003`).

---

## 4. Episode 1 Pilot: "The Cartouche Quarry" (Abydos)

**Purpose:** A self-contained 30 to 45 minute vertical slice deploying as a canonical 4-person Earth squad, introducing a genuine Episode 1 abduction twist, and exercising every core domain mechanic once.

1. **SGC Hub Arrival / Recap Selector & Loadout (Canonical 4-Person Launch):**
   - Loads committed `ep00` flags from the **Season Dossier** (or configures them via Episode 1's **Recap Selector** if starting directly on `ep01`), briefly reviews Abydos orders and **Armory** loadout with **Simon Hale**, **Mac Boone**, and **Jules Sterling** before stepping through **Gate Transit** to Abydos.
2. **Encounter 1 (`First Contact` Posture): Outer Settlement Perimeter**
   - Approach the Abydonian quarry lookout with weapons lowered. Elder Kasuf warns that armored strangers arrived hours ago and sealed the deep quarry caves where **Talia** (Daniel Jackson's scribe-apprentice) was surveying pre-Ra walls.
   - **Jules's Field Specialist Interjection:** Jules translates Kasuf's urgent quarry warning script, proving his value to the squad and convincing players he is a permanent party member (expanded detail unlocked if `flag_ep0_cartouche_notes` was earned).
   - **Dialogue Choice:** Reassure the elders calmly (earns local scouts to watch the Stargate DHD) vs. brush them off for speed (no DHD early warning later).
3. **Encounter 2 (`Covert` -> `Hostile` Posture): Quarry Approach & Jaffa Patrol**
   - Infiltrate the canyon approach toward the cave entrance while Mercer and Jules bicker over stealth discipline.
   - **Yielded State Interrogation:** Once the outer patrol's support is broken, the wounded Jaffa commander yields. **Mac Boone** unlocks a **Specialist Interjection** reading the Jaffa's armor crest (identifying Lord Khnum's house) and extracting cave guard strength before you choose to bind, spare, or execute him (`flag_ep1_jaffa_intel`).
4. **Encounter 3 (The Ambush, Abduction Twist & Recruitment): The Pre-Ra Glyph Chamber**
   - Breach the inner cave where Khnum's strike team corners **Talia** at staff-point. During the firefight (testing **Incapacitated** revival / Mac's PTSD holding-pen trigger), Khnum's transport ring / rear escort locks onto Talia.
   - **The Twist:** Proving his courage, **Jules Sterling** shoves Talia clear of the capture ring and is abducted back through the cave's hidden secondary gate/ring corridor while Mercer can only watch.
   - **Talia Joins SG-2:** Swearing an Abydonian blood-oath to rescue the man who saved her, **Talia** joins SG-2's empty fourth slot on the spot and performs her first **Specialist Interjection** on the wall glyphs, revealing Khnum's three Relay Obelisk addresses (`flag_ep1_talia_oath`).
5. **Encounter 4 (Bottleneck + Core Dilemma): Sealed Naquadah Lock & Prototype Resonator**
   - Khnum's rear guard seals the vault holding an intact **Alien Artifact** (a Goa'uld Phase Resonator).
   - **Engineer Specialist Interjection vs. Brute-Force Fallback:** If Simon Hale is conscious and nearby, he symmetrically aligns a frequency bypass to open the vault silently without triggering a **Garrison Alert** (`flag_ep1_silent_vault`). If Simon is **Incapacitated** or stationed back at the Gate, SG-2 uses the **Brute-Force Fallback** (C4 breach, alerting Jaffa reinforcements and recording `flag_ep1_garrison_alert`).
   - **Artifact vs. Alliance Choice:** Bring the Phase Resonator home (`unlock_phase_scanner` **SGC Research Unlock**) vs. leave it with Kasuf and Talia's village (`alliance_abydos_elders` **Off-World Alliance**).
6. **Hot Exfiltration & Episode Debrief:**
   - Fight back to the Abydos Stargate, dial Earth on the DHD under fire, transmit SG-2's **GDO** code to open the Iris, dive back into the **SGC Hub** Gate Room, and convince General Hammond at **Episode Debrief** to authorize Talia on SG-2 and launch the Season-long hunt for Jules (`"No Man Left Behind"`).

---

## 5. Season 1 Roadmap (Episodes 0 to 6)

| Episode | Planet / Biome | Core Dramatic Hook & Jules Breadcrumb | Key Dilemma & Season Payoff |
| :--- | :--- | :--- | :--- |
| **Ep 0: Prologue - The Second Chance** | SGC Hub (Cheyenne Mountain) | Walk Briefing Room, Infirmary, Armory, and Gate Room ramp; assemble the 4-person Earth roster and establish Mercer/Jules/Fraiser/Hale/Boone baselines. | Thorough specialist prep (`flag_ep0_armory_calibrated`, `flag_ep0_cartouche_notes`) vs. rushed jump (`flag_ep0_rushed_dispatch`); commits at outbound **Gate Transit** to Abydos. |
| **Ep 1: The Cartouche Quarry** | Abydos (Desert & Quarry Caves) | Deploy as 4 Earth members; Jules is abducted saving Talia; Talia joins SG-2. | SGC Phase Resonator (`SGC Research Unlock`) vs. Abydos defense (`Off-World Alliance`). |
| **Ep 2: Iron Harvest** | P3X-412 (Temperate Mining Colony) | `First Contact` with coerced miners; Jules slipped a USAF cipher into their tablet log before moving on (`flag_ep1_sterling_cipher`). | Arm miners to rebel vs. covertly sabotage mine + recover Khnum's relay cipher crystal. |
| **Ep 3: Silent Chorus** | P7J-209 (Rainforest Ruins) | Obelisk #2 acoustic temple; slave stockade flares Mac's PTSD; Simon spots base-8 math matching Jules's hint. | Anchor Mac via **Portrait Dialogue** vs. reckless breach; reveals Jules's route to P4M-881. |
| **Ep 4: The Broken Covenant** | P4M-881 (Highland Fortress) | Parley with disaffected Jaffa rebels who witnessed Khnum hauling an Earth scholar toward his shipyard. | Trust **Yielded State** Jaffa Warlord (`alliance_rebel_jaffa`) vs. extract coordinates and collapse perimeter. |
| **Ep 5: Blackout at Cheyenne** | SGC Hub + Outpost Alpha | Footprints on the Iris: Khnum launches a decoy probe to blind SGC while his two motherships fuel for Apophis. | Defend Cheyenne Mountain; **SGC Research Unlocks** protect base personnel before Finale launch. |
| **Ep 6: Obelisk Triad (Finale)** | P9X-777 (Volcanic Shipyard) | Storm Khnum's dockyard to kill Khnum, destroy his **2 Ha'tak motherships** (leaving Apophis only 2 for *Within the Serpent's Grasp*), and rescue **Jules**. | Ep 0 to 5 **Off-World Alliances**, **SGC Research Unlocks**, and **World State Flags** decide whether Jules is rescued alive before implantation. |

---

## 6. Season 1 Consequence Matrix (Zero Orphan Flags)

Every **World State Flag**, **SGC Research Unlock**, and **Off-World Alliance** emitted across Episodes 0 to 5 MUST map to an explicit downstream Episode 1 or Season Finale payoff below.

| Identifier | Type | Emitted In | Downstream Payoff (Episode 1 & Season Finale) |
| :--- | :--- | :--- | :--- |
| `flag_ep0_cartouche_notes` | World State Flag | Ep 0 (Briefing Room, Jules Interjection) | Unlocks deeper Pre-Ra glyph context in Ep 1 Encounter 1 & 3 and speeds up Jules's cipher translation check in Ep 2 / Ep 6. |
| `flag_ep0_command_stance` | World State Flag | Ep 0 (Briefing Room, Mercer choice) | Shapes Hammond's trust and Pentagon scrutiny thresholds during Ep 1 **Episode Debrief** and Ep 5 Cheyenne Mountain inquiry. |
| `flag_ep0_fraiser_boone_trust` | World State Flag | Ep 0 (Infirmary, Fraiser dialogue) | Governs Fraiser's willingness to keep Boone on active duty and unlocks an empathetic calming check during Mac's Ep 3 PTSD crisis. |
| `flag_ep0_armory_calibrated` | World State Flag | Ep 0 (Gate Room, Hale & Boone Interjection) | Grants Hale a harmonic calibration bonus on the Ep 1 Naquadah lock and prevents early **GDO** telemetry jitter during Ep 1 exfiltration. |
| `flag_ep0_rushed_dispatch` | World State Flag | Ep 0 (Gate Room, Brute-Force Fallback) | Triggers a harsher Hammond reprimand at Ep 1 **Episode Debrief** and forces Boone/Hale into improvised field calibration in Ep 1. |
| `flag_ep1_jaffa_intel` | World State Flag | Ep 1 (Encounter 2, Yielded Jaffa) | Reveals Khnum's inner cave guard counts in Ep 1 Encounter 3 and identifies Khnum's house insignia in Ep 4 rebel parleys. |
| `flag_ep1_talia_oath` | World State Flag | Ep 1 (Encounter 3, Talia recruitment) | Permanently binds Talia into SG-2 Slot 4, unlocking her Pre-Ra cipher **Specialist Interjections** in Ep 2 to Ep 6. |
| `flag_ep1_sterling_cipher` | World State Flag | Ep 1 (Encounter 3, glyph chamber / Ep 2 log) | Lets Talia and Hale recognize Jules's embedded USAF survival codes across Ep 2 to Ep 5 Obelisks, preventing ambush traps in Ep 6. |
| `flag_ep1_silent_vault` | World State Flag | Ep 1 (Encounter 4, Hale Interjection) | Preserves stealth through the Abydos vault, keeping Kasuf's DHD lookout uncompromised and preserving stealth telemetry for Ep 5. |
| `flag_ep1_garrison_alert` | World State Flag | Ep 1 (Encounter 4, Brute-Force Fallback) | Escalates Abydos quarry patrols during Ep 1 exfiltration and warns Khnum's dockyard security earlier in Ep 2 / Ep 6. |
| `unlock_phase_scanner` | SGC Research Unlock | Ep 1 (Encounter 4, return Artifact to SGC) | Unlocks SGC Armory phase-scanner equipment in Ep 2+, detects Khnum's Ep 5 decoy probe early, and speeds dockyard shield bypass in Ep 6. |
| `alliance_abydos_elders` | Off-World Alliance | Ep 1 (Encounter 4, leave Artifact on Abydos) | Secures Abydonian scouts for Ep 1 DHD defense and provides desert trackers / safe-house staging for SG-2 before the Ep 6 assault. |
| `alliance_rebel_jaffa` | Off-World Alliance | Ep 4 (Highland Fortress parley) | Deploys rebel Jaffa assault skiffs to pin Khnum's outer dockyard garrison in Ep 6, buying SG-2 the critical minutes to rescue Jules alive. |
