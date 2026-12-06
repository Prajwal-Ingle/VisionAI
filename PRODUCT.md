# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Vehicle Owners (Customer Mode):** Motorcycle riders (demonstrated on a 2022 Bajaj Pulsar NS200, `MH31 XX 1234`, `18,450 km`) reviewing vehicle health, inspecting worn parts in 3D, exploring exploded assemblies, approving repairs, and tracking service progress and invoices.
- **Workshop Technicians (Mechanic Mode):** Service mechanics inspecting components in 3D, logging measurements and inspection photos, executing part replacements against live workshop inventory, updating work orders (`WO-1042`), and signing off final quality checklists.

## Product Purpose

AutoPilot AI is a shared-state interactive 3D vehicle digital twin and workshop management demonstration platform. It lets customers and mechanics collaborate on the exact same live vehicle record—connecting 3D component diagnostics and exploded mechanical assemblies directly to work orders, repair approvals, service history, and spare-parts inventory.

## Positioning

Unlike static service forms or disconnected 3D galleries, every interaction—from clicking a glowing 3D component hotspot or inspecting a separated brake pad in the 3D exploded disc brake assembly to replacing a part in Mechanic mode—mutates one centralized Zustand + LocalStorage model that immediately synchronizes across Customer and Mechanic views.

## Operating Context

- **Physical Scene:** Bright automotive showroom and service-advisor reception desk alongside well-lit workshop service bays—requiring crisp warm paper/aluminum light surfaces, high-contrast dark carbon ink, and unmistakable semantic health states (critical red, maintenance amber, healthy green, uninspected grey).
- **Demo Mode:** No authentication or real payment processing; a persistent Customer/Mechanic role switcher in the header swaps interfaces without reloading.

## Capabilities and Constraints

- **Must Preserve 100% of Existing Functionality:**
  - Interactive 3D Bajaj Pulsar NS200 viewer (`OrbitControls`, 6 camera presets + focus transitions, auto-orbit, 8 anchored 3D component hotspots, procedural demo geometry with optional `/models/manifest.json` GLB loader).
  - Lazy-loaded 3D Exploded Front Disc Brake Assembly (9 separable parts, sequenced disassembly playback, separation slider, individual part inspection).
  - Customer Dashboard (telemetry strip, component inspection panel, simulated rule-based recommendations, 6-stage `WO-1042` progress, interactive repair approvals, invoices, Recharts health bar chart, maintenance timeline, service history, compatible vehicle catalogue).
  - Mechanic Dashboard (component inspection logger with photo upload, part replacement & stock decrement with zero-stock guard, mechanic notes, `WO-1042` task controls, labour charges, 6-point QC gate, inventory manager with low-stock alerts).
  - LocalStorage persistence (`autopilot-ai-demo-state-v1`) and Reset Demo control.
- **Honesty Constraints:** Uninspected (`GREY`) components must never display fabricated health percentages; procedural 3D geometry must remain clearly labelled as procedural demonstration geometry; recommendation logic stays deterministic and labelled simulated.

## Brand Commitments

- **Product Name:** AutoPilot AI
- **Visual Direction Pinned by User:** Bright showroom & service-advisor light theme (crisp warm paper/aluminum surfaces with high-contrast dark ink); eliminate AI-like dark-mode neon/cyan glow aesthetics.

## Evidence on Hand

- Working React 19 + Vite + TypeScript + Tailwind CSS v4 + Three.js (`@react-three/fiber` / `@react-three/drei`) + GSAP + Zustand + Recharts + Lucide React application in `src/`.
- Procedural 3D Bajaj Pulsar NS200 (`PulsarNS200Model.tsx`) and 9-part Front Disc Brake Assembly (`BrakeAssembly.tsx`).

## Product Principles

1. **One Shared Truth:** Customer and Mechanic views always read and mutate the same vehicle, work order, service history, and inventory store.
2. **The 3D Twin Leads:** The interactive 3D motorcycle and exploded mechanical assembly remain the visual centerpiece.
3. **Diagnostic Honesty:** Distinguish mechanic-verified measurements, manufacturer schedules, model estimates, and uninspected items (`N/A`) clearly.
4. **Showroom Precision:** Calm, daylight-legible surfaces and clear typographic hierarchy over dark-mode decorative glow.
