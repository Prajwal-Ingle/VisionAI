import { lazy, Suspense, useState } from 'react';
import { ClipboardList, Package, Wrench } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import { LoadingScreen } from '../ui/LoadingScreen';
import { VehicleViewer } from '../vehicle/VehicleViewer';
import { InspectionPanel } from './InspectionPanel';
import { InventoryPanel } from './InventoryPanel';
import { RepairControls } from './RepairControls';
import { WorkOrders } from './WorkOrders';

const ExplodedView = lazy(() =>
  import('../assemblies/ExplodedView').then((m) => ({ default: m.ExplodedView }))
);

type MechanicTab = 'inspect' | 'workorder' | 'inventory';

export function MechanicDashboard() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const workOrders = useAutoPilotStore((s) => s.workOrders);
  const activeWorkOrderId = useAutoPilotStore((s) => s.activeWorkOrderId);
  const activeViewMode = useAutoPilotStore((s) => s.activeViewMode);
  const inventory = useAutoPilotStore((s) => s.inventory);

  const [activeTab, setActiveTab] = useState<MechanicTab>('inspect');

  const wo = workOrders.find((w) => w.id === activeWorkOrderId) ?? workOrders[0];
  const lowStockCount = inventory.filter((i) => i.quantity <= i.minStock).length;

  return (
    <div className="flex flex-1 flex-col gap-3 p-3 lg:p-4">
      {/* Mechanic Bay Header Strip */}
      <section className="telemetry-panel grid grid-cols-2 gap-3 rounded-xl border-amber-500/20 px-4 py-3 md:grid-cols-4">
        <div>
          <p className="font-mono text-[10px] tracking-wider text-amber-400 uppercase">
            Active Bay · Work Order
          </p>
          <p className="mt-0.5 font-mono text-sm font-bold text-white">
            {wo?.id} · {wo?.status}
          </p>
          <p className="text-[11px] text-slate-400">Tech: {wo?.assignedMechanic}</p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Vehicle on Lift
          </p>
          <p className="mt-0.5 text-sm font-semibold text-amber-200">
            {vehicle.make} {vehicle.model} ({vehicle.year})
          </p>
          <p className="font-mono text-[11px] text-slate-400">
            {vehicle.registrationNumber} · {vehicle.odometer.toLocaleString('en-IN')} km
          </p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Customer Complaint
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs text-slate-200">{wo?.reportedProblem}</p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Shared Twin Sync
          </p>
          <p className="mt-0.5 text-xs font-medium text-emerald-300">
            Updates sync immediately to Customer view &amp; LocalStorage
          </p>
        </div>
      </section>

      {/* Main Split Workspace */}
      <div className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="min-h-[480px] lg:col-span-7 xl:col-span-8">
          {activeViewMode === 'assembly' ? (
            <Suspense fallback={<LoadingScreen label="Loading Exploded Mechanical Assembly..." />}>
              <ExplodedView />
            </Suspense>
          ) : (
            <VehicleViewer />
          )}
        </div>

        <aside className="telemetry-panel flex flex-col overflow-hidden rounded-xl lg:col-span-5 xl:col-span-4">
          <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/70 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('inspect')}
              className={`flex items-center justify-center gap-1 rounded py-2 text-[11px] font-semibold tracking-wide uppercase transition ${
                activeTab === 'inspect'
                  ? 'border border-amber-400/45 bg-amber-500/20 text-amber-200'
                  : 'border border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Inspect &amp; Fix</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('workorder')}
              className={`flex items-center justify-center gap-1 rounded py-2 text-[11px] font-semibold tracking-wide uppercase transition ${
                activeTab === 'workorder'
                  ? 'border border-amber-400/45 bg-amber-500/20 text-amber-200'
                  : 'border border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span>Work Order</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center justify-center gap-1 rounded py-2 text-[11px] font-semibold tracking-wide uppercase transition ${
                activeTab === 'inventory'
                  ? 'border border-amber-400/45 bg-amber-500/20 text-amber-200'
                  : 'border border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>Parts</span>
              {lowStockCount > 0 && (
                <span className="rounded-full bg-amber-500/30 px-1.5 text-[9px] text-amber-200">
                  {lowStockCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 lg:max-h-[calc(100vh-225px)]">
            {activeTab === 'inspect' && (
              <div className="space-y-4">
                <InspectionPanel />
                <RepairControls />
              </div>
            )}
            {activeTab === 'workorder' && <WorkOrders />}
            {activeTab === 'inventory' && <InventoryPanel />}
          </div>
        </aside>
      </div>
    </div>
  );
}
