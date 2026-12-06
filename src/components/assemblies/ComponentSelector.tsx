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
    <div className="flex h-full flex-col gap-4 overflow-y-auto bg-white p-4">
      <div className="flex items-center justify-between border-b border-[#d6d2c7] pb-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#15181c]">
            Front 300mm Disc Brake Parts
          </h2>
          <p className="text-xs text-[#555d69]">Mechanical Sub-Assembly Breakdown</p>
        </div>
        <span className="rounded border border-[#d6d2c7] bg-[#f7f6f2] px-2 py-0.5 font-mono text-xs font-medium text-[#3d434d]">
          {parts.length} Parts
        </span>
      </div>

      {/* Part List (flat hairline list, no nested cards) */}
      <div className="divide-y divide-[#e2e5ea] border-y border-[#e2e5ea] bg-[#f6f7f9]">
        {parts.map((part) => {
          const active = selectedPart?.id === part.id;
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => onSelectPart(part.id)}
              className={`flex w-full items-center justify-between px-3 py-2 text-left transition-colors ${
                active
                  ? 'bg-[#eff4ff] text-[#1e3a8a]'
                  : 'text-[#15181c] hover:bg-[#eae7e0]/70'
              }`}
            >
              <div className="min-w-0 pr-2">
                <p className="truncate text-xs font-semibold">{part.name}</p>
                <p className="font-mono text-xs text-[#555d69]">{part.partNumber}</p>
              </div>
              <HealthBadge status={part.healthStatus} percentage={part.healthPercentage} compact />
            </button>
          );
        })}
      </div>

      {/* Selected Part Detailed Spec Section */}
      {selectedPart && (
        <div className="space-y-3 border-t border-[#d6d2c7] pt-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-[#555d69] uppercase">
                Part #{selectedPart.partNumber}
              </p>
              <h3 className="font-display text-base font-bold text-[#15181c]">
                {selectedPart.name}
              </h3>
            </div>
            <HealthBadge
              status={selectedPart.healthStatus}
              percentage={selectedPart.healthPercentage}
            />
          </div>

          <p className="text-sm leading-relaxed text-[#3d434d]">{selectedPart.description}</p>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-md bg-[#f7f6f2] p-3 text-xs">
            <div>
              <dt className="text-[#555d69] uppercase">Material</dt>
              <dd className="mt-0.5 font-medium text-[#15181c]">{selectedPart.material}</dd>
            </div>
            <div>
              <dt className="text-[#555d69] uppercase">Wear / Spec</dt>
              <dd className="mt-0.5 font-mono text-[#15181c]">{selectedPart.wearSpec}</dd>
            </div>
            <div>
              <dt className="text-[#555d69] uppercase">Est. Remaining Life</dt>
              <dd className="mt-0.5 font-medium text-[#15181c] tabular-nums">
                {selectedPart.estimatedRemainingLife ?? 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="text-[#555d69] uppercase">Est. Replacement</dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#1d4ed8] tabular-nums">
                ₹{selectedPart.replacementCost.toLocaleString('en-IN')}
              </dd>
            </div>
          </dl>

          <div
            className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
              selectedPart.healthStatus === 'RED'
                ? 'border-[#fca5a5] bg-[#fef2f2] text-[#7f1d1d]'
                : selectedPart.healthStatus === 'AMBER'
                  ? 'border-[#fcd34d] bg-[#fffbeb] text-[#78350f]'
                  : 'border-[#a7f3d0] bg-[#ecfdf5] text-[#064e3b]'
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
              <p className="mt-0.5">{selectedPart.recommendedAction}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#555d69]">
            <Layers className="h-3.5 w-3.5" />
            <span>Illustrative demo assembly data · Procedural Three.js geometry</span>
          </div>
        </div>
      )}
    </div>
  );
}
