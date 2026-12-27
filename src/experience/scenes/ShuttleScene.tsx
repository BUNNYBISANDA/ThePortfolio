'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { BufferGeometry, DoubleSide, Group, LatheGeometry, MathUtils, Quaternion, Shape, ShapeGeometry, TorusGeometry, CylinderGeometry, Vector2, Vector3 } from 'three';
import { applyStudio } from './studio';
import { GLStats } from './GLStats';

const N = 16;
const UP = new Vector3(0, 1, 0);

/** One goose feather: a narrow rachis widening into a rounded vane. */
function vane() {
  const s = new Shape();
  s.moveTo(-.05, 1.25);
  s.bezierCurveTo(-.34, 1.8, -.5, 2.6, -.46, 2.95);
  s.quadraticCurveTo(-.36, 3.35, 0, 3.4);
  s.quadraticCurveTo(.36, 3.35, .46, 2.95);
  s.bezierCurveTo(.5, 2.6, .34, 1.8, .05, 1.25);
  s.closePath();
  const g = new ShapeGeometry(s, 16);
  // cup each vane slightly, as real feathers are
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) * p.getX(i) * .55);
  g.computeVertexNormals();
  return g;
}

function Shuttle({ exploded, dragRef }: { exploded: boolean; dragRef: RefObject<number> }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const root = useRef<Group>(null);
  const feathers = useRef<(Group | null)[]>([]);
  const cork = useRef<Group>(null);
  const low = useRef<Group>(null);
  const high = useRef<Group>(null);
  const spin = useRef(0);
  const k = useRef(0);

  const geo = useMemo<Record<string, BufferGeometry>>(() => {
    const dome = [new Vector2(0, -1)];
    for (let i = 1; i <= 14; i++) { const a = -Math.PI / 2 + (i / 14) * (Math.PI / 2); dome.push(new Vector2(Math.cos(a) * .72, Math.sin(a))); }
    dome.push(new Vector2(.72, .5), new Vector2(.66, .56), new Vector2(0, .56));
    return {
      cork: new LatheGeometry(dome, 48),
      band: new CylinderGeometry(.732, .732, .22, 48, 1, true),
      vane: vane(),
      quill: new CylinderGeometry(.014, .035, 2.95, 6).translate(0, 1.475, 0),
      low: new TorusGeometry(.93, .028, 8, 80),
      high: new TorusGeometry(1.2, .022, 8, 80),
    };
  }, []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  useEffect(() => applyStudio(gl, scene), [gl, scene]);

  // feather axes: from a ring on the cork outwards into the skirt
  const axes = useMemo(() => Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const base = new Vector3(Math.cos(a) * .56, .45, Math.sin(a) * .56);
    const dir = new Vector3(Math.cos(a) * .4, 1, Math.sin(a) * .4).normalize();
    const q = new Quaternion().setFromUnitVectors(UP, dir);
    q.multiply(new Quaternion().setFromAxisAngle(UP, -a + Math.PI / 2 + .12));
    return { base, q, out: new Vector3(Math.cos(a), 0, Math.sin(a)) };
  }), []);

  useFrame((state, delta) => {
    const d = Math.min(delta, .05);
    k.current = MathUtils.damp(k.current, exploded ? 1 : 0, 3.2, d);
    const e = k.current;
    spin.current += d * .32 + dragRef.current;
    dragRef.current *= .92;
    const r = root.current!;
    r.rotation.set(0, 0, 0);
    r.rotateZ(.72 + Math.sin(state.clock.elapsedTime * .5) * .03);
    r.rotateY(spin.current);
    r.position.y = -.2;
    r.scale.setScalar(1 - e * .26);
    feathers.current.forEach((f, i) => f?.position.copy(axes[i].base).addScaledVector(axes[i].out, e * .9).setY(axes[i].base.y + e * .4 + (i % 2) * e * .3));
    cork.current!.position.y = -e * 1.35;
    low.current!.position.y = 1.55 + e * 2.75;
    high.current!.position.y = 2.2 + e * 2.9;
  });

  return (
    <>
      <ambientLight intensity={.5} />
      <directionalLight position={[4, 6, 6]} intensity={2.2} />
      <directionalLight position={[-6, -2, -3]} intensity={.8} color="#ff4d24" />
      <group ref={root}>
        <group position={[0, -1.6, 0]}>
          <group ref={cork}>
            <mesh geometry={geo.cork}><meshStandardMaterial color="#e9e3d5" roughness={.75} /></mesh>
            <mesh geometry={geo.band} position={[0, .33, 0]}><meshStandardMaterial color="#111111" roughness={.4} side={DoubleSide} /></mesh>
          </group>
          {axes.map((a, i) => (
            <group key={i} ref={(el) => { feathers.current[i] = el; }} quaternion={a.q}>
              <mesh geometry={geo.quill}><meshStandardMaterial color="#cfc8b8" roughness={.5} /></mesh>
              <mesh geometry={geo.vane}><meshStandardMaterial color="#fbfaf6" roughness={.85} side={DoubleSide} /></mesh>
            </group>
          ))}
          <group ref={low}><mesh geometry={geo.low} rotation={[Math.PI / 2, 0, 0]}><meshStandardMaterial color="#ff4d24" roughness={.6} /></mesh></group>
          <group ref={high}><mesh geometry={geo.high} rotation={[Math.PI / 2, 0, 0]}><meshStandardMaterial color="#ff4d24" roughness={.6} /></mesh></group>
        </group>
      </group>
      <GLStats name="Shuttlecock, 16 feathers" />
    </>
  );
}

export default function ShuttleScene({ exploded, dragRef, active }: { exploded: boolean; dragRef: RefObject<number>; active: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 19], fov: 30 }} gl={{ antialias: true, alpha: true }}>
      <Shuttle exploded={exploded} dragRef={dragRef} />
    </Canvas>
  );
}
