# Limodoro

A pomodoro timer for Android in the style of the [blinov.monster](https://blinov.monster)
blog: dark ground, lime accent, JetBrains Mono and Literata, and 180 small games
for the breaks. It runs offline, with no account and no network requests.

## Install

The ready APK is on the Releases page: download the latest one and install it,
allowing installs from unknown sources. The package is `cloud.timer.neo`, so
updates install over the previous version and keep your settings and statistics.

Build it yourself:

```sh
sh scripts/build.sh
```

You need JDK 17 and an Android SDK with build-tools 29+ and platform-34. The script finds it
through `ANDROID_HOME` or the default locations and writes the result to
`build/Pomodoro.apk` (set `KS_PASS` when signing, or `SKIP_SIGN=1` for unsigned).

## What it does

- **Pomodoro** with the classic intervals: 25 minutes of focus, 5 of short rest,
  15 of long rest, and a long break every four sessions. The values are editable.
- **A draggable ring** that changes the current session only and never rewrites
  your saved settings.
- **A background timer**: a foreground service with exact alarms and a native
  notification chronometer keeps the countdown accurate with the screen off.
- **Sound and haptics**: six built-in signals, atomic custom audio import, and
  adjustable strength for tactile feedback.
- **Statistics**: sessions and minutes by day, a daily goal, a weekly chart, a
  quality rating, plus JSON export and validated backup import (including game
  progress and scoreboards).
- **Theming**: light, dark and system modes, six accent palettes, and
  landscape/split-screen support.
- **Games** on their own tab: 180 distinct offline games across arcade, logic,
  board, card, word, and reaction categories (including Block Blast, Suika,
  Water Sort, Connections, Flow, Zip, Stack, Solitaire, Doodle Jump, Bubble
  Shooter, Pinball, Match-3, Rush Hour, Lines 98, Spider, Durak, and Spelling
  Bee), search, recent shortcuts, in-lobby mode selectors, 1-3 star mastery,
  per-game Top-5 scoreboards, and a global scoreboard modal, loaded lazily on
  first visit.

## Screenshots

| Focus, dark | Settings | Games |
| --- | --- | --- |
| ![Focus session in the dark theme](docs/screenshots/timer-focus-dark.png) | ![Settings with statistics](docs/screenshots/settings-dark.png) | ![The games tab](docs/screenshots/games-dark.png) |

These are the real app rendered in Chromium at a phone viewport, not
screenshots from a physical device; the full set, including the light theme, is
in [docs/screenshots](docs/screenshots).

## Development

The code is split into a pure core, a controller, lazily loaded games and the
boot step; the layers and their boundaries are described in
[docs/architecture.md](docs/architecture.md).

```sh
yarn install
yarn test              # core logic, global-scope/version check, controller tests
yarn test:games        # opens, starts and verifies all 180 games in jsdom
yarn build             # builds the APK
```

Layout: `assets/core.js` (pure functions, no DOM), `assets/app.js` (timer,
settings, themes, audio, statistics), `assets/games.js` + `assets/pack-*.js`
(180 games across 5 lazy-loaded packs), `assets/boot.js` (startup),
`src/cloud/timer/neo/` (the WebView and the foreground service), `tests/`.

Signing: the key is not in the repository. Put it in `keys/keystore.jks` to sign
a build, or set `SKIP_SIGN=1` to get an unsigned APK.

## License

The project is released under the [MIT license](LICENSE). Copyright (c) Alexander
Blinov.
