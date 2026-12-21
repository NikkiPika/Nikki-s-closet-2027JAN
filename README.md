# Nikki's Pink Y2K Closet

Pink Y2K interactive closet for Nikki.

Live site: https://nikkipika.github.io/Nikki-s-closet-2027JAN/

## What's in this repo

This repository is a static site at the repo root:

- `index.html`, `styles.css`, `app.js`, `music.js`, `effects.js`, `sw.js`
- `catalog.json` and `photos/` (1,497 item photos)
- `manifest.json`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `favicon.ico`
- `.nojekyll` so GitHub Pages serves every static file as-is, including files and folders whose names start with `_`

All app assets use relative paths (`./...`) so the site works under `/Nikki-s-closet-2027JAN/`.

## GitHub Pages

GitHub Pages can serve it in either of these ways:

1. **GitHub Actions** — `.github/workflows/pages.yml` deploys the repo root on push to `main`. In the repository settings, set Pages source to **GitHub Actions**.
2. **Deploy from a branch** — Settings → Pages → Deploy from `main` / `/ (root)`.
