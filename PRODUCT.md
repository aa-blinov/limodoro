# Product

<!-- impeccable:product-schema 1 -->

## Platform

Android. One application, `cloud.timer.neo`, a single WebView for the interface
and a native foreground service for the countdown. minSdk 23, targetSdk 34.
The Android build is produced without Gradle: aapt, javac, d8, zipalign and
apksigner, wrapped in `scripts/build.sh`.

## Users

The primary user is one person who wants to work in focused blocks and rest in
between, on their own phone, offline. They open the app, start a focus session,
put the phone face down, and expect the alarm to fire on time even with the
screen off. During a break they want something small to do that is not social
media; the games exist for that minute.

A secondary user is anyone who lands on the repository and wants either the
APK or the source. They are deciding in about a minute whether the project
does what they need.

## Product Purpose

Limodoro runs a classic pomodoro cycle and keeps the boundaries of a session
visible: a ring for the remaining time, a phase name, the next phase. It exists
because most timers either demand an account or hide the interval behind a
subscription, and because a break with nothing to do turns into a longer break.

Success for the user: the timer is running when they look up, the alarm is
audible with the screen off, and their day totals are waiting in the app.
Success for the product: the APK installs over the previous version, works
offline, and never asks for data it does not need.

## Positioning

The mechanism nothing else in the category copies: the whole product is one
WebView plus a native timer service, with the logic split into a pure,
Node-testable core and a separate game library. That keeps the app small,
buildable without Gradle, and honest about what it stores: preferences and
counters in `localStorage`, nothing sent anywhere.

## Operating Context

Used on a phone, often with the screen off or the app in the background. The
session is the unit of attention; the user does not watch the screen. Sessions
are short enough that a missed alarm is obvious, so the native service, not the
JavaScript tick, owns the countdown when the document is hidden.

There is no server, no account, no sync. A user who changes phones starts from
zero unless they export their history.

## Capabilities and Constraints

Capabilities: configurable focus, short and long breaks; long-break interval;
auto-start; six built-in sounds plus atomic imported audio; adjustable haptics;
light, dark and system themes with six accent palettes; landscape and
split-screen support; daily goal and history; quality rating; JSON export and
validated backup import (including game progress); and 80 distinct offline
games (including 8 viral hits: Block Blast, Suika, Water Sort, Connections, Flow,
Zip, Stack, Solitaire) across reaction, logic, word and arcade categories with
search, recents, in-lobby mode selectors, 1-3 star mastery, Top-5 personal
scoreboards, and a global scoreboard modal.

Constraints, stated plainly:

- No network access, analytics or crash reporting.
- No accounts or cloud sync.
- No home-screen widget yet.
- Canvas games are code-reviewed and smoke-tested in jsdom by CI (and verified
  in headless Chromium during release prep), not exercised on a physical device
  by the build pipeline.
- The signing key is not in the repository, so public CI builds are unsigned.

## Brand Commitments

The visual language follows the owner's blog: dark `#13171f`, lime `#95d600`,
JetBrains Mono for interface and numbers, Literata for reading text, thin
borders, restrained radii, no gradients as decoration. Materials are local
fonts; the app must render identically offline.

Voice: facts, no hype, Russian in the interface. No emoji in the product
documents. Motion is quick and functional, never the point.

## Evidence on Hand

Real: the Android source, the four JavaScript modules, the test suite
(`tests/core.test.js`, 190 assertions; `tests/globals.test.js`, 349
declarations plus version/password checks; `tests/app.test.js`, 56 assertions),
the jsdom game test (`tests/smoke-games.js`) that opens and starts all 80 games
and checks gameplay and progress invariants, headless Chromium verification of
all 80 games at 412x915, and APKs built by `scripts/build.sh`.

Not available: user counts, retention, testimonials, screenshots from a
physical device, or any measurement made outside a desktop/headless browser.

## Product Principles

- The timer must be correct with the screen off; everything else is secondary.
- Settings are the source of truth for durations; the ring changes one session
  only and never rewrites them.
- The main screen stays clean; games live on their own tab and opening one
  pauses the timer.
- Every control has a hit area usable with a thumb; no target below 44 dp.
- If a feature needs an account or a network call, it is out.

## Accessibility & Inclusion

Text sizes are floored at 12 px for secondary copy; interactive targets are at
least 44 dp, with 48 dp where space allows. Controls carry labels and the theme
follows the system setting. Haptics can be turned off or softened. Colour is
never the only signal: phase, state and results are written out in words.
