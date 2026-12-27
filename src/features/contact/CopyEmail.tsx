'use client';
import { useRef, useState } from 'react';
import { profile } from '@/content/profile';

export function CopyEmail() {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const addr = useRef<HTMLAnchorElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setState('done');
    } catch {
      const r = document.createRange();
      r.selectNodeContents(addr.current!);
      getSelection()?.removeAllRanges();
      getSelection()?.addRange(r);
      setState('failed');
    }
  };
  return (
    <div className="mail" data-state={state}>
      <a ref={addr} className="mail-addr" href={`mailto:${profile.email}`}>{profile.email.split('@')[0]}<wbr />@{profile.email.split('@')[1]}</a>
      <button className="act act--solid" data-magnetic onClick={copy}>{state === 'done' ? 'Copied ✓' : 'Copy email'}</button>
      <svg className="mail-tie" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M0 20 H270 C300 20 318 2 302 2 C286 2 290 38 310 38 C330 38 322 20 350 20 H600" />
      </svg>
      <p className="meta mail-status" role="status">
        {state === 'done' && 'Tied off. The thread is yours — send the first problem.'}
        {state === 'failed' && 'Copying is blocked here; the address is selected instead.'}
      </p>
    </div>
  );
}
