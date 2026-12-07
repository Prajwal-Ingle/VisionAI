import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export interface LoadedAssetResult {
  kind: 'glb' | 'procedural-fallback';
  gltf?: GLTF;
  path: string;
  error?: string;
}

interface AssetManifest {
  motorcycleGlb: string | null;
  frontBrakeGlb: string | null;
}

const gltfCache = new Map<string, GLTF>();
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

/**
 * Checks `public/models/manifest.json` before attempting GLB downloads so missing
 * optional CAD files never cause 404/aborted network warnings in the console.
 */
export async function loadOptionalGLTF(
  slot: keyof AssetManifest,
  onProgress?: (percent: number) => void
): Promise<LoadedAssetResult> {
  try {
    const manifestRes = await fetch('/models/manifest.json');
    if (!manifestRes.ok) {
      return { kind: 'procedural-fallback', path: slot };
    }
    const manifest = (await manifestRes.json()) as AssetManifest;
    const path = manifest[slot];
    if (!path) {
      onProgress?.(100);
      return {
        kind: 'procedural-fallback',
        path: `/models/${slot}`,
        error: 'Using procedural demonstration geometry (no external GLB configured).',
      };
    }

    const cached = gltfCache.get(path);
    if (cached) {
      onProgress?.(100);
      return { kind: 'glb', gltf: cached, path };
    }

    const gltf = await new Promise<GLTF>((resolve, reject) => {
      loader.load(
        path,
        (data) => resolve(data),
        (evt) => {
          if (evt.total > 0) {
            onProgress?.(Math.round((evt.loaded / evt.total) * 100));
          }
        },
        (err) => reject(err)
      );
    });

    gltfCache.set(path, gltf);
    onProgress?.(100);
    return { kind: 'glb', gltf, path };
  } catch (err) {
    return {
      kind: 'procedural-fallback',
      path: slot,
      error: err instanceof Error ? err.message : 'GLB unavailable; using procedural fallback.',
    };
  }
}

/**
 * Disposes geometries, materials, and textures under an Object3D to prevent GPU leaks.
 */
export function disposeObject3D(root: THREE.Object3D | null): void {
  if (!root) return;
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of Object.keys(mat)) {
          const val = (mat as unknown as Record<string, unknown>)[key];
          if (val instanceof THREE.Texture) {
            val.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

export function clearGltfCache(): void {
  for (const gltf of gltfCache.values()) {
    disposeObject3D(gltf.scene);
  }
  gltfCache.clear();
}
