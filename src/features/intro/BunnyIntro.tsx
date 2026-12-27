'use client';
/* eslint-disable react-hooks/immutability -- this scene is driven imperatively: renderer, camera and meshes are mutated per frame, never React state */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, type PerspectiveCamera } from 'three';
import { createAnimator } from './BunnyAnimator';
import { applyPose } from './bunny/BunnyRig';
import { createBunny } from './bunny/RoboBunny';
import { CUES, SPEED, T } from './config';
import { IntroLighting } from './IntroLighting';
import type { Layout } from './layout';
import { createDot } from './SignatureDot';
import { fitPixels } from './stage';
import { createTypography } from './typography';
import { playCue } from './sound';

export type IntroProps = {
  layout: Layout; type: HTMLElement; backdrop: HTMLElement; low: boolean; debug: boolean;
  onReady: () => void; onDone: () => void; onPerch: () => void;
};

function contactShadow() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,.75)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false }));
}

function Stage({ layout: L, type, backdrop, debug, onReady, onDone, onPerch }: IntroProps) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const rig = useMemo(() => ({ bun: createBunny(), dot: createDot(), shadow: contactShadow() }), []);
  const show = useRef<{ animator: ReturnType<typeof createAnimator>; type: ReturnType<typeof createTypography> } | null>(null);
  const clock = useRef({ t: 0, frames: 0, cue: 0, hold: false, done: false });

  useEffect(() => {
    show.current = { animator: createAnimator(L), type: createTypography(type, L) };
    gl.localClippingEnabled = true;
    fitPixels(camera, L.vw, L.vh);
    if (debug) {
      (window as unknown as { __intro: object }).__intro = {
        seek: (t: number) => { clock.current.hold = true; clock.current.t = t; },
        duration: T.end,
        exportGLB: async () => {
          const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
          const fresh = createBunny();
          const { basePose } = await import('./pose');
          applyPose(fresh, { ...basePose, y: 0, unit: 1, yaw: 0 }, { lz: 0, lx: 0, rz: 0, rx: 0 }, 0, 0);
          const bin = (await new GLTFExporter().parseAsync(fresh.root, { binary: true })) as ArrayBuffer;
          return Array.from(new Uint8Array(bin));
        },
      };
    }
  }, [L, type, gl, camera, debug]);

  useFrame((_, delta) => {
    const s = show.current, c = clock.current;
    if (!s || c.done) return;
    // two warm-up frames compile the shaders before the clock starts
    if (c.frames++ < 2) { if (c.frames === 2) { gl.compile(scene, camera); onReady(); } }
    else if (!c.hold) c.t += Math.min(delta, 1 / 20) * SPEED;
    const { pose: p, spring } = s.animator.sample(c.t);

    applyPose(rig.bun, p, spring, L.vw, L.vh);
    s.type(p);
    rig.dot.visible = p.dot > 0;
    rig.dot.position.set(p.dx - L.vw / 2, L.vh / 2 - p.dy, L.unit * p.hz * .95);
    rig.dot.scale.setScalar(s.animator.dotR * p.dsize);

    // contact shadow only while there is something under the feet
    const floors = [L.surface, L.surface - L.lh - L.cap, L.surface - L.cap];
    const gap = Math.min(...floors.map((f) => Math.abs(f - p.y)));
    const near = Math.max(0, 1 - gap / (p.unit * .5)) * (p.move > .05 ? 0 : 1);
    rig.shadow.visible = near > .01 && p.y < L.surface + 2;
    rig.shadow.position.set(p.x - L.vw / 2, L.vh / 2 - p.y, -p.unit * .2);
    rig.shadow.scale.set(p.unit * 1.15, p.unit * .2 * near, 1);
    (rig.shadow.material as MeshBasicMaterial).opacity = near;

    // the backdrop parts from the surface line
    if (p.open > 0) {
      const y = L.hero.base2;
      backdrop.style.clipPath = `polygon(0 0, 100% 0, 100% ${y * (1 - p.open)}px, 0 ${y * (1 - p.open)}px, 0 ${y + (L.vh - y) * p.open}px, 100% ${y + (L.vh - y) * p.open}px, 100% 100%, 0 100%)`;
    } else backdrop.style.clipPath = 'none';
    backdrop.parentElement!.style.setProperty('--line', String(1 - p.move));
    backdrop.style.setProperty('--surface', `${L.surface}px`);

    while (c.cue < CUES.length && CUES[c.cue][0] <= c.t) playCue(CUES[c.cue++][1]);
    if (c.t >= T.open) onPerch();
    if (c.t >= T.end && !c.hold) { c.done = true; onDone(); }
  });

  return (
    <>
      <IntroLighting />
      <primitive object={rig.shadow} />
      <primitive object={rig.bun.root} />
      <primitive object={rig.dot} />
    </>
  );
}

export default function BunnyIntro(props: IntroProps) {
  return (
    <Canvas className="intro-canvas" dpr={props.low ? 1 : [1, 1.75]} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} camera={{ position: [0, 0, 2000] }}>
      <Stage {...props} />
    </Canvas>
  );
}
