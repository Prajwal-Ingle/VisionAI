import type { HealthConfidenceSource } from '../types/component';
import type { MaintenanceTimelineItem, Vehicle } from '../types/vehicle';
import type { MaintenanceRecommendation } from '../types/workOrder';

/**
 * Simulated AI & Rule-Based Maintenance Engine (Deterministic Demo Layer).
 *
 * Intentionally decoupled from 3D rendering and UI components so it can later
 * be swapped with a Python FastAPI + ML/RAG backend service.
 * Never fabricates exact failure predictions or uninspected sensor numbers.
 */

export const DATA_SOURCE_LABELS: Record<HealthConfidenceSource, { label: string; description: string }> = {
  'mechanic-verified': {
    label: 'Mechanic-Verified Measurement',
    description: 'Physical measurement logged by a workshop technician.',
  },
  'manufacturer-schedule': {
    label: 'Manufacturer Schedule',
    description: 'Derived from Bajaj Pulsar NS200 periodic service intervals.',
  },
  'model-estimate': {
    label: 'Model-Based Estimate',
    description: 'Estimated from odometer mileage since last logged replacement.',
  },
  'simulated-ai': {
    label: 'Simulated AI Recommendation',
    description: 'Deterministic demo rule engine preview (no live external AI API).',
  },
};

export function computeVehicleHealthSummary(vehicle: Vehicle): {
  overallScore: number;
  inspectedCount: number;
  uninspectedCount: number;
  criticalCount: number;
  warningCount: number;
  healthyCount: number;
  disclaimer: string;
} {
  const inspected = vehicle.components.filter((c) => c.healthPercentage !== null);
  const overallScore =
    inspected.length > 0
      ? Math.round(inspected.reduce((sum, c) => sum + (c.healthPercentage ?? 0), 0) / inspected.length)
      : 0;

  return {
    overallScore,
    inspectedCount: inspected.length,
    uninspectedCount: vehicle.components.length - inspected.length,
    criticalCount: vehicle.components.filter((c) => c.healthStatus === 'RED').length,
    warningCount: vehicle.components.filter((c) => c.healthStatus === 'AMBER').length,
    healthyCount: vehicle.components.filter((c) => c.healthStatus === 'GREEN').length,
    disclaimer:
      'Score reflects inspected and schedule-tracked components only; uninspected parts (GREY) are excluded until physically checked.',
  };
}

export function generateSimulatedRecommendations(vehicle: Vehicle): MaintenanceRecommendation[] {
  const recs: MaintenanceRecommendation[] = [];

  for (const comp of vehicle.components) {
    if (comp.healthStatus === 'RED') {
      recs.push({
        id: `rec-${comp.id}`,
        vehicleId: vehicle.id,
        componentId: comp.id,
        recommendation: `Prioritize ${comp.shortLabel} service`,
        reason: `${comp.name} is marked critical (${comp.healthPercentage}%). ${comp.recommendedAction}`,
        priority: 'HIGH',
        confidence: comp.dataSource === 'mechanic-verified' ? 'mechanic-verified' : 'simulated-ai',
        estimatedCost: comp.estimatedReplacementCost,
      });
    } else if (comp.healthStatus === 'AMBER') {
      recs.push({
        id: `rec-${comp.id}`,
        vehicleId: vehicle.id,
        componentId: comp.id,
        recommendation: `Schedule ${comp.shortLabel} maintenance`,
        reason: `${comp.name} requires attention (${comp.healthPercentage}%). ${comp.recommendedAction}`,
        priority: 'MEDIUM',
        confidence: 'simulated-ai',
        estimatedCost: comp.estimatedReplacementCost,
      });
    } else if (comp.healthStatus === 'GREY') {
      recs.push({
        id: `rec-${comp.id}`,
        vehicleId: vehicle.id,
        componentId: comp.id,
        recommendation: `Complete physical inspection for ${comp.shortLabel}`,
        reason: `No recent inspection measurement is on record for ${comp.name}.`,
        priority: 'MEDIUM',
        confidence: 'manufacturer-schedule',
        estimatedCost: 0,
      });
    }
  }

  return recs;
}

export function buildMaintenanceTimeline(vehicle: Vehicle): MaintenanceTimelineItem[] {
  return vehicle.components.map((comp) => ({
    id: `tl-${comp.id}`,
    componentId: comp.id,
    componentName: comp.name,
    lastReplacement: comp.lastReplacement,
    lastInspection: comp.lastInspection,
    currentCondition:
      comp.healthPercentage !== null
        ? `${comp.healthPercentage}% (${comp.healthStatus})`
        : 'Uninspected — pending physical check',
    healthStatus: comp.healthStatus,
    healthPercentage: comp.healthPercentage,
    nextRecommendedInspection: comp.nextInspection,
    estimatedReplacementWindow: comp.estimatedRemainingLife ?? 'Pending inspection data',
    estimatedReplacementCost: comp.estimatedReplacementCost,
    ruleBasis: comp.dataSource,
    ruleNote: DATA_SOURCE_LABELS[comp.dataSource].description,
  }));
}

/**
 * Future integration stubs for Python FastAPI + ML/RAG backend endpoints.
 * Kept explicit as architectural extension points without faking live API calls.
 */
export const AI_FUTURE_CAPABILITIES = [
  {
    id: 'ai-diagnostic-assistant',
    title: 'AI Diagnostic Assistant',
    status: 'Simulated Rule Engine Active',
    endpointHint: 'POST /api/v1/diagnostics/analyze',
  },
  {
    id: 'predictive-maintenance',
    title: 'Predictive Wear Engine',
    status: 'Mileage & Schedule Rules Active',
    endpointHint: 'GET /api/v1/vehicles/{id}/wear-forecast',
  },
  {
    id: 'cv-inspection',
    title: 'Computer Vision Pad & Tyre Scan',
    status: 'Photo Capture Ready (Manual Review)',
    endpointHint: 'POST /api/v1/inspections/vision-check',
  },
  {
    id: 'manual-rag',
    title: 'OEM Service Manual RAG',
    status: 'Bajaj NS200 Spec Indexed (Demo)',
    endpointHint: 'POST /api/v1/manuals/query',
  },
] as const;
