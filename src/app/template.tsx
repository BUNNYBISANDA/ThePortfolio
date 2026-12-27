'use client';
import { useEffect, useState } from 'react';

let navigated = false;

/** A short wipe on client-side navigation only — never on first load. */
export default function Template({ children }: { children: React.ReactNode }) {
  // Read during render, write only in an effect: React may render twice before committing.
  const [wipe] = useState(() => navigated);
  useEffect(() => { navigated = true; }, []);
  return (
    <>
      {wipe && <div className="wipe" aria-hidden="true" />}
      {children}
    </>
  );
}
