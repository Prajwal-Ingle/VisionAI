import { Wrench, AlertTriangle, CheckCircle2, Layers } from 'lucide-react';
import type { AssemblyPartInfo } from '../../types/component';
import { HealthBadge } from '../ui/HealthBadge';

interface ComponentSelectorProps {
  parts: AssemblyPartInfo[];
  selectedPartId: string | null;
  onSelectPart: (partId: string) => void;
}

export function ComponentSelector({
  parts,
  selectedPartId,
  onSelectPart,
}: ComponentSelectorProps) {
  const selectedPart = parts.find((p) => p.id === selectedPartId) ?? parts[6]; // default to inner brake pad if none chosen

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-cyan-400 uppercase">
            Mechanical Sub-Assembly
          </p>
          <h3 className="font-display text-base font-semibold text-white">
            Front 300mm Disc Brake Parts
          </h3>
        </div>
        <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300">
          {parts.length} Parts
        </span>
      </div>

      {/* Part List */}
      <div className="grid grid-cols-1 gap-1.5">
        {parts.map((part) => {
          const active = selectedPart?.id === part.id;
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => onSelectPart(part.id)}
              className={`flex items-center justify-between rounded-md border px-2.5 py-2 text-left transition ${
                active
                  ? 'border-cyan-400/60 bg-cyan-500/12 text-white'
                  : 'border-slate-800/90 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="min-w-0 pr-2">
                <p className="truncate text-xs font-medium">{part.name}</p>
                <p className="font-mono text-[10px] text-slate-500">{part.partNumber}</p>
              </div>
              <HealthBadge status={part.healthStatus} percentage={part.healthPercentage} compact />
            </button>
          );
        })}
      </div>

      {/* Selected Part Detailed Info */}
      {selectedPart && (
        <div className="mt-1 space-y-3 rounded-lg border border-slate-700/70 bg-slate-950/80 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                Part #{selectedPart.partNumber}
              </p>
              <h4 className="text-sm font-semibold text-white">{selectedPart.name}</h4>
            </div>
            <HealthBadge
              status={selectedPart.healthStatus}
              percentage={selectedPart.healthPercentage}
            />
          </div>

          <p className="text-xs leading-relaxed text-slate-300">{selectedPart.description}</p>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded border border-slate-800 bg-slate-900/60 p-2">
              <p className="text-[10px] text-slate-400 uppercase">Material</p>
              <p className="mt-0.5 font-medium text-slate-200">{selectedPart.material}</p>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/60 p-2">
              <p className="text-[10px] text-slate-400 uppercase">Wear / Spec</p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-200">{selectedPart.wearSpec}</p>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/60 p-2">
              <p className="text-[10px] text-slate-400 uppercase">Est. Remaining Life</p>
              <p className="mt-0.5 font-medium text-slate-200 tabular-nums">
                {selectedPart.estimatedRemainingLife ?? 'N/A'}
              </p>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/60 p-2">
              <p className="text-[10px] text-slate-400 uppercase">Est. Replacement</p>
              <p className="mt-0.5 font-mono font-semibold text-cyan-300 tabular-nums">
                ₹{selectedPart.replacementCost.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div
            className={`flex items-start gap-2 rounded border p-2.5 text-xs ${
              selectedPart.healthStatus === 'RED'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                : selectedPart.healthStatus === 'AMBER'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
            }`}
          >
            {selectedPart.healthStatus === 'GREEN' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : selectedPart.healthStatus === 'RED' ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Wrench className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div>
              <p className="font-semibold">Recommended Action</p>
              <p className="mt-0.5 opacity-90">{selectedPart.recommendedAction}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <Layers className="h-3 w-3" />
            <span>Illustrative demo assembly data · Procedural Three.js geometry</span>
          </div>
        </div>
      )}
    </div>
  );
}
