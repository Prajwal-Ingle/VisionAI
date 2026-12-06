export type HealthStatus = 'GREEN' | 'AMBER' | 'RED' | 'GREY';

export type HealthConfidenceSource =
  | 'manufacturer-schedule'
  | 'model-estimate'
  | 'mechanic-verified'
  | 'simulated-ai';

export type ComponentCategory =
  | 'engine'
  | 'wheel'
  | 'brake'
  | 'transmission'
  | 'electrical'
  | 'suspension';

export type AssemblyType =
  | 'disc-brake'
  | 'drum-brake'
  | 'front-wheel'
  | 'rear-wheel'
  | 'chain-sprocket'
  | 'engine-service'
  | 'suspension';

export interface CameraFocusPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export interface VehicleComponent {
  id: string;
  name: string;
  shortLabel: string;
  category: ComponentCategory;
  assemblyId: string;
  assemblyType: AssemblyType;
  /** True when an interactive 3D exploded mechanical assembly is implemented */
  hasExplodedAssembly: boolean;
  healthStatus: HealthStatus;
  /** Null when uninspected (GREY) — never fabricate exact measurements for uninspected parts */
  healthPercentage: number | null;
  dataSource: HealthConfidenceSource;
  lastInspection: string | null;
  lastReplacement: string | null;
  nextInspection: string;
  estimatedRemainingLife: string | null;
  estimatedReplacementCost: number;
  recommendedAction: string;
  inspectionNotes: string;
  hotspotPosition: [number, number, number];
  cameraFocus: CameraFocusPreset;
  linkedInventoryPartId?: string;
  measurements?: Record<string, string>;
}

export interface AssemblyPartInfo {
  id: string;
  name: string;
  partNumber: string;
  material: string;
  description: string;
  healthStatus: HealthStatus;
  healthPercentage: number | null;
  wearSpec: string;
  estimatedRemainingLife: string | null;
  replacementCost: number;
  recommendedAction: string;
  /** Direction and magnitude of explosion translation at progress=1 */
  explodeVector: [number, number, number];
  /** Stage index (1..5) for sequenced mechanical disassembly */
  explodeOrder: number;
  /** World-space label anchor relative to the part mesh */
  labelOffset: [number, number, number];
}
