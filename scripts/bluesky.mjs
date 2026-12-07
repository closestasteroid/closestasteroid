// Daily Bluesky post: today's closest asteroid, with a link card to its page.
// Does nothing until the two GitHub secrets exist: BSKY_HANDLE (e.g. closestasteroid.com) and BSKY_APP_PASSWORD (an app password, never the real one).
// Usage: node scripts/bluesky.mjs        → posts
//        node scripts/bluesky.mjs --dry  → only prints the post
import fs from 'fs';

const DRY = process.argv.includes('--dry'), INTRO = process.argv.includes('--intro');
const BSKY_HANDLE = (process.env.BSKY_HANDLE || '').trim().replace(/^@/, '').replace(/^https?:\/\/(bsky\.app\/profile\/)?/, '').replace(/\/+$/, '').toLowerCase();
const BSKY_APP_PASSWORD = (process.env.BSKY_APP_PASSWORD || '').trim();
if (BSKY_HANDLE && BSKY_APP_PASSWORD) console.log('Bluesky: handle looks', BSKY_HANDLE === 'closestasteroid.com' ? 'right' : 'unexpected (' + BSKY_HANDLE.length + ' characters)', '· app password format', /^[a-z0-9]{4}(-[a-z0-9]{4}){3}$/.test(BSKY_APP_PASSWORD) ? 'OK' : 'unexpected (' + BSKY_APP_PASSWORD.length + ' characters)');
if (!DRY && (!BSKY_HANDLE || !BSKY_APP_PASSWORD)) { console.log('Bluesky: no account configured yet, skipping'); process.exit(0); }

const AU = 149597870.7, LD = 384400, SITE = 'https://closestasteroid.com';
const slug = d => d.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const diam = H => 1329 / Math.sqrt(0.14) * Math.pow(10, -H / 5) * 1000;
const fmtKm = km => Math.round(km / 1000) * 1000 >= 1e6 ? (km / 1e6).toFixed(2) + ' million km' : (Math.round(km / 1000) * 1000).toLocaleString('en-US') + ' km';
const fmtM = m => m < 10 ? m.toFixed(1) + ' m' : m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(1) + ' km';
const REFS = [[1.7, 'a person'], [4.5, 'a car'], [12, 'a bus'], [30, 'a blue whale'], [45, 'a 15-storey building'], [93, 'the Statue of Liberty'], [330, 'the Eiffel Tower']];
const like = m => REFS.reduce((a, b) => (Math.abs(Math.log(b[0] / m)) < Math.abs(Math.log(a[0] / m)) ? b : a))[1];

const arch = JSON.parse(fs.readFileSync('data/archive.json', 'utf8')), e = arch[arch.length - 1];
const nowKm = e.nowKm || e.dist * AU, size = diam(e.h), url = `${SITE}/asteroid/${slug(e.des)}/`;
const moon = km => km < LD ? ' — closer than the Moon' : ` (${(km / LD).toFixed(1)}× the Moon's distance)`;
// if today's asteroid already made its closest pass more than an hour ago (late or manual post), "right now" would be wrong: say when it passed
const caMs = e.ca ? (e.ca.jd - 2440587.5) * 864e5 : 0, caKm = e.ca ? e.ca.dist * AU : 0;
const passed = e.ca && e.ca.des === e.des && Date.now() - caMs > 36e5;
const caTime = new Date(caMs).toISOString().slice(11, 16) + ' UTC';
const lines = passed
  ? [`Closest asteroid to Earth today: ${e.des}, about ${fmtM(size)} wide (${like(size)}). It flew past at ${fmtKm(caKm)} at ${caTime}${moon(caKm)}.`]
  : [`Closest asteroid to Earth right now: ${e.des}, about ${fmtM(size)} wide (${like(size)}), ${fmtKm(nowKm)} away${moon(nowKm)}.`];
if (e.ca && e.ca.des !== e.des) lines.push(`Closest flyby today: ${e.ca.des}, ${fmtKm(e.ca.dist * AU)} from Earth.`);
lines.push('Stand on it in 3D, at real size:');
const tags = ['asteroid', 'space', 'astronomy'];
let text = lines.join('\n') + '\n' + url + '\n' + tags.map(t => '#' + t).join(' ');
let linkUrl = url, cardTitle = `Asteroid ${e.des}: size, distance and Earth flyby`;
if (INTRO) { // one-off welcome post, pinned on the profile
  linkUrl = SITE + '/'; cardTitle = 'Closest Asteroid to Earth Today – live 3D view';
  text = "Hello Bluesky! Every day, this account posts the asteroid that is closest to Earth right now, from NASA/JPL data.\nOn closestasteroid.com you can stand on it in 3D, at its real size, with Earth hanging in the sky. Most days it's a rock the size of a car.\n" + tags.map(t => '#' + t).join(' ');
}

// facets: Bluesky needs byte positions for links and hashtags
const enc = new TextEncoder(), bytePos = i => enc.encode(text.slice(0, i)).length;
const facets = [];
const linkText = INTRO ? 'closestasteroid.com' : url, ui = text.indexOf(linkText);
facets.push({ index: { byteStart: bytePos(ui), byteEnd: bytePos(ui + linkText.length) }, features: [{ $type: 'app.bsky.richtext.facet#link', uri: linkUrl }] });
for (const t of tags) { const i = text.lastIndexOf('#' + t); facets.push({ index: { byteStart: bytePos(i), byteEnd: bytePos(i + t.length + 1) }, features: [{ $type: 'app.bsky.richtext.facet#tag', tag: t }] }); }
if ([...text].length > 300) { console.error('post too long', [...text].length); process.exit(1); }
if (DRY) { console.log(text + '\n(' + [...text].length + ' characters)'); process.exit(0); }

const API = 'https://bsky.social/xrpc/';
const call = async (m, body, token, type = 'application/json') => {
  const r = await fetch(API + m, { method: 'POST', headers: { 'Content-Type': type, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: type === 'application/json' ? JSON.stringify(body) : body });
  if (!r.ok) throw new Error(m + ' ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
};
try {
  const s = await call('com.atproto.server.createSession', { identifier: BSKY_HANDLE, password: BSKY_APP_PASSWORD });
  // do not post twice the same day
  const feed = await (await fetch(`${API}app.bsky.feed.getAuthorFeed?actor=${s.did}&limit=5`, { headers: { Authorization: 'Bearer ' + s.accessJwt } })).json();
  if (INTRO && (feed.feed || []).some(p => p.post?.record?.text?.startsWith('Hello Bluesky'))) { console.log('Bluesky: welcome post already there'); process.exit(0); }
  if (!INTRO && (feed.feed || []).some(p => p.post?.record?.text?.includes(e.des) && (p.post.record.createdAt || '').slice(0, 10) === new Date().toISOString().slice(0, 10))) { console.log('Bluesky: already posted today'); process.exit(0); }
  let thumb;
  // the picture must show the asteroid named in the post: only use it if scripts/snapshot.mjs made it for this asteroid
  let og = {}; try { og = JSON.parse(fs.readFileSync('public/og.json', 'utf8')); } catch {}
  if (INTRO || og.des === e.des) {
    try { thumb = (await call('com.atproto.repo.uploadBlob', fs.readFileSync('public/og.jpg'), s.accessJwt, 'image/jpeg')).blob; } catch (err) { console.error('no thumbnail:', err.message); }
  } else console.log('Bluesky: preview picture is not of', e.des, '- posting without it');
  const record = { $type: 'app.bsky.feed.post', text, facets, langs: ['en'], createdAt: new Date().toISOString(),
    embed: { $type: 'app.bsky.embed.external', external: { uri: linkUrl, title: cardTitle, description: 'Stand on the asteroid closest to Earth today, in 3D, at its real size. Updated daily from NASA/JPL data.', ...(thumb ? { thumb } : {}) } } };
  const out = await call('com.atproto.repo.createRecord', { repo: s.did, collection: 'app.bsky.feed.post', record }, s.accessJwt);
  console.log('Bluesky: posted', out.uri);
  if (INTRO) { // pin it on the profile
    const prof = await (await fetch(`${API}com.atproto.repo.getRecord?repo=${s.did}&collection=app.bsky.actor.profile&rkey=self`, { headers: { Authorization: 'Bearer ' + s.accessJwt } })).json();
    await call('com.atproto.repo.putRecord', { repo: s.did, collection: 'app.bsky.actor.profile', rkey: 'self', swapRecord: prof.cid, record: { ...prof.value, pinnedPost: { uri: out.uri, cid: out.cid } } }, s.accessJwt);
    console.log('Bluesky: pinned');
  }
} catch (err) { console.error('Bluesky post failed:', err.message); }
