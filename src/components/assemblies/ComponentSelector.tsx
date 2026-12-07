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
  const selectedPart = parts.find((p) => p.id === selectedPartId) ?? parts[6];

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto bg-[#15171c] p-4 text-white">
      <div className="flex items-center justify-between border-b border-[#272b34] pb-3">
        <div>
          <h2 className="font-display text-base font-extrabold text-white">
            Front 300mm Disc Brake Parts
          </h2>
          <p className="font-mono text-xs text-[#9ca3af]">3D Sub-Assembly Inspection</p>
        </div>
        <span className="rounded-full border border-[#272b34] bg-[#101216] px-2.5 py-0.5 font-mono text-xs font-bold text-[#d4d4d8]">
          {parts.length} Parts
        </span>
      </div>

      {/* Part List */}
      <div className="divide-y divide-[#272b34] rounded-xl border border-[#272b34] bg-[#101216]">
        {parts.map((part) => {
          const active = selectedPart?.id === part.id;
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => onSelectPart(part.id)}
              className={`flex w-full items-center justify-between px-3 py-2 text-left transition-colors ${
                active
                  ? 'bg-[#f97316]/15 text-[#fb923c]'
                  : 'text-white hover:bg-[#15171c]'
              }`}
            >
              <div className="min-w-0 pr-2">
                <p className="truncate text-xs font-bold">{part.name}</p>
                <p className="font-mono text-xs text-[#9ca3af]">{part.partNumber}</p>
              </div>
              <HealthBadge status={part.healthStatus} percentage={part.healthPercentage} compact />
            </button>
          );
        })}
      </div>

      {/* Selected Part Detailed Spec Section */}
      {selectedPart && (
        <div className="space-y-3 border-t border-[#272b34] pt-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-white">{selectedPart.name}</h3>
              <p className="font-mono text-xs text-[#9ca3af]">Part #{selectedPart.partNumber}</p>
            </div>
            <HealthBadge
              status={selectedPart.healthStatus}
              percentage={selectedPart.healthPercentage}
            />
          </div>

          <p className="text-sm leading-relaxed text-[#d4d4d8]">{selectedPart.description}</p>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-xl border border-[#272b34] bg-[#101216] p-3 text-xs">
            <div>
              <dt className="font-mono text-[#9ca3af] uppercase">Material</dt>
              <dd className="mt-0.5 font-semibold text-white">{selectedPart.material}</dd>
            </div>
            <div>
              <dt className="font-mono text-[#9ca3af] uppercase">Wear / Spec</dt>
              <dd className="mt-0.5 font-mono text-white">{selectedPart.wearSpec}</dd>
            </div>
            <div>
              <dt className="font-mono text-[#9ca3af] uppercase">Est. Remaining Life</dt>
              <dd className="mt-0.5 font-semibold text-white tabular-nums">
                {selectedPart.estimatedRemainingLife ?? 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[#9ca3af] uppercase">Est. Replacement</dt>
              <dd className="mt-0.5 font-mono font-bold text-[#fb923c] tabular-nums">
                ₹{selectedPart.replacementCost.toLocaleString('en-IN')}
              </dd>
            </div>
          </dl>

          <div
            className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
              selectedPart.healthStatus === 'RED'
                ? 'border-[#ef4444]/40 bg-[#ef4444]/10 text-[#fecaca]'
                : selectedPart.healthStatus === 'AMBER'
                  ? 'border-[#f59e0b]/40 bg-[#f59e0b]/10 text-[#fde68a]'
                  : 'border-[#10b981]/35 bg-[#10b981]/10 text-[#a7f3d0]'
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
              <p className="font-bold">Recommended Action</p>
              <p className="mt-0.5 opacity-90">{selectedPart.recommendedAction}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#9ca3af]">
            <Layers className="h-3.5 w-3.5 text-[#f97316]" />
            <span>Interactive 3D assembly view · Real-time workshop inspection</span>
          </div>
        </div>
      )}
    </div>
  );
}
