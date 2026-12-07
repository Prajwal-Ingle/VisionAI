import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CalendarClock,
  ClipboardCheck,
  Gauge,
} from 'lucide-react';
import { COMPREHENSIVE_SERVICES } from '../../data/workshopStrings';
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
  const preferredCustomerTab = useAutoPilotStore((s) => s.preferredCustomerTab);
  const setPreferredCustomerTab = useAutoPilotStore((s) => s.setPreferredCustomerTab);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);

  const [activeTab, setActiveTab] = useState<CustomerTab>(preferredCustomerTab);

  useEffect(() => {
    setActiveTab(preferredCustomerTab);
  }, [preferredCustomerTab]);

  const summary = computeVehicleHealthSummary(vehicle);
  const attentionCount = summary.criticalCount + summary.warningCount;

  const handleSelectTab = (tab: CustomerTab) => {
    setActiveTab(tab);
    setPreferredCustomerTab(tab);
  };

  return (
    <div className="flex flex-1 flex-col gap-3 p-3 lg:p-4">
      <h1 className="sr-only">
        Customer Garage — {vehicle.make} {vehicle.model} Health &amp; Service Booking
      </h1>

      {/* Top Dark Obsidian Telemetry Strip */}
      <section
        aria-label="Vehicle Overview"
        className="forge-card grid grid-cols-2 divide-y divide-[#272b34] rounded-xl md:grid-cols-3 md:divide-x xl:grid-cols-6 xl:divide-y-0"
      >
        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Owner</p>
          <p className="mt-0.5 text-sm font-bold text-white">{vehicle.customerName}</p>
          <p className="font-mono text-xs text-[#9ca3af]">{vehicle.vinMasked}</p>
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Active Vehicle</p>
          <p className="mt-0.5 text-sm font-bold text-[#fb923c]">
            {vehicle.make} {vehicle.model}
          </p>
          <p className="font-mono text-xs text-[#d4d4d8]">{vehicle.registrationNumber}</p>
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Odometer</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-bold text-white tabular-nums">
            <Gauge className="h-4 w-4 text-[#f97316]" />
            {vehicle.odometer.toLocaleString('en-IN')} km
          </p>
          <p className="text-xs text-[#9ca3af]">Last service: {vehicle.lastServiceDate}</p>
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Next Service Due</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-bold text-white tabular-nums">
            <CalendarClock className="h-4 w-4 text-[#fbbf24]" />
            {vehicle.nextRecommendedServiceKm.toLocaleString('en-IN')} km
          </p>
          <p className="text-xs text-[#9ca3af]">or {vehicle.nextRecommendedServiceDate}</p>
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Health Index</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-pit text-xl leading-[1.1] font-extrabold text-[#34d399] tabular-nums">
            <Activity className="h-4 w-4 shrink-0 text-[#34d399]" />
            <span>{summary.overallScore}%</span>
            <span className="font-mono text-xs font-normal text-[#9ca3af]">
              ({summary.inspectedCount}/{vehicle.components.length})
            </span>
          </p>
          <p className="truncate text-xs text-[#9ca3af]" title={summary.disclaimer}>
            Excludes {summary.uninspectedCount} uninspected
          </p>
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-xs text-[#9ca3af]">Attention Required</p>
          <p
            className={`mt-0.5 flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums ${
              summary.criticalCount > 0
                ? 'text-[#f87171]'
                : summary.warningCount > 0
                  ? 'text-[#fbbf24]'
                  : 'text-[#34d399]'
            }`}
          >
            <AlertCircle className="h-4 w-4" />
            <span>
              {attentionCount} {attentionCount === 1 ? 'Component' : 'Components'}
            </span>
          </p>
          <p className="text-xs text-[#9ca3af]">
            {summary.criticalCount} critical · {summary.warningCount} warning
          </p>
        </div>
      </section>

      {/* Comprehensive Vehicle Care Quick-Select Strip */}
      <section
        aria-label="Comprehensive Vehicle Care Services"
        className="flex flex-wrap items-center gap-2 rounded-xl border border-[#272b34] bg-[#15171c] px-4 py-2 text-xs"
      >
        <span className="font-display font-bold text-[#fb923c]">Comprehensive Care:</span>
        {COMPREHENSIVE_SERVICES.map((svc) => (
          <button
            key={svc.id}
            type="button"
            onClick={() => {
              selectComponent(svc.componentId);
              handleSelectTab('health');
            }}
            className="inline-flex min-h-[36px] items-center rounded-full border border-[#272b34] bg-[#101216] px-3.5 py-1.5 font-semibold text-[#d4d4d8] transition hover:border-[#f97316] hover:text-white"
          >
            {svc.title} · {svc.subtitle}
          </button>
        ))}
      </section>

      {/* Main Split Workspace: Left/Center Bay Viewport + Right Health & Service Panel */}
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
          {/* Sub-navigation Tabs */}
          <div
            role="tablist"
            aria-label="Customer Garage panels"
            className="grid grid-cols-3 border-b border-[#272b34] bg-[#101216] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'health'}
              onClick={() => handleSelectTab('health')}
              className={`min-h-[40px] rounded-lg py-2 text-xs font-extrabold tracking-wide uppercase transition-colors ${
                activeTab === 'health'
                  ? 'bg-[#f97316] text-[#111418]'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              Health &amp; Bay
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'service'}
              onClick={() => handleSelectTab('service')}
              className={`flex min-h-[40px] items-center justify-center gap-1 rounded-lg py-2 text-xs font-extrabold tracking-wide uppercase transition-colors ${
                activeTab === 'service'
                  ? 'bg-[#f97316] text-[#111418]'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Book &amp; Track</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'timeline'}
              onClick={() => handleSelectTab('timeline')}
              className={`min-h-[40px] rounded-lg py-2 text-xs font-extrabold tracking-wide uppercase transition-colors ${
                activeTab === 'timeline'
                  ? 'bg-[#f97316] text-[#111418]'
                  : 'text-[#9ca3af] hover:text-white'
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
