---
name: Limodoro
description: Pomodoro timer interface in the blinov.monster house style: dark surfaces, lime accent, mono numerals and a serif for prose.
colors:
  accent: "#95d600"
  on-accent: "#13171f"
  bg-dark: "#13171f"
  surface-dark: "#181c25"
  border-dark: "#202632"
  text-dark: "#c2c7d0"
  strong-dark: "#e9ecef"
  muted-dark: "#8a93a4"
  bg-light: "#f5f5ef"
  surface-light: "#ffffff"
  text-light: "#30343b"
  accent-light: "#4e7000"
typography:
  body:
    fontFamily: "JetBrains Mono Variable, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  reading:
    fontFamily: "Literata Variable, Georgia, serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  title:
    fontFamily: "JetBrains Mono Variable, ui-monospace, monospace"
    fontSize: "31px"
    fontWeight: 700
    lineHeight: 1.15
  display:
    fontFamily: "JetBrains Mono Variable, ui-monospace, monospace"
    fontSize: "clamp(64px, 23vw, 100px)"
    fontWeight: 700
    lineHeight: 1.15
rounded:
  sm: "4px"
  md: "5px"
  lg: "8px"
  xl: "12px"
  full: "999px"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
---

# Design System: Limodoro

## Overview

The interface borrows the blog's restraint: a near-black field, one accent, and
type that does the work that decoration would otherwise do. The timer is the
largest object on the screen; everything else recedes until it is needed. The
creative north star is "a quiet instrument": a stopwatch on a desk, not a
dashboard.

## Colors

Dark is the default and the reference. Background `#13171f`, raised surfaces
`#181c25` and `#202632`, body text `#c2c7d0`, emphasis `#e9ecef`, muted labels
`#8a93a4`, and a single lime accent `#95d600` reserved for the active state,
the ring progress and primary actions. Accent flavours swap only the accent:
white, orange, cyan, yellow and violet.

Light theme keeps the same structure inverted: warm paper `#f5f5ef`, white
cards, `#30343b` text, and a darkened accent `#4e7000` so lime does not fail
contrast on light. Danger `#e06c75` (dark) and `#b3261e` (light) mark destructive
actions only.

## Typography

Two bundled variable fonts, no network. JetBrains Mono carries the interface,
the ring digits and every number: it makes the countdown tabular and calm.
Literata carries reading text where a serif helps, such as onboarding and longer
explanations.

Scale runs from 12 px for the smallest secondary copy to a display size that
scales with the viewport (`clamp(64px, 23vw, 100px)`). The minimum for any label
is 12 px; body copy is 15 px. Numerals are always monospaced so the timer does
not shift as digits change.

## Layout

A single centred column, maximum width 680 px, with a fixed top bar and a bottom
navigation of two tabs (timer, games). The ring is sized in viewport units so it
fits a phone held in one hand: `min(88vw, 54vh, 430px)`. Spacing follows a 4 px
grid, with 8/12/16 px for the common gaps and 24 px inside sheets. Controls are
at least 44 dp tall, 48 dp where the layout allows.

## Elevation & Depth

Depth is drawn with borders, not shadows. Surfaces sit one step lighter than the
background and are separated by a 1 px border (`#202632`, stronger `#2a3140`).
Sheets and dialogs are the only elements that cast a shadow, and only enough to
lift them above the scrim. Nothing floats without a border.

## Shapes

Corners are small and consistent: 4 px for controls, 5 px for the default block,
8 px for sheets, 12 px for large dialogs, full round for the ring and the switch
thumb. The ring is the one circular shape and it earns it: it is the progress
display, not an ornament.

## Components

- **Ring**: SVG progress arc with 60 minute ticks, a draggable dot, and the time
  centred in mono. Dragging sets the current session only.
- **Primary button**: lime fill with dark ink, full width in its column.
- **Ghost button**: transparent with a 1 px border and muted ink.
- **Stepper**: two 44 px square buttons around a monospaced value.
- **Switch**: 52 by 32 px track with a 16 px thumb; the accent marks "on".
- **Sheet and dialog**: bordered surface, 24 px padding, scrollable when tall.
- **Game tile**: bordered card with icon, title and an info affordance.

## Do's and Don'ts

Do keep one accent per screen and let the timer dominate. Do keep borders thin
and radii small. Do write state in words as well as colour.

Don't add gradients as decoration, don't use a second accent for emphasis, and
don't let a control fall below 44 dp. Don't put emoji in the interface or the
documents, and don't introduce a web font that is not bundled.
