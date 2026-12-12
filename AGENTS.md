# AGENTS.md — agent context for Limodoro

Limodoro is a pomodoro timer for Android: a single WebView, four classic
JavaScript files, and a native foreground service. This file is the re-entry
surface for whoever works on it next.

## Run / build / test

```sh
yarn install                 # jsdom, only for the game smoke test
yarn test                    # node tests/core.test.js
yarn test:games          # node tests/smoke-games.js
yarn build               # sh scripts/build.sh -> build/Pomodoro.apk
SKIP_SIGN=1 sh scripts/build.sh   # unsigned APK, for CI
```

Build tools: JDK 17 and an Android SDK with build-tools 29+ and platform-34. JDK 21 makes d8 8.2.2 crash on the anonymous class in TimerService. `scripts/build.sh`
looks for them in `ANDROID_HOME` first, then at `/opt/android-platform34` and
`/opt/android-bt/android-14` on the owner's machine. `aapt`, `javac`, `d8`,
`zipalign` and `apksigner` must be on `PATH` when the defaults are absent.

## Where things live

| Path | What it is |
| --- | --- |
| `assets/core.js` | Pure logic, no DOM, exported for Node tests. |
| `assets/app.js` | Controller: timer state, settings, themes, audio, stats. |
| `assets/games.js` | Game registry and all 114 games. |
| `assets/boot.js` | Initialisation, loaded last. |
| `assets/index.html` | Markup, including the script tags in load order. |
| `assets/styles.css` | Design tokens and styles. |
| `src/cloud/timer/neo/` | `MainActivity` (WebView and bridge), `TimerService`. |
| `tests/` | Core unit tests and the jsdom game smoke test. |
| `docs/` | Architecture and documentation index. |
| `scripts/build.sh` | The only build entry point. |

## Traps

- **Load order is the contract.** `core.js`, `app.js`, `games.js`, `boot.js`.
  The files are classic scripts sharing global scope; moving a script tag breaks
  startup silently rather than loudly.
- **The native service owns the countdown when hidden.** The JavaScript tick
  pauses on `document.hidden`; the service raises an alarm flag consumed on
  return. Do not add a second alarm path, or it fires twice.
- **The ring changes one session.** It must never write durations back to
  settings; settings sliders are the base values.
- **Storage goes through `MonoStore`.** There are no direct `localStorage` calls
  in `app.js`; add none. Corrupt JSON must not throw.
- **The version lives in two files.** `AndroidManifest.xml` (`versionCode`,
  `versionName`) and the version line in `assets/index.html`. Bump both, and add
  a `CHANGELOG.md` entry. `package.json` carries the display version too.
- **The signing key is never committed.** `keys/` is ignored. CI builds are
  unsigned unless `KS_BASE64` is provided.
- **Canvas games are not exercised on a device by the pipeline.** jsdom stubs
  canvas, so the smoke test proves they mount, not that they play correctly.

## Rails

- Keep `core.js` pure: no DOM, no timers, no network, so the Node tests can run
  without a browser.
- New pure logic gets a failing test in `tests/core.test.js` first.
- UI targets stay at 44 dp or larger; secondary text at 12 px or larger.
- No emoji in documents; the interface uses Material SVG icons.
- No network calls, analytics or accounts.
