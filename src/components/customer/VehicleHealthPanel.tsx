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
    <div className="flex flex-col gap-4">
      {/* Selected Component Inspection Card */}
      {selected ? (
        <div className="rounded-lg border border-slate-700/80 bg-slate-950/85 p-4 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-widest text-cyan-400 uppercase">
                Component Inspection · {selected.category}
              </p>
              <h3 className="font-display text-base font-semibold text-white">{selected.name}</h3>
            </div>
            <HealthBadge status={selected.healthStatus} percentage={selected.healthPercentage} />
          </div>

          {/* Explore Assembly CTA (Prominent for Front Brake, clear roadmap badge for others) */}
          {selected.hasExplodedAssembly ? (
            <button
              type="button"
              onClick={() => openExplodedAssembly(selected.id)}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-cyan-400/60 bg-cyan-500/20 px-3 py-2.5 text-xs font-semibold tracking-wider text-cyan-100 uppercase shadow-[0_0_20px_rgba(34,211,238,0.18)] transition hover:bg-cyan-500/30"
            >
              <Layers className="h-4 w-4 text-cyan-300" />
              <span>Explore Assembly (3D Exploded View)</span>
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-slate-500" />
                <span>Assembly Slot: {selected.assemblyType}</span>
              </span>
              <span className="font-mono text-[10px] text-slate-500 uppercase">
                Blueprint Ready
              </span>
            </div>
          )}

          {/* Key Telemetry Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded border border-slate-800 bg-slate-900/60 p-2.5">
              <p className="text-[10px] text-slate-400 uppercase">Condition</p>
              <p className="mt-0.5 font-mono font-semibold text-slate-100 tabular-nums">
                {selected.healthPercentage !== null
                  ? `${selected.healthPercentage}% (${HEALTH_STYLE_MAP[selected.healthStatus].label})`
                  : 'Not physically inspected'}
              </p>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/60 p-2.5">
              <p className="text-[10px] text-slate-400 uppercase">Est. Remaining Life</p>
              <p className="mt-0.5 font-medium text-slate-100 tabular-nums">
                {selected.estimatedRemainingLife ?? 'Pending physical inspection'}
              </p>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/60 p-2.5">
              <p className="text-[10px] text-slate-400 uppercase">Last Inspection</p>
              <p className="mt-0.5 font-mono text-slate-200 tabular-nums">
                {selected.lastInspection ?? 'Not recorded'}
              </p>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/60 p-2.5">
              <p className="text-[10px] text-slate-400 uppercase">Last Replacement</p>
              <p className="mt-0.5 font-mono text-slate-200 tabular-nums">
                {selected.lastReplacement ?? 'Original / N/A'}
              </p>
            </div>
          </div>

          {/* Measurements if available */}
          {selected.measurements && Object.keys(selected.measurements).length > 0 && (
            <div className="rounded border border-slate-800 bg-slate-900/40 p-2.5">
              <p className="mb-1.5 font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                Recorded Measurements
              </p>
              <div className="space-y-1">
                {Object.entries(selected.measurements).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">{k}</span>
                    <span className="font-mono text-slate-200">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Action & Cost */}
          <div
            className={`rounded border p-3 text-xs ${
              selected.healthStatus === 'RED'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-100'
                : selected.healthStatus === 'AMBER'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                  : selected.healthStatus === 'GREY'
                    ? 'border-slate-600/60 bg-slate-800/50 text-slate-200'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold">Recommended Next Action</span>
              <span className="font-mono font-semibold text-cyan-200 tabular-nums">
                Est. ₹{selected.estimatedReplacementCost.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="mt-1 opacity-90">{selected.recommendedAction}</p>
          </div>

          <div className="space-y-1 text-xs text-slate-400">
            <p className="leading-relaxed">{selected.inspectionNotes}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Info className="h-3 w-3" />
                {DATA_SOURCE_LABELS[selected.dataSource].label}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Next check: {selected.nextInspection}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-700/80 bg-slate-950/50 p-4 text-xs text-slate-400">
          Click any glowing hotspot on the 3D Bajaj Pulsar NS200 — or select a component below — to inspect wear status, service estimates, and exploded mechanical assemblies.
        </div>
      )}

      {/* All 8 Component Health List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-mono text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
            Vehicle Components ({vehicle.components.length})
          </h4>
          <span className="text-[10px] text-slate-500">Click to focus 3D camera</span>
        </div>

        <div className="space-y-1.5">
          {vehicle.components.map((comp) => {
            const isSelected = comp.id === selectedComponentId;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => selectComponent(comp.id)}
                className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left transition ${
                  isSelected
                    ? 'border-cyan-400/60 bg-cyan-500/12'
                    : 'border-slate-800 bg-slate-900/55 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-medium text-slate-100">
                      {comp.name}
                    </span>
                    {comp.hasExplodedAssembly && (
                      <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300 uppercase">
                        3D Explode
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {comp.estimatedRemainingLife ?? 'Pending physical inspection'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <HealthBadge
                    status={comp.healthStatus}
                    percentage={comp.healthPercentage}
                    compact
                  />
                  <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Simulated AI Maintenance Recommendations */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-cyan-400" />
            <h4 className="font-mono text-[11px] font-semibold tracking-wider text-cyan-200 uppercase">
              Maintenance Recommendations
            </h4>
          </div>
          <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
            Simulated Rule Engine
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>All inspected systems are healthy. No immediate actions required.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                onClick={() => selectComponent(rec.componentId)}
                className="cursor-pointer rounded border border-slate-800 bg-slate-900/60 p-2.5 text-xs transition hover:border-slate-700"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium text-slate-100">
                    {rec.priority === 'HIGH' ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                    ) : (
                      <Wrench className="h-3.5 w-3.5 text-amber-400" />
                    )}
                    {rec.recommendation}
                  </span>
                  {rec.estimatedCost > 0 && (
                    <span className="font-mono text-[11px] text-cyan-300 tabular-nums">
                      ₹{rec.estimatedCost}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-slate-400">{rec.reason}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
