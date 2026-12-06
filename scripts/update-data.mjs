// Nightly robot: downloads NASA/JPL close approaches (Earth, within 0.05 AU ≈ 19.5 lunar distances, from 7 days ago to 14 days ahead),
// writes src/cad.json for the 3D site, and adds today's closest asteroid to data/archive.json (one text page per asteroid).
import fs from 'fs';

const AU = 149597870.7;
const day = (d, n) => new Date(d.getTime() + n * 86400000).toISOString().slice(0, 10);
const now = new Date(), jdNow = now.getTime() / 86400000 + 2440587.5;
const url = `https://ssd-api.jpl.nasa.gov/cad.api?date-min=${day(now, -7)}&date-max=${day(now, 14)}&dist-max=0.05&body=Earth`;

const res = await fetch(url, { headers: { 'User-Agent': 'closestasteroid.com daily update (github.com/closestasteroid)' } });
if (!res.ok) { console.error('NASA/JPL answered', res.status); process.exit(1); }
const j = await res.json();
const f = Object.fromEntries(j.fields.map((k, i) => [k, i]));
const rows = (j.data || [])
  .filter(r => r[f.h] !== null && r[f.h] !== undefined)
  .map(r => [r[f.des], +r[f.jd], +r[f.dist], +r[f.v_rel], +r[f.h]])
  .sort((a, b) => a[1] - b[1]);
if (rows.length < 3) { console.error('Too few rows (' + rows.length + '), keeping yesterday’s data'); process.exit(1); }

fs.writeFileSync('src/cad.json', JSON.stringify({ snapshot: now.toISOString().slice(0, 10), source: 'NASA/JPL SBDB Close-Approach Data API', rows }, null, 0) + '\n');

// today's pick = same rule as the site: smallest straight-line distance right now
const distNow = r => Math.hypot(r[2] * AU, r[3] * (jdNow - r[1]) * 86400);
const best = rows.reduce((a, b) => (distNow(b) < distNow(a) ? b : a));
const archFile = 'data/archive.json', arch = fs.existsSync(archFile) ? JSON.parse(fs.readFileSync(archFile, 'utf8')) : [];
const today = now.toISOString().slice(0, 10);
if (!arch.some(a => a.date === today)) arch.push({ date: today, des: best[0], jd: best[1], dist: best[2], v: best[3], h: best[4], nowKm: Math.round(distNow(best)) });
fs.writeFileSync(archFile, JSON.stringify(arch, null, 1) + '\n');
console.log(rows.length, 'approaches; closest today:', best[0], Math.round(distNow(best)), 'km');
