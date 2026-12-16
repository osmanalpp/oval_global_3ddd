/**
 * Asset Replacement Registry for OVAL GLOBAL 3D Scenes.
 *
 * All scenes render production-ready procedural 3D architectural geometry by default
 * so there are zero broken asset links or external CDN dependencies.
 *
 * To substitute a custom GLB/GLTF model (Draco or Meshopt compressed):
 * 1. Place your compressed `.glb` file in `/public/models/<name>.glb`
 * 2. Set the matching entry below to `'/models/<name>.glb'`
 * 3. Configure `useGLTF(url, dracoDecoderPath)` inside the respective model wrapper.
 */
export interface ModelAssetRegistry {
  aircraft: string | null;
  containerShip: string | null;
  warehouse: string | null;
  containerUnit: string | null;
  dracoDecoderPath: string;
}

export const MODEL_ASSETS: ModelAssetRegistry = {
  aircraft: null,
  containerShip: null,
  warehouse: null,
  containerUnit: null,
  dracoDecoderPath: '/draco/',
};
