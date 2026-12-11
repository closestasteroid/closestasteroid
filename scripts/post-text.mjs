// The daily social post, shared by every network (Bluesky, Mastodon, Threads): one text, written once.
// buildPost({ intro, network }) → { text, url, linkUrl, linkText, cardTitle, cardDescription, tags, des, pictureMatches }
import fs from 'fs';

const AU = 149597870.7, LD = 384400;
export const SITE = 'https://closestasteroid.com';
const slug = d => d.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const diam = H => 1329 / Math.sqrt(0.14) * Math.pow(10, -H / 5) * 1000;
const fmtKm = km => Math.round(km / 1000) * 1000 >= 1e6 ? (km / 1e6).toFixed(2) + ' million km' : (Math.round(km / 1000) * 1000).toLocaleString('en-US') + ' km';
const fmtM = m => m < 10 ? m.toFixed(1) + ' m' : m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(1) + ' km';
const REFS = [[1.7, 'a person'], [4.5, 'a car'], [12, 'a bus'], [30, 'a blue whale'], [45, 'a 15-storey building'], [93, 'the Statue of Liberty'], [330, 'the Eiffel Tower']];
const like = m => REFS.reduce((a, b) => (Math.abs(Math.log(b[0] / m)) < Math.abs(Math.log(a[0] / m)) ? b : a))[1];
export const TAGS = ['asteroid', 'space', 'astronomy'];

export function buildPost({ intro = false, network = 'Bluesky' } = {}) {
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
  // "Closest flyby today" is always shown, even when it is the same asteroid as the closest one right now
  const flyby = !e.ca ? null
    : e.ca.des !== e.des ? `Closest flyby today: ${e.ca.des}, ${fmtKm(caKm)} from Earth.`
    : passed ? `Closest flyby today: ${e.ca.des} too.`
    : `Closest flyby today: ${e.ca.des} too, at ${fmtKm(caKm)} (${caTime}).`;
  if (flyby) lines.push(flyby);
  lines.push('Stand on it in 3D, at real size:');
  const hashtags = TAGS.map(t => '#' + t).join(' ');
  // X: no web address in the text (a post with a link costs $0.20 instead of $0.015 there); the address is written on the picture and in the bio
  const compose = ls => network === 'X' ? ls.join('\n').replace(/:$/, ' (link in bio).') + '\n' + hashtags : ls.join('\n') + '\n' + url + '\n' + hashtags;
  let text = compose(lines);
  // safety: if the flyby line makes the post too long for the network (X 280, Bluesky 300 characters), leave it out rather than fail
  const max = network === 'X' ? 280 : network === 'Bluesky' ? 300 : 500;
  if (flyby && [...text].length > max) text = compose(lines.filter(l => l !== flyby));
  let linkUrl = url, linkText = url, cardTitle = `Asteroid ${e.des}: size, distance and Earth flyby`;
  if (intro) { // one-off welcome post, pinned on the profile
    linkUrl = SITE + '/'; linkText = 'closestasteroid.com'; cardTitle = 'Closest Asteroid to Earth Today – live 3D view';
    // Bluesky turns "closestasteroid.com" into a link card itself; Mastodon and Threads need the full address to show the preview picture
    const site = network === 'Bluesky' ? 'closestasteroid.com' : network === 'X' ? 'our website (link in bio)' : SITE;
    text = `Hello ${network}! Every day, this account posts the asteroid that is closest to Earth right now, from NASA/JPL data.\nOn ${site} you can stand on it in 3D, at its real size, with Earth hanging in the sky. Most days it's a rock the size of a car.\n` + hashtags;
    if (network === 'X') text = text.replace('the asteroid that is closest', 'the asteroid closest'); // X: 280 characters max
  }
  // the preview picture (public/og.jpg, made by scripts/snapshot.mjs) must show the asteroid named in the post
  let og = {}; try { og = JSON.parse(fs.readFileSync('public/og.json', 'utf8')); } catch {}
  return { text, url, linkUrl, linkText, cardTitle, tags: TAGS, des: e.des, pictureMatches: intro || og.des === e.des,
    cardDescription: 'Stand on the asteroid closest to Earth today, in 3D, at its real size. Updated daily from NASA/JPL data.' };
}

// "2026-12-08" in UTC: every network posts at most once per UTC day
export const today = () => new Date().toISOString().slice(0, 10);
