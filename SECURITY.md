# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 6.x | Yes |
| 5.x and older | No |

## Reporting a vulnerability

Report it privately through GitHub's
[private vulnerability reporting](https://github.com/aa-blinov/limodoro/security/advisories/new),
or to the address in the repository owner's profile.

Please include:

- what the problem is, and which file or command is involved,
- how to reproduce it,
- the impact you expect.

You should get an acknowledgement within a few days. If the report is valid, a
fix and a release follow; if it is not, you will be told why.

## What counts as a vulnerability

Limodoro makes no network requests and has no account. Its security surface is:

- **the WebView bridge.** `NativeBridge` exposes theme, sharing, sound import,
  haptics and timer control to page JavaScript. A way to call it from content
  the app did not author is a vulnerability.
- **imported sound files.** The app copies a user-chosen file into internal
  storage. Path traversal, writing outside the app directory, or reading an
  arbitrary file is a vulnerability.
- **local storage handling.** A crafted `localStorage` value that crashes
  startup or escapes into code execution.
- **the dependency tree.** A vulnerable build tool or bundled library.

Out of scope: the alarm not firing because the OS killed the service, and any
behaviour that requires a rooted device or a modified APK.
