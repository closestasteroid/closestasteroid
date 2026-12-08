// Daily Threads post: exactly the same text as on Bluesky (scripts/post-text.mjs), with a link preview to the asteroid's page.
// Does nothing until the GitHub secret THREADS_TOKEN exists (Meta App Dashboard → Threads use case → Settings → User Token Generator).
// Threads tokens die after 60 days unless refreshed, and each refresh gives a NEW token. A workflow cannot rewrite a GitHub secret,
// so the refreshed token is kept, encrypted, in the GitHub Actions cache (file .threads-token.enc, restored/saved by the workflow).
// The encryption key comes from the THREADS_TOKEN secret itself: the cache is useless to anyone without the secret.
// Usage: node scripts/threads.mjs          → posts today's asteroid (never twice the same day)
//        node scripts/threads.mjs --intro  → one-off welcome post
//        node scripts/threads.mjs --dry    → only prints the post
import fs from 'fs';
import crypto from 'crypto';
import { buildPost, today } from './post-text.mjs';

const DRY = process.argv.includes('--dry'), INTRO = process.argv.includes('--intro');
const SEED = (process.env.THREADS_TOKEN || '').trim();
const FILE = '.threads-token.enc', REFRESH_EVERY = 7 * 864e5;
if (!DRY && !SEED) { console.log('Threads: no account configured yet, skipping'); process.exit(0); }

const { text, linkUrl, des, tags } = buildPost({ intro: INTRO, network: 'Threads' });
if (Buffer.byteLength(text) > 500) { console.error('Threads: post too long', Buffer.byteLength(text)); process.exit(1); }
if (DRY) { console.log(text + '\n(' + Buffer.byteLength(text) + ' bytes, link preview ' + linkUrl + ')'); process.exit(0); }

const API = 'https://graph.threads.com/';
const call = async (method, path, params, token) => {
  const q = new URLSearchParams({ ...params, access_token: token });
  const r = await fetch(API + path + (method === 'GET' ? '?' + q : ''), { method, ...(method === 'POST' ? { body: q } : {}) });
  const body = await r.text();
  if (!r.ok) throw new Error(method + ' ' + path + ' ' + r.status + ' ' + body.replace(/access_token=[^&"\s]+/g, 'access_token=…').slice(0, 200));
  return JSON.parse(body);
};

// encrypted store of the latest refreshed token
const key = crypto.createHash('sha256').update('closestasteroid-threads|' + SEED).digest();
const load = () => {
  try {
    const raw = Buffer.from(fs.readFileSync(FILE, 'utf8'), 'base64'), d = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8'));
  } catch { return null; } // no cache yet, or THREADS_TOKEN was replaced: start again from the secret
};
const save = state => {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([c.update(JSON.stringify(state), 'utf8'), c.final()]);
  fs.writeFileSync(FILE, Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64'));
};

try {
  // 1. find a working token: the refreshed one from the cache first, else the one in the secret
  const stored = load();
  let state = null, me = null;
  for (const cand of [stored, { token: SEED, refreshedAt: 0 }]) {
    if (!cand?.token) continue;
    try { me = await call('GET', 'v1.0/me', { fields: 'id,username' }, cand.token); state = cand; break; }
    catch (err) { console.log('Threads: a token did not work (' + (cand === stored ? 'cached' : 'secret') + '):', err.message.slice(0, 120)); }
  }
  if (!state) throw new Error('no working token: THREADS_TOKEN must be generated again (User Token Generator) and pasted in the GitHub secret');
  console.log('Threads: logged in as @' + me.username + (state === stored ? ' (refreshed token)' : ' (token from the secret)'));

  // 2. refresh it about once a week (a token must be 24 h old to be refreshed; it dies after 60 days without refresh)
  if (Date.now() - (state.refreshedAt || 0) > REFRESH_EVERY) {
    try {
      const r = await call('GET', 'refresh_access_token', { grant_type: 'th_refresh_token' }, state.token);
      state = { token: r.access_token, refreshedAt: Date.now() };
      console.log('Threads: token refreshed, valid ' + Math.round((r.expires_in || 0) / 86400) + ' more days');
    } catch (err) { console.log('Threads: token not refreshed this time (normal if it is less than 24 h old):', err.message.slice(0, 120)); }
  }
  save(state);
  const T = state.token;

  // 3. do not post twice the same day (or the welcome post twice)
  const mine = (await call('GET', 'v1.0/me/threads', { fields: 'id,text,timestamp', limit: '10' }, T)).data || [];
  if (INTRO && mine.some(p => (p.text || '').startsWith('Hello Threads'))) { console.log('Threads: welcome post already there'); process.exit(0); }
  if (!INTRO && mine.some(p => (p.text || '').includes(des) && (p.timestamp || '').slice(0, 10) === today())) { console.log('Threads: already posted today'); process.exit(0); }

  // 4. create the post, wait until Threads has processed it, publish
  const box = await call('POST', 'v1.0/me/threads', { media_type: 'TEXT', text, link_attachment: linkUrl, topic_tag: tags[0] }, T);
  let status = 'IN_PROGRESS';
  for (let i = 0; i < 12 && status === 'IN_PROGRESS'; i++) {
    await new Promise(r => setTimeout(r, 10000));
    status = (await call('GET', 'v1.0/' + box.id, { fields: 'status,error_message' }, T)).status;
  }
  if (status === 'ERROR' || status === 'EXPIRED') throw new Error('Threads refused the post (' + status + ')');
  const out = await call('POST', 'v1.0/me/threads_publish', { creation_id: box.id }, T);
  const link = await call('GET', 'v1.0/' + out.id, { fields: 'permalink' }, T).catch(() => ({}));
  console.log('Threads: posted', link.permalink || out.id);
} catch (err) { console.error('Threads post failed:', err.message); }
