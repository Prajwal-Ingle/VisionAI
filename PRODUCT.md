# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Vehicle Owners (Customer Garage):** Bike and car owners monitoring component health across their vehicles (demonstrated with a Bajaj Pulsar NS200 bike and Hyundai i20 N Line car), scheduling servicing appointments, approving repair estimates, and tracking service progress and invoices.
- **Workshop Technicians (Mechanic Workshop):** Service mechanics reviewing scheduled customer servicing bookings, logging physical component measurements and inspection photos, replacing parts against live workshop inventory, updating work orders (`WO-1042`), and signing off final quality checklists.

## Product Purpose

AutoPilot AI is a shared-state Virtual Garage and Virtual Workshop platform for bikes and cars. It connects vehicle owners and service mechanics around one live vehicle health and servicing record—covering component condition tracking, servicing slot booking, repair approvals, spare-parts inventory, and work-order execution.

## Positioning

Unlike static service booking forms or isolated vehicle viewers, AutoPilot AI gives customers and mechanics separate dedicated portals (`/customer` and `/mechanic`, entered from a central Virtual Garage landing page `/`) backed by one synchronized Zustand + LocalStorage model. Every inspection, repair approval, part replacement, or servicing booking updates both portals in real time.

## Operating Context

- **Virtual Garage & Workshop Focus:** Positioned as a working service garage and workshop for bikes and cars—not a vehicle sales showroom.
- **Low-Resource Operation:** Uses on-demand 3D rendering (`frameloop="demand"`) for the street bike reference view and includes a lightweight `2D Lite` schematic mode (which also serves as automatic fallback for cars or environments without WebGL).
- **Demo Mode:** No authentication or real payment processing; state persists locally in `autopilot-ai-demo-state-v1` with a `Reset Demo` control.

## Capabilities and Constraints

- **Separate Entry Portals:** Landing page (`/`) with dedicated entries for **Customer Garage** (`/customer`) and **Mechanic Workshop** (`/mechanic`), plus a **Home** navigation path back to `/`.
- **Bikes & Cars Support:** Active vehicle switcher (`Bike` / `Car`) supporting component health monitoring across both vehicle types, with 3D street bike reference + exploded front disc brake assembly on bike mode and 2D health schematic on car/`2D Lite` mode.
- **Servicing Scheduler:** Customers schedule bike or car servicing slots (package, date, time slot, symptom notes) that appear immediately in the Mechanic Workshop **Scheduled Servicing Queue** (`Scheduled`, `Confirmed`, `In Bay`, `Completed`).
- **Workshop Execution & Persistence:** Customer repair approvals, invoices, maintenance timeline, mechanic inspection logger with photo upload, part replacement with stock decrement and zero-stock guard, `WO-1042` 6-stage tracking, and 6-point QC gate.
- **Honesty Constraints:** Uninspected (`GREY`) components must never display fabricated health percentages (`N/I` until inspected); rule-based recommendations remain clearly labelled simulated.

## Brand Commitments

- **Product Name:** AutoPilot AI
- **Workspace Identity:** Virtual Garage & Workshop (not a dealership showroom).

## Evidence on Hand

- React 19 + Vite + TypeScript + Tailwind CSS v4 + Three.js (`@react-three/fiber` / `@react-three/drei`) + Zustand + Recharts + Lucide React application in `src/`.
- Compressed CC BY 4.0 street bike GLB (`public/models/motorcycles/naked-street-bike.glb`) and editorial hero visual (`public/images/hero-showroom.webp`).

## Product Principles

1. **One Shared Workshop Record:** Customer Garage and Mechanic Workshop always read and mutate the same vehicle health, servicing bookings, work orders, and inventory store.
2. **Garage Utility First:** Health visibility and servicing scheduling lead the experience across both bikes and cars.
3. **Diagnostic Honesty:** Clearly distinguish mechanic-verified measurements, manufacturer schedules, model estimates, and uninspected (`N/I`) components.
4. **Fast & Lightweight:** Keep initial landing load minimal and 3D rendering on-demand with a first-class 2D schematic option.
