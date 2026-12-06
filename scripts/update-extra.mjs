// Weekly-ish robot data for the evergreen pages (run every day, cheap): records of the closest flybys ever,
// how many asteroids pass closer than the Moon each year, and the big flybys coming in the next 10 years.
// Writes data/extra.json. Never fails the daily job: on any error it keeps the previous file.
import fs from 'fs';

const day = (d, n) => new Date(d.getTime() + n * 86400000).toISOString().slice(0, 10);
const now = new Date(), today = day(now, 0), LD_AU = 384400 / 149597870.7;
const get = async q => {
  const res = await fetch('https://ssd-api.jpl.nasa.gov/cad.api?body=Earth&fullname=true&' + q, { headers: { 'User-Agent': 'closestasteroid.com data update (github.com/closestasteroid)' } });
  if (!res.ok) throw new Error('NASA/JPL ' + res.status + ' for ' + q);
  const j = await res.json(), f = Object.fromEntries(j.fields.map((k, i) => [k, i]));
  return (j.data || []).map(r => ({ des: r[f.des], name: (r[f.fullname] || r[f.des]).trim(), jd: +r[f.jd], dist: +r[f.dist], v: +r[f.v_rel], h: r[f.h] == null ? null : +r[f.h] }));
};
try {
  // closest recorded flybys (not counting the few that hit), within ~45,000 km of Earth's centre
  const records = (await get(`date-min=1900-01-01&date-max=${today}&dist-max=0.0003&sort=dist`)).slice(0, 25);
  // asteroids passing closer than the Moon, per year, since 2000
  const near = await get(`date-min=2000-01-01&date-max=${today}&dist-max=${LD_AU.toFixed(6)}`);
  const perYear = {};
  for (const r of near) { const y = new Date((r.jd - 2440587.5) * 86400000).getUTCFullYear(); perYear[y] = (perYear[y] || 0) + 1; }
  // coming: big ones (H ≤ 22, roughly 100 m or more) within 0.05 AU in the next 10 years, plus anything known to pass closer than the Moon within a year
  const big = await get(`date-min=${today}&date-max=${day(now, 3653)}&dist-max=0.05&h-max=22&sort=date`);
  const close = await get(`date-min=${today}&date-max=${day(now, 366)}&dist-max=${LD_AU.toFixed(6)}&sort=date`);
  const seen = new Set(), upcoming = [];
  for (const r of [...big, ...close].sort((a, b) => a.jd - b.jd)) { const k = r.des + '|' + Math.round(r.jd); if (!seen.has(k)) { seen.add(k); upcoming.push(r); } }
  if (records.length < 5 || !upcoming.length) throw new Error('suspiciously little data');
  fs.writeFileSync('data/extra.json', JSON.stringify({ updated: today, records, perYear, nearTotal: near.length, upcoming }, null, 1) + '\n');
  console.log('extra:', records.length, 'records,', near.length, 'flybys closer than the Moon since 2000,', upcoming.length, 'upcoming');
} catch (e) { console.error('extra data not updated:', e.message); }
