import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { Box, Layers } from 'lucide-react';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import { loadOptionalGLTF } from '../../utils/gltfAssetManager';
import { LoadingScreen } from '../ui/LoadingScreen';
import { PulsarNS200Model } from './PulsarNS200Model';
import { VehicleCamera } from './VehicleCamera';
import { VehicleControls } from './VehicleControls';
import { VehicleHotspots } from './VehicleHotspots';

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
  const [assetStatus, setAssetStatus] = useState<'checking' | 'procedural' | 'glb'>('checking');
  const [loadProgress, setLoadProgress] = useState(35);

  const selectedComponent =
    vehicle.components.find((c) => c.id === selectedComponentId) ?? null;

  useEffect(() => {
    let active = true;
    loadOptionalGLTF('/models/motorcycles/pulsar-ns200.glb', (p) => {
      if (active) setLoadProgress(p);
    }).then((res) => {
      if (!active) return;
      setAssetStatus(res.kind === 'glb' ? 'glb' : 'procedural');
      setLoadProgress(100);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="telemetry-panel relative flex h-full min-h-[460px] w-full flex-col overflow-hidden rounded-xl">
      {/* Top Viewer Telemetry Overlay */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex flex-col gap-1 rounded-lg border border-slate-700/70 bg-slate-950/85 px-3 py-2 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
            <span className="font-mono text-[11px] font-semibold tracking-wider text-cyan-200 uppercase">
              3D Digital Twin · {vehicle.make} {vehicle.model}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <Box className="h-3.5 w-3.5 text-slate-500" />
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
            className="pointer-events-auto flex items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3.5 py-2 text-xs font-semibold tracking-wider text-cyan-100 uppercase shadow-[0_0_24px_rgba(34,211,238,0.25)] transition hover:bg-cyan-500/30"
          >
            <Layers className="h-4 w-4 text-cyan-300" />
            <span>Explore Assembly</span>
          </button>
        )}
      </div>

      {/* 3D Canvas */}
      <div className="relative flex-1 engineering-grid">
        {assetStatus === 'checking' ? (
          <LoadingScreen
            label="Checking 3D Vehicle Assets..."
            progress={loadProgress}
          />
        ) : (
          <Suspense fallback={<LoadingScreen label="Mounting 3D Digital Twin..." />}>
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [1.95, 1.12, -1.95], fov: 40, near: 0.1, far: 40 }}
              onPointerMissed={() => selectComponent(null)}
            >
              <color attach="background" args={['#080b12']} />
              <fog attach="fog" args={['#080b12', 6, 15]} />

              {/* Cinematic Studio Lighting */}
              <ambientLight intensity={0.45} />
              <directionalLight
                position={[3.5, 4.5, -2.5]}
                intensity={1.7}
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
              />
              <directionalLight position={[-3.2, 2.5, 2.5]} intensity={0.75} color="#7dd3fc" />
              <spotLight
                position={[0, 4.2, 0]}
                angle={0.45}
                penumbra={0.8}
                intensity={1.1}
                color="#e0f2fe"
              />

              {/* Procedural Studio Reflections (No external CDN dependency) */}
              <Environment resolution={256}>
                <group rotation={[-Math.PI / 3, 0, 1]}>
                  <Lightformer
                    form="rect"
                    intensity={2.4}
                    position={[0, 5, -5]}
                    scale={[10, 4, 1]}
                    color="#f8fafc"
                  />
                  <Lightformer
                    form="rect"
                    intensity={1.6}
                    position={[-5, 2, 2]}
                    scale={[6, 2, 1]}
                    color="#38bdf8"
                  />
                  <Lightformer
                    form="rect"
                    intensity={1.2}
                    position={[5, 1, 3]}
                    scale={[6, 2, 1]}
                    color="#94a3b8"
                  />
                </group>
              </Environment>

              {/* Calibration Turntable Floor */}
              <group position={[0, 0, 0]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
                  <circleGeometry args={[1.42, 64]} />
                  <meshStandardMaterial color="#0b1019" roughness={0.55} metalness={0.35} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
                  <ringGeometry args={[1.38, 1.40, 64]} />
                  <meshBasicMaterial color="#0891b2" transparent opacity={0.55} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
                  <ringGeometry args={[0.92, 0.925, 64]} />
                  <meshBasicMaterial color="#334155" transparent opacity={0.45} />
                </mesh>
                <ContactShadows
                  position={[0, 0.002, 0]}
                  opacity={0.62}
                  scale={3.8}
                  blur={2.1}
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

              <VehicleHotspots
                components={vehicle.components}
                selectedComponentId={selectedComponentId}
                hoveredComponentId={hoveredComponentId}
                showLabels={showLabels}
                onSelect={(id) => selectComponent(id)}
                onHover={(id) => setHoveredComponent(id)}
              />

              <VehicleCamera
                preset={cameraPreset}
                cameraTrigger={cameraTrigger}
                selectedComponent={selectedComponent}
                autoRotate={autoRotate}
              />
            </Canvas>
          </Suspense>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex flex-col gap-2">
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
