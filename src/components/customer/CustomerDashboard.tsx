import { lazy, Suspense, useState } from 'react';
import { Activity, AlertCircle, CalendarClock, ClipboardCheck, Gauge } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import { computeVehicleHealthSummary } from '../../utils/aiRecommendationEngine';
import { LoadingScreen } from '../ui/LoadingScreen';
import { VehicleViewer } from '../vehicle/VehicleViewer';
import { MaintenanceTimeline } from './MaintenanceTimeline';
import { ServiceTracking } from './ServiceTracking';
import { VehicleHealthPanel } from './VehicleHealthPanel';

const ExplodedView = lazy(() =>
  import('../assemblies/ExplodedView').then((m) => ({ default: m.ExplodedView }))
);

type CustomerTab = 'health' | 'service' | 'timeline';

export function CustomerDashboard() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const activeViewMode = useAutoPilotStore((s) => s.activeViewMode);
  const [activeTab, setActiveTab] = useState<CustomerTab>('health');

  const summary = computeVehicleHealthSummary(vehicle);
  const attentionCount = summary.criticalCount + summary.warningCount;

  return (
    <div className="flex flex-1 flex-col gap-3 p-3 lg:p-4">
      {/* Top Showroom Service-Desk Telemetry Strip (flat architectural grid, no nested cards) */}
      <section
        aria-label="Vehicle Overview"
        className="showroom-panel grid grid-cols-2 divide-y divide-[#e2e5ea] rounded-lg md:grid-cols-3 md:divide-x xl:grid-cols-6 xl:divide-y-0"
      >
        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Customer</p>
          <p className="mt-0.5 text-sm font-semibold text-[#15181c]">{vehicle.customerName}</p>
          <p className="font-mono text-xs text-[#555d69]">{vehicle.vinMasked}</p>
        </div>

        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Vehicle Digital Twin</p>
          <p className="mt-0.5 text-sm font-semibold text-[#1d4ed8]">
            {vehicle.make} {vehicle.model}
          </p>
          <p className="font-mono text-xs text-[#3d434d]">{vehicle.registrationNumber}</p>
        </div>

        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Odometer</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold text-[#15181c] tabular-nums">
            <Gauge className="h-4 w-4 text-[#1d4ed8]" />
            {vehicle.odometer.toLocaleString('en-IN')} km
          </p>
          <p className="text-xs text-[#555d69]">Last service: {vehicle.lastServiceDate}</p>
        </div>

        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Next Service Due</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold text-[#15181c] tabular-nums">
            <CalendarClock className="h-4 w-4 text-[#b45309]" />
            {vehicle.nextRecommendedServiceKm.toLocaleString('en-IN')} km
          </p>
          <p className="text-xs text-[#555d69]">or {vehicle.nextRecommendedServiceDate}</p>
        </div>

        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Vehicle Health Score</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold text-[#15181c] tabular-nums">
            <Activity className="h-4 w-4 text-[#059669]" />
            <span>{summary.overallScore}%</span>
            <span className="text-xs font-normal text-[#555d69]">
              ({summary.inspectedCount}/{vehicle.components.length})
            </span>
          </p>
          <p className="truncate text-xs text-[#555d69]" title={summary.disclaimer}>
            Excludes {summary.uninspectedCount} uninspected
          </p>
        </div>

        <div className="px-4 py-3">
          <p className="text-xs font-medium text-[#555d69]">Attention Required</p>
          <p
            className={`mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${
              summary.criticalCount > 0
                ? 'text-[#b91c1c]'
                : summary.warningCount > 0
                  ? 'text-[#b45309]'
                  : 'text-[#047857]'
            }`}
          >
            <AlertCircle className="h-4 w-4" />
            <span>
              {attentionCount} {attentionCount === 1 ? 'Component' : 'Components'}
            </span>
          </p>
          <p className="text-xs text-[#555d69]">
            {summary.criticalCount} critical · {summary.warningCount} warning
          </p>
        </div>
      </section>

      {/* Main Split Workspace: Left/Center 3D Twin + Right Health & Service Panel */}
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
          {/* Sub-navigation Tabs */}
          <div className="grid grid-cols-3 border-b border-[#d0d5dd] bg-[#e3e6ec] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('health')}
              className={`rounded py-2 text-xs font-semibold tracking-wide uppercase transition-colors ${
                activeTab === 'health'
                  ? 'bg-white text-[#1d4ed8] shadow-xs'
                  : 'text-[#3d434d] hover:text-[#15181c]'
              }`}
            >
              Health &amp; 3D
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('service')}
              className={`flex items-center justify-center gap-1 rounded py-2 text-xs font-semibold tracking-wide uppercase transition-colors ${
                activeTab === 'service'
                  ? 'bg-white text-[#1d4ed8] shadow-xs'
                  : 'text-[#3d434d] hover:text-[#15181c]'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Service</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`rounded py-2 text-xs font-semibold tracking-wide uppercase transition-colors ${
                activeTab === 'timeline'
                  ? 'bg-white text-[#1d4ed8] shadow-xs'
                  : 'text-[#3d434d] hover:text-[#15181c]'
              }`}
            >
              Timeline
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 lg:max-h-[calc(100vh-235px)]">
            {activeTab === 'health' && <VehicleHealthPanel />}
            {activeTab === 'service' && <ServiceTracking />}
            {activeTab === 'timeline' && <MaintenanceTimeline />}
          </div>
        </aside>
      </div>
    </div>
  );
}
