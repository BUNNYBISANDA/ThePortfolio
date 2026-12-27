'use client';
export function PrintButton() {
  return <button className="link ov-print" onClick={() => window.print()}>Print this page</button>;
}
