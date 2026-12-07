// Posts today's closest asteroid on Bluesky (with a link card). Needs GitHub secrets BLUESKY_HANDLE and BLUESKY_APP_PASSWORD.
// Usage: node scripts/bluesky.mjs        (post)   |   node scripts/bluesky.mjs --dry   (print the post, send nothing)
import fs from 'fs';
const DRY = process.argv.includes('--dry');
const { BLUESKY_HANDLE: HANDLE, BLUESKY_APP_PASSWORD: PASS } = process.env;
if (!DRY && (!HANDLE || !PASS)) { console.log('No Bluesky secrets: skipping.'); process.exit(0); }
const AU = 149597870.7, LD = 384400, SITE = 'https://closestasteroid.com';
const slug = d => d.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const arch = JSON.parse(fs.readFileSync('data/archive.json', 'utf8')), e = arch[arch.length - 1];
const today = new Date().toISOString().slice(0, 10);
if (e.date !== today) { console.log('No entry for today: skipping.'); process.exit(0); }
const diam = H => 1329 / Math.sqrt(0.14) * Math.pow(10, -H / 5) * 1000;
const REFS = [[1.7, 'a person'], [4.5, 'a car'], [12, 'a bus'], [30, 'a blue whale'], [45, 'a 15-storey building'], [93, 'the Statue of Liberty'], [330, 'the Eiffel Tower']];
const near = m => REFS.reduce((a, b) => (Math.abs(Math.log(b[0] / m)) < Math.abs(Math.log(a[0] / m)) ? b : a))[1];
const km = x => x >= 1e6 ? (x / 1e6).toFixed(2).replace(/0$/, '') + ' million km' : Math.round(x / 1000) * 1000 >= 1000 ? Math.round(x / 1000).toLocaleString('en-US') + ',000 km' : Math.round(x) + ' km';
const link = `${SITE}/asteroid/${slug(e.des)}/`;
let text = `☄️ Closest asteroid to Earth right now: ${e.des}, about ${km(e.nowKm)} away (${(e.nowKm / LD).toFixed(1)}× the Moon's distance), roughly the size of ${near(diam(e.h))}.`;
if (e.ca && e.ca.des !== e.des) text += `\nClosest flyby today: ${e.ca.des}, ${km(e.ca.dist * AU)}.`;
text += `\n\nStand on it in 3D 👇\n#asteroid #space #astronomy`;
const tags = [...text.matchAll(/#(\w+)/g)].map(m => { const pre = Buffer.byteLength(text.slice(0, m.index)); return { index: { byteStart: pre, byteEnd: pre + Buffer.byteLength(m[0]) }, features: [{ $type: 'app.bsky.richtext.facet#tag', tag: m[1] }] }; });
console.log(text, '\n', link, '\n', text.length, 'chars');
if (DRY) process.exit(0);
const api = (m, body, token, type = 'application/json') => fetch('https://bsky.social/xrpc/' + m, { method: 'POST', headers: { 'Content-Type': type, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body }).then(async r => { if (!r.ok) throw new Error(m + ' ' + r.status + ' ' + await r.text()); return r.json(); });
const s = await api('com.atproto.server.createSession', JSON.stringify({ identifier: HANDLE, password: PASS }));
const thumb = (await api('com.atproto.repo.uploadBlob', fs.readFileSync('public/og.jpg'), s.accessJwt, 'image/jpeg')).blob;
const title = `${e.des}: the closest asteroid to Earth today`, desc = 'Size, distance and a 3D view where you stand on it, from NASA/JPL data.';
await api('com.atproto.repo.createRecord', JSON.stringify({ repo: s.did, collection: 'app.bsky.feed.post', record: { $type: 'app.bsky.feed.post', text, facets: tags, createdAt: new Date().toISOString(), langs: ['en'], embed: { $type: 'app.bsky.embed.external', external: { uri: link, title, description: desc, thumb } } } }), s.accessJwt);
console.log('Posted on Bluesky.');
