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
      <section
        aria-label="Workshop Bay Summary"
        className="showroom-panel grid grid-cols-2 divide-y divide-[#e2e5ea] rounded-lg border-[#d9c3a3] md:grid-cols-4 md:divide-x md:divide-y-0"
      >
        <div className="px-4 py-3">
          <p className="text-xs font-semibold text-[#b45309] uppercase">Active Bay · Work Order</p>
          <p className="mt-0.5 font-mono text-sm font-bold text-[#15181c]">
            {wo?.id} · {wo?.status}
          </p>
          <p className="text-xs text-[#555d69]">Tech: {wo?.assignedMechanic}</p>
        </div>

        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Vehicle on Lift</p>
          <p className="mt-0.5 text-sm font-semibold text-[#15181c]">
            {vehicle.make} {vehicle.model} ({vehicle.year})
          </p>
          <p className="font-mono text-xs text-[#3d434d]">
            {vehicle.registrationNumber} · {vehicle.odometer.toLocaleString('en-IN')} km
          </p>
        </div>

        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Customer Complaint</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-[#15181c]">{wo?.reportedProblem}</p>
        </div>

        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Shared Twin Sync</p>
          <p className="mt-0.5 text-xs font-semibold text-[#047857]">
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

        <aside className="showroom-panel flex flex-col overflow-hidden rounded-lg lg:col-span-5 xl:col-span-4">
          <div className="grid grid-cols-3 border-b border-[#d0d5dd] bg-[#e3e6ec] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('inspect')}
              className={`flex items-center justify-center gap-1 rounded py-2 text-xs font-semibold tracking-wide uppercase transition-colors ${
                activeTab === 'inspect'
                  ? 'bg-white text-[#b45309] shadow-xs'
                  : 'text-[#3d434d] hover:text-[#15181c]'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Inspect &amp; Fix</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('workorder')}
              className={`flex items-center justify-center gap-1 rounded py-2 text-xs font-semibold tracking-wide uppercase transition-colors ${
                activeTab === 'workorder'
                  ? 'bg-white text-[#b45309] shadow-xs'
                  : 'text-[#3d434d] hover:text-[#15181c]'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span>Work Order</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center justify-center gap-1 rounded py-2 text-xs font-semibold tracking-wide uppercase transition-colors ${
                activeTab === 'inventory'
                  ? 'bg-white text-[#b45309] shadow-xs'
                  : 'text-[#3d434d] hover:text-[#15181c]'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>Parts</span>
              {lowStockCount > 0 && (
                <span className="rounded-full bg-[#fef3c7] px-1.5 py-0.5 font-mono text-xs font-bold text-[#92400e]">
                  {lowStockCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 lg:max-h-[calc(100vh-235px)]">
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
