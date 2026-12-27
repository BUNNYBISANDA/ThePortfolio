'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect } from 'react';

type W = Window & { __gl?: { calls: number; triangles: number; dpr: number; name: string } };

/** Publishes real renderer statistics for the developer view. */
export function GLStats({ name }: { name: string }) {
  const gl = useThree((s) => s.gl);
  useFrame(() => { (window as W).__gl = { calls: gl.info.render.calls, triangles: gl.info.render.triangles, dpr: gl.getPixelRatio(), name }; });
  useEffect(() => () => { delete (window as W).__gl; }, []);
  return null;
}
