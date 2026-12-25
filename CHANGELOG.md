# Changelog

All notable changes to Limodoro. Versions are ordered newest first, in the
Keep a Changelog format.

## [Unreleased]

### Added

- Nothing yet.

## 6.21.0 — 2026-12-25

### Added

- 100 new offline mini-games across five lazy-loaded thematic packs (80 to 180
  total, 540 stars): `pack-arcade.js` (20 Canvas arcade/physics games),
  `pack-puzzle.js` (20 solver-verified logic and paper puzzles),
  `pack-board.js` (20 classic board and strategy games with verified mate-in-1
  chess puzzles), `pack-cards.js` (20 card, solitaire, dice, and casino games),
  and `pack-brain.js` (20 word, trivia, music, perception, and brain games),
  with live filter chip counts, expanded `VIRAL_IDS`, and `registerGame()`.
- Unified Limodoro emblem across the Android launcher icon (`res/mipmap-*`
  legacy full-bleed icons plus API 26+ adaptive icon in
  `res/mipmap-anydpi-v26/ic_launcher.xml` and `ic_launcher_foreground.png`),
  in-app topbar `.brand-mark` (`assets/logo.png`), favicon, and onboarding
  step 0.

### Changed

- Replaced the 550 ms `document.startViewTransition()` clip-path reveal and
  `body` color/background transitions with an instant single-frame theme switch
  using `html.theme-switching`, eliminating WebView stalls and dropped rapid
  taps while caching `lastAppliedTheme` and `lastAppliedFlavor` to skip
  redundant `NativeBridge.setTheme` calls on flavor-only updates.
- Added CSS containment (`contain: layout style`, `content-visibility: auto`,
  `contain-intrinsic-size: auto 116px`) and transform-only transitions on
  `.game-tile` for fast theme switching and scrolling across all 180 tiles.
- Cached hot timer/theme DOM refs in `els`, memoized `stroke-dashoffset` and
  ring-thumb transforms, and aligned timer ticks from 100 ms to 250 ms to match
  the `.ring-prog` transition.
- Allocated the fullscreen `#fx` confetti canvas lazily only while particles
  are active, keeping it hidden and unallocated at rest.
- Updated `FLAVORS` to store high-contrast dark and light swatch colors so
  accent dots remain visible on light surfaces, and updated inline `<head>`
  startup script to set `colorScheme` and `<meta name="theme-color">` before
  first paint.
- Updated onboarding step 2 copy to reflect 180 offline mini-games.

### Fixed

- Fixed `#testHaptic` mutating `settings.haptics` for 900 ms (closing settings
  during that window persisted `haptics: true`) by adding an optional `force`
  parameter to `buzz(name, force)`.
- Guarded `openDialog()` close timeout with `!sc.classList.contains('show')` so
  a stale timer cannot hide a newly reopened dialog.
- Added `pointerId` tracking and `{ passive: false }` `pointermove` handling to
  `sheetDrag`.
- Fixed landscape `.main` grid to define 4 rows with `.timer` spanning `1 / 5`
  and `.dock` placed in row 4.
- Replaced fixed inline width on `#ambSeg` with responsive CSS constraints for
  narrow 360 px viewports.

## 6.20.0 — 2026-12-23

### Fixed

- Block Blast drop precision: added `MonoCore.blockBlastBestAnchor` with lift
  offset (`DRAG_LIFT = 72`), grid inset compensation, `pointerId` /
  `setPointerCapture` / `pointercancel` handling, `lastPv` lift-jitter fallback,
  tap-to-place centering, and hidden empty bbox cells.
- Shared game framework and modal stacking: added missing `closeInfo()`, fixed
  `openScoreboard()` / `closeScoreboard()` `.show` transition (using synchronous
  reflow instead of an extra `requestAnimationFrame`), raised `#infoScrim`
  (`z-index: 85`) and `#dialogScrim` (`z-index: 88`) above `#gameView` (`80`)
  and `#scoreboardScrim` (`75`), allowed `score === 0` wins for `dir: 'low'`
  metrics in `MonoCore.recordGameResult`, rejected `<= 0` high-score wins in
  `inferWinAndScore()`, and added lifecycle guards in `mountStick()`.
- Critical gameplay and logic bugs across the 80 games: Checkers diagonal
  direction, AI turn lock, and multi-jump chain handling; Pac-Man ghost-house
  exit `(5,4)`, pre/post-move collision checks, and death reset; Word Search
  victory preservation, guaranteed 8-word placement, and straight-line drag;
  Flow and Zip in-place drag rendering without DOM teardown and Zip early
  final-checkpoint rejection; Water Sort `undo` restoring the extra tube; Whack
  auto-despawn timers for bombs and moles; Math answer shuffling; Pairs overlay
  removal and collision-free values; Chimp 8-round scoring and safe `.done`
  taps; Sudoku unique-solution generator (MRV bitmask check) and `.board-cell.sel`
  highlight; Mahjong solvable deals, `'flight'` icon fix, and mismatch move
  counting; Bowling 10th-frame bonus rolls; Poker Dice 5-of-a-kind scoring;
  Invaders direction-aware edge bounce; Golf substep collision and push-out;
  Mines cell sizing and light-theme `.n1` contrast; Nonogram clue sizing and
  clue-matching win check; Geese markers, transitions, and score labels;
  ReactSound false-start handling; plus timer cleanup, turn locks, pointer
  capture, and range/copy fixes across the remaining games.

### Changed

- Added `canvasTheme()` and updated 12 canvas/arcade games (`breakout`, `pong`,
  `suika`, `tetris`, `stack`, `flappy`, `dodge`, `asteroids`, `invaders`,
  `basketball`, `darts`, `rhythm`) so HUD elements, balls, and paddles remain
  readable in the light theme.
- Switched Pac-Man, Sokoban, and Maze grids to `DIV` cells for reliable touch
  swiping alongside the virtual thumbstick.
- Adjusted `stop` and `tower` star thresholds and updated `stop` and `pairs`
  descriptions in `GAME_INFO`.

## 6.19.0 — 2026-12-23

### Added

- Universal offline progress and personal scoreboard system across all 80 games:
  per-game `plays`, `wins`, `streak`, `bestStreak`, `level`, `best`, 1-3 SVG
  stars, and Top-5 sorted scoreboards persisted via `MonoStore` under
  `pomo.v2.gameProgress`.
- Games tab progress bar (`#gamesProgressBar`), viral hits strip (`#hitsStrip`),
  star pips and personal bests on tiles, personal Top-5 scoreboard in
  `gameLobby`/`gameFinish` with new-record badge, and global scoreboard modal
  (`#scoreboardScrim`, handled in `window.__back()`).
- Backup export and validated import (`MonoCore.validateBackup`) now preserve
  `gameProgress` with prototype-pollution filtering and backward compatibility
  for older backups without game progress.
- Eight new viral offline games tailored for long flights (72 -> **80 games**):
  `Блок-Бласт` (`blockblast`), `Слияние` (`suika`), `Сортировка колб`
  (`watersort`), `Связи` (`connections`), `Поток` (`flow`), `Зип` (`zip`),
  `Стек` (`stack`), and `Косынка` (`solitaire`).
- Pure game engines and progress helpers in `assets/core.js`:
  `sanitizeGameProgress`, `computeGameStars`, `recordGameResult`,
  `summarizeGameProgress`, `blockBlastCanPlace`, `blockBlastPlace`,
  `waterSortCanPour`, `waterSortPour`, `waterSortIsSolved`, `ticTacToeBestMove`
  (minimax), `connect4BestMove` (alpha-beta), and `reversiBestMove`
  (positional/mobility alpha-beta).
- Lightweight Web Audio SFX helper (`playGameTone`) gated by `settings.sound`
  and new Material SVG icons (`water`, `link`, `spark`, `cards`, `undo`,
  `hint`, `starOutline`).

### Changed

- Replaced all raw arcade animation loops with a delta-time-safe `startLoop`
  helper (`dt` clamped for 60/120 Hz and background tab resumes) and unified
  DPR-aware canvas setup across 14 upgraded canvas/sport games (`breakout`,
  `flappy`, `pong`, `dodge`, `tetris` with ghost/next/hold/wall-kick,
  `asteroids`, `invaders`, `runner`, 5-hole slingshot `golf`, `basket`, `darts`,
  `rhythm`, `penalty`, `bowling`).
- Upgraded board, puzzle, word, card, and classic games (65 of 80 games new or
  rebuilt): Sudoku pencil notes/highlights/undo/hint, SVG Hangman, dice/card
  UI upgrades, Reversi hint dots and last-move highlights, stronger AI in
  Tic-Tac-Toe, Connect 4, Reversi, Checkers, Gomoku, Mancala, and Battleship,
  plus refreshed `lights`, `p15`, `nonogram`, `mahjong`, `maze`, `remember`,
  `simon`, `nim`, `tower`, `dots`, `peg`, `frogger`, `pacman`, `order`, and
  `queens`.
- Expanded verified offline puzzle and Russian word banks: 25 Connections packs
  (100 categories, 400 unique Cyrillic words), 18 100%-fill Hamiltonian Flow
  puzzles, 15 Hamiltonian Zip puzzles, 15 BFS-verified Sokoban levels, 347
  5-letter Wordle nouns, 16 symmetric `3x3` Crossword squares with clues, 21
  BFS-verified Ladder chains, 140 Anagram words, 6-category Hangman bank, and 10
  Word Search packs.
- Bumped version to `6.19` (`versionCode="49"`, `package.json` `6.19.0`,
  `assets/index.html` `Limodoro 6.19`).
- Replaced the 4-button arrow bar with a persistent virtual thumbstick
  (`.vstick`, `makeStickHtml`/`mountStick`) in Snake, Sokoban, Frogger, Pac-Man,
  and Maze with smooth direction switching, hold auto-repeat on step-based
  boards, and retained swipe and keyboard controls.

### Fixed

- Fixed Mancala horizontal overflow on 412 px viewports (`minmax(0, 1fr)` grid
  columns, compact store width, `min-width: 0` on pits).
- Fixed typos in Connections word packs (`шёлк`, `маслёнок`) and description
  copy (`Встроено 25 наборов`).
- Removed duplicate `startLoop` definition and enforced zero raw
  `requestAnimationFrame` loops outside `startLoop` and reveal transitions.
- Fixed Dots & Boxes edge click interception by adding `db-edge` positioning and
  removing stale `::after` overlay rules and negative `margin-left` offsets.
- Fixed invisible black SVG tile icons in Mahjong by restoring the `.mah-tile`
  class and adding a global `.board-cell svg` `fill: currentColor` safeguard.
- Fixed blank `#tLeft` / `#tRight` buttons in Tetris by adding flex alignment
  and `.mini-act svg` sizing/fill rules.
- Fixed `.wordle-grid` missing `grid-template-columns: repeat(5, 1fr)` (was
  stacking 30 tiles into a single column) and added missing styles for
  `.wordle-kb`/`.wordle-krow`/`.wordle-key`, Hangman `.hang-kb` (44 px keys),
  Reaction `.rx-zone`, Stroop `.st-btns`, and Taps `.tp-pad`.
- Fixed Nonogram drag painting by updating cells in place instead of rebuilding
  the DOM inside `pointerdown`/`pointerenter`.
- Added `.chk-dark` alternating checkerboard contrast in Checkers and Queens,
  `.sudoku-fixed` styling for given Sudoku cells, balanced row wrapping plus
  move-decrementing undo and pre-solved-tube guard in Water Sort,
  `touch-action: none` on `#snGrid` in Snake, faster initial obstacle spawn and
  light-theme score ink in Runner, and explicit `won: true` / `numScore` (plus
  dynamic `total` share text in `startAim`) across `aim`, `memory`, and
  `reactsound`.

### Tests

- `yarn test` runs `tests/core.test.js` (190 assertions), `tests/globals.test.js`
  (349 declarations checked, version 6.19), and `tests/app.test.js` (56
  assertions including `gameProgress` backup round-trip and `#scoreboardScrim`
  back navigation).
- `yarn test:games` verifies all 80 games open, start, record `gameProgress`,
  render `.lobby-board`, contain zero raw rAF loops, ship expanded puzzle and
  word banks, and pass playtest regression checks (`mahjong`, `dots`,
  `watersort`, `.wordle-grid`, required CSS classes;
  `opened 80 started 80 / 80 errors 0`).
- Verified all 80 games with real interactive Chromium playtesting at 412x915
  (taps, swipes, CDP touch drags, puzzle solvers, undo/hint/replay, scoreboard
  integrity, and visual screenshot review in dark and light themes: `80/80 PASS`,
  `0 FAIL`, `0` post-close errors, `0` NaN in scoreboard).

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
