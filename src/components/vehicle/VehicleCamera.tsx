import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import type { CameraPreset } from '../../store/useAutoPilotStore';
import type { VehicleComponent } from '../../types/component';

const PRESET_VIEWS: Record<
  Exclude<CameraPreset, 'focus'>,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  hero: { position: [1.95, 1.12, -1.95], target: [0.02, 0.52, 0] },
  front: { position: [2.55, 0.85, 0.02], target: [0.1, 0.55, 0] },
  rear: { position: [-2.55, 0.85, 0.02], target: [-0.1, 0.55, 0] },
  left: { position: [0.0, 0.78, -2.45], target: [0, 0.52, 0] },
  right: { position: [0.0, 0.78, 2.45], target: [0, 0.52, 0] },
  top: { position: [0.02, 2.85, 0.05], target: [0, 0.48, 0] },
};

interface VehicleCameraProps {
  preset: CameraPreset;
  cameraTrigger: number;
  selectedComponent: VehicleComponent | null;
  autoRotate: boolean;
}

export function VehicleCamera({
  preset,
  cameraTrigger,
  selectedComponent,
  autoRotate,
}: VehicleCameraProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const tweenRef = useRef<gsap.core.Timeline | null>(null);
  const { camera, invalidate } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const goal =
      preset === 'focus' && selectedComponent
        ? selectedComponent.cameraFocus
        : PRESET_VIEWS[preset === 'focus' ? 'hero' : preset];

    tweenRef.current?.kill();

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      camera.position.set(...goal.position);
      controls.target.set(...goal.target);
      controls.update();
      invalidate();
      return;
    }

    const tl = gsap.timeline({
      onUpdate: () => {
        controls.update();
        invalidate();
      },
    });

    tl.to(
      camera.position,
      {
        x: goal.position[0],
        y: goal.position[1],
        z: goal.position[2],
        duration: 0.75,
        ease: 'power3.out',
      },
      0
    ).to(
      controls.target,
      {
        x: goal.target[0],
        y: goal.target[1],
        z: goal.target[2],
        duration: 0.75,
        ease: 'power3.out',
      },
      0
    );

    tweenRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [preset, cameraTrigger, selectedComponent, camera, invalidate]);

  useEffect(() => {
    if (autoRotate) {
      invalidate();
    }
  }, [autoRotate, invalidate]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan
      minDistance={0.85}
      maxDistance={5.8}
      maxPolarAngle={Math.PI * 0.49}
      autoRotate={autoRotate}
      autoRotateSpeed={1.1}
      onStart={() => {
        // Cancel camera preset tween immediately if user drags manually
        tweenRef.current?.kill();
      }}
    />
  );
}
