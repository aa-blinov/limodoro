# Changelog

All notable changes to Limodoro. Versions are ordered newest first, in the
Keep a Changelog format.

## [Unreleased]

### Added

- Nothing yet.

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
