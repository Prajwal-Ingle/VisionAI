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

  const wo =
    workOrders.find((w) => w.id === activeWorkOrderId) ??
    workOrders.find((w) => w.vehicleId === vehicle.id) ??
    workOrders[0];
  const lowStockCount = inventory.filter((i) => i.quantity <= i.minStock).length;

  return (
    <div className="flex flex-1 flex-col gap-3 p-3 lg:p-4">
      <h1 className="sr-only">
        Mechanic Workshop — {wo?.id} ({vehicle.make} {vehicle.model})
      </h1>

      {/* Mechanic Workshop Operational Bay Summary Strip */}
      <section
        aria-label="Workshop Bay Summary"
        className="forge-card grid grid-cols-2 divide-y divide-[#272b34] rounded-xl md:grid-cols-4 md:divide-x md:divide-y-0"
      >
        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#fbbf24]">Assigned Bay · Work Order</p>
          <p className="mt-0.5 font-pit text-lg font-extrabold tracking-wide text-white uppercase tabular-nums">
            {wo?.id} · {wo?.status}
          </p>
          <p className="text-xs text-[#9ca3af]">Certified Tech: {wo?.assignedMechanic}</p>
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Vehicle on Lift</p>
          <p className="mt-0.5 text-sm font-bold text-white">
            {vehicle.make} {vehicle.model} ({vehicle.year})
          </p>
          <p className="font-mono text-xs text-[#d4d4d8]">
            {vehicle.registrationNumber} · {vehicle.odometer.toLocaleString('en-IN')} km
          </p>
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Reported Issue</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-[#e5e7eb]">{wo?.reportedProblem}</p>
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Shared Twin Sync</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-[#34d399]">
            Live sync active · 6-point QC required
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

        <aside className="forge-card flex flex-col overflow-hidden rounded-xl lg:col-span-5 xl:col-span-4">
          <div
            role="tablist"
            aria-label="Mechanic Workshop panels"
            className="grid grid-cols-3 border-b border-[#272b34] bg-[#101216] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'inspect'}
              onClick={() => setActiveTab('inspect')}
              className={`flex min-h-[40px] items-center justify-center gap-1 rounded-lg py-2 text-xs font-extrabold tracking-wide uppercase transition-colors ${
                activeTab === 'inspect'
                  ? 'bg-[#f97316] text-[#111418]'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Inspect &amp; Fix</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'workorder'}
              onClick={() => setActiveTab('workorder')}
              className={`flex min-h-[40px] items-center justify-center gap-1 rounded-lg py-2 text-xs font-extrabold tracking-wide uppercase transition-colors ${
                activeTab === 'workorder'
                  ? 'bg-[#f97316] text-[#111418]'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span>Bay Queue</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'inventory'}
              onClick={() => setActiveTab('inventory')}
              className={`flex min-h-[40px] items-center justify-center gap-1 rounded-lg py-2 text-xs font-extrabold tracking-wide uppercase transition-colors ${
                activeTab === 'inventory'
                  ? 'bg-[#f97316] text-[#111418]'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>Parts</span>
              {lowStockCount > 0 && (
                <span className="rounded bg-[#0b0c0e] px-1.5 py-0.5 font-mono text-xs font-bold text-[#fbbf24]">
                  {lowStockCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 lg:max-h-[calc(100vh-195px)]">
            {activeTab === 'inspect' && (
              <div className="space-y-5">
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
