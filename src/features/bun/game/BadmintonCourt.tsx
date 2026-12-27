'use client';
/* eslint-disable react-hooks/immutability -- imperative scene: camera and meshes are mutated per frame */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { BoxGeometry, ConeGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, TorusGeometry, type PerspectiveCamera } from 'three';
import { applyPose } from '@/features/intro/bunny/BunnyRig';
import { createBunny } from '@/features/intro/bunny/RoboBunny';
import { IntroLighting } from '@/features/intro/IntroLighting';
import { fitPixels } from '@/features/intro/stage';
import { playCue } from '@/features/intro/sound';
import { createWardrobe, racket, RACKET } from '../components/accessories';
import { toPose } from '../components/pose';
import { createEarSpring } from '../physics/earSpring';
import type { Game } from './GameController';

/** Cork toward +x, sixteen feathers trailing behind. Unit length. */
function shuttleMesh() {
  const g = new Group(), body = new Group();
  const white = new MeshStandardMaterial({ color: '#faf9f6', roughness: .6, side: DoubleSide });
  const cork = new Mesh(new SphereGeometry(.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), white);
  cork.rotation.z = -Math.PI / 2;
  cork.position.x = .24;
  const band = new Mesh(new TorusGeometry(.2, .045, 8, 32), new MeshBasicMaterial({ color: '#ff4d24', toneMapped: false }));
  band.rotation.y = Math.PI / 2;
  band.position.x = .22;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const f = new Mesh(new ConeGeometry(.085, .72, 4), white);
    f.scale.z = .16;
    f.rotation.z = -Math.PI / 2;
    f.position.set(-.14, Math.cos(a) * .24, Math.sin(a) * .24);
    f.lookAt(f.position);
    f.rotation.set(a, 0, -Math.PI / 2 + Math.cos(a) * .24);
    body.add(f);
  }
  body.add(cork, band);
  g.add(body);
  return { g, body };
}

function Scene({ game }: { game: Game }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const c = game.court;
  const rig = useMemo(() => {
    const model = createBunny(), shuttle = shuttleMesh(), mine = racket(), theirs = racket(), trophy = shuttleMesh();
    const line = new MeshBasicMaterial({ color: '#4a4a4a' });
    const court = new Group();
    const bar = (w: number, h: number, x: number, y: number, mat = line) => { const m = new Mesh(new BoxGeometry(w, h, 1), mat); m.position.set(x - c.w / 2, c.h / 2 - y, -c.unit * .6); court.add(m); };
    bar(c.w * .94, 2, c.w / 2, c.floor + 1);
    for (const x of [.03, .18, .82, .97]) bar(2, 10, c.w * x, c.floor + 6);
    bar(2, c.floor - c.netTop, c.net, (c.floor + c.netTop) / 2);
    bar(14, 3, c.net, c.netTop, new MeshBasicMaterial({ color: '#f2f0eb' }));
    trophy.g.traverse((o) => { if (o instanceof Mesh) o.material = new MeshStandardMaterial({ color: '#e0b23c', metalness: .9, roughness: .28, side: DoubleSide }); });
    return { model, dress: createWardrobe(model), ears: createEarSpring(), shuttle, mine, theirs, court, trophy, last: { rally: 0, me: false, bun: false } };
  }, [c]);

  useEffect(() => { fitPixels(camera, c.w, c.h); }, [camera, c]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const { pose, props } = game.update(dt);
    const b = game.bun;
    const spring = rig.ears.step(-b.x / c.unit * -1, pose.lift - pose.squash * .6, dt);
    applyPose(rig.model, toPose(pose, b.x, c.floor, c.unit), spring, c.w, c.h);
    rig.dress(props, performance.now() / 1000, dt);
    const world = (x: number, y: number, z = 0) => [x - c.w / 2, c.h / 2 - y, z] as const;

    // BUN's racket turns with the paw
    const paw = rig.model.arms[1].paw.position;
    rig.theirs.position.set(rig.model.root.position.x + paw.x * c.unit, rig.model.root.position.y + paw.y * c.unit, c.unit * .45);
    rig.theirs.rotation.z = game.racketAngle('bun');
    rig.theirs.scale.setScalar(c.unit * 1.15);
    rig.theirs.visible = props.length > 0 && b.moodName !== 'trophy';

    const a = game.racketAngle('me'), len = RACKET * c.unit;
    rig.mine.visible = game.mode === 'play' || game.mode === 'over';
    rig.mine.position.set(...world(game.racket.x + Math.sin(a) * len, game.racket.y + Math.cos(a) * len, 10));
    rig.mine.rotation.z = a;
    rig.mine.scale.setScalar(c.unit);

    const s = game.shuttle;
    rig.shuttle.g.position.set(...world(s.x, s.y, c.unit * .5));
    rig.shuttle.g.rotation.z = -s.angle;
    rig.shuttle.g.scale.setScalar(c.unit * .34);
    rig.shuttle.body.rotation.x = s.roll;

    rig.trophy.g.visible = b.moodName === 'trophy' && b.mood > 0;
    rig.trophy.g.position.set(...world(b.x - c.unit * .2, c.floor - c.unit * .62, c.unit * .6));
    rig.trophy.g.rotation.z = -Math.PI / 2;
    rig.trophy.g.scale.setScalar(c.unit * .45);

    // a small click at every impact
    if ((game.bun.swing && !rig.last.bun) || (game.rally > rig.last.rally)) playCue('tap');
    rig.last = { rally: game.rally, me: !!game.racket.swing, bun: !!game.bun.swing };
  });

  return (
    <>
      <IntroLighting />
      <primitive object={rig.court} />
      <primitive object={rig.model.root} />
      <primitive object={rig.theirs} />
      <primitive object={rig.mine} />
      <primitive object={rig.shuttle.g} />
      <primitive object={rig.trophy.g} />
    </>
  );
}

export default function BadmintonCourt({ game }: { game: Game }) {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
      <Scene game={game} />
    </Canvas>
  );
}
