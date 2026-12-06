import { build } from 'esbuild';
import fs from 'fs';
// One 3D app, published as several real pages (for Google): English and French, home, Apophis 2029 and flybys.
const SITE = 'https://closestasteroid.com';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'eof' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync('src/index.html', 'utf8');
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
    .replace('/*BUNDLE*/', () => js);
  fs.mkdirSync('dist/' + p.path, { recursive: true });
  fs.writeFileSync('dist/' + p.path + 'index.html', html); total += html.length;
}
// static files (textures, share image)
fs.cpSync('public', 'dist', { recursive: true });

// ---------- one text page per "asteroid of the day" (EN + FR), and an archive list: real text that search engines and ad networks can read
const AU = 149597870.7, LD = 384400;
const arch = fs.existsSync('data/archive.json') ? JSON.parse(fs.readFileSync('data/archive.json', 'utf8')) : [];
const slug = d => d.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const diam = (H, p) => 1329 / Math.sqrt(p) * Math.pow(10, -H / 5) * 1000; // metres
const REFS = [[1.7, 'a person', 'une personne'], [4.5, 'a car', 'une voiture'], [12, 'a bus', 'un bus'], [30, 'a blue whale', 'une baleine bleue'], [93, 'the Statue of Liberty', 'la statue de la Liberté'], [330, 'the Eiffel Tower', 'la tour Eiffel'], [828, 'the Burj Khalifa', 'la Burj Khalifa']];
const near = m => REFS.reduce((a, b) => (Math.abs(Math.log(b[0] / m)) < Math.abs(Math.log(a[0] / m)) ? b : a));
const num = (x, fr, d = 0) => x.toLocaleString(fr ? 'fr-FR' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d });
const fmtM = (m, fr) => m < 1000 ? num(m, fr, m < 10 ? 1 : 0) + ' m' : num(m / 1000, fr, 1) + ' km';
const when = (jd, fr) => new Date((jd - 2440587.5) * 86400000).toLocaleString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
const dateTxt = (d, fr) => new Date(d + 'T12:00:00Z').toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const shell = (fr, path, twin, title, desc, body) => `<!DOCTYPE html><html lang="${fr ? 'fr' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}/${path}">
<link rel="alternate" hreflang="${fr ? 'fr' : 'en'}" href="${SITE}/${path}"><link rel="alternate" hreflang="${fr ? 'en' : 'fr'}" href="${SITE}/${twin}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/og.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap">
<style>body{margin:0;background:#04060c;color:#e8ecf2;font:17px/1.65 Inter,system-ui,sans-serif}a{color:#ffb547}header{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,40px);border-bottom:1px solid #1c2333}header a{color:#e8ecf2;text-decoration:none;font:700 20px "Space Grotesk",sans-serif}nav a{font:500 15px Inter,sans-serif;margin-left:18px;color:#c9d1dd}main{max-width:720px;margin:0 auto;padding:32px 20px 60px}h1{font:700 clamp(30px,5vw,44px)/1.1 "Space Grotesk",sans-serif;margin:0 0 18px}h2{font:600 22px "Space Grotesk",sans-serif;margin:34px 0 8px}.big{display:inline-block;margin:22px 0;padding:12px 20px;border-radius:999px;background:#ffb547;color:#1a1206;font-weight:600;text-decoration:none}table{border-collapse:collapse;width:100%}td,th{padding:8px;border-bottom:1px solid #1c2333;text-align:left}small,.note{color:#97a2b2}</style>
</head><body><header><a href="/${fr ? 'fr/' : ''}">closestasteroid</a><nav><a href="/${fr ? 'fr/passages/' : 'flybys/'}">${fr ? 'Passages' : 'Flybys'}</a><a href="/${fr ? 'fr/archives/' : 'archive/'}">${fr ? 'Archives' : 'Archive'}</a><a href="/${twin}">${fr ? 'EN' : 'FR'}</a></nav></header><main>${body}</main></body></html>`;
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

// for search engines
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  [...PAGES.map(p => ({ path: p.path, twin: p.twin, fr: p.lang === 'fr' })), ...extra].map(p => { const en = p.fr ? p.twin : p.path, frp = p.fr ? p.path : p.twin;
    return `  <url><loc>${SITE}/${p.path}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${SITE}/${en}"/><xhtml:link rel="alternate" hreflang="fr" href="${SITE}/${frp}"/></url>`; }).join('\n') + '\n</urlset>\n');
console.log('ok', PAGES.length, '3D pages,', extra.length, 'text pages,', (total / PAGES.length / 1024).toFixed(0), 'KB each');

