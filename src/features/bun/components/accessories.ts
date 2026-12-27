import { BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, type BufferGeometry, type Material, type Object3D } from 'three';
import type { Bunny } from '@/features/intro/bunny/RoboBunny';
import type { Prop } from '../types';

const std = (color: string, rough = .6, metal = 0) => new MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: DoubleSide });
const lit = (color: string) => new MeshBasicMaterial({ color, toneMapped: false, side: DoubleSide });
const mats = { accent: std('#ff4d24', .5), soft: std('#ffbca8', .7), white: std('#f5f3ef', .5), graphite: std('#252528', .45, .5), titanium: std('#a9a9ae', .3, .9), card: std('#a8845c', .85), green: std('#3f6b3a', .7), gold: std('#e0b23c', .3, .9), glow: lit('#ff4d24'), pale: lit('#f2f0eb') };

function add(g: Group, geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0) {
  const m = new Mesh(geo, mat);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
const rod = (r: number, len: number) => new CylinderGeometry(r, r, len, 12);
const ring = (r: number, t: number, arc = Math.PI * 2) => new TorusGeometry(r, t, 8, 40, arc);

/** A racket with its grip at the origin, pointing up. Head centre sits RACKET units away. */
export const RACKET = .62;
export function racket() {
  const g = new Group();
  add(g, rod(.026, .2), mats.accent, 0, .02);
  add(g, rod(.011, .3), mats.titanium, 0, .26);
  const head = add(g, ring(.19, .016), mats.white, 0, RACKET);
  head.scale.y = 1.2;
  for (let i = -3; i <= 3; i++) {
    const w = Math.sqrt(1 - (i / 4) ** 2);
    add(g, box(.003, .44 * w, .003), mats.glow, i * .046, RACKET);
    add(g, box(.36 * w, .003, .003), mats.glow, 0, RACKET + i * .056);
  }
  return g;
}

/** Each prop is built the first time it is needed, and says where it hangs on the character. */
const BUILD: Record<Prop, (bun: Bunny) => [Group, Object3D]> = {
  apron: (b) => { const g = new Group(); add(g, box(.36, .24, .012), mats.graphite, 0, .25, .192); add(g, box(.38, .022, .014), mats.accent, 0, .37, .192); add(g, box(.13, .08, .014), mats.accent, 0, .2, .2); return [g, b.body]; },
  comb: (b) => { const g = new Group(); add(g, box(.24, .045, .02), mats.graphite, 0, .03, 0); for (let i = 0; i < 9; i++) add(g, box(.01, .065, .014), mats.graphite, -.1 + i * .025, -.02, 0); return [g, b.arms[1].paw]; },
  glasses: (b) => { const g = new Group(); for (const s of [-1, 1]) add(g, ring(.092, .012), mats.titanium, s * .128, .235, .345); add(g, box(.07, .012, .012), mats.titanium, 0, .25, .345); return [g, b.head]; },
  book: (b) => { const g = new Group(); for (const s of [-1, 1]) { const page = add(g, box(.24, .2, .02), mats.white, s * .12, .28, .5); page.rotation.y = -s * .4; add(g, box(.25, .22, .012), mats.accent, s * .123, .28, .475).rotation.y = -s * .4; } add(g, box(.08, .024, .006), mats.glow, -.11, .31, .535); add(g, box(.024, .08, .006), mats.glow, -.11, .31, .535); return [g, b.body]; },
  box: (b) => { const g = new Group(); add(g, box(.4, .28, .26), mats.card, 0, 0, 0); add(g, box(.07, .285, .265), mats.soft, 0, 0, 0); g.userData.follow = true; return [g, b.root]; },
  helmet: (b) => { const g = new Group(); add(g, new SphereGeometry(.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mats.accent, 0, .49, 0).scale.set(1.12, .6, 1.05); add(g, rod(.37, .03), mats.accent, 0, .49, 0); return [g, b.head]; },
  diagram: (b) => { const g = new Group(); [.16, .3, .22, .38].forEach((h, i) => add(g, box(.07, h, .02), i === 3 ? mats.glow : mats.titanium, .62 + i * .11, h / 2 + .02, 0)); add(g, box(.5, .012, .012), mats.pale, .78, 0, 0); return [g, b.root]; },
  scan: (b) => { const g = new Group(); const line = add(g, box(.5, .014, .004), mats.glow, 0, .235, .335); line.userData.sweep = true; return [g, b.head]; },
  racket: (b) => { const g = racket(); g.rotation.z = -.5; return [g, b.arms[1].paw]; },
  headband: (b) => { const g = new Group(); const band = add(g, ring(.385, .026), mats.accent, 0, .43, 0); band.rotation.x = Math.PI / 2; band.scale.set(1.06, .82, 1.6); return [g, b.head]; },
  envelope: (b) => { const g = new Group(); add(g, box(.4, .27, .03), mats.soft); const flap = new Shape(); flap.moveTo(-.2, .135).lineTo(.2, .135).lineTo(0, -.02); add(g, new ShapeGeometry(flap), mats.white, 0, 0, .018); add(g, new CircleGeometry(.028, 20), mats.glow, 0, -.01, .022); g.userData.follow = true; return [g, b.root]; },
  wrench: (b) => { const g = new Group(); add(g, rod(.022, .28), mats.titanium, 0, .1, 0); add(g, ring(.062, .024, Math.PI * 1.45), mats.titanium, 0, .28, 0).rotation.z = Math.PI * .78; g.rotation.z = -.5; return [g, b.arms[1].paw]; },
  airplane: (b) => { const g = new Group(); const wing = new Shape(); wing.moveTo(.2, 0).lineTo(-.14, .11).lineTo(-.07, 0); add(g, new ShapeGeometry(wing), mats.soft); add(g, new ShapeGeometry(wing), mats.accent).scale.y = -.7; g.userData.fly = true; return [g, b.root]; },
  carrot: (b) => { const g = new Group(); add(g, new ConeGeometry(.08, .3, 20), mats.accent).rotation.z = Math.PI; for (const s of [-1, 0, 1]) add(g, rod(.012, .13), mats.green, s * .035, .2, 0).rotation.z = -s * .5; g.userData.follow = true; return [g, b.root]; },
  zzz: (b) => { const g = new Group(); [[0, 0, .09], [.13, .16, .065], [.22, .28, .045]].forEach(([x, y, s]) => { const z = new Group(); add(z, box(s, s * .18, .01), mats.pale, 0, s / 2); add(z, box(s * 1.2, s * .18, .01), mats.pale).rotation.z = .75; add(z, box(s, s * .18, .01), mats.pale, 0, -s / 2); z.position.set(.52 + x, 1 + y, .2); g.add(z); }); g.userData.drift = true; return [g, b.root]; },
  puff: (b) => { const g = new Group(); [[0, 0], [.09, .05], [.11, -.06], [.19, 0]].forEach(([x, y]) => add(g, new SphereGeometry(.024, 10, 8), mats.glow, x + .1, y, 0)); g.position.set(0, .14, .4); g.userData.burst = true; return [g, b.head]; },
};

/** Shows, hides and animates whatever the current behaviour asks for. */
export function createWardrobe(bun: Bunny) {
  const items = new Map<Prop, { g: Group; since: number; scale: number }>();
  return function dress(wanted: Prop[], t: number, dt: number) {
    for (const name of wanted) {
      if (items.has(name)) continue;
      const [g, parent] = BUILD[name](bun);
      g.userData.home = g.position.clone();
      parent.add(g);
      items.set(name, { g, since: t, scale: 0 });
    }
    for (const [name, item] of items) {
      const on = wanted.includes(name), g = item.g, age = t - item.since;
      item.scale += ((on ? 1 : 0) - item.scale) * (1 - Math.exp(-14 * dt));
      g.visible = item.scale > .03;
      g.scale.setScalar(item.scale);
      if (!g.visible) { if (!on) { g.removeFromParent(); items.delete(name); } continue; }
      const home = g.userData.home;
      if (g.userData.follow) {
        const [l, r] = bun.arms;
        g.position.copy(l.paw.position).add(r.paw.position).multiplyScalar(.5);
        g.position.z += .04;
      }
      if (g.userData.drift) g.position.y = home.y + (age % 2.4) * .08;
      if (g.userData.burst) { g.position.x = home.x + age * .5; g.scale.setScalar(Math.max(0, 1 - age * 1.6)); }
      if (g.userData.fly) { g.position.set(.3 + age * .9, .5 + age * .5 + Math.sin(age * 7) * .05, .4); g.rotation.z = .45 + Math.sin(age * 7) * .1; }
      g.children.forEach((c) => { if (c.userData.sweep) c.position.y = .235 + Math.sin(age * 5) * .12; });
    }
  };
}
