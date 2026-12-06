---
name: AutoPilot AI — Showroom & Service-Advisor System
description: Machined-aluminum daylight showroom palette and engineering precision UI for 3D vehicle digital twin diagnostics.
colors:
  bg-canvas: "#eef0f3"
  surface-primary: "#ffffff"
  surface-muted: "#e3e6ec"
  surface-inset: "#f6f7f9"
  border-subtle: "#d0d5dd"
  border-strong: "#adb5c2"
  text-primary: "#14171c"
  text-secondary: "#373e4a"
  text-muted: "#525a67"
  accent-customer: "#1d4ed8"
  accent-mechanic: "#b45309"
  status-green: "#059669"
  status-amber: "#d97706"
  status-red: "#dc2626"
  status-grey: "#64748b"
typography:
  display:
    fontFamily: "Barlow, Public Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "4px"
  md: "8px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary-customer:
    backgroundColor: "{colors.accent-customer}"
    textColor: "{colors.surface-primary}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  button-primary-mechanic:
    backgroundColor: "{colors.accent-mechanic}"
    textColor: "{colors.surface-primary}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  showroom-panel:
    backgroundColor: "{colors.surface-primary}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
---

## Overview

AutoPilot AI uses a daylight-legible **Bright Showroom & Service-Advisor Light System** modeled on machined aluminum, porcelain service-desk forms, and well-lit workshop inspection bays. The 3D Bajaj Pulsar NS200 and Front Disc Brake exploded assembly sit inside an `#e5e8ed` cyclorama studio while diagnostic controls stay flat, high-contrast, and free of dark-mode neon glows.

## Colors

- **Canvas & Surfaces:** `#eef0f3` canvas (`--bg-canvas`), `#ffffff` primary panels (`--surface-primary`), `#e3e6ec` segmented rails (`--surface-muted`), `#f6f7f9` inset spec wells (`--surface-inset`).
- **Ink:** `#14171c` primary headings & data, `#373e4a` body text, `#525a67` secondary captions (all meeting WCAG AA ≥4.5:1 contrast).
- **Role Accents:** `#1d4ed8` Showroom Cobalt for Customer primary actions; `#b45309` Workshop Bronze for Mechanic bay leadership.
- **Health Semantics:** `#059669` Healthy (`GREEN`), `#d97706` Attention (`AMBER`), `#dc2626` Critical (`RED`), `#64748b` Uninspected (`GREY`), always paired with text labels and numeric percentages (or `N/I` when uninspected).

## Typography

- **Display (`Barlow`)**: Used for `h1`, `h2`, and `h3` headings with tight weight steps (`600`–`700`) and clear `h1 -> h2 -> h3` semantic outline.
- **UI & Body (`Public Sans`)**: `16px` root `rem` base (`14px` body, minimum `12px` functional UI text—never sub-11px micro-labels).
- **Technical Data (`JetBrains Mono`)**: Reserved strictly for part numbers, VINs, registration plates, odometer/km metrics, costs, and tabular percentages (`tabular-nums`).

## Layout

- Persistent sticky header with Demo Mode badge, Customer/Mechanic Role Switcher, and Reset Demo action.
- Top vehicle/bay telemetry bar using a hairline-divided grid (`divide-y` / `divide-x`) with no nested card boxes.
- Responsive 12-column split workspace (`7/8` columns 3D Digital Twin / Exploded View + `5/4` columns tabbed inspection, work order, timeline, and inventory panel).

## Elevation & Depth

- Flat 1px architectural hairlines (`#d0d5dd`) and restrained neutral shadow (`0 1px 3px rgba(20, 23, 28, 0.06)`) on outer `.showroom-panel` regions only. Zero colored box-shadow glows.

## Shapes

- Crisp `4px` (`rounded`) and `8px` (`rounded-lg`) corners aligned with industrial hardware interfaces.

## Components

- **3D Projected Hotspots & Assembly Labels:** Rendered via 60fps Three.js-to-screen projection (`z-10`) cleanly below `z-20` viewer HUD bars, styled as high-contrast white porcelain pills (`#ffffff` / `#14171c`) with semantic status dots.
- **Flat List Sections:** Use `divide-y divide-[#e2e5ea]` rows inside panels rather than nested bordered cards.

## Do's and Don'ts

- **Do** keep `16px` root `rem` sizing so `text-xs` (`12px`) and `text-sm` (`14px`) stay legible on all displays.
- **Do** preserve `N/A` / `Not Inspected` (`GREY`) honesty without fabricating percentages.
- **Don't** introduce dark-mode neon cyan glows, cream/beige AI templates, decorative CSS grids, or nested bordered cards.
