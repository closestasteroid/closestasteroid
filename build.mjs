import { GUIDES } from './src/pages.mjs';
import { build } from 'esbuild';
import fs from 'fs';
import { createHash } from 'crypto';
// One 3D app, published as several real pages (for Google): English and French, home, Apophis 2029 and flybys.
const SITE = 'https://closestasteroid.com';
// Speed: textures that have a lighter .webp copy (the app loads those instead of the .jpg)
const WEBP = [];
(function scan(dir, rel) { for (const f of fs.readdirSync(dir)) { const full = dir + '/' + f; if (fs.statSync(full).isDirectory()) scan(full, rel + f + '/'); else if (f.endsWith('.webp') && fs.existsSync(full.replace(/\.webp$/, '.jpg'))) WEBP.push(rel + f.replace(/\.webp$/, '.jpg')); } })('public/tex', '');
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'eof', define: { __WEBP__: JSON.stringify(WEBP) } });
// Speed: the 3D app is a separate file, shared by all pages and kept in the browser cache (its name changes when its content changes)
const jsText = r.outputFiles[0].text, jsName = 'app.' + createHash('sha256').update(jsText).digest('hex').slice(0, 10) + '.js';
const tpl = fs.readFileSync('src/index.html', 'utf8');
// Speed and Google: the title and today's asteroid are written in the page itself, so they show at once, before the 3D loads
const CADD = JSON.parse(fs.readFileSync('src/cad.json', 'utf8')), jdB = Date.now() / 86400000 + 2440587.5;
const heroRow = CADD.rows.reduce((a, r) => (Math.hypot(r[2] * 149597870.7, r[3] * (jdB - r[1]) * 86400) < Math.hypot(a[2] * 149597870.7, a[3] * (jdB - a[1]) * 86400) ? r : a));
const STANDING = { en: 'Closest asteroid to Earth right now', fr: 'L’astéroïde le plus proche de la Terre en ce moment' };
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const PAGES = [
  { path: '', twin: 'fr/', lang: 'en', open: '', title: 'Closest Asteroid to Earth Today – live 3D view | closestasteroid.com',
    desc: 'Which asteroid is closest to Earth right now? Stand on it in 3D, at its real size, and explore the Solar System, comets, stars and galaxies. Updated daily from NASA/JPL data. Free.',
    nos: '<h1>Closest asteroid to Earth today</h1><p>closestasteroid.com shows, every day, the asteroid that is closest to Earth right now, from NASA/JPL close-approach data. You stand on it in 3D, at its real size, and can fly to every planet, moon, comet, nearby star, exoplanet and famous galaxy. JavaScript and WebGL are needed for the 3D view.</p>' },
  { path: 'fr/', twin: '', lang: 'fr', open: '', title: 'L’astéroïde le plus proche de la Terre aujourd’hui – en 3D | closestasteroid.com',
    desc: 'Quel astéroïde est le plus proche de la Terre en ce moment ? Tenez-vous dessus en 3D, à sa vraie taille, et explorez le Système solaire, les comètes, les étoiles et les galaxies. Mis à jour chaque jour avec les données NASA/JPL. Gratuit.',
    nos: '<h1>L’astéroïde le plus proche de la Terre aujourd’hui</h1><p>closestasteroid.com montre chaque jour l’astéroïde le plus proche de la Terre, d’après les données de la NASA/JPL. Vous êtes debout dessus en 3D, à sa vraie taille, et pouvez voler vers chaque planète, lune, comète, étoile proche, exoplanète et grande galaxie. La vue 3D demande JavaScript et WebGL.</p>' },
  { path: 'apophis-2029/', twin: 'fr/apophis-2029/', lang: 'en', open: 'apophis', title: 'Apophis 2029: the asteroid that will skim Earth on 13 April 2029 – 3D | closestasteroid.com',
    desc: 'On 13 April 2029 asteroid Apophis will pass about 32,000 km from Earth’s surface, visible to the naked eye from Europe, Africa and western Asia. Countdown, facts and a live 3D view.',
    nos: '<h1>Apophis 2029</h1><p>On 13 April 2029, asteroid 99942 Apophis will pass less than 32,000 km from Earth’s surface, closer than geostationary satellites. It will be visible to the naked eye from Europe, Africa and western Asia, and it will not hit Earth.</p>' },
  { path: 'fr/apophis-2029/', twin: 'apophis-2029/', lang: 'fr', open: 'apophis', title: 'Apophis 2029 : l’astéroïde qui frôlera la Terre le 13 avril 2029 – 3D | closestasteroid.com',
    desc: 'Le 13 avril 2029, l’astéroïde Apophis passera à environ 32 000 km de la surface de la Terre, visible à l’œil nu depuis l’Europe, l’Afrique et l’ouest de l’Asie. Compte à rebours, faits et vue 3D.',
    nos: '<h1>Apophis 2029</h1><p>Le 13 avril 2029, l’astéroïde 99942 Apophis passera à moins de 32 000 km de la surface de la Terre, plus près que les satellites géostationnaires. Il sera visible à l’œil nu depuis l’Europe, l’Afrique et l’ouest de l’Asie, et il ne touchera pas la Terre.</p>' },
  { path: 'flybys/', twin: 'fr/passages/', lang: 'en', open: 'flybys', title: 'Asteroid flybys this fortnight – close approaches to Earth | closestasteroid.com',
    desc: 'Every asteroid passing closer than 20 times the Moon’s distance in the coming days, with date, distance, size and speed, from NASA/JPL data. See each one in 3D.',
    nos: '<h1>Asteroid flybys this fortnight</h1><p>Every asteroid passing closer than 20 times the Moon’s distance, with its date, distance, size and speed, from NASA/JPL data.</p>' },
  { path: 'fr/passages/', twin: 'flybys/', lang: 'fr', open: 'flybys', title: 'Passages d’astéroïdes de la quinzaine – approches de la Terre | closestasteroid.com',
    desc: 'Chaque astéroïde qui passe à moins de 20 fois la distance de la Lune dans les prochains jours, avec date, distance, taille et vitesse, d’après la NASA/JPL. À voir en 3D.',
    nos: '<h1>Passages d’astéroïdes de la quinzaine</h1><p>Chaque astéroïde qui passe à moins de 20 fois la distance de la Lune, avec sa date, sa distance, sa taille et sa vitesse, d’après les données de la NASA/JPL.</p>' }
];
fs.mkdirSync('dist', { recursive: true });
let total = 0;
for (const p of PAGES) {
  const depth = p.path.split('/').filter(Boolean).length, base = '../'.repeat(depth), fr = p.lang === 'fr';
  const enPath = p.lang === 'en' ? p.path : p.twin, frPath = p.lang === 'fr' ? p.path : p.twin;
  const alt = `<link rel="alternate" hreflang="en" href="${SITE}/${enPath}">\n<link rel="alternate" hreflang="fr" href="${SITE}/${frPath}">\n<link rel="alternate" hreflang="x-default" href="${SITE}/${enPath}">`;
  const html = tpl.replaceAll('{{LANG}}', p.lang).replaceAll('{{TITLE}}', esc(p.title)).replaceAll('{{DESC}}', esc(p.desc)).replaceAll('{{CANON}}', `${SITE}/${p.path}`)
    .replace('{{ALT}}', alt).replace('{{NAVFLY}}', fr ? '/fr/passages/' : '/flybys/').replace('{{NAVAPO}}', fr ? '/fr/apophis-2029/' : '/apophis-2029/')
    .replace('{{NOSCRIPT}}', p.nos).replace('{{PAGE}}', JSON.stringify({ base, lang: p.lang, open: p.open }))
    .replace('{{STANDING}}', STANDING[p.lang]).replace('{{ASTNAME}}', esc(heroRow[0])).replace('<script>/*BUNDLE*/</script>', `<script defer src="/${jsName}"></script>`);
  fs.mkdirSync('dist/' + p.path, { recursive: true });
  fs.writeFileSync('dist/' + p.path + 'index.html', html); total += html.length;
}
// static files (textures, share image)
fs.cpSync('public', 'dist', { recursive: true });
fs.writeFileSync('dist/' + jsName, jsText);
// browser cache rules for Cloudflare Pages: the app file never changes under the same name; textures and fonts rarely change
fs.writeFileSync('dist/_headers', `/app.*\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/tex/*\n  Cache-Control: public, max-age=604800\n`);

// ---------- one text page per "asteroid of the day" (EN + FR), and an archive list: real text that search engines and ad networks can read
const AU = 149597870.7, LD = 384400;
const arch = fs.existsSync('data/archive.json') ? JSON.parse(fs.readFileSync('data/archive.json', 'utf8')) : [];
const slug = d => d.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const diam = (H, p) => 1329 / Math.sqrt(p) * Math.pow(10, -H / 5) * 1000; // metres
const REFS = [[1.7, 'a person', 'une personne'], [4.5, 'a car', 'une voiture'], [12, 'a bus', 'un bus'], [30, 'a blue whale', 'une baleine bleue'], [45, 'a 15-storey building', 'un immeuble de 15 étages'], [93, 'the Statue of Liberty', 'la statue de la Liberté'], [330, 'the Eiffel Tower', 'la tour Eiffel'], [828, 'the Burj Khalifa', 'la Burj Khalifa']];
const near = m => REFS.reduce((a, b) => (Math.abs(Math.log(b[0] / m)) < Math.abs(Math.log(a[0] / m)) ? b : a));
const num = (x, fr, d = 0) => x.toLocaleString(fr ? 'fr-FR' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d });
const fmtM = (m, fr) => m < 1000 ? num(m, fr, m < 10 ? 1 : 0) + ' m' : num(m / 1000, fr, 1) + ' km';
const when = (jd, fr) => new Date((jd - 2440587.5) * 86400000).toLocaleString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
const dateTxt = (d, fr) => new Date(d + 'T12:00:00Z').toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const shell = (fr, path, twin, title, desc, body) => `<!DOCTYPE html><html lang="${fr ? 'fr' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}/${path}">
<link rel="alternate" hreflang="${fr ? 'fr' : 'en'}" href="${SITE}/${path}"><link rel="alternate" hreflang="${fr ? 'en' : 'fr'}" href="${SITE}/${twin}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/og.jpg"><meta name="twitter:card" content="summary_large_image">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1508701247075470" crossorigin="anonymous"></script>
<style>@font-face{font-family:Inter;font-weight:400;font-display:swap;src:url(/fonts/inter-latin-400-normal.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:500;font-display:swap;src:url(/fonts/inter-latin-500-normal.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:600;font-display:swap;src:url(/fonts/inter-latin-600-normal.woff2) format('woff2')}@font-face{font-family:'Space Grotesk';font-weight:500;font-display:swap;src:url(/fonts/space-grotesk-latin-500-normal.woff2) format('woff2')}@font-face{font-family:'Space Grotesk';font-weight:700;font-display:swap;src:url(/fonts/space-grotesk-latin-700-normal.woff2) format('woff2')}body{margin:0;background:#04060c;color:#e8ecf2;font:17px/1.65 Inter,system-ui,sans-serif}a{color:#ffb547}header{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,40px);border-bottom:1px solid #1c2333}header a{color:#e8ecf2;text-decoration:none;font:700 20px "Space Grotesk",sans-serif}nav a{font:500 15px Inter,sans-serif;margin-left:18px;color:#c9d1dd}main{max-width:720px;margin:0 auto;padding:32px 20px 60px}h1{font:700 clamp(30px,5vw,44px)/1.1 "Space Grotesk",sans-serif;margin:0 0 18px}h2{font:600 22px "Space Grotesk",sans-serif;margin:34px 0 8px}.big{display:inline-block;margin:22px 0;padding:12px 20px;border-radius:999px;background:#ffb547;color:#1a1206;font-weight:600;text-decoration:none}table{border-collapse:collapse;width:100%}td,th{padding:8px;border-bottom:1px solid #1c2333;text-align:left}small,.note{color:#97a2b2}</style>
</head><body><header><a href="/${fr ? 'fr/' : ''}">closestasteroid</a><nav><a href="/${fr ? 'fr/passages/' : 'flybys/'}">${fr ? 'Passages' : 'Flybys'}</a><a href="/${fr ? 'fr/archives/' : 'archive/'}">${fr ? 'Archives' : 'Archive'}</a><a href="/${twin}">${fr ? 'EN' : 'FR'}</a></nav></header><main>${body}</main><footer style="max-width:720px;margin:0 auto;padding:0 20px 40px;color:#97a2b2;font-size:14px;line-height:2">${(fr ? [['fr/taille-des-asteroides/', 'Taille des astéroïdes'], ['fr/asteroides-dangereux/', 'Sont-ils dangereux ?'], ['fr/guide-apophis-2029/', 'Apophis 2029'], ['fr/a-propos/', 'À propos']] : [['how-big-are-asteroids/', 'How big are asteroids?'], ['are-asteroids-dangerous/', 'Are they dangerous?'], ['apophis-2029-guide/', 'Apophis 2029 guide'], ['about/', 'About']]).map(([u, l]) => `<a href="/${u}">${l}</a>`).join(' · ')}<br><a href="/${fr ? 'fr/mentions-legales/' : 'legal/'}">${fr ? 'Mentions légales et confidentialité' : 'Legal notice and privacy'}</a> · <a href="/${fr ? 'fr/archives/' : 'archive/'}">${fr ? 'Archives' : 'Archive'}</a></footer></body></html>`;
const extra = [];
const byAst = {};
for (const e of arch) {
  (byAst[e.des] = byAst[e.des] || { a: e, now: [], ca: [] }).now.push(e);
  if (e.ca) (byAst[e.ca.des] = byAst[e.ca.des] || { a: e.ca, now: [], ca: [] }).ca.push(e);
}
const apath = (des, fr) => `/${fr ? 'fr/asteroide/' : 'asteroid/'}${slug(des)}/`;
for (const [des, { a, now: nowDays, ca: caDays }] of Object.entries(byAst)) {
  const past = a.jd < Date.now() / 86400000 + 2440587.5, km = a.dist * AU, lo = diam(a.h, 0.25), hi = diam(a.h, 0.05), mid = diam(a.h, 0.14), ref = near(mid), s = slug(des);
  const first = (nowDays[0] || caDays[0]).date;
  for (const fr of [false, true]) {
    const path = fr ? `fr/asteroide/${s}/` : `asteroid/${s}/`, twin = fr ? `asteroid/${s}/` : `fr/asteroide/${s}/`;
    const list = ds => ds.map(d => dateTxt(d.date, fr)).join(', ');
    const title = fr ? `Astéroïde ${des} : taille, distance et passage près de la Terre (${dateTxt(first, true)})` : `Asteroid ${des}: size, distance and Earth flyby (${dateTxt(first, false)})`;
    const desc = fr ? `${des} ${past ? 'est passé' : 'passera'} à ${num(km, true)} km de la Terre (${num(km / LD, true, 2)} fois la distance Terre-Lune), à ${num(a.v, true, 1)} km/s. Taille, comparaison et vue 3D.` : `${des} ${past ? 'passed' : 'will pass'} ${num(km, false)} km from Earth (${num(km / LD, false, 2)} times the Earth–Moon distance) at ${num(a.v, false, 1)} km/s. Size, comparison and 3D view.`;
    const roles = [];
    if (nowDays.length) roles.push(fr ? `Le ${esc(list(nowDays))}, <strong>${esc(des)}</strong> était l’astéroïde connu le plus proche de la Terre.` : `On ${esc(list(nowDays))}, <strong>${esc(des)}</strong> was the closest known asteroid to Earth.`);
    if (caDays.length) roles.push(fr ? `Le ${esc(list(caDays))}, <strong>${esc(des)}</strong> ${past ? 'a fait' : 'fait'} le passage le plus proche de la journée.` : `On ${esc(list(caDays))}, <strong>${esc(des)}</strong> ${past ? 'made' : 'makes'} the closest flyby of the day.`);
    const others = [];
    for (const d of nowDays) if (d.ca && d.ca.des !== des) others.push(fr ? `Ce jour-là, le passage le plus proche de la journée était celui de <a href="${apath(d.ca.des, true)}">${esc(d.ca.des)}</a>.` : `That day, the closest flyby of the day was made by <a href="${apath(d.ca.des, false)}">${esc(d.ca.des)}</a>.`);
    for (const d of caDays) if (d.des !== des) others.push(fr ? `Ce jour-là, l’astéroïde le plus proche de la Terre était <a href="${apath(d.des, true)}">${esc(d.des)}</a> : passé plus tôt, il était encore plus près.` : `That day, the closest asteroid to Earth was <a href="${apath(d.des, false)}">${esc(d.des)}</a>: it had passed earlier and was still nearer.`);
    const safe = hi < 25 ? (fr ? ' Un objet de cette taille se désintégrerait très probablement dans l’atmosphère s’il la rencontrait.' : ' An object this small would most likely burn up in the atmosphere if it ever hit it.') : '';
    const body = fr ? `<h1>Astéroïde ${esc(des)}</h1>
<p>${roles.join(' ')} Il ${past ? 'est passé' : 'passera'} au plus près le <strong>${esc(when(a.jd, true))}</strong>, à <strong>${num(km, true)} km</strong> de la Terre, soit ${num(km / LD, true, 2)} fois la distance Terre-Lune, à ${num(a.v, true, 1)} km/s par rapport à la Terre. ${others.join(' ')}</p>
<h2>Quelle est sa taille ?</h2><p>On estime sa taille d’après son éclat (magnitude absolue H = ${num(a.h, true, 1)}) : entre ${fmtM(lo, true)} et ${fmtM(hi, true)}, le plus probablement environ ${fmtM(mid, true)}, une taille comparable à ${ref[2]}. Sa forme réelle n’est pas connue.</p>
<h2>Est-il dangereux ?</h2><p>Non : ${past ? 'il est passé' : 'il passera'} ${km < LD ? 'plus près que la Lune, mais sans toucher la Terre' : 'plus loin que la Lune'}.${safe}</p>
<h2>Le voir en 3D</h2><p>Sur closestasteroid.com, vous êtes debout sur l’astéroïde le plus proche du moment, à sa vraie taille, avec la Terre dans le ciel.</p><a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>
<p class="note">Données : <a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(des)}">NASA/JPL, base des petits corps</a> et base des approches proches. Taille estimée avec un albédo de 0,05 à 0,25.</p>`
      : `<h1>Asteroid ${esc(des)}</h1>
<p>${roles.join(' ')} It ${past ? 'made' : 'will make'} its closest approach on <strong>${esc(when(a.jd, false))}</strong>, <strong>${num(km, false)} km</strong> from Earth — ${num(km / LD, false, 2)} times the Earth–Moon distance — at ${num(a.v, false, 1)} km/s relative to Earth. ${others.join(' ')}</p>
<h2>How big is it?</h2><p>Its size is estimated from its brightness (absolute magnitude H = ${num(a.h, false, 1)}): between ${fmtM(lo, false)} and ${fmtM(hi, false)} across, most likely about ${fmtM(mid, false)} — roughly the size of ${ref[1]}. Its real shape is unknown.</p>
<h2>Is it dangerous?</h2><p>No: ${past ? 'it passed' : 'it will pass'} ${km < LD ? 'closer than the Moon, but without hitting Earth' : 'farther away than the Moon'}.${safe}</p>
<h2>See it in 3D</h2><p>On closestasteroid.com you stand on the asteroid closest to Earth right now, at its real size, with Earth hanging in the sky.</p><a class="big" href="/">See it in 3D</a>
<p class="note">Data: <a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(des)}">NASA/JPL Small-Body Database</a> and Close-Approach Data. Size estimated with an albedo of 0.05 to 0.25.</p>`;
    fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body)); extra.push({ path, twin, fr });
  }
}
for (const fr of [false, true]) {
  const path = fr ? 'fr/archives/' : 'archive/', twin = fr ? 'archive/' : 'fr/archives/';
  const title = fr ? 'Archives : l’astéroïde le plus proche de la Terre, jour après jour' : 'Archive: the closest asteroid to Earth, day by day';
  const desc = fr ? 'Chaque jour, l’astéroïde connu le plus proche de la Terre et le passage le plus proche de la journée (distance minimale et taille), d’après la NASA/JPL.' : 'Every day, the closest known asteroid to Earth and the closest flyby of the day (minimum distance and size), from NASA/JPL data.';
  const cell = x => x ? `<a href="${apath(x.des, fr)}">${esc(x.des)}</a><br><small>${num(x.dist * AU, fr)} km · ≈ ${fmtM(diam(x.h, 0.14), fr)}</small>` : '–';
  const rowsH = arch.slice().reverse().map(a => `<tr><td>${dateTxt(a.date, fr)}</td><td>${cell(a)}</td><td>${cell(a.ca)}</td></tr>`).join('');
  const body = `<h1>${esc(title)}</h1><p>${esc(desc)}</p><table><tr><th>${fr ? 'Jour' : 'Day'}</th><th>${fr ? 'Le plus proche de la Terre' : 'Closest to Earth'}</th><th>${fr ? 'Passage le plus proche du jour' : 'Closest flyby of the day'}</th></tr>${rowsH}</table><a class="big" href="/${fr ? 'fr/' : ''}">${fr ? 'Voir l’astéroïde du jour en 3D' : 'See today’s asteroid in 3D'}</a>`;
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body)); extra.push({ path, twin, fr });
}

// ---------- evergreen guides (EN + FR)
for (const [en, frp, make] of GUIDES) for (const fr of [false, true]) {
  const path = fr ? frp : en, twin = fr ? en : frp, p = make(fr, { num, fmtM, diam, near });
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, p.title, p.desc, p.body)); extra.push({ path, twin, fr });
}

// ---------- legal notice + privacy (French law LCEN + GDPR), EN and FR
const ED = { name: 'Romain Boucher', addr: '26 rue la Beurron, 78790 Arnouville-lès-Mantes, France', tel: '+33 6 76 98 27 19', telFr: '06 76 98 27 19', mail: 'monpotagerenpoche.app@gmail.com', siren: '999 739 048', siret: '999 739 048 00018' };
const HOST = 'Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA · +1 650 319 8930 · <a href="https://www.cloudflare.com/">cloudflare.com</a>';
for (const fr of [false, true]) {
  const path = fr ? 'fr/mentions-legales/' : 'legal/', twin = fr ? 'legal/' : 'fr/mentions-legales/';
  const title = fr ? 'Mentions légales et confidentialité' : 'Legal notice and privacy';
  const desc = fr ? 'Éditeur, hébergeur et données personnelles de closestasteroid.com.' : 'Publisher, host and personal data at closestasteroid.com.';
  const mail = `<a href="mailto:${ED.mail}">${ED.mail}</a>`;
  const body = fr ? `<h1>${title}</h1>
<h2>Éditeur du site</h2><p>${ED.name}, entrepreneur individuel (EI, micro-entreprise)<br>${ED.addr}<br>Téléphone : ${ED.telFr}<br>E-mail : ${mail}<br>SIREN ${ED.siren} · SIRET ${ED.siret}, immatriculé au Registre national des entreprises (RNE)<br>Directeur de la publication : ${ED.name}</p>
<h2>Hébergeur</h2><p>${HOST}</p>
<h2>Données personnelles</h2><p>Le site ne demande ni compte, ni inscription, ni formulaire. Il ne dépose lui-même aucun cookie ; seuls les cookies publicitaires de Google décrits plus bas peuvent l’être, avec votre accord.</p>
<p>Vos préférences (langue, mode fluide) sont gardées uniquement dans votre navigateur (stockage local). Elles ne nous sont jamais envoyées et vous pouvez les effacer en vidant les données du site dans votre navigateur.</p>
<p>Comme tout hébergeur, Cloudflare traite techniquement votre adresse IP pour afficher les pages et protéger le site contre les abus. La fréquentation est mesurée sans cookie (Cloudflare Web Analytics), uniquement sous forme de statistiques globales qui ne permettent pas de vous identifier. Les polices de caractères sont hébergées sur le site lui-même : aucune requête n’est envoyée à Google Fonts.</p>
<p><strong>Publicité.</strong> Le site est financé par la publicité de Google AdSense. Google et ses partenaires peuvent utiliser des cookies ou des identifiants pour afficher des annonces et mesurer leur efficacité. Si vous êtes dans l’Union européenne, au Royaume-Uni ou en Suisse, votre accord vous est demandé avant toute publicité personnalisée, et vous pouvez le modifier à tout moment par le lien « Confidentialité » affiché par Google. Pour en savoir plus : <a href="https://policies.google.com/technologies/partner-sites">comment Google utilise les données des sites partenaires</a>.</p>
<p>Vous disposez des droits d’accès, de rectification, d’effacement et d’opposition prévus par le RGPD : écrivez à ${mail}. Vous pouvez aussi adresser une réclamation à la <a href="https://www.cnil.fr/">CNIL</a>.</p>
<h2>Contenus et données</h2><p>Les données des astéroïdes proviennent de la NASA/JPL (données publiques). Les textes, le code et les visuels créés pour le site appartiennent à l’éditeur. Les autres sources et leurs licences sont listées dans le site, rubrique « Crédits ». Les positions sont calculées à partir d’éléments orbitaux arrondis : c’est une visualisation, pas un outil scientifique ou de navigation.</p>
<p class="note">Mise à jour : 6 décembre 2026.</p>`
  : `<h1>${title}</h1>
<h2>Publisher</h2><p>${ED.name}, sole trader (entrepreneur individuel, micro-entreprise, France)<br>${ED.addr}<br>Phone: ${ED.tel}<br>Email: ${mail}<br>SIREN ${ED.siren} · SIRET ${ED.siret}, French national business register (RNE)<br>Publication director: ${ED.name}</p>
<h2>Host</h2><p>${HOST}</p>
<h2>Personal data</h2><p>The site asks for no account, sign-up or form. It sets no cookie itself; only Google’s advertising cookies described below may be set, with your consent.</p>
<p>Your preferences (language, smooth mode) are kept only in your browser (local storage). They are never sent to us, and you can erase them by clearing this site’s data in your browser.</p>
<p>Like any host, Cloudflare technically processes your IP address to serve pages and protect the site against abuse. Traffic is measured without cookies (Cloudflare Web Analytics), only as overall statistics that cannot identify you. Fonts are hosted on the site itself: no request is sent to Google Fonts.</p>
<p><strong>Advertising.</strong> The site is funded by Google AdSense ads. Google and its partners may use cookies or identifiers to show ads and measure their performance. If you are in the European Union, the UK or Switzerland, your consent is asked before any personalised advertising, and you can change it at any time with the “Privacy” link shown by Google. Learn more: <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>.</p>
<p>You have the rights of access, correction, erasure and objection under the GDPR: write to ${mail}. You can also complain to the French data protection authority, the <a href="https://www.cnil.fr/">CNIL</a>.</p>
<h2>Content and data</h2><p>Asteroid data comes from NASA/JPL (public data). Texts, code and visuals created for the site belong to the publisher. Other sources and their licences are listed in the site, under “Credits”. Positions are computed from rounded orbital elements: this is a visualisation, not a scientific or navigation tool.</p>
<p class="note">Last updated: 6 December 2026.</p>`;
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body));
}

// for search engines
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  [...PAGES.map(p => ({ path: p.path, twin: p.twin, fr: p.lang === 'fr' })), ...extra].map(p => { const en = p.fr ? p.twin : p.path, frp = p.fr ? p.path : p.twin;
    return `  <url><loc>${SITE}/${p.path}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${SITE}/${en}"/><xhtml:link rel="alternate" hreflang="fr" href="${SITE}/${frp}"/></url>`; }).join('\n') + '\n</urlset>\n');
console.log('ok', PAGES.length, '3D pages,', extra.length, 'text pages,', (total / PAGES.length / 1024).toFixed(0), 'KB each + shared', jsName, (jsText.length / 1024).toFixed(0), 'KB;', WEBP.length, 'webp textures; hero:', heroRow[0]);

