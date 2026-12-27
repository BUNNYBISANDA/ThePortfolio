export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let webgl: boolean | undefined;
/** Whether this device should be given a live 3D scene rather than the static drawing. */
export function canRender3D(): boolean {
  if (typeof window === 'undefined' || reducedMotion()) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 2) return false;
  if (webgl === undefined) {
    // refuses software rendering, where a live scene would block the main thread
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    // some browsers still hand out a software context, so check what is actually drawing
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const renderer = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '';
    webgl = !!gl && !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return webgl;
}

export const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/** Progress (0..1) of a tall track that holds a sticky stage. */
export function trackProgress(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const span = r.height - window.innerHeight;
  return span <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / span));
}
