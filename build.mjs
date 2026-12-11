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
// Site links (both languages): footer strip of the 3D pages, footer of the text pages. Lets visitors and crawlers reach every guide from any page.
const LINKS = [['guides/', 'fr/guides/', 'Guides', 'Guides', 'lGuides'], ['about/', 'fr/a-propos/', 'About', 'À propos', 'lAbout'], ['archive/', 'fr/archives/', 'Archive', 'Archives', 'lArchive'], ['closest-asteroid-flybys-ever/', 'fr/passages-les-plus-proches/', 'Records', 'Records', 'lRecords'], ['legal/', 'fr/mentions-legales/', 'Legal notice & privacy', 'Mentions légales et confidentialité', 'lLegal']];
const footLinks = fr => LINKS.map(([en, f, le, lf, k]) => `<a href="/${fr ? f : en}" data-hen="/${en}" data-hfr="/${f}" data-t="${k}">${fr ? lf : le}</a>`).join('');
fs.mkdirSync('dist', { recursive: true });
let total = 0;
for (const p of PAGES) {
  const depth = p.path.split('/').filter(Boolean).length, base = '../'.repeat(depth), fr = p.lang === 'fr';
  const enPath = p.lang === 'en' ? p.path : p.twin, frPath = p.lang === 'fr' ? p.path : p.twin;
  const alt = `<link rel="alternate" hreflang="en" href="${SITE}/${enPath}">\n<link rel="alternate" hreflang="fr" href="${SITE}/${frPath}">\n<link rel="alternate" hreflang="x-default" href="${SITE}/${enPath}">`;
  const html = tpl.replaceAll('{{LANG}}', p.lang).replaceAll('{{TITLE}}', esc(p.title)).replaceAll('{{DESC}}', esc(p.desc)).replaceAll('{{CANON}}', `${SITE}/${p.path}`)
    .replace('{{ALT}}', alt).replace('{{NAVFLY}}', fr ? '/fr/passages/' : '/flybys/').replace('{{NAVAPO}}', fr ? '/fr/apophis-2029/' : '/apophis-2029/')
    .replace('{{NAVGUI}}', fr ? '/fr/guides/' : '/guides/').replace('{{FOOTLINKS}}', footLinks(fr)).replace('{{NOSCRIPT}}', p.nos).replace('{{PAGE}}', JSON.stringify({ base, lang: p.lang, open: p.open }))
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
const EXTRA = fs.existsSync('data/extra.json') ? JSON.parse(fs.readFileSync('data/extra.json', 'utf8')) : null;
// every guide, for the footer of text pages and the Guides page: [enPath, frPath, EN label, FR label]
const GUIDE_LINKS = [['how-big-are-asteroids/', 'fr/taille-des-asteroides/', 'How big are asteroids?', 'Taille des astéroïdes'], ['are-asteroids-dangerous/', 'fr/asteroides-dangereux/', 'Are they dangerous?', 'Sont-ils dangereux ?'],
  ['asteroid-comet-meteor-difference/', 'fr/asteroide-comete-meteore-difference/', 'Asteroid, comet, meteor?', 'Astéroïde, comète, météore ?'], ['how-asteroids-are-found/', 'fr/comment-on-trouve-les-asteroides/', 'How asteroids are found', 'Comment on les découvre'],
  ...(EXTRA ? [['coming-asteroid-flybys/', 'fr/prochains-grands-passages/', 'Big flybys coming', 'Prochains grands passages']] : []), ['apophis-2029-guide/', 'fr/guide-apophis-2029/', 'Apophis 2029 guide', 'Apophis 2029']];
// structured data for text pages: the page, the site it belongs to, and its breadcrumb trail (Home > [Archive >] page)
const ldJson = (fr, path, title, desc) => {
  const home = SITE + '/' + (fr ? 'fr/' : ''), crumbs = [[fr ? 'Accueil' : 'Home', home]];
  if (/^(fr\/)?asteroide?\//.test(path)) crumbs.push([fr ? 'Archives' : 'Archive', SITE + (fr ? '/fr/archives/' : '/archive/')]);
  crumbs.push([title, SITE + '/' + path]);
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': SITE + '/' + path, url: SITE + '/' + path, name: title, description: desc, inLanguage: fr ? 'fr' : 'en', isPartOf: { '@type': 'WebSite', name: 'Closest Asteroid Today', url: SITE + '/' } },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] }).replace(/</g, '\\u003c');
};
const shell = (fr, path, twin, title, desc, body, ads = true) => `<!DOCTYPE html><html lang="${fr ? 'fr' : 'en'}"><head><meta charset="utf-8"><script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "891e7acb27a0426dbbf68030e6c7f04d"}'></script><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/favicon.ico?v=3" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png?v=3"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=3"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3"><link rel="manifest" href="/site.webmanifest"><link rel="me" href="https://mastodon.social/@closestasteroid">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}/${path}">
<link rel="alternate" hreflang="${fr ? 'fr' : 'en'}" href="${SITE}/${path}"><link rel="alternate" hreflang="${fr ? 'en' : 'fr'}" href="${SITE}/${twin}"><link rel="alternate" hreflang="x-default" href="${SITE}/${fr ? twin : path}">
<meta property="og:type" content="article"><meta property="og:url" content="${SITE}/${path}"><meta property="og:site_name" content="closestasteroid.com"><meta property="og:locale" content="${fr ? 'fr_FR' : 'en_GB'}">
<script type="application/ld+json">${ldJson(fr, path, title, desc)}</script>
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/og.jpg"><meta name="twitter:card" content="summary_large_image">
${ads ? '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1508701247075470" crossorigin="anonymous"></script>' : ''}
<style>@font-face{font-family:Inter;font-weight:400;font-display:swap;src:url(/fonts/inter-latin-400-normal.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:500;font-display:swap;src:url(/fonts/inter-latin-500-normal.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:600;font-display:swap;src:url(/fonts/inter-latin-600-normal.woff2) format('woff2')}@font-face{font-family:'Space Grotesk';font-weight:500;font-display:swap;src:url(/fonts/space-grotesk-latin-500-normal.woff2) format('woff2')}@font-face{font-family:'Space Grotesk';font-weight:700;font-display:swap;src:url(/fonts/space-grotesk-latin-700-normal.woff2) format('woff2')}body{margin:0;background:#04060c;color:#e8ecf2;font:17px/1.65 Inter,system-ui,sans-serif}a{color:#ffb547}header{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,40px);border-bottom:1px solid #1c2333}header a{color:#e8ecf2;text-decoration:none;font:700 20px "Space Grotesk",sans-serif}nav a{font:500 15px Inter,sans-serif;margin-left:18px;color:#c9d1dd}main{max-width:720px;margin:0 auto;padding:32px 20px 60px}h1{font:700 clamp(30px,5vw,44px)/1.1 "Space Grotesk",sans-serif;margin:0 0 18px}h2{font:600 22px "Space Grotesk",sans-serif;margin:34px 0 8px}.big{display:inline-block;margin:22px 0;padding:12px 20px;border-radius:999px;background:#ffb547;color:#1a1206;font-weight:600;text-decoration:none}table{border-collapse:collapse;width:100%}td,th{padding:8px;border-bottom:1px solid #1c2333;text-align:left}small,.note{color:#97a2b2}</style>
</head><body><header><a href="/${fr ? 'fr/' : ''}">closestasteroid</a><nav><a href="/${fr ? 'fr/passages/' : 'flybys/'}">${fr ? 'Passages' : 'Flybys'}</a><a href="/${fr ? 'fr/guides/' : 'guides/'}">Guides</a><a href="/${twin}">${fr ? 'EN' : 'FR'}</a></nav></header><main>${body}</main><footer style="max-width:720px;margin:0 auto;padding:0 20px 40px;color:#97a2b2;font-size:14px;line-height:2">${GUIDE_LINKS.map(([en, f, le, lf]) => `<a href="/${fr ? f : en}">${fr ? lf : le}</a>`).join(' · ')}<br>${LINKS.filter(l => l[0] !== 'guides/').map(([en, f, le, lf]) => `<a href="/${fr ? f : en}">${fr ? lf : le}</a>`).join(' · ')}</footer></body></html>`;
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
    if (nowDays.length && list(nowDays) === list(caDays)) roles.push(fr ? `Le ${esc(list(nowDays))}, <strong>${esc(des)}</strong> était l’astéroïde connu le plus proche de la Terre, et ${past ? 'a fait' : 'fait'} aussi le passage le plus proche de la journée.` : `On ${esc(list(nowDays))}, <strong>${esc(des)}</strong> was the closest known asteroid to Earth, and ${past ? 'made' : 'makes'} the closest flyby of the day too.`);
    else if (nowDays.length) roles.push(fr ? `Le ${esc(list(nowDays))}, <strong>${esc(des)}</strong> était l’astéroïde connu le plus proche de la Terre.` : `On ${esc(list(nowDays))}, <strong>${esc(des)}</strong> was the closest known asteroid to Earth.`);
    if (caDays.length && list(nowDays) !== list(caDays)) roles.push(fr ? `Le ${esc(list(caDays))}, <strong>${esc(des)}</strong> ${past ? 'a fait' : 'fait'} le passage le plus proche de la journée.` : `On ${esc(list(caDays))}, <strong>${esc(des)}</strong> ${past ? 'made' : 'makes'} the closest flyby of the day.`);
    const others = [];
    for (const d of nowDays) if (d.ca && d.ca.des !== des) others.push(fr ? `Ce jour-là, le passage le plus proche de la journée était celui de <a href="${apath(d.ca.des, true)}">${esc(d.ca.des)}</a>.` : `That day, the closest flyby of the day was made by <a href="${apath(d.ca.des, false)}">${esc(d.ca.des)}</a>.`);
    for (const d of caDays) if (d.des !== des) others.push(fr ? `Ce jour-là, l’astéroïde le plus proche de la Terre était <a href="${apath(d.des, true)}">${esc(d.des)}</a> : passé plus tôt, il était encore plus près.` : `That day, the closest asteroid to Earth was <a href="${apath(d.des, false)}">${esc(d.des)}</a>: it had passed earlier and was still nearer.`);
    const safe = hi < 25 ? (fr ? ' Un objet de cette taille se désintégrerait très probablement dans l’atmosphère s’il la rencontrait.' : ' An object this small would most likely burn up in the atmosphere if it ever hit it.') : '';
    const body = fr ? `<h1>Astéroïde ${esc(des)}</h1>
<p>${roles.join(' ')} Il ${past ? 'est passé' : 'passera'} au plus près le <strong>${esc(when(a.jd, true))}</strong>, à <strong>${num(km, true)} km</strong> de la Terre, soit ${num(km / LD, true, 2)} fois la distance Terre-Lune, à ${num(a.v, true, 1)} km/s par rapport à la Terre. ${others.join(' ')}</p>
<h2>Quelle est sa taille ?</h2><p>On estime sa taille d’après son éclat (magnitude absolue H = ${num(a.h, true, 1)}) : entre ${fmtM(lo, true)} et ${fmtM(hi, true)}, le plus probablement environ ${fmtM(mid, true)}, une taille comparable à ${ref[2]}. Sa forme réelle n’est pas connue. <a href="/fr/taille-des-asteroides/">Comment mesure-t-on la taille d’un astéroïde ?</a></p>
<h2>Est-il dangereux ?</h2><p>Non : ${past ? 'il est passé' : 'il passera'} ${km < LD ? 'plus près que la Lune, mais sans toucher la Terre' : 'plus loin que la Lune'}.${safe} <a href="/fr/asteroides-dangereux/">Le risque selon la taille</a>.</p>
<h2>Le voir en 3D</h2><p>Sur closestasteroid.com, vous êtes debout sur l’astéroïde le plus proche du moment, à sa vraie taille, avec la Terre dans le ciel.</p><a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>
<p class="note">Données : <a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(des)}">NASA/JPL, base des petits corps</a> et base des approches proches. Taille estimée avec un albédo de 0,05 à 0,25.</p>`
      : `<h1>Asteroid ${esc(des)}</h1>
<p>${roles.join(' ')} It ${past ? 'made' : 'will make'} its closest approach on <strong>${esc(when(a.jd, false))}</strong>, <strong>${num(km, false)} km</strong> from Earth — ${num(km / LD, false, 2)} times the Earth–Moon distance — at ${num(a.v, false, 1)} km/s relative to Earth. ${others.join(' ')}</p>
<h2>How big is it?</h2><p>Its size is estimated from its brightness (absolute magnitude H = ${num(a.h, false, 1)}): between ${fmtM(lo, false)} and ${fmtM(hi, false)} across, most likely about ${fmtM(mid, false)} — roughly the size of ${ref[1]}. Its real shape is unknown. <a href="/how-big-are-asteroids/">How is an asteroid’s size measured?</a></p>
<h2>Is it dangerous?</h2><p>No: ${past ? 'it passed' : 'it will pass'} ${km < LD ? 'closer than the Moon, but without hitting Earth' : 'farther away than the Moon'}.${safe} <a href="/are-asteroids-dangerous/">The risk by size</a>.</p>
<h2>See it in 3D</h2><p>On closestasteroid.com you stand on the asteroid closest to Earth right now, at its real size, with Earth hanging in the sky.</p><a class="big" href="/">See it in 3D</a>
<p class="note">Data: <a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(des)}">NASA/JPL Small-Body Database</a> and Close-Approach Data. Size estimated with an albedo of 0.05 to 0.25.</p>`;
    fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body, false)); extra.push({ path, twin, fr });
  }
}
for (const fr of [false, true]) {
  const path = fr ? 'fr/archives/' : 'archive/', twin = fr ? 'archive/' : 'fr/archives/';
  const title = fr ? 'Archives : l’astéroïde le plus proche de la Terre, jour après jour' : 'Archive: the closest asteroid to Earth, day by day';
  const desc = fr ? 'Chaque jour, l’astéroïde connu le plus proche de la Terre et le passage le plus proche de la journée (distance minimale et taille), d’après la NASA/JPL.' : 'Every day, the closest known asteroid to Earth and the closest flyby of the day (minimum distance and size), from NASA/JPL data.';
  const cell = x => x ? `<a href="${apath(x.des, fr)}">${esc(x.des)}</a><br><small>${num(x.dist * AU, fr)} km · ≈ ${fmtM(diam(x.h, 0.14), fr)}</small>` : '–';
  const rowsH = arch.slice().reverse().map(a => `<tr><td>${dateTxt(a.date, fr)}</td><td>${cell(a)}</td><td>${cell(a.ca)}</td></tr>`).join('');
  const body = `<h1>${esc(title)}</h1><p>${esc(desc)}</p><table><tr><th>${fr ? 'Jour' : 'Day'}</th><th>${fr ? 'Le plus proche de la Terre' : 'Closest to Earth'}</th><th>${fr ? 'Passage le plus proche du jour' : 'Closest flyby of the day'}</th></tr>${rowsH}</table><a class="big" href="/${fr ? 'fr/' : ''}">${fr ? 'Voir l’astéroïde du jour en 3D' : 'See today’s asteroid in 3D'}</a>`;
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body, false)); extra.push({ path, twin, fr });
}

// ---------- evergreen guides (EN + FR)
for (const [en, frp, make] of GUIDES) for (const fr of [false, true]) {
  const path = fr ? frp : en, twin = fr ? en : frp, p = make(fr, { num, fmtM, diam, near });
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, p.title, p.desc, p.body)); extra.push({ path, twin, fr });
}

// ---------- Guides page (EN + FR): one place that lists every article of the site
const GUIDE_INTRO = {
  'how-big-are-asteroids/': ['How astronomers estimate an asteroid’s size from its brightness, with a size table and familiar comparisons.', 'Comment on estime la taille d’un astéroïde à partir de son éclat, avec un tableau et des comparaisons.'],
  'are-asteroids-dangerous/': ['What happens depending on size, from shooting stars to Chelyabinsk and Tunguska, and how Earth is protected.', 'Ce qui se passe selon la taille, des étoiles filantes à Tcheliabinsk et Toungouska, et comment la Terre est protégée.'],
  'asteroid-comet-meteor-difference/': ['Asteroid, comet, meteoroid, meteor, meteorite, near-Earth object: simple definitions.', 'Astéroïde, comète, météoroïde, météore, météorite, géocroiseur : des définitions simples.'],
  'how-asteroids-are-found/': ['Sky surveys, the Minor Planet Center, orbits, impact risk, and how to read a name like “2026 XE4”.', 'Télescopes de surveillance, Minor Planet Center, orbites, risque d’impact, et comment lire un nom comme « 2026 XE4 ».'],
  'coming-asteroid-flybys/': ['The closest and biggest asteroid flybys expected in the coming years, from NASA/JPL data.', 'Les passages d’astéroïdes les plus proches et les plus gros attendus dans les prochaines années, d’après la NASA/JPL.'],
  'apophis-2029-guide/': ['When and how to see asteroid Apophis with the naked eye on 13 April 2029.', 'Quand et comment voir l’astéroïde Apophis à l’œil nu le 13 avril 2029.']
};
for (const fr of [false, true]) {
  const path = fr ? 'fr/guides/' : 'guides/', twin = fr ? 'guides/' : 'fr/guides/';
  const title = fr ? 'Guides : tout comprendre sur les astéroïdes' : 'Guides: understanding asteroids';
  const desc = fr ? 'Les articles de closestasteroid.com : taille et danger des astéroïdes, différence avec les comètes et météores, comment on les découvre, records et Apophis 2029.' : 'All closestasteroid.com articles: asteroid size and danger, how they differ from comets and meteors, how they are found, records and Apophis 2029.';
  const items = [...GUIDE_LINKS, ['closest-asteroid-flybys-ever/', 'fr/passages-les-plus-proches/', 'Closest flybys ever recorded', 'Les passages les plus proches jamais mesurés']]
    .map(([en, f, le, lf]) => `<li><a href="/${fr ? f : en}"><strong>${fr ? lf : le}</strong></a><br>${(GUIDE_INTRO[en] || ['The nearest asteroid flybys ever measured, and how many pass closer than the Moon each year.', 'Les passages d’astéroïdes les plus proches jamais mesurés, et combien passent plus près que la Lune chaque année.'])[fr ? 1 : 0]}</li>`).join('');
  const body = fr ? `<h1>${title}</h1><p>Chaque jour, closestasteroid.com vous place debout sur l’astéroïde le plus proche de la Terre. Ces guides expliquent ce que vous voyez : d’où viennent ces petits corps, comment on les trouve, quelle est leur taille et s’ils sont dangereux. Tous les chiffres viennent de sources publiques (NASA/JPL, ESA).</p><ul style="padding-left:20px;line-height:1.6">${items}</ul>
<h2>Les données du jour</h2><p>Pour les passages des prochains jours, voir les <a href="/fr/passages/">passages de la quinzaine</a> ; pour l’historique, les <a href="/fr/archives/">archives jour par jour</a>. La méthode de calcul est expliquée dans <a href="/fr/a-propos/">À propos</a>.</p><a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>`
    : `<h1>${title}</h1><p>Every day, closestasteroid.com puts you on the asteroid closest to Earth. These guides explain what you are looking at: where these small bodies come from, how they are found, how big they are and whether they are dangerous. All figures come from public sources (NASA/JPL, ESA).</p><ul style="padding-left:20px;line-height:1.6">${items}</ul>
<h2>Today’s data</h2><p>For the flybys of the coming days, see <a href="/flybys/">this fortnight’s flybys</a>; for the history, the <a href="/archive/">day-by-day archive</a>. The method is explained in <a href="/about/">About</a>.</p><a class="big" href="/">See today’s asteroid in 3D</a>`;
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body)); extra.push({ path, twin, fr });
}

// ---------- real "page not found" (Cloudflare Pages sends it with a 404 status instead of the home page)
fs.writeFileSync('dist/404.html', shell(false, '404', 'fr/', 'Page not found – closestasteroid.com', 'This page does not exist.', `<h1>Page not found</h1><p>This page does not exist, or has moved. / Cette page n’existe pas ou a été déplacée.</p><p><a href="/">Closest asteroid today (3D)</a> · <a href="/guides/">Guides</a> · <a href="/archive/">Archive</a></p><p><a href="/fr/">L’astéroïde le plus proche aujourd’hui (3D)</a> · <a href="/fr/guides/">Guides</a> · <a href="/fr/archives/">Archives</a></p>`, false).replace('<head>', '<head><meta name="robots" content="noindex">'));

// ---------- records and coming big flybys (EN + FR), from data/extra.json (NASA/JPL, refreshed by the daily robot)
if (EXTRA) {
  const R = 6371, dJ = (jd, fr) => new Date((jd - 2440587.5) * 86400000).toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const nm = x => esc((x.name || x.des).replace(/^\((.*)\)$/, '$1')), sz = (x, fr) => x.des === '99942' ? '≈ 375 m' : x.h == null ? '?' : '≈ ' + fmtM(diam(x.h, 0.14), fr); // Apophis: measured size
  const apoLink = (x, fr) => /Apophis/.test(x.name || '') ? `<a href="/${fr ? 'fr/guide-apophis-2029/' : 'apophis-2029-guide/'}">${nm(x)}</a>` : nm(x);
  const upd = fr => (fr ? 'Données : base des approches proches de la NASA/JPL, mise à jour le ' : 'Data: NASA/JPL Close-Approach Database, updated ') + dateTxt(EXTRA.updated, fr) + '.';
  const years = Object.keys(EXTRA.perYear).map(Number).sort((a, b) => a - b), thisYear = years[years.length - 1];
  const rec = EXTRA.records, top = rec[0];
  for (const fr of [false, true]) {
    // records
    {
      const path = fr ? 'fr/passages-les-plus-proches/' : 'closest-asteroid-flybys-ever/', twin = fr ? 'closest-asteroid-flybys-ever/' : 'fr/passages-les-plus-proches/';
      const title = fr ? 'Les astéroïdes passés le plus près de la Terre : le classement' : 'Closest asteroid flybys ever recorded: the nearest misses';
      const desc = fr ? `Les ${rec.length} passages d’astéroïdes les plus proches jamais mesurés, dont ${top.des} à ${num(top.dist * AU - R, true)} km d’altitude, et combien passent chaque année plus près que la Lune. Données NASA/JPL.` : `The ${rec.length} closest asteroid flybys ever measured, including ${top.des} only ${num(top.dist * AU - R, false)} km above the surface, and how many pass closer than the Moon each year. NASA/JPL data.`;
      const rows = rec.map((x, i) => `<tr><td>${i + 1}</td><td>${nm(x)}<br><small>${dJ(x.jd, fr)}</small></td><td>${num(x.dist * AU - R, fr)} km</td><td>${sz(x, fr)}</td></tr>`).join('');
      const yr = years.filter(y => y >= 2005).map(y => `<tr><td>${y}${y === thisYear ? (fr ? ' (en cours)' : ' (so far)') : ''}</td><td>${num(EXTRA.perYear[y], fr)}</td></tr>`).join('');
      const body = fr ? `<h1>Les astéroïdes passés le plus près de la Terre</h1>
<p>Le record appartient à <strong>${nm(top)}</strong> : le ${dJ(top.jd, true)}, il est passé à seulement <strong>${num(top.dist * AU - R, true)} km au-dessus de la surface</strong>, ${top.dist * AU - R < 36000 ? 'plus bas que les satellites géostationnaires (36 000 km)' : ''}. Il mesurait environ ${fmtM(diam(top.h, 0.14), true)}. Voici les ${rec.length} passages les plus proches jamais mesurés, sans compter les quelques petits objets qui ont réellement touché l’atmosphère.</p>
<table><tr><th>#</th><th>Astéroïde et date</th><th>Altitude au plus près</th><th>Taille estimée</th></tr>${rows}</table>
<p class="note">Altitude = distance au centre de la Terre moins son rayon (6 371 km). La taille est estimée d’après l’éclat (albédo 0,14).</p>
<h2>Pourquoi tous ces records sont-ils récents ?</h2><p>Ces petits astéroïdes de quelques mètres sont invisibles tant qu’ils ne sont pas tout près. Ils passaient déjà avant, mais personne ne les voyait. Depuis les années 2000, des programmes de surveillance automatiques (Catalina, Pan-STARRS, ATLAS…) scrutent le ciel chaque nuit et en trouvent de plus en plus, souvent quelques heures ou quelques jours avant leur passage.</p>
<h2>Combien d’astéroïdes passent plus près que la Lune chaque année ?</h2><p>Depuis 2000, la NASA/JPL a enregistré <strong>${num(EXTRA.nearTotal, true)} passages</strong> plus proches que la Lune (384 400 km). Le nombre augmente chaque année, non pas parce qu’il y en a plus, mais parce qu’on les détecte mieux.</p>
<table><tr><th>Année</th><th>Passages plus proches que la Lune</th></tr>${yr}</table>
<h2>Et ceux qui ont touché la Terre ?</h2><p>Quelques très petits astéroïdes ont été repérés juste avant d’entrer dans l’atmosphère. Le premier fut 2008 TC3, qui s’est désintégré au-dessus du Soudan en octobre 2008 en laissant des météorites dans le désert. Des objets de cette taille se brisent ou brûlent très haut dans l’atmosphère : ils ne représentent pas de danger au sol. Pour en savoir plus : <a href="/fr/asteroides-dangereux/">les astéroïdes sont-ils dangereux ?</a></p>
<h2>Le passage d’aujourd’hui</h2><p>Chaque jour, closestasteroid.com vous place debout sur l’astéroïde le plus proche de la Terre, à sa vraie taille. Les prochains passages connus sont ici : <a href="/fr/prochains-grands-passages/">les prochains grands passages</a>.</p><a class="big" href="/fr/">Voir l’astéroïde du jour en 3D</a>
<p class="note">${upd(true)}</p>`
        : `<h1>Closest asteroid flybys ever recorded</h1>
<p>The record belongs to <strong>${nm(top)}</strong>: on ${dJ(top.jd, false)} it passed just <strong>${num(top.dist * AU - R, false)} km above the surface</strong>${top.dist * AU - R < 36000 ? ', lower than geostationary satellites (36,000 km)' : ''}. It was about ${fmtM(diam(top.h, 0.14), false)} across. Here are the ${rec.length} closest flybys ever measured, not counting the few tiny objects that actually hit the atmosphere.</p>
<table><tr><th>#</th><th>Asteroid and date</th><th>Height at closest</th><th>Estimated size</th></tr>${rows}</table>
<p class="note">Height = distance from Earth’s centre minus its radius (6,371 km). Size estimated from brightness (albedo 0.14).</p>
<h2>Why are all these records recent?</h2><p>Asteroids a few metres wide are invisible until they are very close. They passed before too, but nobody saw them. Since the 2000s, automatic sky surveys (Catalina, Pan-STARRS, ATLAS…) scan the sky every night and find more and more of them, often only hours or days before they pass.</p>
<h2>How many asteroids pass closer than the Moon each year?</h2><p>Since 2000, NASA/JPL has recorded <strong>${num(EXTRA.nearTotal, false)} flybys</strong> closer than the Moon (384,400 km). The number grows every year — not because there are more of them, but because we detect them better.</p>
<table><tr><th>Year</th><th>Flybys closer than the Moon</th></tr>${yr}</table>
<h2>What about the ones that hit?</h2><p>A few very small asteroids have been spotted just before entering the atmosphere. The first was 2008 TC3, which broke up over Sudan in October 2008, scattering meteorites across the desert. Objects this small break up or burn high in the atmosphere and are no danger on the ground. More: <a href="/are-asteroids-dangerous/">are asteroids dangerous?</a></p>
<h2>Today’s flyby</h2><p>Every day, closestasteroid.com puts you on the asteroid closest to Earth, at its real size. Known flybys ahead: <a href="/coming-asteroid-flybys/">big asteroid flybys coming up</a>.</p><a class="big" href="/">See today’s asteroid in 3D</a>
<p class="note">${upd(false)}</p>`;
      fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body)); extra.push({ path, twin, fr });
    }
    // coming big flybys
    {
      const path = fr ? 'fr/prochains-grands-passages/' : 'coming-asteroid-flybys/', twin = fr ? 'coming-asteroid-flybys/' : 'fr/prochains-grands-passages/';
      const up = EXTRA.upcoming, inMoon = up.filter(x => x.dist * AU < LD), big = up.filter(x => x.h != null && x.h <= 22 && x.dist * AU >= LD).sort((a, b) => a.h - b.h).slice(0, 25).sort((a, b) => a.jd - b.jd);
      const y0 = new Date((up[0].jd - 2440587.5) * 86400000).getUTCFullYear(), y1 = new Date((up[up.length - 1].jd - 2440587.5) * 86400000).getUTCFullYear();
      const row = x => `<tr><td>${dJ(x.jd, fr)}</td><td>${apoLink(x, fr)}</td><td>${num(x.dist * AU, fr)} km<br><small>${num(x.dist * AU / LD, fr, 2)} ${fr ? 'DL' : 'LD'}</small></td><td>${sz(x, fr)}</td></tr>`;
      const th = fr ? '<tr><th>Date</th><th>Astéroïde</th><th>Distance au centre de la Terre</th><th>Taille estimée</th></tr>' : '<tr><th>Date</th><th>Asteroid</th><th>Distance from Earth’s centre</th><th>Estimated size</th></tr>';
      const title = fr ? `Prochains grands passages d’astéroïdes près de la Terre (${y0}–${y1})` : `Big asteroid flybys coming up (${y0}–${y1})`;
      const desc = fr ? `Les astéroïdes connus qui passeront plus près que la Lune, et les plus gros passages des 10 prochaines années, avec date, distance et taille. Données NASA/JPL mises à jour chaque jour.` : `Known asteroids that will pass closer than the Moon, and the biggest flybys of the next 10 years, with date, distance and size. NASA/JPL data updated daily.`;
      const body = fr ? `<h1>Les prochains grands passages d’astéroïdes</h1>
<p>Voici les passages déjà connus pour les dix prochaines années : d’abord ceux qui passeront plus près que la Lune, puis les plus gros astéroïdes (environ 100 m et plus) qui passeront à moins de 20 fois la distance de la Lune. Aucun ne touchera la Terre.</p>
<h2>Plus près que la Lune</h2><table>${th}${inMoon.map(row).join('')}</table>
<p class="note">La plupart des petits astéroïdes ne sont découverts que quelques jours avant leur passage : cette liste s’allonge donc en permanence. Les passages de la quinzaine sont ici : <a href="/fr/passages/">passages des prochains jours</a>.</p>
<h2>Les plus gros passages</h2><table>${th}${big.map(row).join('')}</table>
<p>Le plus spectaculaire sera celui d’<a href="/fr/guide-apophis-2029/">Apophis le 13 avril 2029</a> : un astéroïde d’environ 375 m qui passera plus bas que les satellites géostationnaires, visible à l’œil nu depuis l’Europe.</p>
<p>Pour comparer avec le passé : <a href="/fr/passages-les-plus-proches/">les passages les plus proches jamais mesurés</a>.</p><a class="big" href="/fr/">Voir l’astéroïde du jour en 3D</a>
<p class="note">${upd(true)} DL = distance Terre–Lune (384 400 km). Taille estimée d’après l’éclat (albédo 0,14) : la vraie taille peut être jusqu’à deux fois plus petite ou plus grande.</p>`
        : `<h1>Big asteroid flybys coming up</h1>
<p>These are the flybys already known for the next ten years: first those passing closer than the Moon, then the biggest asteroids (about 100 m or more) passing within 20 times the Moon’s distance. None of them will hit Earth.</p>
<h2>Closer than the Moon</h2><table>${th}${inMoon.map(row).join('')}</table>
<p class="note">Most small asteroids are only discovered a few days before they pass, so this list keeps growing. This fortnight’s flybys are here: <a href="/flybys/">flybys of the coming days</a>.</p>
<h2>The biggest flybys</h2><table>${th}${big.map(row).join('')}</table>
<p>The most spectacular will be <a href="/apophis-2029-guide/">Apophis on 13 April 2029</a>: an asteroid about 375 m wide passing lower than geostationary satellites, visible to the naked eye from Europe.</p>
<p>To compare with the past: <a href="/closest-asteroid-flybys-ever/">the closest flybys ever measured</a>.</p><a class="big" href="/">See today’s asteroid in 3D</a>
<p class="note">${upd(false)} LD = Earth–Moon distance (384,400 km). Size estimated from brightness (albedo 0.14): the real size can be up to about twice smaller or larger.</p>`;
      fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body)); extra.push({ path, twin, fr });
    }
  }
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

