# HEXFALL

*The night the stars fell.*

The Hexlings, small one-eyed mischief spirits, crept up in the dark, pulled every star out of the sky and locked the starlight inside their crooked towers. Only the comets got away. You have a moon-sling, a handful of comets, and a sky to put back.

HEXFALL is a slingshot destruction game for Android and desktop browsers. Fling living comets at towers of timber, runestone, crystal and volt cells, and pop the Hexlings hiding inside. Every Hexling you pop frees a star that floats back up into the night.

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

The sky map holds four constellations of four nights each: Emberwood (the Lantern), the Hollows (the Anvil), Frostreach (the Gate) and Hexmoon (the Crown). Each night earns 1 to 3 stars. Night 1 teaches you to aim and tap, new objects are labelled the first time you meet them, and night 15 is the Hexling King. Progress is saved on the device.

Every level has its own sky and weather: clear night, snowfall, dusk, dawn, fog, rain, thunderstorm, aurora, eclipse and blood moon. On some levels the wind pushes your comets; the arrows at the top show which way, and the aim line bends with it.

**Rift Run** opens after night 3: an endless mode with randomly built towers that get tougher every wave. Your score carries over until you run out of comets.

**Daily Rift** unlocks with it: one set of towers per day, the same for everyone, with your best score for the day kept on the title screen.

## New in v4

Rebuilt from the ground up around one story and one look.

- A story with a beginning and an end: a short intro, a sky map of constellations you relight, and an ending when the last tower falls.
- Code and pixels, nothing smooth: towers, ground, hills, trees and the moon are typed out in glowing ASCII characters; Hexlings, comets and the sling are chunky pixel sprites; light and sky are ordered-dithered. Menus are terminal keys in `[ brackets ]` and `+---+` frames, screens dissolve in a dither, hard hits tear the picture like a bad signal, and the whole thing sits under scanlines.
- Characters with life: Hexlings watch your comet, blink, giggle, panic and sulk; comets have faces, moods and their own page in "Meet the Comets".
- Four hand-built worlds with their own skylines, ground, weather and drifting motes.
- Freed stars rise into the sky as you play.
- Old saves carry over.

## Building

The source is in `src/`, split into small files that share one scope. Run `node build.js` to join them into `game/index.html`, the single file that is the whole game. Open that file in a desktop browser to play.

`android/build.sh` packages `game/index.html` into a signed APK with the Android SDK build-tools. It needs no Gradle, only JDK 17 and an SDK platform.
