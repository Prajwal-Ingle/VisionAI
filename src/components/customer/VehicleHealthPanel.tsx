import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  Cpu,
  Info,
  Layers,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import {
  DATA_SOURCE_LABELS,
  generateSimulatedRecommendations,
} from '../../utils/aiRecommendationEngine';
import { HEALTH_STYLE_MAP, HealthBadge } from '../ui/HealthBadge';

export function VehicleHealthPanel() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const selectedComponentId = useAutoPilotStore((s) => s.selectedComponentId);
  const selectComponent = useAutoPilotStore((s) => s.selectComponent);
  const openExplodedAssembly = useAutoPilotStore((s) => s.openExplodedAssembly);

  const selected = vehicle.components.find((c) => c.id === selectedComponentId) ?? null;
  const recommendations = generateSimulatedRecommendations(vehicle);

  return (
    <div className="flex flex-col gap-5">
      {/* Selected Component Inspection Section */}
      {selected ? (
        <section className="space-y-3.5 border-b border-[#d6d2c7] pb-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-[#555d69] uppercase">
                {selected.category} inspection
              </p>
              <h2 className="font-display text-lg font-bold text-[#15181c]">{selected.name}</h2>
            </div>
            <HealthBadge status={selected.healthStatus} percentage={selected.healthPercentage} />
          </div>

          {/* Explore Assembly CTA */}
          {selected.hasExplodedAssembly ? (
            <button
              type="button"
              onClick={() => openExplodedAssembly(selected.id)}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-[#1e40af] bg-[#1d4ed8] px-3 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#1e40af]"
            >
              <Layers className="h-4 w-4" />
              <span>Explore Assembly (3D Exploded View)</span>
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-md bg-[#f7f6f2] px-3 py-2 text-xs text-[#555d69]">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" />
                <span>Assembly Slot: {selected.assemblyType}</span>
              </span>
              <span className="font-mono text-xs font-medium uppercase">Blueprint Ready</span>
            </div>
          )}

          {/* Key Telemetry Spec Grid (flat inset surface, no nested card borders) */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-md bg-[#f7f6f2] p-3 text-xs">
            <div>
              <dt className="text-[#555d69] uppercase">Condition</dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#15181c] tabular-nums">
                {selected.healthPercentage !== null
                  ? `${selected.healthPercentage}% (${HEALTH_STYLE_MAP[selected.healthStatus].label})`
                  : 'Not physically inspected'}
              </dd>
            </div>
            <div>
              <dt className="text-[#555d69] uppercase">Est. Remaining Life</dt>
              <dd className="mt-0.5 font-medium text-[#15181c] tabular-nums">
                {selected.estimatedRemainingLife ?? 'Pending physical inspection'}
              </dd>
            </div>
            <div>
              <dt className="text-[#555d69] uppercase">Last Inspection</dt>
              <dd className="mt-0.5 font-mono text-[#15181c] tabular-nums">
                {selected.lastInspection ?? 'Not recorded'}
              </dd>
            </div>
            <div>
              <dt className="text-[#555d69] uppercase">Last Replacement</dt>
              <dd className="mt-0.5 font-mono text-[#15181c] tabular-nums">
                {selected.lastReplacement ?? 'Original / N/A'}
              </dd>
            </div>
          </dl>

          {/* Measurements if available */}
          {selected.measurements && Object.keys(selected.measurements).length > 0 && (
            <div className="space-y-1.5 border-t border-[#e6e3da] pt-2.5">
              <h3 className="font-mono text-xs font-semibold tracking-wide text-[#3d434d] uppercase">
                Recorded Measurements
              </h3>
              <div className="space-y-1">
                {Object.entries(selected.measurements).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between text-xs">
                    <span className="text-[#555d69]">{k}</span>
                    <span className="font-mono font-medium text-[#15181c]">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Action & Cost */}
          <div
            className={`rounded-md border p-3 text-xs ${
              selected.healthStatus === 'RED'
                ? 'border-[#fca5a5] bg-[#fef2f2] text-[#7f1d1d]'
                : selected.healthStatus === 'AMBER'
                  ? 'border-[#fcd34d] bg-[#fffbeb] text-[#78350f]'
                  : selected.healthStatus === 'GREY'
                    ? 'border-[#cbd5e1] bg-[#f1f5f9] text-[#334155]'
                    : 'border-[#a7f3d0] bg-[#ecfdf5] text-[#064e3b]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold">Recommended Next Action</span>
              <span className="font-mono font-semibold tabular-nums">
                Est. ₹{selected.estimatedReplacementCost.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="mt-1">{selected.recommendedAction}</p>
          </div>

          <div className="space-y-1.5 text-sm text-[#3d434d]">
            <p className="leading-relaxed">{selected.inspectionNotes}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#555d69]">
              <span className="inline-flex items-center gap-1">
                <Info className="h-3.5 w-3.5" />
                {DATA_SOURCE_LABELS[selected.dataSource].label}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Next check: {selected.nextInspection}
              </span>
            </div>
          </div>
        </section>
      ) : (
        <div className="rounded-md border border-dashed border-[#b8b3a6] bg-[#f7f6f2] p-4 text-sm text-[#3d434d]">
          Click any hotspot on the 3D Bajaj Pulsar NS200 — or choose a component below — to inspect wear status, service estimates, and exploded mechanical assemblies.
        </div>
      )}

      {/* All 8 Component Health List */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold tracking-wide text-[#15181c] uppercase">
            Vehicle Components ({vehicle.components.length})
          </h2>
          <span className="text-xs text-[#555d69]">Select to focus camera</span>
        </div>

        <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-[#f6f7f9]">
          {vehicle.components.map((comp) => {
            const isSelected = comp.id === selectedComponentId;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => selectComponent(comp.id)}
                className={`flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors ${
                  isSelected ? 'bg-[#eff4ff]' : 'hover:bg-[#eae7e0]/70'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[#15181c]">
                      {comp.name}
                    </span>
                    {comp.hasExplodedAssembly && (
                      <span className="rounded bg-[#dbeafe] px-1.5 py-0.5 font-mono text-xs font-medium text-[#1e3a8a]">
                        3D Explode
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#555d69]">
                    {comp.estimatedRemainingLife ?? 'Pending physical inspection'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <HealthBadge
                    status={comp.healthStatus}
                    percentage={comp.healthPercentage}
                    compact
                  />
                  <ChevronRight className="h-4 w-4 text-[#555d69]" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Simulated AI Maintenance Recommendations */}
      <section className="space-y-2.5 border-t border-[#d6d2c7] pt-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#15181c]">
            <Cpu className="h-4 w-4 text-[#1d4ed8]" />
            <span>Maintenance Recommendations</span>
          </h3>
          <span className="rounded bg-[#eae7e0] px-2 py-0.5 font-mono text-xs text-[#3d434d]">
            Simulated Rule Engine
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="flex items-center gap-2 rounded-md bg-[#ecfdf5] p-3 text-sm text-[#065f46]">
            <ShieldCheck className="h-4 w-4" />
            <span>All inspected systems are healthy. No immediate actions required.</span>
          </div>
        ) : (
          <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-white">
            {recommendations.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => selectComponent(rec.componentId)}
                className="w-full p-3 text-left transition-colors hover:bg-[#f7f6f2]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-[#15181c]">
                    {rec.priority === 'HIGH' ? (
                      <AlertTriangle className="h-4 w-4 text-[#dc2626]" />
                    ) : (
                      <Wrench className="h-4 w-4 text-[#b45309]" />
                    )}
                    {rec.recommendation}
                  </span>
                  {rec.estimatedCost > 0 && (
                    <span className="font-mono text-xs font-semibold text-[#1d4ed8] tabular-nums">
                      ₹{rec.estimatedCost}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#3d434d]">{rec.reason}</p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
