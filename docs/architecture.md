# Architecture

Limodoro is one Android `WebView` and one native foreground service. The
interface is plain HTML, CSS and JavaScript with no bundler, so the whole
application is a handful of files that a reader can open directly. The logic is
split so that the parts which can be tested without a browser are separated
from the parts that touch one.

## The shape

```
assets/core.js   pure logic, no DOM, exported for Node tests
assets/app.js    controller: timer, settings, themes, audio, stats, backup, lazy loader
assets/games.js  game registry, progress/scoreboards and base 80 games (lazy-loaded on Games tab)
assets/pack-*.js 5 lazy-loaded game packs (arcade, puzzle, board, cards, brain; 100 more games, 180 total)
assets/boot.js   initialisation, loaded last on startup
assets/index.html markup and eager script tags in order
assets/styles.css design tokens and styles (including landscape layout)
src/cloud/timer/neo/MainActivity.java  WebView container, file chooser, audio, JS bridge
src/cloud/timer/neo/TimerService.java  foreground countdown, AlarmManager, chronometer, alarm
```

| Module | What it is responsible for |
| --- | --- |
| `core.js` | Formatting, plurals, clamping, phase transitions, date keys, haptic patterns, ring tick bounds, sound allowlist, history merging, restore outcome, backup validation (including `gameProgress`), game progress/stars/scoreboard helpers, Block Blast/Water Sort engines, Tic-Tac-Toe/Connect 4/Reversi minimax AI, Wordle/Queens pure helpers, storage wrapper. |
| `app.js` | Timer state, settings, themes, audio/ambience, `playGameTone` game SFX, statistics, session rating, backup export/import, lazy game loader, and native bridge glue. |
| `games.js` | `GAME_DEFS` (base 80 games + `registerGame()` for packs), `GAME_SCORE_META`, viral hits strip, progress summary bar, global scoreboard modal, search, filters, recents, lobby mode selectors, `dt`-safe `startLoop`, DPR canvas setup, grid, and base game implementations. |
| `pack-*.js` | Five IIFE-wrapped packs (`arcade`, `puzzle`, `board`, `cards`, `brain`) adding 100 more games via `registerGame()` for 180 total. |
| `boot.js` | Calls initialisers after eager modules are defined. |
| `MainActivity` | Hosts the WebView, tracks foreground state, persists theme bars, handles file chooser and atomic sound import, unifies `USAGE_ALARM` audio, and exposes `NativeBridge`. |
| `TimerService` | Keeps the countdown accurate with the screen off using `elapsedRealtime()`, `AlarmManager`, a native Notification chronometer (API 24+), `START_STICKY` recovery, live config updates, and timed alarm playback with a stop action. |

## The data flow

```
user input -> app.js -> core.js (pure decisions)
                     -> localStorage (through MonoStore)
                     -> NativeBridge -> TimerService (elapsedRealtime + AlarmManager)
TimerService alarm -> checks MainActivity.appInForeground
                   -> if backgrounded: short timed WakeLock + alarm notification + native_alarm flag
app.js resumes / completes -> NativeBridge.consumeNativeAlarm() clears flag and stops service
```

The JavaScript tick is paused while the document is hidden; the native service
is the source of truth during that time, skips duplicate notifications while
the activity is in the foreground, and leaves a committed flag consumed on
return so the alarm never fires twice.

## Decisions worth knowing about

### Classic scripts, lazy games

The JavaScript files are classic scripts sharing global scope. `core.js`,
`app.js`, and `boot.js` load eagerly in fixed order, while `games.js` loads
lazily on the first visit to the Games tab and then pulls the 5 `pack-*.js`
files in parallel to keep cold startup fast without introducing ES modules or a
bundler.

### A pure core in a browser script

`core.js` exports through both `module.exports` and `window.MonoCore`, so the
same file runs in Node tests and in the WebView. This is why the unit tests need
no browser and no build step.

### One storage wrapper

Every read and write goes through `MonoStore`. Corrupt JSON returns `null` and a
throwing `localStorage` is a no-op, because a timer that fails to start over a
malformed counter is worse than a timer that starts from defaults.

### Games are isolated

All game code lives in `games.js` and `pack-*.js`, while timer statistics and session rating
(`showQualityRow` / `hideQualityRow`) stay in `app.js`. Opening a game pauses a
running timer, keeping the main screen and the break screen from competing for
attention.

### The build has no Gradle

`scripts/build.sh` runs aapt, javac, d8, zipalign and apksigner in sequence,
auto-discovering tools from `$ANDROID_HOME/build-tools/*`. Signing requires
`KS_PASS` with no hardcoded default password.

## Boundaries

- `core.js` may not touch the DOM, timers, storage directly, or the network.
- `app.js` may call `core.js` and `NativeBridge`; it may not define games.
- `games.js` may call the controller for haptics, toasts and results; it may not
  change timer semantics or own timer statistics UI.
- Native code may not contain product logic; it runs the countdown, audio and
  file pickers and returns events.
- No module may make a network request. The product is offline by design.
