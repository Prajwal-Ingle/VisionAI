# AutoPilot AI — 3D Asset Directory

This directory stores optional licensed GLB/glTF assets for the AutoPilot AI digital twin platform:

- `motorcycles/` — Full vehicle GLB models (e.g. `pulsar-ns200.glb`)
- `brakes/` — Disc/drum brake assemblies (`front-disc-brake.glb`)
- `engines/` — Engine service assemblies
- `wheels/` — Wheel & tyre assemblies
- `transmission/` — Chain & sprocket assemblies
- `suspension/` — Front fork & monoshock assemblies

## Fallback & Licensing Policy

By default, AutoPilot AI ships with **clearly labelled procedural Three.js demonstration geometry** so that:
1. All 8 vehicle hotspots attach cleanly to exact 3D sub-assemblies.
2. The Front Disc Brake exploded-view assembly has 9 independently named, separable mechanical parts (`wheel-hub`, `brake-disc`, `brake-caliper`, `inner-brake-pad`, `outer-brake-pad`, `caliper-bracket`, `mounting-bolts`, `front-axle`, `axle-spacers`).
3. The application runs offline and instantaneously without external CDN dependencies.

To swap in a commercially licensed CAD/GLB model, place the `.glb` file in the appropriate subfolder and ensure exploded-view meshes are separately named nodes rather than a single merged mesh.

## Included Open-License Model Attribution

- `motorcycles/naked-street-bike.glb`: Converted and meshopt-compressed from **"Three Cylinder Naked Street Bike"** by **Jamie Hamel-Smith** (CC BY 4.0: https://creativecommons.org/licenses/by/4.0/), sourced via `mbaske/ml-motorcycles`.
