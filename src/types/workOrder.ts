import type { HealthConfidenceSource, HealthStatus } from './component';

export interface InspectionImage {
  id: string;
  name: string;
  dataUrl: string;
  capturedAt: string;
}

export interface InspectionRecord {
  id: string;
  componentId: string;
  mechanicId: string;
  mechanicName: string;
  inspectionDate: string;
  condition: HealthStatus;
  healthPercentage: number | null;
  measurements: Record<string, string>;
  notes: string;
  images: InspectionImage[];
}

export interface WorkOrderTask {
  id: string;
  title: string;
  componentId: string;
  status: 'pending' | 'in_progress' | 'paused' | 'completed';
  requiresApproval: boolean;
  approvedByCustomer: boolean | null;
  linkedPartId?: string;
  partReplaced: boolean;
  mechanicNote: string;
  estimatedCost: number;
}

export interface ServiceStage {
  id: string;
  stepNumber: number;
  label: string;
  status: 'completed' | 'in_progress' | 'pending';
}

export interface CustomerApprovalItem {
  id: string;
  title: string;
  componentId: string;
  description: string;
  estimatedCost: number;
  status: 'pending' | 'approved' | 'rejected';
  decidedAt?: string;
}

export interface QualityChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  checkedBy?: string;
  checkedAt?: string;
}

export interface PartUsedRecord {
  partId: string;
  partName: string;
  quantity: number;
  unitPrice: number;
  timestamp: string;
}

export interface MechanicNoteEntry {
  id: string;
  author: string;
  componentId?: string;
  text: string;
  timestamp: string;
}

export interface WorkOrder {
  id: string;
  vehicleId: string;
  customerId: string;
  customerName: string;
  vehicleLabel: string;
  registrationNumber: string;
  assignedMechanic: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  reportedProblem: string;
  status:
    | 'In Progress'
    | 'Awaiting Customer Approval'
    | 'Quality Check'
    | 'Ready for Delivery'
    | 'Completed';
  tasks: WorkOrderTask[];
  stages: ServiceStage[];
  partsUsed: PartUsedRecord[];
  labourCharges: number;
  approvals: CustomerApprovalItem[];
  qualityChecklist: QualityChecklistItem[];
  mechanicNotes: MechanicNoteEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceRecommendation {
  id: string;
  vehicleId: string;
  componentId: string;
  recommendation: string;
  reason: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  confidence: HealthConfidenceSource;
  estimatedCost: number;
}

export interface InventoryItem {
  id: string;
  partName: string;
  partNumber: string;
  compatibleVehicles: string[];
  quantity: number;
  minStock: number;
  purchasePrice: number;
  sellingPrice: number;
  unit: string;
}

export interface ServiceAppointment {
  id: string;
  vehicleKind: 'bike' | 'car';
  vehicleLabel: string;
  registrationNumber: string;
  serviceType: string;
  preferredDate: string;
  timeSlot: string;
  notes: string;
  status: 'Scheduled' | 'Confirmed' | 'In Bay' | 'Completed';
  createdAt: string;
}
