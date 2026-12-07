import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { VehicleComponent } from '../../types/component';
import { HEALTH_STYLE_MAP } from '../ui/HealthBadge';

interface VehicleHotspotProjectorProps {
  components: VehicleComponent[];
  hotspotRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
}

export function VehicleHotspotProjector({
  components,
  hotspotRefs,
}: VehicleHotspotProjectorProps) {
  const vec = useMemo(() => new THREE.Vector3(), []);
  const lastCoordsRef = useRef<Record<string, { x: number; y: number; visible: boolean }>>({});
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    invalidate();
  }, [components, invalidate]);

  useFrame(({ camera, size }) => {
    for (const comp of components) {
      const el = hotspotRefs.current[comp.id];
      if (!el) continue;

      vec.set(comp.hotspotPosition[0], comp.hotspotPosition[1], comp.hotspotPosition[2]);
      vec.project(camera);

      const prev = lastCoordsRef.current[comp.id];

      if (vec.z > 1 || vec.z < -1) {
        if (!prev || prev.visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          lastCoordsRef.current[comp.id] = { x: -1, y: -1, visible: false };
        }
        continue;
      }

      const x = Math.round((vec.x * 0.5 + 0.5) * size.width * 2) / 2;
      const y = Math.round((-vec.y * 0.5 + 0.5) * size.height * 2) / 2;
      const inBounds = x >= 24 && x <= size.width - 24 && y >= 56 && y <= size.height - 68;

      if (
        prev &&
        prev.visible === inBounds &&
        Math.abs(prev.x - x) < 0.5 &&
        Math.abs(prev.y - y) < 0.5
      ) {
        continue;
      }

      lastCoordsRef.current[comp.id] = { x, y, visible: inBounds };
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
            <sphereGeometry args={[0.015, 8, 8]} />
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
              className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0b0c0e] transition-transform duration-150 ${
                isSelected ? 'scale-125 ring-2 ring-[#f97316]' : 'hover:scale-115'
              }`}
              style={{ backgroundColor: style.hex }}
            >
              {isAlert && (
                <span
                  className="pointer-events-none absolute -inset-1 rounded-full border opacity-60"
                  style={{ borderColor: style.hex }}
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
                className={`ml-1.5 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'border-[#f97316] bg-[#f97316] text-[#111418]'
                    : 'border-[#272b34] bg-[#15171c]/95 text-white hover:border-[#f97316]'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: isSelected ? '#111418' : style.hex }}
                />
                <span>{comp.shortLabel}</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isSelected ? 'text-[#111418]' : style.darkTextClass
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
