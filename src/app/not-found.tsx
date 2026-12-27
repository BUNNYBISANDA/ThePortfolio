import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="nf wrap" data-theme="dark">
      <p className="meta">Error 404</p>
      <h1 className="display">Loose<br />end.</h1>
      <p className="body">This thread does not lead anywhere.</p>
      <div className="nf-sign">
        <svg width="120" height="130" viewBox="0 0 120 130" aria-hidden="true">
          <path d="M58 130V66M62 52V22" stroke="#898989" strokeWidth="5" />
          <path d="M56 66l8 -6 -6 -4 6 -4" fill="none" stroke="#898989" strokeWidth="2" />
          <path d="M20 22h70l14 11-14 11H20z" fill="#f2f0eb" transform="rotate(11 60 33)" />
          <path d="M100 58H38l-12 9 12 9h62z" fill="#ff4d24" transform="rotate(-19 70 67)" />
        </svg>
        <div data-bun-perch />
      </div>
      <div><Link href="/" className="act act--solid">Back to the start <span aria-hidden="true">→</span></Link></div>
    </main>
  );
}
