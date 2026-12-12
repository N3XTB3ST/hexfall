# HEXFALL

A 2.5D ASCII slingshot destruction game for Android. Every pixel is a text character.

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
| EMBER | Slams straight down |
| PRISM | Splits into 3 shards (shatters crystal) |
| BOLT  | Dashes forward (splits timber) |
| NOVA  | Detonates (also goes off by itself after a hit) |
| VOID  | Opens a singularity that pulls everything in, then bursts |

There are 12 levels, with 1 to 3 stars each. Progress is saved on the device.

## Building

The whole game is `game/index.html`, which you can also play in a desktop browser.

`android/build.sh` packages the game into a signed APK with the Android SDK build-tools. It needs no Gradle, only JDK 17 and an SDK platform.
