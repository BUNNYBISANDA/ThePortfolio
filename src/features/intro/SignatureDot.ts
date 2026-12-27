import { Mesh, MeshPhysicalMaterial, PointLight, SphereGeometry } from 'three';

/** The vermilion sphere that becomes the period. */
export function createDot() {
  const material = new MeshPhysicalMaterial({ color: '#ff4d24', emissive: '#ff4d24', emissiveIntensity: .38, roughness: .22, clearcoat: 1, envMapIntensity: .7 });
  const mesh = new Mesh(new SphereGeometry(1, 40, 28), material);
  mesh.name = 'signature-dot';
  const light = new PointLight('#ff4d24', 2.2, 0, 0);
  light.position.set(0, 0, 2.4);
  mesh.add(light);
  return mesh;
}
