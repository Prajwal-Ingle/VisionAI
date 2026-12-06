import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { ArrowLeft, Box } from 'lucide-react';
import { getFrontBrakeAssemblyParts } from '../../data/frontBrakeAssembly';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import { LoadingScreen } from '../ui/LoadingScreen';
import { AssemblyControls } from './AssemblyControls';
import { BrakeAssembly, BrakeLabelsOverlay } from './BrakeAssembly';
import { ComponentSelector } from './ComponentSelector';

export function ExplodedView() {
  const vehicle = useAutoPilotStore((s) => s.vehicle);
  const activeAssemblyComponentId = useAutoPilotStore((s) => s.activeAssemblyComponentId);
  const closeExplodedAssembly = useAutoPilotStore((s) => s.closeExplodedAssembly);

  const frontBrake = vehicle.components.find((c) => c.id === 'front-brake');
  const activeComponent = vehicle.components.find((c) => c.id === activeAssemblyComponentId);

  const parts = useMemo(() => getFrontBrakeAssemblyParts(frontBrake), [frontBrake]);

  const [explodeProgress, setExplodeProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPartId, setSelectedPartId] = useState<string | null>('outer-brake-pad');
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!isPlaying) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setExplodeProgress(1);
      setIsPlaying(false);
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setExplodeProgress((prev) => {
        const next = prev + dt * 0.28;
        if (next >= 1) {
          setIsPlaying(false);
          return 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (explodeProgress >= 0.99 && !isPlaying) {
      setExplodeProgress(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleRestore = () => {
    setIsPlaying(false);
    setExplodeProgress(0);
  };

  return (
    <div className="showroom-panel flex h-full min-h-[540px] w-full flex-col overflow-hidden rounded-lg lg:flex-row">
      {/* Left/Center 3D Exploded Canvas */}
      <div className="relative flex min-h-[380px] flex-1 flex-col overflow-hidden bg-[#e5e8ed]">
        {/* Top Overlay Header */}
        <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={closeExplodedAssembly}
            className="pointer-events-auto flex items-center gap-2 rounded bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#14171c] backdrop-blur-sm transition hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Full Motorcycle</span>
          </button>

          <div className="pointer-events-auto flex items-center gap-2 rounded bg-white/95 px-3 py-1.5 backdrop-blur-sm">
            <Box className="h-3.5 w-3.5 text-[#1d4ed8]" />
            <div className="text-xs">
              <span className="font-display font-bold text-[#14171c]">
                Exploded View · {activeComponent?.shortLabel ?? 'Front Disc Brake'}
              </span>
              <span className="ml-2 hidden text-[#525a67] sm:inline">
                (Procedural Demo Geometry)
              </span>
            </div>
          </div>
        </div>

        <Suspense fallback={<LoadingScreen label="Loading Front Disc Brake Assembly..." />}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0.58, 0.34, -0.82], fov: 38, near: 0.05, far: 20 }}
          >
            <color attach="background" args={['#e5e8ed']} />

            <ambientLight intensity={0.78} />
            <directionalLight position={[2, 3.2, -2]} intensity={1.9} castShadow />
            <directionalLight position={[-2, 1.8, 2]} intensity={0.95} color="#f8fafc" />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={2.4}
                position={[0, 4, -4]}
                scale={[8, 3, 1]}
                color="#ffffff"
              />
              <Lightformer
                form="rect"
                intensity={1.5}
                position={[-4, 1, 2]}
                scale={[5, 2, 1]}
                color="#e2e8f0"
              />
            </Environment>

            <BrakeAssembly
              parts={parts}
              explodeProgress={explodeProgress}
              selectedPartId={selectedPartId}
              hoveredPartId={hoveredPartId}
              labelRefs={labelRefs}
              onSelectPart={(id) => setSelectedPartId(id)}
              onHoverPart={(id) => setHoveredPartId(id)}
            />

            <ContactShadows
              position={[0, -0.22, -0.15]}
              opacity={0.38}
              scale={1.8}
              blur={2}
              far={1}
            />

            <OrbitControls
              makeDefault
              enableDamping
              dampingFactor={0.08}
              target={[0.04, 0.03, -0.18]}
              minDistance={0.38}
              maxDistance={2.2}
            />
          </Canvas>
        </Suspense>

        <BrakeLabelsOverlay
          parts={parts}
          selectedPartId={selectedPartId}
          hoveredPartId={hoveredPartId}
          showLabels={showLabels}
          labelRefs={labelRefs}
          onSelectPart={(id) => setSelectedPartId(id)}
          onHoverPart={(id) => setHoveredPartId(id)}
        />

        {/* Bottom Exploded Animation Controls */}
        <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20">
          <AssemblyControls
            explodeProgress={explodeProgress}
            isPlaying={isPlaying}
            showLabels={showLabels}
            onChangeProgress={(val) => {
              setIsPlaying(false);
              setExplodeProgress(val);
            }}
            onTogglePlay={handleTogglePlay}
            onRestore={handleRestore}
            onToggleLabels={() => setShowLabels((v) => !v)}
          />
        </div>
      </div>

      {/* Right Part Inspector */}
      <aside className="w-full border-t border-[#d6d2c7] bg-white lg:w-[370px] lg:border-t-0 lg:border-l">
        <ComponentSelector
          parts={parts}
          selectedPartId={selectedPartId}
          onSelectPart={(id) => setSelectedPartId(id)}
        />
      </aside>
    </div>
  );
}
