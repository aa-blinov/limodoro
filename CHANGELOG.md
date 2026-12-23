# Changelog

All notable changes to Limodoro. Versions are ordered newest first, in the
Keep a Changelog format.

## [Unreleased]

### Added

- Nothing yet.

## 6.18.0 — 2026-12-22

### Added

- Backup import (`Импорт статистики`) in settings with strict schema validation
  and clamping through `MonoCore.validateBackup`, supported in Android WebView
  via `WebChromeClient.onShowFileChooser`.
- Live game search (`#gameSearch`) and a recent games strip (`#recentGames`) on
  the Games tab, plus in-lobby mode selectors (`gameLobby`) for difficulty,
  board size, and quiz topic.
- Notification permission status row inside settings on Android 13+.
- Exact alarm scheduling (`USE_EXACT_ALARM` / `SCHEDULE_EXACT_ALARM` on API <=
  32), native Notification chronometer countdown (API 24+), `START_STICKY`
  recovery, live config updates (`updateTimerConfig`), and a `"Остановить"`
  action in the alarm notification.
- Procedural recursive-backtracker maze generator (`9x9`, `11x11`, `13x13`),
  8 BFS-verified solvable Sokoban levels with undo, 10 `5x5` and 6 `8x8`
  Nonogram patterns, 8 verified `3x3` crossword word squares with clues, and
  randomized symmetry-transformed Sudoku (`4x4`, `6x6`, `9x9`) with block
  borders and rule-based win validation.
- Landscape / split-screen layout support (removed portrait orientation lock).
- `tests/app.test.js` covering timer lifecycle, single alarm path,
  `restoreState`, `window.__back`, `resetStats`, backup import, ring drag
  isolation, live native config sync, ambience guard, notification UI, theme
  migration, and lazy loading.

### Changed

- Consolidated the games library from 114 entries (including 29 difficulty/size
  variants and 14 quiz cards) into **72 distinct games** with mode selectors
  inside each lobby and 100% `GAME_INFO` coverage.
- Lazy-loaded `assets/games.js` on first switch to the Games tab so cold
  startup parses only `core.js`, `app.js`, and `boot.js`.
- Moved `showQualityRow` / `hideQualityRow` out of `assets/games.js` back into
  `assets/app.js` to restore module boundaries.
- Unified foreground, preview, and background alarm audio through
  `NativeBridge.playSound` using `USAGE_ALARM`, and switched theme reveal from
  `body.cloneNode(true)` to the View Transitions API.
- Smoothed ambience audio with a 6-second cosine-crossfaded buffer gated by
  the sound toggle.

### Fixed

- `TimerService`: replaced the indefinite wake lock and 1-second notification
  loop with `elapsedRealtime()` + `AlarmManager` + timed 20 s wake lock, fixed
  custom sound overriding built-in selections, fixed the inverted 15-second
  player stop timeout, suppressed duplicate alarms while in foreground, applied
  `vibPower` amplitude, and made alarm copy phase-aware.
- `MainActivity`: ran custom sound import atomically on a background thread
  (`.tmp` rename), persisted launch theme colors to prevent white cold-start
  flash, stopped `TimerService` when consuming a native alarm, and cleaned up
  the WebView on destroy.
- `window.__back()` priority order: onboarding, info dialog, alert dialog, open
  game, settings sheet, then switching back to the Timer tab.
- `restoreState()` now calls `recordHistory()` and `showQualityRow()` when a
  focus session completes while the app was closed.
- `#resetStats` now asks for confirmation and clears today's entry in
  `historyMap` without touching earlier days.
- Fixed the 12-o'clock (60 min) ring tick being dimmed during focus mode,
  removed stale theme overwrite on flavor migration, and updated onboarding
  copy and version labels to 6.18.
- Fixed broken games: `startQueens` (self-conflict), `startWordle` (overwritten
  exact matches, 4-letter words in pool, physical keyboard support),
  `startLadder` (hardcoded path override and crash), `startQuiz` (double-click
  race, HTML escaping, expanded all 14 banks to 12+ questions each), and
  `startMines` (900 ms mine reveal before finish, accurate `NxN` share text).
- Removed 6 dead unreachable game functions, dead controller handlers
  (`PRESETS`, `#taskInput`, `bindHold`, `stepDelta`), and dead CSS (`.bg`,
  `.pet`, `.theme-ring`, `.snake-pad`).
- Fixed nested buttons on game tiles, raised `.gt-info` and slider touch
  targets to 44 px, enlarged Dots & Boxes hit targets, and guarded
  `.icon-fab:hover` / `.game-tile:hover` with fine-pointer media queries.

### Security

- Removed the hardcoded default keystore password from `scripts/build.sh` and
  failed loudly if `KS_PASS` is unset when signing.
- Added version consistency checks and JS syntax checks to `ci.yml` and
  `release.yml`, and ran the full test suite in `release.yml` before publishing
  APKs.
- Expanded `tests/globals.test.js` to 57 browser globals, multi-variable and
  indented top-level declarations, version sync, and password-leak checks.

### Tests

- `yarn test` runs `tests/core.test.js` (114 assertions),
  `tests/globals.test.js` (300 declarations checked), and `tests/app.test.js`
  (53 assertions).
- `yarn test:games` opens and starts all 72 games and checks targeted game
  invariants.

## 6.17.0 — 2026-12-13

### Added

- Screenshots of the timer, settings, games and light theme in
  `docs/screenshots/`, linked from the README and the landing page.
- `tests/globals.test.js`, which fails the build if a script declares a
  top-level name that collides with a read-only `window` property.

### Fixed

- **The app did not start in a real WebView.** Declaring `var history` at the
  top level collided with the read-only `window.history`, so `app.js` threw on
  load and nothing after it ran. jsdom accepted it, which is why the tests
  missed it; the variable is now `historyMap`. The new globals test guards
  against the same class of bug.
- On touch screens the settings and theme buttons stayed highlighted after a
  tap. The hover rule now only applies to devices with a fine pointer.
- Rating a session wrote to the browser's `window.history` instead of the saved
  history: the rating overwrote that day's sessions and minutes with zeros. It
  now uses the shared history map, and the games smoke test covers it.

### Tests

- `yarn test` now runs the core tests and the global-scope check.

## 6.16.0 — 2026-12-13

### Changed

- Split the single controller into four classic scripts with a fixed load
  order: `core.js` (pure logic), `app.js` (controller), `games.js` (114 games),
  `boot.js` (initialisation). `app.js` dropped from 8657 to about 1550 lines.
- Moved the build entry point to `scripts/build.sh`; it now resolves the SDK
  from `ANDROID_HOME`, supports unsigned builds with `SKIP_SIGN=1`, and can sign
  from a CI keystore.
- Adopted the golden-repo house standard: README order, PRODUCT, DESIGN,
  AGENTS, CHANGELOG, community files, workflows and the docs index.
- Added a landing page in `docs/` published with GitHub Pages, and wrote the
  repository documents in English.

### Fixed

- A duplicated `HISTK`/`history`/`seedHistory` block inside `complete()` that
  re-read history from storage in the middle of finishing a focus session.
- Small UI targets and missing keyboard focus: steppers are now 44 px, switches
  52 by 32 px, game toggles 44 px tall, and `:focus-visible` draws a lime outline.
- Dialogs and onboarding scroll instead of clipping on short screens; long
  scrambled words wrap instead of overflowing.

### Tests

- Added `tests/core.test.js` with 40 assertions over the pure core and
  `tests/smoke-games.js`, which opens all 114 games in jsdom.

## 6.15.0 — 2026-12-12

### Added

- A pure `core.js` module and a single storage boundary (`MonoStore`), with the
  first unit tests.
- `ARCHITECTURE.md`, later moved to `docs/architecture.md`.

## 6.14.0 — 2026-12-12

### Changed

- Delivered the previous release with the games on their own tab and the timer
  screen kept clean.
