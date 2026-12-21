# Nikki's Pink Y2K Closet

Static closet catalog ready to serve on GitHub Pages at:

https://nikkipika.github.io/Nikki-s-closet-2027JAN/

## What's in this repo

- `index.html`, `styles.css`, `app.js`, `music.js`, `effects.js`, `sw.js`
- `catalog.json` and `photos/` (1,497 item photos)
- `manifest.json`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `favicon.ico`
- `.nojekyll` so GitHub Pages serves every static file without Jekyll processing

All app assets use relative paths (`./...`) so the site works under `/Nikki-s-closet-2027JAN/`.

## GitHub Pages

Either deploy method works:

1. **GitHub Actions** — `.github/workflows/pages.yml` deploys the repo root on push to `main`. In the repository settings, set Pages source to **GitHub Actions**.
2. **Deploy from a branch** — set Pages to deploy from `main` and `/ (root)`.
