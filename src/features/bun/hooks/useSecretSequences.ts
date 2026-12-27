import { useEffect, useRef } from 'react';
import { isTyping } from '@/lib/env';

export const WORDS = ['bunny', 'carrot', 'sleep', 'hello', 'dance', 'reset'] as const;
export type Word = (typeof WORDS)[number];

/** Listens for the secret words. Keeps only the last few letters, in memory, for under two seconds. */
export function useSecretSequences(onWord: (w: Word) => void) {
  // the listener is attached once: re-subscribing mid-word would forget the letters typed so far
  const latest = useRef(onWord);
  useEffect(() => { latest.current = onWord; }, [onWord]);
  useEffect(() => {
    let buffer = '', timer: ReturnType<typeof setTimeout>;
    const key = (e: KeyboardEvent) => {
      const blocked = e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || isTyping(e.target)
        || !!document.querySelector('dialog[open], .head[data-open]') || !!(e.target as Element).closest?.('form');
      if (blocked || !/^[a-z]$/i.test(e.key)) { if (e.key !== 'Shift') buffer = ''; return; }
      buffer = (buffer + e.key.toLowerCase()).slice(-6);
      clearTimeout(timer);
      timer = setTimeout(() => { buffer = ''; }, 1600);
      const word = WORDS.find((w) => buffer.endsWith(w));
      if (word) { buffer = ''; latest.current(word); }
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); clearTimeout(timer); };
  }, []);
}
