import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { HealthStatus, VehicleComponent } from '../../types/component';
import { HEALTH_STYLE_MAP } from '../ui/HealthBadge';

interface PulsarNS200ModelProps {
  components: VehicleComponent[];
  registrationNumber: string;
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  onSelectComponent: (id: string) => void;
  onHoverComponent: (id: string | null) => void;
}

function getEmissiveForStatus(
  status: HealthStatus,
  isSelected: boolean,
  isHovered: boolean,
  pulse: number
): { color: string; intensity: number } {
  if (isSelected) {
    return {
      color: status === 'RED' ? '#ef4444' : status === 'AMBER' ? '#f59e0b' : '#22d3ee',
      intensity: 0.75,
    };
  }
  if (isHovered) {
    return { color: HEALTH_STYLE_MAP[status].hex, intensity: 0.45 };
  }
  if (status === 'RED') {
    return { color: '#ef4444', intensity: 0.25 + pulse * 0.45 };
  }
  if (status === 'AMBER') {
    return { color: '#f59e0b', intensity: 0.14 + pulse * 0.22 };
  }
  return { color: '#000000', intensity: 0 };
}

function AlloyWheel({
  position,
  tireRadius,
  tireWidth,
  rimRadius,
  statusColor,
  emissiveIntensity,
}: {
  position: [number, number, number];
  tireRadius: number;
  tireWidth: number;
  rimRadius: number;
  statusColor: string;
  emissiveIntensity: number;
}) {
  const spokeAngles = useMemo(
    () => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2),
    []
  );

  return (
    <group position={position}>
      {/* Tire carcass */}
      <mesh rotation={[0, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[tireRadius - tireWidth * 0.42, tireWidth * 0.44, 18, 40]} />
        <meshStandardMaterial
          color="#13171f"
          roughness={0.82}
          metalness={0.08}
          emissive={statusColor}
          emissiveIntensity={emissiveIntensity * 0.35}
        />
      </mesh>
      {/* Outer alloy rim barrel */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[rimRadius, rimRadius, tireWidth * 0.72, 32, 1, true]} />
        <meshStandardMaterial
          color="#232a36"
          roughness={0.35}
          metalness={0.82}
          side={THREE.DoubleSide}
          emissive={statusColor}
          emissiveIntensity={emissiveIntensity * 0.4}
        />
      </mesh>
      {/* Cyan/silver rim pinstripe */}
      <mesh position={[0, 0, tireWidth * 0.37]}>
        <ringGeometry args={[rimRadius - 0.008, rimRadius, 40]} />
        <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 0, -tireWidth * 0.37]}>
        <ringGeometry args={[rimRadius - 0.008, rimRadius, 40]} />
        <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} transparent opacity={0.7} />
      </mesh>
      {/* Central wheel hub */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, tireWidth * 0.9, 20]} />
        <meshStandardMaterial color="#374151" roughness={0.38} metalness={0.8} />
      </mesh>
      {/* 10 angled alloy spokes */}
      {spokeAngles.map((angle, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(angle) * (rimRadius * 0.52), Math.sin(angle) * (rimRadius * 0.52), 0]}
          rotation={[0, 0, angle + (idx % 2 === 0 ? 0.14 : -0.14)]}
          castShadow
        >
          <boxGeometry args={[rimRadius * 0.85, 0.016, 0.022]} />
          <meshStandardMaterial
            color="#2b3342"
            roughness={0.32}
            metalness={0.85}
            emissive={statusColor}
            emissiveIntensity={emissiveIntensity * 0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Procedural 3D Bajaj Pulsar NS200 Demonstration Digital Twin.
 * Built from separable component sub-groups so every hotspot attaches to real 3D meshes.
 */
export function PulsarNS200Model({
  components,
  registrationNumber,
  selectedComponentId,
  hoveredComponentId,
  onSelectComponent,
  onHoverComponent,
}: PulsarNS200ModelProps) {
  const pulseRef = useRef(0);
  const frontDiscMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const frontCaliperMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const engineMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const chainMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const batteryMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rearBrakeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const forkMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const compMap = useMemo(() => {
    const map = new Map<string, VehicleComponent>();
    for (const c of components) map.set(c.id, c);
    return map;
  }, [components]);

  // Generate crisp license plate canvas texture
  const plateTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 256, 96);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, 248, 88);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 30px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(registrationNumber, 128, 50);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [registrationNumber]);

  useEffect(() => {
    return () => {
      plateTexture.dispose();
    };
  }, [plateTexture]);

  useFrame(({ clock }) => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pulse = reducedMotion ? 0.5 : (Math.sin(clock.getElapsedTime() * 3.2) + 1) * 0.5;
    pulseRef.current = pulse;

    const updateMat = (mat: THREE.MeshStandardMaterial | null, compId: string) => {
      if (!mat) return;
      const comp = compMap.get(compId);
      if (!comp) return;
      const e = getEmissiveForStatus(
        comp.healthStatus,
        selectedComponentId === compId,
        hoveredComponentId === compId,
        pulse
      );
      mat.emissive.set(e.color);
      mat.emissiveIntensity = e.intensity;
    };

    updateMat(frontDiscMatRef.current, 'front-brake');
    updateMat(frontCaliperMatRef.current, 'front-brake');
    updateMat(engineMatRef.current, 'engine');
    updateMat(chainMatRef.current, 'chain-sprocket');
    updateMat(batteryMatRef.current, 'battery');
    updateMat(rearBrakeMatRef.current, 'rear-brake');
    updateMat(forkMatRef.current, 'front-suspension');
  });

  const bindInteraction = (id: string) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelectComponent(id);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHoverComponent(id);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'auto';
      onHoverComponent(null);
    },
  });

  const frontWheelComp = compMap.get('front-wheel');
  const rearWheelComp = compMap.get('rear-wheel');
  const fwGlow = getEmissiveForStatus(
    frontWheelComp?.healthStatus ?? 'GREEN',
    selectedComponentId === 'front-wheel',
    hoveredComponentId === 'front-wheel',
    0.5
  );
  const rwGlow = getEmissiveForStatus(
    rearWheelComp?.healthStatus ?? 'GREEN',
    selectedComponentId === 'rear-wheel',
    hoveredComponentId === 'rear-wheel',
    0.5
  );

  // Chain link positions along top and bottom runs (-Z left side)
  const chainLinks = useMemo(() => {
    const items: { x: number; y: number; rot: number }[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      items.push({
        x: THREE.MathUtils.lerp(-0.72, -0.14, t),
        y: THREE.MathUtils.lerp(0.39, 0.36, t),
        rot: -0.05,
      });
      items.push({
        x: THREE.MathUtils.lerp(-0.72, -0.14, t),
        y: THREE.MathUtils.lerp(0.23, 0.27, t),
        rot: 0.06,
      });
    }
    return items;
  }, []);

  return (
    <group position={[0, 0, 0]} name="PulsarNS200_ProceduralTwin">
      {/* ==================== CHASSIS, PERIMETER FRAME & BODYWORK ==================== */}
      <group name="Chassis_Bodywork">
        {/* Pressed-steel perimeter frame beams (L & R) */}
        {[-0.125, 0.125].map((z, idx) => (
          <group key={idx}>
            <mesh position={[0.14, 0.72, z]} rotation={[0, 0, -0.34]} castShadow>
              <boxGeometry args={[0.62, 0.065, 0.032]} />
              <meshStandardMaterial color="#1f2937" roughness={0.38} metalness={0.78} />
            </mesh>
            <mesh position={[-0.17, 0.56, z * 0.92]} rotation={[0, 0, 0.95]} castShadow>
              <boxGeometry args={[0.42, 0.055, 0.028]} />
              <meshStandardMaterial color="#1f2937" roughness={0.38} metalness={0.78} />
            </mesh>
            {/* Rear subframe trellis */}
            <mesh position={[-0.48, 0.74, z * 0.85]} rotation={[0, 0, 0.28]} castShadow>
              <cylinderGeometry args={[0.015, 0.015, 0.58, 10]} />
              <meshStandardMaterial color="#273244" roughness={0.4} metalness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Sculpted Fuel Tank */}
        <group position={[0.14, 0.88, 0]}>
          <mesh scale={[1.45, 0.72, 0.95]} castShadow receiveShadow>
            <sphereGeometry args={[0.19, 24, 18]} />
            <meshPhysicalMaterial color="#0f172a" roughness={0.22} metalness={0.7} clearcoat={0.8} />
          </mesh>
          {/* Fuel cap */}
          <mesh position={[0.04, 0.135, 0]}>
            <cylinderGeometry args={[0.042, 0.045, 0.016, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
          </mesh>
          {/* Aggressive Tank Shrouds with Cyan Accent Stripe */}
          {[-0.165, 0.165].map((z, idx) => (
            <group key={idx} position={[0.11, -0.05, z]} rotation={[0, z > 0 ? -0.22 : 0.22, -0.3]}>
              <mesh castShadow>
                <boxGeometry args={[0.28, 0.14, 0.03]} />
                <meshStandardMaterial color="#151d2e" roughness={0.3} metalness={0.65} />
              </mesh>
              <mesh position={[0.02, 0.01, z > 0 ? 0.017 : -0.017]}>
                <boxGeometry args={[0.22, 0.024, 0.005]} />
                <meshStandardMaterial
                  color="#1d4ed8"
                  emissive="#1e3a8a"
                  emissiveIntensity={0.15}
                  roughness={0.25}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Split Rider + Pillion Seat */}
        <mesh position={[-0.24, 0.76, 0]} rotation={[0, 0, -0.05]} castShadow>
          <boxGeometry args={[0.36, 0.065, 0.24]} />
          <meshStandardMaterial color="#18181b" roughness={0.88} metalness={0.05} />
        </mesh>
        <mesh position={[-0.58, 0.85, 0]} rotation={[0, 0, 0.18]} castShadow>
          <boxGeometry args={[0.32, 0.065, 0.20]} />
          <meshStandardMaterial color="#18181b" roughness={0.88} metalness={0.05} />
        </mesh>

        {/* Tail Cowl + Grab Rails + LED Tail Lamp + Number Plate */}
        <mesh position={[-0.76, 0.86, 0]} rotation={[0, 0, 0.24]} castShadow>
          <boxGeometry args={[0.26, 0.075, 0.17]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.65} />
        </mesh>
        <mesh position={[-0.90, 0.87, 0]}>
          <boxGeometry args={[0.03, 0.04, 0.11]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.85} />
        </mesh>
        {/* Rear fender + License plate */}
        <mesh position={[-0.94, 0.72, 0]} rotation={[0, 0, -0.62]} castShadow>
          <boxGeometry args={[0.26, 0.02, 0.08]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        <mesh position={[-1.02, 0.65, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.16, 0.065]} />
          <meshStandardMaterial map={plateTexture} roughness={0.4} />
        </mesh>

        {/* Box-section Swingarm + Nitrox Rear Monoshock */}
        {[-0.105, 0.105].map((z, idx) => (
          <mesh key={idx} position={[-0.46, 0.34, z]} rotation={[0, 0, 0.14]} castShadow>
            <boxGeometry args={[0.56, 0.048, 0.028]} />
            <meshStandardMaterial color="#273244" roughness={0.38} metalness={0.78} />
          </mesh>
        ))}
        <mesh position={[-0.24, 0.49, 0]} rotation={[0, 0, -0.55]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.24, 14]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.32} metalness={0.65} />
        </mesh>

        {/* Wolf-Eye Headlamp Cowl + Flyscreen + Instrument Cluster */}
        <group position={[0.58, 0.90, 0]} rotation={[0, 0, -0.25]}>
          <mesh castShadow>
            <boxGeometry args={[0.20, 0.18, 0.22]} />
            <meshStandardMaterial color="#111827" roughness={0.3} metalness={0.6} />
          </mesh>
          {/* Twin DRL / Headlamp Lens */}
          <mesh position={[0.105, -0.01, 0]}>
            <boxGeometry args={[0.02, 0.09, 0.16]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#38bdf8"
              emissiveIntensity={0.85}
              roughness={0.1}
            />
          </mesh>
          {/* Smoked visor */}
          <mesh position={[0.05, 0.13, 0]} rotation={[0, 0, -0.55]}>
            <boxGeometry args={[0.14, 0.012, 0.18]} />
            <meshStandardMaterial color="#020617" roughness={0.1} transparent opacity={0.82} />
          </mesh>
          {/* Digital instrument cluster */}
          <mesh position={[-0.03, 0.12, 0]} rotation={[0, 0, 0.5]}>
            <boxGeometry args={[0.08, 0.02, 0.12]} />
            <meshStandardMaterial color="#0f172a" emissive="#0284c7" emissiveIntensity={0.5} />
          </mesh>
        </group>
      </group>

      {/* ==================== 1. FRONT WHEEL (HOTSPOT: front-wheel) ==================== */}
      <group {...bindInteraction('front-wheel')}>
        <AlloyWheel
          position={[0.74, 0.31, 0]}
          tireRadius={0.31}
          tireWidth={0.105}
          rimRadius={0.21}
          statusColor={fwGlow.color}
          emissiveIntensity={fwGlow.intensity}
        />
      </group>

      {/* ==================== 2. REAR WHEEL (HOTSPOT: rear-wheel) ==================== */}
      <group {...bindInteraction('rear-wheel')}>
        <AlloyWheel
          position={[-0.74, 0.31, 0]}
          tireRadius={0.315}
          tireWidth={0.135}
          rimRadius={0.21}
          statusColor={rwGlow.color}
          emissiveIntensity={rwGlow.intensity}
        />
      </group>

      {/* ==================== 3. FRONT DISC BRAKE (HOTSPOT: front-brake) ==================== */}
      <group position={[0.74, 0.31, -0.095]} {...bindInteraction('front-brake')}>
        {/* 300mm Petal Rotor */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.008, 32]} />
          <meshStandardMaterial
            ref={frontDiscMatRef}
            color="#cbd5e1"
            roughness={0.28}
            metalness={0.9}
          />
        </mesh>
        {/* Inner Carrier Spider */}
        <mesh position={[0, 0, -0.005]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.095, 0.095, 0.01, 20]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.8} />
        </mesh>
        {/* Bybre Twin-Piston Caliper mounted at ~10 o'clock */}
        <mesh position={[-0.085, 0.09, -0.022]} rotation={[0, 0, 0.72]} castShadow>
          <boxGeometry args={[0.095, 0.065, 0.048]} />
          <meshStandardMaterial
            ref={frontCaliperMatRef}
            color="#b45309"
            roughness={0.32}
            metalness={0.82}
          />
        </mesh>
      </group>

      {/* ==================== 4. REAR DISC BRAKE (HOTSPOT: rear-brake) ==================== */}
      <group position={[-0.74, 0.31, 0.105]} {...bindInteraction('rear-brake')}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.115, 0.115, 0.007, 28]} />
          <meshStandardMaterial
            ref={rearBrakeMatRef}
            color="#cbd5e1"
            roughness={0.3}
            metalness={0.88}
          />
        </mesh>
        <mesh position={[0.06, 0.075, 0.018]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.075, 0.05, 0.04]} />
          <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.8} />
        </mesh>
      </group>

      {/* ==================== 5. FRONT SUSPENSION & STEERING (HOTSPOT: front-suspension) ==================== */}
      <group {...bindInteraction('front-suspension')}>
        {[-0.095, 0.095].map((z, idx) => (
          <group key={idx} position={[0.56, 0.65, z]} rotation={[0, 0, 0.42]}>
            {/* Upper Stanchion (Chrome) */}
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.019, 0.019, 0.44, 14]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.14} metalness={0.96} />
            </mesh>
            {/* Lower Fork Slider */}
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.023, 0.38, 14]} />
              <meshStandardMaterial
                ref={idx === 0 ? forkMatRef : undefined}
                color="#334155"
                roughness={0.35}
                metalness={0.82}
              />
            </mesh>
          </group>
        ))}
        {/* Front Mudguard */}
        <mesh position={[0.72, 0.56, 0]} rotation={[0, 0, 0.4]} castShadow>
          <cylinderGeometry args={[0.335, 0.335, 0.13, 24, 1, true, -0.7, 1.35]} />
          <meshStandardMaterial
            color="#0f172a"
            roughness={0.28}
            metalness={0.65}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Triple Clamp & Clip-On Handlebars */}
        <mesh position={[0.41, 0.99, 0]} rotation={[0, 0, 0.42]}>
          <boxGeometry args={[0.08, 0.028, 0.24]} />
          <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.85} />
        </mesh>
        {[-0.22, 0.22].map((z, idx) => (
          <mesh
            key={idx}
            position={[0.38, 1.01, z]}
            rotation={[z > 0 ? 0.15 : -0.15, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.013, 0.013, 0.22, 12]} />
            <meshStandardMaterial color="#18181b" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* ==================== 6. ENGINE, RADIATOR & EXHAUST (HOTSPOT: engine) ==================== */}
      <group position={[0.05, 0.42, 0]} {...bindInteraction('engine')}>
        {/* Crankcase */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.22, 0.24]} />
          <meshStandardMaterial
            ref={engineMatRef}
            color="#2b3440"
            roughness={0.42}
            metalness={0.78}
          />
        </mesh>
        {/* Cylinder Barrel + DOHC Head */}
        <mesh position={[0.06, 0.17, 0]} rotation={[0, 0, -0.22]} castShadow>
          <boxGeometry args={[0.18, 0.20, 0.18]} />
          <meshStandardMaterial color="#374151" roughness={0.45} metalness={0.75} />
        </mesh>
        {/* Bronze Clutch Cover (+Z) & Stator Cover (-Z) */}
        <mesh position={[-0.03, -0.02, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.03, 20]} />
          <meshStandardMaterial color="#786240" roughness={0.34} metalness={0.82} />
        </mesh>
        <mesh position={[-0.04, -0.02, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.03, 20]} />
          <meshStandardMaterial color="#786240" roughness={0.34} metalness={0.82} />
        </mesh>
        {/* Front Liquid-Cooling Radiator */}
        <mesh position={[0.29, 0.16, 0]} rotation={[0, 0, 0.24]} castShadow>
          <boxGeometry args={[0.045, 0.22, 0.24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.7} />
        </mesh>
        {/* Underbelly Exhaust Header & Muffler (+Z) */}
        <mesh position={[0.02, -0.16, 0.08]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.024, 0.026, 0.42, 12]} />
          <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh position={[-0.24, -0.14, 0.14]} rotation={[0, 0.1, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.048, 0.04, 0.24, 14]} />
          <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.78} />
        </mesh>
      </group>

      {/* ==================== 7. CHAIN & SPROCKET DRIVE (HOTSPOT: chain-sprocket) ==================== */}
      <group {...bindInteraction('chain-sprocket')}>
        {/* Rear 39T Sprocket (-Z) */}
        <mesh position={[-0.74, 0.31, -0.095]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.098, 0.098, 0.01, 24]} />
          <meshStandardMaterial
            ref={chainMatRef}
            color="#64748b"
            roughness={0.35}
            metalness={0.85}
          />
        </mesh>
        {/* Front 14T Sprocket */}
        <mesh position={[-0.14, 0.31, -0.095]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.012, 16]} />
          <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.85} />
        </mesh>
        {/* Chain Link Runs */}
        {chainLinks.map((lnk, idx) => (
          <mesh key={idx} position={[lnk.x, lnk.y, -0.095]} rotation={[0, 0, lnk.rot]}>
            <boxGeometry args={[0.032, 0.012, 0.015]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.8} />
          </mesh>
        ))}
      </group>

      {/* ==================== 8. BATTERY & ELECTRICAL BAY (HOTSPOT: battery) ==================== */}
      <group position={[-0.18, 0.62, 0]} {...bindInteraction('battery')}>
        <mesh castShadow>
          <boxGeometry args={[0.14, 0.11, 0.11]} />
          <meshStandardMaterial
            ref={batteryMatRef}
            color="#1e293b"
            roughness={0.45}
            metalness={0.3}
          />
        </mesh>
        {/* Positive / Negative Terminal Caps */}
        <mesh position={[0.04, 0.06, 0.03]}>
          <boxGeometry args={[0.024, 0.016, 0.024]} />
          <meshStandardMaterial color="#ef4444" roughness={0.4} />
        </mesh>
        <mesh position={[-0.04, 0.06, 0.03]}>
          <boxGeometry args={[0.024, 0.016, 0.024]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
      </group>

      {/* Side Stand */}
      <mesh position={[-0.12, 0.14, -0.15]} rotation={[0.25, 0, -0.25]} castShadow>
        <cylinderGeometry args={[0.01, 0.008, 0.30, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.8} />
      </mesh>
    </group>
  );
}
