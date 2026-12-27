import { Vector3 } from 'three';
import type { Bunny } from './RoboBunny';
import type { EarSpring, Pose } from '../pose';

const UP = new Vector3(0, 1, 0);
const s = new Vector3(), t = new Vector3(), e = new Vector3(), d = new Vector3();

function bone(o: Bunny['arms'][number]['upper'], a: Vector3, b: Vector3) {
  d.subVectors(b, a);
  const len = Math.max(1e-4, d.length());
  o.position.copy(a).addScaledVector(d, .5);
  o.scale.set(1, len, 1);
  o.quaternion.setFromUnitVectors(UP, d.divideScalar(len));
}

/** Puts a pose on the character. Screen coordinates in, world = CSS px with the origin mid-viewport. */
export function applyPose(bun: Bunny, p: Pose, spring: EarSpring, vw: number, vh: number) {
  const { root, turn, body, head, ears, arms, eyes, materials } = bun;
  root.position.set(p.x - vw / 2, vh / 2 - p.y, 0);
  root.scale.setScalar(p.unit);
  turn.rotation.set(0, p.yaw, p.lean);
  body.scale.set(1 + p.squash * .5, 1 - p.squash, 1 + p.squash * .35);
  head.rotation.set(p.headPitch, p.headYaw, p.headRoll, 'YXZ');
  // the head keeps its shape while the body compresses: ceramic does not stretch
  head.scale.set(1 / body.scale.x, 1 / body.scale.y, 1 / body.scale.z);

  const [l, r] = ears;
  l.root.rotation.set(p.earLx + spring.lx, 0, p.earLz + spring.lz);
  l.tip.rotation.set(spring.lx * .9, 0, p.earLb + spring.lz * 1.1);
  r.root.rotation.set(p.earRx + spring.rx, 0, p.earRz + spring.rz);
  r.tip.rotation.set(spring.rx * .9, 0, p.earRb + spring.rz * 1.1);
  eyes.apply(p);

  materials.clip.constant = p.clip >= 9000 ? 1e6 : -(vh / 2 - p.clip);

  root.updateWorldMatrix(true, true);
  for (const a of arms) {
    const left = a.side < 0;
    const w = left ? p.hlw : p.hrw;
    a.shoulder.getWorldPosition(s);
    root.worldToLocal(s);
    // resting paw hangs just in front of the hip
    t.set(a.side * .29, .22, .13);
    if (w > 0) {
      e.set((left ? p.hlx : p.hrx) - vw / 2, vh / 2 - (left ? p.hly : p.hry), p.unit * p.hz);
      root.worldToLocal(e);
      t.lerp(e, w);
    }
    a.paw.position.copy(t);
    a.paw.rotation.z = -a.side * .12 * w;
    e.addVectors(s, t).multiplyScalar(.5);
    e.x += a.side * .085;
    e.y -= .035;
    e.z -= .02;
    a.elbow.position.copy(e);
    bone(a.upper, s, e);
    bone(a.fore, e, t);
  }
}
