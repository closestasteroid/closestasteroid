# closestasteroid.com

Stand on the asteroid that is really closest to Earth today, at real size, inside an interactive 3D solar system (Three.js).

- `src/` – the 3D app (`main.js`, `index.html` template, data files)
- `build.mjs` – builds `dist/`: the 3D pages (EN/FR), one text page per asteroid of the day, the archive, sitemap and robots.txt
- `scripts/update-data.mjs` – nightly robot: downloads NASA/JPL close approaches into `src/cad.json` and adds today's asteroid to `data/archive.json`
- `.github/workflows/daily.yml` – runs the robot every day at 03:17 UTC
- `public/` – textures and share image, copied as is

Hosting: Cloudflare Pages, build command `npm run build`, output folder `dist`.

Data: NASA/JPL SBDB Close-Approach Data API.
