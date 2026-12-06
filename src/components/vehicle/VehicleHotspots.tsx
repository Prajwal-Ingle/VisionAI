import { Html } from '@react-three/drei';
import type { VehicleComponent } from '../../types/component';
import { HEALTH_STYLE_MAP } from '../ui/HealthBadge';

interface VehicleHotspotsProps {
  components: VehicleComponent[];
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  showLabels: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

export function VehicleHotspots({
  components,
  selectedComponentId,
  hoveredComponentId,
  showLabels,
  onSelect,
  onHover,
}: VehicleHotspotsProps) {
  return (
    <group name="Vehicle_Hotspots">
      {components.map((comp) => {
        const isSelected = selectedComponentId === comp.id;
        const isHovered = hoveredComponentId === comp.id;
        const style = HEALTH_STYLE_MAP[comp.healthStatus];
        const isAlert = comp.healthStatus === 'RED' || comp.healthStatus === 'AMBER';

        return (
          <Html
            key={comp.id}
            position={comp.hotspotPosition}
            center
            distanceFactor={2.6}
            zIndexRange={[20, 0]}
          >
            <div className="relative flex items-center justify-center select-none">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(comp.id);
                }}
                onMouseEnter={() => onHover(comp.id)}
                onMouseLeave={() => onHover(null)}
                aria-label={`${comp.name} — ${style.label}`}
                className={`group relative flex h-6 w-6 items-center justify-center rounded-full border transition-transform duration-150 ${
                  isSelected ? 'scale-125 border-white' : 'border-slate-950/90 hover:scale-115'
                }`}
                style={{
                  backgroundColor: style.hex,
                  boxShadow: isSelected
                    ? `0 0 18px ${style.hex}, 0 0 0 3px rgba(255,255,255,0.45)`
                    : `0 0 12px ${style.hex}`,
                }}
              >
                {isAlert && (
                  <span
                    className="pointer-events-none absolute inset-0 animate-ping rounded-full opacity-55"
                    style={{ backgroundColor: style.hex }}
                  />
                )}
                <span className="h-2 w-2 rounded-full bg-white/95" />
              </button>

              {(showLabels || isSelected || isHovered) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(comp.id);
                  }}
                  className={`ml-2 flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shadow-lg backdrop-blur-md transition-all ${
                    isSelected
                      ? 'border-cyan-400/70 bg-slate-950/95 text-cyan-100'
                      : 'border-slate-700/80 bg-slate-950/85 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: style.hex }}
                  />
                  <span>{comp.shortLabel}</span>
                  {comp.healthPercentage !== null ? (
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      {comp.healthPercentage}%
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-slate-500">N/I</span>
                  )}
                </button>
              )}
            </div>
          </Html>
        );
      })}
    </group>
  );
}
