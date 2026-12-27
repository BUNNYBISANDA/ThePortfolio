'use client';
import { useSyncExternalStore } from 'react';

const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit' }).format(new Date());
const subscribe = (cb: () => void) => { const t = setInterval(cb, 5000); return () => clearInterval(t); };

export function Clock() {
  const time = useSyncExternalStore(subscribe, fmt, () => '--:--');
  return <span>BKK <time suppressHydrationWarning>{time}</time> GMT+7</span>;
}

export function Year() {
  const y = useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => 2026);
  return <span suppressHydrationWarning>{y}</span>;
}
