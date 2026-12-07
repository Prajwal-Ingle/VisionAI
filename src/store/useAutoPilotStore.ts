import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { HealthStatus } from '../types/component';
import type {
  InvoiceRecord,
  ServiceHistoryEntry,
  UserRole,
  Vehicle,
  VehicleKind,
} from '../types/vehicle';
import type {
  InspectionImage,
  InspectionRecord,
  InventoryItem,
  ServiceAppointment,
  WorkOrder,
  WorkOrderTask,
} from '../types/workOrder';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_CAR_VEHICLE,
  INITIAL_DEMO_VEHICLE,
  INITIAL_INVOICES,
  INITIAL_SERVICE_HISTORY,
} from '../data/demoVehicle';
import { INITIAL_DEMO_INVENTORY, INITIAL_DEMO_WORK_ORDERS } from '../data/demoWorkOrders';

export type CameraPreset = 'hero' | 'front' | 'rear' | 'left' | 'right' | 'top' | 'focus';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function nowStamp(): string {
  const d = new Date();
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`;
}

function cloneInitialData() {
  return {
    vehicle: structuredClone(INITIAL_DEMO_VEHICLE) as Vehicle,
    carVehicle: structuredClone(INITIAL_CAR_VEHICLE) as Vehicle,
    appointments: structuredClone(INITIAL_APPOINTMENTS) as ServiceAppointment[],
    workOrders: structuredClone(INITIAL_DEMO_WORK_ORDERS) as WorkOrder[],
    inventory: structuredClone(INITIAL_DEMO_INVENTORY) as InventoryItem[],
    serviceHistory: structuredClone(INITIAL_SERVICE_HISTORY) as ServiceHistoryEntry[],
    invoices: structuredClone(INITIAL_INVOICES) as InvoiceRecord[],
    inspections: [] as InspectionRecord[],
  };
}

export interface AutoPilotState {
  role: UserRole;
  activeVehicleKind: VehicleKind;
  garageVehicles: Record<VehicleKind, Vehicle>;
  vehicle: Vehicle;
  appointments: ServiceAppointment[];
  workOrders: WorkOrder[];
  activeWorkOrderId: string;
  inventory: InventoryItem[];
  serviceHistory: ServiceHistoryEntry[];
  invoices: InvoiceRecord[];
  inspections: InspectionRecord[];

  // UI & 3D Viewer state (not persisted on reload so camera resets cleanly, or kept transient)
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  activeViewMode: 'vehicle' | 'assembly';
  activeAssemblyComponentId: string | null;
  cameraPreset: CameraPreset;
  autoRotate: boolean;
  liteMode: boolean;
  cameraTrigger: number;
  lastActionToast: string | null;
  preferredCustomerTab: 'health' | 'service' | 'timeline';
  preselectedServicePackage: string;

  // Actions
  setRole: (role: UserRole) => void;
  setPreferredCustomerTab: (tab: 'health' | 'service' | 'timeline') => void;
  startServiceBooking: (packageName?: string, componentId?: string) => void;
  openComponentTelemetry: (componentId: string) => void;
  switchVehicleKind: (kind: VehicleKind) => void;
  scheduleServicing: (params: {
    vehicleKind: VehicleKind;
    serviceType: string;
    preferredDate: string;
    timeSlot: string;
    notes: string;
  }) => ServiceAppointment;
  updateAppointmentStatus: (
    appointmentId: string,
    status: ServiceAppointment['status']
  ) => void;
  selectComponent: (componentId: string | null) => void;
  setHoveredComponent: (componentId: string | null) => void;
  openExplodedAssembly: (componentId: string) => void;
  closeExplodedAssembly: () => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setAutoRotate: (value: boolean) => void;
  setLiteMode: (value: boolean) => void;
  clearToast: () => void;

  // Customer actions
  decideCustomerApproval: (
    workOrderId: string,
    approvalId: string,
    decision: 'approved' | 'rejected'
  ) => void;

  // Mechanic actions (operating on the exact same shared state)
  updateComponentInspection: (params: {
    componentId: string;
    condition: HealthStatus;
    healthPercentage: number | null;
    notes: string;
    measurements?: Record<string, string>;
    image?: InspectionImage;
    recommendedAction?: string;
  }) => void;

  updateTaskStatus: (
    workOrderId: string,
    taskId: string,
    status: WorkOrderTask['status']
  ) => void;

  replaceComponentPart: (params: {
    workOrderId: string;
    taskId?: string;
    componentId: string;
    partId: string;
    quantity?: number;
    mechanicNote?: string;
    managerOverride?: boolean;
  }) => { ok: boolean; message: string };

  addMechanicNote: (workOrderId: string, text: string, componentId?: string) => void;
  updateLabourCharges: (workOrderId: string, labourCharges: number) => void;
  toggleQualityChecklistItem: (workOrderId: string, itemId: string) => void;
  completeWorkOrder: (workOrderId: string) => { ok: boolean; message: string };
  adjustInventoryStock: (partId: string, delta: number) => void;
  resetDemoData: () => void;
}

const initial = cloneInitialData();

export const useAutoPilotStore = create<AutoPilotState>()(
  persist(
    (set, get) => ({
      role: 'CUSTOMER',
      activeVehicleKind: 'bike',
      garageVehicles: {
        bike: initial.vehicle,
        car: initial.carVehicle,
      },
      vehicle: initial.vehicle,
      appointments: initial.appointments,
      workOrders: initial.workOrders,
      activeWorkOrderId: 'WO-1042',
      inventory: initial.inventory,
      serviceHistory: initial.serviceHistory,
      invoices: initial.invoices,
      inspections: initial.inspections,

      selectedComponentId: null,
      hoveredComponentId: null,
      activeViewMode: 'vehicle',
      activeAssemblyComponentId: null,
      cameraPreset: 'hero',
      autoRotate: false,
      liteMode: false,
      cameraTrigger: 0,
      lastActionToast: null,
      preferredCustomerTab: 'health',
      preselectedServicePackage: 'Periodic Servicing & Oil Change',

      setRole: (role) => set({ role }),
      setPreferredCustomerTab: (tab) => set({ preferredCustomerTab: tab }),
      startServiceBooking: (packageName, componentId) =>
        set((state) => ({
          preferredCustomerTab: 'service',
          preselectedServicePackage: packageName ?? state.preselectedServicePackage,
          selectedComponentId: componentId ?? state.selectedComponentId,
        })),
      openComponentTelemetry: (componentId) =>
        set((state) => ({
          preferredCustomerTab: 'health',
          selectedComponentId: componentId,
          cameraPreset: 'focus',
          cameraTrigger: state.cameraTrigger + 1,
        })),

      switchVehicleKind: (kind) =>
        set((state) => {
          const nextVehicle =
            state.garageVehicles?.[kind] ??
            (kind === 'car' ? structuredClone(INITIAL_CAR_VEHICLE) : structuredClone(INITIAL_DEMO_VEHICLE));
          const matchingWo =
            state.workOrders.find((w) => w.vehicleId === nextVehicle.id) ??
            state.workOrders.find((w) => w.id === (kind === 'car' ? 'WO-1043' : 'WO-1042')) ??
            state.workOrders[0];
          return {
            activeVehicleKind: kind,
            vehicle: nextVehicle,
            activeWorkOrderId: matchingWo?.id ?? state.activeWorkOrderId,
            selectedComponentId: null,
            activeViewMode: 'vehicle',
            activeAssemblyComponentId: null,
            cameraPreset: 'hero',
            cameraTrigger: state.cameraTrigger + 1,
          };
        }),

      scheduleServicing: ({ vehicleKind, serviceType, preferredDate, timeSlot, notes }) => {
        const state = get();
        const targetVehicle =
          state.garageVehicles?.[vehicleKind] ??
          (vehicleKind === 'car' ? INITIAL_CAR_VEHICLE : INITIAL_DEMO_VEHICLE);
        const newApt: ServiceAppointment = {
          id: `APT-${Math.floor(2100 + Math.random() * 7800)}`,
          vehicleKind,
          vehicleLabel: `${targetVehicle.make} ${targetVehicle.model}`,
          registrationNumber: targetVehicle.registrationNumber,
          serviceType,
          preferredDate,
          timeSlot,
          notes: notes.trim() || 'Routine health check & periodic servicing requested.',
          status: 'Scheduled',
          createdAt: nowStamp(),
        };
        set({
          appointments: [newApt, ...state.appointments],
          lastActionToast: `Servicing booked for ${newApt.vehicleLabel} on ${preferredDate} (${timeSlot}).`,
        });
        return newApt;
      },

      updateAppointmentStatus: (appointmentId, status) =>
        set((state) => ({
          appointments: state.appointments.map((a) =>
            a.id === appointmentId ? { ...a, status } : a
          ),
          lastActionToast: `Appointment ${appointmentId} updated to ${status}.`,
        })),

      selectComponent: (componentId) =>
        set((state) => ({
          selectedComponentId: componentId,
          cameraPreset: componentId ? 'focus' : 'hero',
          cameraTrigger: state.cameraTrigger + 1,
        })),

      setHoveredComponent: (componentId) => set({ hoveredComponentId: componentId }),

      openExplodedAssembly: (componentId) =>
        set({
          selectedComponentId: componentId,
          activeAssemblyComponentId: componentId,
          activeViewMode: 'assembly',
          autoRotate: false,
        }),

      closeExplodedAssembly: () =>
        set((state) => ({
          activeViewMode: 'vehicle',
          activeAssemblyComponentId: null,
          cameraPreset: state.selectedComponentId ? 'focus' : 'hero',
          cameraTrigger: state.cameraTrigger + 1,
        })),

      setCameraPreset: (preset) =>
        set((state) => ({
          cameraPreset: preset,
          cameraTrigger: state.cameraTrigger + 1,
        })),

      setAutoRotate: (value) => set({ autoRotate: value }),

      setLiteMode: (value) =>
        set({
          liteMode: value,
          autoRotate: value ? false : get().autoRotate,
        }),

      clearToast: () => set({ lastActionToast: null }),

      decideCustomerApproval: (workOrderId, approvalId, decision) =>
        set((state) => {
          const decidedAt = nowStamp();
          const workOrders = state.workOrders.map((wo) => {
            if (wo.id !== workOrderId) return wo;
            const targetApproval = wo.approvals.find((a) => a.id === approvalId);
            const approvals = wo.approvals.map((a) =>
              a.id === approvalId ? { ...a, status: decision, decidedAt } : a
            );
            const tasks = wo.tasks.map((t) =>
              targetApproval && t.componentId === targetApproval.componentId
                ? { ...t, approvedByCustomer: decision === 'approved' }
                : t
            );
            return {
              ...wo,
              approvals,
              tasks,
              updatedAt: decidedAt,
            };
          });

          return {
            workOrders,
            lastActionToast:
              decision === 'approved'
                ? 'Repair approved — synced with mechanic work order.'
                : 'Repair declined — mechanic notified.',
          };
        }),

      updateComponentInspection: ({
        componentId,
        condition,
        healthPercentage,
        notes,
        measurements,
        image,
        recommendedAction,
      }) =>
        set((state) => {
          const date = todayIso();
          const stamp = nowStamp();

          const vehicle: Vehicle = {
            ...state.vehicle,
            components: state.vehicle.components.map((comp) => {
              if (comp.id !== componentId) return comp;
              return {
                ...comp,
                healthStatus: condition,
                healthPercentage: condition === 'GREY' ? null : healthPercentage,
                dataSource: condition === 'GREY' ? comp.dataSource : 'mechanic-verified',
                lastInspection: condition === 'GREY' ? comp.lastInspection : date,
                inspectionNotes: notes || comp.inspectionNotes,
                recommendedAction: recommendedAction || comp.recommendedAction,
                measurements: measurements
                  ? { ...comp.measurements, ...measurements }
                  : comp.measurements,
              };
            }),
          };

          const newRecord: InspectionRecord = {
            id: `insp-${Date.now()}`,
            componentId,
            mechanicId: 'mech-rohan',
            mechanicName: 'Rohan Deshmukh',
            inspectionDate: stamp,
            condition,
            healthPercentage: condition === 'GREY' ? null : healthPercentage,
            measurements: measurements ?? {},
            notes,
            images: image ? [image] : [],
          };

          // Advance stage 2 ("Initial inspection") to completed if previously in_progress
          const workOrders = state.workOrders.map((wo) => {
            if (wo.id !== state.activeWorkOrderId) return wo;
            const stages = wo.stages.map((s) =>
              s.stepNumber === 2 && s.status !== 'completed'
                ? { ...s, status: 'completed' as const }
                : s
            );
            return {
              ...wo,
              stages,
              updatedAt: stamp,
            };
          });

          return {
            vehicle,
            garageVehicles: {
              ...state.garageVehicles,
              [state.activeVehicleKind]: vehicle,
            },
            inspections: [newRecord, ...state.inspections],
            workOrders,
            lastActionToast: 'Inspection recorded and synced to Virtual Garage.',
          };
        }),

      updateTaskStatus: (workOrderId, taskId, status) =>
        set((state) => ({
          workOrders: state.workOrders.map((wo) => {
            if (wo.id !== workOrderId) return wo;
            return {
              ...wo,
              tasks: wo.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
              updatedAt: nowStamp(),
            };
          }),
        })),

      replaceComponentPart: ({
        workOrderId,
        taskId,
        componentId,
        partId,
        quantity = 1,
        mechanicNote,
        managerOverride = false,
      }) => {
        const state = get();
        const item = state.inventory.find((i) => i.id === partId);
        if (!item) {
          return { ok: false, message: 'Selected spare part was not found in inventory.' };
        }
        if (item.quantity < quantity && !managerOverride) {
          return {
            ok: false,
            message: `Insufficient stock for ${item.partName} (${item.quantity} available). Enable manager override to force issue.`,
          };
        }

        const date = todayIso();
        const stamp = nowStamp();
        const targetComp = state.vehicle.components.find((c) => c.id === componentId);

        const updatedInventory = state.inventory.map((i) =>
          i.id === partId ? { ...i, quantity: Math.max(0, i.quantity - quantity) } : i
        );

        const updatedVehicle: Vehicle = {
          ...state.vehicle,
          lastServiceDate: date,
          components: state.vehicle.components.map((comp) => {
            if (comp.id !== componentId) return comp;
            return {
              ...comp,
              healthStatus: 'GREEN',
              healthPercentage: 100,
              dataSource: 'mechanic-verified',
              lastInspection: date,
              lastReplacement: date,
              nextInspection: `${(state.vehicle.odometer + 5000).toLocaleString()} km`,
              estimatedRemainingLife:
                componentId === 'front-brake' ? '10,000–12,000 km' : '5,000–8,000 km',
              recommendedAction: 'New component installed — verified by mechanic.',
              inspectionNotes:
                mechanicNote?.trim() ||
                `Replaced with ${item.partName} (${item.partNumber}) on ${date}.`,
              measurements:
                componentId === 'front-brake'
                  ? {
                      'Pad Thickness (Outer)': '4.8 mm (New)',
                      'Pad Thickness (Inner)': '4.8 mm (New)',
                      'Rotor Thickness': '4.3 mm (Within Spec)',
                    }
                  : comp.measurements,
            };
          }),
        };

        const updatedWorkOrders = state.workOrders.map((wo) => {
          if (wo.id !== workOrderId) return wo;

          const tasks = wo.tasks.map((t) => {
            const matches = taskId ? t.id === taskId : t.componentId === componentId;
            if (!matches) return t;
            return {
              ...t,
              status: 'completed' as const,
              partReplaced: true,
              mechanicNote: mechanicNote?.trim() || `Replaced using ${item.partName}.`,
            };
          });

          const stages = wo.stages.map((s) => {
            if (s.stepNumber === 2) return { ...s, status: 'completed' as const };
            if (componentId === 'front-brake' && s.stepNumber === 3) {
              return { ...s, status: 'completed' as const };
            }
            if (componentId === 'engine' && s.stepNumber === 4) {
              return { ...s, status: 'completed' as const };
            }
            return s;
          });

          const partsUsed = [
            ...wo.partsUsed,
            {
              partId: item.id,
              partName: item.partName,
              quantity,
              unitPrice: item.sellingPrice,
              timestamp: stamp,
            },
          ];

          const mechanicNotes = mechanicNote?.trim()
            ? [
                {
                  id: `note-${Date.now()}`,
                  author: wo.assignedMechanic,
                  componentId,
                  text: mechanicNote.trim(),
                  timestamp: stamp,
                },
                ...wo.mechanicNotes,
              ]
            : wo.mechanicNotes;

          return {
            ...wo,
            tasks,
            stages,
            partsUsed,
            mechanicNotes,
            updatedAt: stamp,
          };
        });

        const historyEntry: ServiceHistoryEntry = {
          id: `srv-${Date.now()}`,
          vehicleId: state.vehicle.id,
          date,
          odometerKm: state.vehicle.odometer,
          title: `${targetComp?.shortLabel ?? componentId} Replacement (${workOrderId})`,
          performedBy: 'Rohan Deshmukh',
          componentIds: [componentId],
          partsUsed: [
            {
              partId: item.id,
              name: item.partName,
              qty: quantity,
              cost: item.sellingPrice * quantity,
            },
          ],
          totalCost: item.sellingPrice * quantity,
          notes:
            mechanicNote?.trim() ||
            `Replaced ${targetComp?.name ?? componentId} using ${item.partName}.`,
        };

        const activeWo = updatedWorkOrders.find((w) => w.id === workOrderId);
        const partsTotal =
          activeWo?.partsUsed.reduce((sum, p) => sum + p.unitPrice * p.quantity, 0) ?? 0;
        const labourTotal = activeWo?.labourCharges ?? 650;

        const updatedInvoices = state.invoices.map((inv) =>
          inv.workOrderId === workOrderId
            ? {
                ...inv,
                date,
                partsTotal,
                labourTotal,
                totalAmount: partsTotal + labourTotal,
              }
            : inv
        );

        set({
          inventory: updatedInventory,
          vehicle: updatedVehicle,
          garageVehicles: {
            ...state.garageVehicles,
            [state.activeVehicleKind]: updatedVehicle,
          },
          workOrders: updatedWorkOrders,
          serviceHistory: [historyEntry, ...state.serviceHistory],
          invoices: updatedInvoices,
          lastActionToast: `Replaced ${targetComp?.shortLabel ?? componentId}; inventory updated (${item.partName}: ${Math.max(0, item.quantity - quantity)} left).`,
        });

        return {
          ok: true,
          message: `${item.partName} issued and ${targetComp?.shortLabel ?? componentId} marked healthy.`,
        };
      },

      addMechanicNote: (workOrderId, text, componentId) =>
        set((state) => {
          const trimmed = text.trim();
          if (!trimmed) return state;
          const stamp = nowStamp();
          return {
            workOrders: state.workOrders.map((wo) =>
              wo.id !== workOrderId
                ? wo
                : {
                    ...wo,
                    mechanicNotes: [
                      {
                        id: `note-${Date.now()}`,
                        author: wo.assignedMechanic,
                        componentId,
                        text: trimmed,
                        timestamp: stamp,
                      },
                      ...wo.mechanicNotes,
                    ],
                    updatedAt: stamp,
                  }
            ),
            lastActionToast: 'Mechanic note saved to work order.',
          };
        }),

      updateLabourCharges: (workOrderId, labourCharges) =>
        set((state) => {
          const safeLabour = Math.max(0, labourCharges);
          const workOrders = state.workOrders.map((wo) =>
            wo.id === workOrderId ? { ...wo, labourCharges: safeLabour, updatedAt: nowStamp() } : wo
          );
          const activeWo = workOrders.find((w) => w.id === workOrderId);
          const partsTotal =
            activeWo?.partsUsed.reduce((sum, p) => sum + p.unitPrice * p.quantity, 0) ?? 0;
          const invoices = state.invoices.map((inv) =>
            inv.workOrderId === workOrderId
              ? { ...inv, labourTotal: safeLabour, totalAmount: partsTotal + safeLabour }
              : inv
          );
          return { workOrders, invoices };
        }),

      toggleQualityChecklistItem: (workOrderId, itemId) =>
        set((state) => ({
          workOrders: state.workOrders.map((wo) => {
            if (wo.id !== workOrderId) return wo;
            return {
              ...wo,
              qualityChecklist: wo.qualityChecklist.map((qc) =>
                qc.id === itemId
                  ? {
                      ...qc,
                      checked: !qc.checked,
                      checkedBy: !qc.checked ? wo.assignedMechanic : undefined,
                      checkedAt: !qc.checked ? todayIso() : undefined,
                    }
                  : qc
              ),
              updatedAt: nowStamp(),
            };
          }),
        })),

      completeWorkOrder: (workOrderId) => {
        const state = get();
        const wo = state.workOrders.find((w) => w.id === workOrderId);
        if (!wo) return { ok: false, message: 'Work order not found.' };

        const unchecked = wo.qualityChecklist.filter((q) => !q.checked);
        if (unchecked.length > 0) {
          return {
            ok: false,
            message: `Complete all ${unchecked.length} remaining quality inspection checks before marking Ready for Delivery.`,
          };
        }

        const stamp = nowStamp();
        const workOrders = state.workOrders.map((w) =>
          w.id === workOrderId
            ? {
                ...w,
                status: 'Ready for Delivery' as const,
                stages: w.stages.map((s) => ({ ...s, status: 'completed' as const })),
                updatedAt: stamp,
              }
            : w
        );

        const invoices = state.invoices.map((inv) =>
          inv.workOrderId === workOrderId
            ? { ...inv, status: 'Ready for Settlement' as const }
            : inv
        );

        set({
          workOrders,
          invoices,
          lastActionToast: `${workOrderId} passed final QC and is Ready for Delivery.`,
        });
        return { ok: true, message: `${workOrderId} marked Ready for Delivery.` };
      },

      adjustInventoryStock: (partId, delta) =>
        set((state) => ({
          inventory: state.inventory.map((i) =>
            i.id === partId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i
          ),
        })),

      resetDemoData: () => {
        const fresh = cloneInitialData();
        set({
          activeVehicleKind: 'bike',
          garageVehicles: {
            bike: fresh.vehicle,
            car: fresh.carVehicle,
          },
          vehicle: fresh.vehicle,
          appointments: fresh.appointments,
          workOrders: fresh.workOrders,
          inventory: fresh.inventory,
          serviceHistory: fresh.serviceHistory,
          invoices: fresh.invoices,
          inspections: fresh.inspections,
          selectedComponentId: null,
          activeViewMode: 'vehicle',
          activeAssemblyComponentId: null,
          cameraPreset: 'hero',
          cameraTrigger: get().cameraTrigger + 1,
          lastActionToast: 'Demo state reset to initial inspection snapshot.',
        });
      },
    }),
    {
      name: 'autopilot-ai-demo-state-v1',
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<AutoPilotState>;
        const mergedWorkOrders =
          persisted.workOrders && persisted.workOrders.length >= 2
            ? persisted.workOrders
            : INITIAL_DEMO_WORK_ORDERS;
        const mergedInventory =
          persisted.inventory && persisted.inventory.length >= 8
            ? persisted.inventory
            : INITIAL_DEMO_INVENTORY;
        const nextKind = persisted.activeVehicleKind ?? currentState.activeVehicleKind;
        return {
          ...currentState,
          ...persisted,
          activeVehicleKind: nextKind,
          garageVehicles: persisted.garageVehicles ?? currentState.garageVehicles,
          appointments: persisted.appointments ?? currentState.appointments,
          workOrders: mergedWorkOrders,
          inventory: mergedInventory,
          activeWorkOrderId:
            persisted.activeWorkOrderId &&
            mergedWorkOrders.some((w) => w.id === persisted.activeWorkOrderId)
              ? persisted.activeWorkOrderId
              : nextKind === 'car'
                ? 'WO-1043'
                : 'WO-1042',
        };
      },
      partialize: (state) => ({
        role: state.role,
        activeVehicleKind: state.activeVehicleKind,
        garageVehicles: state.garageVehicles,
        vehicle: state.vehicle,
        appointments: state.appointments,
        workOrders: state.workOrders,
        activeWorkOrderId: state.activeWorkOrderId,
        inventory: state.inventory,
        serviceHistory: state.serviceHistory,
        invoices: state.invoices,
        inspections: state.inspections,
        liteMode: state.liteMode,
      }),
    }
  )
);
