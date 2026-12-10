// Daily Mastodon post: exactly the same text as on Bluesky (scripts/post-text.mjs); Mastodon builds the link card itself from the page.
// Does nothing until the GitHub secret MASTODON_TOKEN exists (Préférences → Développement → Nouvelle application → « Votre jeton d'accès »).
// Optional secret MASTODON_INSTANCE (default mastodon.social), if the account lives on another server.
// Usage: node scripts/mastodon.mjs          → posts today's asteroid (never twice the same day)
//        node scripts/mastodon.mjs --intro  → one-off welcome post, pinned, and marks the account as a bot
//        node scripts/mastodon.mjs --dry    → only prints the post
import crypto from 'crypto';
import { buildPost, today } from './post-text.mjs';

const DRY = process.argv.includes('--dry'), INTRO = process.argv.includes('--intro');
const TOKEN = (process.env.MASTODON_TOKEN || '').trim();
const INSTANCE = (process.env.MASTODON_INSTANCE || 'mastodon.social').trim().replace(/^https?:\/\//, '').replace(/^@?[^@/]*@/, '').replace(/\/.*$/, '').toLowerCase() || 'mastodon.social';
if (!DRY && !TOKEN) { console.log('Mastodon: no account configured yet, skipping'); process.exit(0); }

const { text, des } = buildPost({ intro: INTRO, network: 'Mastodon' });
if ([...text].length > 500) { console.error('Mastodon: post too long', [...text].length); process.exit(1); }
if (DRY) { console.log(text + '\n(' + [...text].length + ' characters, server ' + INSTANCE + ')'); process.exit(0); }

const API = `https://${INSTANCE}/api/v1/`;
const call = async (method, path, body, extra = {}) => {
  const r = await fetch(API + path, { method, headers: { Authorization: 'Bearer ' + TOKEN, ...(body ? { 'Content-Type': 'application/json' } : {}), ...extra }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!r.ok) throw new Error(method + ' ' + path + ' ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
};
try {
  const me = await call('GET', 'accounts/verify_credentials');
  console.log('Mastodon: logged in as @' + me.username + '@' + INSTANCE);
  // do not post twice the same day (or the welcome post twice)
  const mine = await call('GET', `accounts/${me.id}/statuses?limit=10&exclude_replies=true&exclude_reblogs=true`);
  if (INTRO && mine.some(p => (p.content || '').includes('Hello Mastodon'))) { console.log('Mastodon: welcome post already there'); process.exit(0); }
  if (!INTRO && mine.some(p => (p.content || '').includes(des) && (p.created_at || '').slice(0, 10) === today())) { console.log('Mastodon: already posted today'); process.exit(0); }
  const out = await call('POST', 'statuses', { status: text, visibility: 'public', language: 'en' }, { 'Idempotency-Key': 'closestasteroid-' + crypto.createHash('sha256').update(today() + text + Math.floor(Date.now() / 6e5)).digest('hex').slice(0, 32) });
  console.log('Mastodon: posted', out.url);
  if (INTRO) {
    try { await call('POST', `statuses/${out.id}/pin`); console.log('Mastodon: pinned'); } catch (err) { console.error('Mastodon: could not pin:', err.message); }
    // honest label: Mastodon shows a "bot" badge on automated accounts
    try { await call('PATCH', 'accounts/update_credentials', { bot: true }); console.log('Mastodon: account marked as automated'); } catch (err) { console.error('Mastodon: could not mark as bot:', err.message); }
  }
} catch (err) { console.error('Mastodon post failed:', err.message); }
