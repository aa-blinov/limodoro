# Screenshots

These are renders of the real app running in Chromium 125 (125.0.6422.26) at a
412 × 915 viewport with device scale factor 2, using the same HTML, CSS and
scripts that the APK loads in its WebView. No device was involved and the
system status bar is not shown.

To reproduce: serve `assets/` locally and run the Playwright capture script used
for this set, or open the app in Chrome DevTools device mode at the same
viewport.

| File | State |
| --- | --- |
| `timer-focus-dark.png` | A focus session in progress, dark theme, session 4 of 4 |
| `timer-idle-dark.png` | Idle timer, dark theme |
| `timer-light.png` | Idle timer, light theme |
| `timer-after-tap.png` | Light theme after tapping the theme and settings buttons; both stay muted |
| `settings-dark.png` | Settings sheet with live statistics and intervals |
| `games-dark.png` | Games tab, all categories |
| `game-memory-dark.png` | A single game open (memory) |

PNG, lossless, dark and light theme as named. The names describe the state, so
the README and the site can link to stable paths.
