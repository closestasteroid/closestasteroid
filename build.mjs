import { GUIDES } from './src/pages.mjs';
import { ADD, FAQ, MORE, SOURCES, PUBLISHED, FIG } from './src/pages_more.mjs';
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
const NEXTL = { en: 'Flybys', fr: 'Passages' };
const STANDING = { en: 'Closest asteroid to Earth right now', fr: 'L’astéroïde le plus proche de la Terre en ce moment' };
const heroKm = Math.round(Math.hypot(heroRow[2] * 149597870.7, heroRow[3] * (jdB - heroRow[1]) * 86400) / 1000) * 1000;
const heroTxt = fr => fr ? `à ${heroKm.toLocaleString('fr-FR')} km de la Terre` : `${heroKm.toLocaleString('en-GB')} km from Earth`;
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
const LINKS = [['guides/', 'fr/guides/', 'Guides', 'Guides', 'lGuides'], ['about/', 'fr/a-propos/', 'About', 'À propos', 'lAbout'], ['archive/', 'fr/archives/', 'Archive', 'Archives', 'lArchive'], ['closest-asteroid-flybys-ever/', 'fr/passages-les-plus-proches/', 'Records', 'Records', 'lRecords'], ['contact/', 'fr/contact/', 'Contact', 'Contact', 'lContact'], ['legal/', 'fr/mentions-legales/', 'Legal notice & privacy', 'Mentions légales et confidentialité', 'lLegal']];
const footLinks = fr => LINKS.map(([en, f, le, lf, k]) => `<a href="/${fr ? f : en}" data-hen="/${en}" data-hfr="/${f}" data-t="${k}">${fr ? lf : le}</a>`).join('');
const EXTRA = fs.existsSync('data/extra.json') ? JSON.parse(fs.readFileSync('data/extra.json', 'utf8')) : null;
// every guide: [enPath, frPath, EN label, FR label, EN summary, FR summary, EN category, FR category]
// Used by the Guides page, the footer, the breadcrumbs and the "keep reading" cards.
const GUIDE_META = [
  ['how-big-are-asteroids/', 'fr/taille-des-asteroides/', 'How big are asteroids?', 'Quelle est la taille des astéroïdes ?', 'How astronomers estimate an asteroid’s size from its brightness, with a size table and familiar comparisons.', 'Comment on estime la taille d’un astéroïde à partir de son éclat, avec un tableau et des comparaisons.', 'Basics', 'Les bases'],
  ['asteroid-comet-meteor-difference/', 'fr/asteroide-comete-meteore-difference/', 'Asteroid, comet, meteor, meteorite', 'Astéroïde, comète, météore, météorite', 'Asteroid, comet, meteoroid, meteor, meteorite, near-Earth object: simple definitions, with examples.', 'Astéroïde, comète, météoroïde, météore, météorite, géocroiseur : des définitions simples, avec des exemples.', 'Basics', 'Les bases'],
  ['are-asteroids-dangerous/', 'fr/asteroides-dangereux/', 'Are asteroids dangerous?', 'Les astéroïdes sont-ils dangereux ?', 'What happens depending on size, from shooting stars to Chelyabinsk and Tunguska, the Torino scale and planetary defence.', 'Ce qui se passe selon la taille, de l’étoile filante à Tcheliabinsk et Toungouska, l’échelle de Turin et la défense planétaire.', 'Safety', 'Sécurité'],
  ['how-asteroids-are-found/', 'fr/comment-on-trouve-les-asteroides/', 'How asteroids are found and tracked', 'Comment on découvre les astéroïdes', 'Sky surveys, the Minor Planet Center, orbits, impact risk, and how to read a name like “2026 XE4”.', 'Télescopes de surveillance, Minor Planet Center, orbites, risque d’impact, et comment lire un nom comme « 2026 XE4 ».', 'Science', 'Science'],
  ['asteroid-missions/', 'fr/missions-vers-les-asteroides/', 'Spacecraft that visited asteroids', 'Les sondes qui ont visité des astéroïdes', 'From NEAR Shoemaker to OSIRIS-REx, DART, Lucy and Psyche: every major mission to asteroids, and what each one found.', 'De NEAR Shoemaker à OSIRIS-REx, DART, Lucy et Psyche : les grandes missions vers les astéroïdes et ce qu’elles ont trouvé.', 'Exploration', 'Exploration'],
  ['apophis-2029-guide/', 'fr/guide-apophis-2029/', 'Apophis on 13 April 2029', 'Apophis le 13 avril 2029', 'When and how to see asteroid Apophis with the naked eye, why it once worried astronomers, and the missions that will meet it.', 'Quand et comment voir Apophis à l’œil nu, pourquoi il a inquiété les astronomes, et les sondes qui vont le rejoindre.', 'Event', 'Événement'],
  ...(EXTRA ? [['coming-asteroid-flybys/', 'fr/prochains-grands-passages/', 'Big asteroid flybys coming up', 'Les prochains grands passages', 'The closest and biggest asteroid flybys expected in the coming years, from NASA/JPL data.', 'Les passages d’astéroïdes les plus proches et les plus gros attendus dans les prochaines années, d’après la NASA/JPL.', 'Data', 'Données'],
    ['closest-asteroid-flybys-ever/', 'fr/passages-les-plus-proches/', 'Closest flybys ever recorded', 'Les passages les plus proches jamais mesurés', 'The nearest asteroid flybys ever measured, and how many pass closer than the Moon each year.', 'Les passages d’astéroïdes les plus proches jamais mesurés, et combien passent plus près que la Lune chaque année.', 'Data', 'Données']] : []),
  ['how-fast-do-asteroids-travel/', 'fr/vitesse-des-asteroides/', 'How fast do asteroids travel?', 'À quelle vitesse vont les astéroïdes ?', 'Real speeds of the asteroids passing Earth, from NASA/JPL data, and why an impact is never slower than 11 km/s.', 'La vitesse réelle des astéroïdes qui passent près de la Terre, d’après la NASA/JPL, et pourquoi un impact n’est jamais plus lent que 11 km/s.', 'Basics', 'Les bases'],
  ['asteroid-2024-yr4/', 'fr/asteroide-2024-yr4/', 'Asteroid 2024 YR4 and 2032', 'L’astéroïde 2024 YR4 et 2032', 'Why it will hit neither Earth nor the Moon in 2032, and why its impact risk rose before it fell.', 'Pourquoi il ne touchera ni la Terre ni la Lune en 2032, et pourquoi le risque est monté avant de retomber.', 'Safety', 'Sécurité'],
  ['what-is-the-asteroid-belt/', 'fr/ceinture-d-asteroides/', 'What is the asteroid belt?', 'Qu’est-ce que la ceinture d’astéroïdes ?', 'Where it is, how many asteroids it holds, why it never became a planet, and why spacecraft cross it safely.', 'Où elle se trouve, combien d’astéroïdes elle contient, pourquoi elle n’est pas devenue une planète, et pourquoi les sondes la traversent sans danger.', 'Basics', 'Les bases'],
  ['asteroid-glossary/', 'fr/glossaire-asteroides/', 'Asteroid glossary', 'Glossaire des astéroïdes', 'Lunar distance, astronomical unit, absolute magnitude, albedo, NEO, PHA, Torino scale…: the words of this site, explained.', 'Distance lunaire, unité astronomique, magnitude absolue, albédo, géocroiseur, PHA, échelle de Turin… : les mots du site, expliqués.', 'Reference', 'Référence']
];
const GUIDE_LINKS = GUIDE_META; // kept for older code: [en, fr, EN label, FR label, …]
const metaOf = path => GUIDE_META.find(g => g[0] === path || g[1] === path);
fs.mkdirSync('dist', { recursive: true });
let total = 0;
function write3D() {
for (const p of PAGES) {
  const depth = p.path.split('/').filter(Boolean).length, base = '../'.repeat(depth), fr = p.lang === 'fr';
  const enPath = p.lang === 'en' ? p.path : p.twin, frPath = p.lang === 'fr' ? p.path : p.twin;
  const alt = `<link rel="alternate" hreflang="en" href="${SITE}/${enPath}">\n<link rel="alternate" hreflang="fr" href="${SITE}/${frPath}">\n<link rel="alternate" hreflang="x-default" href="${SITE}/${enPath}">`;
  const html = tpl.replaceAll('{{LANG}}', p.lang).replaceAll('{{TITLE}}', esc(p.title)).replaceAll('{{DESC}}', esc(p.desc)).replaceAll('{{CANON}}', `${SITE}/${p.path}`)
    .replace('{{ALT}}', alt).replace('{{NAVFLY}}', fr ? '/fr/passages/' : '/flybys/').replace('{{NAVAPO}}', fr ? '/fr/apophis-2029/' : '/apophis-2029/')
    .replaceAll('{{NAVGUI}}', fr ? '/fr/guides/' : '/guides/').replace('{{NAVGUI2}}', fr ? '/fr/guides/' : '/guides/').replace('{{DAILY}}', fr ? 'Mis à jour chaque jour avec les données NASA/JPL.' : 'Updated every day from NASA/JPL data.').replace('{{READG}}', fr ? 'Lire les guides sur les astéroïdes →' : 'Read the asteroid guides →').replace('{{FOOTLINKS}}', footLinks(fr)).replace('{{NOSCRIPT}}', p.nos + `<p>${fr ? 'À lire :' : 'Read:'} ${GUIDE_META.map(g => `<a href="/${fr ? g[1] : g[0]}">${g[fr ? 3 : 2]}</a>`).join(' · ')}</p>`).replace('{{PAGE}}', JSON.stringify({ base, lang: p.lang, open: p.open }))
    .replace('{{STANDING}}', STANDING[p.lang]).replace('{{HERODIST}}', heroTxt(p.lang === 'fr')).replace('{{ASTNAME}}', esc(heroRow[0])).replace('{{BELOW}}', p.open ? below(p).replace(/^<h2>([\s\S]*?)<\/h2>/, '<h1 class="bh1">$1</h1>') : below(p)).replace('{{NEXTL}}', NEXTL[p.lang]).replace('{{LANGBTN}}', fr ? 'EN' : 'FR').replaceAll('{{EYETAG}}', p.open ? 'p' : 'h1').replaceAll('{{HOME}}', fr ? '/fr/' : '/').replace('{{LOADER}}', fr ? 'On cherche l’astéroïde le plus proche aujourd’hui…' : 'Finding today’s closest asteroid…').replaceAll('{{MORE}}', fr ? '↓ En savoir plus' : '↓ Read more').replace('{{SHARE}}', fr ? 'Partager' : 'Share').replace('{{STATS}}', stats(fr)).replace('<script>/*BUNDLE*/</script>', `<script defer src="/${jsName}"></script>`);
  fs.mkdirSync('dist/' + p.path, { recursive: true });
  fs.writeFileSync('dist/' + p.path + 'index.html', html); total += html.length;
}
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
const REFS = [[1.7, 'a person', 'une personne'], [4.5, 'a car', 'une voiture'], [8, 'a lorry', 'un camion'], [12, 'a bus', 'un bus'], [19, 'a six-storey building', 'un immeuble de six étages'], [30, 'a blue whale', 'une baleine bleue'], [45, 'a 15-storey building', 'un immeuble de 15 étages'], [93, 'the Statue of Liberty', 'la statue de la Liberté'], [330, 'the Eiffel Tower', 'la tour Eiffel'], [828, 'the Burj Khalifa', 'la Burj Khalifa']];
const near = m => REFS.reduce((a, b) => (Math.abs(Math.log(b[0] / m)) < Math.abs(Math.log(a[0] / m)) ? b : a));
const num = (x, fr, d = 0) => x.toLocaleString(fr ? 'fr-FR' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d });
const fmtM = (m, fr) => m < 1000 ? num(m, fr, m < 10 ? 1 : 0) + ' m' : num(m / 1000, fr, 1) + ' km';
const when = (jd, fr) => new Date((jd - 2440587.5) * 86400000).toLocaleString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
const dateTxt = (d, fr) => new Date(d + 'T12:00:00Z').toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const SITE_LINKS = fr => [[fr ? 'fr/' : '', fr ? 'L’astéroïde du jour en 3D' : 'Today’s asteroid in 3D'], [fr ? 'fr/passages/' : 'flybys/', fr ? 'Passages de la quinzaine' : 'Flybys this fortnight'], [fr ? 'fr/archives/' : 'archive/', fr ? 'Archives jour par jour' : 'Day-by-day archive'],
  [fr ? 'fr/a-propos/' : 'about/', fr ? 'À propos et méthode' : 'About and method'], [fr ? 'fr/contact/' : 'contact/', 'Contact'], [fr ? 'fr/mentions-legales/' : 'legal/', fr ? 'Mentions légales et confidentialité' : 'Legal notice and privacy']];
const LONG = { en: { day: 'numeric', month: 'long', year: 'numeric' } };
const longDate = (d, fr) => new Date(d + 'T12:00:00Z').toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const idOf = s => s.replace(/<[^>]+>/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const textOf = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');
const GUIDE_DATE = '2026-12-11'; // last editorial update of the guides

// structured data for text pages: the page (an Article for guides), its breadcrumb trail, and its FAQ
const ldJson = (fr, path, title, desc, crumbs, o) => {
  const url = SITE + '/' + path, graph = [];
  const pub = { '@type': 'Organization', name: 'closestasteroid.com', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png' } };
  if (o.kind === 'guide') graph.push({ '@type': 'Article', '@id': url + '#article', headline: title.slice(0, 110), description: desc, inLanguage: fr ? 'fr' : 'en', url, mainEntityOfPage: url, image: SITE + '/og.jpg',
    datePublished: o.published || '2026-12-06', dateModified: o.updated || GUIDE_DATE, author: pub, publisher: pub, isPartOf: { '@type': 'WebSite', name: 'Closest Asteroid Today', url: SITE + '/' } });
  else graph.push({ '@type': o.kind === 'hub' || o.kind === 'list' ? 'CollectionPage' : 'WebPage', '@id': url, url, name: title, description: desc, inLanguage: fr ? 'fr' : 'en', isPartOf: { '@type': 'WebSite', name: 'Closest Asteroid Today', url: SITE + '/' } });
  graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + '/' + item })) });
  if (o.faq && o.faq.length) graph.push({ '@type': 'FAQPage', mainEntity: o.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
};

const CSS = `@font-face{font-family:Inter;font-weight:400;font-display:swap;src:url(/fonts/inter-latin-400-normal.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:500;font-display:swap;src:url(/fonts/inter-latin-500-normal.woff2) format('woff2')}@font-face{font-family:Inter;font-weight:600;font-display:swap;src:url(/fonts/inter-latin-600-normal.woff2) format('woff2')}@font-face{font-family:'Space Grotesk';font-weight:500;font-display:swap;src:url(/fonts/space-grotesk-latin-500-normal.woff2) format('woff2')}@font-face{font-family:'Space Grotesk';font-weight:700;font-display:swap;src:url(/fonts/space-grotesk-latin-700-normal.woff2) format('woff2')}
:root{color-scheme:dark;--bg:#04060c;--ink:#e8ecf2;--muted:#9aa5b5;--line:#1c2333;--panel:#0b101c;--amber:#ffb547}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg) radial-gradient(1200px 500px at 70% -200px,rgba(255,181,71,.10),transparent 70%) no-repeat;color:var(--ink);font:17px/1.7 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--amber);text-underline-offset:3px;text-decoration-thickness:1px}a:hover{text-decoration-thickness:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;background:var(--amber);color:#1a1206;padding:8px 12px;border-radius:8px;z-index:9}
:focus-visible{outline:2px solid var(--amber);outline-offset:2px}
.top{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px clamp(16px,4vw,40px);background:rgba(4,6,12,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.logo{display:flex;align-items:center;gap:9px;color:var(--ink);text-decoration:none;font:700 20px/1 "Space Grotesk",sans-serif;letter-spacing:-.01em}.logo i{width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe2b0,#ffb547 45%,#8a5a12);box-shadow:0 0 12px rgba(255,181,71,.6)}
.top nav{display:flex;align-items:center;gap:18px}.top nav a{font:500 15px Inter,sans-serif;color:#c9d1dd;text-decoration:none}.top nav a:hover,.top nav a[aria-current]{color:var(--ink);text-decoration:underline}
.top nav .show{display:none}.top nav .cta{white-space:nowrap;color:#1a1206;background:var(--amber);padding:7px 14px;border-radius:999px;font-weight:600}.top nav .cta:hover{color:#1a1206;text-decoration:none;filter:brightness(1.08)}
main{max-width:740px;margin:0 auto;padding:22px 20px 40px}
.crumbs{font-size:13px;color:var(--muted);margin:6px 0 18px}.crumbs a{color:var(--muted);text-decoration:none}.crumbs a:hover{color:var(--ink);text-decoration:underline}.crumbs span{margin:0 6px;opacity:.6}
.kicker{display:inline-block;font:600 12px/1 Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--amber);margin:0 0 10px}
h1{font:700 clamp(32px,5.4vw,48px)/1.08 "Space Grotesk",sans-serif;letter-spacing:-.02em;margin:0 0 14px;text-wrap:balance}
h2{font:600 clamp(21px,2.6vw,25px)/1.25 "Space Grotesk",sans-serif;margin:42px 0 10px;scroll-margin-top:84px;text-wrap:balance}
h3{font:600 17px/1.35 Inter,sans-serif;margin:22px 0 4px}
p{margin:0 0 16px}.lead{font-size:19px;color:#d6dce5}
.meta{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;color:var(--muted);margin:0 0 22px;padding-bottom:18px;border-bottom:1px solid var(--line)}
.toc{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px 20px;margin:24px 0 8px}.toc strong{display:block;font:600 13px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}.toc ol{margin:0;padding-left:20px;font-size:15px;line-height:1.9}.toc a{color:#d6dce5;text-decoration:none}.toc a:hover{color:var(--amber);text-decoration:underline}
.tw{overflow-x:auto;margin:16px 0 18px;border:1px solid var(--line);border-radius:12px;-webkit-overflow-scrolling:touch}
table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.5}th{background:#0e1422;font-weight:600;color:#c9d1dd;font-size:13px;letter-spacing:.02em}td,th{padding:10px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}tr:last-child td{border-bottom:0}tbody tr:nth-child(even) td,table tr:nth-child(even) td{background:rgba(255,255,255,.018)}td small{color:var(--muted)}
.big{display:inline-flex;align-items:center;gap:8px;margin:20px 0;padding:13px 22px;border-radius:999px;background:var(--amber);color:#1a1206;font-weight:600;text-decoration:none;box-shadow:0 6px 24px rgba(255,181,71,.18)}.big:hover{filter:brightness(1.06);text-decoration:none}.big::after{content:"→"}
small,.note{color:var(--muted)}.note{font-size:14px}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:10px;margin:20px 0}.facts div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px 14px}.facts dt{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.facts dd{margin:2px 0 0;font:600 18px/1.25 "Space Grotesk",sans-serif}
.callout{border-left:3px solid var(--amber);background:rgba(255,181,71,.06);padding:12px 16px;border-radius:0 10px 10px 0;margin:18px 0}
.gloss{margin:20px 0}.gloss dt{font:600 18px/1.3 "Space Grotesk",sans-serif;margin:22px 0 4px;scroll-margin-top:84px}.gloss dd{margin:0;color:#d6dce5}figure{margin:24px 0}figure img{display:block;width:100%;height:auto;border-radius:14px;border:1px solid var(--line)}figcaption{font-size:14px;color:var(--muted);margin-top:8px}.srcs ul{padding-left:20px;font-size:15px}.faq h3{margin-top:18px}.faq p{color:#d6dce5}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:16px 0 8px;padding:0;list-style:none}
.card{display:flex;flex-direction:column;gap:6px;height:100%;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;text-decoration:none;color:var(--ink);transition:border-color .2s,transform .2s}.card:hover{border-color:rgba(255,181,71,.6);transform:translateY(-2px)}
.card b{font:600 17px/1.3 "Space Grotesk",sans-serif}.card span{font-size:14px;line-height:1.5;color:var(--muted)}.card em{font-style:normal;font:600 11px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--amber)}
.more{margin-top:46px;padding-top:8px;border-top:1px solid var(--line)}
.see3d{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;margin:36px 0 0;padding:20px 22px;border-radius:16px;background:linear-gradient(135deg,rgba(255,181,71,.14),rgba(127,184,255,.07));border:1px solid rgba(255,181,71,.3)}.see3d p{margin:0;font-size:16px;color:#d6dce5;flex:1 1 260px}.see3d .big{margin:0}
.pn{display:flex;justify-content:space-between;gap:12px;margin:26px 0 0;font-size:15px}.pn a{text-decoration:none}
.site{border-top:1px solid var(--line);margin-top:30px;padding:34px clamp(16px,4vw,40px) 40px;color:var(--muted);font-size:14px;line-height:1.9}
.site .cols{max-width:1040px;margin:0 auto;display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:26px}.site h2{font:600 13px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#c9d1dd;margin:0 0 8px}.site ul{list-style:none;margin:0;padding:0}.site a{color:var(--muted);text-decoration:none}.site a:hover{color:var(--ink);text-decoration:underline}.site p{margin:0 0 8px;line-height:1.6}
@media (max-width:760px){body{font-size:16.5px}.top nav{gap:14px}.top nav .hide{display:none}.top nav .show{display:inline}.site .cols{grid-template-columns:1fr 1fr}.site .cols>div:first-child{grid-column:1/-1}.lead{font-size:17.5px}}
@media (max-width:380px){.logo{font-size:18px}.top nav a{font-size:14px}.top nav .cta{padding:6px 11px}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.card{transition:none}.card:hover{transform:none}}`;

// o = { kind: 'guide' | 'hub' | 'list' | 'asteroid' | 'page', faq: [[q, a]], updated: 'YYYY-MM-DD', crumb: 'short name', prev/next: [href, label] }
const shell = (fr, path, twin, title, desc, body, ads = true, o = {}) => {
  const L = (en, f) => fr ? f : en, home = fr ? 'fr/' : '';
  const gm = metaOf(path), short = o.crumb || (gm ? gm[fr ? 3 : 2] : title.replace(/ [–|:].*$/, ''));
  const crumbs = [[L('Home', 'Accueil'), home]];
  if (o.kind === 'guide') crumbs.push(['Guides', fr ? 'fr/guides/' : 'guides/']);
  if (o.kind === 'asteroid') crumbs.push([L('Archive', 'Archives'), fr ? 'fr/archives/' : 'archive/']);
  crumbs.push([short, path]);
  // tables scroll sideways on phones instead of breaking the page
  body = body.replace(/<table/g, '<div class="tw"><table').replace(/<\/table>/g, '</table></div>');
  // ids on h2 headings, for the table of contents and for direct links
  const heads = [];
  body = body.replace(/<h2>([\s\S]*?)<\/h2>/g, (m, t) => { const id = idOf(t); heads.push([id, t.replace(/<[^>]+>/g, '')]); return `<h2 id="${id}">${t}</h2>`; });
  // FAQ block (visible text + FAQPage data)
  if (o.faq && o.faq.length) { const f = `<section class="faq"><h2 id="faq">${L('Frequently asked questions', 'Questions fréquentes')}</h2>${o.faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</section>`, k = body.lastIndexOf('<a class="big"'); body = k < 0 ? body + f : body.slice(0, k) + f + body.slice(k); }
  if (o.faq && o.faq.length) heads.push(['faq', L('Frequently asked questions', 'Questions fréquentes')]);
  if (o.sources && o.sources.length) { const f = `<section class="srcs"><h2 id="sources">${L('Sources and further reading', 'Sources et pour aller plus loin')}</h2><ul>${o.sources.map(([l, u]) => `<li><a href="${u}" rel="noopener" target="_blank">${l}</a>${fr ? ' <small>(en anglais)</small>' : ''}</li>`).join('')}</ul></section>`, k = body.lastIndexOf('<a class="big"'); body = k < 0 ? body + f : body.slice(0, k) + f + body.slice(k); heads.push(['sources', L('Sources', 'Sources')]); }
  // guides: reading time, date, sources, table of contents, and a "see it in 3D" panel instead of the bare button
  if (o.kind === 'guide') {
    const words = textOf(body).split(/\s+/).filter(Boolean).length, min = Math.max(2, Math.ceil(words / 200));
    const orgs = o.sources && o.sources.length ? [...new Set(o.sources.map(([l]) => l.split(' – ')[0].replace('NASA/JPL CNEOS', 'NASA/JPL').replace('IAU Minor Planet Center', 'Minor Planet Center')))].join(', ') : 'NASA/JPL';
    const meta = `<p class="meta"><span>${L(`${min} min read`, `Lecture : ${min} min`)}</span><span>${L('Updated', 'Mis à jour le')} ${longDate(o.updated || GUIDE_DATE, fr)}</span><span>${L('Sources', 'Sources')}${fr ? ' : ' : ': '}${orgs}</span></p>`;
    const toc = heads.length >= 4 ? `<nav class="toc" aria-label="${L('Contents', 'Sommaire')}"><strong>${L('Contents', 'Sommaire')}</strong><ol>${heads.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></nav>` : '';
    body = body.replace(/<\/h1>/, `</h1>${meta}`).replace(/(<\/h1>[\s\S]*?<\/p>[\s\S]*?<\/p>)/, `$1${toc}`);
  }
  body = body.replace(/(<\/h1>(?:<p class="meta">[\s\S]*?<\/p>)?\s*)<p>/, '$1<p class="lead">');
  if (gm && gm[6]) body = body.replace(/<h1>/, `<p class="kicker">${gm[fr ? 7 : 6]}</p><h1>`);
  if (o.kind !== 'asteroid') body = body.replace(/<a class="big" href="([^"]*)">([^<]*)<\/a>/, (m, h, t) => `<div class="see3d"><p>${L('Explore the Solar System in 3D, starting from today’s closest asteroid.', 'Explorez le Système solaire en 3D, en partant de l’astéroïde le plus proche du jour.')}</p><a class="big" href="${h}">${t}</a></div>`);
  // keep reading: three other guides
  if (o.kind === 'guide' || o.kind === 'asteroid' || o.kind === 'page') {
    const i = GUIDE_META.findIndex(g => g === gm), pick = GUIDE_META.filter(g => g !== gm), start = i >= 0 ? i % pick.length : (path.length % pick.length);
    const three = [0, 1, 2].map(k => pick[(start + k) % pick.length]);
    body += `<section class="more"><h2 id="more">${L('Keep reading', 'À lire aussi')}</h2><ul class="cards">${three.map(g => `<li><a class="card" href="/${fr ? g[1] : g[0]}"><em>${g[fr ? 7 : 6]}</em><b>${g[fr ? 3 : 2]}</b><span>${g[fr ? 5 : 4]}</span></a></li>`).join('')}</ul></section>`;
  }
  if (o.prev || o.next) body += `<nav class="pn" aria-label="${L('Day by day', 'Jour par jour')}">${o.prev ? `<a href="${o.prev[0]}">← ${o.prev[1]}</a>` : '<span></span>'}${o.next ? `<a href="${o.next[0]}">${o.next[1]} →</a>` : '<span></span>'}</nav>`;
  const crumbHtml = path === '404' ? '' : `<nav class="crumbs" aria-label="${L('Breadcrumb', 'Fil d’Ariane')}">${crumbs.map(([n, u], k) => k === crumbs.length - 1 ? `<span aria-current="page" style="margin:0;opacity:1">${n}</span>` : `<a href="/${u}">${n}</a><span>›</span>`).join('')}</nav>`;
  const cur = u => (path === u ? ' aria-current="page"' : '');
  return `<!DOCTYPE html><html lang="${fr ? 'fr' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "891e7acb27a0426dbbf68030e6c7f04d"}'></script>
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${path === '404' ? '' : `<link rel="canonical" href="${SITE}/${path}">`}${o.kind === 'asteroid' ? '<meta name="robots" content="noindex, follow">' : ''}<meta name="theme-color" content="#04060c">
<link rel="preload" href="/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/space-grotesk-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="/favicon.ico?v=3" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png?v=3"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=3"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3"><link rel="manifest" href="/site.webmanifest"><link rel="me" href="https://mastodon.social/@closestasteroid">
${path === '404' ? '' : `<link rel="alternate" hreflang="${fr ? 'fr' : 'en'}" href="${SITE}/${path}"><link rel="alternate" hreflang="${fr ? 'en' : 'fr'}" href="${SITE}/${twin}"><link rel="alternate" hreflang="x-default" href="${SITE}/${fr ? twin : path}">`}
<meta property="og:type" content="${o.kind === 'guide' ? 'article' : 'website'}"><meta property="og:url" content="${SITE}/${path}"><meta property="og:site_name" content="closestasteroid.com"><meta property="og:locale" content="${fr ? 'fr_FR' : 'en_GB'}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
${o.kind === 'guide' ? `<meta property="article:modified_time" content="${o.updated || GUIDE_DATE}">` : ''}
<script type="application/ld+json">${ldJson(fr, path, title, desc, crumbs, o)}</script>
${ads ? '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1508701247075470" crossorigin="anonymous"></script>' : ''}
<style>${CSS}</style>
</head><body><a class="skip" href="#main">${L('Skip to content', 'Aller au contenu')}</a><header class="top"><a class="logo" href="/${home}"><i aria-hidden="true"></i>closestasteroid</a><nav aria-label="${L('Main', 'Principal')}"><a class="hide" href="/${fr ? 'fr/passages/' : 'flybys/'}"${cur(fr ? 'fr/passages/' : 'flybys/')}>${L('Flybys', 'Passages')}</a><a href="/${fr ? 'fr/guides/' : 'guides/'}"${cur(fr ? 'fr/guides/' : 'guides/')}>Guides</a><a href="/${twin}" hreflang="${fr ? 'en' : 'fr'}" lang="${fr ? 'en' : 'fr'}">${fr ? 'EN' : 'FR'}</a><a class="cta" href="/${home}"><span class="hide">${L('3D view', 'Vue 3D')}</span><span class="show" aria-hidden="true">3D</span></a></nav></header>
<main id="main">${crumbHtml}${body}</main>
<footer class="site"><div class="cols"><div><h2>closestasteroid.com</h2><p>${L('The asteroid closest to Earth right now, at its real size, in an interactive 3D solar system. Updated every day from NASA/JPL data.', 'L’astéroïde le plus proche de la Terre en ce moment, à sa vraie taille, dans un système solaire en 3D interactif. Mis à jour chaque jour avec les données de la NASA/JPL.')}</p><p>${L('Free, no account, no tracking cookies without your consent.', 'Gratuit, sans compte, sans cookie de suivi sans votre accord.')}</p></div>
<div><h2>Guides</h2><ul>${GUIDE_META.map(g => `<li><a href="/${fr ? g[1] : g[0]}">${g[fr ? 3 : 2]}</a></li>`).join('')}</ul></div>
<div><h2>${L('Site', 'Le site')}</h2><ul>${SITE_LINKS(fr).map(([u, l]) => `<li><a href="/${u}">${l}</a></li>`).join('')}</ul></div></div></footer></body></html>`;
};

const extra = [];
const byAst = {};
for (const e of arch) {
  (byAst[e.des] = byAst[e.des] || { a: e, now: [], ca: [] }).now.push(e);
  if (e.ca) (byAst[e.ca.des] = byAst[e.ca.des] || { a: e.ca, now: [], ca: [] }).ca.push(e);
}
// asteroid pages in the order they were featured, for "previous / next" links; and ranked by distance, for comparisons
const ORDER = Object.entries(byAst).map(([d, v]) => [d, (v.now[0] || v.ca[0]).date]).sort((x, y) => x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0).map(x => x[0]);
const RANKED = Object.entries(byAst).sort((x, y) => x[1].a.dist - y[1].a.dist).map(x => x[0]);
// reads a provisional designation such as "2026 XE4": year, half-month, order of discovery in that half-month
const decodeDes = (des, fr) => {
  const m = /^(\d{4}) ([A-HJ-Y])([A-HJ-Z])(\d*)$/.exec(des); if (!m) return '';
  const hi = 'ABCDEFGHJKLMNOPQRSTUVWXY'.indexOf(m[2]), n = 'ABCDEFGHJKLMNOPQRSTUVWXYZ'.indexOf(m[3]) + 1 + 25 * (+m[4] || 0);
  const mon = new Date(Date.UTC(2026, Math.floor(hi / 2), 1)).toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { month: 'long', timeZone: 'UTC' });
  const half = hi % 2 ? (fr ? `du 16 à la fin ${/^[aeiou]/.test(mon) ? 'd’' : 'de '}${mon}` : `16 to end of ${mon}`) : (fr ? `du 1er au 15 ${mon}` : `1–15 ${mon}`);
  return fr ? `il a été découvert en ${m[1]}, pendant la quinzaine ${half} (lettre ${m[2]}), et c’était le ${n === 1 ? '1er' : n + 'e'} objet signalé dans cette quinzaine (${m[3]}${m[4] ? ` et ${m[4]} tour${+m[4] > 1 ? 's' : ''} d’alphabet` : ''}). Il recevra un numéro définitif quand son orbite sera assez précise.`
    : `it was discovered in ${m[1]}, during the half-month ${half} (letter ${m[2]}), and was the ${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'} object reported in that half-month (${m[3]}${m[4] ? ` plus ${m[4]} full alphabet${+m[4] > 1 ? 's' : ''}` : ''}). It will get a permanent number once its orbit is precise enough.`;
};
const apath = (des, fr) => `/${fr ? 'fr/asteroide/' : 'asteroid/'}${slug(des)}/`;
for (const [des, { a, now: nowDays, ca: caDays }] of Object.entries(byAst)) {
  const past = a.jd < Date.now() / 86400000 + 2440587.5, km = a.dist * AU, lo = diam(a.h, 0.25), hi = diam(a.h, 0.05), mid = diam(a.h, 0.14), ref = near(mid), s = slug(des);
  const first = (nowDays[0] || caDays[0]).date;
  const oi = ORDER.indexOf(des), pd = ORDER[oi - 1], nd = ORDER[oi + 1];
  const nav = fr => ({ prev: pd && [apath(pd, fr), pd], next: nd && [apath(nd, fr), nd] });
  for (const fr of [false, true]) {
    const path = fr ? `fr/asteroide/${s}/` : `asteroid/${s}/`, twin = fr ? `asteroid/${s}/` : `fr/asteroide/${s}/`;
    const list = ds => ds.map(d => dateTxt(d.date, fr)).join(', ');
    const title = fr ? `Astéroïde ${des} : taille, distance et passage (${dateTxt(first, true)})` : `Asteroid ${des}: size, distance and Earth flyby (${dateTxt(first, false)})`;
    const desc = fr ? `${des} ${past ? 'est passé' : 'passera'} à ${num(km, true)} km de la Terre (${num(km / LD, true, 2)} fois la distance Terre-Lune), à ${num(a.v, true, 1)} km/s. Taille, comparaison et vue 3D.` : `${des} ${past ? 'passed' : 'will pass'} ${num(km, false)} km from Earth (${num(km / LD, false, 2)} times the Earth–Moon distance) at ${num(a.v, false, 1)} km/s. Size, comparison and 3D view.`;
    const roles = [];
    if (nowDays.length && list(nowDays) === list(caDays)) roles.push(fr ? `Le ${esc(list(nowDays))}, <strong>${esc(des)}</strong> était l’astéroïde connu le plus proche de la Terre, et ${past ? 'a fait' : 'fait'} aussi le passage le plus proche de la journée.` : `On ${esc(list(nowDays))}, <strong>${esc(des)}</strong> was the closest known asteroid to Earth, and ${past ? 'made' : 'makes'} the closest flyby of the day too.`);
    else if (nowDays.length) roles.push(fr ? `Le ${esc(list(nowDays))}, <strong>${esc(des)}</strong> était l’astéroïde connu le plus proche de la Terre.` : `On ${esc(list(nowDays))}, <strong>${esc(des)}</strong> was the closest known asteroid to Earth.`);
    if (caDays.length && list(nowDays) !== list(caDays)) roles.push(fr ? `Le ${esc(list(caDays))}, <strong>${esc(des)}</strong> ${past ? 'a fait' : 'fait'} le passage le plus proche de la journée.` : `On ${esc(list(caDays))}, <strong>${esc(des)}</strong> ${past ? 'made' : 'makes'} the closest flyby of the day.`);
    const others = [];
    for (const d of nowDays) if (d.ca && d.ca.des !== des) others.push(fr ? `Ce jour-là, le passage le plus proche de la journée était celui de <a href="${apath(d.ca.des, true)}">${esc(d.ca.des)}</a>.` : `That day, the closest flyby of the day was made by <a href="${apath(d.ca.des, false)}">${esc(d.ca.des)}</a>.`);
    for (const d of caDays) if (d.des !== des) others.push(fr ? `Ce jour-là, l’astéroïde le plus proche de la Terre était <a href="${apath(d.des, true)}">${esc(d.des)}</a> : passé plus tôt, il était encore plus près.` : `That day, the closest asteroid to Earth was <a href="${apath(d.des, false)}">${esc(d.des)}</a>: it had passed earlier and was still nearer.`);
    const safe = hi < 25 ? (fr ? ' Un objet de cette taille se désintégrerait très probablement dans l’atmosphère s’il la rencontrait.' : ' An object this small would most likely burn up in the atmosphere if it ever hit it.') : '';
    const light = km / 299792.458, crossH = LD / a.v / 3600, rank = RANKED.indexOf(des) + 1, dn = decodeDes(des, fr);
    const geo = km < 42164 ? (fr ? ` C’est plus près que l’orbite des satellites géostationnaires (environ 36 000 km d’altitude).` : ` That is closer than the orbit of geostationary satellites (about 36,000 km up).`) : '';
    const facts = `<dl class="facts"><div><dt>${fr ? 'Au plus près' : 'Closest approach'}</dt><dd>${dateTxt(new Date((a.jd - 2440587.5) * 86400000).toISOString().slice(0, 10), fr)}</dd></div><div><dt>Distance</dt><dd>${num(km, fr)} km</dd></div><div><dt>${fr ? 'Distance lunaire' : 'Lunar distance'}</dt><dd>${num(km / LD, fr, 2)} ${fr ? 'DL' : 'LD'}</dd></div><div><dt>${fr ? 'Vitesse' : 'Speed'}</dt><dd>${num(a.v, fr, 1)} km/s</dd></div><div><dt>${fr ? 'Taille estimée' : 'Estimated size'}</dt><dd>≈ ${fmtM(mid, fr)}</dd></div></dl>`;
    const faq = fr ? [[`${esc(des)} va-t-il toucher la Terre ?`, `Non. Sa trajectoire, calculée par la NASA/JPL, le fait passer à ${num(km, true)} km de la Terre : aucun impact n’est possible lors de ce passage.`],
      [`Quelle est la taille de ${esc(des)} ?`, `Environ ${fmtM(mid, true)}, entre ${fmtM(lo, true)} et ${fmtM(hi, true)} selon la couleur de sa surface, qui n’est pas connue.`],
      [`Peut-on voir ${esc(des)} à l’œil nu ?`, `Non. Un astéroïde de cette taille reste beaucoup trop faible pour l’œil nu ; seuls les grands télescopes peuvent le photographier lors de son passage.`]]
      : [[`Will ${esc(des)} hit Earth?`, `No. Its path, computed by NASA/JPL, takes it ${num(km, false)} km from Earth, and no impact is possible on this pass.`],
      [`How big is ${esc(des)}?`, `About ${fmtM(mid, false)}, between ${fmtM(lo, false)} and ${fmtM(hi, false)} depending on how dark its surface is, which is not known.`],
      [`Can you see ${esc(des)} with the naked eye?`, `No. An asteroid this size is far too faint for the naked eye; only large telescopes can image it as it passes.`]];
    const body = fr ? `<h1>Astéroïde ${esc(des)}</h1>
<p>${roles.join(' ')} Il ${past ? 'est passé' : 'passera'} au plus près le <strong>${esc(when(a.jd, true))}</strong>, à <strong>${num(km, true)} km</strong> de la Terre, soit ${num(km / LD, true, 2)} fois la distance Terre-Lune, à ${num(a.v, true, 1)} km/s par rapport à la Terre. ${others.join(' ')}</p>${facts}
<h2>À quel point est-ce proche ?</h2><p>La lumière met ${num(light, true, light < 10 ? 1 : 0)} seconde${light >= 2 ? 's' : ''} pour parcourir cette distance, contre 1,3 seconde jusqu’à la Lune.${geo} À ${num(a.v, true, 1)} km/s, ${esc(des)} parcourrait la distance Terre-Lune en ${num(crossH, true, 1)} heures${a.v >= 3 ? `, soit environ ${Math.round(a.v)} fois la vitesse d’une balle de fusil (environ 1 km/s)` : ''}.${rank ? ` Parmi les ${RANKED.length} astéroïdes présentés sur ce site depuis son lancement, c’est le ${rank === 1 ? 'plus proche' : `${rank}e plus proche`}.` : ''}</p>
<h2>Quelle est sa taille ?</h2><p>On estime sa taille d’après son éclat (magnitude absolue H = ${num(a.h, true, 1)}) : entre ${fmtM(lo, true)} et ${fmtM(hi, true)}, le plus probablement environ ${fmtM(mid, true)}, une taille comparable à ${ref[2]}. Sa forme réelle n’est pas connue. <a href="/fr/taille-des-asteroides/">Comment mesure-t-on la taille d’un astéroïde ?</a></p>
${dn ? `<h2>Que veut dire son nom ?</h2><p>« ${esc(des)} » est une désignation provisoire : ${dn} <a href="/fr/comment-on-trouve-les-asteroides/">Comment on découvre et nomme les astéroïdes</a>.</p>` : ''}
<h2>Est-il dangereux ?</h2><p>Non : ${past ? 'il est passé' : 'il passera'} ${km < LD ? 'plus près que la Lune, mais sans toucher la Terre' : 'plus loin que la Lune'}.${safe} <a href="/fr/asteroides-dangereux/">Le risque selon la taille</a>.</p>
<h2>Le voir en 3D</h2><p>Sur closestasteroid.com, vous êtes debout sur l’astéroïde le plus proche du moment, à sa vraie taille, avec la Terre dans le ciel. Les prochains passages sont listés sur la page <a href="/fr/passages/">passages de la quinzaine</a>.</p><a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>
<p class="note">Données : <a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(des)}">NASA/JPL, base des petits corps</a> et base des approches proches. Taille estimée avec un albédo de 0,05 à 0,25.</p>`
      : `<h1>Asteroid ${esc(des)}</h1>
<p>${roles.join(' ')} It ${past ? 'made' : 'will make'} its closest approach on <strong>${esc(when(a.jd, false))}</strong>, <strong>${num(km, false)} km</strong> from Earth — ${num(km / LD, false, 2)} times the Earth–Moon distance — at ${num(a.v, false, 1)} km/s relative to Earth. ${others.join(' ')}</p>${facts}
<h2>How close is that?</h2><p>Light takes ${num(light, false, light < 10 ? 1 : 0)} second${light >= 1.05 ? 's' : ''} to cover that distance, against 1.3 seconds to the Moon.${geo} At ${num(a.v, false, 1)} km/s, ${esc(des)} would cross the Earth–Moon distance in ${num(crossH, false, 1)} hours${a.v >= 3 ? ` — about ${Math.round(a.v)} times the speed of a rifle bullet (about 1 km/s)` : ''}.${rank ? ` Of the ${RANKED.length} asteroids featured on this site since it launched, it is the ${rank === 1 ? 'closest' : `${rank}${['th', 'st', 'nd', 'rd'][rank % 100 > 10 && rank % 100 < 14 ? 0 : Math.min(rank % 10, 4) % 4] || 'th'} closest`}.` : ''}</p>
<h2>How big is it?</h2><p>Its size is estimated from its brightness (absolute magnitude H = ${num(a.h, false, 1)}): between ${fmtM(lo, false)} and ${fmtM(hi, false)} across, most likely about ${fmtM(mid, false)} — roughly the size of ${ref[1]}. Its real shape is unknown. <a href="/how-big-are-asteroids/">How is an asteroid’s size measured?</a></p>
${dn ? `<h2>What does its name mean?</h2><p>“${esc(des)}” is a provisional designation: ${dn} <a href="/how-asteroids-are-found/">How asteroids are found and named</a>.</p>` : ''}
<h2>Is it dangerous?</h2><p>No: ${past ? 'it passed' : 'it will pass'} ${km < LD ? 'closer than the Moon, but without hitting Earth' : 'farther away than the Moon'}.${safe} <a href="/are-asteroids-dangerous/">The risk by size</a>.</p>
<h2>See it in 3D</h2><p>On closestasteroid.com you stand on the asteroid closest to Earth right now, at its real size, with Earth hanging in the sky. The coming flybys are listed on the <a href="/flybys/">flybys of this fortnight</a> page.</p><a class="big" href="/">See it in 3D</a>
<p class="note">Data: <a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(des)}">NASA/JPL Small-Body Database</a> and Close-Approach Data. Size estimated with an albedo of 0.05 to 0.25.</p>`;
    fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body, false, { kind: 'asteroid', crumb: des, faq, ...nav(fr) })); /* not in the sitemap: noindex for now */
  }
}
for (const fr of [false, true]) {
  const path = fr ? 'fr/archives/' : 'archive/', twin = fr ? 'archive/' : 'fr/archives/';
  const title = fr ? 'Archives : l’astéroïde le plus proche de la Terre, jour après jour' : 'Archive: the closest asteroid to Earth, day by day';
  const desc = fr ? 'Chaque jour, l’astéroïde connu le plus proche de la Terre et le passage le plus proche de la journée (distance minimale et taille), d’après la NASA/JPL.' : 'Every day, the closest known asteroid to Earth and the closest flyby of the day (minimum distance and size), from NASA/JPL data.';
  const cell = x => x ? `<a href="${apath(x.des, fr)}">${esc(x.des)}</a><br><small>${num(x.dist * AU, fr)} km · ≈ ${fmtM(diam(x.h, 0.14), fr)}</small>` : '–';
  const rowsH = arch.slice().reverse().map(a => `<tr><td>${dateTxt(a.date, fr)}</td><td>${cell(a)}</td><td>${cell(a.ca)}</td></tr>`).join('');
  const body = `<h1>${esc(title)}</h1><p>${esc(desc)}</p><p>${fr ? 'Les archives commencent le 30 novembre 2026, pendant la préparation du site, et sont complétées automatiquement chaque jour depuis sa mise en ligne, le 6 décembre 2026. Le même astéroïde peut garder le titre deux jours de suite. Les pages de chaque astéroïde donnent sa distance, sa taille estimée et le sens de son nom.' : 'The archive starts on 30 November 2026, while the site was being prepared, and has been filled in automatically every day since it went online on 6 December 2026. The same asteroid can keep the title two days in a row. Each asteroid’s page gives its distance, estimated size and what its name means.'}</p><table><tr><th>${fr ? 'Jour' : 'Day'}</th><th>${fr ? 'Le plus proche de la Terre' : 'Closest to Earth'}</th><th>${fr ? 'Passage le plus proche du jour' : 'Closest flyby of the day'}</th></tr>${rowsH}</table><a class="big" href="/${fr ? 'fr/' : ''}">${fr ? 'Voir l’astéroïde du jour en 3D' : 'See today’s asteroid in 3D'}</a>`;
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body, false, { kind: 'list' })); extra.push({ path, twin, fr });
}

// ---------- evergreen guides (EN + FR)
for (const [en, frp, make] of [...GUIDES, ...MORE]) for (const fr of [false, true]) {
  const path = fr ? frp : en, twin = fr ? en : frp, p = make(fr, { num, fmtM, diam, near });
  if (en === 'about/') p.kind = 'page';
  if (ADD[en]) { const k = p.body.lastIndexOf('<a class="big"'), add = ADD[en][fr ? 'fr' : 'en']; p.body = k < 0 ? p.body + add : p.body.slice(0, k) + add + p.body.slice(k); }
  if (!p.faq && FAQ[en]) p.faq = FAQ[en][fr ? 'fr' : 'en'];
  if (FIG[en]) { const [img, ce, cf, ae, af] = FIG[en]; p.body = p.body.replace('<h2>', `<figure><picture><source srcset="/img/${img}.webp" type="image/webp"><img src="/img/${img}.jpg" width="1200" height="684" alt="${fr ? af : ae}" loading="lazy" decoding="async"></picture><figcaption>${fr ? cf : ce}</figcaption></figure><h2>`); }
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, p.title, p.desc, p.body, (p.kind || 'guide') !== 'page', { kind: p.kind || 'guide', faq: p.faq, updated: p.updated, published: PUBLISHED[en] || '2026-12-11', sources: SOURCES[en] })); extra.push({ path, twin, fr, lastmod: p.updated || GUIDE_DATE });
}

// ---------- Guides page (EN + FR): every article of the site, as cards grouped by theme
for (const fr of [false, true]) {
  const path = fr ? 'fr/guides/' : 'guides/', twin = fr ? 'guides/' : 'fr/guides/';
  const title = fr ? 'Guides : tout comprendre sur les astéroïdes' : 'Asteroid guides: everything you need to know';
  const desc = fr ? 'Taille et danger des astéroïdes, comètes et météores, découvertes, missions spatiales, records, Apophis 2029 et glossaire : tous nos guides.' : 'Asteroid size and danger, comets and meteors, how asteroids are found, space missions, records, Apophis 2029 and a glossary: all our guides.';
  const groups = `<h2>${fr ? 'Tous les guides' : 'All guides'}</h2><ul class="cards">${GUIDE_META.map(g => `<li><a class="card" href="/${fr ? g[1] : g[0]}"><em>${g[fr ? 7 : 6]}</em><b>${g[fr ? 3 : 2]}</b><span>${g[fr ? 5 : 4]}</span></a></li>`).join('')}</ul>`;
  const body = fr ? `<h1>Tout comprendre sur les astéroïdes</h1><p>Chaque jour, closestasteroid.com vous place debout sur l’astéroïde le plus proche de la Terre. Ces guides expliquent ce que vous voyez : d’où viennent ces petits corps, comment on les trouve, quelle est leur taille, s’ils sont dangereux et ce que les sondes spatiales ont découvert. Tous les chiffres viennent de sources publiques (NASA/JPL, ESA, Union astronomique internationale) et sont revus régulièrement.</p>${groups}
<h2>Les données du jour</h2><p>Pour les passages des prochains jours, voir les <a href="/fr/passages/">passages de la quinzaine</a> ; pour l’historique, les <a href="/fr/archives/">archives jour par jour</a>, avec une page pour chaque astéroïde du jour. La méthode de calcul est expliquée dans <a href="/fr/a-propos/">À propos</a>. Une erreur ou une question ? <a href="/fr/contact/">Écrivez-nous</a>.</p><a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>`
    : `<h1>Everything you need to know about asteroids</h1><p>Every day, closestasteroid.com puts you on the asteroid closest to Earth. These guides explain what you are looking at: where these small bodies come from, how they are found, how big they are, whether they are dangerous and what spacecraft have discovered. All figures come from public sources (NASA/JPL, ESA, International Astronomical Union) and are reviewed regularly.</p>${groups}
<h2>Today’s data</h2><p>For the flybys of the coming days, see <a href="/flybys/">this fortnight’s flybys</a>; for the history, the <a href="/archive/">day-by-day archive</a>, with a page for every asteroid of the day. The method is explained in <a href="/about/">About</a>. Found an error or have a question? <a href="/contact/">Get in touch</a>.</p><a class="big" href="/">See today’s asteroid in 3D</a>`;
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body, true, { kind: 'hub', crumb: 'Guides' })); extra.push({ path, twin, fr, lastmod: GUIDE_DATE });
}

// ---------- real "page not found" (Cloudflare Pages sends it with a 404 status instead of the home page)
fs.writeFileSync('dist/404.html', shell(false, '404', 'fr/', 'Page not found – closestasteroid.com', 'This page does not exist.', `<h1>Page not found</h1><p>This page does not exist, or has moved. / Cette page n’existe pas ou a été déplacée.</p><p><a href="/">Closest asteroid today (3D)</a> · <a href="/guides/">Guides</a> · <a href="/archive/">Archive</a></p><p><a href="/fr/">L’astéroïde le plus proche aujourd’hui (3D)</a> · <a href="/fr/guides/">Guides</a> · <a href="/fr/archives/">Archives</a></p>`, false).replace('<head>', '<head><meta name="robots" content="noindex">'));

// ---------- records and coming big flybys (EN + FR), from data/extra.json (NASA/JPL, refreshed by the daily robot)
if (EXTRA) {
  const R = 6371, dJ = (jd, fr) => new Date((jd - 2440587.5) * 86400000).toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const nm = x => esc((x.name || x.des).replace(/^\((.*)\)$/, '$1')), sz = (x, fr) => x.des === '99942' ? '≈ 340–375 m' : x.h == null ? '?' : '≈ ' + fmtM(diam(x.h, 0.14), fr); // Apophis: measured size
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
<p>Le record appartient à <strong>${nm(top)}</strong> : le ${dJ(top.jd, true)}, il est passé à seulement <strong>${num(top.dist * AU - R, true)} km au-dessus de la surface</strong>, ${top.dist * AU - R < 420 ? 'plus bas que la Station spatiale internationale (environ 400 km)' : top.dist * AU - R < 36000 ? 'plus bas que les satellites géostationnaires (36 000 km)' : ''}. Il mesurait environ ${fmtM(diam(top.h, 0.14), true)}. Voici les ${rec.length} passages les plus proches jamais mesurés, sans compter les quelques petits objets qui ont réellement touché l’atmosphère.</p>
<table><tr><th>#</th><th>Astéroïde et date</th><th>Altitude au plus près</th><th>Taille estimée</th></tr>${rows}</table>
<p class="note">Altitude = distance au centre de la Terre moins son rayon (6 371 km). La taille est estimée d’après l’éclat (albédo 0,14).</p>
<h2>Pourquoi tous ces records sont-ils récents ?</h2><p>Ces petits astéroïdes de quelques mètres sont invisibles tant qu’ils ne sont pas tout près. Ils passaient déjà avant, mais personne ne les voyait. Depuis les années 2000, des programmes de surveillance automatiques (Catalina, Pan-STARRS, ATLAS…) scrutent le ciel chaque nuit et en trouvent de plus en plus, souvent quelques heures ou quelques jours avant leur passage.</p>
<h2>Combien d’astéroïdes passent plus près que la Lune chaque année ?</h2><p>Depuis 2000, la NASA/JPL a enregistré <strong>${num(EXTRA.nearTotal, true)} passages</strong> plus proches que la Lune (384 400 km). Le nombre augmente chaque année, non pas parce qu’il y en a plus, mais parce qu’on les détecte mieux.</p>
<table><tr><th>Année</th><th>Passages plus proches que la Lune</th></tr>${yr}</table>
<h2>Et ceux qui ont touché la Terre ?</h2><p>Quelques très petits astéroïdes ont été repérés juste avant d’entrer dans l’atmosphère. Le premier fut 2008 TC3, qui s’est désintégré au-dessus du Soudan en octobre 2008 en laissant des météorites dans le désert. Des objets de cette taille se brisent ou brûlent très haut dans l’atmosphère : ils ne représentent pas de danger au sol. Pour en savoir plus : <a href="/fr/asteroides-dangereux/">les astéroïdes sont-ils dangereux ?</a></p>
<h2>Le passage d’aujourd’hui</h2><p>Chaque jour, closestasteroid.com vous place debout sur l’astéroïde le plus proche de la Terre, à sa vraie taille. Les prochains passages connus sont ici : <a href="/fr/prochains-grands-passages/">les prochains grands passages</a>.</p><a class="big" href="/fr/">Voir l’astéroïde du jour en 3D</a>
<p class="note">${upd(true)}</p>`
        : `<h1>Closest asteroid flybys ever recorded</h1>
<p>The record belongs to <strong>${nm(top)}</strong>: on ${dJ(top.jd, false)} it passed just <strong>${num(top.dist * AU - R, false)} km above the surface</strong>${top.dist * AU - R < 420 ? ', lower than the International Space Station (about 400 km)' : top.dist * AU - R < 36000 ? ', lower than geostationary satellites (36,000 km)' : ''}. It was about ${fmtM(diam(top.h, 0.14), false)} across. Here are the ${rec.length} closest flybys ever measured, not counting the few tiny objects that actually hit the atmosphere.</p>
<table><tr><th>#</th><th>Asteroid and date</th><th>Height at closest</th><th>Estimated size</th></tr>${rows}</table>
<p class="note">Height = distance from Earth’s centre minus its radius (6,371 km). Size estimated from brightness (albedo 0.14).</p>
<h2>Why are all these records recent?</h2><p>Asteroids a few metres wide are invisible until they are very close. They passed before too, but nobody saw them. Since the 2000s, automatic sky surveys (Catalina, Pan-STARRS, ATLAS…) scan the sky every night and find more and more of them, often only hours or days before they pass.</p>
<h2>How many asteroids pass closer than the Moon each year?</h2><p>Since 2000, NASA/JPL has recorded <strong>${num(EXTRA.nearTotal, false)} flybys</strong> closer than the Moon (384,400 km). The number grows every year — not because there are more of them, but because we detect them better.</p>
<table><tr><th>Year</th><th>Flybys closer than the Moon</th></tr>${yr}</table>
<h2>What about the ones that hit?</h2><p>A few very small asteroids have been spotted just before entering the atmosphere. The first was 2008 TC3, which broke up over Sudan in October 2008, scattering meteorites across the desert. Objects this small break up or burn high in the atmosphere and are no danger on the ground. More: <a href="/are-asteroids-dangerous/">are asteroids dangerous?</a></p>
<h2>Today’s flyby</h2><p>Every day, closestasteroid.com puts you on the asteroid closest to Earth, at its real size. Known flybys ahead: <a href="/coming-asteroid-flybys/">big asteroid flybys coming up</a>.</p><a class="big" href="/">See today’s asteroid in 3D</a>
<p class="note">${upd(false)}</p>`;
      fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body, true, { kind: 'guide', updated: EXTRA.updated, published: '2026-12-06', sources: SOURCES[fr ? twin : path] })); extra.push({ path, twin, fr, lastmod: EXTRA.updated });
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
      fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body, true, { kind: 'guide', updated: EXTRA.updated, published: '2026-12-06', sources: SOURCES[fr ? twin : path] })); extra.push({ path, twin, fr, lastmod: EXTRA.updated });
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
<p>Des fournisseurs tiers, dont Google, utilisent des cookies pour diffuser des annonces en fonction des visites précédentes d’un internaute sur ce site ou sur d’autres sites. Grâce aux cookies publicitaires, Google et ses partenaires adaptent les annonces diffusées en fonction de la navigation sur ce site et/ou sur d’autres sites Internet. Vous pouvez désactiver la publicité personnalisée dans les <a href="https://adssettings.google.com/">paramètres des annonces Google</a>, et retirer ou modifier votre accord à tout moment grâce au lien « Confidentialité » affiché par Google. La publicité n’est affichée que sur les pages de contenu (guides), jamais par-dessus la vue 3D.</p>
<p>Vous disposez des droits d’accès, de rectification, d’effacement et d’opposition prévus par le RGPD : écrivez à ${mail}. Vous pouvez aussi adresser une réclamation à la <a href="https://www.cnil.fr/">CNIL</a>.</p>
<h2>Contenus et données</h2><p>Les données des astéroïdes proviennent de la NASA/JPL (données publiques). Les textes, le code et les visuels créés pour le site appartiennent à l’éditeur. Les autres sources et leurs licences sont listées dans le site, rubrique « Crédits ». Les positions sont calculées à partir d’éléments orbitaux arrondis : c’est une visualisation, pas un outil scientifique ou de navigation.</p>
<p class="note">Mise à jour : 11 décembre 2026.</p>`
  : `<h1>${title}</h1>
<h2>Publisher</h2><p>${ED.name}, sole trader (entrepreneur individuel, micro-entreprise, France)<br>${ED.addr}<br>Phone: ${ED.tel}<br>Email: ${mail}<br>SIREN ${ED.siren} · SIRET ${ED.siret}, French national business register (RNE)<br>Publication director: ${ED.name}</p>
<h2>Host</h2><p>${HOST}</p>
<h2>Personal data</h2><p>The site asks for no account, sign-up or form. It sets no cookie itself; only Google’s advertising cookies described below may be set, with your consent.</p>
<p>Your preferences (language, smooth mode) are kept only in your browser (local storage). They are never sent to us, and you can erase them by clearing this site’s data in your browser.</p>
<p>Like any host, Cloudflare technically processes your IP address to serve pages and protect the site against abuse. Traffic is measured without cookies (Cloudflare Web Analytics), only as overall statistics that cannot identify you. Fonts are hosted on the site itself: no request is sent to Google Fonts.</p>
<p><strong>Advertising.</strong> The site is funded by Google AdSense ads. Google and its partners may use cookies or identifiers to show ads and measure their performance. If you are in the European Union, the UK or Switzerland, your consent is asked before any personalised advertising, and you can change it at any time with the “Privacy” link shown by Google. Learn more: <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>.</p>
<p>Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites. Google’s use of advertising cookies enables it and its partners to serve ads based on visits to this site and/or other sites on the Internet. You can opt out of personalised advertising in <a href="https://adssettings.google.com/">Google Ads Settings</a>, and withdraw or change your consent at any time with the “Privacy” link shown by Google. Ads are shown only on content pages (guides), never over the 3D view.</p>
<p>You have the rights of access, correction, erasure and objection under the GDPR: write to ${mail}. You can also complain to the French data protection authority, the <a href="https://www.cnil.fr/">CNIL</a>.</p>
<h2>Content and data</h2><p>Asteroid data comes from NASA/JPL (public data). Texts, code and visuals created for the site belong to the publisher. Other sources and their licences are listed in the site, under “Credits”. Positions are computed from rounded orbital elements: this is a visualisation, not a scientific or navigation tool.</p>
<p class="note">Last updated: 11 December 2026.</p>`;
  fs.mkdirSync('dist/' + path, { recursive: true }); fs.writeFileSync('dist/' + path + 'index.html', shell(fr, path, twin, title, desc, body, false, { kind: 'page' })); extra.push({ path, twin, fr, lastmod: '2026-12-06' });
}

// ---------- readable HTML under the 3D view (EN + FR): what crawlers, reviewers and readers see without moving the 3D
function stats(fr) {
  const r = heroRow, mid = diam(r[4], 0.14);
  return `<div><dt data-t="size">${fr ? 'Taille' : 'Size'}</dt><dd id="statSize">≈ ${fmtM(mid, fr)}</dd></div><div><dt data-t="speed">${fr ? 'Vitesse' : 'Speed'}</dt><dd id="statSpeed">${num(r[3], fr, 1)} km/s</dd></div><div><dt data-t="updated">${fr ? 'Données' : 'Data'}</dt><dd id="statData">${dateTxt(CADD.snapshot ? String(CADD.snapshot).slice(0, 10) : today0, fr)}</dd></div>`;
}
const today0 = new Date().toISOString().slice(0, 10);
const jdNow0 = Date.now() / 86400000 + 2440587.5;
const dOf = jd => new Date((jd - 2440587.5) * 86400000);
const flyRows = (maxLd, fromJd, toJd) => CADD.rows.filter(r => r[2] * AU / LD < maxLd && r[1] >= fromJd && r[1] <= toJd).sort((a, b) => a[1] - b[1]);
const flyTable = (rows, fr) => `<table><tr><th>${fr ? 'Date (UTC)' : 'Date (UTC)'}</th><th>${fr ? 'Astéroïde' : 'Asteroid'}</th><th>Distance</th><th>${fr ? 'Taille' : 'Size'}</th><th>${fr ? 'Vitesse' : 'Speed'}</th></tr>${rows.map(r => {
  const page = byAst[r[0]] ? `<a href="${apath(r[0], fr)}">${esc(r[0])}</a>` : esc(r[0]);
  return `<tr><td>${dOf(r[1]).toLocaleString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })}</td><td>${page}</td><td>${num(r[2] * AU, fr)} km<br><small>${num(r[2] * AU / LD, fr, 2)} ${fr ? 'DL' : 'LD'}</small></td><td>≈ ${fmtM(diam(r[4], 0.14), fr)}</td><td>${num(r[3], fr, 1)} km/s</td></tr>`; }).join('')}</table>`;
const guideCards = fr => `<ul class="cards">${GUIDE_META.map(g => `<li><a class="card" href="/${fr ? g[1] : g[0]}"><em>${g[fr ? 7 : 6]}</em><b>${g[fr ? 3 : 2]}</b><span>${g[fr ? 5 : 4]}</span></a></li>`).join('')}</ul>`;
const belowFoot = fr => `<nav class="bfoot" aria-label="${fr ? 'Le site' : 'Site'}">${SITE_LINKS(fr).map(([u, l]) => `<a href="/${u}">${l}</a>`).join('')}<a href="/${fr ? 'fr/guides/' : 'guides/'}">Guides</a></nav>`;
function below(p) {
  const fr = p.lang === 'fr', r = heroRow, km = Math.hypot(r[2] * AU, r[3] * (jdNow0 - r[1]) * 86400), mid = diam(r[4], 0.14), ref = near(mid), past = r[1] < jdNow0;
  const astLink = byAst[r[0]] ? (fr ? ` <a href="${apath(r[0], true)}">La fiche complète de ${esc(r[0])}</a>.` : ` <a href="${apath(r[0], false)}">Full page for ${esc(r[0])}</a>.`) : '';
  const recent = arch.slice(-5).reverse().map(e => `<li>${dateTxt(e.date, fr)}${fr ? ' :' : ':'} <a href="${apath(e.des, fr)}">${esc(e.des)}</a> <small>(${num(e.dist * AU, fr)} km)</small></li>`).join('');
  const next = flyRows(20, jdNow0 - 0.5, jdNow0 + 14);
  if (p.open === '') return fr ? `<h2>L’astéroïde le plus proche de la Terre aujourd’hui : ${esc(r[0])}</h2>
<p>En ce moment, l’astéroïde connu le plus proche de la Terre est <strong>${esc(r[0])}</strong>, à environ <strong>${num(heroKm, true)} km</strong>, soit ${num(km / LD, true, 2)} fois la distance Terre-Lune. Il ${past ? 'est passé' : 'passera'} au plus près le ${esc(when(r[1], true))}, à ${num(r[2] * AU, true)} km, à la vitesse de ${num(r[3], true, 1)} km/s par rapport à la Terre. D’après son éclat, il mesure environ ${fmtM(mid, true)}, une taille comparable à ${ref[2]}. Il passe sans danger : un objet de cette taille ${mid < 25 ? 'se désintégrerait dans l’atmosphère s’il la rencontrait' : 'est suivi de près par les astronomes'}.${astLink}</p>
<h2>Les prochains passages d’astéroïdes</h2><p>Les astéroïdes qui passent à moins de 20 fois la distance de la Lune dans les deux prochaines semaines, d’après la base des approches proches de la NASA/JPL. La plupart n’ont été découverts que quelques jours avant leur passage.</p>${flyTable(next.slice(0, 12), true)}<p><a href="/fr/passages/">Tous les passages de la quinzaine en 3D</a> · <a href="/fr/prochains-grands-passages/">Les grands passages des prochaines années</a></p>
<h2>Qu’est-ce que closestasteroid.com ?</h2><p>closestasteroid.com montre chaque jour l’astéroïde réellement le plus proche de la Terre, calculé à partir des données publiques de la NASA/JPL mises à jour chaque nuit. Au lieu d’une simple liste de chiffres, vous êtes debout sur l’astéroïde, à sa vraie taille, avec la Terre dans le ciel. Vous pouvez ensuite décoller et explorer un système solaire complet en 3D : les planètes et leurs lunes, les comètes, les sondes spatiales, les étoiles proches, les exoplanètes et les grandes galaxies. Les guides du site expliquent ce que vous voyez, de la taille des astéroïdes au risque d’impact.</p>
<h2>Comment utiliser la vue 3D</h2><p>Faites glisser pour regarder autour de vous, et utilisez la molette ou le pincement pour zoomer ou décoller. Les flèches (ou ZQSD) permettent de voler librement. Le bouton « Aller à… » vous emmène vers n’importe quel objet, et « Affichage » permet de montrer les constellations ou de passer en tailles réelles. Touchez un objet pour ouvrir sa fiche : taille, distance, comparaison et orbite.</p>
<h2>Les derniers astéroïdes du jour</h2><ul>${recent}</ul><p><a href="/fr/archives/">Toutes les archives</a></p>
<h2>Comprendre les astéroïdes</h2>${guideCards(true)}${belowFoot(true)}`
    : `<h2>Closest asteroid to Earth today: ${esc(r[0])}</h2>
<p>Right now, the closest known asteroid to Earth is <strong>${esc(r[0])}</strong>, about <strong>${num(heroKm, false)} km</strong> away — ${num(km / LD, false, 2)} times the Earth–Moon distance. It ${past ? 'made' : 'makes'} its closest approach on ${esc(when(r[1], false))}, ${num(r[2] * AU, false)} km from Earth, at ${num(r[3], false, 1)} km/s relative to Earth. Judging by its brightness it is about ${fmtM(mid, false)} across, roughly the size of ${ref[1]}. It passes safely: an object this size ${mid < 25 ? 'would break up in the atmosphere if it ever met it' : 'is closely tracked by astronomers'}.${astLink}</p>
<h2>Asteroid flybys in the coming days</h2><p>Asteroids passing within 20 times the Moon’s distance in the next two weeks, from NASA/JPL’s close-approach database. Most of them were discovered only days before their flyby.</p>${flyTable(next.slice(0, 12), false)}<p><a href="/flybys/">All this fortnight’s flybys in 3D</a> · <a href="/coming-asteroid-flybys/">Big flybys of the coming years</a></p>
<h2>What is closestasteroid.com?</h2><p>closestasteroid.com shows, every day, the asteroid that is really closest to Earth, computed from NASA/JPL public data refreshed every night. Instead of a list of numbers, you stand on the asteroid, at its real size, with Earth hanging in the sky. Then you can take off and explore a complete 3D solar system: planets and their moons, comets, spacecraft, nearby stars, exoplanets and famous galaxies. The site’s guides explain what you are looking at, from asteroid sizes to impact risk.</p>
<h2>How to use the 3D view</h2><p>Drag to look around, and use the mouse wheel or pinch to zoom or take off. Arrow keys (or WASD) let you fly freely. The “Go to…” button takes you to any object, and “Display” shows constellations or switches to real sizes. Tap an object to open its card: size, distance, comparison and orbit.</p>
<h2>Recent asteroids of the day</h2><ul>${recent}</ul><p><a href="/archive/">The full archive</a></p>
<h2>Understanding asteroids</h2>${guideCards(false)}${belowFoot(false)}`;
  if (p.open === 'flybys') {
    const all = flyRows(20, jdNow0 - 7, jdNow0 + 14), moon = all.filter(r => r[2] * AU < LD).length;
    return fr ? `<h2>Passages d’astéroïdes de la quinzaine</h2><p>Voici tous les astéroïdes connus qui passent, ou sont passés cette semaine, à moins de 20 fois la distance Terre-Lune (environ 7,7 millions de km), d’après la base des approches proches de la NASA/JPL mise à jour chaque nuit. ${all.length} passages sont listés, dont ${moon} plus près que la Lune. La distance est celle du point le plus proche ; la taille est estimée d’après l’éclat de l’astéroïde, avec une incertitude d’environ un facteur deux.</p>${flyTable(all, true)}
<h2>Comment lire ce tableau</h2><p>« DL » signifie distance lunaire : 1 DL = 384 400 km, la distance moyenne de la Lune. Un passage à 0,5 DL se fait donc deux fois plus près que la Lune. Les astéroïdes de quelques mètres, très fréquents dans cette liste, ne sont repérés que lorsqu’ils sont tout près : la liste s’allonge souvent au fil des jours. Aucun de ces objets ne menace la Terre. Pour en savoir plus : <a href="/fr/comment-on-trouve-les-asteroides/">comment on découvre les astéroïdes</a> et <a href="/fr/asteroides-dangereux/">les astéroïdes sont-ils dangereux ?</a></p>
<h2>Les passages records et à venir</h2><p>Le passage le plus proche jamais mesuré est sur la page <a href="/fr/passages-les-plus-proches/">records</a>, et les grands passages des prochaines années, dont <a href="/fr/guide-apophis-2029/">Apophis en 2029</a>, sur <a href="/fr/prochains-grands-passages/">les prochains grands passages</a>.</p>
<h2>Comprendre les astéroïdes</h2>${guideCards(true)}${belowFoot(true)}`
      : `<h2>Asteroid flybys this fortnight</h2><p>Here is every known asteroid passing — or having passed this week — within 20 times the Earth–Moon distance (about 7.7 million km), from NASA/JPL’s close-approach database refreshed every night. ${all.length} flybys are listed, ${moon} of them closer than the Moon. Distance is at closest approach; size is estimated from the asteroid’s brightness, uncertain by about a factor of two.</p>${flyTable(all, false)}
<h2>How to read this table</h2><p>“LD” means lunar distance: 1 LD = 384,400 km, the Moon’s average distance. A flyby at 0.5 LD is twice as close as the Moon. Asteroids a few metres wide, very common in this list, are only spotted when they are already close, so the list often grows over the days. None of these objects threatens Earth. Learn more: <a href="/how-asteroids-are-found/">how asteroids are found</a> and <a href="/are-asteroids-dangerous/">are asteroids dangerous?</a></p>
<h2>Records and coming flybys</h2><p>The closest flyby ever measured is on the <a href="/closest-asteroid-flybys-ever/">records</a> page, and the big flybys of the coming years, including <a href="/apophis-2029-guide/">Apophis in 2029</a>, on <a href="/coming-asteroid-flybys/">big flybys coming up</a>.</p>
<h2>Understanding asteroids</h2>${guideCards(false)}${belowFoot(false)}`;
  }
  // Apophis
  const days = Math.max(0, Math.ceil((Date.UTC(2029, 3, 13, 21, 46) - Date.now()) / 86400000));
  return fr ? `<h2>Apophis 2029 en bref</h2><p>Le vendredi 13 avril 2029, vers 23 h 45 heure de Paris, l’astéroïde (99942) Apophis passera à environ 31 600 km de la surface de la Terre, plus près que les satellites géostationnaires. Il reste <strong>${num(days, true)} jours</strong>. Large d’environ 340 m, il sera visible à l’œil nu depuis l’Europe, l’Afrique et l’ouest de l’Asie, comme un point lumineux qui traverse lentement le ciel. Il ne touchera pas la Terre : la NASA a exclu tout impact pendant au moins un siècle.</p>
<table><tr><td>Date</td><td>Vendredi 13 avril 2029, vers 21 h 45 UTC</td></tr><tr><td>Distance</td><td>Environ 31 600 km de la surface</td></tr><tr><td>Taille</td><td>Environ 340 à 375 m</td></tr><tr><td>Vitesse</td><td>Environ 7,4 km/s par rapport à la Terre</td></tr><tr><td>Visible</td><td>À l’œil nu, ciel sombre et dégagé</td></tr></table>
<p>Découvert en 2004, Apophis a brièvement eu en décembre de cette année-là une probabilité d’environ 2,7 % de toucher la Terre en 2029, le niveau 4 de l’échelle de Turin, un record. De nouvelles observations ont écarté ce risque. Le passage de 2029 sera une occasion unique d’étudier de près un astéroïde de cette taille : la sonde OSIRIS-APEX de la NASA le rejoindra juste après.</p>
<p><a href="/fr/guide-apophis-2029/">Le guide complet : quand et comment voir Apophis</a></p>
<h2>Comprendre les astéroïdes</h2>${guideCards(true)}${belowFoot(true)}`
    : `<h2>Apophis 2029 in brief</h2><p>On Friday 13 April 2029, around 21:45 UTC, asteroid (99942) Apophis will pass about 31,600 km above Earth’s surface, closer than geostationary satellites. That is <strong>${num(days, false)} days</strong> from now. About 340 m wide, it will be visible to the naked eye from Europe, Africa and western Asia, as a point of light slowly crossing the sky. It will not hit Earth: NASA has ruled out any impact for at least a century.</p>
<table><tr><td>Date</td><td>Friday 13 April 2029, around 21:45 UTC</td></tr><tr><td>Distance</td><td>About 31,600 km above the surface</td></tr><tr><td>Size</td><td>About 340–375 m</td></tr><tr><td>Speed</td><td>About 7.4 km/s relative to Earth</td></tr><tr><td>Visible</td><td>To the naked eye, from a dark, clear sky</td></tr></table>
<p>Discovered in 2004, Apophis briefly had, in December of that year, a 2.7% chance of hitting Earth in 2029 — level 4 on the Torino scale, a record. New observations ruled out that risk. The 2029 flyby will be a unique chance to study an asteroid this size up close: NASA’s OSIRIS-APEX spacecraft will meet it right after.</p>
<p><a href="/apophis-2029-guide/">The full guide: when and how to see Apophis</a></p>
<h2>Understanding asteroids</h2>${guideCards(false)}${belowFoot(false)}`;
}
write3D();

// short or guessed addresses that should not end on a 404 (Cloudflare Pages reads _redirects)
fs.writeFileSync('dist/_redirects', ['/privacy /legal/ 301', '/privacy-policy /legal/ 301', '/fr/confidentialite /fr/mentions-legales/ 301', '/mentions-legales /fr/mentions-legales/ 301', '/a-propos /fr/a-propos/ 301', '/glossary /asteroid-glossary/ 301', '/fr/glossaire /fr/glossaire-asteroides/ 301', '/missions /asteroid-missions/ 301', '/apophis /apophis-2029-guide/ 301', '/fr/apophis /fr/guide-apophis-2029/ 301', '/asteroid /archive/ 301', '/fr/asteroide /fr/archives/ 301'].join('\n') + '\n');
// for search engines
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  [...PAGES.map(p => ({ path: p.path, twin: p.twin, fr: p.lang === 'fr' })), ...extra].map(p => { const en = p.fr ? p.twin : p.path, frp = p.fr ? p.path : p.twin;
    return `  <url><loc>${SITE}/${p.path}</loc><lastmod>${p.lastmod || today}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${SITE}/${en}"/><xhtml:link rel="alternate" hreflang="fr" href="${SITE}/${frp}"/></url>`; }).join('\n') + '\n</urlset>\n');
console.log('ok', PAGES.length, '3D pages,', extra.length, 'text pages,', (total / PAGES.length / 1024).toFixed(0), 'KB each + shared', jsName, (jsText.length / 1024).toFixed(0), 'KB;', WEBP.length, 'webp textures; hero:', heroRow[0]);

