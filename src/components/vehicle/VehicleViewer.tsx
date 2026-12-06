import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { Box, Layers } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import { loadOptionalGLTF } from '../../utils/gltfAssetManager';
import { LoadingScreen } from '../ui/LoadingScreen';
import { PulsarNS200Model } from './PulsarNS200Model';
import { VehicleCamera } from './VehicleCamera';
import { VehicleControls } from './VehicleControls';
import { VehicleHotspotProjector, VehicleHotspotsOverlay } from './VehicleHotspots';

export function VehicleViewer() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const selectedComponentId = useAutoPilotStore((s) => s.selectedComponentId);
  const hoveredComponentId = useAutoPilotStore((s) => s.hoveredComponentId);
  const cameraPreset = useAutoPilotStore((s) => s.cameraPreset);
  const cameraTrigger = useAutoPilotStore((s) => s.cameraTrigger);
  const autoRotate = useAutoPilotStore((s) => s.autoRotate);

  const selectComponent = useAutoPilotStore((s) => s.selectComponent);
  const setHoveredComponent = useAutoPilotStore((s) => s.setHoveredComponent);
  const setCameraPreset = useAutoPilotStore((s) => s.setCameraPreset);
  const setAutoRotate = useAutoPilotStore((s) => s.setAutoRotate);
  const openExplodedAssembly = useAutoPilotStore((s) => s.openExplodedAssembly);

  const [showLabels, setShowLabels] = useState(true);
  const [assetStatus, setAssetStatus] = useState<'procedural' | 'glb'>('procedural');
  const hotspotRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const selectedComponent =
    vehicle.components.find((c) => c.id === selectedComponentId) ?? null;

  useEffect(() => {
    let active = true;
    loadOptionalGLTF('motorcycleGlb').then((res) => {
      if (!active) return;
      setAssetStatus(res.kind === 'glb' ? 'glb' : 'procedural');
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="showroom-panel relative flex h-full min-h-[480px] w-full flex-col overflow-hidden rounded-lg">
      {/* Top Showroom Telemetry Bar */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex flex-col gap-0.5 rounded bg-white/95 px-3 py-2 backdrop-blur-sm">
          <h2 className="font-display text-sm font-bold tracking-tight text-[#14171c]">
            3D Digital Twin · {vehicle.make} {vehicle.model}
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-[#525a67]">
            <Box className="h-3.5 w-3.5 text-[#525a67]" />
            <span>
              {assetStatus === 'glb'
                ? 'External GLB Asset Loaded'
                : 'Procedural Demo Motorcycle (GLB Fallback Ready)'}
            </span>
          </div>
        </div>

        {selectedComponent?.hasExplodedAssembly && (
          <button
            type="button"
            onClick={() => openExplodedAssembly(selectedComponent.id)}
            className="pointer-events-auto flex items-center gap-2 rounded bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold tracking-wide text-white uppercase transition hover:bg-[#1e40af]"
          >
            <Layers className="h-4 w-4" />
            <span>Explore Assembly</span>
          </button>
        )}
      </div>

      {/* Bright Machined-Aluminum Showroom Cyclorama */}
      <div className="relative flex-1 overflow-hidden bg-[#e5e8ed]">
        <Suspense fallback={<LoadingScreen label="Mounting 3D Digital Twin..." />}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [1.95, 1.12, -1.95], fov: 40, near: 0.1, far: 40 }}
            onPointerMissed={() => selectComponent(null)}
          >
            <color attach="background" args={['#e5e8ed']} />
            <fog attach="fog" args={['#e5e8ed', 7.5, 18]} />

            {/* Bright Showroom Studio Lighting */}
            <ambientLight intensity={0.72} />
            <directionalLight
              position={[3.5, 4.8, -2.5]}
              intensity={1.9}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight position={[-3.2, 2.8, 2.5]} intensity={0.9} color="#f8fafc" />
            <spotLight
              position={[0, 4.5, 0]}
              angle={0.5}
              penumbra={0.85}
              intensity={0.95}
              color="#fffbeb"
            />

            {/* Procedural Studio Softboxes (No external CDN dependency) */}
            <Environment resolution={256}>
              <group rotation={[-Math.PI / 3, 0, 1]}>
                <Lightformer
                  form="rect"
                  intensity={2.6}
                  position={[0, 5, -5]}
                  scale={[10, 4, 1]}
                  color="#ffffff"
                />
                <Lightformer
                  form="rect"
                  intensity={1.8}
                  position={[-5, 2, 2]}
                  scale={[6, 2, 1]}
                  color="#e2e8f0"
                />
                <Lightformer
                  form="rect"
                  intensity={1.4}
                  position={[5, 1, 3]}
                  scale={[6, 2, 1]}
                  color="#fef3c7"
                />
              </group>
            </Environment>

            {/* Showroom Calibration Turntable */}
            <group position={[0, 0, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
                <circleGeometry args={[1.42, 64]} />
                <meshStandardMaterial color="#dcd8ce" roughness={0.68} metalness={0.08} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
                <ringGeometry args={[1.38, 1.40, 64]} />
                <meshBasicMaterial color="#64748b" transparent opacity={0.55} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
                <ringGeometry args={[0.92, 0.925, 64]} />
                <meshBasicMaterial color="#94a3b8" transparent opacity={0.45} />
              </mesh>
              <ContactShadows
                position={[0, 0.002, 0]}
                opacity={0.42}
                scale={3.8}
                blur={2.2}
                far={1.6}
              />
            </group>

            <PulsarNS200Model
              components={vehicle.components}
              registrationNumber={vehicle.registrationNumber}
              selectedComponentId={selectedComponentId}
              hoveredComponentId={hoveredComponentId}
              onSelectComponent={(id) => selectComponent(id)}
              onHoverComponent={(id) => setHoveredComponent(id)}
            />

            <VehicleHotspotProjector
              components={vehicle.components}
              hotspotRefs={hotspotRefs}
            />

            <VehicleCamera
              preset={cameraPreset}
              cameraTrigger={cameraTrigger}
              selectedComponent={selectedComponent}
              autoRotate={autoRotate}
            />
          </Canvas>
        </Suspense>

        <VehicleHotspotsOverlay
          components={vehicle.components}
          selectedComponentId={selectedComponentId}
          hoveredComponentId={hoveredComponentId}
          showLabels={showLabels}
          hotspotRefs={hotspotRefs}
          onSelect={(id) => selectComponent(id)}
          onHover={(id) => setHoveredComponent(id)}
        />
      </div>

      {/* Bottom Controls Bar */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex flex-col gap-2">
        <VehicleControls
          activePreset={cameraPreset}
          autoRotate={autoRotate}
          showLabels={showLabels}
          onSelectPreset={(p) => setCameraPreset(p)}
          onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
          onToggleLabels={() => setShowLabels((v) => !v)}
        />
      </div>
    </div>
  );
}
