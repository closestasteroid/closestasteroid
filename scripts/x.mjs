// Daily X (Twitter) post: the same message as on Bluesky, but WITHOUT a web address (on X a post with a link costs $0.20
// instead of $0.015) and WITH today's picture (public/og.jpg, which shows closestasteroid.com; one picture costs one more $0.015).
// Does nothing until the GitHub secret X_REFRESH_TOKEN exists (from https://closestasteroid.com/x-connect, see functions/),
// plus X_CLIENT_SECRET (the app is a confidential client: no token can be made without it).
// OAuth 2.0: each refresh gives a NEW refresh token and kills the old one, and a workflow cannot rewrite a GitHub secret,
// so the latest one is kept, encrypted, in the GitHub Actions cache (file .x-token.enc, restored/saved by the workflow).
// The encryption key comes from the X_REFRESH_TOKEN secret: the cache is useless to anyone without it.
// If the chain is ever broken (cache lost, token revoked): open /x-connect again and replace the secret. That's all.
// Usage: node scripts/x.mjs          → posts today's asteroid (never twice the same day)
//        node scripts/x.mjs --intro  → one-off welcome post
//        node scripts/x.mjs --dry    → only prints the post
import fs from 'fs';
import crypto from 'crypto';
import { buildPost, today } from './post-text.mjs';

const DRY = process.argv.includes('--dry'), INTRO = process.argv.includes('--intro');
const SEED = (process.env.X_REFRESH_TOKEN || '').trim();
const CLIENT_ID = (process.env.X_CLIENT_ID || '').trim() || (fs.readFileSync('functions/_x-client.js', 'utf8').match(/CLIENT_ID = '([^']*)'/) || [])[1] || '';
const SECRET = (process.env.X_CLIENT_SECRET || '').trim();
const FILE = '.x-token.enc', PICTURE = 'public/og.jpg';
if (!DRY && !SEED) { console.log('X: no account configured yet, skipping'); process.exit(0); }

const { text, pictureMatches } = buildPost({ intro: INTRO, network: 'X' });
const withPicture = pictureMatches && fs.existsSync(PICTURE);
if ([...text].length > 280) { console.error('X: post too long', [...text].length); process.exit(1); }
if (/https?:\/\/|\b[a-z0-9-]+\.(com|net|org|app|io|gov)\b/i.test(text)) { console.error('X: the text contains a web address (would cost $0.20): not posting'); process.exit(1); }
if (DRY) { console.log(text + '\n(' + [...text].length + ' characters, ' + (withPicture ? 'with today\'s picture' : 'no picture') + ')'); process.exit(0); }
if (!CLIENT_ID || !SECRET) { console.error('X post failed: ' + (!CLIENT_ID ? 'CLIENT_ID missing in functions/_x-client.js' : 'GitHub secret X_CLIENT_SECRET missing')); process.exit(0); }

// encrypted store: { refresh, userId, username, lastPosted, introDone }
const key = crypto.createHash('sha256').update('closestasteroid-x|' + SEED).digest();
const load = () => {
  try {
    const raw = Buffer.from(fs.readFileSync(FILE, 'utf8'), 'base64'), d = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8'));
  } catch { return null; } // no cache yet, or X_REFRESH_TOKEN was replaced: start again from the secret
};
const save = st => {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([c.update(JSON.stringify(st), 'utf8'), c.final()]);
  fs.writeFileSync(FILE, Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64'));
};
const api = async (path, opt = {}) => {
  const r = await fetch('https://api.x.com/2/' + path, opt);
  const body = await r.text();
  if (!r.ok) throw new Error(path + ' ' + r.status + ' ' + body.slice(0, 200) + (r.status === 402 ? ' (no API credits left? buy credits in console.x.com → Billing)' : ''));
  return body ? JSON.parse(body) : {};
};

try {
  // 1. a fresh access token: from the refresh token in the cache first, else the one in the secret (only valid once)
  const stored = load();
  let st = null, access = '';
  for (const cand of [stored, { refresh: SEED }]) {
    if (!cand?.refresh) continue;
    try {
      const t = await api('oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + Buffer.from(CLIENT_ID + ':' + SECRET).toString('base64') }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: cand.refresh, client_id: CLIENT_ID }) });
      st = { ...(cand === stored ? stored : {}), refresh: t.refresh_token || cand.refresh };
      access = t.access_token;
      save(st); // at once: the old refresh token no longer works
      break;
    } catch (err) { console.log('X: a refresh token did not work (' + (cand === stored ? 'cached' : 'secret') + '):', err.message.slice(0, 120)); }
  }
  if (!access) throw new Error('no working token: open https://closestasteroid.com/x-connect, connect @closestasteroid and paste the new code in the GitHub secret X_REFRESH_TOKEN');
  const auth = { Authorization: 'Bearer ' + access };
  if (!st.userId) { const me = await api('users/me', { headers: auth }); st.userId = me.data.id; st.username = me.data.username; save(st); }
  console.log('X: logged in as @' + st.username);

  // 2. never twice the same day (or the welcome post twice); kept in the store, so no paid read is needed
  if (INTRO && st.introDone) { console.log('X: welcome post already there'); process.exit(0); }
  if (!INTRO && st.lastPosted === today()) { console.log('X: already posted today'); process.exit(0); }

  // 3. today's picture, then the post
  let media = null;
  if (withPicture) {
    try {
      const form = new FormData();
      form.append('media', new Blob([fs.readFileSync(PICTURE)], { type: 'image/jpeg' }), 'closestasteroid.jpg');
      form.append('media_category', 'tweet_image');
      media = (await api('media/upload', { method: 'POST', headers: auth, body: form })).data.id;
    } catch (err) { console.error('X: picture not uploaded, posting the text alone:', err.message.slice(0, 160)); }
  } else console.log('X: no picture of today\'s asteroid, posting the text alone');
  const out = await api('tweets', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ text, ...(media ? { media: { media_ids: [media] } } : {}) }) });
  if (INTRO) st.introDone = true; else st.lastPosted = today();
  save(st);
  console.log('X: posted https://x.com/' + st.username + '/status/' + out.data.id + (media ? ' (with picture)' : ''));
} catch (err) { console.error('X post failed:', err.message); }
