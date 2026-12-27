'use client';
import { useEffect, useRef, useState } from 'react';
import { canRender3D } from '@/lib/env';
import { loadPrefs, savePrefs } from '../prefs';
import BadmintonCourt from './BadmintonCourt';
import { createGame, type Game, type Snapshot } from './GameController';

/** A modal court over the page. The page underneath is left exactly where it was. */
export default function BadmintonGame({ mode, onClose }: { mode: 'show' | 'play'; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [snap, setSnap] = useState<Snapshot>({ mode, rally: 0, line: '' });
  const [best, setBest] = useState(() => loadPrefs().best);

  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    const id = requestAnimationFrame(() => {
      const { clientWidth: w, clientHeight: h } = area.current!;
      const made = createGame(w, h, mode, (s) => {
        setSnap(s);
        if (s.rally > loadPrefs().best) { savePrefs({ best: s.rally }); setBest(s.rally); }
      });
      setGame(made);
      if (process.env.NODE_ENV !== 'production' || location.search.includes('bun=debug')) (window as unknown as { __game?: Game }).__game = made;
      area.current!.focus();
    });
    return () => { cancelAnimationFrame(id); d.close(); delete (window as unknown as { __game?: Game }).__game; };
  }, [mode]);

  // keyboard: arrows move, space swings, Escape is handled by the dialog itself
  useEffect(() => {
    if (!game) return;
    const key = (e: KeyboardEvent) => {
      if (game.mode !== 'play') return;
      const step = game.court.unit * .42, r = game.racket;
      const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (moves[e.key]) { e.preventDefault(); game.move(r.x + moves[e.key][0], r.y + moves[e.key][1]); }
      if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); game.swing(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [game]);

  const at = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    // a finger would hide the racket, so it rides a little above the touch
    game?.move(e.clientX - r.left, e.clientY - r.top - (e.pointerType === 'touch' ? 56 : 0));
  };
  const play = () => { game?.play(); area.current?.focus(); };

  return (
    <dialog ref={dialog} className="bun-court" aria-labelledby="court-title" onClose={onClose} onCancel={onClose}>
      <header>
        <h2 id="court-title" className="meta">BUN’s court</h2>
        <p className="bun-court-score" aria-live="polite"><span className="meta">Rally</span> <b>{snap.rally}</b> <span className="meta">Best {best}</span></p>
        <button type="button" className="act" onClick={() => dialog.current?.close()}>Exit <span className="meta">Esc</span></button>
      </header>
      <div
        ref={area} className="bun-court-area" tabIndex={0} role="application"
        aria-label="Badminton court. Move with the pointer or arrow keys; click, tap or press space to swing."
        onPointerMove={at} onPointerDown={(e) => { at(e); game?.swing(); }}
      >
        {game && canRender3D() !== false && <BadmintonCourt game={game} />}
      </div>
      <footer>
        {snap.mode === 'play' && <p className="meta">{snap.line || 'Move to the shuttle, then click, tap or press space.'}</p>}
        {snap.mode === 'show' && <p className="meta">Watch this.</p>}
        {snap.mode === 'ask' && <><p className="serif">Play with BUN?</p><button type="button" className="act act--solid" onClick={play}>Play</button></>}
        {snap.mode === 'over' && <><p className="serif">{snap.line} {snap.rally} {snap.rally === 1 ? 'return' : 'returns'}.</p><button type="button" className="act act--solid" onClick={play}>Play again</button></>}
      </footer>
    </dialog>
  );
}
