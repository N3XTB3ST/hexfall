# HEXFALL

A 2.5D neon-ASCII slingshot destruction game for Android. The world is drawn in text characters, lit with glow, bloom and soft shaded shapes.

Fling living comets from a moon-sling at towers of timber, runestone, crystal and volt cells, and topple the one-eyed Hexlings hiding inside.

## Install on Android

1. On your phone, open the [latest release](../../releases/latest).
2. Download `HEXFALL.apk` and tap it.
3. Allow installs from your browser or file manager when Android asks.

Requires Android 7.0 or newer. The game runs in landscape.

## How to play

- **Fire:** drag back anywhere on screen, then release.
- **Power:** tap the screen while the comet is in flight.
- **Pause:** press the back button.

| Comet | Power |
|-------|-------|
| EMBER | Ignites: sets timber ablaze |
| PRISM | Splits into 3 shards (shatters crystal) |
| BOLT  | Dashes forward (splits timber) |
| NOVA  | Detonates (also goes off by itself after a hit) |
| VOID  | Opens a singularity that pulls everything in, then bursts |
| FROST | Freezes everything nearby; frozen blocks shatter |
| GOLEM | Swells into a huge, heavy giant |
| WISP  | Swings back like a boomerang |

The world is full of things to play with: ropes to snap, explosive volt cells, rolling boulders, spring moss, rift gates that teleport comets, star shards for bonus points, spreading fire and flying Hexlings.

There are 16 levels, with 1 to 3 stars each. Level 1 has a step-by-step tutorial, and new objects are labelled the first time you meet them. Progress is saved on the device.

Every level has its own sky and weather: clear night, snowfall, dusk, dawn, fog, rain, thunderstorm, aurora, eclipse and blood moon. On some levels the wind pushes your comets; the arrows at the top show which way, and the aim line bends with it.

**Rift Run** unlocks after level 4: an endless mode with randomly built towers that get tougher every wave. Your score carries over until you run out of comets.

**Daily Rift** unlocks with it: one set of towers per day, the same for everyone, with your best score for the day kept on the title screen.

## New in v3

- A painted look: solid shaded blocks, round glowing Hexlings and comets, light ribbons behind comets, shockwaves, bloom and a nebula sky.
- Hexlings talk back: they taunt you while you aim and panic when a comet gets close.
- Named combos, confetti on a clear, and settling towers fast-forward so you get your next shot sooner.
- Daily Rift challenge, and buttons that light up under a mouse.

## Building

The whole game is `game/index.html`, which you can also play in a desktop browser.

`android/build.sh` packages the game into a signed APK with the Android SDK build-tools. It needs no Gradle, only JDK 17 and an SDK platform.
