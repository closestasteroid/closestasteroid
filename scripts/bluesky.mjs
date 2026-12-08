// Daily Bluesky post: today's closest asteroid, with a link card to its page.
// Does nothing until the two GitHub secrets exist: BSKY_HANDLE (e.g. closestasteroid.com) and BSKY_APP_PASSWORD (an app password, never the real one).
// Usage: node scripts/bluesky.mjs        → posts
//        node scripts/bluesky.mjs --dry  → only prints the post
import fs from 'fs';
import { buildPost, today } from './post-text.mjs';

const DRY = process.argv.includes('--dry'), INTRO = process.argv.includes('--intro');
const BSKY_HANDLE = (process.env.BSKY_HANDLE || '').trim().replace(/^@/, '').replace(/^https?:\/\/(bsky\.app\/profile\/)?/, '').replace(/\/+$/, '').toLowerCase();
const BSKY_APP_PASSWORD = (process.env.BSKY_APP_PASSWORD || '').trim();
if (BSKY_HANDLE && BSKY_APP_PASSWORD) console.log('Bluesky: handle looks', BSKY_HANDLE === 'closestasteroid.com' ? 'right' : 'unexpected (' + BSKY_HANDLE.length + ' characters)', '· app password format', /^[a-z0-9]{4}(-[a-z0-9]{4}){3}$/.test(BSKY_APP_PASSWORD) ? 'OK' : 'unexpected (' + BSKY_APP_PASSWORD.length + ' characters)');
if (!DRY && (!BSKY_HANDLE || !BSKY_APP_PASSWORD)) { console.log('Bluesky: no account configured yet, skipping'); process.exit(0); }

const { text, linkUrl, linkText, cardTitle, cardDescription, tags, des, pictureMatches } = buildPost({ intro: INTRO, network: 'Bluesky' });

// facets: Bluesky needs byte positions for links and hashtags
const enc = new TextEncoder(), bytePos = i => enc.encode(text.slice(0, i)).length;
const facets = [];
const ui = text.indexOf(linkText);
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
  if (!INTRO && (feed.feed || []).some(p => p.post?.record?.text?.includes(des) && (p.post.record.createdAt || '').slice(0, 10) === today())) { console.log('Bluesky: already posted today'); process.exit(0); }
  let thumb;
  // the picture must show the asteroid named in the post: only use it if scripts/snapshot.mjs made it for this asteroid
  if (pictureMatches) {
    try { thumb = (await call('com.atproto.repo.uploadBlob', fs.readFileSync('public/og.jpg'), s.accessJwt, 'image/jpeg')).blob; } catch (err) { console.error('no thumbnail:', err.message); }
  } else console.log('Bluesky: preview picture is not of', des, '- posting without it');
  const record = { $type: 'app.bsky.feed.post', text, facets, langs: ['en'], createdAt: new Date().toISOString(),
    embed: { $type: 'app.bsky.embed.external', external: { uri: linkUrl, title: cardTitle, description: cardDescription, ...(thumb ? { thumb } : {}) } } };
  const out = await call('com.atproto.repo.createRecord', { repo: s.did, collection: 'app.bsky.feed.post', record }, s.accessJwt);
  console.log('Bluesky: posted', out.uri);
  if (INTRO) { // pin it on the profile
    const prof = await (await fetch(`${API}com.atproto.repo.getRecord?repo=${s.did}&collection=app.bsky.actor.profile&rkey=self`, { headers: { Authorization: 'Bearer ' + s.accessJwt } })).json();
    await call('com.atproto.repo.putRecord', { repo: s.did, collection: 'app.bsky.actor.profile', rkey: 'self', swapRecord: prof.cid, record: { ...prof.value, pinnedPost: { uri: out.uri, cid: out.cid } } }, s.accessJwt);
    console.log('Bluesky: pinned');
  }
} catch (err) { console.error('Bluesky post failed:', err.message); }
