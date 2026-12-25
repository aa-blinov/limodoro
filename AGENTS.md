# AGENTS.md — agent context for Limodoro

Limodoro is a pomodoro timer for Android: a single WebView, four classic
JavaScript files, and a native foreground service. This file is the re-entry
surface for whoever works on it next.

## Run / build / test

```sh
yarn install                 # jsdom, only for controller and game tests
yarn test                    # core.test.js, globals.test.js, app.test.js
yarn test:games              # node tests/smoke-games.js (all 180 games)
yarn build                   # sh scripts/build.sh -> build/Pomodoro.apk (needs KS_PASS)
SKIP_SIGN=1 sh scripts/build.sh   # unsigned APK, for CI
```

Build tools: JDK 17 and an Android SDK with build-tools 29+ and platform-34. JDK 21 makes d8 8.2.2 crash on the anonymous class in TimerService. `scripts/build.sh`
looks for them in `ANDROID_HOME` first, then at `/opt/android-platform34` and
`/opt/android-bt/android-14` on the owner's machine. `aapt`, `javac`, `d8`,
`zipalign` and `apksigner` are resolved from `PATH` or `$ANDROID_HOME/build-tools/*`.

## Where things live

| Path | What it is |
| --- | --- |
| `assets/core.js` | Pure logic, no DOM, exported for Node tests. |
| `assets/app.js` | Controller: timer state, settings, themes, audio, stats, backup, lazy loader. |
| `assets/games.js` | Game registry, universal progress/scoreboards, and base 80 games, lazily loaded on Games tab. |
| `assets/pack-*.js` | 5 thematic lazy-loaded packs (`arcade`, `puzzle`, `board`, `cards`, `brain`), 20 games each (180 total). |
| `assets/boot.js` | Initialisation, loaded last on startup. |
| `assets/index.html` | Markup, including the eager script tags in load order. |
| `assets/styles.css` | Design tokens and styles (including landscape layout). |
| `src/cloud/timer/neo/` | `MainActivity` (WebView, file chooser, unified audio, bridge), `TimerService`. |
| `tests/` | Core, globals/version/security, controller, and game smoke/invariant tests. |
| `docs/` | Architecture and documentation index. |
| `scripts/build.sh` | The only build entry point. |

## Traps

- **Load order is the contract.** `core.js`, `app.js`, `boot.js` load eagerly in
  order; `games.js` loads lazily when the user opens the Games tab, followed by
  the 5 `pack-*.js` files in parallel (classic scripts sharing global scope). Moving a script tag breaks startup silently.
- **The native service owns the countdown when hidden.** It uses
  `elapsedRealtime()`, `AlarmManager`, and a native Notification chronometer,
  checking `MainActivity.appInForeground` to avoid duplicate alarms. Do not add
  a second alarm path.
- **The ring changes one session.** It must never write durations back to
  settings; settings sliders are the base values.
- **Storage goes through `MonoStore`.** There are no direct `localStorage` calls
  in `app.js`; add none. Corrupt JSON must not throw.
- **The version lives in three files.** `AndroidManifest.xml` (`versionCode`,
  `versionName`), the version line in `assets/index.html`, and `package.json`.
  `tests/globals.test.js` and CI verify they match. Bump all three and add a
  `CHANGELOG.md` entry.
- **The signing key and password are never committed.** `keys/` is ignored and
  `scripts/build.sh` refuses to sign without `KS_PASS`. CI builds are unsigned
  unless `KS_BASE64` and `KS_PASS` are provided.
- **Canvas games are not exercised on a device by the pipeline.** jsdom stubs
  canvas, so the smoke test proves they mount, not that they play correctly.

## Rails

- Keep `core.js` pure: no DOM, no timers, no network, so the Node tests can run
  without a browser.
- New pure logic gets a failing test in `tests/core.test.js` first.
- UI targets stay at 44 dp or larger; secondary text at 12 px or larger.
- No emoji in documents; the interface uses Material SVG icons.
- No network calls, analytics or accounts.
