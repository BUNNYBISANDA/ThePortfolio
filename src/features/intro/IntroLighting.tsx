'use client';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { applyStudio } from '@/experience/scenes/studio';

/** Dark product stage: soft key upper left, quiet fill, white rim, a little warm bounce from below. */
export function IntroLighting() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => applyStudio(gl, scene), [gl, scene]);
  return (
    <>
      <directionalLight position={[-500, 600, 700]} intensity={1.5} color="#fff6ee" />
      <directionalLight position={[600, 80, 400]} intensity={.3} color="#dfe6ff" />
      <directionalLight position={[300, 350, -500]} intensity={2.4} />
      <directionalLight position={[120, -600, 200]} intensity={.55} color="#ff4d24" />
    </>
  );
}
