'use client';
import { useEffect, useRef, useState } from 'react';

/** Optional rally: keep the shuttle up with the pointer (or Space / arrow keys). Shuttles are all drag. */
function Court({ onScore }: { onScore: (n: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d')!;
    const dpr = Math.min(devicePixelRatio, 2);
    const w = c.clientWidth, h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr; g.scale(dpr, dpr);
    const s = { x: w / 2, y: h * .25, vx: 30, vy: 0 };
    const r = { x: w / 2, y: h - 50 };
    let prev = performance.now(), raf = 0, rally = 0, cool = 0;
    const ptr = (e: PointerEvent) => { const b = c.getBoundingClientRect(); r.x = e.clientX - b.left; r.y = Math.max(h * .45, e.clientY - b.top); };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') r.x -= 40; else if (e.key === 'ArrowRight') r.x += 40; else return;
      e.preventDefault();
    };
    c.addEventListener('pointermove', ptr); c.addEventListener('pointerdown', ptr); c.addEventListener('keydown', key);
    const loop = (now: number) => {
      const dt = Math.min(.033, (now - prev) / 1000); prev = now; cool -= dt;
      const speed = Math.hypot(s.vx, s.vy);
      s.vx -= s.vx * speed * .0028 * dt; s.vy += (620 - s.vy * speed * .0028) * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 12 || s.x > w - 12) { s.vx *= -.7; s.x = Math.max(12, Math.min(w - 12, s.x)); }
      if (cool <= 0 && s.vy > 0 && Math.abs(s.x - r.x) < 48 && s.y > r.y - 16 && s.y < r.y + 20) {
        s.vy = -Math.min(760, 500 + Math.max(0, s.y - r.y) * 10); s.vx = (s.x - r.x) * 6 + (Math.random() - .5) * 80; cool = .25; onScore(++rally);
      }
      if (s.y > h + 30) { Object.assign(s, { x: w / 2, y: h * .2, vx: (Math.random() - .5) * 90, vy: 0 }); rally = 0; onScore(0); }
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#f2f0eb33'; g.lineWidth = 1; g.strokeRect(10, 10, w - 20, h - 20);
      g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, h - 10); g.stroke();
      // racket
      g.strokeStyle = '#f2f0eb'; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y, 46, 14, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#ff4d24'; g.lineWidth = .8;
      for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(r.x + i * 9, r.y - 11); g.lineTo(r.x + i * 9, r.y + 11); g.stroke(); }
      // shuttle: cork leads, feathers trail
      g.save(); g.translate(s.x, s.y); g.rotate(Math.atan2(s.vy, s.vx) - Math.PI / 2);
      g.strokeStyle = '#faf9f6'; g.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 1.5, 0); g.lineTo(i * 5.5, -26); g.stroke(); }
      g.beginPath(); g.moveTo(-17, -26); g.lineTo(17, -26); g.stroke();
      g.fillStyle = '#ff4d24'; g.beginPath(); g.arc(0, 4, 7, 0, Math.PI * 2); g.fill(); g.restore();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); c.removeEventListener('pointermove', ptr); c.removeEventListener('pointerdown', ptr); c.removeEventListener('keydown', key); };
  }, [onScore]);
  return <canvas ref={canvas} tabIndex={0} aria-label="Rally game. Move the racket with your pointer or the left and right arrow keys." />;
}

export function Rally() {
  const [on, setOn] = useState(false);
  const [n, setN] = useState(0);
  return (
    <div className="rally" data-part="Rally">
      <div className="rally-bar">
        <p>Fancy a rally?</p>
        {on && <p className="meta" aria-live="polite">Rally: {n}</p>}
        <button className="act" onClick={() => { setOn(!on); setN(0); }}>{on ? 'Leave the court' : 'Step on court'}</button>
      </div>
      {on && <Court onScore={setN} />}
    </div>
  );
}
