# Nikki's Closet

Pink Y2K interactive closet for Nikki.

Live site: https://nikkipika.github.io/Nikki-s-closet-2027JAN/

## GitHub Pages

This repository is a static site at the repo root (`index.html`, `catalog.json`, `photos/`, and the rest of the app files).

GitHub Pages can serve it in either of these ways:

1. **GitHub Actions** — `.github/workflows/pages.yml` deploys the repo root on push to `main`.
2. **Deploy from a branch** — Settings → Pages → Deploy from `main` / `/ (root)`.

`.nojekyll` is included so GitHub Pages serves every static file as-is, including files and folders whose names start with `_`.
