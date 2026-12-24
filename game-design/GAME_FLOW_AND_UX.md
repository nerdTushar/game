# Franken Groove — game flow and UX flow (v16.3)

## 1. Session flow
```mermaid
flowchart TD
  A[Intro / landing: key art, Kevro, 3 hooks] -->|PLAY: burst + push-in + flash| B[Base game HUD]
  B -->|Spin| C[Round]
  B -->|BONUS plate| D[Buy Bonus screen]
  D -->|BUY| E[Confirm: price, what you get, balance after]
  E -->|CONFIRM| G[Bonus]
  D -->|spin-mode switch| B
  B -->|i| H[Game Info: The Lab Manual]
  B -->|Thunderstorm switch| B
  C -->|3+ Scatter Vinyls| T[Trigger beat] --> X[EYES OPEN transition] --> G
  C -->|no trigger| W[Win presentation] --> B
  G --> F[Free spins: walk step, spin, POWER SURGE per vinyl] --> O[Bonus total] --> Y[Transition back] --> B
  C -->|15,000×| M[MAX WIN] --> B
```

## 2. One base spin (event order — the front end plays exactly this)
`land` → (`storm`: Storm Strike) → repeat { `clusters` → `mash` → `win` → `mwGrow` → `sparks` → `rise` (Wild Hand) → `alive` + `arc` (wakes and jolts) → `tumble` } → `short` (coffins at 2/3 fizzle) → `spinEnd` → `roundEnd`.

Since v16.3 there is **no `walk` event in the base game or the spin modes**: monsters stand still there.

## 3. One free spin
`fs` → monster walk step (`walk` phase spin) → `land` → tumble loop as above, with a `walk` (phase tumble: monsters step into cells the win emptied) before each `tumble` → `surge` for each Scatter Vinyl (+spins, multiply every monster) → `spinEnd`. After the last spin: `bonusEnd` → total → transition out.

## 4. UX states
| State | Spin | Bet −/+ | BONUS plate (Buy Bonus) | Thunderstorm switch | Info | Autoplay |
|---|---|---|---|---|---|---|
| Idle (base) | enabled | enabled | enabled | enabled | enabled | enabled |
| Round playing | tap = speed up | locked | hidden/locked | locked (`.dis`) | enabled | stop |
| Bonus playing | tap = speed up | locked | hidden | hidden | enabled | — |
| Modal open | — | in Buy screen only | — | in Buy screen only | — | — |
| Low balance | enabled at affordable bets | enabled | buys show LOW BALANCE | enabled | enabled | enabled |

## 5. Win collection
One collection point: the HUD **WIN** meter counts up per tumble in the base game and accumulates the bonus total during free spins (the separate BONUS WIN box was removed in v16). Big-win messages (BIG / MEGA / SUPER by total ÷ bet) overlay the reels and resolve back to the WIN meter.

## 6. Resume and replay
An unfinished round resumes on reload ("WELCOME BACK — RESUMING YOUR ROUND"), including mid-bonus. Replay links play a stored book with a REPLAY bar.
