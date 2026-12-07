import { useEffect } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { VehicleComponent } from '../../types/component';

interface RealisticMotorcycleModelProps {
  gltf: GLTF;
  components: VehicleComponent[];
  onSelectComponent: (id: string) => void;
  onHoverComponent: (id: string | null) => void;
}

/**
 * Renders the meshopt-compressed GLB naked street bike aligned to the showroom
 * turntable (+X forward, Y=0 ground plane) with interactive subsystem hitboxes.
 */
export function RealisticMotorcycleModel({
  gltf,
  components,
  onSelectComponent,
  onHoverComponent,
}: RealisticMotorcycleModelProps) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    invalidate();
  }, [gltf, invalidate]);

  return (
    <group name="RealisticMotorcycle_GLB">
      <primitive
        object={gltf.scene}
        position={[0, 0.002, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      />

      {/* Interactive subsystem hit targets aligned with hotspot coordinates */}
      {components.map((comp) => (
        <mesh
          key={comp.id}
          position={comp.hotspotPosition}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            onSelectComponent(comp.id);
          }}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            onHoverComponent(comp.id);
          }}
          onPointerOut={(e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            document.body.style.cursor = 'auto';
            onHoverComponent(null);
          }}
        >
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
