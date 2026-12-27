'use client';
import { useState } from 'react';
import { useInView } from '@/lib/hooks';

/** Real branches of the platform's category tree (from its seed migration). */
type Node = { id: string; label: string; children?: Node[] };
const TREE: Node = { id: 'surgery', label: 'Surgery', children: [
  { id: 'lc', label: 'Long cases', children: [
    { id: 'dysphagia', label: 'Dysphagia' }, { id: 'dyspepsia', label: 'Dyspepsia' }, { id: 'jaundice', label: 'Obstructive jaundice' },
    { id: 'pr', label: 'PR bleeding' }, { id: 'thyroid-lump', label: 'Thyroid lump' }, { id: 'breast-lump', label: 'Breast lump' } ] },
  { id: 'sc', label: 'Short cases', children: [
    { id: 'lumps', label: 'Lumps' }, { id: 'ulcers', label: 'Ulcers' }, { id: 'hernia', label: 'Hernia' },
    { id: 'thorax', label: 'Thorax' }, { id: 'head-neck', label: 'Head & neck' }, { id: 'nerve', label: 'Nerve palsies' } ] },
] };

export function KnowledgeGraph() {
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -25% 0px', true);
  const [branch, setBranch] = useState('lc');
  const current = TREE.children!.find((c) => c.id === branch)!;
  const leaves = current.children!;
  const y = (i: number) => 34 + i * 62;
  const branchY = [y(1), y(4)];
  const rootY = (y(0) + y(5)) / 2;

  return (
    <div ref={ref} className="graph" data-in={inView || undefined} data-part="Knowledge graph">
      <svg viewBox="0 0 640 380" className="graph-lines" aria-hidden="true">
        {TREE.children!.map((c, i) => (
          <path key={c.id} pathLength={1} className="g-edge g-l1" data-on={c.id === branch || undefined}
            d={`M122 ${rootY} C 170 ${rootY}, 170 ${branchY[i]}, 214 ${branchY[i]}`} />
        ))}
        {leaves.map((l, i) => (
          <path key={branch + l.id} pathLength={1} className="g-edge g-l2" style={{ '--i': i } as React.CSSProperties}
            d={`M338 ${branchY[branch === 'lc' ? 0 : 1]} C 390 ${branchY[branch === 'lc' ? 0 : 1]}, 390 ${y(i)}, 440 ${y(i)}`} />
        ))}
      </svg>
      <span className="g-node g-root" style={{ left: '1%', top: `${(rootY / 380) * 100}%` }}>{TREE.label}</span>
      {TREE.children!.map((c, i) => (
        <button key={c.id} className="g-node g-branch" aria-pressed={c.id === branch} style={{ left: '33.5%', top: `${(branchY[i] / 380) * 100}%` }} onClick={() => setBranch(c.id)}>
          {c.label}
        </button>
      ))}
      <ul aria-label={`Topics in ${current.label}`}>
        {leaves.map((l, i) => (
          <li key={branch + l.id} className="g-node g-leaf" style={{ left: '68.8%', top: `${(y(i) / 380) * 100}%`, '--i': i } as React.CSSProperties}>{l.label}</li>
        ))}
      </ul>
    </div>
  );
}
