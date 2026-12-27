'use client';
/* eslint-disable react-hooks/immutability -- imperative scene: camera and meshes are mutated per frame */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import type { PerspectiveCamera } from 'three';
import { applyPose } from '@/features/intro/bunny/BunnyRig';
import { createBunny } from '@/features/intro/bunny/RoboBunny';
import { IntroLighting } from '@/features/intro/IntroLighting';
import { fitPixels } from '@/features/intro/stage';
import type { Bun, Pointer } from '../behavior/behaviorController';
import { createWardrobe } from './accessories';
import { toPose } from './pose';

export type ModelProps = {
  bun: Bun; width: number; height: number; feet: number; unit: number; small: boolean; paused: boolean;
  sense: () => { pointer: Pointer; scrollDir: number };
};

function Rig({ bun, width, height, feet, unit, small, paused, sense }: ModelProps) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  const rig = useMemo(() => { const model = createBunny(); return { model, dress: createWardrobe(model) }; }, []);

  useEffect(() => { fitPixels(camera, width, height); invalidate(); }, [camera, width, height, invalidate]);

  // Draw only as often as the behaviour needs: smooth when moving, slow when asleep, never when hidden.
  useEffect(() => {
    if (paused) return;
    let raf = 0, last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const fps = bun.state === 'SLEEPING' ? 12 : bun.state === 'IDLE' ? (small ? 30 : 45) : 60;
      if (now - last >= 1000 / fps - 2) { last = now; invalidate(); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bun, paused, small, invalidate]);

  useFrame(() => {
    const now = performance.now() / 1000;
    const clock = rig.model.root.userData as { last?: number };
    const dt = Math.min(.1, now - (clock.last ?? now));
    clock.last = now;
    const { pointer, scrollDir } = sense();
    const { pose, spring, props } = bun.update(now, dt, pointer, scrollDir);
    const placed = toPose(pose, width / 2, feet, unit);
    // ducking goes behind the ledge it stands on, not down over the page
    if (pose.lift < -.02) placed.clip = feet + unit * .06;
    applyPose(rig.model, placed, spring, width, height);
    for (const cheek of rig.model.cheeks) cheek.scale.set(Math.max(.001, pose.cheeks), Math.max(.001, pose.cheeks) * .6, .3 * Math.max(.001, pose.cheeks));
    rig.dress(props, now, dt);
    if (document.documentElement.dataset.bun !== bun.state) document.documentElement.dataset.bun = bun.state;
  });

  return (
    <>
      <IntroLighting />
      <primitive object={rig.model.root} />
    </>
  );
}

export default function BunModel(props: ModelProps) {
  return (
    <Canvas frameloop="demand" dpr={props.small ? [1, 1.5] : [1, 2]} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
      <Rig {...props} />
    </Canvas>
  );
}
