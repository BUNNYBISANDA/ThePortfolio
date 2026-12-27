/** Sub-path the site is served from ('' locally, '/ThePortfolio' on GitHub Pages). next/link adds it itself; plain URLs need it. */
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const asset = (path: string) => base + path;
