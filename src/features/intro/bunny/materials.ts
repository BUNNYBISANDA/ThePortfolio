import { Color, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Plane, Vector3, type Material } from 'three';

export function createMaterials() {
  const clip = new Plane(new Vector3(0, 1, 0), 1e6);
  const m = {
    ceramic: new MeshPhysicalMaterial({ color: '#f5f3ef', roughness: .46, clearcoat: .55, clearcoatRoughness: .32, envMapIntensity: .55 }),
    blush: new MeshStandardMaterial({ color: '#ff7a55', emissive: '#ff4d24', emissiveIntensity: .16, roughness: .65, envMapIntensity: .3 }),
    pad: new MeshStandardMaterial({ color: '#ffbca8', roughness: .55, envMapIntensity: .5 }),
    graphite: new MeshStandardMaterial({ color: '#252528', roughness: .42, metalness: .55 }),
    titanium: new MeshStandardMaterial({ color: '#a9a9ae', roughness: .3, metalness: .95 }),
    // unlit on purpose: a lit flat panel greys out whenever it faces the key light
    screen: new MeshBasicMaterial({ color: '#080808', toneMapped: false }),
    glow: new MeshBasicMaterial({ color: new Color('#ff4d24'), toneMapped: false }),
  };
  Object.values(m).forEach((x: Material) => { x.clippingPlanes = [clip]; });
  return { ...m, clip };
}
export type Materials = ReturnType<typeof createMaterials>;
