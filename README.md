# Kos Jam 3 Pagi — Maze to the WC, Dodge the Landlady's Flashlight

[![make.fun](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![peringkat](https://make.fun/badge/best-maze-game-20261212-1200/SeemVakFir/kos-jam-3-pagi/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![hadiah](https://make.fun/badge/best-maze-game-20261212-1200/SeemVakFir/kos-jam-3-pagi/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)

A maze game for the [make.fun "Make the best maze game" bounty](https://make.fun/bounty/best-maze-game-20261212-1200). It runs in a desktop browser from static files, with no network request.

## The 3 a.m. run

3am in an Indonesian boarding house (*kos*). Your stomach is in revolt, the shared bathroom (WC) glows teal at the far end of the corridor maze, and the landlady — *ibu kos* — patrols with a flashlight. Cross the maze of rented rooms (K1, K2, …) without stepping into her cone of light.

- **The maze**: seeded corridor labyrinth between numbered rooms, your room marked KAMARMU, the WC glowing and labelled. The fog-of-war minimap fills in as you walk; every run is timed and counted (steps, times caught, sandals left).
- **Route-changing tools**: shut the corridor gate (**E** at its lever) and the landlady must reroute around it; throw a sandal (**Space**, limited stock) and she investigates the slap where it lands.
- **Wrong turns cost**: dead ends hold sleeping cats that meow and summon her, laundry-basket alcoves break her gaze, and getting caught sends you back to your room with **+15 seconds**. The *kebelet* (desperation) meter keeps rising.
- **3 nights**, each with a new maze, a faster landlady, more cats and fewer loops. Reach the WC: **LEGAAAA!**

## Controls on the keyboard

- **WASD / arrow keys** — tiptoe through the corridors
- **E** — open/shut the corridor gate beside you
- **Space** — throw a sandal ahead to distract her
- **Enter** — start / next night, **R** — restart night, **M** — mute

## What is in this repo

- `game/` — the playable game: `index.html` plus ES modules under `game/src/`, one job per file (`mazeGenerator`, `kosCorridorRenderer`, `ibuKosPatrol`, `routeTools`, `minimapFog`, `hudCounters`, `audioSynth`, `inputKeys`, `shotStaging`, `config`, `main`). All art is drawn in code on canvas; all sound is synthesized with Web Audio. No external files, no network.
- `screenshots/` — 4 screenshots of the game running in desktop Chrome (`?shot=1..4` stages each scene deterministically).
- `main.ts` — the hand-in program: it copies `game/` plus `screenshots/` into `/output` and writes `dossier.json` through the vendored make.fun library.
- `vendor/makefun-game.ts` — library from the kit, kept exactly as handed out.

## Licence terms

Released under MIT; the full text sits in `LICENSE`.
