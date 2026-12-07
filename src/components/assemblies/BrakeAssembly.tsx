import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { AssemblyPartInfo } from '../../types/component';
import { HEALTH_STYLE_MAP } from '../ui/HealthBadge';

interface BrakeAssemblyProps {
  parts: AssemblyPartInfo[];
  explodeProgress: number;
  selectedPartId: string | null;
  hoveredPartId: string | null;
  labelRefs: MutableRefObject<Record<string, HTMLButtonElement | null>>;
  onSelectPart: (partId: string) => void;
  onHoverPart: (partId: string | null) => void;
}

/** Staged smoothstep mapping so disassembly happens in realistic mechanical order */
export function stageFactor(progress: number, order: number): number {
  const windows: Record<number, [number, number]> = {
    1: [0.0, 0.28],
    2: [0.16, 0.48],
    3: [0.34, 0.68],
    4: [0.52, 0.84],
    5: [0.68, 1.0],
  };
  const [start, end] = windows[order] ?? [0, 1];
  const raw = THREE.MathUtils.clamp((progress - start) / (end - start), 0, 1);
  return raw * raw * (3 - 2 * raw);
}

/** Base center offset for each part so projected labels attach directly to moving meshes */
const PART_BASE_OFFSETS: Record<string, [number, number, number]> = {
  'wheel-hub': [0, 0, 0.05],
  'front-axle': [0, 0, -0.05],
  'axle-spacers': [0, 0, -0.045],
  'brake-disc': [0, 0, -0.022],
  'caliper-bracket': [0.125, 0.075, -0.014],
  'brake-caliper': [0.118, 0.088, -0.026],
  'inner-brake-pad': [0.112, 0.086, -0.008],
  'outer-brake-pad': [0.112, 0.086, -0.042],
  'mounting-bolts': [0.05, 0.05, -0.032],
};

export function BrakeAssembly({
  parts,
  explodeProgress,
  selectedPartId,
  hoveredPartId,
  labelRefs,
  onSelectPart,
  onHoverPart,
}: BrakeAssemblyProps) {
  const partRefs = useRef<Record<string, THREE.Group | null>>({});
  const lastCoordsRef = useRef<Record<string, { x: number; y: number; visible: boolean }>>({});
  const vec = useMemo(() => new THREE.Vector3(), []);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    invalidate();
  }, [explodeProgress, parts, selectedPartId, hoveredPartId, invalidate]);

  const partMap = useMemo(() => {
    const map = new Map<string, AssemblyPartInfo>();
    for (const p of parts) map.set(p.id, p);
    return map;
  }, [parts]);

  // Smoothly interpolate each part's 3D group AND project label screen coordinates at 60fps
  useFrame(({ camera, size }) => {
    for (const part of parts) {
      const grp = partRefs.current[part.id];
      const t = stageFactor(explodeProgress, part.explodeOrder);
      const dx = part.explodeVector[0] * t;
      const dy = part.explodeVector[1] * t;
      const dz = part.explodeVector[2] * t;

      if (grp) {
        // brake-disc has an initial z=-0.022 offset baked into its mesh wrapper
        const baseZ = part.id === 'brake-disc' ? -0.022 : 0;
        const baseX =
          part.id === 'caliper-bracket'
            ? 0.125
            : part.id === 'brake-caliper'
              ? 0.118
              : part.id === 'inner-brake-pad' || part.id === 'outer-brake-pad'
                ? 0.112
                : 0;
        const baseY =
          part.id === 'caliper-bracket'
            ? 0.075
            : part.id === 'brake-caliper'
              ? 0.088
              : part.id === 'inner-brake-pad' || part.id === 'outer-brake-pad'
                ? 0.086
                : 0;
        const initZ =
          part.id === 'caliper-bracket'
            ? -0.014
            : part.id === 'brake-caliper'
              ? -0.026
              : part.id === 'inner-brake-pad'
                ? -0.008
                : part.id === 'outer-brake-pad'
                  ? -0.042
                  : baseZ;

        grp.position.set(baseX + dx, baseY + dy, initZ + dz);
      }

      const el = labelRefs.current[part.id];
      if (!el) continue;

      const anchor = PART_BASE_OFFSETS[part.id] ?? [0, 0, 0];
      vec.set(
        anchor[0] + dx + part.labelOffset[0] * 0.65,
        anchor[1] + dy + part.labelOffset[1] * 0.65,
        anchor[2] + dz + part.labelOffset[2] * 0.65
      );
      vec.project(camera);

      const prev = lastCoordsRef.current[part.id];

      if (vec.z > 1 || vec.z < -1) {
        if (!prev || prev.visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          lastCoordsRef.current[part.id] = { x: -1, y: -1, visible: false };
        }
        continue;
      }

      const x = Math.round((vec.x * 0.5 + 0.5) * size.width * 2) / 2;
      const y = Math.round((-vec.y * 0.5 + 0.5) * size.height * 2) / 2;

      // Keep projected labels strictly inside the 3D viewport above the bottom control bar
      const inBounds = x >= 24 && x <= size.width - 24 && y >= 56 && y <= size.height - 115;

      if (
        prev &&
        prev.visible === inBounds &&
        Math.abs(prev.x - x) < 0.5 &&
        Math.abs(prev.y - y) < 0.5
      ) {
        continue;
      }

      lastCoordsRef.current[part.id] = { x, y, visible: inBounds };
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      el.style.opacity = inBounds ? '1' : '0';
      el.style.pointerEvents = inBounds ? 'auto' : 'none';
    }
  });

  const bindPart = (id: string) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelectPart(id);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHoverPart(id);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'auto';
      onHoverPart(null);
    },
  });

  const getHighlight = (id: string) => {
    const info = partMap.get(id);
    const selected = selectedPartId === id;
    const hovered = hoveredPartId === id;
    if (selected) return { color: '#f97316', intensity: 0.48 };
    if (hovered) return { color: '#fb923c', intensity: 0.28 };
    if (info?.healthStatus === 'RED') return { color: '#ef4444', intensity: 0.35 };
    if (info?.healthStatus === 'AMBER') return { color: '#fbbf24', intensity: 0.2 };
    return { color: '#0b0c0e', intensity: 0 };
  };

  const rotorSpokes = useMemo(() => Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2), []);
  const rotorHoles = useMemo(() => Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2), []);

  const hubHl = getHighlight('wheel-hub');
  const axleHl = getHighlight('front-axle');
  const spacersHl = getHighlight('axle-spacers');
  const discHl = getHighlight('brake-disc');
  const bracketHl = getHighlight('caliper-bracket');
  const caliperHl = getHighlight('brake-caliper');
  const innerPadHl = getHighlight('inner-brake-pad');
  const outerPadHl = getHighlight('outer-brake-pad');
  const boltsHl = getHighlight('mounting-bolts');

  const innerPadInfo = partMap.get('inner-brake-pad');
  const isPadsReplaced = innerPadInfo?.healthStatus === 'GREEN';

  return (
    <group name="FrontDiscBrake_Assembly">
      {/* 1. FRONT WHEEL HUB & BEARING FLANGE */}
      <group
        ref={(el) => {
          partRefs.current['wheel-hub'] = el;
        }}
        {...bindPart('wheel-hub')}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.05]} castShadow receiveShadow>
          <cylinderGeometry args={[0.072, 0.082, 0.11, 28]} />
          <meshStandardMaterial
            color="#26303d"
            roughness={0.35}
            metalness={0.82}
            emissive={hubHl.color}
            emissiveIntensity={hubHl.intensity}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.008]} castShadow>
          <cylinderGeometry args={[0.088, 0.088, 0.016, 28]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.3}
            metalness={0.85}
            emissive={hubHl.color}
            emissiveIntensity={hubHl.intensity}
          />
        </mesh>
        {rotorSpokes.map((ang, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(ang) * 0.12, Math.sin(ang) * 0.12, 0.055]}
            rotation={[0, 0, ang]}
            castShadow
          >
            <boxGeometry args={[0.11, 0.024, 0.025]} />
            <meshStandardMaterial color="#1e2530" roughness={0.35} metalness={0.8} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.014]}>
          <torusGeometry args={[0.024, 0.008, 12, 24]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.95} />
        </mesh>
      </group>

      {/* 2. FRONT AXLE SHAFT */}
      <group
        ref={(el) => {
          partRefs.current['front-axle'] = el;
        }}
        {...bindPart('front-axle')}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.01]} castShadow>
          <cylinderGeometry args={[0.013, 0.013, 0.24, 20]} />
          <meshStandardMaterial
            color="#cbd5e1"
            roughness={0.22}
            metalness={0.94}
            emissive={axleHl.color}
            emissiveIntensity={axleHl.intensity}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.115]} castShadow>
          <cylinderGeometry args={[0.021, 0.021, 0.018, 6]} />
          <meshStandardMaterial
            color="#64748b"
            roughness={0.3}
            metalness={0.9}
            emissive={axleHl.color}
            emissiveIntensity={axleHl.intensity}
          />
        </mesh>
      </group>

      {/* 3. AXLE SPACERS */}
      <group
        ref={(el) => {
          partRefs.current['axle-spacers'] = el;
        }}
        {...bindPart('axle-spacers')}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.045]} castShadow>
          <cylinderGeometry args={[0.024, 0.028, 0.028, 22]} />
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.28}
            metalness={0.88}
            emissive={spacersHl.color}
            emissiveIntensity={spacersHl.intensity}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.11]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.02, 22]} />
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.28}
            metalness={0.88}
            emissive={spacersHl.color}
            emissiveIntensity={spacersHl.intensity}
          />
        </mesh>
      </group>

      {/* 4. 300MM PETAL DISC ROTOR */}
      <group
        ref={(el) => {
          partRefs.current['brake-disc'] = el;
        }}
        position={[0, 0, -0.022]}
        {...bindPart('brake-disc')}
      >
        <mesh castShadow receiveShadow>
          <ringGeometry args={[0.112, 0.168, 48]} />
          <meshStandardMaterial
            color="#cbd5e1"
            roughness={0.26}
            metalness={0.92}
            side={THREE.DoubleSide}
            emissive={discHl.color}
            emissiveIntensity={discHl.intensity}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.168, 0.168, 0.008, 48, 1, true]} />
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.3}
            metalness={0.9}
            side={THREE.DoubleSide}
            emissive={discHl.color}
            emissiveIntensity={discHl.intensity}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.002]}>
          <cylinderGeometry args={[0.114, 0.114, 0.006, 24]} />
          <meshStandardMaterial
            color="#1e293b"
            roughness={0.45}
            metalness={0.78}
            emissive={discHl.color}
            emissiveIntensity={discHl.intensity}
          />
        </mesh>
        {rotorHoles.map((ang, idx) => (
          <mesh key={idx} position={[Math.cos(ang) * 0.142, Math.sin(ang) * 0.142, -0.001]}>
            <circleGeometry args={[0.0055, 10]} />
            <meshBasicMaterial color="#090d14" side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>

      {/* 5. CALIPER MOUNTING BRACKET */}
      <group
        ref={(el) => {
          partRefs.current['caliper-bracket'] = el;
        }}
        position={[0.125, 0.075, -0.014]}
        rotation={[0, 0, -0.58]}
        {...bindPart('caliper-bracket')}
      >
        <mesh castShadow>
          <boxGeometry args={[0.078, 0.115, 0.022]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.38}
            metalness={0.85}
            emissive={bracketHl.color}
            emissiveIntensity={bracketHl.intensity}
          />
        </mesh>
        <mesh position={[-0.025, 0.035, -0.018]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.028, 12]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.95} />
        </mesh>
        <mesh position={[-0.025, -0.035, -0.018]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.028, 12]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.95} />
        </mesh>
      </group>

      {/* 6. BYBRE TWIN-PISTON BRAKE CALIPER */}
      <group
        ref={(el) => {
          partRefs.current['brake-caliper'] = el;
        }}
        position={[0.118, 0.088, -0.026]}
        rotation={[0, 0, -0.58]}
        {...bindPart('brake-caliper')}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.092, 0.135, 0.062]} />
          <meshStandardMaterial
            color="#b45309"
            roughness={0.32}
            metalness={0.84}
            emissive={caliperHl.color}
            emissiveIntensity={caliperHl.intensity}
          />
        </mesh>
        {[-0.028, 0.028].map((yPos, idx) => (
          <mesh key={idx} position={[-0.01, yPos, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.025, 18]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.92} />
          </mesh>
        ))}
        <mesh position={[0.035, 0.055, -0.018]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[0.005, 0.006, 0.024, 10]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.9} />
        </mesh>
      </group>

      {/* 7. INNER BRAKE PAD (PISTON SIDE) */}
      <group
        ref={(el) => {
          partRefs.current['inner-brake-pad'] = el;
        }}
        position={[0.112, 0.086, -0.008]}
        rotation={[0, 0, -0.58]}
        {...bindPart('inner-brake-pad')}
      >
        <mesh position={[0, 0, 0.004]} castShadow>
          <boxGeometry args={[0.056, 0.092, 0.005]} />
          <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0, -0.003]} castShadow>
          <boxGeometry args={[0.048, 0.082, isPadsReplaced ? 0.009 : 0.004]} />
          <meshStandardMaterial
            color={isPadsReplaced ? '#059669' : '#7f1d1d'}
            roughness={0.75}
            metalness={0.15}
            emissive={innerPadHl.color}
            emissiveIntensity={innerPadHl.intensity}
          />
        </mesh>
      </group>

      {/* 8. OUTER BRAKE PAD (REACTION SIDE) */}
      <group
        ref={(el) => {
          partRefs.current['outer-brake-pad'] = el;
        }}
        position={[0.112, 0.086, -0.042]}
        rotation={[0, 0, -0.58]}
        {...bindPart('outer-brake-pad')}
      >
        <mesh position={[0, 0, -0.004]} castShadow>
          <boxGeometry args={[0.056, 0.092, 0.005]} />
          <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.003]} castShadow>
          <boxGeometry args={[0.048, 0.082, isPadsReplaced ? 0.009 : 0.0035]} />
          <meshStandardMaterial
            color={isPadsReplaced ? '#059669' : '#991b1b'}
            roughness={0.75}
            metalness={0.15}
            emissive={outerPadHl.color}
            emissiveIntensity={outerPadHl.intensity}
          />
        </mesh>
      </group>

      {/* 9. MOUNTING HARDWARE (6 ROTOR BOLTS + 2 CALIPER BOLTS) */}
      <group
        ref={(el) => {
          partRefs.current['mounting-bolts'] = el;
        }}
        {...bindPart('mounting-bolts')}
      >
        {rotorSpokes.map((ang, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(ang) * 0.072, Math.sin(ang) * 0.072, -0.032]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.007, 0.007, 0.022, 6]} />
            <meshStandardMaterial
              color="#e2e8f0"
              roughness={0.25}
              metalness={0.92}
              emissive={boltsHl.color}
              emissiveIntensity={boltsHl.intensity}
            />
          </mesh>
        ))}
        {[
          [0.145, 0.125],
          [0.165, 0.045],
        ].map(([bx, by], idx) => (
          <mesh key={idx} position={[bx, by, -0.035]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.0085, 0.0085, 0.032, 6]} />
            <meshStandardMaterial
              color="#f8fafc"
              roughness={0.25}
              metalness={0.92}
              emissive={boltsHl.color}
              emissiveIntensity={boltsHl.intensity}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

interface BrakeLabelsOverlayProps {
  parts: AssemblyPartInfo[];
  selectedPartId: string | null;
  hoveredPartId: string | null;
  showLabels: boolean;
  labelRefs: MutableRefObject<Record<string, HTMLButtonElement | null>>;
  onSelectPart: (partId: string) => void;
  onHoverPart: (partId: string | null) => void;
}

export function BrakeLabelsOverlay({
  parts,
  selectedPartId,
  hoveredPartId,
  showLabels,
  labelRefs,
  onSelectPart,
  onHoverPart,
}: BrakeLabelsOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {parts.map((part) => {
        const style = HEALTH_STYLE_MAP[part.healthStatus];
        const isSelected = selectedPartId === part.id;
        const isHovered = hoveredPartId === part.id;
        const visible = showLabels || isSelected || isHovered;

        return (
          <button
            key={part.id}
            ref={(el) => {
              labelRefs.current[part.id] = el;
            }}
            type="button"
            onClick={() => onSelectPart(part.id)}
            onMouseEnter={() => onHoverPart(part.id)}
            onMouseLeave={() => onHoverPart(null)}
            style={{ left: 0, top: 0, opacity: 0 }}
            className={`absolute flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors will-change-transform ${
              !visible ? 'hidden' : ''
            } ${
              isSelected
                ? 'border-[#f97316] bg-[#f97316] text-[#111418]'
                : 'border-[#272b34] bg-[#15171c]/95 text-white hover:border-[#f97316]'
            }`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: isSelected ? '#111418' : style.hex }}
            />
            <span>{part.name}</span>
          </button>
        );
      })}
    </div>
  );
}
