/** The only things remembered, on this device only. Everything works if storage is unavailable. */
export type Prefs = { enabled: boolean; sound: boolean; still: boolean; found: string[]; best: number; visited: boolean };
const KEY = 'bun-prefs';
export const DEFAULTS: Prefs = { enabled: true, sound: false, still: false, found: [], best: 0, visited: false };

let memory: Prefs | null = null;
export function loadPrefs(): Prefs {
  if (memory) return memory;
  try { memory = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { memory = { ...DEFAULTS }; }
  return memory!;
}
export function savePrefs(patch: Partial<Prefs>) {
  memory = { ...loadPrefs(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* private mode: keep it in memory */ }
  window.dispatchEvent(new Event('bun:prefs'));
  return memory;
}
export const discover = (name: string) => { const p = loadPrefs(); if (!p.found.includes(name)) savePrefs({ found: [...p.found, name] }); };
export function resetPrefs() {
  memory = null;
  try { localStorage.removeItem(KEY); sessionStorage.removeItem('bun-intro'); } catch { /* nothing stored */ }
  window.dispatchEvent(new Event('bun:prefs'));
}
