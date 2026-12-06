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
      {/* Top Vehicle Telemetry Bar */}
      <section className="telemetry-panel grid grid-cols-2 gap-3 rounded-xl px-4 py-3 md:grid-cols-3 xl:grid-cols-6">
        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Customer
          </p>
          <p className="mt-0.5 text-sm font-semibold text-white">{vehicle.customerName}</p>
          <p className="text-[11px] text-slate-400">{vehicle.vinMasked}</p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Vehicle Digital Twin
          </p>
          <p className="mt-0.5 text-sm font-semibold text-cyan-200">
            {vehicle.make} {vehicle.model}
          </p>
          <p className="font-mono text-[11px] text-slate-400">{vehicle.registrationNumber}</p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Odometer
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold text-white tabular-nums">
            <Gauge className="h-3.5 w-3.5 text-cyan-400" />
            {vehicle.odometer.toLocaleString('en-IN')} km
          </p>
          <p className="text-[11px] text-slate-400">Last service: {vehicle.lastServiceDate}</p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Next Service Due
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold text-slate-100 tabular-nums">
            <CalendarClock className="h-3.5 w-3.5 text-amber-400" />
            {vehicle.nextRecommendedServiceKm.toLocaleString('en-IN')} km
          </p>
          <p className="text-[11px] text-slate-400">or {vehicle.nextRecommendedServiceDate}</p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Vehicle Health Score
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold text-white tabular-nums">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            <span>{summary.overallScore}%</span>
            <span className="text-[10px] font-normal text-slate-400">
              ({summary.inspectedCount}/{vehicle.components.length} checked)
            </span>
          </p>
          <p className="truncate text-[10px] text-slate-400" title={summary.disclaimer}>
            Excludes {summary.uninspectedCount} uninspected part
          </p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
            Attention Required
          </p>
          <p
            className={`mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${
              summary.criticalCount > 0
                ? 'text-rose-400'
                : summary.warningCount > 0
                  ? 'text-amber-300'
                  : 'text-emerald-300'
            }`}
          >
            <AlertCircle className="h-3.5 w-3.5" />
            <span>
              {attentionCount} {attentionCount === 1 ? 'Component' : 'Components'}
            </span>
          </p>
          <p className="text-[11px] text-slate-400">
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

        <aside className="telemetry-panel flex flex-col overflow-hidden rounded-xl lg:col-span-5 xl:col-span-4">
          {/* Sub-navigation Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/70 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('health')}
              className={`rounded py-2 text-[11px] font-semibold tracking-wide uppercase transition ${
                activeTab === 'health'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Health &amp; 3D
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('service')}
              className={`flex items-center justify-center gap-1 rounded py-2 text-[11px] font-semibold tracking-wide uppercase transition ${
                activeTab === 'service'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Service</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`rounded py-2 text-[11px] font-semibold tracking-wide uppercase transition ${
                activeTab === 'timeline'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Timeline
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 lg:max-h-[calc(100vh-225px)]">
            {activeTab === 'health' && <VehicleHealthPanel />}
            {activeTab === 'service' && <ServiceTracking />}
            {activeTab === 'timeline' && <MaintenanceTimeline />}
          </div>
        </aside>
      </div>
    </div>
  );
}
