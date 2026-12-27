import { CapsuleGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry } from 'three';
import type { Materials } from './materials';

/** One ear: two ceramic segments on two mechanical joints. The segments stay rigid; only joints turn. */
export function createEar(m: Materials) {
  const root = new Group(), tip = new Group();
  const add = (parent: Group, mesh: Mesh, y: number, z = 0, sz = 1) => { mesh.position.set(0, y, z); mesh.scale.z *= sz; parent.add(mesh); return mesh; };
  add(root, new Mesh(new SphereGeometry(.062, 20, 16), m.graphite), 0);
  const collar = add(root, new Mesh(new TorusGeometry(.06, .014, 8, 32), m.titanium), .035);
  collar.rotation.x = Math.PI / 2;
  add(root, new Mesh(new CapsuleGeometry(.088, .15, 8, 24), m.ceramic), .19, 0, .52);
  add(root, new Mesh(new CapsuleGeometry(.056, .15, 6, 16), m.blush), .2, .044, .3);
  tip.position.y = .33;
  root.add(tip);
  const pin = add(tip, new Mesh(new CylinderGeometry(.026, .026, .15, 16), m.graphite), 0);
  pin.rotation.z = Math.PI / 2;
  add(tip, new Mesh(new CapsuleGeometry(.092, .17, 8, 24), m.ceramic), .155, 0, .48);
  add(tip, new Mesh(new CapsuleGeometry(.06, .18, 6, 16), m.blush), .15, .044, .28);
  return { root, tip };
}
export type Ear = ReturnType<typeof createEar>;
