# Franken Groove — Game Design Document (v16.3, final production handoff)

_Current build: v16.3 (10 Dec 2026; documentation consistency pass 22 Dec 2026). The file keeps its v16 name so links stay valid. What changed in v16.3: `09_QA_AND_DELIVERY/AUDIT_v16_3_CHANGES.md`._

Studio: **Kevro Gaming** · Format: 6×5 cluster pays with tumbles · Max win **15,000× bet** · Target RTP **96.2%** (simulated; see `03_MATHEMATICS`) · Orientations: landscape 1600×900 and portrait 900×1600 (one build).
The playable reference is `01_GAME_BUILD/FrankenGroove_Review.html` — its **GDD** and **Play a moment** panels show every rule below running on the real engine. If this document and the build ever disagree, the build is right and this document is a bug.

---

## 1. Concept
Frankie, a green rockabilly Frankenstein, plays a gig in a mad-science lab with his band (the Bride, the Doc and Wolfgang). **Identity in one sentence: wake the coffins, and the monsters you raise grow with every win, fuse into one giant multiplier and, in the free spins, walk the reels.**

Two rules carry the whole game. Everything else (Wild Hand, Storm Strike, the bonuses) is a different way of feeding those two rules.

## 2. Symbols

| Symbol | Type | Notes |
|---|---|---|
| The Bride, The Doc, Wolfgang | high pays | 5+ in a cluster |
| Amp, Drum, Keytar, Bugle, Pick | low pays | 5+ in a cluster |
| **Coffin** | special | never pays; charged by adjacent wins (Rule 1) |
| **Monster Wild (Frankie)** | wild + multiplier | only created by the game (coffin wake, Wild Hand, bonus start, Monster Spins) |
| **Wild Hand** | wild | base game and spin modes only; becomes a Monster Wild x1 when part of a win |
| **Scatter Vinyl** | scatter | 3 / 4 / 5+ anywhere trigger the Gig bonuses; in bonuses every vinyl is a POWER SURGE |

Paytable (× bet, one paytable for every mode — pay scale 0.7965 since the v16.3 retune):

| Symbol | 5 | 6 | 7 | 8 | 9–10 | 11–12 | 13–15 | 16+ |
|---|---|---|---|---|---|---|---|---|
| The Bride | 2.79 | 3.98 | 5.18 | 7.57 | 11.95 | 19.91 | 39.83 | 103.55 |
| The Doc | 1.99 | 3.19 | 3.98 | 6.37 | 10.35 | 15.13 | 31.86 | 75.67 |
| Wolfgang | 1.59 | 2.39 | 3.58 | 5.18 | 7.57 | 11.95 | 25.49 | 62.13 |
| Amp | 0.8 | 1.04 | 1.27 | 1.75 | 2.55 | 3.82 | 6.37 | 15.13 |
| Drum | 0.8 | 1.04 | 1.27 | 1.75 | 2.55 | 3.82 | 6.37 | 15.13 |
| Keytar | 0.64 | 0.8 | 1.04 | 1.51 | 2.07 | 3.03 | 5.1 | 12.74 |
| Bugle | 0.48 | 0.64 | 0.8 | 1.19 | 1.75 | 2.55 | 3.98 | 10.35 |
| Pick | 0.48 | 0.64 | 0.8 | 1.19 | 1.75 | 2.55 | 3.98 | 10.35 |

## 3. Rule 1 — Wake the coffins
- Every winning symbol that explodes next to a coffin (8 neighbours, corners count) charges it +1. Monster Wilds in a win do not charge. The cell left by a monster merged away in a MONSTER MASH does not charge either (v16.3, audit GD-04).
- A coffin lands at 0/3, or already at 1/3 with 40% probability (`landCharge1`).
- At **3/3**: IT'S ALIVE. The coffin becomes a **Monster Wild x2** in its cell; its lightning **jolts every other coffin +1** (chains).
- Up to **5** monsters on the reels; a coffin that wakes when the reels are full gives every monster +1 instead.
- Base game: a coffin left at 2/3 when the spin ends fizzles; coffins and monsters clear at the end of the spin (Stake: no persistence between base spins). Max 5 coffins in the base game and every spin mode, 4 in the bonuses (v16.3, audit M2-06).

## 4. Rule 2 — Monsters walk, grow and MASH
- **Grow**: +1 once per tumble in which the monster is part of a win (x2 → x3 → …, max x1000).
- **Walk — bonuses only (v16.3):** in the free spins, after every win every monster with a cell emptied by that win among its 8 neighbours steps into one of those cells, chosen at random, before the refill (also monsters that were not in the win, and newborn monsters); with no emptied neighbour he stays. Before every free spin each monster steps to a random free neighbouring cell (never onto a monster or coffin). **In the base game and the spin modes monsters stand still in their cell.** Monsters never fall.
- **History:** the owner's 20 Nov 2026 rule (Option 1) had monsters still during tumbles; v14 added a step in every mode, worth ≈14 base-game RTP points. The v16.2 audit flagged it (base monsters live one spin, 71% of base steps were newborns hopping out of their coffin, the random 8-way target cannot be learned); on the owner's instruction to follow the auditors (10 Dec 2026) v16.3 made the step bonus-only and retuned the maths (`03_MATHEMATICS/MATHS_v16_3.md`).
- **MONSTER MASH**: monsters in the same win — or linked through wins that share a monster in the same tumble — merge into **one** monster carrying the **sum** of their multipliers (x5 + x7 = x12); every win they are in pays with the merged value; then he grows +1.
- A win containing monsters is multiplied by the (merged) monster multiplier.

## 5. Wild Hand (base game and spin modes)
- Lands on about 1 base spin in 7 with a landing beat (thud, green ring, WILD HAND! call-out — once per spin).
- Substitutes for every paying symbol (no multiplier). If it is **part of a win**, Frankie climbs out: it becomes a **Monster Wild x1** in its cell (reels full: every monster +1 instead).
- Never appears in the bonuses.

## 6. STORM STRIKE (restored in v16)
- Base game, Thunderstorm and Lightning Storm (not Monster Spins, never in bonuses).
- On a spin whose landing board already holds a win, **4%** chance, and only when there is room for at least 2 coffins (≈1 spin in 107): Frankie strums, his guitar fires into the reels and lightning drops **2, 2 or 3** coffins (weighted list) already charged to **2/3** onto free cells next to the winning clusters (never on scatters, coffins, wilds or monsters; capped at 5 coffins on the reels).
- The struck coffins sit next to the win, so the win charges them to 3/3 → IT'S ALIVE: **usually two or more** Monster Wilds x2 wake in the same spin (a strike only fires when there is room for at least 2 coffins — v16.3, audit GD-08), more when their jolts chain into other coffins (v16.3 feature run of 3,000,000 base spins: 28,246 Storm Strikes, 2–10 wakes, median 4, average win on a strike spin 11.2× bet — SIMULATED). Storm Strike happens on ≈1 base spin in 107 (SIMULATED, v16.3).
- Design reason: it is Rule 1 delivered by the hero — no new symbol or rule; the hero animation gets a gameplay job.

## 7. Bonuses — the Gig

| Bonus | Trigger | Free spins | Starts with | Every Scatter Vinyl |
|---|---|---|---|---|
| Graveyard Gig | 3 vinyls / buy | 10 | 1 Monster Wild x2 + 2 coffins at 2/3 | +1 spin, every monster ×2 |
| Super Gig | 4 vinyls / buy | 10 | 2 Monster Wilds x2 + 2 coffins at 2/3 | +1 spin, every monster ×3 (15%: MEGA SURGE ×5) |
| Mega Gig | 5+ vinyls (not for sale) | 10 | 3 Monster Wilds x2 + 2 coffins at 2/3 | as Super Gig |
| Opening Act | buy only | 6 | as Graveyard Gig | as Graveyard Gig |

- Monsters and coffins **stay for the whole bonus**; monsters keep walking, growing and mashing.
- The first free spin always contains a win with a monster in it ("the band kicks in"). The board is re-rolled up to 400 times; if that fails (≈1 in a million buys) the engine completes a monster win without drawing RNG (v16.3).
- Entry: EYES OPEN transition (Frankie's eyes snap open, camera drives in). Bonus HUD: spin counter (spins left + pips). The bonus total is collected in the HUD **WIN** box (no separate bonus amount box).
- Atmosphere: the same room at full power (fog lit magenta/green, sweeping beams, coil arcs) and the reels in an electrical field on all four sides that escalates on every big beat.

## 8. Bet modes and buys (prices in × bet; see maths for RTP)

| Option | Cost | Effect |
|---|---|---|
| Base game | 1× | — |
| Thunderstorm (ante) | 1.5× per spin | ≈2.5× the bonus chance (SIMULATED, v16.3: 2.50×) |
| Lightning Storm | 3× per spin | ≈6.7× the bonus chance (SIMULATED, v16.3: 6.70×) |
| Monster Spins | 4.5× per spin | every spin starts with 2 Monster Wilds x2; ≈2× the bonus chance (SIMULATED, v16.3: 2.08×) |
| Opening Act | 60× | 6-spin Graveyard Gig |
| Graveyard Gig | 134× | as 3 vinyls |
| Super Gig | 317× | as 4 vinyls |

Spin modes stay on until turned off; one at a time. Bonus buys start the bonus immediately.

## 9. Game flow
1. **Intro / landing** (key art, 3 hooks, PLAY) → push-in transition → game.
2. **Base spin**: land → (Storm Strike?) → tumble loop [clusters → MASH → pay → grow → charges → Wild Hand rises → wakes + jolts → (bonuses only: walk) → tumble] → coffins left at 2/3 fizzle → win presentation → spin end.
3. **Trigger**: 3+ vinyls → trigger beat → EYES OPEN → bonus intro → free spins (each: walk step, spin as above with the tumble walk, POWER SURGE per vinyl) → bonus total → transition back.
4. **Buy**: BONUS plate → Buy Bonus → confirm (shows balance after) → bonus starts immediately.
5. **Max win** (15,000×) ends the round immediately and pays.

## 10. Win conditions and presentation
Clusters of 5+ matching symbols (horizontal/vertical adjacency). Each tumble pays per cluster; a symbol belongs to one cluster per tumble. Big win tiers (BIG / MEGA / SUPER, delivered win messages) by total ÷ bet; MAX WIN screen at 15,000×.

## 11. Feature interactions (edge cases)
- Wild Hand and Monster Wilds in the same cluster: the hand rises after the win; the monsters grow; if two monsters are in the win they MASH first.
- Storm Strike coffins plus existing coffins: the jolt from the first wake charges all coffins (existing ones too).
- Reels full (5 monsters): new wakes / rises give every monster +1 instead.
- Max win reached mid-tumble: the remaining cascade stops; the win is capped and paid.
- Monster Spins + Storm Strike: Storm Strike is disabled in Monster Spins (it would double up on the starting monsters).
- MEGA SURGE stacks multiplicatively with other surges in the same bonus.

## 12. UX flow
Intro → main HUD = the Kevro Gaming control panel (spin / stop plate, bet −/+, AUTO with stop conditions, turbo, sound, menu, i, BALANCE / WIN / BET, and the **BONUS phoenix plate** that opens Buy Bonus and the spin modes; it shows ACTIVE while a spin mode is on) → Buy Bonus modal → confirm → bonus HUD (spin counter, WIN) → Game Info (The Lab Manual) at any idle moment. Replay and resume-after-disconnect are supported (RGS). See `08_UI_UX_DESIGN`.

## 13. Info page content
The player-facing copy is generated from the maths at runtime and exported verbatim in `INFO_PAGES_COPY.md`.
