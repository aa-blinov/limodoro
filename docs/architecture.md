# Architecture

Limodoro is one Android `WebView` and one native foreground service. The
interface is plain HTML, CSS and JavaScript with no bundler, so the whole
application is a handful of files that a reader can open directly. The logic is
split so that the parts which can be tested without a browser are separated
from the parts that touch one.

## The shape

```
assets/core.js   pure logic, no DOM, exported for Node tests
assets/app.js    controller: timer, settings, themes, audio, stats
assets/games.js  game registry and 114 games
assets/boot.js   initialisation, loaded last
assets/index.html markup and the script tags in order
assets/styles.css design tokens and styles
src/cloud/timer/neo/MainActivity.java  WebView container and JS bridge
src/cloud/timer/neo/TimerService.java  foreground countdown and alarm
```

| Module | What it is responsible for |
| --- | --- |
| `core.js` | Formatting, plurals, clamping, phase transitions, date keys, haptic patterns, the storage wrapper. |
| `app.js` | Timer state, settings, themes, sounds, statistics, and the glue to the native bridge. |
| `games.js` | `GAME_DEFS`, filters, the grid, and every game implementation. |
| `boot.js` | Calls the initialisers after all parts are defined. |
| `MainActivity` | Hosts the WebView and exposes `NativeBridge`. |
| `TimerService` | Keeps the countdown alive with the screen off and fires the alarm. |

## The data flow

```
user input -> app.js -> core.js (pure decisions)
                     -> localStorage (through MonoStore)
                     -> NativeBridge -> TimerService (countdown)
TimerService alarm -> NativeBridge flag -> app.js consumes it once
```

The JavaScript tick is paused while the document is hidden; the native service
is the source of truth during that time and leaves a flag that the page
consumes on return, so the alarm never fires twice.

## Decisions worth knowing about

### Classic scripts, not ES modules

The four JavaScript files are classic scripts in a fixed order. ES modules would
require `type="module"`, which older Android WebViews handle unevenly, and a
bundler would hide the file boundaries that make this codebase readable. The
cost is that load order is a contract: `core.js`, `app.js`, `games.js`,
`boot.js`, exactly as the script tags say.

### A pure core in a browser script

`core.js` exports through both `module.exports` and `window.MonoCore`, so the
same file runs in Node tests and in the WebView. This is why the unit tests need
no browser and no build step.

### One storage wrapper

Every read and write goes through `MonoStore`. Corrupt JSON returns `null` and a
throwing `localStorage` is a no-op, because a timer that fails to start over a
malformed counter is worse than a timer that starts from defaults.

### Games are isolated

All game code lives in `games.js`. The timer controller knows only
`openGame`/`closeGame`; opening a game pauses a running timer, which keeps the
main screen and the break screen from competing for attention.

### The build has no Gradle

`scripts/build.sh` runs aapt, javac, d8, zipalign and apksigner in sequence.
This keeps the repository light and the build transparent, at the cost of doing
by hand what a Gradle plugin would do automatically.

## Boundaries

- `core.js` may not touch the DOM, timers, storage directly, or the network.
- `app.js` may call `core.js` and `NativeBridge`; it may not define games.
- `games.js` may call the controller for haptics, toasts and results; it may not
  change timer semantics.
- Native code may not contain product logic; it runs the countdown and returns
  events.
- No module may make a network request. The product is offline by design.
