import { CapsuleGeometry, Group, Mesh, TorusGeometry } from 'three';
import type { Materials } from './materials';
import type { Pose } from '../pose';

/** Two digital eyes on the display: a lit capsule, swapped for an arc when the bunny is pleased. */
export function createEyes(m: Materials) {
  const root = new Group();
  const eyes = [-1, 1].map((side) => {
    const g = new Group();
    const dot = new Mesh(new CapsuleGeometry(.036, .048, 6, 16), m.glow);
    dot.scale.z = .25;
    const arc = new Mesh(new TorusGeometry(.048, .017, 8, 24, Math.PI), m.glow);
    g.add(dot, arc);
    root.add(g);
    return { g, dot, arc, side };
  });
  function apply(p: Pose) {
    for (const e of eyes) {
      e.g.position.set(e.side * .128 + p.lookX * .052, p.lookY * .04, 0);
      e.g.rotation.z = p.slant * e.side * .42;
      e.g.scale.setScalar(p.eyeSize);
      const happy = p.happy > .5, closed = p.closed > .5 || (p.wink > .5 && e.side < 0);
      e.arc.visible = happy || closed;
      e.arc.rotation.z = closed ? Math.PI : 0;
      e.dot.visible = !happy && !closed;
      e.dot.scale.y = Math.max(.09, p.eyeOpen);
    }
  }
  return { root, apply };
}
