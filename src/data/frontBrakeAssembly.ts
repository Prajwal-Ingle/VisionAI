import type { AssemblyPartInfo, VehicleComponent } from '../types/component';

/**
 * Builds the 9 separately identifiable mechanical parts for the Front Disc Brake
 * procedural assembly, dynamically reflecting the current Front Brake component health
 * (e.g. turning brake pads from RED worn to GREEN new after mechanic replacement).
 */
export function getFrontBrakeAssemblyParts(frontBrake?: VehicleComponent): AssemblyPartInfo[] {
  const isReplaced = frontBrake?.healthStatus === 'GREEN' && (frontBrake.healthPercentage ?? 0) >= 85;
  const padStatus = frontBrake?.healthStatus ?? 'RED';
  const padHealth = frontBrake?.healthPercentage ?? 32;

  return [
    {
      id: 'wheel-hub',
      name: 'Front Alloy Wheel Hub',
      partNumber: 'BAJ-JL131004',
      material: 'Die-Cast Aluminium Alloy',
      description:
        'Central front wheel hub housing sealed 6202 ball bearings and 6-bolt rotor mounting flange.',
      healthStatus: 'GREEN',
      healthPercentage: 90,
      wearSpec: 'Flange runout < 0.05 mm',
      estimatedRemainingLife: 'Lifetime (inspect bearings at 30,000 km)',
      replacementCost: 2200,
      recommendedAction: 'Bearing seats clean; no service needed.',
      explodeVector: [0, 0, 0.24],
      explodeOrder: 1,
      labelOffset: [0, 0.22, 0.06],
    },
    {
      id: 'front-axle',
      name: 'Front Wheel Axle Shaft',
      partNumber: 'BAJ-JF131012',
      material: 'Hardened Chromoly Steel',
      description:
        '15mm hollow precision-ground axle clamping the hub, spacers, and fork bottoms together.',
      healthStatus: 'GREEN',
      healthPercentage: 95,
      wearSpec: 'Straightness < 0.02 mm · Torque 65 Nm',
      estimatedRemainingLife: 'Lifetime unless bent in impact',
      replacementCost: 520,
      recommendedAction: 'Clean threads and apply light anti-seize grease on reassembly.',
      explodeVector: [0, 0, -0.58],
      explodeOrder: 1,
      labelOffset: [0, -0.09, -0.15],
    },
    {
      id: 'axle-spacers',
      name: 'Axle Distance Spacers (L/R)',
      partNumber: 'BAJ-JL131018',
      material: 'Zinc-Plated Steel',
      description:
        'Precision machined collars centering the wheel hub and brake rotor plane relative to the caliper.',
      healthStatus: 'GREEN',
      healthPercentage: 92,
      wearSpec: 'Seal lip groove < 0.1 mm',
      estimatedRemainingLife: '25,000+ km',
      replacementCost: 190,
      recommendedAction: 'Check dust seal contact surface before torquing axle.',
      explodeVector: [0, 0, -0.34],
      explodeOrder: 2,
      labelOffset: [0.06, -0.12, 0],
    },
    {
      id: 'brake-disc',
      name: '300mm Petal Disc Rotor',
      partNumber: 'BAJ-JL131802',
      material: 'Heat-Treated Martensitic Stainless Steel',
      description:
        'Ventilated petal-profile front disc rotor engineered for rapid heat dissipation and ABS tone ring mount.',
      healthStatus: 'GREEN',
      healthPercentage: 80,
      wearSpec: '4.3 mm thick (Min limit: 4.0 mm)',
      estimatedRemainingLife: '12,000–16,000 km',
      replacementCost: 1850,
      recommendedAction: 'Clean braking track with isopropyl brake cleaner during pad swap.',
      explodeVector: [0, 0, -0.14],
      explodeOrder: 2,
      labelOffset: [-0.21, 0.21, 0],
    },
    {
      id: 'caliper-bracket',
      name: 'Caliper Mounting Bracket',
      partNumber: 'BYB-BRK-NS200',
      material: 'Forged Aluminium Carrier',
      description:
        'Rigid carrier anchoring the floating Bybre caliper assembly to the left lower fork slider bosses.',
      healthStatus: 'GREEN',
      healthPercentage: 94,
      wearSpec: 'Slide pin bore tolerance OK',
      estimatedRemainingLife: 'Lifetime',
      replacementCost: 740,
      recommendedAction: 'Lubricate floating slide pins with high-temp silicone grease.',
      explodeVector: [0.22, 0.14, -0.26],
      explodeOrder: 3,
      labelOffset: [0.14, 0.12, 0],
    },
    {
      id: 'brake-caliper',
      name: 'Bybre Twin-Piston Caliper',
      partNumber: 'BYB-CAL-F300',
      material: 'Anodized Cast Aluminium + Phenolic Pistons',
      description:
        'Floating axial 2-piston hydraulic caliper converting lever pressure into clamping force on both pads.',
      healthStatus: isReplaced ? 'GREEN' : 'AMBER',
      healthPercentage: isReplaced ? 92 : 74,
      wearSpec: 'Dust boots intact · Piston retraction smooth',
      estimatedRemainingLife: '20,000+ km (flush DOT 4 every 2 yrs)',
      replacementCost: 2650,
      recommendedAction: isReplaced
        ? 'Pistons cleaned, retracted, and verified smooth after pad install.'
        : 'Retract pistons carefully and inspect dust seals during pad replacement.',
      explodeVector: [0.26, 0.08, -0.44],
      explodeOrder: 4,
      labelOffset: [0.16, 0.14, -0.05],
    },
    {
      id: 'inner-brake-pad',
      name: 'Inner Brake Pad (Piston Side)',
      partNumber: 'BYB-NS200-PAD-F',
      material: 'Semi-Metallic / Sintered Composite on Steel Backing',
      description:
        'Piston-side friction pad bearing direct hydraulic actuation against the inner rotor face.',
      healthStatus: padStatus,
      healthPercentage: padHealth,
      wearSpec: isReplaced ? '4.8 mm friction lining (New)' : '1.6 mm remaining (Min limit: 1.0 mm)',
      estimatedRemainingLife: isReplaced ? '10,000–12,000 km' : '1,000–1,500 km',
      replacementCost: 850,
      recommendedAction: isReplaced
        ? 'New pad installed — bed in gently over first 150 km.'
        : 'Replace as a matched pair immediately after mechanic inspection.',
      explodeVector: [0.18, -0.14, -0.32],
      explodeOrder: 5,
      labelOffset: [0.12, -0.14, 0.02],
    },
    {
      id: 'outer-brake-pad',
      name: 'Outer Brake Pad (Reaction Side)',
      partNumber: 'BYB-NS200-PAD-F',
      material: 'Semi-Metallic / Sintered Composite on Steel Backing',
      description:
        'Reaction-side friction pad pulled against the outer rotor face by the floating caliper bridge.',
      healthStatus: padStatus,
      healthPercentage: isReplaced ? padHealth : Math.max(10, padHealth - 4),
      wearSpec: isReplaced ? '4.8 mm friction lining (New)' : '1.4 mm remaining (Glazed edge)',
      estimatedRemainingLife: isReplaced ? '10,000–12,000 km' : '800–1,200 km',
      replacementCost: 850,
      recommendedAction: isReplaced
        ? 'New pad installed — bed in gently over first 150 km.'
        : 'Critical wear — replace immediately alongside inner pad.',
      explodeVector: [0.18, -0.16, -0.52],
      explodeOrder: 5,
      labelOffset: [0.14, -0.16, -0.06],
    },
    {
      id: 'mounting-bolts',
      name: 'Rotor & Caliper Mounting Bolts (x8)',
      partNumber: 'BAJ-FAST-M8-10.9',
      material: 'Class 10.9 Zinc-Flake Coated Steel',
      description:
        'Six M8 rotor flange bolts (thread-locked) and two M8 caliper bracket bolts securing assembly to the fork.',
      healthStatus: 'GREEN',
      healthPercentage: 96,
      wearSpec: 'Rotor bolts 22 Nm · Caliper bolts 28 Nm',
      estimatedRemainingLife: 'Reusable up to 3 removals with fresh Loctite 243',
      replacementCost: 240,
      recommendedAction: 'Torque to spec with medium-strength threadlocker.',
      explodeVector: [0.05, 0.02, -0.62],
      explodeOrder: 5,
      labelOffset: [-0.08, 0.18, -0.08],
    },
  ];
}
