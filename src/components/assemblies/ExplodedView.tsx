import { Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { ArrowLeft, Box } from 'lucide-react';
import { getFrontBrakeAssemblyParts } from '../../data/frontBrakeAssembly';
import { useAutoPilotStore } from '../../store/useAutoPilotStore';
import { LoadingScreen } from '../ui/LoadingScreen';
import { AssemblyControls } from './AssemblyControls';
import { BrakeAssembly } from './BrakeAssembly';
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

  // Smooth playback loop for exploded-view animation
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
        const next = prev + dt * 0.28; // ~3.5s full disassembly sequence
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
    <div className="telemetry-panel flex h-full min-h-[540px] w-full flex-col overflow-hidden rounded-xl lg:flex-row">
      {/* Left/Center 3D Exploded Canvas */}
      <div className="relative flex min-h-[380px] flex-1 flex-col engineering-grid">
        {/* Top Overlay Header */}
        <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={closeExplodedAssembly}
            className="pointer-events-auto flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-950/90 px-3 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-cyan-400/50 hover:text-cyan-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Full Motorcycle</span>
          </button>

          <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-slate-950/90 px-3 py-1.5 backdrop-blur-md">
            <Box className="h-3.5 w-3.5 text-cyan-400" />
            <div className="text-[11px]">
              <span className="font-mono font-semibold text-cyan-200 uppercase">
                Exploded View · {activeComponent?.shortLabel ?? 'Front Disc Brake'}
              </span>
              <span className="ml-2 hidden text-slate-400 sm:inline">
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
            <color attach="background" args={['#070a10']} />

            <ambientLight intensity={0.55} />
            <directionalLight position={[2, 3, -2]} intensity={1.8} castShadow />
            <directionalLight position={[-2, 1.5, 2]} intensity={0.85} color="#38bdf8" />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={2.2}
                position={[0, 4, -4]}
                scale={[8, 3, 1]}
                color="#f8fafc"
              />
              <Lightformer
                form="rect"
                intensity={1.5}
                position={[-4, 1, 2]}
                scale={[5, 2, 1]}
                color="#22d3ee"
              />
            </Environment>

            <BrakeAssembly
              parts={parts}
              explodeProgress={explodeProgress}
              selectedPartId={selectedPartId}
              hoveredPartId={hoveredPartId}
              showLabels={showLabels}
              onSelectPart={(id) => setSelectedPartId(id)}
              onHoverPart={(id) => setHoveredPartId(id)}
            />

            <ContactShadows
              position={[0, -0.22, -0.15]}
              opacity={0.5}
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

        {/* Bottom Exploded Animation Controls */}
        <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10">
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
      <aside className="w-full border-t border-slate-800 bg-slate-950/75 lg:w-[360px] lg:border-t-0 lg:border-l">
        <ComponentSelector
          parts={parts}
          selectedPartId={selectedPartId}
          onSelectPart={(id) => setSelectedPartId(id)}
        />
      </aside>
    </div>
  );
}
