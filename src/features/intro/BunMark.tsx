/** BUN at icon size: two ears, a head, a display, two eyes. Also in public/identity/bun-mark.svg. */
export function BunMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="8" y="1" width="6.4" height="17" rx="3.2" fill="#f5f3ef" />
      <rect x="9.9" y="3.5" width="2.6" height="11" rx="1.3" fill="#ff9a7d" />
      <rect x="17.6" y="1" width="6.4" height="17" rx="3.2" fill="#f5f3ef" transform="rotate(16 20.8 15)" />
      <rect x="19.5" y="3.5" width="2.6" height="11" rx="1.3" fill="#ff9a7d" transform="rotate(16 20.8 15)" />
      <rect x="3" y="12" width="26" height="19" rx="8.5" fill="#f5f3ef" />
      <rect x="6.5" y="16" width="19" height="11" rx="4.6" fill="#080808" />
      <rect x="10.4" y="18.6" width="2.8" height="5.4" rx="1.4" fill="#ff4d24" />
      <rect x="18.8" y="18.6" width="2.8" height="5.4" rx="1.4" fill="#ff4d24" />
    </svg>
  );
}
