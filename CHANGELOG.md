# Changelog

All notable changes to Limodoro. Versions are ordered newest first, in the
Keep a Changelog format.

## [Unreleased]

### Added

- Nothing yet.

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
