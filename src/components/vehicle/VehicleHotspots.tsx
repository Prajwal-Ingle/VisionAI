import { useMemo, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VehicleComponent } from '../../types/component';
import { HEALTH_STYLE_MAP } from '../ui/HealthBadge';

interface VehicleHotspotProjectorProps {
  components: VehicleComponent[];
  hotspotRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
}

/**
 * Projects 3D component anchor coordinates into screen pixels at 60fps via DOM refs
 * without creating nested React portals inside R3F.
 */
export function VehicleHotspotProjector({
  components,
  hotspotRefs,
}: VehicleHotspotProjectorProps) {
  const vec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    for (const comp of components) {
      const el = hotspotRefs.current[comp.id];
      if (!el) continue;

      vec.set(comp.hotspotPosition[0], comp.hotspotPosition[1], comp.hotspotPosition[2]);
      vec.project(camera);

      if (vec.z > 1 || vec.z < -1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      const x = (vec.x * 0.5 + 0.5) * size.width;
      const y = (-vec.y * 0.5 + 0.5) * size.height;

      const inBounds = x >= 24 && x <= size.width - 24 && y >= 56 && y <= size.height - 68;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      el.style.opacity = inBounds ? '1' : '0';
      el.style.pointerEvents = inBounds ? 'auto' : 'none';
    }
  });

  return (
    <group name="Vehicle_Hotspot_Beacons">
      {components.map((comp) => {
        const style = HEALTH_STYLE_MAP[comp.healthStatus];
        return (
          <mesh key={comp.id} position={comp.hotspotPosition}>
            <sphereGeometry args={[0.015, 12, 12]} />
            <meshBasicMaterial color={style.hex} transparent opacity={0.9} />
          </mesh>
        );
      })}
    </group>
  );
}

interface VehicleHotspotsOverlayProps {
  components: VehicleComponent[];
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  showLabels: boolean;
  hotspotRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

export function VehicleHotspotsOverlay({
  components,
  selectedComponentId,
  hoveredComponentId,
  showLabels,
  hotspotRefs,
  onSelect,
  onHover,
}: VehicleHotspotsOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {components.map((comp) => {
        const isSelected = selectedComponentId === comp.id;
        const isHovered = hoveredComponentId === comp.id;
        const style = HEALTH_STYLE_MAP[comp.healthStatus];
        const isAlert = comp.healthStatus === 'RED' || comp.healthStatus === 'AMBER';

        return (
          <div
            key={comp.id}
            ref={(el) => {
              hotspotRefs.current[comp.id] = el;
            }}
            style={{ left: 0, top: 0, opacity: 0 }}
            className="absolute flex items-center select-none will-change-transform"
          >
            <button
              type="button"
              onClick={() => onSelect(comp.id)}
              onMouseEnter={() => onHover(comp.id)}
              onMouseLeave={() => onHover(null)}
              aria-label={`${comp.name} — ${style.label}`}
              className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-white shadow-sm transition-transform duration-150 ${
                isSelected ? 'scale-125 ring-2 ring-[#15181c]' : 'hover:scale-115'
              }`}
              style={{ backgroundColor: style.hex }}
            >
              {isAlert && (
                <span
                  className="pointer-events-none absolute inset-0 animate-ping rounded-full opacity-50"
                  style={{ backgroundColor: style.hex }}
                />
              )}
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            </button>

            {(showLabels || isSelected || isHovered) && (
              <button
                type="button"
                onClick={() => onSelect(comp.id)}
                onMouseEnter={() => onHover(comp.id)}
                onMouseLeave={() => onHover(null)}
                className={`ml-1.5 flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap shadow-sm transition-colors ${
                  isSelected
                    ? 'border-[#15181c] bg-[#15181c] text-white'
                    : 'border-[#b8b3a6] bg-white/95 text-[#15181c] hover:border-[#15181c]'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: style.hex }}
                />
                <span>{comp.shortLabel}</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isSelected ? 'text-[#d6d2c7]' : 'text-[#555d69]'
                  }`}
                >
                  {comp.healthPercentage !== null ? `${comp.healthPercentage}%` : 'N/I'}
                </span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
