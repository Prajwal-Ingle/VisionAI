import { Layers, MonitorOff } from 'lucide-react';
import type { VehicleComponent } from '../../types/component';
import { HEALTH_STYLE_MAP } from '../ui/HealthBadge';

interface VehicleLiteViewProps {
  vehicleName: string;
  registrationNumber: string;
  components: VehicleComponent[];
  selectedComponentId: string | null;
  onSelectComponent: (id: string) => void;
  onOpenExplodedAssembly: (id: string) => void;
  onEnable3D?: () => void;
  reason?: string;
}

export function VehicleLiteView({
  vehicleName,
  registrationNumber,
  components,
  selectedComponentId,
  onSelectComponent,
  onOpenExplodedAssembly,
  onEnable3D,
  reason,
}: VehicleLiteViewProps) {
  return (
    <div className="flex h-full min-h-[420px] flex-col justify-between gap-4 bg-[#101216] p-4 pt-20 pb-16 text-white">
      {reason && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#15171c] px-3 py-2 text-xs text-[#fbbf24]">
          <span className="flex items-center gap-2">
            <MonitorOff className="h-4 w-4 shrink-0" />
            <span>{reason}</span>
          </span>
          {onEnable3D && (
            <button
              type="button"
              onClick={onEnable3D}
              className="min-h-[38px] rounded-full bg-[#f97316] px-3.5 py-1.5 text-xs font-extrabold text-[#111418] hover:bg-[#ea580c]"
            >
              Retry 3D
            </button>
          )}
        </div>
      )}

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#272b34] pb-2.5">
          <div>
            <p className="font-display text-sm font-extrabold text-white">
              2D Interactive Schematic · {vehicleName}
            </p>
            <p className="font-mono text-xs text-[#9ca3af]">
              {registrationNumber} · Click any part to review wear &amp; maintenance needs
            </p>
          </div>
          {onEnable3D && !reason && (
            <button
              type="button"
              onClick={onEnable3D}
              className="min-h-[40px] rounded-full bg-[#f97316] px-4 py-2 text-xs font-extrabold text-[#111418] transition hover:bg-[#ea580c]"
            >
              Enable 3D View
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {components.map((comp) => {
            const style = HEALTH_STYLE_MAP[comp.healthStatus];
            const isSelected = selectedComponentId === comp.id;

            return (
              <div
                key={comp.id}
                className={`flex items-center justify-between gap-2 rounded-xl p-3 transition ${
                  isSelected
                    ? 'bg-[#1b1e25] ring-1 ring-[#f97316]'
                    : 'bg-[#15171c] hover:bg-[#181b22]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectComponent(comp.id)}
                  className="flex min-h-[40px] min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: style.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-white">{comp.shortLabel}</p>
                    <p className="truncate font-mono text-xs text-[#9ca3af]">{comp.category}</p>
                  </div>
                  <span
                    className={`font-mono text-sm font-bold tabular-nums ${style.darkTextClass}`}
                  >
                    {comp.healthPercentage !== null ? `${comp.healthPercentage}%` : 'N/I'}
                  </span>
                </button>

                {comp.hasExplodedAssembly && (
                  <button
                    type="button"
                    aria-label={`Open exploded 3D assembly for ${comp.shortLabel}`}
                    onClick={() => onOpenExplodedAssembly(comp.id)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#f97316]/40 bg-[#f97316]/15 text-[#fb923c] hover:bg-[#f97316] hover:text-[#111418]"
                    title="Explore Assembly"
                  >
                    <Layers className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
