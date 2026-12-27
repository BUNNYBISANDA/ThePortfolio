'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  BufferAttribute, BufferGeometry, CurvePath, EdgesGeometry, ExtrudeGeometry, Group, LineCurve3, EllipseCurve,
  PointLight, Shape, TubeGeometry, Vector3, Curve, MathUtils,
} from 'three';
import { applyStudio, brushed } from './studio';
import { GLStats } from './GLStats';

// Monogram grid (12 × 12, y down) → scene space (y up, centred).
const X = (x: number) => x - 6;
const Y = (y: number) => 6 - y;
const W = 1.5, H = W / 2, GAP = .09;

function bar(x0: number, y0: number, x1: number, y1: number) {
  const s = new Shape();
  s.moveTo(X(x0), Y(y0)); s.lineTo(X(x1), Y(y0)); s.lineTo(X(x1), Y(y1)); s.lineTo(X(x0), Y(y1)); s.closePath();
  return s;
}
function ring(cx: number, cy: number, r: number, a0: number, a1: number) {
  const s = new Shape();
  s.absarc(X(cx), Y(cy), r + H, a0, a1, false);
  s.absarc(X(cx), Y(cy), r - H, a1, a0, true);
  s.closePath();
  return s;
}

/** The eight machined parts, each with the direction it travels in the exploded view. */
const PARTS: { shape: () => Shape; dir: [number, number, number]; z?: number }[] = [
  { shape: () => bar(1 - H, -H, 1 + H, 12 + H), dir: [-3.2, 0, 1] },                  // stem
  { shape: () => bar(1 + H + GAP, -H, 4 - GAP, H), dir: [-.6, 3, 2.4] },              // top bar
  { shape: () => ring(4, 3, 3, -Math.PI / 2, Math.PI / 2), dir: [.8, 2, 4.4] },       // upper bowl
  { shape: () => bar(1 + H + GAP, 6 - H, 5 - GAP, 6 + H), dir: [-1, .3, 6] },         // waist
  { shape: () => ring(5, 9, 3, -Math.PI / 2, Math.PI / 2), dir: [.6, -1, 5] },        // lower bowl
  { shape: () => bar(11 - H, -H, 11 + H, 9 - GAP), dir: [3.2, 1.2, 1] },              // J stem
  { shape: () => ring(8, 9, 3, -Math.PI / 2, 0), dir: [2.8, -2.4, 2.6] },             // J hook
  { shape: () => bar(1 + H + GAP, 12 - H, 8 - GAP, 12 + H), dir: [-.4, -3, 2], z: .96 }, // baseline (inset to avoid z-fighting)
];
const JOINTS: [number, number][] = [[1, 0], [1, 6], [1, 12], [4, 0], [4, 6], [5, 6], [5, 12], [11, 0], [11, 9], [8, 12]];

function threadCurve(z: number) {
  const v = (x: number, y: number) => new Vector3(X(x), Y(y), z);
  const path = new CurvePath<Vector3>();
  const line = (a: Vector3, b: Vector3) => path.add(new LineCurve3(a, b));
  const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    const e = new EllipseCurve(X(cx), Y(cy), r, r, a0, a1, a1 < a0, 0);
    class A extends Curve<Vector3> { getPoint(t: number, out = new Vector3()) { const p = e.getPoint(t); return out.set(p.x, p.y, z); } }
    path.add(new A());
  };
  line(v(11, -9), v(11, 9));
  arc(8, 9, 3, 0, -Math.PI / 2);
  line(v(8, 12), v(1, 12));
  line(v(1, 12), v(1, 0));
  line(v(1, 0), v(4, 0));
  arc(4, 3, 3, Math.PI / 2, -Math.PI / 2);
  line(v(4, 6), v(1, 6));
  line(v(1, 6), v(5, 6));
  arc(5, 9, 3, Math.PI / 2, -Math.PI / 2);
  return path;
}

type Props = { progress: RefObject<number>; small: boolean; onReady: () => void };

function Sculpture({ progress, small, onReady }: Props) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  const root = useRef<Group>(null);
  const parts = useRef<(Group | null)[]>([]);
  const light = useRef<PointLight>(null);
  const t0 = useRef<number | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const ready = useRef(false);

  const assets = useMemo(() => {
    const geos = PARTS.map((p) => {
      const g = new ExtrudeGeometry(p.shape(), { depth: 1.15, bevelEnabled: true, bevelThickness: .09, bevelSize: .07, bevelOffset: -.07, bevelSegments: 2, curveSegments: small ? 24 : 48 });
      g.translate(0, 0, -.575);
      g.scale(1, 1, p.z ?? 1);
      return g;
    });
    const edges = geos.map((g) => new EdgesGeometry(g, 30));
    const tube = new TubeGeometry(threadCurve(.86), small ? 380 : 700, .055, 8);
    // particles: scattered start → precise lattice behind the object
    const cols = small ? 24 : 42, rows = small ? 26 : 30, n = cols * rows;
    const from = new Float32Array(n * 3), to = new Float32Array(n * 3);
    let seed = 11;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      to.set([(i % cols - (cols - 1) / 2) * .9, (Math.floor(i / cols) - (rows - 1) / 2) * .9, -3.4], i * 3);
      from.set([(rnd() - .5) * 44, (rnd() - .5) * 32, (rnd() - .5) * 16 - 3], i * 3);
    }
    const dust = new BufferGeometry();
    dust.setAttribute('position', new BufferAttribute(from.slice(), 3));
    const leaders = new BufferGeometry();
    leaders.setAttribute('position', new BufferAttribute(new Float32Array(PARTS.length * 6), 3));
    const centres = geos.map((g) => { g.computeBoundingBox(); return g.boundingBox!.getCenter(new Vector3()); });
    return { geos, edges, tube, from, to, dust, leaders, centres, rough: brushed() };
  }, [small]);

  useEffect(() => applyStudio(gl, scene), [gl, scene]);
  useEffect(() => () => {
    [...assets.geos, ...assets.edges, assets.tube, assets.dust, assets.leaders].forEach((g) => g.dispose());
    assets.rough.dispose();
  }, [assets]);
  useEffect(() => {
    const move = (e: PointerEvent) => { pointer.current = { x: e.clientX / innerWidth * 2 - 1, y: e.clientY / innerHeight * 2 - 1 }; };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  // Phones draw on demand: during the intro, then only while scrolling.
  useEffect(() => {
    if (!small) return;
    const wake = () => invalidate();
    window.addEventListener('scroll', wake, { passive: true });
    return () => window.removeEventListener('scroll', wake);
  }, [small, invalidate]);

  useFrame((state, delta) => {
    const now = state.clock.elapsedTime;
    t0.current ??= now;
    const intro = Math.min(1, (now - t0.current) / 2.4);
    const eased = 1 - Math.pow(1 - intro, 4);
    const p = progress.current ?? 0;
    const explode = MathUtils.smoothstep(p, .04, .8);

    const pos = assets.dust.getAttribute('position') as BufferAttribute;
    if (intro < 1 || !ready.current) {
      const a = pos.array as Float32Array;
      for (let i = 0; i < a.length; i++) a[i] = assets.from[i] + (assets.to[i] - assets.from[i]) * eased;
      pos.needsUpdate = true;
    }
    assets.tube.setDrawRange(0, Math.floor(assets.tube.index!.count * MathUtils.smoothstep(intro, .25, 1) / 3) * 3);

    const lead = assets.leaders.getAttribute('position') as BufferAttribute;
    PARTS.forEach((part, i) => {
      const g = parts.current[i];
      if (!g) return;
      const [dx, dy, dz] = part.dir;
      const settle = (1 - eased) * 1.6;
      g.position.set(dx * (explode * .9 + settle * .5), dy * (explode * .9 + settle * .5), dz * (explode + settle * .4));
      const c = assets.centres[i];
      lead.setXYZ(i * 2, c.x, c.y, 0);
      lead.setXYZ(i * 2 + 1, c.x + g.position.x, c.y + g.position.y, g.position.z);
    });
    lead.needsUpdate = true;

    const r = root.current!;
    const k = 1 - Math.pow(.001, Math.min(delta, .1));
    r.rotation.y += (-.42 + pointer.current.x * .2 + explode * -.45 + Math.sin(now * .35) * .025 - r.rotation.y) * k;
    r.rotation.x += (.13 + pointer.current.y * .1 + explode * .24 - r.rotation.x) * k;
    light.current!.position.set(pointer.current.x * 12, -pointer.current.y * 9, 9);
    if (small && (intro < 1 || Math.abs(-.42 + explode * -.45 - r.rotation.y) > .03)) invalidate();
    if (!ready.current) { ready.current = true; onReady(); }
  });

  return (
    <>
      <ambientLight intensity={.15} />
      <directionalLight position={[-8, 10, 6]} intensity={1.6} />
      <directionalLight position={[9, -4, -2]} intensity={1.1} color="#ff4d24" />
      <pointLight ref={light} intensity={90} distance={40} color="#faf9f6" />
      <group ref={root}>
        <points geometry={assets.dust}><pointsMaterial size={small ? .1 : .095} color="#a3a19c" transparent opacity={.7} sizeAttenuation /></points>
        <lineSegments geometry={assets.leaders}><lineBasicMaterial color="#898989" transparent opacity={.55} /></lineSegments>
        {assets.geos.map((g, i) => (
          <group key={i} ref={(el) => { parts.current[i] = el; }}>
            <mesh geometry={g}>
              <meshStandardMaterial color="#c9c6bf" metalness={1} roughness={.55} roughnessMap={assets.rough} envMapIntensity={.95} />
            </mesh>
            <lineSegments geometry={assets.edges[i]}><lineBasicMaterial color="#faf9f6" transparent opacity={.28} /></lineSegments>
          </group>
        ))}
        {JOINTS.map(([x, y], i) => (
          <mesh key={i} position={[X(x), Y(y), .7]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[.2, .2, .14, 20]} />
            <meshStandardMaterial color="#3a3a3a" metalness={1} roughness={.3} />
          </mesh>
        ))}
        <mesh geometry={assets.tube}><meshBasicMaterial color="#ff4d24" toneMapped={false} /></mesh>
      </group>
      <GLStats name="Monogram, 8 parts" />
    </>
  );
}

export default function MonogramScene({ active, ...props }: Props & { active: boolean }) {
  return (
    <Canvas frameloop={active ? (props.small ? 'demand' : 'always') : 'never'} dpr={[1, props.small ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 34], fov: 28 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
      <Sculpture {...props} />
    </Canvas>
  );
}
