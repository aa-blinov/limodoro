# Limodoro

A pomodoro timer for Android in the style of the [blinov.monster](https://blinov.monster)
blog: dark ground, lime accent, JetBrains Mono and Literata, and 114 small games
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
`build/Pomodoro.apk`.

## What it does

- **Pomodoro** with the classic intervals: 25 minutes of focus, 5 of short rest,
  15 of long rest, and a long break every four sessions. The values are editable.
- **A draggable ring** that changes the current session only and never rewrites
  your saved settings.
- **A background timer**: a foreground service keeps the countdown alive with the
  screen off and fires the alarm on time.
- **Sound and haptics**: six built-in signals, importing your own audio, and an
  adjustable strength for the tactile feedback.
- **Statistics**: sessions and minutes by day, a daily goal, a weekly chart, a
  quality rating, and an export of the history.
- **Theming**: light, dark and system modes, with six accent palettes.
- **Games** on their own tab: logic, reaction, memory, arcade and board.

## Development

The code is split into a pure core, a controller, the games and the boot step;
the layers and their boundaries are described in
[docs/architecture.md](docs/architecture.md).

```sh
yarn install
yarn test              # unit tests for the core
yarn test:games        # opens all 114 games in jsdom
yarn build             # builds the APK
```

Layout: `assets/core.js` (pure functions, no DOM), `assets/app.js` (timer,
settings, themes, audio, statistics), `assets/games.js` (the games),
`assets/boot.js` (startup), `src/cloud/timer/neo/` (the WebView and the
foreground service), `tests/`.

Signing: the key is not in the repository. Put it in `keys/keystore.jks` to sign
a build, or set `SKIP_SIGN=1` to get an unsigned APK.

## License

The project is released under the [MIT license](LICENSE). Copyright (c) Alexander
Blinov.
