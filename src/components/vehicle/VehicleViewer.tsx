import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { Box, Layers } from 'lucide-react';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import { loadOptionalGLTF } from '../../utils/gltfAssetManager';
import { CanvasErrorBoundary } from '../ui/CanvasErrorBoundary';
import { LoadingScreen } from '../ui/LoadingScreen';
import { PulsarNS200Model } from './PulsarNS200Model';
import { RealisticMotorcycleModel } from './RealisticMotorcycleModel';
import { VehicleCamera } from './VehicleCamera';
import { VehicleControls } from './VehicleControls';
import { VehicleHotspotProjector, VehicleHotspotsOverlay } from './VehicleHotspots';
import { VehicleLiteView } from './VehicleLiteView';

export function VehicleViewer() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const selectedComponentId = useAutoPilotStore((s) => s.selectedComponentId);
  const hoveredComponentId = useAutoPilotStore((s) => s.hoveredComponentId);
  const cameraPreset = useAutoPilotStore((s) => s.cameraPreset);
  const cameraTrigger = useAutoPilotStore((s) => s.cameraTrigger);
  const autoRotate = useAutoPilotStore((s) => s.autoRotate);
  const liteMode = useAutoPilotStore((s) => s.liteMode);

  const selectComponent = useAutoPilotStore((s) => s.selectComponent);
  const setHoveredComponent = useAutoPilotStore((s) => s.setHoveredComponent);
  const setCameraPreset = useAutoPilotStore((s) => s.setCameraPreset);
  const setAutoRotate = useAutoPilotStore((s) => s.setAutoRotate);
  const setLiteMode = useAutoPilotStore((s) => s.setLiteMode);
  const openExplodedAssembly = useAutoPilotStore((s) => s.openExplodedAssembly);

  const [showLabels, setShowLabels] = useState(true);
  const [assetStatus, setAssetStatus] = useState<'loading' | 'procedural' | 'glb'>('loading');
  const [loadedGltf, setLoadedGltf] = useState<GLTF | null>(null);
  const hotspotRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const selectedComponent =
    vehicle.components.find((c) => c.id === selectedComponentId) ?? null;

  useEffect(() => {
    let active = true;
    loadOptionalGLTF('motorcycleGlb').then((res) => {
      if (!active) return;
      if (res.kind === 'glb' && res.gltf) {
        setLoadedGltf(res.gltf);
        setAssetStatus('glb');
      } else {
        setLoadedGltf(null);
        setAssetStatus('procedural');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const isCar = vehicle.vehicleKind === 'car';
  const use2DView = liteMode || isCar;

  return (
    <div className="forge-card relative flex h-full min-h-[480px] w-full flex-col overflow-hidden rounded-xl">
      {/* Top Workshop Stage HUD */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex flex-col gap-0.5 rounded-lg bg-[#0b0c0e]/90 px-3 py-2 text-white">
          <h2 className="font-display text-sm font-extrabold tracking-tight text-white">
            {use2DView
              ? `Interactive Workshop Schematic · ${vehicle.make} ${vehicle.model}`
              : `Explore Your Vehicle in 3D · ${vehicle.make} ${vehicle.model}`}
          </h2>
          <div className="flex items-center gap-1.5 font-mono text-xs text-[#9ca3af]">
            <Box className="h-3.5 w-3.5 text-[#f97316]" />
            <span>
              {isCar
                ? '2D Component Bay · Tap any system tile to inspect'
                : liteMode
                  ? '2D Schematic Mode (WebGL Paused)'
                  : assetStatus === 'glb'
                    ? 'Drag to orbit · Scroll to zoom · Click pin (CC BY 4.0)'
                    : assetStatus === 'loading'
                      ? 'Loading 3D Bike Workshop View...'
                      : 'Drag to orbit · Click pin to inspect'}
            </span>
          </div>
        </div>

        {selectedComponent?.hasExplodedAssembly && (
          <button
            type="button"
            onClick={() => openExplodedAssembly(selectedComponent.id)}
            className="pointer-events-auto inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#f97316] px-4 py-2 text-xs font-extrabold tracking-wide text-[#111418] uppercase transition hover:bg-[#ea580c]"
          >
            <Layers className="h-4 w-4" />
            <span>Explore Assembly</span>
          </button>
        )}
      </div>

      {/* Obsidian Studio Viewport */}
      <div className="relative flex-1 overflow-hidden bg-[#101216]">
        {use2DView ? (
          <VehicleLiteView
            vehicleName={`${vehicle.make} ${vehicle.model}`}
            registrationNumber={vehicle.registrationNumber}
            components={vehicle.components}
            selectedComponentId={selectedComponentId}
            onSelectComponent={(id) => selectComponent(id)}
            onOpenExplodedAssembly={(id) => openExplodedAssembly(id)}
            onEnable3D={!isCar ? () => setLiteMode(false) : undefined}
          />
        ) : (
          <CanvasErrorBoundary
            fallback={
              <VehicleLiteView
                vehicleName={`${vehicle.make} ${vehicle.model}`}
                registrationNumber={vehicle.registrationNumber}
                components={vehicle.components}
                selectedComponentId={selectedComponentId}
                onSelectComponent={(id) => selectComponent(id)}
                onOpenExplodedAssembly={(id) => openExplodedAssembly(id)}
                reason="WebGL 3D rendering is unavailable in this browser — showing lightweight 2D Workshop Schematic."
              />
            }
          >
            <Suspense fallback={<LoadingScreen label="Mounting 3D Workshop Vehicle..." />}>
              <Canvas
                frameloop="demand"
                dpr={[1, 1.25]}
                gl={{ antialias: true, powerPreference: 'low-power' }}
                camera={{ position: [1.95, 1.12, -1.95], fov: 40, near: 0.1, far: 40 }}
                onPointerMissed={() => selectComponent(null)}
              >
                <color attach="background" args={['#101216']} />
                <fog attach="fog" args={['#101216', 7.5, 18]} />

                <ambientLight intensity={0.9} />
                <directionalLight position={[3.5, 4.8, -2.5]} intensity={2.1} color="#ffffff" />
                <directionalLight position={[-3.2, 2.8, 2.5]} intensity={1.1} color="#fdba74" />
                <spotLight
                  position={[0, 4.5, 0]}
                  angle={0.55}
                  penumbra={0.85}
                  intensity={1.15}
                  color="#fff7ed"
                />

                <Environment frames={1} resolution={64}>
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
                      intensity={1.9}
                      position={[-5, 2, 2]}
                      scale={[6, 2, 1]}
                      color="#fb923c"
                    />
                    <Lightformer
                      form="rect"
                      intensity={1.5}
                      position={[5, 1, 3]}
                      scale={[6, 2, 1]}
                      color="#e2e8f0"
                    />
                  </group>
                </Environment>

                {/* Dark Obsidian Calibration Floor with Forged-Orange Rings */}
                <group position={[0, 0, 0]}>
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
                    <circleGeometry args={[1.45, 48]} />
                    <meshStandardMaterial color="#15171c" roughness={0.62} metalness={0.25} />
                  </mesh>
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
                    <ringGeometry args={[1.38, 1.4, 48]} />
                    <meshBasicMaterial color="#f97316" transparent opacity={0.55} />
                  </mesh>
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
                    <ringGeometry args={[0.92, 0.928, 48]} />
                    <meshBasicMaterial color="#f97316" transparent opacity={0.28} />
                  </mesh>
                  <ContactShadows
                    key={assetStatus}
                    frames={1}
                    resolution={256}
                    position={[0, 0.002, 0]}
                    opacity={0.55}
                    scale={3.8}
                    blur={2.0}
                    far={1.6}
                  />
                </group>

                {loadedGltf ? (
                  <RealisticMotorcycleModel
                    gltf={loadedGltf}
                    components={vehicle.components}
                    onSelectComponent={(id) => selectComponent(id)}
                    onHoverComponent={(id) => setHoveredComponent(id)}
                  />
                ) : assetStatus === 'procedural' ? (
                  <PulsarNS200Model
                    components={vehicle.components}
                    registrationNumber={vehicle.registrationNumber}
                    selectedComponentId={selectedComponentId}
                    hoveredComponentId={hoveredComponentId}
                    onSelectComponent={(id) => selectComponent(id)}
                    onHoverComponent={(id) => setHoveredComponent(id)}
                  />
                ) : null}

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
          </CanvasErrorBoundary>
        )}
      </div>

      {/* Bottom Controls Bar */}
      {!isCar && (
        <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex flex-col gap-2">
          <VehicleControls
            activePreset={cameraPreset}
            autoRotate={autoRotate}
            showLabels={showLabels}
            liteMode={liteMode}
            onSelectPreset={(p) => setCameraPreset(p)}
            onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
            onToggleLabels={() => setShowLabels((v) => !v)}
            onToggleLiteMode={() => setLiteMode(!liteMode)}
          />
        </div>
      )}
    </div>
  );
}
