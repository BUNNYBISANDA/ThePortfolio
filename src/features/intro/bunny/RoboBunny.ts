import { CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, SphereGeometry, TorusGeometry, type BufferGeometry, type Material } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createEar } from './BunnyEars';
import { createEyes } from './BunnyEyes';
import { createMaterials } from './materials';

function roundedRect(w: number, h: number, r: number) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r).lineTo(x + w, y + h - r)
    .quadraticCurveTo(x + w, y + h, x + w - r, y + h).lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r)
    .lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** BUN, in model units: feet at y = 0, top of head about 1, ears to about 1.6. Geometry only, no motion. */
export function createBunny() {
  const m = createMaterials();
  const mesh = (parent: Group, geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0) => {
    const o = new Mesh(geo, mat);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const named = (name: string) => { const g = new Group(); g.name = name; return g; };

  const root = named('BUN'), turn = named('turn'), body = named('body'), head = named('head');
  root.add(turn);
  turn.add(body);

  const feet = [-1, 1].map((s) => {
    const foot = named(s < 0 ? 'footL' : 'footR');
    foot.position.set(s * .165, .068, .05);
    mesh(foot, new RoundedBoxGeometry(.21, .136, .29, 6, .066), m.ceramic);
    const pad = mesh(foot, new SphereGeometry(.043, 20, 12), m.pad, 0, -.004, .143);
    pad.scale.set(1.25, .85, .25);
    turn.add(foot);
    return foot;
  });

  mesh(body, new CylinderGeometry(.13, .15, .08, 32), m.graphite, 0, .14);
  mesh(body, new RoundedBoxGeometry(.45, .32, .36, 8, .15), m.ceramic, 0, .3);
  const belt = mesh(body, new TorusGeometry(.19, .008, 8, 48), m.titanium, 0, .21);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.13, .9, 1);
  const lamp = mesh(body, new CapsuleGeometry(.014, .06, 4, 12), m.glow, 0, .33, .181);
  lamp.rotation.z = Math.PI / 2;
  mesh(body, new SphereGeometry(.085, 24, 18), m.ceramic, 0, .25, -.23);
  mesh(body, new CylinderGeometry(.085, .1, .08, 24), m.graphite, 0, .47);

  head.position.y = .49;
  body.add(head);
  mesh(head, new RoundedBoxGeometry(.8, .55, .58, 10, .25), m.ceramic, 0, .25);
  for (const s of [-1, 1]) {
    mesh(head, new CylinderGeometry(.098, .098, .05, 32), m.titanium, s * .398, .23).rotation.z = Math.PI / 2;
    mesh(head, new CylinderGeometry(.05, .05, .06, 24), m.graphite, s * .404, .23).rotation.z = Math.PI / 2;
  }
  const bevel = { depth: .03, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 4, curveSegments: 16 };
  mesh(head, new ExtrudeGeometry(roundedRect(.6, .33, .14), bevel), m.titanium, 0, .235, .246);
  mesh(head, new ExtrudeGeometry(roundedRect(.565, .295, .125), bevel), m.screen, 0, .235, .262);
  const eyes = createEyes(m);
  eyes.root.position.set(0, .235, .31);
  head.add(eyes.root);

  const cheeks = [-1, 1].map((s) => {
    const c = mesh(head, new SphereGeometry(.036, 16, 10), m.glow, s * .205, .165, .31);
    c.scale.setScalar(.001);
    return c;
  });

  const ears = [-1, 1].map((s) => {
    const ear = createEar(m);
    ear.root.name = s < 0 ? 'earL' : 'earR';
    ear.root.position.set(s * .2, .525, -.03);
    head.add(ear.root);
    return ear;
  });

  /* arms live beside the body so the paws can hold an exact point; forearms telescope */
  const arms = [-1, 1].map((s) => {
    const shoulder = new Group();
    shoulder.position.set(s * .215, .37, .02);
    body.add(shoulder);
    const limb = (r: number, mat: Material) => mesh(root, new CylinderGeometry(r, r, 1, 14), mat);
    const paw = named(s < 0 ? 'pawL' : 'pawR');
    mesh(paw, new RoundedBoxGeometry(.15, .13, .14, 6, .062), m.ceramic);
    for (const [px, py, r] of [[0, -.014, .032], [-.038, .032, .015], [0, .042, .015], [.038, .032, .015]]) {
      mesh(paw, new SphereGeometry(r, 12, 10), m.pad, px, py, .068).scale.z = .4;
    }
    root.add(paw);
    return { side: s, shoulder, upper: limb(.038, m.graphite), fore: limb(.027, m.titanium), elbow: mesh(root, new SphereGeometry(.046, 16, 12), m.graphite), ball: mesh(shoulder, new SphereGeometry(.058, 18, 14), m.graphite), paw };
  });

  return { root, turn, body, head, feet, ears, eyes, arms, cheeks, materials: m };
}
export type Bunny = ReturnType<typeof createBunny>;
