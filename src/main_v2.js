import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import SKY from './sky.json';

const AU = 149597870.7, LD = 384400, DEG = Math.PI / 180, EYE = 0.0017; // km
const J2000 = 2451545.0, EPS = 23.4392911 * DEG;
const jdNow = () => Date.now() / 86400000 + 2440587.5;
const V3 = THREE.Vector3;
const coarse = matchMedia('(pointer: coarse)').matches;

// ---------- NASA/JPL CAD snapshot (30 Nov 2026): [des, jd of closest approach, dist AU, v_rel km/s, H]
const ROWS = [
  ['2026 WS4', 2461368.705751536, 0.049788522765406, 8.92918286990591, 23.958], ['2026 WY3', 2461368.785778518, 0.0202990957304497, 10.6694763510492, 25.507],
  ['2026 WO3', 2461368.806045879, 0.0101496220399317, 9.3707590676052, 27.443], ['2026 WQ2', 2461369.082861839, 0.0180294197638712, 8.2426478984479, 25.606],
  ['2026 WH4', 2461369.977135123, 0.0175392171015425, 18.3951963720605, 25.658], ['2026 VV11', 2461370.389014474, 0.0414495519644708, 8.72073591861436, 24.796],
  ['2026 VQ5', 2461370.389945802, 0.013430324507118, 11.6873213401522, 23.929], ['2026 WL3', 2461370.692812151, 0.0300049172474245, 17.9464901231767, 24.745],
  ['2026 WU4', 2461370.875707587, 0.0367651664252196, 8.02176906787991, 25.674], ['2026 VQ19', 2461370.927171616, 0.0101184897588958, 6.77467099559032, 25.3],
  ['2026 WL4', 2461371.06649834, 0.0026882112401298, 8.04954597681997, 29.207], ['2026 WX1', 2461371.344082681, 0.0356464934987276, 8.70945662690876, 27.577],
  ['2026 WU1', 2461371.689890091, 0.0322250298756685, 12.3655536523895, 24.735], ['2026 WW4', 2461372.322744993, 0.0159065484533819, 3.72885227921979, 27.683],
  ['2026 WX3', 2461372.571081417, 0.0128487663055346, 3.96291012547616, 27.836], ['2026 WV4', 2461372.749105539, 0.046147763246545, 9.70257181331057, 25.495],
  ['2026 WK3', 2461372.951680575, 0.00379559892949408, 9.23030083112281, 26.835], ['2026 WJ4', 2461374.59873843, 0.000735946251944212, 7.00993692150312, 31.646],
  ['2026 WR4', 2461375.163255194, 0.0363104604253023, 7.53454126648585, 26.394], ['2025 CP1', 2461375.24497647, 0.0329446831842558, 10.8186734875783, 28.72],
  ['2026 WK4', 2461376.253163451, 0.01914191405763, 14.5004775191548, 26.261], ['2026 WK1', 2461378.030133907, 0.0135523629425753, 6.29593044945032, 25.808],
  ['2019 XF2', 2461378.524423954, 0.00795386356544704, 10.2034308257869, 27.1], ['2026 WN4', 2461379.83009182, 0.0170736930742143, 6.54268033290971, 27.101],
  ['2023 XH3', 2461381.298083015, 0.0478012298502166, 16.4857689880392, 27.02]
];
const diamKm = (H, p) => 1329 / Math.sqrt(p) * Math.pow(10, -H / 5);
const distNow = (r, jd) => Math.hypot(r[2] * AU, r[3] * (jd - r[1]) * 86400); // straight-line flyby estimate
function pickClosest(jd) { let best = null, bd = Infinity; for (const r of ROWS) { const d = distNow(r, jd); if (d < bd) { bd = d; best = r; } } return best; }

// ---------- i18n
const T = {
  en: {
    standing: 'Today you are standing on', fromEarth: '{d} from Earth', ld: '{x} × the Earth–Moon distance',
    size: 'Size', speed: 'Speed', updated: 'Data', snap: '30 Nov 2026', leave: 'Leave the asteroid', back: 'Back to today’s asteroid',
    goto: 'Go to…', display: 'Display', labels: 'Names & orbits', constel: 'Constellations', readable: 'Readable sizes', real: 'Real sizes', next: 'Next flybys', apophis: 'Apophis 2029', soon: 'coming soon',
    hintSurface: coarse ? 'Drag to look around · pinch to zoom · use the arrows to fly' : 'Drag to look around · scroll to zoom · arrows or WASD/ZQSD to fly',
    hintOrbit: coarse ? 'Drag to turn · pinch to zoom · tap an object · arrows to fly' : 'Drag to turn · scroll to zoom · click an object · arrows or WASD/ZQSD to fly',
    hintFree: coarse ? 'Drag to look · hold the arrows to move · double-tap to jump forward' : 'Drag to look · arrows or WASD/ZQSD to move (Shift = faster) · double-click to jump forward',
    close: 'Close', goThere: 'Go there', pill: 'Closest asteroid today', distEarth: 'Distance to Earth now', distSun: 'Distance to the Sun', closest: 'Closest approach',
    jpl: 'Official page (NASA/JPL)', howBig: 'How big is it?', where: 'Where is it?', sizeNote: 'Size estimated from its brightness: between {a} and {b}. Its real shape is unknown; a generic rock is shown, at its real size.',
    youAre: 'On the start view you stand on it at real size, eyes 1.7 m above the ground.',
    credit: 'Data: NASA/JPL · Textures: Solar System Scope (CC BY 4.0) · Stars: Hipparcos via d3-celestial · demo version',
    fallback: 'Your device cannot display the 3D view.', ad: 'Advertising space',
    type: { star: 'Star', planet: 'Planet', moon: 'Moon', dwarf: 'Dwarf planet', asteroid: 'Near-Earth asteroid' }, diameter: 'Diameter',
    groups: { today: 'Today’s asteroid', star: 'Star', planets: 'Planets and moons', dwarfs: 'Dwarf planets' },
    wider: '{x}× wider than {r}.', isWider: '{R} is {x}× wider.', aboutSize: 'About the size of {r}.',
    speedNow: 'Speed {v}', nearest: 'nearest: {n}, {d}', fwd: 'Forward', bwd: 'Back', left: 'Left', right: 'Right',
    earthW: 'Earth', moonW: 'Moon'
  },
  fr: {
    standing: 'Aujourd’hui, vous êtes sur', fromEarth: 'à {d} de la Terre', ld: '{x} × la distance Terre-Lune',
    size: 'Taille', speed: 'Vitesse', updated: 'Données', snap: '30 nov. 2026', leave: 'Quitter l’astéroïde', back: 'Revenir à l’astéroïde du jour',
    goto: 'Aller à…', display: 'Affichage', labels: 'Noms et orbites', constel: 'Constellations', readable: 'Tailles lisibles', real: 'Tailles réelles', next: 'Prochains passages', apophis: 'Apophis 2029', soon: 'bientôt',
    hintSurface: coarse ? 'Glissez pour regarder autour · pincez pour zoomer · flèches pour voler' : 'Glissez pour regarder autour · molette pour zoomer · flèches ou ZQSD pour voler',
    hintOrbit: coarse ? 'Glissez pour tourner · pincez pour zoomer · touchez un objet · flèches pour voler' : 'Glissez pour tourner · molette pour zoomer · cliquez un objet · flèches ou ZQSD pour voler',
    hintFree: coarse ? 'Glissez pour regarder · maintenez les flèches pour avancer · double-touchez pour faire un bond' : 'Glissez pour regarder · flèches ou ZQSD pour avancer (Maj = plus vite) · double-clic pour faire un bond',
    close: 'Fermer', goThere: 'Y aller', pill: 'Astéroïde le plus proche aujourd’hui', distEarth: 'Distance à la Terre maintenant', distSun: 'Distance au Soleil', closest: 'Passage au plus près',
    jpl: 'Page officielle (NASA/JPL)', howBig: 'Quelle taille fait-il ?', where: 'Où est-il ?', sizeNote: 'Taille estimée d’après sa luminosité : entre {a} et {b}. Sa vraie forme est inconnue ; on affiche un rocher générique, à sa taille réelle.',
    youAre: 'Sur la vue de départ, vous êtes sur lui à taille réelle, les yeux à 1,7 m du sol.',
    credit: 'Données : NASA/JPL · Textures : Solar System Scope (CC BY 4.0) · Étoiles : Hipparcos via d3-celestial · version de démonstration',
    fallback: 'Votre appareil ne peut pas afficher la vue 3D.', ad: 'Espace publicitaire',
    type: { star: 'Étoile', planet: 'Planète', moon: 'Lune', dwarf: 'Planète naine', asteroid: 'Astéroïde géocroiseur' }, diameter: 'Diamètre',
    groups: { today: 'Astéroïde du jour', star: 'Étoile', planets: 'Planètes et lunes', dwarfs: 'Planètes naines' },
    wider: '{x} fois plus large que {r}.', isWider: '{R} est {x} fois plus large.', aboutSize: 'À peu près la taille {r}.',
    speedNow: 'Vitesse {v}', nearest: 'le plus proche : {n}, {d}', fwd: 'Avancer', bwd: 'Reculer', left: 'Gauche', right: 'Droite',
    earthW: 'Terre', moonW: 'Lune'
  }
};
let lang = 'en';
try { const s = localStorage.getItem('ca-lang'); if (s === 'fr' || s === 'en') lang = s; } catch (e) {}
const t = (k, v) => { let s = T[lang][k]; if (v) for (const n in v) s = s.replace('{' + n + '}', v[n]); return s; };
const nf = (x, d = 0) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d }).format(x);
const fmtKm = d => {
  if (d >= 1e9) return nf(d / 1e9, 2) + (lang === 'fr' ? ' milliards de km' : ' billion km');
  if (d >= 1e8) return nf(d / 1e6, 0) + (lang === 'fr' ? ' millions de km' : ' million km');
  if (d < 1) return nf(d * 1000, 0) + ' m';
  return nf(d >= 1e5 ? Math.round(d / 1000) * 1000 : d >= 100 ? Math.round(d) : d, d < 100 ? 1 : 0) + ' km';
};
const fmtM = m => (m >= 1000 ? nf(m / 1000, m < 10000 ? 1 : 0) + ' km' : nf(m, m < 10 ? 1 : 0) + ' m');
const fmtSpeed = v => v >= 299792 ? nf(v / 299792.458, v < 2997924 ? 1 : 0) + (lang === 'fr' ? ' × la vitesse de la lumière' : ' × light speed') : v >= 1 ? nf(v, v < 10 ? 1 : 0) + ' km/s' : nf(v * 1000, 0) + ' m/s';

// ---------- bodies
const NAMES = {
  sun: ['Sun', 'Soleil'], mercury: ['Mercury', 'Mercure'], venus: ['Venus', 'Vénus'], earth: ['Earth', 'Terre'], moon: ['Moon', 'Lune'],
  mars: ['Mars', 'Mars'], phobos: ['Phobos', 'Phobos'], deimos: ['Deimos', 'Déimos'], jupiter: ['Jupiter', 'Jupiter'], io: ['Io', 'Io'],
  europa: ['Europa', 'Europe'], ganymede: ['Ganymede', 'Ganymède'], callisto: ['Callisto', 'Callisto'], saturn: ['Saturn', 'Saturne'],
  titan: ['Titan', 'Titan'], uranus: ['Uranus', 'Uranus'], neptune: ['Neptune', 'Neptune'], triton: ['Triton', 'Triton'],
  pluto: ['Pluto', 'Pluton'], ceres: ['Ceres', 'Cérès']
};
const FACTS = {
  sun: ['Holds 99.8% of the Solar System’s mass.', 'Concentre 99,8 % de la masse du système solaire.'],
  mercury: ['A year there lasts only 88 Earth days.', 'Une année n’y dure que 88 jours terrestres.'],
  venus: ['Its day is longer than its year.', 'Son jour est plus long que son année.'],
  earth: ['The only world known to host life.', 'Le seul monde connu qui abrite la vie.'],
  moon: ['Drifts away from Earth by about 3.8 cm a year.', 'S’éloigne de la Terre d’environ 3,8 cm par an.'],
  mars: ['Home of Olympus Mons, the tallest known volcano in the Solar System.', 'Abrite Olympus Mons, le plus haut volcan connu du système solaire.'],
  phobos: ['Slowly spiralling down toward Mars.', 'Se rapproche lentement de Mars, en spirale.'],
  deimos: ['Only about 12 km across.', 'Ne mesure qu’environ 12 km.'],
  jupiter: ['More than twice as massive as all the other planets combined.', 'Plus de deux fois plus massive que toutes les autres planètes réunies.'],
  io: ['The most volcanically active world in the Solar System.', 'Le monde le plus volcanique du système solaire.'],
  europa: ['Thought to hide a salty ocean under its ice.', 'Cacherait un océan salé sous sa glace.'],
  ganymede: ['The largest moon in the Solar System, bigger than Mercury.', 'La plus grande lune du système solaire, plus grande que Mercure.'],
  callisto: ['One of the most heavily cratered surfaces known.', 'L’une des surfaces les plus criblées de cratères connues.'],
  saturn: ['Its rings are made mostly of water ice.', 'Ses anneaux sont surtout faits de glace d’eau.'],
  titan: ['The only moon with a thick atmosphere.', 'La seule lune dotée d’une atmosphère épaisse.'],
  uranus: ['Rolls around the Sun tipped on its side.', 'Tourne autour du Soleil couchée sur le côté.'],
  neptune: ['Has the fastest winds measured in the Solar System.', 'Possède les vents les plus rapides mesurés du système solaire.'],
  triton: ['Orbits backwards compared with Neptune’s spin.', 'Tourne à l’envers par rapport à la rotation de Neptune.'],
  pluto: ['Has a heart-shaped plain of nitrogen ice.', 'Possède une plaine de glace d’azote en forme de cœur.'],
  ceres: ['The largest object in the asteroid belt.', 'Le plus gros objet de la ceinture d’astéroïdes.']
};
const COLORS = { sun: '#ffcf6b', mercury: '#9a948c', venus: '#e6cf9a', earth: '#3a8ee0', moon: '#c9c6be', mars: '#c8643c', phobos: '#7a6f66', deimos: '#8a8178', jupiter: '#d8b48a', io: '#d8c45a', europa: '#d9cfc0', ganymede: '#a49a8c', callisto: '#6f665c', saturn: '#e3cf9c', titan: '#d6a24c', uranus: '#9fd8e0', neptune: '#4a74d6', triton: '#cfd6dc', pluto: '#cdb79a', ceres: '#8e8a84', ast: '#a08a6e' };
// size references for comparisons: key, size in metres, shape, [EN nominative, EN object, FR nominative, FR object ("que …"), FR "de …"], short labels
const REFS = [
  ['person', 1.8, 'person', ['A person', 'a person', 'Une personne', 'une personne', 'd’une personne'], ['person', 'personne']],
  ['car', 4.5, 'car', ['A car', 'a car', 'Une voiture', 'une voiture', 'd’une voiture'], ['car', 'voiture']],
  ['bus', 12, 'bus', ['A bus', 'a bus', 'Un bus', 'un bus', 'd’un bus'], ['bus', 'bus']],
  ['eiffel', 330, 'tower', ['The Eiffel Tower', 'the Eiffel Tower', 'La tour Eiffel', 'la tour Eiffel', 'de la tour Eiffel'], ['Eiffel Tower', 'tour Eiffel']],
  ['paris', 10000, 'area', ['Paris', 'Paris', 'Paris', 'Paris', 'de Paris'], ['Paris', 'Paris']],
  ['france', 1000000, 'area', ['France', 'France', 'La France', 'la France', 'de la France'], ['France', 'France']],
  ['moon', 3474800, 'sphere', ['The Moon', 'the Moon', 'La Lune', 'la Lune', 'de la Lune'], ['Moon', 'Lune']],
  ['earth', 12742000, 'sphere', ['Earth', 'Earth', 'La Terre', 'la Terre', 'de la Terre'], ['Earth', 'Terre']],
  ['jupiter', 139820000, 'sphere', ['Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'de Jupiter'], ['Jupiter', 'Jupiter']],
  ['sun', 1392700000, 'sphere', ['The Sun', 'the Sun', 'Le Soleil', 'le Soleil', 'du Soleil'], ['Sun', 'Soleil']]
];
// Standish elements (JPL, 1800–2050): a, e, I, L, long.peri, long.node + rates per century
const EL = {
  mercury: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
  neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664],
  pluto: [39.48211675, 0.2488273, 17.14001206, 238.92903833, 224.06891629, 110.30393684, -0.00031596, 0.0000517, 0.00004818, 145.20780515, -0.04062942, -0.01183482],
  ceres: [2.7656, 0.0796, 10.588, 25.0, 153.55, 80.25, 0, 0, 0, 7822.0, 0, 0] // approximate, demo only
};
function elements(id, Tc) {
  const q = EL[id];
  const a = q[0] + q[6] * Tc, e = q[1] + q[7] * Tc, I = (q[2] + q[8] * Tc) * DEG, L = q[3] + q[9] * Tc, w = q[4] + q[10] * Tc, N = q[5] + q[11] * Tc;
  return { a, e, I, w: (w - N) * DEG, N: N * DEG, M: ((L - w) % 360) * DEG };
}
function orbitPoint(el, E) {
  const xp = el.a * (Math.cos(E) - el.e), yp = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
  const cw = Math.cos(el.w), sw = Math.sin(el.w), cN = Math.cos(el.N), sN = Math.sin(el.N), cI = Math.cos(el.I), sI = Math.sin(el.I);
  return [((cw * cN - sw * sN * cI) * xp + (-sw * cN - cw * sN * cI) * yp) * AU, ((cw * sN + sw * cN * cI) * xp + (-sw * sN + cw * cN * cI) * yp) * AU, (sw * sI * xp + cw * sI * yp) * AU];
}
function helio(id, jd) {
  const el = elements(id, (jd - J2000) / 36525);
  let E = el.M + el.e * Math.sin(el.M);
  for (let i = 0; i < 8; i++) E -= (E - el.e * Math.sin(E) - el.M) / (1 - el.e * Math.cos(E));
  return orbitPoint(el, E);
}
function moonGeo(jd) {
  const d = jd - J2000, L = (218.316 + 13.176396 * d) * DEG, M = (134.963 + 13.064993 * d) * DEG, F = (93.272 + 13.22935 * d) * DEG;
  const lon = L + 6.289 * DEG * Math.sin(M), lat = 5.128 * DEG * Math.sin(F), r = 385001 - 20905 * Math.cos(M);
  return [r * Math.cos(lat) * Math.cos(lon), r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat)];
}
const toV = p => new V3(p[0], p[2], -p[1]); // ecliptic -> scene (y up)
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function radecToScene(raDeg, decDeg, r = 1) { // J2000 equatorial -> ecliptic -> scene
  const a = raDeg * DEG, d = decDeg * DEG, x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d);
  const ey = y * Math.cos(EPS) + z * Math.sin(EPS), ez = -y * Math.sin(EPS) + z * Math.cos(EPS);
  return new V3(x * r, ez * r, -ey * r);
}

// ---------- procedural textures (fallback while real images load, and for small moons)
function hash(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf), l = (a, b, s) => a + (b - a) * s;
  return l(l(l(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), l(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
    l(l(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), l(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v), w);
}
function fbm(x, y, z, o = 5) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f, z * f); a *= 0.5; f *= 2; } return s / (1 - Math.pow(0.5, o)); }
function sphereTex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h), D = img.data;
  for (let j = 0; j < h; j++) {
    const lat = (0.5 - (j + 0.5) / h) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
    for (let i = 0; i < w; i++) {
      const lon = (i + 0.5) / w * 2 * Math.PI, col = fn(cl * Math.cos(lon), sl, cl * Math.sin(lon), lat), k = (j * w + i) * 4;
      D[k] = col[0]; D[k + 1] = col[1]; D[k + 2] = col[2]; D[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const mix = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
const rocky = (base, f = 2.5, amp = 0.5) => (x, y, z) => { const s = 1 - amp / 2 + amp * fbm(x * f + 7, y * f, z * f, 5); return [base[0] * s, base[1] * s, base[2] * s]; };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const PROC = {
  io: () => sphereTex(128, 64, (x, y, z) => mix([220, 200, 90], [180, 110, 50], fbm(x * 5, y * 5, z * 5, 4))),
  europa: () => sphereTex(128, 64, rocky([220, 210, 196], 5, 0.35)),
  titan: () => sphereTex(128, 64, (x, y, z) => mix([200, 146, 66], [224, 172, 90], fbm(x * 2, y * 6, z * 2, 3))),
  pluto: () => sphereTex(256, 128, (x, y, z) => mix([150, 120, 96], [236, 220, 196], Math.max(0, Math.min(1, (fbm(x * 2, y * 2, z * 2, 5) - 0.35) * 2)))),
  any: id => sphereTex(128, 64, rocky(hex(COLORS[id] || '#8e8a84'), 4, 0.6))
};
const TEXFILES = { sun: 'sun.jpg', mercury: 'mercury.jpg', venus: 'venus_atmosphere.jpg', earth: 'earth_daymap.jpg', moon: 'moon.jpg', mars: 'mars.jpg', jupiter: 'jupiter.jpg', saturn: 'saturn.jpg', uranus: 'uranus.jpg', neptune: 'neptune.jpg' };

// ---------- DOM
const $ = s => document.querySelector(s);
const ui = {
  stage: $('#stage'), labels: $('#labels'), hero: $('#hero'), pill: $('#pill'), primary: $('#primary'), gotoBtn: $('#gotoBtn'), menu: $('#gotoMenu'),
  dispBtn: $('#dispBtn'), disp: $('#dispMenu'), lblBtn: $('#lblBtn'), conBtn: $('#conBtn'), scaleBtn: $('#scaleBtn'), hint: $('#hint'), card: $('#card'),
  lang: $('#langBtn'), fallback: $('#fallback'), hud: $('#hud'), pad: $('#pad')
};

// ---------- today's asteroid
const jd0 = jdNow();
const row = pickClosest(jd0);
const AST = { des: row[0], dMin: row[2] * AU, v: row[3], H: row[4], jdCA: row[1], Dkm: diamKm(row[4], 0.14), Dlo: diamKm(row[4], 0.25), Dhi: diamKm(row[4], 0.05) };
const earthH = helio('earth', jd0);
const sunDirE = (() => { const l = Math.hypot(...earthH); return earthH.map(c => -c / l); })();
// Direction around Earth chosen for the demo (Earth mostly lit); the daily robot will provide the real one.
function geoAst(jd) {
  const S = sunDirE, z = [0, 0, 1], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const P = cross(S, z), a = 58 * DEG, lat = 9 * DEG;
  let G = [Math.cos(a) * S[0] + Math.sin(a) * P[0], Math.cos(a) * S[1] + Math.sin(a) * P[1], Math.sin(lat)];
  const gl = Math.hypot(...G); G = G.map(c => c / gl);
  const K0 = cross(G, z), kl = Math.hypot(...K0), K = K0.map(c => c / kl);
  const al = Math.atan2(AST.v * (jd0 - AST.jdCA) * 86400, AST.dMin);
  const r0 = G.map((g, i) => g * Math.cos(al) - K[i] * Math.sin(al)), vd = G.map((g, i) => g * Math.sin(al) + K[i] * Math.cos(al));
  const dt = (jd - AST.jdCA) * 86400;
  return r0.map((c, i) => c * AST.dMin + vd[i] * AST.v * dt);
}
const astH = add(earthH, geoAst(jd0));
const rel = p => toV(sub(p, astH)); // heliocentric ecliptic -> scene (asteroid at origin)

let mode = 'surface', showLabels = true, showConst = false, readable = true, focus = null, flight = null, cardBody = null;

// ---------- three.js
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
if (!renderer || !renderer.getContext()) {
  ui.fallback.hidden = false;
  ui.fallback.textContent = `${t('fallback')} ${t('standing')} ${AST.des}, ${t('fromEarth', { d: fmtKm(distNow(row, jd0)) })} (≈ ${fmtM(AST.Dkm * 1000)}).`;
} else start();

function start() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.autoClear = false;
  ui.stage.appendChild(renderer.domElement);
  const dpr = renderer.getPixelRatio();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 1e-6, 1e13);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = false; controls.enableDamping = true; controls.dampingFactor = 0.08; controls.zoomSpeed = 1.4; controls.rotateSpeed = 0.6;
  const loader = new THREE.TextureLoader();
  const loadTex = (file, cb, srgb = true) => loader.load('tex/' + file, tx => { if (srgb) tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; cb(tx); }, undefined, () => {});

  // ---------- the sky: Milky Way + real stars + constellations (separate scene, infinitely far)
  const skyScene = new THREE.Scene(), skyCam = new THREE.PerspectiveCamera(50, 1, 0.01, 10);
  {
    const M = new THREE.Matrix3().set(-0.0548755604, -0.8734370902, -0.4838350155, 0.4941094279, -0.44482963, 0.7469822445, -0.867666149, -0.1980763734, 0.4559837762);
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: null }, gain: { value: 0 }, M: { value: M }, eps: { value: EPS } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D map; uniform float gain; uniform mat3 M; uniform float eps; varying vec3 vDir;
        void main(){ vec3 s = normalize(vDir); vec3 e = vec3(s.x, -s.z, s.y); float c = cos(eps), n = sin(eps);
          vec3 q = vec3(e.x, e.y * c - e.z * n, e.y * n + e.z * c); vec3 g = M * q;
          float l = atan(g.y, g.x), b = asin(clamp(g.z, -1.0, 1.0));
          vec2 uv = vec2(fract(0.5 - l / 6.2831853), 0.5 - b / 3.1415927);
          gl_FragColor = vec4(texture2D(map, uv).rgb * gain, 1.0);
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide, depthWrite: false, depthTest: false
    });
    skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(5, 64, 32), mat));
    loadTex('stars_milky_way.jpg', tx => { tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; mat.uniforms.map.value = tx; mat.uniforms.gain.value = 1.6; });
    // stars
    const S = SKY.s, N = S.length / 4, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const v = radecToScene(S[i * 4], S[i * 4 + 1], 4), m = S[i * 4 + 2], bv = S[i * 4 + 3];
      pos.set([v.x, v.y, v.z], i * 3);
      const tcol = bv < 0 ? [0.72, 0.82, 1] : bv < 0.5 ? [0.9, 0.94, 1] : bv < 1 ? [1, 0.95, 0.84] : bv < 1.5 ? [1, 0.84, 0.64] : [1, 0.72, 0.5];
      const br = Math.min(1.5, 0.28 + (6.2 - m) * 0.2);
      col.set(tcol.map(c => c * br), i * 3); size[i] = Math.max(1.4, (6.8 - m) * 0.85) * dpr;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('scol', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
    skyScene.add(new THREE.Points(g, new THREE.ShaderMaterial({
      vertexShader: 'attribute vec3 scol; attribute float size; varying vec3 vC; void main(){ vC = scol; gl_PointSize = size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(vC * a, a); }',
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending
    })));
  }
  const constGroup = new THREE.Group(); skyScene.add(constGroup); constGroup.visible = false;
  {
    const pts = [];
    for (const segs of SKY.l) for (const pl of segs) for (let i = 0; i + 3 < pl.length; i += 2) { pts.push(radecToScene(pl[i], pl[i + 1], 3.9), radecToScene(pl[i + 2], pl[i + 3], 3.9)); }
    constGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6f8fc8, transparent: true, opacity: 0.45, depthTest: false })));
  }
  const skyLabels = [];
  for (const c of SKY.c) skyLabels.push({ kind: 'con', rank: c[4], names: [c[0], c[1]], dir: radecToScene(c[2], c[3]) });
  for (const s of SKY.n) skyLabels.push({ kind: 'star', rank: 0, names: [s[0], s[1]], dir: radecToScene(s[2], s[3]) });
  for (const l of skyLabels) { const el = document.createElement('div'); el.className = 'label ' + l.kind; ui.labels.appendChild(el); l.el = el; }

  // ---------- lights
  const sunPos = rel([0, 0, 0]);
  const ambient = new THREE.AmbientLight(0xffffff, 0.035); scene.add(ambient);
  const light = new THREE.PointLight(0xfff4e6, 3.2, 0, 0); light.position.copy(sunPos); scene.add(light);

  // ---------- asteroid belt
  const belt = (() => {
    const N = 5000, pos = new Float32Array(N * 3); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) { const a = (2.15 + rnd() * 1.15) * AU, th = rnd() * 2 * Math.PI, z = (rnd() - 0.5) * 0.18 * a, v = rel([a * Math.cos(th), a * Math.sin(th), z]); pos.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, color: 0x9a8c7a, transparent: true, opacity: 0.5, depthWrite: false })); scene.add(p); return p;
  })();

  // ---------- bodies
  const bodies = [];
  const sphereGeo = new THREE.SphereGeometry(1, 64, 32);
  function addBody(id, type, R, pos, opt = {}) {
    const node = new THREE.Group(); node.position.copy(pos); scene.add(node);
    const tilt = new THREE.Group(); tilt.rotation.z = (opt.tilt || 0) * DEG; node.add(tilt);
    const map = (PROC[opt.tex || id] || (() => PROC.any(id)))();
    const mat = type === 'star' ? new THREE.MeshBasicMaterial({ map, color: 0xffffff }) : new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0 });
    const mesh = new THREE.Mesh(sphereGeo, mat); tilt.add(mesh);
    const b = { id, type, R, node, tilt, mesh, parent: opt.parent || null, minPx: opt.minPx || (type === 'moon' ? 2.5 : 4.5), label: null, kids: [] };
    if (b.parent) b.parent.kids.push(b);
    if (TEXFILES[id]) loadTex(TEXFILES[id], tx => { mat.map = tx; mat.needsUpdate = true; });
    bodies.push(b); return b;
  }
  const sun = addBody('sun', 'star', 695700, sunPos, { minPx: 7 });
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(0.2, 'rgba(255,214,150,.55)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
    sun.node.add(new THREE.Points(gg, new THREE.PointsMaterial({ map: tx, size: 84, sizeAttenuation: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending })));
  }
  const P = {};
  for (const id of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'ceres']) P[id] = helio(id, jd0);
  P.earth = earthH; P.moon = add(earthH, moonGeo(jd0));
  const SIZE = { mercury: 2439.7, venus: 6051.8, earth: 6371, mars: 3389.5, jupiter: 69911, saturn: 58232, uranus: 25362, neptune: 24622, pluto: 1188.3, ceres: 469.7 };
  const TILT = { earth: 23.4, mars: 25.2, jupiter: 3.1, saturn: 26.7, uranus: 97.8, neptune: 28.3, pluto: 120 };
  const byId = {};
  for (const id of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) byId[id] = addBody(id, 'planet', SIZE[id], rel(P[id]), { tilt: TILT[id] });
  for (const id of ['ceres', 'pluto']) byId[id] = addBody(id, 'dwarf', SIZE[id], rel(P[id]), { tilt: TILT[id] });
  byId.sun = sun;
  const earth = byId.earth;
  const clouds = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, roughness: 1 }));
  clouds.scale.setScalar(1.01); earth.tilt.add(clouds);
  loadTex('earth_clouds.jpg', tx => { clouds.material.alphaMap = tx; clouds.material.opacity = 0.95; clouds.material.needsUpdate = true; }, false);
  earth.mesh.rotation.y = ((jd0 % 1) * 360) * DEG;
  const atm = new THREE.Mesh(sphereGeo, new THREE.MeshBasicMaterial({ color: 0x6fb0ff, transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false }));
  atm.scale.setScalar(1.03); earth.tilt.add(atm);
  byId.moon = addBody('moon', 'moon', 1737.4, rel(P.moon), { parent: earth });
  {
    const saturn = byId.saturn, rIn = 1.2, rOut = 2.3;
    const rg = new THREE.RingGeometry(rIn, rOut, 160, 1), uv = rg.attributes.uv, p = rg.attributes.position;
    for (let i = 0; i < uv.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - rIn) / (rOut - rIn), 0.5); }
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xd8c8a8, transparent: true, opacity: 0.6, side: THREE.DoubleSide, roughness: 1, depthWrite: false });
    const ring = new THREE.Mesh(rg, ringMat); ring.rotation.x = -Math.PI / 2; saturn.tilt.add(ring);
    loadTex('saturn_ring_alpha.png', tx => { ringMat.map = tx; ringMat.color.set(0xffffff); ringMat.opacity = 1; ringMat.needsUpdate = true; });
  }
  const MOONS = [
    ['phobos', 'mars', 11.3, 9376, 0.319, 10], ['deimos', 'mars', 6.2, 23463, 1.263, 120],
    ['io', 'jupiter', 1821.6, 421700, 1.769, 20], ['europa', 'jupiter', 1560.8, 671034, 3.551, 100], ['ganymede', 'jupiter', 2634.1, 1070412, 7.155, 200], ['callisto', 'jupiter', 2410.3, 1882709, 16.689, 300],
    ['titan', 'saturn', 2574.7, 1221870, 15.945, 40], ['triton', 'neptune', 1353.4, 354759, -5.877, 250]
  ];
  for (const [id, par, R, r, per, ph] of MOONS) {
    const a = ((jd0 - J2000) / per * 360 + ph) * DEG;
    byId[id] = addBody(id, 'moon', R, rel(add(P[par], [r * Math.cos(a), r * Math.sin(a), 0])), { parent: byId[par], tex: id === 'triton' ? 'europa' : id });
  }

  // the asteroid: generic rock at its real size
  const astR = AST.Dkm / 2;
  const ico = new THREE.IcosahedronGeometry(1, 7); ico.deleteAttribute('normal'); ico.deleteAttribute('uv');
  const astGeo = mergeVertices(ico);
  {
    const p = astGeo.attributes.position, v = new V3(), cr = []; let s = 99; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const u = rnd() * 2 - 1, th = rnd() * 2 * Math.PI; cr.push([new V3(Math.sqrt(1 - u * u) * Math.cos(th), u, Math.sqrt(1 - u * u) * Math.sin(th)), 0.12 + rnd() * 0.35, 0.03 + rnd() * 0.06]); }
    const colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      let r = 0.8 + 0.36 * fbm(v.x * 1.4 + 5, v.y * 1.4, v.z * 1.4, 4) + 0.1 * fbm(v.x * 7, v.y * 7, v.z * 7, 3) + 0.035 * fbm(v.x * 30, v.y * 30, v.z * 30, 2);
      for (const [c, rad, dep] of cr) { const ang = v.angleTo(c); if (ang < rad * 1.3) { const x = ang / rad; r += x < 1 ? -dep * (1 - x * x) : dep * 0.6 * (1 - (x - 1) / 0.3); } }
      v.multiplyScalar(r); v.x *= 1.15; v.z *= 0.88; p.setXYZ(i, v.x, v.y, v.z);
      const k = 0.78 + 0.3 * fbm(v.x * 6 + 1, v.y * 6, v.z * 6, 3); colors.set([0.36 * k, 0.33 * k, 0.3 * k], i * 3);
    }
    astGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3)); astGeo.computeVertexNormals();
  }
  const ast = addBody('ast', 'asteroid', astR, new V3(0, 0, 0), { minPx: 3 });
  ast.mesh.geometry = astGeo; ast.mesh.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  byId.ast = ast;

  // ---------- orbits
  const orbitGroup = new THREE.Group(); scene.add(orbitGroup);
  const orbitMat = new THREE.LineBasicMaterial({ color: 0x7d8aa6, transparent: true, opacity: 0.24, depthWrite: false });
  for (const id of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'ceres']) {
    const el = elements(id, (jd0 - J2000) / 36525), pts = [];
    for (let i = 0; i <= 512; i++) pts.push(rel(orbitPoint(el, i / 512 * 2 * Math.PI)));
    orbitGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), id === 'earth' ? new THREE.LineBasicMaterial({ color: 0x5f9bff, transparent: true, opacity: 0.45 }) : orbitMat));
  }
  {
    const pts = [], mr = Math.hypot(...moonGeo(jd0));
    for (let i = 0; i <= 256; i++) { const a = i / 256 * 2 * Math.PI; pts.push(rel(add(earthH, [mr * Math.cos(a), mr * Math.sin(a), 0]))); }
    orbitGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), orbitMat));
    for (const [id, par, , r] of MOONS) {
      const mp = [], c = byId[par].node.position;
      for (let i = 0; i <= 128; i++) { const a = i / 128 * 2 * Math.PI; mp.push(c.clone().add(toV([r * Math.cos(a), r * Math.sin(a), 0]))); }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(mp), orbitMat); line.userData.moonOf = byId[par]; orbitGroup.add(line);
    }
    const tp = [];
    for (let i = -60; i <= 60; i++) tp.push(rel(add(earthH, geoAst(AST.jdCA + i / 12))));
    const tl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(tp), new THREE.LineDashedMaterial({ color: 0xffb547, dashSize: 6000, gapSize: 9000, transparent: true, opacity: 0.8 }));
    tl.computeLineDistances(); tl.userData.traj = true; orbitGroup.add(tl);
  }

  // ---------- labels
  for (const b of bodies) { const el = document.createElement('div'); el.className = 'label' + (b.type === 'asteroid' ? ' hot' : ''); ui.labels.appendChild(el); b.label = el; }
  const PRIORITY = { asteroid: 0, star: 1, planet: 2, dwarf: 3, moon: 4 };
  const ordered = bodies.slice().sort((a, b) => PRIORITY[a.type] - PRIORITY[b.type]);
  const nameOf = b => b.type === 'asteroid' ? AST.des : NAMES[b.id][lang === 'fr' ? 1 : 0];

  // ---------- standing on the asteroid
  const tmp = new V3(), tmp2 = new V3();
  const surf = { pos: new V3(), n: new V3(), h: new V3(), yaw: 0, pitch: 0, fov: 50 };
  function setupSurface() {
    const aspect = ui.stage.clientWidth / Math.max(1, stageH());
    surf.fov = aspect < 1 ? 68 : 50;
    const V = surf.fov, dE = earth.node.position.clone().normalize(), sdir = sunPos.clone().normalize();
    const w = sdir.clone().sub(dE.clone().multiplyScalar(sdir.dot(dE))).normalize();
    const dip = Math.acos(astR / (astR + EYE)) / DEG;
    const p0 = -dip + 0.27 * V, e = (p0 + (aspect < 1 ? 0.06 : 0.2) * V) * DEG;
    ast.node.scale.setScalar(astR); ast.node.updateMatrixWorld(true);
    const n = dE.clone().multiplyScalar(Math.sin(e)).add(w.clone().multiplyScalar(Math.cos(e))).normalize();
    const hit = new THREE.Raycaster(n.clone().multiplyScalar(astR * 5), n.clone().negate()).intersectObject(ast.mesh)[0];
    surf.n.copy(n); surf.pos.copy(hit ? hit.point : n.clone().multiplyScalar(astR)).add(n.clone().multiplyScalar(EYE));
    surf.h.copy(dE).sub(n.clone().multiplyScalar(Math.sin(e))).normalize();
    const hfov = 2 * Math.atan(Math.tan(V * DEG / 2) * aspect) / DEG;
    surf.yaw = aspect > 1.1 ? 0.2 * hfov * DEG : 0; surf.pitch = p0 * DEG;
  }
  function surfaceForward(out) {
    const hr = surf.h.clone().applyAxisAngle(surf.n, surf.yaw);
    return out.copy(hr.multiplyScalar(Math.cos(surf.pitch))).add(tmp.copy(surf.n).multiplyScalar(Math.sin(surf.pitch))).normalize();
  }
  function applySurface() {
    const f = surfaceForward(new V3());
    camera.position.copy(surf.pos); camera.up.copy(surf.n); camera.fov = surf.fov; camera.updateProjectionMatrix();
    camera.lookAt(tmp.copy(surf.pos).add(f));
  }

  // ---------- free flight ("Street View of the sky")
  const free = { fwd: new V3(0, 0, -1), up: new V3(0, 1, 0), keys: new Set(), pad: new Set(), hop: null, nearest: null };
  const ECL_UP = new V3(0, 1, 0);
  function nearestBody() {
    let best = null, bd = Infinity;
    for (const b of bodies) { const d = camera.position.distanceTo(b.node.position) - b.R; if (d < bd) { bd = d; best = b; } }
    return { b: best, d: Math.max(bd, 0.0003) };
  }
  function enterFree() {
    if (mode === 'free') return;
    if (mode === 'flight') return;
    free.fwd.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    free.up.copy(mode === 'surface' ? surf.n : camera.up).normalize();
    if (Math.abs(free.fwd.dot(free.up)) > 0.995) free.up.copy(ECL_UP);
    controls.enabled = false; mode = 'free'; focus = null;
    refreshUI();
  }
  function freeLook(dx, dy) {
    const k = camera.fov * DEG / stageH();
    free.fwd.applyAxisAngle(free.up, dx * k).normalize();
    const right = tmp.copy(free.fwd).cross(free.up).normalize();
    const nf_ = free.fwd.clone().applyAxisAngle(right, dy * k);
    const ang = nf_.angleTo(free.up);
    if (ang > 0.03 && ang < Math.PI - 0.03) free.fwd.copy(nf_).normalize();
  }
  function moveFree(dt) {
    const nb = nearestBody(); free.nearest = nb;
    const boost = free.keys.has('ShiftLeft') || free.keys.has('ShiftRight') ? 5 : 1;
    const speed = Math.min(Math.max(nb.d, 0.01) * (1.5 + (free.hold || 0) * 1.2) * boost, 3e9);
    const right = tmp.copy(free.fwd).cross(free.up).normalize(), dir = tmp2.set(0, 0, 0);
    const on = k => free.keys.has(k) || free.pad.has(k);
    if (on('KeyW') || on('ArrowUp') || on('fwd')) dir.add(free.fwd);
    if (on('KeyS') || on('ArrowDown') || on('bwd')) dir.sub(free.fwd);
    if (on('KeyD') || on('ArrowRight') || on('right')) dir.add(right);
    if (on('KeyA') || on('ArrowLeft') || on('left')) dir.sub(right);
    if (on('KeyE') || on('Space')) dir.add(free.up);
    if (on('KeyQ') || on('KeyC')) dir.sub(free.up);
    free.speed = dir.lengthSq() > 0 ? speed : 0; free.hold = dir.lengthSq() > 0 ? (free.hold || 0) + dt : 0;
    if (dir.lengthSq() > 0) camera.position.addScaledVector(dir.normalize(), speed * dt);
    if (free.hop) {
      const h = free.hop, x = Math.min(1, (performance.now() - h.t0) / h.dur), k = 1 - Math.pow(1 - x, 3);
      camera.position.copy(h.from).lerp(h.to, k); free.fwd.copy(h.f0).lerp(h.f1, k).normalize(); if (x >= 1) free.hop = null;
    }
    for (const b of bodies) { // never go inside an object
      const d = camera.position.distanceTo(b.node.position), min = b.R * 1.002 + (b === ast ? EYE : 0.002);
      if (d < min) camera.position.sub(b.node.position).setLength(min).add(b.node.position);
    }
    camera.up.copy(free.up); camera.lookAt(tmp.copy(camera.position).add(free.fwd));
  }
  function hopToward(x, y) {
    const r = cv.getBoundingClientRect(), ndc = new THREE.Vector2((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, camera);
    enterFree();
    const nb = nearestBody(), dist = nb.d * 0.6;
    free.hop = { from: camera.position.clone(), to: camera.position.clone().addScaledVector(ray.ray.direction, dist), f0: free.fwd.clone(), f1: ray.ray.direction.clone(), t0: performance.now(), dur: 900 };
  }

  // ---------- flights (log distance, slerped direction)
  const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  function currentPose() {
    if (mode === 'surface') { const f = surfaceForward(new V3()), d = earth.node.position.length(); return { T: surf.pos.clone().add(f.clone().multiplyScalar(d)), u: f.clone().negate(), d, up: surf.n.clone(), fov: surf.fov }; }
    if (mode === 'free') { const d = Math.max(nearestBody().d, 0.01); return { T: camera.position.clone().addScaledVector(free.fwd, d), u: free.fwd.clone().negate(), d, up: free.up.clone(), fov: camera.fov }; }
    const off = camera.position.clone().sub(controls.target); return { T: controls.target.clone(), u: off.clone().normalize(), d: off.length(), up: camera.up.clone(), fov: camera.fov };
  }
  function fly(to, dur, done) { const from = currentPose(); controls.enabled = false; mode = 'flight'; flight = { from, to, t0: performance.now(), dur, done, zoomIn: to.d < from.d }; }
  function stepFlight(now) {
    const f = flight, x = Math.min(1, (now - f.t0) / f.dur), k = ease(x), kt = f.zoomIn ? 1 - Math.pow(1 - k, 3) : k * k * k;
    const T = f.from.T.clone().lerp(f.to.T, kt), d = Math.exp(Math.log(f.from.d) + (Math.log(f.to.d) - Math.log(f.from.d)) * k);
    const q = new THREE.Quaternion().setFromUnitVectors(f.from.u, f.to.u), u = f.from.u.clone().applyQuaternion(new THREE.Quaternion().slerp(q, k));
    camera.position.copy(T).add(u.multiplyScalar(d)); camera.up.copy(f.from.up).lerp(f.to.up, k).normalize();
    camera.fov = f.from.fov + (f.to.fov - f.from.fov) * k; camera.updateProjectionMatrix(); camera.lookAt(T);
    if (x >= 1) { flight = null; f.done(); }
  }
  // realistic framing: bigger objects look bigger on arrival (size^0.25), the card gives the exact ratio
  const arrivalDist = b => {
    if (b === ast) return Math.max(astR * 7, 0.012);
    const f = Math.min(b.id === 'saturn' ? 0.42 : 0.9, Math.max(0.12, 0.9 * Math.pow(b.R / 695700, 0.25)));
    return b.R / Math.tan(f * 45 * DEG / 2);
  };
  function leave() {
    closeCard();
    const u = earth.node.position.clone().sub(sunPos).normalize().multiplyScalar(0.55).add(ECL_UP.clone().multiplyScalar(0.8)).normalize();
    fly({ T: sunPos.clone(), u, d: 1.15e10, up: ECL_UP.clone(), fov: 45 }, 7000, () => enterOrbit(sun, false));
    refreshUI();
  }
  function backToAsteroid() {
    closeCard(); setupSurface();
    const f = surfaceForward(new V3()), d = earth.node.position.length();
    fly({ T: surf.pos.clone().add(f.clone().multiplyScalar(d)), u: f.clone().negate(), d, up: surf.n.clone(), fov: surf.fov }, 5000, () => { mode = 'surface'; focus = null; applySurface(); refreshUI(); });
    refreshUI();
  }
  function goTo(b) {
    closeCard(); ui.menu.hidden = true;
    if (mode === 'flight') return;
    const from = currentPose();
    let u = from.u.clone();
    if (b !== sun) u = sunPos.clone().sub(b.node.position).normalize().multiplyScalar(0.6).add(from.u.clone().multiplyScalar(0.4)).add(ECL_UP.clone().multiplyScalar(0.25)).normalize();
    fly({ T: b.node.position.clone(), u, d: arrivalDist(b), up: ECL_UP.clone(), fov: 45 }, 3400, () => enterOrbit(b, true));
    refreshUI();
  }
  function enterOrbit(b, withCard) {
    mode = 'orbit'; focus = b;
    controls.target.copy(b.node.position); camera.up.copy(ECL_UP);
    controls.minDistance = b === ast ? Math.max(astR * 1.6, 0.003) : b.R * 1.3; controls.maxDistance = 4e10;
    controls.enabled = true; controls.update(); refreshUI();
    if (withCard) openCard(b);
  }

  // ---------- input
  const pointers = new Map(); let downAt = null, pinch0 = null, lastTap = null;
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), fov: surf.fov }; }
    if (mode === 'surface' || mode === 'free') cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (mode === 'surface') {
      if (pointers.size === 1) { const k = surf.fov * DEG / stageH(); surf.yaw += dx * k; surf.pitch = Math.max(-1.55, Math.min(1.55, surf.pitch + dy * k)); }
      else if (pointers.size === 2 && pinch0) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pointers.values()]; surf.fov = Math.max(0.5, Math.min(80, pinch0.fov * pinch0.d / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)))); }
    } else if (mode === 'free') {
      if (pointers.size === 1) freeLook(dx, dy);
      else if (pointers.size === 2 && pinch0) {
        p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        camera.position.addScaledVector(free.fwd, (d - pinch0.d) / 300 * nearestBody().d); pinch0.d = d;
      }
    }
    p.x = e.clientX; p.y = e.clientY;
  });
  const up = e => {
    pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = null;
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 7 && performance.now() - downAt.t < 500 && mode !== 'flight') {
      const now = performance.now();
      if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { lastTap = null; const b = pickAt(e.clientX, e.clientY); b ? goTo(b) : hopToward(e.clientX, e.clientY); }
      else { lastTap = { t: now, x: e.clientX, y: e.clientY }; const b = pickAt(e.clientX, e.clientY); b ? openCard(b) : closeCard(); }
    }
    downAt = null;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); pinch0 = null; downAt = null; });
  cv.addEventListener('wheel', e => {
    if (mode === 'surface') { e.preventDefault(); surf.fov = Math.max(0.5, Math.min(80, surf.fov * Math.exp(e.deltaY * 0.0012))); }
    else if (mode === 'free') { e.preventDefault(); camera.position.addScaledVector(free.fwd, -Math.sign(e.deltaY) * Math.min(1, Math.abs(e.deltaY) / 100) * 0.2 * nearestBody().d); }
  }, { passive: false });
  const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyC', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { closeCard(); ui.menu.hidden = true; ui.disp.hidden = true; return; }
    if (!MOVE_KEYS.has(e.code) || mode === 'flight') return;
    if (e.code === 'Space' && e.target.closest && e.target.closest('button, a')) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (!e.code.startsWith('Shift')) enterFree();
    free.keys.add(e.code);
  });
  addEventListener('keyup', e => free.keys.delete(e.code));
  addEventListener('blur', () => free.keys.clear());
  ui.pad.querySelectorAll('button').forEach(btn => {
    const k = btn.dataset.k;
    btn.addEventListener('pointerdown', e => { e.preventDefault(); btn.setPointerCapture(e.pointerId); enterFree(); free.pad.add(k); });
    const stop = () => free.pad.delete(k);
    btn.addEventListener('pointerup', stop); btn.addEventListener('pointercancel', stop); btn.addEventListener('lostpointercapture', stop);
    btn.addEventListener('contextmenu', e => e.preventDefault());
  });

  function screenOf(b) {
    const r = cv.getBoundingClientRect(), v = b.node.position.clone().project(camera);
    if (v.z > 1 || v.z < -1) return null;
    const dist = camera.position.distanceTo(b.node.position), rad = (b.node.scale.x / dist) / Math.tan(camera.fov * DEG / 2) * (r.height / 2);
    return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, rad, dist };
  }
  function pickAt(x, y) {
    let best = null, bs = Infinity;
    for (const b of bodies) {
      if (!b.node.visible || (b === ast && mode === 'surface')) continue;
      const s = screenOf(b); if (!s) continue;
      const dd = Math.hypot(s.x - x, s.y - y), reach = Math.max(24, s.rad + 10);
      if (dd < reach && dd - s.rad < bs) { bs = dd - s.rad; best = b; }
    }
    return best;
  }

  // ---------- per frame
  let last = performance.now(), hudT = 0;
  const raf = () => {
    requestAnimationFrame(raf);
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (flight) stepFlight(now);
    else if (mode === 'surface') applySurface();
    else if (mode === 'free') moveFree(dt);
    else controls.update();
    const H = stageH(), radPerPx = camera.fov * DEG / H;
    for (const b of bodies) {
      const dist = camera.position.distanceTo(b.node.position);
      const real = mode === 'surface' || !readable, minPx = real ? 0.9 : b.minPx;
      let r = Math.max(b.R, dist * Math.tan(minPx * radPerPx));
      if (b === ast && mode === 'surface') r = b.R;
      if (!real && b.type !== 'asteroid' && b.type !== 'star') r = Math.max(r, Math.min(b.R * 40, dist * Math.tan(minPx * 2.2 * radPerPx)));
      b.node.scale.setScalar(r);
      let vis = true;
      if (b.parent && b !== focus) vis = b.node.position.distanceTo(b.parent.node.position) / dist / radPerPx > Math.max(12, b.parent.node.scale.x / dist / radPerPx + 6);
      b.node.visible = vis;
    }
    orbitGroup.visible = showLabels && mode !== 'surface';
    for (const o of orbitGroup.children) { if (o.userData.moonOf) { const p = o.userData.moonOf; o.visible = camera.position.distanceTo(p.node.position) < p.R * 400; } else if (o.userData.traj) o.visible = camera.position.length() > 30000; }
    ambient.intensity = mode === 'surface' ? 0.035 : 0.28;
    clouds.rotation.y += 0.00004;
    skyCam.quaternion.copy(camera.quaternion); skyCam.fov = camera.fov; skyCam.aspect = camera.aspect; skyCam.updateProjectionMatrix();
    constGroup.visible = showConst;
    placeLabels();
    if (mode === 'free' && now - hudT > 200) { hudT = now; const nb = free.nearest || nearestBody(); ui.hud.textContent = `${t('speedNow', { v: fmtSpeed(free.speed || 0) })} · ${t('nearest', { n: nameOf(nb.b), d: fmtKm(nb.d) })}`; }
    renderer.clear(); renderer.render(skyScene, skyCam); renderer.clearDepth(); renderer.render(scene, camera);
  };
  function placeLabels() {
    const placed = [], r = cv.getBoundingClientRect();
    const fits = (x, y, w) => !(x < -50 || x > r.width + 50 || y < -20 || y > r.height + 20 || placed.some(p => Math.abs(p[0] - x) < (w + p[2]) / 2 && Math.abs(p[1] - y) < 15));
    const scr = new Map(); for (const b of bodies) if (b.node.visible) scr.set(b, screenOf(b));
    const hiddenBehind = (b, s) => { for (const [o, so] of scr) if (o !== b && so && so.dist < s.dist && so.rad > 6 && Math.hypot(so.x - s.x, so.y - s.y) < so.rad) return true; return false; };
    for (const b of ordered) {
      const el = b.label;
      if (!showLabels || !b.node.visible || (b === ast && mode === 'surface')) { el.style.display = 'none'; continue; }
      const s = scr.get(b); if (!s || hiddenBehind(b, s)) { el.style.display = 'none'; continue; }
      const x = s.x - r.left, y = s.y - r.top + Math.min(s.rad, 200) + 6, w = 64;
      if (!fits(x, y, w)) { el.style.display = 'none'; continue; }
      placed.push([x, y, w]); el.style.display = 'block'; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`;
    }
    const fwd = new V3(0, 0, -1).applyQuaternion(skyCam.quaternion);
    for (const l of skyLabels) {
      if (!showConst || (l.kind === 'con' && l.rank > 2 && camera.fov > 30) || l.dir.dot(fwd) < 0.2) { l.el.style.display = 'none'; continue; }
      const v = l.dir.clone().project(skyCam), x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height + (l.kind === 'star' ? 10 : 0), w = l.kind === 'con' ? 90 : 60;
      if (v.z > 1 || !fits(x, y, w)) { l.el.style.display = 'none'; continue; }
      placed.push([x, y, w]); l.el.style.display = 'block'; l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`;
    }
  }
  function stageH() { return ui.stage.clientHeight || innerHeight; }
  function resize() { const w = ui.stage.clientWidth, h = ui.stage.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }

  // ---------- cards
  function openCard(b) { cardBody = b; ui.card.hidden = false; renderCard(); ui.menu.hidden = true; ui.disp.hidden = true; }
  function closeCard() { cardBody = null; ui.card.hidden = true; }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function renderCard() {
    const b = cardBody; if (!b) return;
    const L = lang === 'fr' ? 1 : 0, dE = b === earth ? 0 : b.node.position.distanceTo(earth.node.position), dS = b.node.position.distanceTo(sun.node.position);
    let html = `<button class="x" id="cardClose" aria-label="${esc(t('close'))}">×</button><p class="eyebrow">${esc(T[lang].type[b.type])}</p><h2>${esc(nameOf(b))}</h2>`;
    if (b === ast) {
      const dkm = distNow(row, jdNow()), ld = dkm / LD, ca = new Date((AST.jdCA - 2440587.5) * 86400000);
      const caTxt = ca.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
      html += `<dl class="facts"><div><dt>${esc(t('distEarth'))}</dt><dd>${esc(fmtKm(dkm))}</dd></div>
        <div><dt>${esc(t('closest'))}</dt><dd>${esc(caTxt)} · ${esc(fmtKm(AST.dMin))}</dd></div>
        <div><dt>${esc(t('speed'))}</dt><dd>${esc(nf(AST.v, 1))} km/s</dd></div><div><dt>${esc(t('size'))}</dt><dd>≈ ${esc(fmtM(AST.Dkm * 1000))}</dd></div></dl>
        <h3>${esc(t('where'))}</h3>${ruleSVG(ld)}<h3>${esc(t('howBig'))}</h3>${sizeSVG(b, AST.Dkm * 1000)}
        <p class="note">${esc(t('sizeNote', { a: fmtM(AST.Dlo * 1000), b: fmtM(AST.Dhi * 1000) }))} ${esc(t('youAre'))}</p>
        <p><a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(AST.des)}" target="_blank" rel="noopener">${esc(t('jpl'))} ↗</a></p>`;
    } else {
      html += `<dl class="facts"><div><dt>${esc(t('diameter'))}</dt><dd>${esc(fmtM(b.R * 2000))}</dd></div>
        ${b === earth ? '' : `<div><dt>${esc(t('distEarth'))}</dt><dd>${esc(fmtKm(dE))}</dd></div>`}
        ${b === sun ? '' : `<div><dt>${esc(t('distSun'))}</dt><dd>${esc(fmtKm(dS))}</dd></div>`}</dl>
        <p class="fact">${esc(FACTS[b.id][L])}</p><h3>${esc(t('howBig'))}</h3>${sizeSVG(b, b.R * 2000)}`;
    }
    if (!(b === ast && mode === 'surface') && focus !== b) html += `<button class="btn primary" id="cardGo">${esc(t('goThere'))}</button>`;
    ui.card.innerHTML = html;
    $('#cardClose').onclick = closeCard;
    const g = $('#cardGo'); if (g) g.onclick = () => (b === ast ? backToAsteroid() : goTo(b));
  }
  function ruleSVG(ld) {
    const max = Math.max(1.3, ld * 1.15), W = 300, x = v => 12 + v / max * (W - 24);
    return `<svg class="rule" viewBox="0 0 ${W} 46" role="img" aria-label="${esc(nf(ld, 2))} × Earth–Moon"><line x1="12" y1="14" x2="${W - 12}" y2="14" stroke="currentColor" stroke-opacity=".35"/>
      <circle cx="12" cy="14" r="7" fill="#3a8ee0"/><circle cx="${x(1)}" cy="14" r="4" fill="#c9c6be"/><path d="M${x(ld)} 6 l8 8 -8 8 -8 -8z" fill="#ffb547"/>
      <text x="4" y="40" font-size="11" fill="currentColor">${esc(t('earthW'))}</text><text x="${x(1) - 12}" y="40" font-size="11" fill="currentColor">${esc(t('moonW'))}</text>
      <text x="${Math.min(x(ld) - 10, W - 60)}" y="40" font-size="11" fill="#ffb547">${esc(nf(ld, 2))} ×</text></svg>`;
  }
  function sizeSVG(b, Dm) {
    const L = lang === 'fr' ? 1 : 0, refs = REFS.filter(r => r[0] !== b.id);
    let lo = null, hi = null;
    for (const r of refs) { if (r[1] <= Dm) lo = r; if (!hi && r[1] > Dm) hi = r; }
    const items = [];
    if (lo) items.push({ ref: lo, m: lo[1], shape: lo[2], label: lo[4][L], color: COLORS[lo[0]] });
    items.push({ self: true, m: Dm, shape: b === ast ? 'rock' : 'sphere', label: nameOf(b), color: COLORS[b.id] });
    if (hi) items.push({ ref: hi, m: hi[1], shape: hi[2], label: hi[4][L], color: COLORS[hi[0]] });
    if (Dm > 12742000 && (!lo || lo[0] !== 'earth') && b.id !== 'earth') { const e = REFS[7]; items.unshift({ ref: e, m: e[1], shape: 'sphere', label: e[4][L], color: COLORS.earth }); }
    const dims = it => it.shape === 'person' ? [it.m * 0.3, it.m] : it.shape === 'car' ? [it.m, it.m * 0.33] : it.shape === 'bus' ? [it.m, it.m * 0.27] : it.shape === 'tower' ? [it.m * 0.38, it.m] : it.shape === 'area' ? [it.m, it.m * 0.55] : it.shape === 'rock' ? [it.m, it.m * 0.8] : [it.m, it.m];
    const W = 300, Hh = 96, gap = 18, base = 104;
    const s = Math.min(Hh / Math.max(...items.map(i => dims(i)[1])), (W - gap * (items.length + 1)) / items.reduce((a, i) => a + dims(i)[0], 0));
    let x = gap, out = '', lastLx = -99, row2 = false;
    for (const it of items) {
      const [w0, h0] = dims(it), w = Math.max(2.5, w0 * s), h = Math.max(2.5, h0 * s), cx = x + w / 2;
      if (it.shape === 'person') out += `<circle cx="${cx}" cy="${base - h + w * 0.45}" r="${Math.max(1, w * 0.45)}" fill="#c9d1dc"/><rect x="${x + w * 0.15}" y="${base - h + w * 0.95}" width="${w * 0.7}" height="${Math.max(1, h - w * 0.95)}" rx="${w * 0.2}" fill="#c9d1dc"/>`;
      else if (it.shape === 'car') out += `<rect x="${x}" y="${base - h * 0.7}" width="${w}" height="${h * 0.55}" rx="${h * 0.15}" fill="#8fb4e0"/><rect x="${x + w * 0.22}" y="${base - h}" width="${w * 0.5}" height="${h * 0.4}" rx="${h * 0.12}" fill="#8fb4e0"/>`;
      else if (it.shape === 'bus') out += `<rect x="${x}" y="${base - h}" width="${w}" height="${h * 0.9}" rx="${h * 0.12}" fill="#e8c07a"/>`;
      else if (it.shape === 'tower') out += `<path d="M${x} ${base} L${x + w * 0.42} ${base - h} L${x + w * 0.58} ${base - h} L${x + w} ${base} Z" fill="#c9d1dc"/>`;
      else if (it.shape === 'area') out += `<ellipse cx="${cx}" cy="${base - h / 2}" rx="${w / 2}" ry="${h / 2}" fill="rgba(143,180,224,.25)" stroke="#8fb4e0" stroke-dasharray="3 3"/>`;
      else if (it.shape === 'rock') out += `<ellipse cx="${cx}" cy="${base - h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${it.color}"/>`;
      else out += `<circle cx="${cx}" cy="${base - h / 2}" r="${h / 2}" fill="${it.color || '#aaa'}"/>`;
      const lx = Math.max(18, Math.min(W - 18, cx)); row2 = !row2 && lx - lastLx < 46; lastLx = lx;
      out += `<text x="${lx}" y="${row2 ? 134 : 121}" font-size="10.5" text-anchor="middle" fill="${it.self ? '#ffb547' : 'currentColor'}">${esc(it.label)}</text>`;
      x += w + gap;
    }
    const lines = [], fx = r => { const v = r < 1 ? 1 / r : r; return nf(v, v < 10 ? 1 : 0); };
    const fr = L === 1, nom = r => r[3][fr ? 2 : 0], obj = r => r[3][fr ? 3 : 1], deF = r => fr ? r[3][4] : r[3][1];
    const near = 1.15;
    if (Dm > 12742000 && b.id !== 'earth') lines.push(t('wider', { x: fx(Dm / 12742000), r: obj(REFS[7]) }));
    if (lo && lo[0] !== 'earth' || lo && Dm <= 12742000) { const q = Dm / lo[1]; lines.push(q < near ? t('aboutSize', { r: deF(lo) }) : t('wider', { x: fx(q), r: obj(lo) })); }
    if (hi) { const q = hi[1] / Dm; lines.push(q < near ? t('aboutSize', { r: deF(hi) }) : t('isWider', { R: nom(hi), x: fx(q) })); }
    return `<svg class="sizes" viewBox="0 0 ${W} 140" role="img" aria-label="${esc(lines.join(' '))}"><line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="currentColor" stroke-opacity=".3"/>${out}</svg>${lines.map(l => `<p class="fact">${esc(l)}</p>`).join('')}`;
  }

  // ---------- go-to menu
  const MENU = [['today', ['ast']], ['star', ['sun']], ['planets', ['mercury', 'venus', 'earth', 'moon', 'mars', 'phobos', 'deimos', 'jupiter', 'io', 'europa', 'ganymede', 'callisto', 'saturn', 'titan', 'uranus', 'neptune', 'triton']], ['dwarfs', ['ceres', 'pluto']]];
  function renderMenu() {
    ui.menu.innerHTML = MENU.map(([g, ids]) => `<p class="mh">${esc(T[lang].groups[g])}</p>` + ids.map(id => `<button data-id="${id}" class="${byId[id].type === 'moon' ? 'sub' : ''}${id === 'ast' ? ' hot' : ''}">${esc(nameOf(byId[id]))}</button>`).join('')).join('');
    ui.menu.querySelectorAll('button').forEach(btn => btn.onclick = () => { const b = byId[btn.dataset.id]; ui.menu.hidden = true; b === ast ? backToAsteroid() : goTo(b); });
  }

  // ---------- UI text
  function refreshUI() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
    document.querySelectorAll('[data-tl]').forEach(el => el.setAttribute('aria-label', t(el.dataset.tl)));
    const dkm = distNow(row, jdNow());
    $('#heroName').textContent = AST.des; $('#pillName').textContent = AST.des;
    $('#heroDist').textContent = t('fromEarth', { d: fmtKm(dkm) }); $('#heroLd').textContent = t('ld', { x: nf(dkm / LD, 1) });
    $('#statSize').textContent = '≈ ' + fmtM(AST.Dkm * 1000); $('#statSpeed').textContent = nf(AST.v, 1) + ' km/s'; $('#statData').textContent = t('snap');
    $('#pillDist').textContent = fmtKm(dkm);
    const onSurface = mode === 'surface', flying = mode === 'flight';
    ui.hero.hidden = !onSurface; ui.pill.hidden = onSurface || flying; ui.hud.hidden = mode !== 'free';
    ui.primary.textContent = onSurface ? t('leave') : t('back'); ui.primary.disabled = flying; ui.gotoBtn.disabled = flying;
    ui.hint.textContent = onSurface ? t('hintSurface') : flying ? '' : mode === 'free' ? t('hintFree') : t('hintOrbit');
    ui.lblBtn.setAttribute('aria-checked', String(showLabels)); ui.conBtn.setAttribute('aria-checked', String(showConst)); ui.scaleBtn.setAttribute('aria-checked', String(!readable));
    ui.lang.textContent = lang === 'en' ? 'FR' : 'EN'; ui.lang.setAttribute('aria-label', lang === 'en' ? 'Passer en français' : 'Switch to English');
    for (const b of bodies) b.label.textContent = nameOf(b);
    for (const l of skyLabels) l.el.textContent = l.names[lang === 'fr' ? 1 : 0];
    renderMenu(); if (cardBody) renderCard();
  }
  ui.primary.onclick = () => (mode === 'surface' ? leave() : backToAsteroid());
  ui.pill.onclick = backToAsteroid;
  ui.gotoBtn.onclick = e => { e.stopPropagation(); ui.disp.hidden = true; ui.menu.hidden = !ui.menu.hidden; };
  ui.dispBtn.onclick = e => { e.stopPropagation(); ui.menu.hidden = true; ui.disp.hidden = !ui.disp.hidden; };
  document.addEventListener('click', e => {
    if (!ui.menu.hidden && !ui.menu.contains(e.target) && e.target !== ui.gotoBtn) ui.menu.hidden = true;
    if (!ui.disp.hidden && !ui.disp.contains(e.target) && e.target !== ui.dispBtn) ui.disp.hidden = true;
  });
  ui.lblBtn.onclick = () => { showLabels = !showLabels; refreshUI(); };
  ui.conBtn.onclick = () => { showConst = !showConst; refreshUI(); };
  ui.scaleBtn.onclick = () => { readable = !readable; refreshUI(); };
  ui.lang.onclick = () => { lang = lang === 'en' ? 'fr' : 'en'; try { localStorage.setItem('ca-lang', lang); } catch (e) {} refreshUI(); };
  addEventListener('resize', () => { resize(); if (mode === 'surface') { const y = surf.yaw, p = surf.pitch; setupSurface(); surf.yaw = y; surf.pitch = p; } });
  setInterval(() => { if (mode !== 'flight') refreshUI(); }, 30000);

  resize(); setupSurface(); applySurface(); refreshUI(); raf();
  document.body.classList.add('ready');
}
