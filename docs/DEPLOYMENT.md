# Deployment (GitHub Pages)

`.github/workflows/pages.yml` builds a static export and publishes it on every push to `main`.
The site lives at https://bunnybisanda.github.io/ThePortfolio/.

To build the same files locally: `PAGES=1 NEXT_PUBLIC_BASE_PATH=/ThePortfolio NEXT_PUBLIC_SITE_URL=https://bunnybisanda.github.io npm run build`, output in `out/`.

## Before you publish

- The public CV has no phone number. Check this again whenever you replace the PDF.
- Confirm your former employer is comfortable with the application names and figures shown under Industrial Digitalization.
