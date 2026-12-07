---
name: AutoPilot AI — Dark Obsidian & Forged-Orange Automotive Workshop
description: Unified dark obsidian hardware canvas with forged-orange primary accents, hairline chassis seams, and self-hosted display/telemetry typography across landing, customer garage, and mechanic workshop routes.
colors:
  canvas-obsidian: "#0b0c0e"
  surface-section: "#0e1013"
  surface-footer: "#090a0c"
  surface-card: "#15171c"
  surface-card-hover: "#181b22"
  surface-elevated: "#1b1e25"
  surface-inset: "#101216"
  border-subtle: "#272b34"
  border-strong: "#3b414f"
  text-primary: "#ffffff"
  text-secondary: "#d4d4d8"
  text-muted: "#9ca3af"
  accent-orange: "#f97316"
  accent-orange-hover: "#ea580c"
  accent-orange-bright: "#fb923c"
  accent-ink: "#111418"
  accent-mechanic: "#f59e0b"
  accent-mechanic-bright: "#fbbf24"
  health-green: "#34d399"
  health-green-base: "#10b981"
  health-amber: "#fbbf24"
  health-red: "#f87171"
  health-red-base: "#ef4444"
  health-grey: "#94a3b8"
  health-grey-base: "#64748b"
typography:
  display:
    fontFamily: "Outfit, Barlow, Public Sans, system-ui, -apple-system, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.025em"
  pit-display:
    fontFamily: "Barlow Condensed, Barlow, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Public Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-orange-primary:
    backgroundColor: "{colors.accent-orange}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-orange-hover:
    backgroundColor: "{colors.accent-orange-hover}"
    textColor: "{colors.accent-ink}"
  button-ghost-dark:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  button-mechanic-entry:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.accent-mechanic-bright}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  forge-card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    padding: "16px"
  forge-inset:
    backgroundColor: "{colors.surface-inset}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "12px"
  input-field:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "8px 10px"
---

# Design System: AutoPilot AI — Dark Obsidian & Forged-Orange Automotive Workshop

## Overview

**Creative North Star: "The Dark Obsidian & Forged-Orange Automotive Workshop"**

AutoPilot AI is a synchronized Virtual Garage and 3D Workshop for both **Bikes** (Bajaj Pulsar NS200) and **Cars** (Hyundai i20 N Line). Every route—from the dark editorial workshop landing page (`/`) through the Customer Garage (`/customer`) and Mechanic Workshop (`/mechanic`), the 2D Interactive Schematic (`VehicleLiteView`), and the 3D WebGL viewports (`VehicleViewer` and `ExplodedView`)—shares one unified dark hardware visual grammar: a deep obsidian canvas (`#0b0c0e`) layered with forged-charcoal cards (`#15171c`), recessed inset wells (`#101216`), and elevated active states (`#1b1e25`), bounded by `1px` hairline structural seams (`#272b34` and `#3b414f`) and anchored by high-contrast forged-orange (`#f97316`) actions with deep carbon ink (`#111418`).

Shared copy and service catalogs in `src/data/workshopStrings.ts` bind the landing narrative directly to the operational portals and `WorkshopFooter`, eliminating any split between marketing shell and diagnostic workspace. Both **Bike** (`WO-1042`, Bajaj Pulsar NS200) and **Car** (`WO-1043`, Hyundai i20 N Line) share full work-order and spare-parts parity (`src/data/demoWorkOrders.ts`), while three-dimensional inspection pairs dark obsidian studio scenes with warm orange rim lighting (`#fdba74`, `#fb923c`), forged-orange floor calibration rings and mesh highlights (`#f97316`, `#fb923c`, `#ea580c`), and on-demand rendering (`frameloop="demand"`) alongside a matching dark `#101216` 2D interactive bay schematic for cars and WebGL-free environments.

**Key Characteristics:**
- Unified Dark Obsidian & Forged-Orange Automotive Workshop across `/`, `/customer`, `/mechanic`, 2D schematics, and 3D WebGL viewports.
- Layered dark hardware surfaces (`#0b0c0e` canvas, `#15171c` `.forge-card`, `#1b1e25` elevated, `#101216` inset) separated by `1px` hairline borders (`#272b34` / `#3b414f`) with zero decorative drop shadows.
- Forged-orange primary CTAs (`#f97316`, `#ea580c` hover) paired with AAA-contrast `#111418` ink, warm `#fb923c` highlights, and `#fbbf24` / `#f59e0b` mechanic role accents.
- Self-hosted typography pairing `Outfit` display headings, `Barlow Condensed` condensed telemetry numerals, `Public Sans` UI copy, and `JetBrains Mono` readouts.
- Shared domain vocabulary (`workshopStrings.ts`) and photorealistic dark studio assets (`/images/hero-workshop.webp`, `/images/xray-chassis.webp`) linking the landing showcase directly to live booking and 3D inspection.

## Colors

The palette anchors all surfaces in cool obsidian and forged charcoal while reserving saturated forged orange for interactive focal points, mechanic amber for bay execution, and semantic LEDs strictly for component health telemetry.

### Primary
- **Forged Orange** (`#f97316`, hover `#ea580c`): Primary booking and workshop CTAs (`Book a Service`, `Book a Service Slot`, `Try 3D Workshop`, `Explore Assembly`), active portal sub-tabs, active `Bike`/`Car` switcher segments, brand icon tile, selection highlight, and global `:focus-visible` outlines. Always paired with `#111418` dark ink on solid fills.
- **Forged Orange Bright** (`#fb923c`): High-luminance accent ink on dark `#0b0c0e` / `#15171c` backgrounds for the hero highlight (`Drive`), `3D` section emphasis, active vehicle bay titles, selected assembly shortcuts, and footer link hover states.

### Secondary
- **Mechanic Amber** (`#f59e0b` border/base, `#fbbf24` text/fill): Workshop-specific bay identity (`Mechanic Workshop` header badge and entry button), active bay summary labels, low-stock counters, and exploded-separation readouts. Solid amber badges pair with `#111418` ink.

### Neutral
- **Obsidian Canvas** (`#0b0c0e`): Root application background (`--bg-canvas`), sticky translucent top navigation bars (`#0b0c0e/95` with backdrop blur), hero band ground, and 3D viewport HUD overlays.
- **Recessed Workshop Ground** (`#0e1013` section, `#090a0c` footer): Subtle tonal step separating the `Explore Your Vehicle in 3D` band (`#0e1013`) and the unified `WorkshopFooter` (`#090a0c`) from the `#0b0c0e` canvas.
- **Forged Charcoal Card** (`#15171c`, hover `#181b22`): Primary hardware card surface (`--surface-card`, `.forge-card`, `.forge-card-hover`) used for service category tiles, trust pillars, testimonial cards, portal telemetry strips, sidebars, and ghost pills.
- **Elevated Bay Surface** (`#1b1e25`): Raised surface (`--surface-elevated`) for selected 2D schematic component cards, featured reviewer avatar rings, and hovered mechanic controls.
- **Inset Diagnostic Well** (`#101216`): Recessed well (`--surface-inset`) for icon housings, 3D/2D studio viewports, portal tab tracks, service booking forms, and spec readouts.
- **Hairline Hardware Seams** (`#272b34` subtle, `#3b414f` strong): `1px` borders and cell dividers (`--border-subtle`, `--border-strong`) across headers, `.forge-card` frames, telemetry grids, and form inputs.
- **Obsidian Ink Scale** (`#ffffff` primary, `#d4d4d8` secondary, `#9ca3af` muted): High-legibility text hierarchy on dark surfaces.

### Semantic
- **Healthy Emerald** (`#34d399` text/dot, `#10b981` badge base): Healthy telemetry scores (`#10b981/15` fill, `#10b981/35` border), overall fleet health percentages, and real-time sync indicators.
- **Attention Amber** (`#fbbf24` text/dot, `#f59e0b` badge base): Components needing upcoming inspection or service (`#f59e0b/15` fill, `#f59e0b/40` border).
- **Critical Red** (`#f87171` text/dot, `#ef4444` badge base): Urgent wear alerts (`32%` Front Brake) rendered on `#ef4444/15` fill with `#ef4444/40` border.
- **Uninspected Slate** (`#94a3b8` text/dot, `#64748b` hex): Components with `null` inspection state rendered as `N/I` (compact) or `Not Inspected` inside `#272b34` / `#3b414f` neutral badges.

### Named Rules
**The AAA Forged-Orange Ink Rule.** Whenever `#f97316` forged orange or `#fbbf24` amber serves as a solid button, badge, or active tab fill, text and icons on top must use `#111418` dark ink—never `#ffffff`—to maintain high contrast.

**The Single-Canvas Dark Polarity Rule.** Every route, modal, 2D schematic, and 3D studio stage sits on `#0b0c0e`–`#15171c` dark hardware surfaces; never reintroduce daylight white panels or light-grey page backgrounds inside portals.

**The Uninspected Honesty Rule.** Components with `GREY` status and `null` health never display fabricated percentages or green/amber tints; render `N/I` (compact) or `Not Inspected` in `#94a3b8` / `#cbd5e1` until inspected.

## Typography

**Display Font:** `Outfit` (self-hosted variable weights `500`–`800` in `/fonts/outfit-latin.woff2`)
**Pit / Telemetry Numerals Font:** `Barlow Condensed` (self-hosted weights `600`, `700`, `800`)
**Body Font:** `Public Sans` (self-hosted weights `400`, `500`, `600`, `700`)
**Label/Mono Font:** `JetBrains Mono` (self-hosted weights `400`, `500`, `600`)

**Character:** Geometric, high-impact `Outfit` headlines set the automotive workshop tone, paired with condensed `Barlow Condensed` telemetry percentages (`Health Index`, fleet scores), neutral `Public Sans` UI copy, and crisp `JetBrains Mono` codes and dates.

### Hierarchy
- **Display (`Outfit`)** (`700`–`800`, `1.125rem`–`3.75rem`, `1.06`–`1.2` line-height, `-0.025em` tracking): Landing hero (`Expert Care for a Smoother Drive` with italic `#fb923c` accent word), section headings (`Comprehensive Vehicle Care`, `Explore Your Vehicle in 3D`, `Built for Your Peace of Mind`, `Verified Workshop Reviews`), portal wordmark (`AutoPilot AI`), and inspector titles.
- **Pit Display (`Barlow Condensed`)** (`800`, `1.125rem`–`1.5rem`, `1.1` line-height, `-0.015em` tracking): Overall fleet health counters (`CountUp`), portal `Health Index` score, and active work-order bay headers.
- **Body (`Public Sans`)** (`400`–`700`, `0.875rem` / `14px` base on `16px` `html` root, `1.5` line-height): Subtitles, service descriptions, booking form labels, review quotes, and footer copy.
- **Mono / Telemetry (`JetBrains Mono`)** (`500`–`700`, `0.75rem` / `12px`, `1.4` line-height, `tabular-nums`): Metadata labels, registration plates, VINs, odometer/km readouts, health percentages, dates, and action toasts.

### Named Rules
**The Direct-Headline Rule.** Sections and inspector panels open straight into their `Outfit` heading without small uppercase eyebrow kickers stacked above titles.

**The Tabular Telemetry Rule.** Every numeric health percentage, odometer figure, work-order ID, date, and trust stat carries `tabular-nums` (and `JetBrains Mono` or `Barlow Condensed`) so figures stay aligned across updates and counters.

## Layout

The application runs full-width on `#0b0c0e` obsidian with bounded containers (`1440px` on `/` and `WorkshopFooter`, `1680px` inside `/customer` and `/mechanic`) and sticky translucent headers (`#0b0c0e/95`, `backdrop-blur-sm`, `border-b border-[#272b34]`).

- **Landing Page (`/`):** Five vertical bands flow cleanly down `#0b0c0e`:
  1. **Band 1 (`#home`):** Full-bleed workshop bay photography (`/images/hero-workshop.webp`) veiled with directional `#0b0c0e` horizontal/vertical gradient scrims, framing the left-aligned `Outfit` hero headline, context pill (`Premium Automotive Workshop · Bikes & Cars`), dual CTAs (`Book a Service`, `Watch Our Workshop`), direct `Customer Garage` / `Mechanic Workshop` entry doors, and 3-column trust strip (`5K+`, `4.8/5`, `100%`).
  2. **Band 2 (`#services`):** 5-column interactive grid (`sm:grid-cols-2 lg:grid-cols-5`) of `.forge-card-hover` service cards backed by `COMPREHENSIVE_SERVICES` that deep-link straight into Customer booking.
  3. **Band 3 (`#interactive-3d`):** 12-column split on `#0e1013` pairing a 5-column copy + live Bike/Car `CountUp` fleet health cards + selected part preview pill against a 7-column `/images/xray-chassis.webp` stage with 4 interactive hover/click hotspots (`Engine`, `Suspension`, `Brakes`, `Tyres`).
  4. **Band 4 (`#why-choose-us`):** 12-column band pairing 4 `WHY_CHOOSE_US_PILLARS` cards on the left with a 5-column featured quote carousel on the right.
  5. **Band 5 (`#reviews`):** 3-column verified review grid (`WORKSHOP_TESTIMONIALS`) above the `#090a0c` `WorkshopFooter`.
- **Operational Portals (`/customer`, `/mechanic`):** Sticky header with `Home` return, `Bike`/`Car` pill switcher, cross-portal button, `Book a Service` CTA, and `Reset Demo`; followed by a hairline-divided `.forge-card` summary strip, a shared landing-continuity quick-bar (`COMPREHENSIVE_SERVICES` / `WHY_CHOOSE_US_PILLARS`), and a 12-column split workspace (`lg:col-span-7 xl:col-span-8` 3D/2D viewport + `lg:col-span-5 xl:col-span-4` `.forge-card` tabbed sidebar).

## Elevation & Depth

This system uses **zero drop shadows on UI cards, buttons, and panels**. Surface hierarchy relies on stacked dark obsidian value steps (`#090a0c` < `#0b0c0e` < `#0e1013` < `#101216` < `#15171c` < `#181b22` < `#1b1e25`) separated by `1px` hairline borders (`#272b34`, `#3b414f`). The only directional gradient scrims in the layout live over `/images/hero-workshop.webp` to preserve text legibility against vehicle photography; in 3D WebGL viewports, `ContactShadows` grounds the motorcycle on the `#15171c` calibration pad.

### Named Rules
**The Hairline-Seam & Tonal-Step Rule.** Convey depth by stepping between `#101216` inset wells, `#15171c` cards, and `#1b1e25` active surfaces bordered by `1px solid #272b34`—never add blurred drop shadows or glowing neon card halos.

**The Reduced-Motion Respect Rule.** Smooth scrolling (`html` gated via `@media (prefers-reduced-motion: no-preference)` plus Lenis), GSAP ScrollTrigger `.service-card-reveal` staggers, SplitText headline reveals, and `ExplodedView` playback all check `prefers-reduced-motion: reduce` and snap cleanly to resting state when enabled.

## Shapes

- **Pill Controls (`9999px`):** Primary forged-orange CTAs, header portal entry buttons, `Bike`/`Car` segmented track and active pill, 3D camera preset pills, X-ray hotspot pills, testimonial carousel arrows, and live status LEDs (`8px`–`12px`).
- **Rounded Hardware Frames (`12px`–`16px`):** `12px` (`rounded-xl`) on `.forge-card` containers, telemetry strips, 3D/2D viewport frames, booking/metric wells, and review cards; `16px` (`rounded-2xl`) on the hero X-ray chassis showcase and featured testimonial frame.
- **Compact Inner Controls (`4px`–`8px`):** `8px` (`rounded-lg`) on the `36px` orange brand tile, HUD info boxes, sidebar sub-tab buttons, and form selects/inputs; `4px` (`rounded`) on `HealthBadge` chips and range tracks.

## Components

Components feel machined, responsive, and high-contrast—pill-shaped forged-orange actions over dark charcoal cards framed by crisp `1px` seams and `2px solid #f97316` `:focus-visible` outlines.

### Buttons
- **Primary Forged-Orange CTA:** Pill (`9999px`), `#f97316` fill, `#111418` extra-bold text, `12px 24px` hero padding (`8px 16px` header / `10px 16px` sidebar), shifting to `#ea580c` on hover.
- **Secondary Dark Pill:** Pill (`9999px`), `#15171c` fill, `1px solid #272b34` (or `#3b414f`) border, `#d4d4d8` / `#ffffff` bold text, shifting border to `#f97316` on hover.
- **Mechanic Bay Pill:** Pill (`9999px`), `#15171c` fill, `1px solid rgba(245, 158, 11, 0.45)` border, `#fbbf24` bold text, shifting to `#fbbf24` border and `#1b1e25` fill on hover.

### Chips
- **HealthBadge:** `4px` radius, `2px 8px` padding, `1px` tinted border, `8px` circular LED dot + uppercase status (`Healthy`, `Needs Attention`, `Replacement Recommended`, `Not Inspected`, or compact `OK`/`WARN`/`CRIT`/`N/I`) + tabular percentage.
- **Interactive Hotspot Chip:** Pill (`9999px`) on `/images/xray-chassis.webp` and `VehicleHotspotsOverlay`; unselected uses `#101216/90` or `#15171c/95` with `#272b34`–`#3b414f` border, selected switches to `#f97316` border (X-ray) or solid `#f97316` fill with `#111418` ink (3D overlay).

### Cards / Containers
- **Corner Style:** `12px` (`rounded-xl`) on `.forge-card` / `.forge-card-hover` surfaces and `16px` (`rounded-2xl`) on hero media stages.
- **Background & Border:** `#15171c` fill with `1px solid #272b34`; `.forge-card-hover` transitions over `160ms` to `#181b22` fill and `rgba(249, 115, 22, 0.55)` border on hover.
- **Internal Padding:** `12px`–`24px` across inset wells, portal sidebars, and landing cards.

### Inputs / Fields
- **Style:** `#15171c` or `#101216` fill, `1px solid #272b34` border, `8px` radius, `8px 10px` padding, `#ffffff` text (`JetBrains Mono` on date/slot fields, `Public Sans` on notes), `#9ca3af` placeholder, and `#f97316` accent color on sliders/carets.
- **Focus:** `2px solid #f97316` outline with `2px` offset (`focus-visible`).

### Navigation
- **Top Bar:** Sticky `#0b0c0e/95` translucent bar (`backdrop-blur-sm`, `border-b border-[#272b34]`), `36px` `#f97316` square-rounded (`8px`) Settings gear badge with `#111418` icon, `Outfit` `AutoPilot AI` wordmark + `Drive Better. Worry Less.` tagline, anchor links (`Home`, `Services`, `3D Workshop`, `About`, `Reviews`, `Contact`) on landing or `Home` + `Bike`/`Car` pill switcher + cross-portal entry + `Reset Demo` in portals.
- **Portal Tab Rail:** 3-column `#101216` inset rail (`border-b border-[#272b34]`, `4px` padding) highlighting the active tab in `#f97316` with `#111418` extra-bold uppercase text.

### Interactive 3D & 2D Workshop Stages
`VehicleViewer` and `ExplodedView` mount on-demand Three.js canvases (`frameloop="demand"`, `dpr={[1, 1.25]}`, `powerPreference: 'low-power'`) over `#101216` obsidian studio backgrounds with `#15171c` calibration pads, `#f97316` calibration rings, warm `#fdba74` / `#fb923c` rim lighting, forged-orange mesh selection/hover highlights (`#f97316` / `#fb923c` / `#ea580c` over `#0b0c0e` in `BrakeAssembly.tsx` and `PulsarNS200Model.tsx`), and `#0b0c0e/90` floating HUDs. Cars and WebGL-free sessions render `VehicleLiteView`, a `#101216` 2-column grid of `rounded-xl` `#15171c` / `#1b1e25` subsystem cards with LED status dots and assembly launch buttons.

## Do's and Don'ts

### Do:
- **Do** build every surface on `#0b0c0e` obsidian, `#15171c` `.forge-card` panels, `#101216` inset wells, and `1px solid #272b34` hairline seams.
- **Do** pair `#f97316` forged-orange and `#fbbf24` amber fills exclusively with `#111418` dark ink for AAA readability.
- **Do** import shared brand copy, service packages, trust stats, and testimonials from `src/data/workshopStrings.ts` and reuse `WorkshopFooter` across all routes.
- **Do** preserve `frameloop="demand"` on 3D canvases, honor `prefers-reduced-motion: reduce`, and keep `VehicleLiteView` first-class for Cars and WebGL fallbacks.
- **Do** display `N/I` / `Not Inspected` (`GREY`) for uninspected components without fabricating health percentages.

### Don't:
- **Don't** add eyebrow kickers above section headings or decorative drop shadows on cards and controls.
- **Don't** put `#ffffff` text on `#f97316` forged-orange buttons or reintroduce light `#e5e8ed` / white panels into the dark obsidian workspace.
- **Don't** drop below `12px` functional UI copy or `16px` root `html` `rem` sizing, and never reference external Google Fonts CDN links.
- **Don't** reintroduce legacy cobalt (`#2563eb` / `#1d4ed8`) mesh or UI highlights, daylight `#e5e8ed`/white panels, or removed `.font-jakarta` aliases—keep display headings on `.font-display` (`Outfit`) and 3D mesh selection/hover highlights on forged orange (`#f97316` / `#fb923c` / `#ea580c`).
