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
    <div className="flex flex-col gap-5 text-white">
      {selected ? (
        <section className="space-y-3.5 border-b border-[#272b34] pb-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">{selected.name}</h2>
              <p className="font-mono text-xs text-[#9ca3af] uppercase">{selected.category}</p>
            </div>
            <HealthBadge status={selected.healthStatus} percentage={selected.healthPercentage} />
          </div>

          {selected.hasExplodedAssembly ? (
            <button
              type="button"
              onClick={() => openExplodedAssembly(selected.id)}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#f97316] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[#111418] uppercase transition hover:bg-[#ea580c]"
            >
              <Layers className="h-4 w-4" />
              <span>Explore Assembly (3D Exploded View)</span>
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-lg bg-[#101216] px-3 py-2 text-xs text-[#9ca3af]">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#f97316]" />
                <span>Assembly Slot: {selected.assemblyType}</span>
              </span>
              <span className="font-mono text-xs font-semibold uppercase">3D Ready</span>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-lg bg-[#101216] p-3 text-xs">
            <div>
              <dt className="font-mono text-[#9ca3af] uppercase">Condition</dt>
              <dd className="mt-0.5 font-mono font-bold text-white tabular-nums">
                {selected.healthPercentage !== null
                  ? `${selected.healthPercentage}% (${HEALTH_STYLE_MAP[selected.healthStatus].label})`
                  : 'Not physically inspected'}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[#9ca3af] uppercase">Est. Remaining Life</dt>
              <dd className="mt-0.5 font-semibold text-white tabular-nums">
                {selected.estimatedRemainingLife ?? 'Pending physical inspection'}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[#9ca3af] uppercase">Last Inspection</dt>
              <dd className="mt-0.5 font-mono text-white tabular-nums">
                {selected.lastInspection ?? 'Not recorded'}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[#9ca3af] uppercase">Last Replacement</dt>
              <dd className="mt-0.5 font-mono text-white tabular-nums">
                {selected.lastReplacement ?? 'Original / N/A'}
              </dd>
            </div>
          </dl>

          {selected.measurements && Object.keys(selected.measurements).length > 0 && (
            <div className="space-y-1.5 border-t border-[#272b34] pt-2.5">
              <h3 className="font-mono text-xs font-bold tracking-wide text-[#d4d4d8] uppercase">
                Recorded Measurements
              </h3>
              <div className="space-y-1">
                {Object.entries(selected.measurements).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between text-xs">
                    <span className="text-[#9ca3af]">{k}</span>
                    <span className="font-mono font-semibold text-white">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div
            className={`rounded-lg p-3 text-xs ${
              selected.healthStatus === 'RED'
                ? 'bg-[#ef4444]/15 text-[#fecaca]'
                : selected.healthStatus === 'AMBER'
                  ? 'bg-[#f59e0b]/15 text-[#fde68a]'
                  : selected.healthStatus === 'GREY'
                    ? 'bg-[#101216] text-[#d4d4d8]'
                    : 'bg-[#10b981]/15 text-[#a7f3d0]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold">Recommended Next Action</span>
              <span className="font-mono font-bold tabular-nums">
                Est. ₹{selected.estimatedReplacementCost.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="mt-1 opacity-90">{selected.recommendedAction}</p>
          </div>

          <div className="space-y-1.5 text-sm text-[#d4d4d8]">
            <p className="leading-relaxed [text-wrap:pretty]">{selected.inspectionNotes}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-xs text-[#9ca3af]">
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
        <div className="rounded-lg bg-[#101216] p-3.5 text-sm text-[#d4d4d8]">
          Click on any part of your {vehicle.make} {vehicle.model} — or choose a system below — to
          review component wear and instant service insights.
        </div>
      )}

      {/* All Component Health List (flush divided rules, zero nested bordered box) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-extrabold tracking-wide text-white uppercase">
            Vehicle Components ({vehicle.components.length})
          </h2>
          <span className="font-mono text-xs text-[#9ca3af]">Select to inspect</span>
        </div>

        <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
          {vehicle.components.map((comp) => {
            const isSelected = comp.id === selectedComponentId;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => selectComponent(comp.id)}
                className={`flex min-h-[48px] w-full items-center justify-between px-4 py-2.5 text-left transition-colors ${
                  isSelected ? 'bg-[#1b1e25]' : 'hover:bg-[#15171c]'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-bold text-white">{comp.name}</span>
                    {comp.hasExplodedAssembly && (
                      <span className="rounded-full bg-[#f97316] px-2 py-0.5 font-mono text-xs font-extrabold text-[#111418]">
                        3D
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#9ca3af]">
                    {comp.estimatedRemainingLife ?? 'Pending physical inspection'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <HealthBadge
                    status={comp.healthStatus}
                    percentage={comp.healthPercentage}
                    compact
                  />
                  <ChevronRight className="h-4 w-4 text-[#9ca3af]" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Diagnostic Insights */}
      <section className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white uppercase">
            <Cpu className="h-4 w-4 text-[#f97316]" />
            <span>Instant Diagnostic Insights</span>
          </h3>
          <span className="rounded-full bg-[#101216] px-2.5 py-0.5 font-mono text-xs text-[#d4d4d8]">
            Rule Engine
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg bg-[#10b981]/15 p-3 text-sm text-[#34d399]">
            <ShieldCheck className="h-4 w-4" />
            <span>All inspected systems are healthy. No immediate actions required.</span>
          </div>
        ) : (
          <div className="-mx-4 divide-y divide-[#272b34] border-y border-[#272b34] bg-[#101216]">
            {recommendations.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => selectComponent(rec.componentId)}
                className="w-full px-4 py-3 text-left transition-colors hover:bg-[#15171c]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                    {rec.priority === 'HIGH' ? (
                      <AlertTriangle className="h-4 w-4 text-[#f87171]" />
                    ) : (
                      <Wrench className="h-4 w-4 text-[#fbbf24]" />
                    )}
                    {rec.recommendation}
                  </span>
                  {rec.estimatedCost > 0 && (
                    <span className="font-mono text-xs font-bold text-[#fb923c] tabular-nums">
                      ₹{rec.estimatedCost}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#9ca3af] [text-wrap:pretty]">
                  {rec.reason}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
