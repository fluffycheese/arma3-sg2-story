# Season 1 Narrative Bible & Episode 1 Vertical Slice

## 1. Canon Timeline Anchor

Season 1 opens immediately after *Stargate SG-1* Season 1 Episode 3 (*The Enemy Within*). Original SG-2 commander Major Kawalsky is lost, SG-1 has returned from Abydos with Daniel Jackson's Cartouche of hundreds of unvisited addresses, and Apophis is consolidating Ra's former empire.

General Hammond quietly reforms **SG-2** as a multidisciplinary four-person unit under Major Callum "Cal" Mercer, pairing combat rescue discipline with applied Naquadah physics and Cartouche linguistics.

## 2. Season 1 Antagonist: Lord Khnum (Underlord to Apophis)

To deliver high-stakes Season consequences without breaking SG-1 television canon, **SG-2** faces an original villain: **Lord Khnum**, an ambitious Goa'uld shipwright and relay architect operating beneath Apophis.

- **Khnum's Objective:** Before Ra's fall, Ra shattered and hid three **Pre-Ra Naquadah Relay Obelisks** across Cartouche-mapped worlds to prevent rival Underlords from linking isolated Stargate sectors into a private fleet-staging network. Khnum is raiding Abydos and frontier human colonies to recover the decryption keys and reactivate the relay triad.
- **Why SG-2 Matters:** While SG-1 fights Apophis on the main strategic front, SG-2's Season 1 arc tracks Khnum across five off-world planets before confronting his flagship bastion in the Season Finale.

---

## 3. Episode 1 Pilot: "The Cartouche Quarry" (Abydos)

**Purpose:** A self-contained 30 to 45 minute vertical slice exercising every core domain mechanic once.

1. **SGC Hub Briefing & Loadout:**
   - **Recap Selector** check (skipped or optional on Episode 1) and **Briefing Room** Portrait Dialogue with General Hammond explaining why Mercer is getting a second chance.
   - **Armory** loadout check with **Captain Simon Hale** and **Master Chief Marcus "Mac" Boone** before stepping up the **Gate Room** ramp for **Gate Transit** to Abydos (initially a 3-person squad).
2. **Encounter 1 (`First Contact` Posture): Outer Settlement Perimeter**
   - Approach the Abydonian quarry lookout with weapons lowered. Elder Kasuf warns that armored strangers arrived through the gate three hours ago and dragged **Talia** and two quarry scribes into the old caves.
   - **Dialogue Choice:** Reassure the elders calmly (earns local scouts to watch the Stargate DHD) vs. brush them off for operational speed (no DHD early warning later).
3. **Encounter 2 (`Covert` -> `Hostile` Posture): Quarry Approach & Jaffa Patrol**
   - Infiltrate the canyon approach toward the cave entrance.
   - **Yielded State Interrogation:** Once the outer patrol's support is broken, the wounded Jaffa commander yields. **Mac Boone** unlocks a **Specialist Interjection** reading the Jaffa's armor crest (identifying Lord Khnum's house) and extracting the cave guard strength before you choose to bind, spare, or execute him (`flag_ep1_jaffa_intel`).
4. **Encounter 3 (Rescue & Recruitment): The Pre-Ra Glyph Chamber**
   - Breach the quarry cavern where Khnum's technician is forcing **Talia** at staff-point to transcribe ancient glyphs.
   - Neutralize the guards (testing **Incapacitated** revival / Mac's PTSD holding-pen trigger flashback). Talia joins **SG-2** in the field and immediately performs her first **Specialist Interjection** to translate the wall inscriptions, exposing Khnum's three Relay Obelisk addresses.
5. **Encounter 4 (Bottleneck + Core Dilemma): Sealed Naquadah Lock & Prototype Resonator**
   - The inner vault holds an intact **Alien Artifact** (a Goa'uld Phase Resonator) needed either to shield the local Abydonian water cisterns from Khnum's orbital sweeps or to feed SGC R&D.
   - **Engineer Specialist Interjection vs. Brute-Force Fallback:** If Simon Hale is conscious and nearby, he symmetrically aligns a frequency bypass to disarm the vault silently without triggering a **Garrison Alert**. If Simon is **Incapacitated** or stationed back at the Gate, SG-2 must use the **Brute-Force Fallback** (breaching with C4, summoning Death Glider/Jaffa Ring reinforcements).
   - **Artifact vs. Alliance Choice:** Bring the Phase Resonator home (`unlock_phase_scanner` **SGC Research Unlock**) vs. leave it with Kasuf and Talia's village (`alliance_abydos_elders` **Off-World Alliance**).
6. **Hot Exfiltration & Episode Debrief:**
   - Fight back to the Abydos Stargate, dial Earth on the DHD under fire, transmit SG-2's **GDO** code to open the Iris, dive back into the **SGC Hub** Gate Room, and commit all staged **World State Flags** to the **Season Dossier** during the **Episode Debrief** with Hammond and Fraiser.

---

## 4. Season 1 Roadmap (Episodes 1 to 6)

| Episode | Planet / Biome | Core Dramatic Hook | Key Dilemma & Season Payoff |
| :--- | :--- | :--- | :--- |
| **Ep 1: The Cartouche Quarry** | Abydos (Desert) | Rescue **Talia** from Khnum's quarry raid; uncover the 3-Obelisk map. | SGC Phase Resonator (`SGC Research Unlock`) vs. Abydonian defense (`Off-World Alliance`). |
| **Ep 2: Iron Harvest** | P3X-412 (Temperate Mining Colony) | `First Contact` with medieval miners supplying raw Naquadah under coercion. | Arm miners to rebel (risks Khnum retaliation) vs. covertly sabotage mine + extract Khnum's cipher crystal. |
| **Ep 3: Silent Chorus** | P7J-209 (Rainforest Ruins) | Ancient acoustic temple holding Obelisk #2; Mac's PTSD flares in an old slave stockade. | Anchor Mac via **Portrait Dialogue** vs. push him too hard; Simon spots the base-8 relay trap pattern. |
| **Ep 4: The Broken Covenant** | P4M-881 (Highland Fortress) | Parley with disaffected Jaffa rebels secretly plotting against Khnum. | Trust the **Yielded State** Jaffa Warlord (`alliance_rebel_jaffa`) vs. extract Intel and collapse their gate perimeter. |
| **Ep 5: Blackout at Cheyenne** | SGC Hub + Outpost Alpha | Footprints on the Iris: Khnum's agents trigger a covert breach using data tied to Ep 1 to 4 flags. | SGC lockdown defense; **SGC Research Unlocks** protect base personnel before launching into the Finale. |
| **Ep 6: Obelisk Triad (Finale)** | P9X-777 (Volcanic Citadel) | Storm Khnum's staging citadel before the three Relays link to Apophis's fleet. | Every **Off-World Alliance**, **SGC Research Unlock**, and **World State Flag** from Ep 1 to 5 alters allies, tactical breaches, and ending fate. |
