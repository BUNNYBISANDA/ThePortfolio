import type { NextConfig } from 'next';

// GitHub Pages serves plain files, so its build (PAGES=1) is a static export with no image server.
// Local `next start` and the tests keep the normal server build.
const pages = process.env.PAGES === '1';

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  output: pages ? 'export' : undefined,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { formats: ['image/avif', 'image/webp'], unoptimized: pages },
};

export default config;
