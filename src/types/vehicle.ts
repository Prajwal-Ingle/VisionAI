import type { AssemblyType, HealthConfidenceSource, HealthStatus, VehicleComponent } from './component';

export type UserRole = 'CUSTOMER' | 'MECHANIC';

export type VehicleKind = 'bike' | 'car';

export interface Vehicle {
  id: string;
  vehicleKind?: VehicleKind;
  make: string;
  model: string;
  year: number;
  registrationNumber: string;
  odometer: number;
  lastServiceDate: string;
  nextRecommendedServiceDate: string;
  nextRecommendedServiceKm: number;
  customerName: string;
  customerId: string;
  engineSpec: string;
  vinMasked: string;
  components: VehicleComponent[];
}

export interface VehicleCatalogueEntry {
  id: string;
  make: string;
  model: string;
  modelYears: string;
  status: 'Active Demo Twin' | 'Catalogue Blueprint';
  notes: string;
  verifiedAssemblies: {
    slot: string;
    assemblyType: AssemblyType;
    spec: string;
  }[];
}

export interface ServiceHistoryPart {
  partId: string;
  name: string;
  qty: number;
  cost: number;
}

export interface ServiceHistoryEntry {
  id: string;
  vehicleId: string;
  date: string;
  odometerKm: number;
  title: string;
  performedBy: string;
  componentIds: string[];
  partsUsed: ServiceHistoryPart[];
  totalCost: number;
  notes: string;
}

export interface MaintenanceTimelineItem {
  id: string;
  componentId: string;
  componentName: string;
  lastReplacement: string | null;
  lastInspection: string | null;
  currentCondition: string;
  healthStatus: HealthStatus;
  healthPercentage: number | null;
  nextRecommendedInspection: string;
  estimatedReplacementWindow: string;
  estimatedReplacementCost: number;
  ruleBasis: HealthConfidenceSource;
  ruleNote: string;
}

export interface InvoiceRecord {
  id: string;
  workOrderId: string;
  date: string;
  description: string;
  partsTotal: number;
  labourTotal: number;
  totalAmount: number;
  status: 'Paid (Demo)' | 'Active Estimate' | 'Ready for Settlement';
}
