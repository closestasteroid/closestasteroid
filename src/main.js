import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import SKY from './sky.json';
import STARS from './stars3d.json';
import SHAPES from './shapes.json';
import EXO from './exo.json';

const AU = 149597870.7, LD = 384400, DEG = Math.PI / 180, EYE = 0.0017; // km
const J2000 = 2451545.0, EPS = 23.4392911 * DEG;
const jdNow = () => Date.now() / 86400000 + 2440587.5;
const V3 = THREE.Vector3;
const coarse = matchMedia('(pointer: coarse)').matches;

// ---------- NASA/JPL close approaches, refreshed every night by the robot (scripts/update-data.mjs): [des, jd of closest approach, dist AU, v_rel km/s, H]
import CAD from './cad.json';
const ROWS = CAD.rows;
const SNAP = new Date(CAD.snapshot + 'T12:00:00Z');
const diamKm = (H, p) => 1329 / Math.sqrt(p) * Math.pow(10, -H / 5);
const distNow = (r, jd) => Math.hypot(r[2] * AU, r[3] * (jd - r[1]) * 86400); // straight-line flyby estimate
function pickClosest(jd) { let best = null, bd = Infinity; for (const r of ROWS) { const d = distNow(r, jd); if (d < bd) { bd = d; best = r; } } return best; }

// ---------- i18n
const T = {
  en: {
    standing: 'Closest asteroid to Earth right now', heroCA: 'Closest to Earth: {d}, on {w}', todayCA: 'Closest flyby today: {n} · {d} at {w}', nextCA: 'Next close flyby: {n} · {d}, {w}', fromEarth: '{d} from Earth', ld: '{x} × the Earth–Moon distance · you are on it, real size',
    size: 'Size', speed: 'Speed', updated: 'Data', leave: 'Leave the asteroid', back: 'Back to today’s asteroid',
    goto: 'Go to…', display: 'Display', labels: 'Names & orbits', constel: 'Constellations', readable: 'Readable sizes', real: 'Real sizes', fast: 'Smooth mode (lighter graphics)', share: 'Share', pageTitle: 'Closest Asteroid to Earth Today – live 3D view | closestasteroid.com', astCard: 'Open the card of asteroid {n}', distCentre: 'Distance from the Sun to its centre', sunEarth: 'Sun and Earth', litFrac: 'Lit part seen from Earth (phase)', nextSol: 'Next solstice', nextEqx: 'Next equinox', fullscreen: 'Full screen', season: 'Season (north / south)', seasons: ['spring', 'summer', 'autumn', 'winter'], moonFace: 'It always shows the same face to Earth: from here you may be seeing its far side.', earthNow: 'Day and night are shown as they are right now: the side facing the Sun is the one in daylight at this moment.', surprise: '✦ Surprise me', cvLabel: '3D view from asteroid {n}, {d} from Earth, with the Solar System, stars and galaxies around it.', shareObj: 'Share this view', shareObjText: '{n}, in 3D at its real size:', slowMsg: 'The 3D looks slow on this device.', slowYes: 'Switch to smooth mode', seenEarth: 'Seen from Earth', sunFrom: 'Our Sun, seen from there', magTop: 'one of the brightest stars', magEye: 'visible to the naked eye', magBin: 'needs binoculars', magTel: 'needs a telescope', magBig: 'only with a large observatory telescope', magEyeS: 'naked eye, from the southern hemisphere', magHidden: 'hidden behind dust (seen in radio and infrared)', magBand: 'the pale band across a dark night sky', skyNow: 'In our sky now', skySun: 'too close to the Sun to be seen', skyNight: 'visible all night', skyEve: 'evening, after sunset', skyMorn: 'morning, before sunrise', eyeYes: 'naked eye', eyeBin: 'binoculars', eyeTel: 'telescope', phaseNow: 'Phase today (seen from Earth)', nextFull: 'Next full moon', nextNew: 'Next new moon', phases: ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'], lightTo: 'Its light reaches Earth in', hzIn: 'It orbits in its star’s habitable zone (green band): liquid water could exist there, if the planet has the right atmosphere.', hzHot: 'It orbits closer to its star than the habitable zone (green band): too hot for liquid water.', hzCold: 'It orbits beyond its star’s habitable zone (green band): too cold for liquid water on the surface.', wDay: 'One turn on itself', wTemp: 'Temperature', wWeight: 'Felt weight (70 kg on Earth)', wKg: '≈ {x} kg', hintFlight: coarse ? 'Tap the screen to arrive faster' : 'Click to arrive faster', credits: 'Credits & licences ›', earthAst: 'Today’s closest asteroid, {n}, is {d} away.', earthAstGo: 'Go there', shareText: 'Right now I’m standing on asteroid {n}, {d} from Earth. Come and see it in 3D:', copied: 'Link copied', next: 'Flybys', apophis: 'Apophis 2029', soon: 'coming soon', apoCount: '{n} days to go before the flyby of 13 April 2029.', apoNote: 'It will be the closest pass of an asteroid this big that we know of in advance: bright enough to be seen without a telescope from Europe, Africa and western Asia. It will not hit Earth.', fbWas: 'Closest pass', fbWill: 'Closest pass (coming)', fbDirNote: 'Its distance is real; its direction around Earth is not given in NASA’s list, so it is placed in an arbitrary direction.', fbClosest: 'Closest to Earth: {w}', fbNowDist: 'now {d}', fbNear: 'Passed closer than the Moon', fbBig: 'Biggest', fbFast: 'Fastest', fbTitle: 'Asteroid flybys this fortnight', fbEyebrow: 'Close approaches to Earth', fbIntro: 'Every small rock that passes closer than 20 times the Moon’s distance, from NASA/JPL data. Sizes are estimated from brightness.', fbToday: 'closest now', fbPast: 'passed', fbSoon: 'coming', fbNote: 'Data: NASA/JPL close-approach database, snapshot of {d}. Distances are at the moment of closest approach.', fbLD: '{x} LD', fbLDhelp: 'LD = Earth–Moon distance (384,400 km).',
    hintSurface: coarse ? 'Drag to look · pinch to zoom or take off' : 'Drag to look around · click, then scroll to zoom or take off · arrows or WASD/ZQSD to fly',
    hintOrbit: coarse ? 'Drag to turn · pinch to zoom · tap an object' : 'Drag to turn · click, then scroll to zoom · click an object · arrows or WASD/ZQSD to fly',
    hintFree: coarse ? 'Drag to look · arrows to move · double-tap to jump' : 'Drag to look · arrows or WASD/ZQSD to move (Shift = faster) · double-click to jump forward',
    close: 'Close', goThere: 'Go there', pill: 'Closest asteroid today', pillS: 'Closest today', distEarth: 'Distance to Earth now', distSun: 'Distance to the Sun', closest: 'Closest approach',
    jpl: 'Official page (NASA/JPL)', howBig: 'How big is it?', where: 'Where is it?', sizeNote: 'Size estimated from its brightness: between {a} and {b}. Its real shape is unknown; a generic rock is shown, at its real size.',
    youAre: 'On the start view you stand on it at real size, eyes 1.7 m above the ground.',
    credit: 'Data: NASA/JPL · Textures: Solar System Scope (CC BY 4.0) · Stars: HYG database (CC BY-SA 4.0), d3-celestial · Exoplanets: Open Exoplanet Catalogue · demo version',
    fallback: 'Your device cannot display the 3D view.', lMore: '↓ Read more', daily: 'Updated every day from NASA/JPL data.', readGuides: 'Read the asteroid guides →', lGuides: 'Guides', lAbout: 'About', lArchive: 'Archive', lRecords: 'Records', lContact: 'Contact', lLegal: 'Legal notice & privacy',
    type: { star: 'Star', planet: 'Planet', moon: 'Moon', dwarf: 'Dwarf planet', asteroid: 'Near-Earth asteroid', minor: 'Asteroid', kbo: 'Kuiper belt object', star3d: 'Star', flyby: 'Near-Earth asteroid', exo: 'Exoplanet', comet: 'Comet', probe: 'Spacecraft', dso: 'Deep sky' }, diameter: 'Diameter', dims: 'Size',
    distSunLy: 'Distance from the Sun', lyv: '{x} light-years', spect: 'Spectral type', lum: 'Luminosity', xSun: '{x} × the Sun', constellation: 'Constellation',
    lightLeft: 'The light you see from it left about {n} years ago (around the year {y}).', orbitAround: 'Orbit around {p}', orbitSun: 'Orbit around the Sun', noResult: 'No match', searchPh: 'Search: Saturn, Vega, TRAPPIST…',
    nucleus: 'Nucleus', lastPeri: 'Last pass near the Sun', nextPeri: 'Next pass near the Sun', tailOn: 'Close enough to the Sun to grow a tail right now (tail drawn pointing away from the Sun).', tailOff: 'Too far from the Sun to have a tail right now.',
    launched: 'Launched', lightTime: 'Radio signal delay', probeNote: 'Simplified model, not to scale in detail.',
    dsoKind: 'Kind', mly: '{x} million light-years', mlyears: '{x} million years', lightLeft2: 'The light you see from it left about {n} ago.', dsoNote: 'Painted impression placed at its real position and size.',
    dsoKinds: { spiral: 'Spiral galaxy', barred: 'Barred spiral galaxy', irregular: 'Irregular galaxy', bh: 'Supermassive black hole', globular: 'Globular cluster', nebula: 'Nebula', remnant: 'Supernova remnant', planetary: 'Planetary nebula', cluster: 'Star cluster' },
    planetsKnown: 'Known planets', hostStar: 'Star', mass: 'Mass', xEarth: '{x} × Earth', distStar: 'Distance to its star', discovered: 'Discovered',
    mRV: 'star wobble', mTransit: 'transit', mImg: 'direct imaging', mTiming: 'timing', mMicro: 'microlensing',
    artist: 'Artist’s impression: no picture of this planet exists yet. Size and orbit come from the catalogue.',
    conType: 'Constellation', conSpread: 'Its stars only look close together: they lie between {a} and {b} light-years from us.', conStars: 'Stars you can visit',
    conNone: 'None of its stars is in the 3D model yet.', conNote: 'One of the 88 official constellations. Its lines are drawn in gold.',
    groups: { cons: 'Constellations (88)', flybys: 'Other flybys this fortnight', today: 'Today’s asteroid', star: 'Our star', planets: 'Planets and moons', dwarfs: 'Dwarf planets', asteroids: 'Asteroids and distant objects', comets: 'Comets', probes: 'Spacecraft', deep: 'Galaxies, nebulae and clusters', exoplanets: 'Stars with planets (exoplanets)', nearStars: 'Nearest stars (under 16 light-years)', brightStars: 'Bright stars' },
    wider: '{x}× wider than {r}.', isWider: '{R} is {x}× wider.', bigger: '{x}× the size of {r}.', isBigger: '{R} is {x}× bigger.', aboutSize: 'About the size of {r}.',
    speedNow: 'Speed {v}', nearest: 'nearest: {n}, {d}', fwd: 'Forward', bwd: 'Back', left: 'Left', right: 'Right',
    earthW: 'Earth', moonW: 'Moon'
  },
  fr: {
    standing: 'L’astéroïde le plus proche de la Terre en ce moment', heroCA: 'Au plus près de la Terre : {d}, le {w}', todayCA: 'Passage le plus proche du jour : {n} · {d} à {w}', nextCA: 'Prochain passage proche : {n} · {d}, {w}', fromEarth: 'à {d} de la Terre', ld: '{x} × la distance Terre-Lune · vous êtes dessus',
    size: 'Taille', speed: 'Vitesse', updated: 'Données', leave: 'Quitter l’astéroïde', back: 'Revenir à l’astéroïde du jour',
    goto: 'Aller à…', display: 'Affichage', labels: 'Noms et orbites', constel: 'Constellations', readable: 'Tailles lisibles', real: 'Tailles réelles', fast: 'Mode fluide (graphismes allégés)', share: 'Partager', pageTitle: 'L’astéroïde le plus proche de la Terre aujourd’hui – en 3D | closestasteroid.com', astCard: 'Ouvrir la fiche de l’astéroïde {n}', distCentre: 'Distance du Soleil à son centre', sunEarth: 'Soleil et Terre', litFrac: 'Partie éclairée vue de la Terre (phase)', nextSol: 'Prochain solstice', nextEqx: 'Prochain équinoxe', fullscreen: 'Plein écran', season: 'Saison (nord / sud)', seasons: ['printemps', 'été', 'automne', 'hiver'], moonFace: 'Elle montre toujours la même face à la Terre : d’ici, vous voyez peut-être sa face cachée.', earthNow: 'Le jour et la nuit sont affichés comme en ce moment : la face tournée vers le Soleil est celle qui est en plein jour à cet instant.', surprise: '✦ Surprends-moi', cvLabel: 'Vue 3D depuis l’astéroïde {n}, à {d} de la Terre, avec le Système solaire, les étoiles et les galaxies autour.', shareObj: 'Partager cette vue', shareObjText: '{n}, en 3D à sa vraie taille :', slowMsg: 'La 3D semble lente sur cet appareil.', slowYes: 'Passer en mode fluide', seenEarth: 'Vue de la Terre', sunFrom: 'Notre Soleil, vu de là-bas', magTop: 'une des étoiles les plus brillantes', magEye: 'visible à l’œil nu', magBin: 'il faut des jumelles', magTel: 'il faut un télescope', magBig: 'seulement avec un grand télescope d’observatoire', magEyeS: 'à l’œil nu, depuis l’hémisphère sud', magHidden: 'caché derrière la poussière (vu en radio et en infrarouge)', magBand: 'la bande pâle qui traverse un ciel bien noir', skyNow: 'Dans notre ciel en ce moment', skySun: 'trop près du Soleil pour être vue', skyNight: 'visible toute la nuit', skyEve: 'le soir, après le coucher du Soleil', skyMorn: 'le matin, avant le lever du Soleil', eyeYes: 'à l’œil nu', eyeBin: 'aux jumelles', eyeTel: 'au télescope', phaseNow: 'Phase aujourd’hui (vue de la Terre)', nextFull: 'Prochaine pleine lune', nextNew: 'Prochaine nouvelle lune', phases: ['Nouvelle lune', 'Premier croissant', 'Premier quartier', 'Gibbeuse croissante', 'Pleine lune', 'Gibbeuse décroissante', 'Dernier quartier', 'Dernier croissant'], lightTo: 'Sa lumière atteint la Terre en', hzIn: 'Elle tourne dans la zone habitable de son étoile (bande verte) : de l’eau liquide pourrait y exister, si la planète a la bonne atmosphère.', hzHot: 'Elle tourne plus près de son étoile que la zone habitable (bande verte) : trop chaud pour de l’eau liquide.', hzCold: 'Elle tourne au-delà de la zone habitable de son étoile (bande verte) : trop froid pour de l’eau liquide en surface.', wDay: 'Un tour sur elle-même', wTemp: 'Température', wWeight: 'Poids ressenti (70 kg sur Terre)', wKg: '≈ {x} kg', hintFlight: coarse ? 'Touchez l’écran pour arriver plus vite' : 'Cliquez pour arriver plus vite', credits: 'Crédits et licences ›', earthAst: 'L’astéroïde le plus proche aujourd’hui, {n}, est à {d}.', earthAstGo: 'Y aller', shareText: 'En ce moment je suis debout sur l’astéroïde {n}, à {d} de la Terre. Viens le voir en 3D :', copied: 'Lien copié', next: 'Passages', apophis: 'Apophis 2029', soon: 'bientôt', apoCount: 'Encore {n} jours avant le passage du 13 avril 2029.', apoNote: 'Ce sera le passage le plus proche, connu à l’avance, d’un astéroïde de cette taille : assez brillant pour être vu sans télescope depuis l’Europe, l’Afrique et l’ouest de l’Asie. Il ne touchera pas la Terre.', fbWas: 'Passage au plus près', fbWill: 'Passage au plus près (à venir)', fbDirNote: 'Sa distance est réelle ; sa direction autour de la Terre n’est pas donnée dans la liste de la NASA, il est donc placé dans une direction arbitraire.', fbClosest: 'Au plus près de la Terre : {w}', fbNowDist: 'maintenant {d}', fbNear: 'Passés plus près que la Lune', fbBig: 'Le plus gros', fbFast: 'Le plus rapide', fbTitle: 'Les passages d’astéroïdes de la quinzaine', fbEyebrow: 'Approches de la Terre', fbIntro: 'Chaque petit caillou qui passe à moins de 20 fois la distance de la Lune, d’après les données NASA/JPL. Les tailles sont estimées d’après leur éclat.', fbToday: 'le plus proche', fbPast: 'passé', fbSoon: 'à venir', fbNote: 'Données : base des approches de la NASA/JPL, relevé du {d}. Les distances sont celles du moment le plus proche.', fbLD: '{x} DL', fbLDhelp: 'DL = distance Terre–Lune (384 400 km).',
    hintSurface: coarse ? 'Glissez pour regarder · pincez pour zoomer ou décoller' : 'Glissez pour regarder · cliquez puis molette pour zoomer ou décoller · flèches ou ZQSD pour voler',
    hintOrbit: coarse ? 'Glissez pour tourner · pincez pour zoomer · touchez un objet' : 'Glissez pour tourner · cliquez puis molette pour zoomer · cliquez un objet · flèches ou ZQSD pour voler',
    hintFree: coarse ? 'Glissez pour regarder · flèches pour avancer · double-touchez : bond' : 'Glissez pour regarder · flèches ou ZQSD pour avancer (Maj = plus vite) · double-clic pour faire un bond',
    close: 'Fermer', goThere: 'Y aller', pill: 'Astéroïde le plus proche aujourd’hui', pillS: 'Le plus proche', distEarth: 'Distance à la Terre maintenant', distSun: 'Distance au Soleil', closest: 'Passage au plus près',
    jpl: 'Page officielle (NASA/JPL)', howBig: 'Quelle taille fait-il ?', where: 'Où est-il ?', sizeNote: 'Taille estimée d’après sa luminosité : entre {a} et {b}. Sa vraie forme est inconnue ; on affiche un rocher générique, à sa taille réelle.',
    youAre: 'Sur la vue de départ, vous êtes sur lui à taille réelle, les yeux à 1,7 m du sol.',
    credit: 'Données : NASA/JPL · Textures : Solar System Scope (CC BY 4.0) · Étoiles : base HYG (CC BY-SA 4.0), d3-celestial · Exoplanètes : Open Exoplanet Catalogue · version de démonstration',
    fallback: 'Votre appareil ne peut pas afficher la vue 3D.', lMore: '↓ En savoir plus', daily: 'Mis à jour chaque jour avec les données NASA/JPL.', readGuides: 'Lire les guides sur les astéroïdes →', lGuides: 'Guides', lAbout: 'À propos', lArchive: 'Archives', lRecords: 'Records', lContact: 'Contact', lLegal: 'Mentions légales et confidentialité',
    type: { star: 'Étoile', planet: 'Planète', moon: 'Lune', dwarf: 'Planète naine', asteroid: 'Astéroïde géocroiseur', minor: 'Astéroïde', kbo: 'Objet de la ceinture de Kuiper', star3d: 'Étoile', flyby: 'Astéroïde géocroiseur', exo: 'Exoplanète', comet: 'Comète', probe: 'Sonde spatiale', dso: 'Ciel profond' }, diameter: 'Diamètre', dims: 'Dimensions',
    distSunLy: 'Distance au Soleil', lyv: '{x} années-lumière', spect: 'Type spectral', lum: 'Luminosité', xSun: '{x} × le Soleil', constellation: 'Constellation',
    lightLeft: 'La lumière que vous en voyez est partie il y a environ {n} ans (vers l’an {y}).', orbitAround: 'Tour de {p}', orbitSun: 'Tour du Soleil', noResult: 'Aucun résultat', searchPh: 'Rechercher : Saturne, Véga, TRAPPIST…',
    nucleus: 'Noyau', lastPeri: 'Dernier passage près du Soleil', nextPeri: 'Prochain passage près du Soleil', tailOn: 'Assez proche du Soleil pour avoir une queue en ce moment (dessinée à l’opposé du Soleil).', tailOff: 'Trop loin du Soleil pour avoir une queue en ce moment.',
    launched: 'Lancement', lightTime: 'Délai du signal radio', probeNote: 'Modèle simplifié, détails non à l’échelle.',
    dsoKind: 'Type', mly: '{x} millions d’années-lumière', mlyears: '{x} millions d’années', lightLeft2: 'La lumière que vous en voyez est partie il y a environ {n}.', dsoNote: 'Représentation peinte, placée à sa vraie position et à sa vraie taille.',
    dsoKinds: { spiral: 'Galaxie spirale', barred: 'Galaxie spirale barrée', irregular: 'Galaxie irrégulière', bh: 'Trou noir supermassif', globular: 'Amas globulaire', nebula: 'Nébuleuse', remnant: 'Rémanent de supernova', planetary: 'Nébuleuse planétaire', cluster: 'Amas d’étoiles' },
    planetsKnown: 'Planètes connues', hostStar: 'Étoile', mass: 'Masse', xEarth: '{x} × la Terre', distStar: 'Distance à son étoile', discovered: 'Découverte',
    mRV: 'vitesse radiale', mTransit: 'transit', mImg: 'imagerie directe', mTiming: 'chronométrage', mMicro: 'microlentille',
    artist: 'Vue d’artiste : aucune photo de cette planète n’existe encore. Sa taille et son orbite viennent du catalogue.',
    conType: 'Constellation', conSpread: 'Ses étoiles semblent proches, mais elles sont entre {a} et {b} années-lumière de nous.', conStars: 'Étoiles à visiter',
    conNone: 'Aucune de ses étoiles n’est encore dans le modèle 3D.', conNote: 'L’une des 88 constellations officielles. Ses lignes sont tracées en or.',
    groups: { cons: 'Constellations (88)', flybys: 'Autres passages de la quinzaine', today: 'Astéroïde du jour', star: 'Notre étoile', planets: 'Planètes et lunes', dwarfs: 'Planètes naines', asteroids: 'Astéroïdes et objets lointains', comets: 'Comètes', probes: 'Sondes spatiales', deep: 'Galaxies, nébuleuses et amas', exoplanets: 'Étoiles avec planètes (exoplanètes)', nearStars: 'Étoiles les plus proches (moins de 16 années-lumière)', brightStars: 'Étoiles brillantes' },
    wider: '{x} fois plus large que {r}.', isWider: '{R} est {x} fois plus large.', bigger: '{x} fois la taille {r}.', isBigger: 'La taille {r} est {x} fois plus grande.', aboutSize: 'À peu près la taille {r}.',
    speedNow: 'Vitesse {v}', nearest: 'le plus proche : {n}, {d}', fwd: 'Avancer', bwd: 'Reculer', left: 'Gauche', right: 'Droite',
    earthW: 'Terre', moonW: 'Lune'
  }
};
// each published page (/, /fr/, /apophis-2029/…) sets where the files are, its language and what to open
const PAGE = window.CA_PAGE || {}, BASE = PAGE.base || '';
let lang = PAGE.lang || 'en';
if (!PAGE.lang) try { const s = localStorage.getItem('ca-lang'); if (s === 'fr' || s === 'en') lang = s; } catch (e) {}
const t = (k, v) => { if (k === 'snap') return SNAP.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: lang === 'fr' ? 'short' : 'short', year: 'numeric' }); let s = T[lang][k]; if (v) for (const n in v) s = s.replace('{' + n + '}', v[n]); return s; };
const nf = (x, d = 0) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d }).format(x);
const nfs = x => x >= 10 ? nf(x, 0) : x >= 1 ? nf(x, 2) : nf(x, Math.min(6, Math.max(2, Math.ceil(-Math.log10(x)) + 1))); // 2 significant digits for small values
const fmtWhen = jd => new Date((jd - 2440587.5) * 86400000).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }); // visitor's local time, zone shown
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
  pluto: ['Pluto', 'Pluton'], ceres: ['Ceres', 'Cérès'], amalthea: ['Amalthea', 'Amalthée'], mimas: ['Mimas', 'Mimas'], enceladus: ['Enceladus', 'Encelade'],
  tethys: ['Tethys', 'Téthys'], dione: ['Dione', 'Dioné'], rhea: ['Rhea', 'Rhéa'], hyperion: ['Hyperion', 'Hypérion'], iapetus: ['Iapetus', 'Japet'],
  miranda: ['Miranda', 'Miranda'], ariel: ['Ariel', 'Ariel'], umbriel: ['Umbriel', 'Umbriel'], titania: ['Titania', 'Titania'], oberon: ['Oberon', 'Obéron'],
  proteus: ['Proteus', 'Protée'], nereid: ['Nereid', 'Néréide'], charon: ['Charon', 'Charon'], dimorphos: ['Dimorphos', 'Dimorphos'],
  eris: ['Eris', 'Éris'], haumea: ['Haumea', 'Hauméa'], makemake: ['Makemake', 'Makémaké'], quaoar: ['Quaoar', 'Quaoar'], sedna: ['Sedna', 'Sedna'],
  vesta: ['Vesta', 'Vesta'], pallas: ['Pallas', 'Pallas'], psyche: ['Psyche', 'Psyché'], eros: ['Eros', 'Éros'], itokawa: ['Itokawa', 'Itokawa'],
  ryugu: ['Ryugu', 'Ryugu'], bennu: ['Bennu', 'Bénou'], didymos: ['Didymos', 'Didymos'], apophis: ['Apophis', 'Apophis'], arrokoth: ['Arrokoth', 'Arrokoth']
};
const FACTS = {
  sun: ['Holds 99.8% of the Solar System’s mass.', 'Concentre 99,8 % de la masse du système solaire.'],
  mercury: ['A year there lasts only 88 Earth days.', 'Une année n’y dure que 88 jours terrestres.'],
  venus: ['Its day is longer than its year.', 'Son jour est plus long que son année.'],
  earth: ['The only world known to host life. It orbits inside the Sun’s habitable zone (the faint green band).', 'Le seul monde connu qui abrite la vie. Elle tourne dans la zone habitable du Soleil (la bande verte pâle).'],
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
  ceres: ['The largest object in the asteroid belt; bright salt deposits shine in its Occator crater.', 'Le plus gros objet de la ceinture d’astéroïdes ; des dépôts de sel brillent dans son cratère Occator.'],
  amalthea: ['One of the reddest objects in the Solar System.', 'L’un des objets les plus rouges du système solaire.'],
  mimas: ['Its Herschel crater is about a third of its own width.', 'Son cratère Herschel fait environ un tiers de sa largeur.'],
  enceladus: ['Geysers of water ice erupt from its south pole.', 'Des geysers de glace d’eau jaillissent de son pôle sud.'],
  tethys: ['Crossed by Ithaca Chasma, a canyon about 2,000 km long.', 'Traversée par Ithaca Chasma, un canyon d’environ 2 000 km.'],
  dione: ['Its bright streaks are huge cliffs of ice.', 'Ses traînées claires sont d’immenses falaises de glace.'],
  rhea: ['Saturn’s second-largest moon.', 'La deuxième plus grande lune de Saturne.'],
  hyperion: ['Sponge-like and tumbling chaotically as it orbits.', 'Spongieuse, elle culbute de façon chaotique sur son orbite.'],
  iapetus: ['One side is as dark as coal, the other as bright as snow.', 'Une face est noire comme du charbon, l’autre blanche comme la neige.'],
  miranda: ['Home of Verona Rupes, a cliff about 20 km high.', 'Abrite Verona Rupes, une falaise d’environ 20 km de haut.'],
  ariel: ['The brightest of Uranus’s large moons.', 'La plus brillante des grandes lunes d’Uranus.'],
  umbriel: ['The darkest of Uranus’s large moons.', 'La plus sombre des grandes lunes d’Uranus.'],
  titania: ['Uranus’s largest moon.', 'La plus grande lune d’Uranus.'],
  oberon: ['The outermost of Uranus’s large moons.', 'La plus éloignée des grandes lunes d’Uranus.'],
  proteus: ['One of the largest moons that is not round.', 'L’une des plus grandes lunes qui ne soit pas ronde.'],
  nereid: ['Has one of the most stretched-out orbits of any moon.', 'Possède l’une des orbites les plus allongées de toutes les lunes.'],
  charon: ['So big compared with Pluto that both circle a point between them.', 'Si grande par rapport à Pluton que les deux tournent autour d’un point situé entre elles.'],
  dimorphos: ['The first object whose orbit humans deliberately changed (NASA’s DART, 2022).', 'Le premier objet dont l’humanité a volontairement modifié l’orbite (mission DART de la NASA, 2022).'],
  eris: ['Slightly smaller than Pluto but more massive.', 'Un peu plus petite que Pluton, mais plus massive.'],
  haumea: ['Spins in under 4 hours, which stretches it into an egg shape.', 'Tourne sur elle-même en moins de 4 heures, ce qui l’étire en forme d’œuf.'],
  makemake: ['Found just after Easter 2005 and named after a Rapa Nui god.', 'Découverte juste après Pâques 2005 et nommée d’après un dieu de Rapa Nui.'],
  quaoar: ['Has a ring much farther out than theory allowed.', 'Possède un anneau bien plus éloigné que ce que la théorie permettait.'],
  sedna: ['One of the most distant known objects: one orbit takes over 10,000 years.', 'L’un des objets connus les plus lointains : une orbite lui prend plus de 10 000 ans.'],
  vesta: ['Its south pole holds Rheasilvia, a crater about 500 km wide.', 'Son pôle sud abrite Rheasilvia, un cratère d’environ 500 km.'],
  pallas: ['Its orbit is unusually tilted, by about 35°.', 'Son orbite est très inclinée, d’environ 35°.'],
  psyche: ['May be the metal core of an early planet; NASA’s Psyche probe is on its way.', 'Serait le noyau métallique d’une ancienne planète ; la sonde Psyche de la NASA est en route.'],
  eros: ['First asteroid orbited and landed on (NEAR Shoemaker, 2001).', 'Premier astéroïde mis en orbite puis touché par une sonde (NEAR Shoemaker, 2001).'],
  itokawa: ['Japan’s Hayabusa brought back the first asteroid samples from it in 2010.', 'La sonde japonaise Hayabusa en a rapporté les premiers échantillons d’astéroïde en 2010.'],
  ryugu: ['Japan’s Hayabusa2 brought back samples from it in 2020.', 'La sonde japonaise Hayabusa2 en a rapporté des échantillons en 2020.'],
  bennu: ['NASA’s OSIRIS-REx brought back samples from it in 2023.', 'La sonde OSIRIS-REx de la NASA en a rapporté des échantillons en 2023.'],
  didymos: ['Its moonlet Dimorphos was hit by NASA’s DART probe in 2022.', 'Sa petite lune Dimorphos a été percutée par la sonde DART de la NASA en 2022.'],
  apophis: ['Will pass about 32,000 km from Earth’s surface on 13 April 2029.', 'Passera à environ 32 000 km de la surface de la Terre le 13 avril 2029.'],
  arrokoth: ['The most distant object ever visited by a spacecraft (New Horizons, 2019).', 'L’objet le plus lointain jamais survolé par une sonde (New Horizons, 2019).']
};
const COMET_FACTS = {
  halley: ['Visible from Earth every 75 to 76 years; its next return is in 2061.', 'Visible depuis la Terre tous les 75 à 76 ans ; son prochain retour aura lieu en 2061.'],
  encke: ['Has the shortest orbit of any well-known comet: about 3.3 years.', 'Possède l’orbite la plus courte des comètes connues : environ 3,3 ans.'],
  churyumov: ['ESA’s Rosetta orbited it and landed the Philae probe on it in 2014.', 'La sonde Rosetta de l’ESA a tourné autour et y a posé le robot Philae en 2014.'],
  halebopp: ['Stayed visible to the naked eye for a record 18 months in 1996–97.', 'Est restée visible à l’œil nu pendant un record de 18 mois en 1996-1997.'],
  swifttuttle: ['Its dust makes the Perseid shooting stars every August.', 'Ses poussières produisent les étoiles filantes des Perséides chaque mois d’août.'],
  wirtanen: ['Passed only about 11.5 million km from Earth in December 2018.', 'Est passée à seulement 11,5 millions de km environ de la Terre en décembre 2018.']
};
const PROBE_FACTS = {
  voyager1: ['The most distant human-made object; it reached one light-day from Earth on 18 November 2026.', 'L’objet humain le plus lointain ; il a atteint un jour-lumière de la Terre le 18 novembre 2026.'],
  voyager2: ['The only spacecraft to have visited Uranus and Neptune.', 'La seule sonde à avoir visité Uranus et Neptune.'],
  pioneer10: ['First probe to cross the asteroid belt and fly past Jupiter (1973); silent since 2003.', 'Première sonde à traverser la ceinture d’astéroïdes et à survoler Jupiter (1973) ; muette depuis 2003.'],
  pioneer11: ['First probe to fly past Saturn (1979); silent since 1995.', 'Première sonde à survoler Saturne (1979) ; muette depuis 1995.'],
  newhorizons: ['Flew past Pluto in 2015, then Arrokoth in 2019.', 'A survolé Pluton en 2015, puis Arrokoth en 2019.'],
  jwst: ['NASA’s largest space telescope, working 1.5 million km from Earth since 2022.', 'Le plus grand télescope spatial de la NASA, en service à 1,5 million de km de la Terre depuis 2022.']
};
const DSO_FACTS = {
  andromeda: ['The farthest object you can see with the naked eye. A 2025 study puts the chance that it collides with our galaxy within 10 billion years at about 50%.', 'L’objet le plus lointain visible à l’œil nu. Une étude de 2025 estime à environ 50 % la probabilité qu’elle entre en collision avec notre galaxie d’ici 10 milliards d’années.'],
  triangulum: ['The third-largest galaxy of our Local Group, after Andromeda and the Milky Way.', 'La troisième plus grande galaxie de notre Groupe local, après Andromède et la Voie lactée.'],
  lmc: ['A small galaxy circling ours, easy to see from the southern hemisphere.', 'Une petite galaxie qui tourne autour de la nôtre, bien visible depuis l’hémisphère sud.'],
  smc: ['The little companion of the Large Magellanic Cloud.', 'La petite compagne du Grand Nuage de Magellan.'],
  sgra: ['A black hole about 4 million times the Sun’s mass sits at the heart of our galaxy.', 'Un trou noir d’environ 4 millions de fois la masse du Soleil se trouve au cœur de notre galaxie.'],
  omegacen: ['The biggest globular cluster of the Milky Way, with around 10 million stars.', 'Le plus grand amas globulaire de la Voie lactée, avec environ 10 millions d’étoiles.'],
  orionneb: ['A nursery where new stars are being born, visible to the naked eye in Orion’s sword.', 'Une pouponnière où naissent des étoiles, visible à l’œil nu dans l’épée d’Orion.'],
  eagle: ['Home of the “Pillars of Creation” photographed by Hubble and Webb.', 'Abrite les « Piliers de la création » photographiés par Hubble et Webb.'],
  crab: ['What remains of a star whose explosion was seen from Earth in 1054.', 'Les restes d’une étoile dont l’explosion a été observée depuis la Terre en 1054.'],
  ring: ['The glowing shell thrown off by a dying Sun-like star.', 'La coquille lumineuse éjectée par une étoile mourante semblable au Soleil.'],
  pleiades: ['A cluster of young blue stars, also called the Seven Sisters.', 'Un amas de jeunes étoiles bleues, aussi appelé les Sept Sœurs.'],
  milkyway: ['Our home galaxy: a barred spiral of 100 to 400 billion stars. The Sun lies about 26,000 light-years from its centre, in a minor arm.', 'Notre galaxie : une spirale barrée de 100 à 400 milliards d’étoiles. Le Soleil se trouve à environ 26 000 années-lumière de son centre, dans un bras secondaire.'],
  whirlpool: ['A spiral seen face-on, pulling on a small companion galaxy; the first galaxy whose spiral shape was noticed, in 1845.', 'Une spirale vue de face, qui tire sur une petite galaxie compagne ; la première galaxie dont on a remarqué la forme en spirale, en 1845.'],
  sombrero: ['Seen almost edge-on: a huge bright core crossed by a dark ring of dust, like a hat.', 'Vue presque par la tranche : un énorme cœur brillant traversé par un anneau de poussière sombre, comme un chapeau.'],
  lagoon: ['A cloud of glowing gas where stars are forming, visible to the naked eye from a dark site.', 'Un nuage de gaz lumineux où se forment des étoiles, visible à l’œil nu depuis un lieu bien sombre.'],
  carina: ['One of the biggest nebulae in our sky; Webb photographed its “Cosmic Cliffs”.', 'L’une des plus grandes nébuleuses de notre ciel ; Webb a photographié ses « Falaises cosmiques ».'],
  helix: ['One of the closest planetary nebulae, nicknamed the “Eye of God”.', 'L’une des nébuleuses planétaires les plus proches, surnommée « l’Œil de Dieu ».'],
  dumbbell: ['The first planetary nebula ever discovered, by Charles Messier in 1764.', 'La première nébuleuse planétaire découverte, par Charles Messier en 1764.'],
  hercules: ['Hundreds of thousands of old stars packed in a ball; a radio message was sent towards it from Arecibo in 1974.', 'Des centaines de milliers de vieilles étoiles serrées en boule ; un message radio a été envoyé vers lui depuis Arecibo en 1974.']
};
// rotation period (hours), typical temperature (°C, text), surface gravity (Earth = 1)
const WORLD = { mercury: [1407.6, '−173 / +427', 0.38], venus: [5832.5, '+464', 0.9], earth: [23.93, '+15', 1], moon: [655.7, '−173 / +127', 0.165], mars: [24.62, '−63', 0.38],
  jupiter: [9.93, '−110', 2.53], saturn: [10.66, '−140', 1.07], uranus: [17.24, '−195', 0.89], neptune: [16.11, '−200', 1.14], pluto: [153.3, '−230', 0.063],
  sun: [609.1, '+5 500', 27.9], io: [42.5, '−130', 0.183], europa: [85.2, '−160', 0.134], ganymede: [171.7, '−160', 0.146], callisto: [400.5, '−140', 0.126], titan: [382.7, '−179', 0.138], ceres: [9.07, '−105', 0.029],
  eris: [25.9, '−231', 0.084], haumea: [3.9, '−241', 0.04], makemake: [22.8, '−239', 0.05], triton: [141, '−235', 0.08] };
// how to see each deep-sky object from Earth (dark sky)
const DSO_SEE = { andromeda: 'magEye', triangulum: 'magBin', lmc: 'magEyeS', smc: 'magEyeS', sgra: 'magHidden', omegacen: 'magEyeS', orionneb: 'magEye', eagle: 'magBin', crab: 'magTel', ring: 'magTel', pleiades: 'magEye',
  whirlpool: 'magTel', sombrero: 'magTel', lagoon: 'magEye', carina: 'magEyeS', helix: 'magBin', dumbbell: 'magBin', hercules: 'magBin', milkyway: 'magBand' };
// measured overall dimensions from spacecraft visits
const DIMS = { bennu: '565 × 535 × 508 m', itokawa: '535 × 294 × 209 m', eros: '34.4 × 11.2 × 11.2 km' };
const STAR_FACTS = {
  'Proxima Centauri': ['The closest star to the Sun; at least one planet orbits it.', 'L’étoile la plus proche du Soleil ; au moins une planète tourne autour.'],
  'Alpha Centauri A': ['Part of the closest star system to the Sun.', 'Fait partie du système stellaire le plus proche du Soleil.'],
  'Alpha Centauri B': ['Part of the closest star system to the Sun.', 'Fait partie du système stellaire le plus proche du Soleil.'],
  "Barnard's Star": ['Moves across our sky faster than any other star.', 'Se déplace dans notre ciel plus vite que toute autre étoile.'],
  Sirius: ['The brightest star in the night sky.', 'L’étoile la plus brillante du ciel nocturne.'],
  'Sirius B': ['A white dwarf: the leftover core of a dead star, about the size of Earth.', 'Une naine blanche : le cœur restant d’une étoile morte, de la taille de la Terre environ.'],
  Betelgeuse: ['A red supergiant that will one day explode as a supernova.', 'Une supergéante rouge qui explosera un jour en supernova.'],
  Polaris: ['The North Star: it sits almost exactly above Earth’s north pole.', 'L’étoile polaire : elle se trouve presque à la verticale du pôle Nord terrestre.'],
  Vega: ['Was the North Star about 12,000 years ago.', 'Était l’étoile polaire il y a environ 12 000 ans.']
};
const COLORS = { amalthea: '#a8603c', mimas: '#bdbab4', enceladus: '#f2f4f6', tethys: '#d9d7d2', dione: '#c9c6c0', rhea: '#bdb9b3', hyperion: '#a8906f', iapetus: '#8a8278', miranda: '#b4b4b4', ariel: '#c4c4c8', umbriel: '#5e5e62', titania: '#a69e96', oberon: '#8e7e74', proteus: '#58565a', nereid: '#8e8c88', charon: '#9a9692', dimorphos: '#76726d', eris: '#e6e4e0', haumea: '#e8e8ec', makemake: '#c48e66', quaoar: '#9a6a52', sedna: '#a84c32', vesta: '#a39c90', pallas: '#8f8c86', psyche: '#9c9a96', eros: '#9c8a70', itokawa: '#8c8476', ryugu: '#4a4744', bennu: '#4a4744', didymos: '#6e6b68', apophis: '#9c9282', arrokoth: '#b06a48', sun: '#ffcf6b', mercury: '#9a948c', venus: '#e6cf9a', earth: '#3a8ee0', moon: '#c9c6be', mars: '#c8643c', phobos: '#7a6f66', deimos: '#8a8178', jupiter: '#d8b48a', io: '#d8c45a', europa: '#d9cfc0', ganymede: '#a49a8c', callisto: '#6f665c', saturn: '#e3cf9c', titan: '#d6a24c', uranus: '#9fd8e0', neptune: '#4a74d6', triton: '#cfd6dc', pluto: '#cdb79a', ceres: '#8e8a84', ast: '#a08a6e' };
// size references for comparisons: key, size in metres, shape, [EN nominative, EN object, FR nominative, FR object ("que …"), FR "de …"], short labels
const TALL = new Set(['person', 'car', 'bus', 'tower']); // compared by size, not by width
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

// ---------- DOM
const $ = s => document.querySelector(s);
const ui = {
  stage: $('#stage'), labels: $('#labels'), hero: $('#hero'), pill: $('#pill'), primary: $('#primary'), gotoBtn: $('#gotoBtn'), menu: $('#gotoMenu'),
  dispBtn: $('#dispBtn'), earthTag: $('#earthTag'), search: $('#search'), menuList: $('#menuList'), disp: $('#dispMenu'), lblBtn: $('#lblBtn'), conBtn: $('#conBtn'), scaleBtn: $('#scaleBtn'), hint: $('#hint'), card: $('#card'),
  lang: $('#langBtn'), fallback: $('#fallback'), hud: $('#hud'), pad: $('#pad')
};

// ---------- today's asteroid
const jd0 = jdNow();
const row = pickClosest(jd0);
// the other usual question: which asteroid makes its closest approach today (local day)? Fallback: the next one to come.
const dayOf = jd => new Date((jd - 2440587.5) * 86400000).toDateString();
const TODAY_CA = ROWS.filter(r => dayOf(r[1]) === dayOf(jd0)).sort((a, b) => a[2] - b[2])[0] || null;
const NEXT_CA = TODAY_CA ? null : ROWS.filter(r => r[1] > jd0).sort((a, b) => a[1] - b[1])[0] || null;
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

let fastMode = false; try { fastMode = localStorage.getItem('ca-fast') === '1'; } catch (e) {}
let mode = 'surface', showLabels = true, showConst = false, readable = true, focus = null, flight = null, cardBody = null;

// ---------- three.js
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
if (!renderer || !renderer.getContext()) {
  document.body.classList.add('nogl');
  ui.fallback.hidden = false;
  ui.fallback.textContent = `${t('fallback')} ${t('standing')} ${AST.des}, ${t('fromEarth', { d: fmtKm(distNow(row, jd0)) })} (≈ ${fmtM(AST.Dkm * 1000)}).`;
} else start();

let reading = false, engaged = false;
const setEngaged = v => { engaged = v; document.body.classList.toggle('engaged', v); };
addEventListener('scroll', () => { const r = scrollY > innerHeight * 0.7; if (r !== reading) { reading = r; document.body.classList.toggle('reading', r); } if (scrollY > 40 && engaged) setEngaged(false); }, { passive: true });
function start() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.autoClear = false;
  ui.stage.appendChild(renderer.domElement);
  const dpr = renderer.getPixelRatio();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 1e-6, 1e22);
  const controls = new OrbitControls(camera, renderer.domElement);
  renderer.domElement.style.touchAction = ''; // OrbitControls sets 'none'; the stylesheet decides (vertical swipes scroll the page until the visitor taps the 3D)
  controls.enabled = false; controls.enableDamping = true; controls.dampingFactor = 0.08; controls.zoomSpeed = 2.6; controls.rotateSpeed = 0.6;
  const loader = new THREE.TextureLoader();
  // Speed: lighter .webp copies when they exist (list made by build.mjs), and textures wait until the asteroid's shape has loaded, so the first view is not stuck behind 1 MB of images.
  const WEBP = new Set(typeof __WEBP__ !== 'undefined' ? __WEBP__ : []);
  const realLoad = (file, cb, srgb) => { const f = WEBP.has(file) ? file.replace(/\.jpg$/, '.webp') : file;
    loader.load(BASE + 'tex/' + f, tx => { if (srgb) tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; cb(tx); }, undefined, () => { if (f !== file) loader.load(BASE + 'tex/' + file, tx => { if (srgb) tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; cb(tx); }, undefined, () => {}); }); };
  let texQueue = [];
  const loadTex = (file, cb, srgb = true) => texQueue ? texQueue.push([file, cb, srgb]) : realLoad(file, cb, srgb);
  const releaseTex = () => { if (!texQueue) return; const q = texQueue; texQueue = null; q.forEach(a => realLoad(...a)); };

  // ---------- the sky: Milky Way + real stars + constellations (separate scene, infinitely far)
  const skyScene = new THREE.Scene(), skyCam = new THREE.PerspectiveCamera(50, 1, 0.01, 10), starPR = { value: dpr };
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
          vec2 dx = dFdx(uv), dy = dFdy(uv); dx.x -= floor(dx.x + 0.5); dy.x -= floor(dy.x + 0.5);
          gl_FragColor = vec4(textureGrad(map, uv, dx, dy).rgb * gain, 1.0);
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide, depthWrite: false, depthTest: false
    });
    skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(5, 64, 32), mat));
    loadTex('stars_milky_way.jpg', tx => { tx.anisotropy = 1; mat.uniforms.map.value = tx; mat.uniforms.gain.value = 1.6; });
    // stars
    const S = SKY.s, N = S.length / 4, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const v = radecToScene(S[i * 4], S[i * 4 + 1], 4), m = S[i * 4 + 2], bv = S[i * 4 + 3];
      pos.set([v.x, v.y, v.z], i * 3);
      const tcol = bv < 0 ? [0.72, 0.82, 1] : bv < 0.5 ? [0.9, 0.94, 1] : bv < 1 ? [1, 0.95, 0.84] : bv < 1.5 ? [1, 0.84, 0.64] : [1, 0.72, 0.5];
      const br = Math.min(1.5, 0.28 + (6.2 - m) * 0.2);
      col.set(tcol.map(c => c * br), i * 3); size[i] = Math.max(1.4, (6.8 - m) * 0.85);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('scol', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
    skyScene.add(new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { pr: starPR },
      vertexShader: 'uniform float pr; attribute vec3 scol; attribute float size; varying vec3 vC; void main(){ vC = scol; gl_PointSize = size * pr; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(vC * a, a); }',
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending
    })));
  }
  const constGroup = new THREE.Group(); skyScene.add(constGroup); constGroup.visible = false;
  {
    const pts = [];
    for (const [, segs] of SKY.l) for (const pl of segs) for (let i = 0; i + 3 < pl.length; i += 2) { pts.push(radecToScene(pl[i], pl[i + 1], 3.9), radecToScene(pl[i + 2], pl[i + 3], 3.9)); }
    constGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6f8fc8, transparent: true, opacity: 0.45, depthTest: false })));
  }
  const skyLabels = [];
  for (const c of SKY.c) skyLabels.push({ kind: 'con', rank: c[4], names: [c[0], c[1]], dir: radecToScene(c[2], c[3]), id: c[5] });
  const CON_ALIAS = { UMa: 'Big Dipper Plough Grande Casserole Chariot', UMi: 'Little Dipper Petite Casserole Petit Chariot Etoile polaire Polaris', Cru: 'Southern Cross Croix du Sud', Ori: 'Baudrier ceinture Orion belt' };
  const CON = {}; for (const c of SKY.c) CON[c[5]] = { names: [c[0].replace(/\s/g, ' '), c[1].replace(/\s/g, ' ')], id: c[5] };
  for (const [id, segs] of SKY.l) if (CON[id]) CON[id].segs = (CON[id].segs || []).concat(segs); // Serpens comes in two parts (head and tail)
  if (CON.Ser) CON.Ser.names[0] = 'Serpens';
  let conHi = null, conSel = null;
  function highlightCon(id) {
    if (conHi) { skyScene.remove(conHi); conHi.geometry.dispose(); conHi = null; }
    conSel = id || null; if (!id || !CON[id] || !CON[id].segs) return null;
    const pts = [], dirs = [];
    for (const pl of CON[id].segs) for (let i = 0; i + 3 < pl.length; i += 2) { const a = radecToScene(pl[i], pl[i + 1], 3.85), b = radecToScene(pl[i + 2], pl[i + 3], 3.85); pts.push(a, b); dirs.push(a.clone().normalize(), b.clone().normalize()); }
    conHi = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffc46b, transparent: true, opacity: 1, depthTest: false }));
    skyScene.add(conHi);
    const c = dirs.reduce((a, d) => a.add(d), new V3()).normalize(); let ext = 0; for (const d of dirs) ext = Math.max(ext, d.angleTo(c));
    return { dir: c, ext };
  }
  for (const s of SKY.n) skyLabels.push({ kind: 'star', rank: 0, names: [s[0], s[1]], dir: radecToScene(s[2], s[3]) });
  for (const l of skyLabels) { const el = document.createElement(l.kind === 'con' ? 'button' : 'div'); el.className = 'label ' + l.kind; ui.labels.appendChild(el); l.el = el; if (l.kind === 'con') el.addEventListener('click', () => openCon(l.id)); }

  // ---------- lights
  const sunPos = rel([0, 0, 0]);
  const ambient = new THREE.AmbientLight(0xffffff, 0.035); scene.add(ambient);
  var light = new THREE.PointLight(0xfff4e6, 3.2, 0, 0); light.position.copy(sunPos); scene.add(light);

  // ---------- asteroid belt
  const belt = (() => {
    const N = 5000, pos = new Float32Array(N * 3); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) { const a = (2.15 + rnd() * 1.15) * AU, th = rnd() * 2 * Math.PI, z = (rnd() - 0.5) * 0.18 * a, v = rel([a * Math.cos(th), a * Math.sin(th), z]); pos.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, color: 0x9a8c7a, transparent: true, opacity: 0.5, depthWrite: false })); scene.add(p); return p;
  })();
  // Jupiter's Trojans (two swarms 60° ahead of and behind Jupiter) and the Kuiper belt beyond Neptune
  {
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
    const jH = helio('jupiter', jd0), jl = Math.atan2(jH[1], jH[0]);
    const add = (N, f, color, size, op) => {
      const pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { const [a, th, z] = f(); const v = rel([a * Math.cos(th), a * Math.sin(th), z]); pos.set([v.x, v.y, v.z], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size, sizeAttenuation: false, color, transparent: true, opacity: op, depthWrite: false })));
    };
    add(1800, () => { const a = (5.2 + gauss() * 0.25) * AU; return [a, jl + (rnd() < 0.5 ? 1 : -1) * Math.PI / 3 + gauss() * 0.45, gauss() * 0.25 * a]; }, 0x8a8478, 1.2, 0.45);
    add(7000, () => { const a = (rnd() < 0.7 ? 42 + gauss() * 3.5 : 34 + rnd() * 16) * AU; return [a, rnd() * 2 * Math.PI, gauss() * 0.22 * a]; }, 0x7f8fa8, 1.2, 0.35);
  }

  // ---------- bodies
  const bodies = [], byId = {};
  // stars: darker, redder edges (limb darkening) and a whiter core, like real photos of the Sun
  const starTime = { value: 0 };
  function limbMat(color) {
    const c = new THREE.Color(color), hsl = {}; c.getHSL(hsl); if (hsl.s > 0.05) c.setHSL(hsl.h, Math.min(1, hsl.s + 0.35), Math.max(0.55, hsl.l - 0.12));
    const m = new THREE.MeshBasicMaterial({ color: c });
    m.onBeforeCompile = sh => {
      sh.uniforms.uT = starTime;
      sh.vertexShader = 'varying vec3 vVN; varying vec3 vVP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vVN = normalize(normalMatrix * normal); vVP = mvPosition.xyz;');
      sh.fragmentShader = 'uniform float uT; varying vec3 vVN; varying vec3 vVP;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        #ifdef USE_MAP
          vec3 g2 = texture2D(map, vMapUv * 1.7 + vec2(uT * 0.0011, uT * 0.0007)).rgb; // slowly boiling surface
          diffuseColor.rgb *= 0.82 + 0.36 * dot(g2, vec3(0.333));
        #endif
        float mu = clamp(dot(normalize(vVN), normalize(-vVP)), 0.0, 1.0);
        diffuseColor.rgb *= 0.5 + 0.5 * pow(mu, 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.98, 0.94), 0.22 * mu * mu);`);
    };
    return m;
  }
  function addHalo(b, color, k = 3.0, op = 0.9) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, depthWrite: false, transparent: true, opacity: op, blending: THREE.AdditiveBlending }));
    sp.scale.setScalar(k); b.node.add(sp); return sp;
  }
  const sphereGeo = new THREE.SphereGeometry(1, 64, 32);
  const Z = new V3(0, 0, 1);
  function addBody(id, type, R, pos, opt = {}) {
    const node = new THREE.Group(); node.position.copy(pos); scene.add(node);
    const tilt = new THREE.Group(); tilt.rotation.z = (opt.tilt || 0) * DEG; node.add(tilt);
    const isStar = type === 'star' || type === 'star3d';
    const geo = opt.shape ? new THREE.SphereGeometry(1, 160, 80) : sphereGeo;
    const mat = isStar ? limbMat(opt.color || 0xffffff) : new THREE.MeshStandardMaterial({ color: COLORS[id] || '#8e8a84', roughness: 1, metalness: 0 });
    const mesh = new THREE.Mesh(geo, mat); tilt.add(mesh);
    if (opt.shape && SHAPES[opt.shape]) { const a = SHAPES[opt.shape].axes, m = Math.cbrt(a[0] * a[1] * a[2]); mesh.scale.set(a[0] / m, a[2] / m, a[1] / m); }
    const b = Object.assign({ id, type, R, node, tilt, mesh, parent: opt.parent || null, minPx: opt.minPx || (type === 'moon' ? 2.5 : 4.5), label: null, kids: [], tex: opt.tex || null, shape: opt.shape || null, loaded: false }, opt.data || {});
    if (b.parent) b.parent.kids.push(b);
    bodies.push(b); byId[id] = b; return b;
  }
  // lazy texture loading: an object's images are fetched only when it gets big enough on screen
  function loadBody(b) {
    if (b.loaded || !b.tex) return; b.loaded = true;
    const m = b.mesh.material;
    loadTex(b.tex, tx => { m.map = tx; if (b.bump && !b.normal) { m.bumpMap = tx; m.bumpScale = b.bump; } if (m.color) m.color.set(b.tint || 0xffffff); m.needsUpdate = true; });
    if (b.normal) loadTex(b.normal, tx => { m.normalMap = tx; m.normalScale.set(b.nscale || 1, b.nscale || 1); m.needsUpdate = true; }, false);
    if (b.shape) loadShape(b);
  }
  function loadShape(b, done) {
    const meta = SHAPES[b.shape]; if (!meta) { done && done(); return; }
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        const px = g.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height;
        const geo = b.mesh.geometry, pos = geo.attributes.position, uv = geo.attributes.uv, v = new V3();
        const sample = (u, vv) => { const x = Math.min(W - 1.001, Math.max(0, u * W - 0.5)), y = Math.min(H - 1.001, Math.max(0, (1 - vv) * H - 0.5)), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, P = (i, j) => px[(j * W + ((i + W) % W)) * 4];
          return (P(x0, y0) * (1 - fx) + P(x0 + 1, y0) * fx) * (1 - fy) + (P(x0, y0 + 1) * (1 - fx) + P(x0 + 1, y0 + 1) * fx) * fy; };
        for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); const r = meta.hmin + (meta.hmax - meta.hmin) * sample(uv.getX(i), uv.getY(i)) / 255; pos.setXYZ(i, v.x * r, v.y * r, v.z * r); }
        pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); b.mesh.scale.set(1, 1, 1);
      } catch (e) {}
      done && done();
    };
    img.onerror = () => done && done();
    img.src = BASE + 'tex/gen/' + b.shape + '_h.png';
  }
  const gen = id => ({ tex: 'gen/' + id + '.jpg', normal: 'gen/' + id + '_n.jpg' });

  const sun = addBody('sun', 'star', 695700, sunPos, { minPx: 7, tex: 'sun.jpg', color: 0xffffff });
  const starMats = [];
  loadTex('sun.jpg', tx => { // greyscale granulation, tinted with each star's colour
    try {
      const im = tx.image, c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 512, 256);
      const d = g.getImageData(0, 0, 512, 256), p = d.data;
      for (let i = 0; i < p.length; i += 4) { const l = Math.min(255, 150 + (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) * 0.45); p[i] = p[i + 1] = p[i + 2] = l; }
      g.putImageData(d, 0, 0); const gt = new THREE.CanvasTexture(c); gt.colorSpace = THREE.SRGBColorSpace;
      for (const m of starMats) { m.map = gt; m.needsUpdate = true; }
    } catch (e) {}
  });
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(0.2, 'rgba(255,214,150,.55)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    var glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace;
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
    var sunGlow = new THREE.PointsMaterial({ map: glowTex, size: 84, sizeAttenuation: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending });
    var sunHalo = addHalo(sun, 0xffd9a0, 2.6, 0.7);
    sun.node.add(new THREE.Points(gg, sunGlow));
  }
  const P = {};
  for (const id of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) P[id] = helio(id, jd0);
  P.earth = earthH; P.moon = add(earthH, moonGeo(jd0));
  const SIZE = { mercury: 2439.7, venus: 6051.8, earth: 6371, mars: 3389.5, jupiter: 69911, saturn: 58232, uranus: 25362, neptune: 24622, pluto: 1188.3 };
  const TILT = { earth: 23.4, mars: 25.2, jupiter: 3.1, saturn: 26.7, uranus: 97.8, neptune: 28.3, pluto: 120 };
  const SSS = { mercury: 'mercury.jpg', venus: 'venus_atmosphere.jpg', earth: 'earth_daymap.jpg', mars: 'mars.jpg', jupiter: 'jupiter.jpg', saturn: 'saturn.jpg', uranus: 'uranus.jpg', neptune: 'neptune.jpg' };
  for (const id of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) addBody(id, 'planet', SIZE[id], rel(P[id]), { tilt: TILT[id], tex: SSS[id], data: { orbitP: Math.pow(EL[id][0], 1.5) * 365.25 } });
  addBody('pluto', 'dwarf', SIZE.pluto, rel(P.pluto), { tilt: TILT.pluto, ...gen('pluto'), data: { ...gen('pluto'), orbitP: Math.pow(EL.pluto[0], 1.5) * 365.25 } });
  const earth = byId.earth;
  // oceans reflect the Sun: smoother where the map is blue and dark
  earth.mesh.material.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      float oc = clamp((diffuseColor.b - diffuseColor.r) * 5.0, 0.0, 1.0) * (1.0 - smoothstep(0.2, 0.45, diffuseColor.g));
      roughnessFactor = mix(roughnessFactor, 0.38, oc);`);
  };
  const clouds = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, roughness: 1 }));
  clouds.scale.setScalar(1.01); earth.tilt.add(clouds);
  { // city lights on Earth's night side
    const nm = new THREE.ShaderMaterial({
      uniforms: { map: { value: null }, sP: { value: light.position } },
      vertexShader: `#include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
        #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `#include <common>
        #include <logdepthbuf_pars_fragment>
        uniform sampler2D map; uniform vec3 sP; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        void main(){
        #include <logdepthbuf_fragment>
          float night = smoothstep(0.05, -0.25, dot(normalize(vN), normalize(sP - vW)));
          vec3 l = texture2D(map, vUv).rgb; float a = l.r * night;
          gl_FragColor = vec4(vec3(1.0, 0.78, 0.45) * a * 1.4, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const nl = new THREE.Mesh(sphereGeo, nm); nl.scale.setScalar(1.0015); earth.mesh.add(nl);
    loadTex('earth_lights.jpg', tx => { nm.uniforms.map.value = tx; }, false);
  }
  loadTex('earth_clouds.jpg', tx => { clouds.material.alphaMap = tx; clouds.material.opacity = 0.95; clouds.material.needsUpdate = true; }, false);
  // Earth's real orientation: axis tilted toward ecliptic longitude 90° (pole tilts about the equinox line), turned by sidereal time
  earth.tilt.rotation.set(-23.44 * DEG, 0, 0);
  const gmst = jd => ((280.46061837 + 360.98564736629 * (jd - 2451545.0)) % 360 + 360) % 360 * DEG;
  earth.mesh.rotation.y = gmst(jd0);

  addBody('moon', 'moon', 1737.4, rel(P.moon), { parent: earth, tex: 'moon.jpg', data: { orbitP: 27.32 } });
  byId.moon.bump = 2.5; byId.mercury.bump = 2; byId.mars.bump = 0.8;
  for (const id of ['sun', 'earth', 'moon']) loadBody(byId[id]);
  {
    const saturn = byId.saturn, rIn = 1.2, rOut = 2.3;
    const rg = new THREE.RingGeometry(rIn, rOut, 160, 1), uv = rg.attributes.uv, p = rg.attributes.position;
    for (let i = 0; i < uv.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - rIn) / (rOut - rIn), 0.5); }
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xd8c8a8, transparent: true, opacity: 0.6, side: THREE.DoubleSide, roughness: 1, depthWrite: false });
    const ring = new THREE.Mesh(rg, ringMat); ring.rotation.x = -Math.PI / 2; saturn.tilt.add(ring);
    // Saturn's shadow falls on its rings
    var ringU = { pC: { value: new V3() }, pR: { value: 1 }, sP: { value: new V3() } };
    ringMat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, ringU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform vec3 pC; uniform float pR; uniform vec3 sP;')
        .replace('#include <dithering_fragment>', 'vec3 dS = normalize(sP - vWP); vec3 oc = vWP - pC; float bq = dot(oc, dS); float hq = bq * bq - (dot(oc, oc) - pR * pR); if (hq > 0.0 && bq < 0.0) gl_FragColor.rgb *= 0.18;\n#include <dithering_fragment>');
    };
    loadTex('saturn_ring_alpha.png', tx => { ringMat.map = tx; ringMat.color.set(0xffffff); ringMat.opacity = 1; ringMat.needsUpdate = true; });
  }
  // small bodies with JPL orbits: a (AU), e, i, node, peri, time of perihelion (JD), period (days, when JPL gives it)
  const KEP = {
    ceres: ['dwarf', 469.7, [2.77, 0.0797, 10.6, 80.2, 73.3, 2461599.841, 1680]],
    eris: ['dwarf', 1163, [67.9, 0.438, 43.9, 36, 151, 2545407.717]],
    haumea: ['dwarf', 798, [43.1, 0.194, 28.2, 122, 241, 2500416.6], 'haumea'],
    makemake: ['dwarf', 715, [45.6, 0.159, 29, 79.3, 297, 2408158.694]],
    quaoar: ['dwarf', 555, [43.2, 0.0352, 7.99, 189, 163, 2480516.376]],
    sedna: ['dwarf', 498, [544, 0.86, 11.9, 145, 311, 2479264.751]],
    vesta: ['minor', 261.4, [2.36, 0.0902, 7.14, 104, 151, 2460901.587, 1330], 'vesta'],
    pallas: ['minor', 256.5, [2.77, 0.231, 34.9, 173, 311, 2461695.031, 1680], 'pallas'],
    psyche: ['minor', 111, [2.93, 0.135, 3.1, 150, 230, 2460795.475], 'psyche'],
    eros: ['minor', 8.42, [1.46, 0.223, 10.8, 304, 179, 2461088.813, 643], 'eros'],
    itokawa: ['minor', 0.165, [1.32, 0.28, 1.62, 69.1, 163, 2460936.703], 'itokawa'],
    ryugu: ['minor', 0.448, [1.19, 0.191, 5.87, 251, 212, 2461118.296, 475], 'ryugu'],
    bennu: ['minor', 0.2422, [1.13, 0.204, 6.03, 2.06, 66.2, 2455439.142, 437], 'bennu'],
    didymos: ['minor', 0.39, [1.64, 0.383, 3.41, 73, 320, 2461412.278], 'didymos'],
    apophis: ['minor', 0.17, [0.922, 0.191, 3.34, 204, 127, 2461042.919], 'apophis'],
    arrokoth: ['kbo', 9, [44.1, 0.0356, 2.45, 159, 189, 2475741.404], 'arrokoth']
  };
  const kepEl = q => ({ a: q[0], e: q[1], I: q[2] * DEG, N: q[3] * DEG, w: q[4] * DEG, P: q[6] || 365.25 * Math.pow(q[0], 1.5), tp: q[5] });
  function kepPos(el, jd) {
    const M = ((jd - el.tp) / el.P % 1) * 2 * Math.PI;
    let E = M + el.e * Math.sin(M); for (let i = 0; i < 12; i++) E -= (E - el.e * Math.sin(E) - M) / (1 - el.e * Math.cos(E));
    return orbitPoint(el, E);
  }
  for (const id in KEP) {
    const [type, R, q, shape] = KEP[id], el = kepEl(q);
    addBody(id, type, R, rel(kepPos(el, jd0)), { shape, ...gen(id), minPx: 3.5, data: { ...gen(id), el, orbitP: el.P } });
  }
  // moons: circular orbits in the parent's equatorial plane, real radius and period (positions along the orbit simplified)
  const MOONS = [
    ['phobos', 'mars', 11.27, 9376, 0.319, 10, 'phobos'], ['deimos', 'mars', 6.2, 23463, 1.263, 120, 'deimos'],
    ['amalthea', 'jupiter', 83.5, 181366, 0.498, 60, 'amalthea'], ['io', 'jupiter', 1821.6, 421700, 1.769, 20], ['europa', 'jupiter', 1560.8, 671034, 3.551, 100], ['ganymede', 'jupiter', 2634.1, 1070412, 7.155, 200], ['callisto', 'jupiter', 2410.3, 1882709, 16.689, 300],
    ['mimas', 'saturn', 198.2, 185539, 0.942, 15], ['enceladus', 'saturn', 252.1, 237948, 1.37, 75], ['tethys', 'saturn', 531.1, 294619, 1.888, 140], ['dione', 'saturn', 561.4, 377396, 2.737, 210],
    ['rhea', 'saturn', 763.8, 527108, 4.518, 280], ['titan', 'saturn', 2574.7, 1221870, 15.945, 40], ['hyperion', 'saturn', 135, 1500880, 21.28, 330, 'hyperion'], ['iapetus', 'saturn', 734.5, 3560820, 79.32, 190],
    ['miranda', 'uranus', 235.8, 129390, 1.413, 30], ['ariel', 'uranus', 578.9, 191020, 2.52, 100], ['umbriel', 'uranus', 584.7, 266000, 4.144, 170], ['titania', 'uranus', 788.4, 435910, 8.706, 240], ['oberon', 'uranus', 761.4, 583520, 13.46, 310],
    ['proteus', 'neptune', 210, 117647, 1.122, 70, 'proteus'], ['triton', 'neptune', 1353.4, 354759, -5.877, 250], ['nereid', 'neptune', 170, 5513818, 360.1, 20, 'nereid'],
    ['charon', 'pluto', 606, 19591, 6.387, 180], ['dimorphos', 'didymos', 0.075, 1.19, 0.4736, 0, 'dimorphos']
  ];
  const moonOffset = (par, r, a) => new V3(r * Math.cos(a), 0, -r * Math.sin(a)).applyAxisAngle(Z, (TILT[par] || 0) * DEG);
  for (const [id, par, R, r, per, ph, shape] of MOONS) {
    const a = ((jd0 - J2000) / per * 360 + ph) * DEG, parent = byId[par];
    addBody(id, 'moon', R, parent.node.position.clone().add(moonOffset(par, r, a)), { parent, shape, ...gen(id), data: { ...gen(id), orbitR: r, orbitP: Math.abs(per) } });
  }
  // stars beyond the Solar System (HYG catalogue, real 3D positions)
  const LY = 9.4607e12;
  const starColor = ci => ci < 0 ? 0xbcd2ff : ci < 0.3 ? 0xe4ecff : ci < 0.6 ? 0xfff6ea : ci < 1.0 ? 0xffe6c2 : ci < 1.4 ? 0xffcf9a : 0xffb27a;
  // measured radius (Sun = 1), luminosity (Sun = 1) and temperature (K) of well-known stars
  const STAR_FIX = { 'Proxima Centauri': [0.154, 0.00165, 3042], "Barnard's Star": [0.187, 0.0034, 3195], 'Wolf 359': [0.144, 0.00106, 2749], 'Lalande 21185': [0.392, 0.022, 3547],
    Sirius: [1.711, 25.4, 9940], 'Sirius B': [0.0084, 0.056, 25000], Procyon: [2.05, 6.93, 6530], 'Procyon B': [0.012, 0.00049, 7740], Vega: [2.36, 40.1, 9602], Altair: [1.79, 10.6, 7670],
    Arcturus: [25.4, 170, 4286], Capella: [11.98, 78.7, 4970], Aldebaran: [45.1, 439, 3900], Pollux: [9.06, 43, 4586], Spica: [7.47, 20500, 25300], Canopus: [71, 10700, 7350],
    Polaris: [37.5, 1260, 6015], Betelgeuse: [700, 75000, 3600], Antares: [680, 75900, 3570], Rigel: [78.9, 120000, 12100], Deneb: [203, 196000, 8525],
    'Rigil Kentaurus': [1.22, 1.51, 5790], Toliman: [0.863, 0.498, 5260] };
  const bolCorr = T => { // Flower (1996) as corrected by Torres (2010)
    const x = Math.log10(T), c = x < 3.7 ? [-19053.7291496456, 15514.4866764412, -4212.78819301717, 381.476328422343] : x < 3.9 ? [-37051.0203809015, 38567.2629965804, -15065.1486316025, 2617.24637119416, -170.623810323864] : [-118115.450538963, 137145.973583929, -63623.3812100225, 14741.2923562646, -1705.87278406872, 78.8731721804990];
    return c.reduce((a, k, i) => a + k * Math.pow(x, i), 0);
  };
  STARS.stars.forEach((s, i) => {
    const [name, ra, dec, ly, mag, absmag, spect, con, lum0, ci] = s;
    // the catalogue gives light in the visible band only: add what stars emit in infrared/UV (bolometric correction),
    // otherwise red dwarfs and red giants come out far too small; best-known stars use measured values
    const fix = STAR_FIX[name];
    let Teff = ci > 1.45 ? Math.min(3900, Math.max(2600, 3900 - (ci - 1.45) * 1600)) : 4600 * (1 / (0.92 * ci + 1.7) + 1 / (0.92 * ci + 0.62));
    const BC = ci > 1.45 ? Math.max(-5, -1.5 - (ci - 1.45) * 5) : bolCorr(Teff);
    let L = Math.pow(10, 0.4 * (4.83 - absmag)) * Math.pow(10, -0.4 * (BC + 0.07)), Rsun = Math.sqrt(L) * Math.pow(5772 / Teff, 2);
    if (fix) { Rsun = fix[0]; L = fix[1]; Teff = fix[2]; }
    const b = addBody('st' + i, 'star3d', Math.max(Rsun, 0.005) * 695700, sunPos.clone().add(radecToScene(ra, dec, ly * LY)), { color: starColor(ci), minPx: 2.5, data: { star: { name, ly, mag, spect, con, L, Rsun, Teff } } });
    starMats.push(b.mesh.material); addHalo(b, starColor(ci));
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
    b.node.add(b.glow = new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTex, color: starColor(ci), size: Math.max(10, 34 - mag * 3), sizeAttenuation: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending })));
  });

  // exoplanets (Open Exoplanet Catalogue): sizes and orbits from the catalogue, looks are artist's impressions
  const EXO_TEX = { gas: ['jupiter.jpg', 'saturn.jpg', 'neptune.jpg', 'uranus.jpg'], rock: ['gen/ceres.jpg', 'gen/callisto.jpg', 'gen/io.jpg', 'mars.jpg', 'mercury.jpg', 'gen/triton.jpg', 'gen/europa.jpg', 'gen/ganymede.jpg', 'venus_atmosphere.jpg'] };
  const tempColor = T => T > 30000 ? 0xa9c4ff : T > 10000 ? 0xc6d8ff : T > 7500 ? 0xe4ecff : T > 6000 ? 0xfff6ea : T > 5200 ? 0xffe9c4 : T > 3700 ? 0xffcf9a : 0xffb27a;
  const exoHosts = [], hzRings = [];
  // artist's colour hint from the planet's temperature (K): scorched worlds glow orange, frozen ones turn bluish
  const exoTint = T => T > 1500 ? 0xff9c70 : T > 900 ? 0xffc29a : T > 450 ? 0xffe2c8 : T < 120 ? 0xa8c8ff : T < 200 ? 0xd2e2ff : 0xffffff;
  const sunHZ = new THREE.Mesh(new THREE.RingGeometry(0.95 * AU, 1.67 * AU, 200, 1), new THREE.MeshBasicMaterial({ color: 0x4fd18b, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false }));
  sunHZ.geometry.rotateX(-Math.PI / 2); sunHZ.position.copy(sunPos); scene.add(sunHZ);
  EXO.forEach((sy, si) => {
    const pos = sunPos.clone().add(radecToScene(sy.ra, sy.dec, sy.ly * LY));
    let host = sy.host ? bodies.find(b => b.type === 'star3d' && b.star.name === sy.host) : null;
    if (!host) host = bodies.find(b => b.type === 'star3d' && b.node.position.distanceTo(pos) < sy.ly * LY * 0.03);
    if (!host) {
      const T = sy.sT || (/^M/.test(sy.sp) ? 3200 : /^K/.test(sy.sp) ? 4500 : /^G/.test(sy.sp) ? 5700 : /^F/.test(sy.sp) ? 6500 : 4000);
      const Rs = sy.sR || (sy.sM ? Math.pow(sy.sM, 0.85) : 0.5), L = Rs * Rs * Math.pow(T / 5772, 4);
      const nice = (sy.alt || []).find(x => /'s [Ss]tar$/.test(x));
      host = addBody('sx' + si, 'star3d', Rs * 695700, pos, { color: tempColor(T), minPx: 2.5, data: { star: { name: nice ? nice.replace(/ star$/, ' Star') : sy.name, ly: sy.ly, mag: sy.mag, spect: sy.sp, con: '', L, Rsun: Rs, Teff: T } } });
      starMats.push(host.mesh.material); addHalo(host, tempColor(T));
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
      host.node.add(host.glow = new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTex, color: tempColor(T), size: 14, sizeAttenuation: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending })));
    }
    host.star.alt = sy.name !== host.star.name ? sy.name : ''; host.star.alts = (sy.alt || []).filter(a => !/^(Gaia|2MASS|TYC|HIP|EPIC|KIC|KOI|SO J)/.test(a));
    host.planets = []; exoHosts.push(host);
    let sd = si * 7919 + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * Math.PI, rnd() * Math.PI, 0));
    const Ms = sy.sM || Math.max(0.08, Math.pow(host.star.L, 0.25));
    sy.pl.forEach((p, j) => {
      const aAU = p.a || (p.P ? Math.cbrt(Math.pow(p.P / 365.25, 2) * Ms) : null); if (!aAU) return;
      const Me = p.M ? p.M * 317.8 : null;
      const Re = p.R ? p.R * 11.21 : Me ? (Me < 2 ? Math.pow(Me, 0.28) : Math.min(11.5, 0.82 * Math.pow(Me, 0.59))) : 1;
      const list = Re > 2.6 ? EXO_TEX.gas : EXO_TEX.rock, tex = list[Math.floor(rnd() * list.length)];
      const ang = rnd() * 2 * Math.PI, off = new V3(aAU * AU * Math.cos(ang), 0, -aAU * AU * Math.sin(ang)).applyQuaternion(q);
      const b = addBody('ex' + si + '_' + j, 'exo', Re * 6371, host.node.position.clone().add(off), { parent: host, tex, data: { exo: { ...p, Re, Me, aAU, measuredR: !!p.R }, orbitR: aAU * AU, orbitP: p.P, sysQ: q, tint: exoTint(p.T || 278 * Math.pow(host.star.L, 0.25) / Math.sqrt(aAU)) } });
      host.planets.push(b);
    });
    // habitable zone: where a planet could keep liquid water (Sun: about 0.95 to 1.7 AU), drawn as a faint green band
    if (host.planets.length && !host.hz) {
      // Kopparapu et al. (2014) limits, which depend on the star's temperature
      const L = Math.max(host.star.L, 1e-5), x = Math.min(7200, Math.max(2600, host.star.Teff || 5780)) - 5780;
      const seff = (S, a, b, c, d) => S + a * x + b * x * x + c * x ** 3 + d * x ** 4;
      const hi = Math.sqrt(L / seff(1.107, 1.332e-4, 1.58e-8, -8.308e-12, -1.931e-15)), ho = Math.sqrt(L / seff(0.356, 6.171e-5, 1.698e-9, -3.198e-12, -5.575e-16)); host.hz = [hi, ho];
      const m = new THREE.Mesh(new THREE.RingGeometry(hi * AU, ho * AU, 160, 1), new THREE.MeshBasicMaterial({ color: 0x4fd18b, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
      m.geometry.rotateX(-Math.PI / 2); m.quaternion.copy(q); m.position.copy(host.node.position); m.visible = false; scene.add(m); hzRings.push([host, m]);
    }
  });

  // ---------- comets (JPL orbits; tails point away from the Sun and grow near it)
  const COMETS = {
    halley: ['1P/Halley', 5.5, [0.575, 0.968, 162, 59.1, 112, 2446469.974, 27700], 'eros'],
    encke: ['2P/Encke', 2.4, [0.339, 0.847, 11.3, 334, 187, 2460240.035, 1210], 'pallas'],
    churyumov: ['67P/Churyumov-Gerasimenko', 1.7, [1.24, 0.641, 7.04, 50.1, 12.8, 2457247.589, 2350], 'arrokoth'],
    halebopp: ['C/1995 O1 Hale-Bopp', 30, [0.891, 0.995, 89.3, 283, 130, 2450537.135, 863000], 'psyche'],
    swifttuttle: ['109P/Swift-Tuttle', 13, [0.96, 0.963, 113, 139, 153, 2448968.5, 48700], 'phobos'],
    wirtanen: ['46P/Wirtanen', 0.6, [1.06, 0.659, 11.7, 82.2, 356, 2458465.431, 1990], 'deimos']
  };
  const tailMat = (color, k) => new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, k: { value: k } },
    vertexShader: `#include <common>
      #include <logdepthbuf_pars_vertex>
      varying float vT; varying vec3 vN; varying vec3 vV;
      void main(){ vT = -position.y; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w;
      #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 c; uniform float k; varying float vT; varying vec3 vN; varying vec3 vV;
      void main(){
      #include <logdepthbuf_fragment>
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6), a = k * pow(1.0 - clamp(vT, 0.0, 1.0), 2.2) * edge;
        gl_FragColor = vec4(c * a, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const tailGeo = new THREE.ConeGeometry(1, 1, 32, 1, true); tailGeo.translate(0, -0.5, 0);
  const comets = [];
  for (const id in COMETS) {
    const [name, R, q, shape] = COMETS[id];
    const el = { a: q[0] / (1 - q[1]), e: q[1], I: q[2] * DEG, N: q[3] * DEG, w: q[4] * DEG, P: q[6], tp: q[5] };
    const hp = kepPos(el, jd0), pos = rel(hp);
    const b = addBody(id, 'comet', R, pos, { shape, tex: 'gen/' + shape + '.jpg', minPx: 3, data: { normal: 'gen/' + shape + '_n.jpg', tint: 0x9a9a9a, el, orbitP: el.P, cname: name } });
    b.mesh.material.color.set(0x7a7a7a);
    const r = Math.hypot(...hp) / AU, act = r < 6 ? Math.min(1, Math.pow(2.2 / r, 2)) : 0; b.activity = act; b.rSun = r;
    if (act > 0.02) {
      const anti = pos.clone().sub(sunPos).normalize(), vel = rel(kepPos(el, jd0 + 1)).sub(pos).normalize();
      const L = 2.5e7 * Math.min(4, Math.pow(1.6 / r, 2)), tails = new THREE.Group(); tails.position.copy(pos); scene.add(tails);
      const ion = new THREE.Mesh(tailGeo, tailMat(0x7fb8ff, 0.4 * act)); ion.scale.set(L * 0.04, L * 1.2, L * 0.04); ion.quaternion.setFromUnitVectors(new V3(0, -1, 0), anti); tails.add(ion);
      const dustDir = anti.clone().multiplyScalar(0.85).add(vel.clone().multiplyScalar(-0.3)).normalize();
      const dust = new THREE.Mesh(tailGeo, tailMat(0xfff0d6, 0.28 * act)); dust.scale.set(L * 0.12, L * 0.8, L * 0.12); dust.quaternion.setFromUnitVectors(new V3(0, -1, 0), dustDir); tails.add(dust);
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
      b.node.add(new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTex, color: 0xd8ecff, size: 20 + 60 * act, sizeAttenuation: false, depthWrite: false, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending })));
      b.tails = tails;
    }
    comets.push(b);
  }

  // ---------- spacecraft far from Earth (distances late 2026, directions as seen from Earth)
  const PROBES = {
    voyager1: ['Voyager 1', 173.2, 258.3, 12.0, 1977, 16.9], voyager2: ['Voyager 2', 145.2, 301.5, -60.0, 1977, 15.3],
    pioneer10: ['Pioneer 10', 142.9, 79.8, 26.1, 1972, 11.9], pioneer11: ['Pioneer 11', 120.2, 282.8, -8.6, 1973, 11.1],
    newhorizons: ['New Horizons', 66.8, 289.5, -20.4, 2006, 13.6]
  };
  function probeMesh() {
    const g = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0xd8d4c8, metalness: 0.6, roughness: 0.4 }), gold = new THREE.MeshStandardMaterial({ color: 0xc9a14a, metalness: 0.8, roughness: 0.35 });
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 8, 0, Math.PI * 2, 0, 0.5), metal); dish.scale.set(1, 0.6, 1); dish.rotation.x = Math.PI; g.add(dish);
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.45, 10), gold); bus.position.y = -0.55; g.add(bus);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.2, 6), metal); boom.rotation.z = Math.PI / 2; boom.position.set(1.4, -0.55, 0); g.add(boom);
    const rtg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8), metal); rtg.rotation.z = Math.PI / 2; rtg.position.set(-1.1, -0.6, 0); g.add(rtg);
    return g;
  }
  const probes = [];
  for (const id in PROBES) {
    const [name, au, ra, dec, year, v] = PROBES[id];
    const b = addBody(id, 'probe', 0.0019, sunPos.clone().add(radecToScene(ra, dec, au * AU)), { minPx: 3, data: { pname: name, au, year, v } });
    b.tilt.remove(b.mesh); b.mesh = probeMesh(); b.tilt.add(b.mesh); b.mesh.lookAt(sunPos); probes.push(b);
  }
  {
    const anti = earth.node.position.clone().sub(sunPos).normalize();
    const b = addBody('jwst', 'probe', 0.0105, earth.node.position.clone().add(anti.multiplyScalar(1.5e6)).add(new V3(0, 3e5, 0)), { minPx: 3, data: { pname: 'James Webb Space Telescope', au: null, year: 2021 } });
    b.tilt.remove(b.mesh);
    const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: 0xe0b44a, metalness: 0.9, roughness: 0.25 }), shield = new THREE.MeshStandardMaterial({ color: 0xc8b6d8, metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide });
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = i < 6 ? 0.2 : 0.45, hx = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 6), gold); hx.rotation.x = Math.PI / 2; hx.position.set(Math.cos(a) * r * (i < 6 ? 1 : 1.05), Math.sin(a) * r + 0.3, 0.2); g.add(hx); }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.0, 1, 1), shield); sh.rotation.x = -Math.PI / 2; sh.position.y = -0.35; g.add(sh);
    b.mesh = g; b.tilt.add(g); probes.push(b);
  }

  // ---------- deep sky: galaxies, nebulae and clusters (painted sprites at their real place and size)
  function dsoTex(kind, seed, o = {}) {
    const c = document.createElement('canvas'); c.width = c.height = kind === 'spiral' ? 512 : 256; const g = c.getContext('2d'); let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.globalCompositeOperation = 'lighter';
    const blob = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    if (kind === 'spiral') {
      // painted in layers at 512 px, then softened: smooth disc, glowing core, blue arms with pink star-forming knots, dark dust lanes
      const S = 512, cc = document.createElement('canvas'); cc.width = cc.height = S; const q = cc.getContext('2d'); q.globalCompositeOperation = 'lighter';
      const bl = (x, y, r, col, a) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); };
      q.translate(256, 256); q.rotate(o.rot ?? -0.6); q.scale(1, o.incl ?? 0.36); q.translate(-256, -256);
      const kb = o.bulge || 1; bl(256, 256, 250, '150,165,215', 0.16); bl(256, 256, 150 * kb, '235,215,190', 0.28 * kb); bl(256, 256, 70 * kb, '255,228,190', 0.6); bl(256, 256, 26 * kb, '255,246,228', 1);
      const wind = o.wind ?? 1, spread = o.spread ?? 0.55, arm = (t, k) => t * wind + k * Math.PI;
      for (let i = 0; i < 26000; i++) { const k = i & 1, t = Math.pow(rnd(), 0.75) * 5.4, a = arm(t, k) + (rnd() - 0.5) * spread * (1 + t * 0.08), rr = 18 + t * 42 + (rnd() - 0.5) * 22;
        const p = rnd(); bl(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr, p < 0.006 ? 4 : 1.2 + rnd() * 1.6, p < 0.006 ? '255,140,175' : p < 0.6 ? '185,205,255' : '255,238,214', p < 0.006 ? 0.3 : 0.085); }
      q.globalCompositeOperation = 'source-over'; q.filter = 'blur(2.5px)'; q.strokeStyle = 'rgba(20,12,8,0.38)'; q.lineCap = 'round';
      for (let k = 0; k < 2; k++) for (let w = 0; w < 3; w++) { q.lineWidth = 7 - w * 2; q.beginPath(); for (let t = 0.6; t < 5.2; t += 0.05) { const a = arm(t, k) - 0.32 + w * 0.05, rr = 18 + t * 42 - 6; const x = 256 + Math.cos(a) * rr, y = 256 + Math.sin(a) * rr; t < 0.65 ? q.moveTo(x, y) : q.lineTo(x, y); } q.stroke(); }
      if (o.bar) { q.globalCompositeOperation = 'lighter'; for (let k = -70; k <= 70; k += 4) bl(256 + k, 256 + k * 0.35, 22, '255,225,180', 0.12); q.globalCompositeOperation = 'source-over'; }
      if (o.comp) { q.globalCompositeOperation = 'lighter'; q.filter = 'blur(1.5px)'; const a = arm(4.7, 0) + 0.25, rr = 18 + 4.7 * 42; const x = 256 + Math.cos(a) * rr, y = 256 + Math.sin(a) * rr; bl(x, y, 46, '235,215,185', 0.4); bl(x, y, 14, '255,240,215', 0.9); q.globalCompositeOperation = 'source-over'; }
      if (o.lane) { q.filter = 'blur(4px)'; q.strokeStyle = 'rgba(12,7,4,0.85)'; q.lineWidth = 22; q.beginPath(); q.arc(256, 256, 190, 0, 6.29); q.stroke(); }
      q.filter = 'none';
      g.globalCompositeOperation = 'source-over'; g.filter = 'blur(0.6px)'; g.drawImage(cc, 0, 0, 512, 512); g.filter = 'none';
    } else if (kind === 'irregular') {
      for (let i = 0; i < 900; i++) { const x = 128 + (rnd() - 0.5) * 170 * rnd(), y = 128 + (rnd() - 0.5) * 110 * rnd(); blob(x, y, 3 + rnd() * 8, rnd() < 0.2 ? '255,170,200' : '200,215,255', 0.12); }
    } else if (kind === 'nebula' || kind === 'remnant') {
      const cols = kind === 'remnant' ? ['255,150,90', '120,190,255', '255,230,200'] : ['255,110,140', '120,200,255', '255,200,140', '170,120,255'];
      for (let i = 0; i < 260; i++) { const ang = rnd() * 6.28, rr = Math.pow(rnd(), 0.7) * 95; blob(128 + Math.cos(ang) * rr, 128 + Math.sin(ang) * rr * 0.8, 10 + rnd() * 28, cols[i % cols.length], 0.06); }
      for (let i = 0; i < 60; i++) blob(128 + (rnd() - 0.5) * 120, 128 + (rnd() - 0.5) * 120, 1.5, '255,255,255', 0.8);
    } else if (kind === 'cluster') {
      blob(128, 128, 110, '120,160,255', 0.12);
      for (let i = 0; i < 14; i++) { const x = 128 + (rnd() - 0.5) * 150, y = 128 + (rnd() - 0.5) * 120; blob(x, y, 9 + rnd() * 6, '200,220,255', 0.9); blob(x, y, 2, '255,255,255', 1); }
    } else if (kind === 'globular') {
      for (let i = 0; i < 2500; i++) { const r = Math.pow(rnd(), 2.2) * 120, a = rnd() * 6.28; blob(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1.6, '255,236,200', 0.5); }
      blob(128, 128, 50, '255,230,190', 0.6);
    } else if (kind === 'planetary') {
      blob(128, 128, 60, '90,170,190', 0.28); blob(128, 128, 30, '140,210,230', 0.25);
      for (let i = 0; i < 500; i++) { const a = rnd() * 6.28, r = 50 + (rnd() - 0.5) * 16; blob(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.85, 7, '110,200,190', 0.05); }
      for (let i = 0; i < 700; i++) { const a = rnd() * 6.28, r = 74 + (rnd() - 0.5) * 26; blob(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.85, 8, rnd() < 0.7 ? '235,90,70' : '255,170,110', 0.05); }
      blob(128, 128, 4, '255,255,255', 1);
    } else if (kind === 'bh') {
      blob(128, 128, 120, '255,170,90', 0.35); blob(128, 128, 60, '255,210,150', 0.6);
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.beginPath(); g.arc(128, 128, 22, 0, 6.29); g.fill();
    }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }
  const DSO = {
    andromeda: ['Andromeda Galaxy (M31)', 'Galaxie d’Andromède (M31)', 'spiral', 2.5e6, 10.68, 41.27, 152000],
    triangulum: ['Triangulum Galaxy (M33)', 'Galaxie du Triangle (M33)', 'spiral', 2.73e6, 23.46, 30.66, 60000],
    lmc: ['Large Magellanic Cloud', 'Grand Nuage de Magellan', 'irregular', 163000, 80.89, -69.76, 32000],
    smc: ['Small Magellanic Cloud', 'Petit Nuage de Magellan', 'irregular', 200000, 13.19, -72.83, 18900],
    sgra: ['Sagittarius A* (galactic center)', 'Sagittarius A* (centre galactique)', 'bh', 26670, 266.42, -29.01, 40],
    omegacen: ['Omega Centauri', 'Oméga du Centaure', 'globular', 17090, 201.7, -47.48, 150],
    orionneb: ['Orion Nebula (M42)', 'Nébuleuse d’Orion (M42)', 'nebula', 1344, 83.82, -5.39, 24],
    eagle: ['Eagle Nebula (M16)', 'Nébuleuse de l’Aigle (M16)', 'nebula', 7000, 274.7, -13.78, 70],
    crab: ['Crab Nebula (M1)', 'Nébuleuse du Crabe (M1)', 'remnant', 6500, 83.63, 22.01, 11],
    ring: ['Ring Nebula (M57)', 'Nébuleuse de la Lyre (M57)', 'planetary', 2300, 283.4, 33.03, 1.3],
    pleiades: ['Pleiades (M45)', 'Pléiades (M45)', 'cluster', 444, 56.75, 24.12, 20],
    whirlpool: ['Whirlpool Galaxy (M51)', 'Galaxie du Tourbillon (M51)', 'spiral', 31e6, 202.47, 47.2, 76000],
    sombrero: ['Sombrero Galaxy (M104)', 'Galaxie du Sombrero (M104)', 'spiral', 28e6, 190.0, -11.62, 50000],
    lagoon: ['Lagoon Nebula (M8)', 'Nébuleuse de la Lagune (M8)', 'nebula', 4000, 270.92, -24.38, 110],
    carina: ['Carina Nebula', 'Nébuleuse de la Carène', 'nebula', 7600, 161.27, -59.87, 300],
    helix: ['Helix Nebula', 'Nébuleuse de l’Hélice', 'planetary', 650, 337.41, -20.84, 2.5],
    dumbbell: ['Dumbbell Nebula (M27)', 'Nébuleuse de l’Haltère (M27)', 'planetary', 1360, 299.9, 22.72, 2.9],
    hercules: ['Hercules Cluster (M13)', 'Amas d’Hercule (M13)', 'globular', 22200, 250.42, 36.46, 145]
  };
  const DSO_LOOK = { triangulum: { rot: 0.5, incl: 0.62, wind: 1.25, spread: 1.1 }, whirlpool: { rot: 0.2, incl: 0.86, wind: 1.15, spread: 0.45, comp: true }, sombrero: { rot: -0.08, incl: 0.17, bulge: 1.9, lane: true, spread: 0.3 } };
  const dsos = [];
  Object.keys(DSO).forEach((id, i) => {
    const [en, fr, kind, ly, ra, dec, size] = DSO[id];
    const b = addBody(id, 'dso', size * LY / 2, sunPos.clone().add(radecToScene(ra, dec, ly * LY)), { minPx: 7, data: { dname: [en, fr], kind, ly, sizeLy: size } });
    b.tilt.remove(b.mesh);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dsoTex(kind, 101 + i * 37, DSO_LOOK[id] || {}), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: kind === 'bh' ? 1 : 0.9 }));
    sp.scale.set(2, 2, 1); b.mesh = sp; b.tilt.add(sp); dsos.push(b);
  });
  // our own galaxy, seen from outside: a flat painted disc in the true galactic plane, centred on Sagittarius A*
  const milky = (() => {
    const b = addBody('milkyway', 'dso', 50000 * LY, byId.sgra.node.position.clone(), { minPx: 7, data: { dname: ['Milky Way (our galaxy)', 'Voie lactée (notre galaxie)'], kind: 'barred', ly: 26670, sizeLy: 100000 } });
    b.tilt.remove(b.mesh);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: dsoTex('spiral', 4242, { incl: 1, rot: 0.3, wind: 0.95, spread: 0.75, bar: true }), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, opacity: 0 }));
    m.quaternion.setFromUnitVectors(new V3(0, 0, 1), radecToScene(192.859, 27.128).normalize());
    b.mesh = m; b.tilt.add(m); dsos.push(b); return b;
  })();

  // atmospheres (glowing rim, brighter on the day side), solar corona, faint rings of Uranus and Neptune
  function addAtmo(b, color, scale, power, k) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { c: { value: new THREE.Color(color) }, sunPos: { value: light.position }, p: { value: power }, k: { value: k } },
      vertexShader: `#include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vN; varying vec3 vW;
        void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
        #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `#include <common>
        #include <logdepthbuf_pars_fragment>
        uniform vec3 c; uniform vec3 sunPos; uniform float p; uniform float k; varying vec3 vN; varying vec3 vW;
        void main(){
        #include <logdepthbuf_fragment>
          vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
          float rim = pow(1.0 - max(dot(N, V), 0.0), p), lit = clamp(dot(N, normalize(sunPos - vW)) * 0.9 + 0.3, 0.0, 1.0);
          float a = rim * lit * k; gl_FragColor = vec4(c * a, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const m = new THREE.Mesh(sphereGeo, mat); m.scale.setScalar(scale); b.tilt.add(m);
  }
  addAtmo(earth, 0x6fb0ff, 1.035, 2.2, 1.6); addAtmo(byId.venus, 0xf6dca6, 1.03, 2.4, 1.2); addAtmo(byId.mars, 0xe0a070, 1.02, 3, 0.6);
  addAtmo(byId.jupiter, 0xe6d2b0, 1.015, 3, 0.5); addAtmo(byId.saturn, 0xeedcb0, 1.015, 3, 0.5); addAtmo(byId.uranus, 0xa8ecf2, 1.02, 2.5, 0.9);
  addAtmo(byId.neptune, 0x7aa8ff, 1.02, 2.5, 0.9); addAtmo(byId.titan, 0xe8a850, 1.06, 2, 1.4);
  {
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
    var sunCorona = new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTex, size: 240, sizeAttenuation: false, depthWrite: false, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending }));
    sun.node.add(sunCorona);
    for (const [id, a, bb, op, col] of [['uranus', 1.64, 2.0, 0.28, 0x9a9a9a], ['neptune', 1.69, 2.54, 0.12, 0x8a8a90]]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(a, bb, 160, 1), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; byId[id].tilt.add(ring);
    }
  }

  // the asteroid of the day: generic boulder at its real size (its true shape is unknown)
  const astR = AST.Dkm / 2;
  const ast = addBody('ast', 'asteroid', astR, new V3(0, 0, 0), { minPx: 3, shape: 'rock', tex: 'gen/rock.jpg', data: { normal: 'gen/rock_n.jpg', nscale: 1.4 } });
  // the other asteroids of this fortnight's flybys: real distance from Earth now, size from brightness;
  // NASA's list gives no direction, so each one gets a fixed made-up direction around Earth
  const flybys = [];
  ROWS.forEach((r, i) => {
    if (r[0] === AST.des) return;
    let h = 0; for (const ch of r[0]) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const u = (h % 1000) / 1000, v = ((h >>> 10) % 1000) / 1000, th = u * 2 * Math.PI, z = v * 2 - 1, q = Math.sqrt(1 - z * z);
    const dir = new V3(q * Math.cos(th), z * 0.5, q * Math.sin(th)).normalize(), dkm = distNow(r, jd0);
    const b = addBody('fb' + i, 'flyby', diamKm(r[4], 0.14) / 2, earth.node.position.clone().add(dir.multiplyScalar(dkm)), { minPx: 3, shape: ['rock', 'bennu', 'itokawa', 'eros', 'ryugu', 'deimos', 'didymos'][i % 7], tex: 'gen/rock.jpg', data: { normal: 'gen/rock_n.jpg', nscale: 1.4, row: r, fname: r[0], tint: [0xc8bfb2, 0xa89c8c, 0x8f877d, 0xb5a58f][i % 4] } });
    b.tilt.rotation.set(u * 6, v * 6, (u + v) * 3); flybys.push(b);
  });

  // tidally locked moons always show the same face to their planet: turn each one so its near side (+X, map centre) faces it
  for (const b of bodies) if (b.type === 'moon' && b.parent) {
    const X = b.parent.node.position.clone().sub(b.node.position).normalize(), Y = new V3(0, 1, 0).addScaledVector(X, -X.y).normalize(), Z = new V3().crossVectors(X, Y);
    b.tilt.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  }
  // ---------- orbits (each selectable object keeps its own line, highlighted when selected)
  const orbitGroup = new THREE.Group(); scene.add(orbitGroup);
  const orbitMat = new THREE.LineBasicMaterial({ color: 0x7d8aa6, transparent: true, opacity: 0.24, depthWrite: false });
  const dwarfOrbitMat = new THREE.LineBasicMaterial({ color: 0x7d8aa6, transparent: true, opacity: 0.11, depthWrite: false });
  const orbitHi = new THREE.LineBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.85, depthWrite: false });
  const addOrbit = (b, pts, kind, mat = orbitMat, origin = null) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat); if (origin) l.position.copy(origin); l.userData = { b, kind, base: mat }; orbitGroup.add(l); b.orbit = l; return l; };
  for (const id of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) {
    const el = elements(id, (jd0 - J2000) / 36525), pts = [];
    for (let i = 0; i <= 720; i++) pts.push(rel(orbitPoint(el, i / 720 * 2 * Math.PI)));
    addOrbit(byId[id], pts, 'major', id === 'earth' ? new THREE.LineBasicMaterial({ color: 0x5f9bff, transparent: true, opacity: 0.45 }) : orbitMat);
  }
  for (const b of comets) { const pts = []; for (let i = 0; i <= 1440; i++) pts.push(rel(orbitPoint(b.el, i / 1440 * 2 * Math.PI))); addOrbit(b, pts, 'minor'); }
  for (const id in KEP) {
    const el = byId[id].el, pts = [];
    for (let i = 0; i <= 720; i++) pts.push(rel(orbitPoint(el, i / 720 * 2 * Math.PI)));
    addOrbit(byId[id], pts, KEP[id][0] === 'dwarf' ? 'major' : 'minor', KEP[id][0] === 'dwarf' ? dwarfOrbitMat : undefined);
  }
  {
    const pts = [], mr = Math.hypot(...moonGeo(jd0));
    for (let i = 0; i <= 256; i++) { const a = i / 256 * 2 * Math.PI; pts.push(rel(add(earthH, [mr * Math.cos(a), mr * Math.sin(a), 0]))); }
    addOrbit(byId.moon, pts, 'moon');
    for (const [id, par, , r] of MOONS) {
      const mp = [];
      for (let i = 0; i <= 160; i++) mp.push(moonOffset(par, r, i / 160 * 2 * Math.PI));
      addOrbit(byId[id], mp, 'moon', orbitMat, byId[par].node.position);
    }
    for (const b of bodies) if (b.type === 'exo') {
      const mp = [];
      for (let i = 0; i <= 160; i++) { const a = i / 160 * 2 * Math.PI; mp.push(new V3(b.orbitR * Math.cos(a), 0, -b.orbitR * Math.sin(a)).applyQuaternion(b.sysQ)); }
      addOrbit(b, mp, 'moon', orbitMat, b.parent.node.position);
    }
    const tp = [];
    for (let i = -60; i <= 60; i++) tp.push(rel(add(earthH, geoAst(AST.jdCA + i / 12))));
    const trajMat = new THREE.LineDashedMaterial({ color: 0xffb547, dashSize: 6000, gapSize: 9000, transparent: true, opacity: 0.8 });
    const tl = addOrbit(ast, tp, 'traj', trajMat); tl.computeLineDistances();
  }

  // ---------- labels
  for (const b of bodies) { const el = document.createElement('div'); el.className = 'label' + (b.type === 'asteroid' ? ' hot' : b.type === 'star3d' ? ' s3' : ''); ui.labels.appendChild(el); b.label = el; }
  // names are clickable: a far object can be a single pixel, its name is a much bigger target
  for (const b of bodies) { b.label.classList.add('pick'); b.label.addEventListener('click', e => { e.stopPropagation(); b === ast ? backToAsteroid() : goTo(b); }); }
  ui.earthTag.classList.add('pick'); ui.earthTag.addEventListener('click', () => goTo(earth));
  for (const l of skyLabels) if (l.kind === 'star') { l.el.classList.add('pick'); l.el.addEventListener('click', () => { const b = bodies.find(x => x.type === 'star3d' && x.star.name === l.names[0]); b ? goTo(b) : null; }); }
  const PRIORITY = { flyby: 4, asteroid: 0, star: 1, planet: 2, dwarf: 3, comet: 3, probe: 3, minor: 4, kbo: 4, moon: 5, exo: 5, dso: 5, star3d: 6 };
  const ordered = bodies.slice().sort((a, b) => PRIORITY[a.type] - PRIORITY[b.type]);
  const nameOf = b => b.type === 'asteroid' ? AST.des : b.type === 'flyby' ? b.fname : b.type === 'star3d' ? b.star.name : b.type === 'exo' ? b.exo.n : b.type === 'comet' ? b.cname : b.type === 'probe' ? b.pname : b.type === 'dso' ? b.dname[lang === 'fr' ? 1 : 0] : NAMES[b.id][lang === 'fr' ? 1 : 0];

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
  const CEL_N = radecToScene(0, 90); // celestial north pole
  // Aim the camera from a direction only. camera.lookAt(position + dir) breaks far from the Sun: at 1e15 km a
  // double can no longer hold "position + 1", so the view snapped in steps and the mouse could not turn it smoothly.
  const _aimM = new THREE.Matrix4(), _O = new V3();
  function aim(dir, up) { camera.up.copy(up); _aimM.lookAt(_O, dir, up); camera.quaternion.setFromRotationMatrix(_aimM); }
  function nearestBody() {
    let best = null, bd = Infinity;
    for (const b of bodies) { if (b.type === 'dso') continue; const d = camera.position.distanceTo(b.node.position) - b.R; if (d < bd) { bd = d; best = b; } } // galaxies and nebulae are too big and diffuse to set the travel speed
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
    const speed = Math.min(Math.max(nb.d, 0.01) * (1.5 + (free.hold || 0) * 1.2) * boost, 1e17);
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
    if (free.look) {
      const h = free.look, x = Math.min(1, (performance.now() - h.t0) / h.dur), k = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      free.fwd.copy(h.f0).lerp(h.f1, k).normalize(); camera.fov = h.fov0 + (h.fov1 - h.fov0) * k; camera.updateProjectionMatrix(); if (x >= 1) free.look = null;
    }
    if (free.hop) {
      const h = free.hop, x = Math.min(1, (performance.now() - h.t0) / h.dur), k = 1 - Math.pow(1 - x, 3);
      camera.position.copy(h.from).lerp(h.to, k); free.fwd.copy(h.f0).lerp(h.f1, k).normalize(); if (x >= 1) free.hop = null;
    }
    for (const b of bodies) { // never go inside an object (galaxies and nebulae are clouds you can fly through)
      if (b.type === 'dso') continue;
      const d = camera.position.distanceTo(b.node.position), min = b.R * 1.002 + (b === ast ? EYE : 0.002);
      if (d < min) camera.position.sub(b.node.position).setLength(min).add(b.node.position);
    }
    aim(free.fwd, free.up);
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
  function fly(to, dur, done) { const from = currentPose(); controls.enabled = false; mode = 'flight'; flight = { from, to, el: 0, last: performance.now(), fast: false, dur, done, zoomIn: to.d < from.d }; }
  const _fT = new V3(), _fU = new V3(), _fQ = new THREE.Quaternion(), _fQ2 = new THREE.Quaternion();
  function stepFlight(now) {
    { const f = flight; f.el += (now - f.last) * (f.fast ? 6 : 1); f.last = now; }
    const f = flight, x = Math.min(1, f.el / f.dur), k = ease(x), kt = f.zoomIn ? 1 - Math.pow(1 - k, 3) : k * k * k;
    const T = _fT.copy(f.from.T).lerp(f.to.T, kt), d = Math.exp(Math.log(f.from.d) + (Math.log(f.to.d) - Math.log(f.from.d)) * k);
    const q = _fQ.setFromUnitVectors(f.from.u, f.to.u), u = _fU.copy(f.from.u).applyQuaternion(_fQ2.identity().slerp(q, k));
    camera.position.copy(T).add(u.multiplyScalar(d)); camera.up.copy(f.from.up).lerp(f.to.up, k).normalize();
    camera.fov = f.from.fov + (f.to.fov - f.from.fov) * k; camera.updateProjectionMatrix(); aim(tmp.copy(u).negate(), camera.up);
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
    if (!b.loaded && b.tex) loadBody(b); for (const k of b.kids || []) if (!k.loaded && k.tex) loadBody(k); // textures load during the flight, not on arrival
    const from = currentPose();
    let u;
    if (b === earth) u = sunPos.clone().sub(b.node.position).normalize().multiplyScalar(0.7).add(ECL_UP.clone().multiplyScalar(0.3)).normalize();
    else { // stand on the far side of the object, so Earth shows up in the frame, a little to the left
      const u0 = b.node.position.clone().sub(earth.node.position).normalize();
      const side = new V3().crossVectors(u0, ECL_UP); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize();
      const portrait = ui.stage.clientWidth < ui.stage.clientHeight, ang = (portrait ? 12 : 21) * DEG;
      const cand = s => u0.clone().applyAxisAngle(side, 0.12).applyAxisAngle(ECL_UP, s * ang).normalize();
      const test = s => { const uu = cand(s), fwd = uu.clone().negate(), right = new V3().crossVectors(fwd, ECL_UP).normalize(); return u0.clone().negate().dot(right); };
      u = cand(test(1) < 0 ? 1 : -1);
      // seen from behind, the object would show mostly its night side: swing toward the Sun while Earth stays in the frame
      const toSun = sunPos.clone().sub(b.node.position), far = toSun.length() > 1.5e10; toSun.normalize();
      if (!far && u.dot(toSun) < 0.3) {
        const maxA = (portrait ? 16 : 30) * DEG, axis = new V3().crossVectors(u, toSun);
        if (axis.lengthSq() > 1e-8) {
          axis.normalize(); const full = Math.min(maxA, u.angleTo(toSun)), d0 = arrivalDist(b), aspect = ui.stage.clientWidth / Math.max(1, stageH());
          const halfH = Math.atan(Math.tan(22.5 * DEG) * aspect);
          const earthOk = uu => { // Earth must stay in the left part of the picture (the card covers the right)
            const cam = b.node.position.clone().addScaledVector(uu, d0), fwd = uu.clone().negate(), right = new V3().crossVectors(fwd, ECL_UP).normalize(), up = new V3().crossVectors(right, fwd);
            const e = earth.node.position.clone().sub(cam).normalize(); if (e.dot(fwd) <= 0) return false;
            const h = Math.atan2(e.dot(right), e.dot(fwd)), v = Math.atan2(e.dot(up), e.dot(fwd));
            return h < (portrait ? halfH * 0.8 : 0) && h > -halfH * 0.9 && Math.abs(v) < 20 * DEG;
          };
          for (const f of [1, 0.75, 0.5, 0.25]) { const uu = u.clone().applyAxisAngle(axis, full * f).normalize(); if (earthOk(uu)) { u = uu; break; } }
        }
      }
    }
    fly({ T: b.node.position.clone(), u, d: arrivalDist(b), up: ECL_UP.clone(), fov: 45 }, 3400, () => enterOrbit(b, true));
    refreshUI();
  }
  // scrolling out past the widest view lifts you off the asteroid: you keep looking at it and can zoom out freely
  let wheelOut = 0;
  function liftOff() {
    const p = ast.node.position, back = camera.position.clone().sub(p); if (back.lengthSq() < 1e-18) back.copy(surf.n);
    camera.position.copy(p).add(back.normalize().multiplyScalar(Math.max(astR * 6, 0.006)).add(surf.n.clone().multiplyScalar(astR * 2)));
    camera.fov = 50; camera.updateProjectionMatrix(); enterOrbit(ast, false);
  }
  function enterOrbit(b, withCard) {
    mode = 'orbit'; focus = b;
    controls.target.copy(b.node.position); camera.up.copy(ECL_UP);
    controls.minDistance = b === ast ? Math.max(astR * 1.6, 0.003) : b.R * 1.3; controls.maxDistance = 1e21;
    controls.enabled = true; controls.update(); refreshUI();
    if (withCard) openCard(b);
  }

  // ---------- input
  const pointers = new Map(); let downAt = null, pinch0 = null, lastTap = null;
  const look = { dx: 0, dy: 0 }; // pointer moves are buffered and applied smoothly once per frame
  function applyLook(dt) {
    if (Math.abs(look.dx) < 0.01 && Math.abs(look.dy) < 0.01) { look.dx = look.dy = 0; return; }
    const f = 1 - Math.exp(-dt * 28), ax = look.dx * f, ay = look.dy * f; look.dx -= ax; look.dy -= ay;
    if (mode === 'surface') { const k = surf.fov * DEG / stageH(); surf.yaw += ax * k; surf.pitch = Math.max(-1.55, Math.min(1.55, surf.pitch + ay * k)); }
    else if (mode === 'free') freeLook(ax, ay);
    else { look.dx = look.dy = 0; }
  }
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => {
    if (flight) { flight.fast = true; return; }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), fov: surf.fov }; }
    if (mode === 'surface' || mode === 'free') cv.setPointerCapture(e.pointerId);
  });
  // desktop: hovering an object shows its name, even when its label is hidden
  let tipT = 0;
  cv.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons || coarse) return;
    const now = performance.now(); if (now - tipT < 90) return; tipT = now;
    const tip = $('#tip'); const b = mode === 'flight' ? null : pickAt(e.clientX, e.clientY);
    if (!b) { tip.hidden = true; cv.style.cursor = ''; return; }
    tip.textContent = nameOf(b) + (b === earth ? '' : ' · ' + (b.type === 'star3d' || b.type === 'dso' || b.type === 'exo' ? t('lyv', { x: nf((b.star ? b.star.ly : b.ly || (b.parent && b.parent.star ? b.parent.star.ly : 0)), 0) }) : fmtKm(b.node.position.distanceTo(earth.node.position)))); tip.hidden = false; tip.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 12}px)`; cv.style.cursor = 'pointer';
  });
  cv.addEventListener('pointerleave', () => { $('#tip').hidden = true; });
  cv.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (mode === 'surface') {
      if (pointers.size === 1) { look.dx += dx; look.dy += dy; }
      else if (pointers.size === 2 && pinch0) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pointers.values()]; const want = pinch0.fov * pinch0.d / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)); if (want > 125) { pinch0 = null; pointers.clear(); liftOff(); } else surf.fov = Math.max(0.5, Math.min(80, want)); }
    } else if (mode === 'free') {
      if (pointers.size === 1) { look.dx += dx; look.dy += dy; }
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
  cv.addEventListener('pointerup', e => { if (scrollY < 40) setEngaged(true); up(e); }); cv.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); pinch0 = null; downAt = null; });
  const onWheel = e => {
    if (mode === 'surface') {
      e.preventDefault();
      if (surf.fov >= 79.5 && e.deltaY > 0) { wheelOut += e.deltaY; if (wheelOut > 150) { wheelOut = 0; liftOff(); } return; }
      wheelOut = 0; surf.fov = Math.max(0.5, Math.min(80, surf.fov * Math.exp(e.deltaY * 0.0022)));
    }
    else if (mode === 'free') { e.preventDefault(); camera.position.addScaledVector(free.fwd, -Math.sign(e.deltaY) * Math.min(1.5, Math.abs(e.deltaY) / 100) * 0.5 * nearestBody().d); }
    else if (mode === 'orbit') { // our own zoom (same speed everywhere, also over a card that cannot scroll further)
      e.preventDefault(); const off = camera.position.clone().sub(controls.target), k = Math.pow(0.95, -Math.sign(e.deltaY) * controls.zoomSpeed * Math.min(3, Math.abs(e.deltaY) / 60));
      off.setLength(Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length() * k))); camera.position.copy(controls.target).add(off);
    }
  };
  cv.addEventListener('wheel', e => { e.stopImmediatePropagation(); if (engaged || e.ctrlKey) onWheel(e); }, { passive: false, capture: true });
  ui.labels.addEventListener('wheel', e => { if (engaged || e.ctrlKey) onWheel(e); }, { passive: false }); // the wheel also works over a clickable name
  ui.card.addEventListener('wheel', e => { // the card scrolls first; at its top or bottom the wheel moves the 3D view
    const c = ui.card, atTop = c.scrollTop <= 0, atEnd = c.scrollTop + c.clientHeight >= c.scrollHeight - 1;
    if ((e.deltaY < 0 && atTop) || (e.deltaY > 0 && atEnd)) onWheel(e);
  }, { passive: false });
  const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyC', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { closeCard(); ui.menu.hidden = true; ui.disp.hidden = true; return; }
    if (!MOVE_KEYS.has(e.code) || mode === 'flight') return;
    if (e.code === 'Space' && e.target.closest && e.target.closest('button, a')) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (!e.code.startsWith('Shift')) { enterFree(); setEngaged(true); }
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

  let uiT = 0, uiRects = [], camFwd = new V3(), pillRect = null, heroRect = null, pendingCon = null, frameRect = null, rectDirty = true, farFromSun = false, lastAct = performance.now(), idleN = 0;
  for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(ev, () => lastAct = performance.now(), { capture: true, passive: true });
  addEventListener('resize', () => rectDirty = true); addEventListener('scroll', () => rectDirty = true, true);
  try { new ResizeObserver(() => rectDirty = true).observe(cv); } catch (e) {}
  const _pv = new V3(), SOLAR_T = new Set(['planet', 'moon', 'dwarf', 'minor', 'kbo', 'asteroid', 'flyby', 'comet', 'probe']);
  function screenOf(b) {
    const r = frameRect || cv.getBoundingClientRect();
    if (_pv.copy(b.node.position).sub(camera.position).dot(camFwd) <= 0) return null; // behind the camera
    const v = _pv.copy(b.node.position).project(camera);
    if (v.z > 1 || v.z < -1) return null;
    const dist = camera.position.distanceTo(b.node.position), q = Math.min(b.node.scale.x / dist, 0.995), rad = q / Math.sqrt(1 - q * q) / Math.tan(camera.fov * DEG / 2) * (r.height / 2);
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
  let last = performance.now(), hudT = 0, viewShift = 0;
  // adaptive quality: lowers the rendering resolution when frames take too long, raises it back when there is room
  const dprMax = Math.min(window.devicePixelRatio || 1, 2), steps = [dprMax, Math.min(dprMax, 1.5), 1, 0.8, 0.65].filter((v, i, a) => a.indexOf(v) === i);
  let qi = 0; { const px = (ui.stage.clientWidth || innerWidth) * (ui.stage.clientHeight || innerHeight); while (qi < steps.length - 1 && px * steps[qi] * steps[qi] > 3.7e6) qi++; }
  renderer.setPixelRatio(steps[qi]); starPR.value = steps[qi];
  let suggested = false, slowSince = 0; try { suggested = localStorage.getItem('ca-slow-asked') === '1'; } catch (e) {}
  function showFastToast() { // the device struggles even at low resolution: offer the lighter mode once
    const el = $('#toast'); if (!el) return;
    el.innerHTML = `<span>${esc(t('slowMsg'))}</span><button class="btn" id="toastYes">${esc(t('slowYes'))}</button><button class="x" id="toastNo" aria-label="${esc(t('close'))}">×</button>`;
    el.hidden = false;
    $('#toastYes').onclick = () => { fastMode = true; try { localStorage.setItem('ca-fast', '1'); } catch (e) {} applyQuality(); refreshUI(); el.hidden = true; };
    $('#toastNo').onclick = () => { el.hidden = true; };
    setTimeout(() => { el.hidden = true; }, 9000); try { localStorage.setItem('ca-slow-asked', '1'); } catch (e) {}
  }
  function applyQuality() { const pr = fastMode ? Math.min(0.75, steps[steps.length - 1] + 0.1) : steps[qi]; renderer.setPixelRatio(pr); starPR.value = pr; resize(); }
  if (fastMode) applyQuality();
  let fAvg = 16, qT = performance.now() + 2500, lastF = performance.now();
  function adapt(now) {
    const fd = now - lastF; lastF = now; if (fd < 200) fAvg = fAvg * 0.92 + fd * 0.08;
    if (!fastMode && !suggested && qi === steps.length - 1 && fAvg > 34) { if (!slowSince) slowSince = now; else if (now - slowSince > 5000) { suggested = true; showFastToast(); } } else slowSince = 0;
    if (now < qT || fastMode) return;
    if (fAvg > 21 && qi < steps.length - 1) { qi++; renderer.setPixelRatio(steps[qi]); starPR.value = steps[qi]; resize(); qT = now + 900; }
    else if (fAvg < 13 && qi > 0) { qi--; renderer.setPixelRatio(steps[qi]); starPR.value = steps[qi]; resize(); qT = now + 4000; }
    else qT = now + 1000;
  }
  const raf = () => {
    requestAnimationFrame(raf);
    if (reading) { last = performance.now(); return; } // the visitor is reading the text under the 3D: no need to draw it
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!frameRect || rectDirty || now - uiT > 600) { // screen areas covered by buttons and texts: no 3D names there
      uiT = now; frameRect = cv.getBoundingClientRect(); heroRect = ui.hero.hidden ? null : ui.hero.getBoundingClientRect(); pillRect = ui.pill.hidden ? null : ui.pill.getBoundingClientRect(); rectDirty = false;
      uiRects = ['#controls', '#pad', '#hint', '#scale', '#hud', '#toast'].map(q => $(q)).filter(el => el && !el.hidden && el.offsetParent !== null).map(el => el.getBoundingClientRect()).filter(rc => rc.width > 0);
    }
    camFwd.set(0, 0, -1).applyQuaternion(camera.quaternion); 
    applyLook(dt);
    if (flight) stepFlight(now);
    else if (pendingCon) { const id = pendingCon; pendingCon = null; openCon(id); }
    else if (mode === 'surface') applySurface();
    else if (mode === 'free') moveFree(dt);
    else controls.update();
    const H = stageH(), radPerPx = camera.fov * DEG / H;
    farFromSun = camera.position.distanceTo(sunPos) > 3e12;
    const dSunCam = camera.position.distanceTo(sunPos);
    for (const b of bodies) {
      const dist = camera.position.distanceTo(b.node.position);
      const real = mode === 'surface' || !readable, minPx = real ? 0.9 : b.minPx;
      let r = Math.max(b.R, dist * Math.tan(minPx * radPerPx));
      if (b === ast && mode === 'surface') r = b.R;
      if (!real && b.type !== 'asteroid' && b.type !== 'star' && b.type !== 'star3d' && b.type !== 'dso' && b.type !== 'probe') r = Math.max(r, Math.min(b.R * 40, dist * Math.tan(minPx * 2.2 * radPerPx)));
      b.node.scale.setScalar(r);
      let vis = true;
      if (b.parent && b !== focus) vis = b.node.position.distanceTo(b.parent.node.position) / dist / radPerPx > Math.max(12, b.parent.node.scale.x / dist / radPerPx + 6);
      if (dSunCam > 1e14 && b !== focus && b !== cardBody && SOLAR_T.has(b.type)) vis = false; // from other stars, the planets would be invisible specks
      if (b.type === 'flyby' && b !== focus && b !== cardBody) vis = vis && camera.position.distanceTo(earth.node.position) < 4e7;
      if (b.type === 'star3d') vis = farFromSun || b === focus || b === cardBody || (conSel !== null && b.star.con === conSel);
      b.node.visible = vis;
      if (b.type === 'comet') b.mesh.visible = b === focus || r / dist / radPerPx > 5; // far away, the glowing coma stands for the comet
      if (vis && !b.loaded && b.tex && (r / dist / radPerPx > 5 || b === focus)) loadBody(b);
    }
    for (const [h, m] of hzRings) m.visible = showLabels && camera.position.distanceTo(h.node.position) < h.hz[1] * AU * 80;
    { const dS = camera.position.distanceTo(sunPos) / LY, k = Math.min(1, Math.max(0, (dS - 15000) / 45000)); milky.mesh.material.opacity = k * 0.95; milky.node.visible = k > 0 || milky === focus; }
    sunHZ.visible = showLabels && mode !== 'surface' && camera.position.distanceTo(sunPos) < 40 * AU;
    { // apparent brightness of stars from where the camera is
      const dSun = camera.position.distanceTo(sunPos), far = dSun > 1e12;
      sunGlow.size = far ? Math.max(6, Math.min(84, 40 - 5 * Math.log10(dSun / 9.46e12 + 1e-9) * 2)) : Math.max(18, Math.min(84, 84 * Math.sqrt(1.2e9 / dSun))); sunCorona.visible = !far; sunHalo.visible = !far; sun.minPx = dSun > 9.46e16 ? 3 : 7;
      if (farFromSun) for (const b of bodies) if (b.glow && b.node.visible) {
        const dpc = camera.position.distanceTo(b.node.position) / 3.0857e13, m = 4.83 - 2.5 * Math.log10(Math.max(b.star.L, 1e-6)) + 5 * Math.log10(Math.max(dpc, 1e-9)) - 5;
        b.glow.material.size = Math.max(0, Math.min(90, 26 - m * 3)); b.glow.visible = m < 8;
      }
    }
    ringU.pC.value.copy(byId.saturn.node.position); ringU.pR.value = byId.saturn.node.scale.x; ringU.sP.value.copy(light.position);
    const sel = cardBody || focus;
    for (const o of orbitGroup.children) {
      const { b, kind, base } = o.userData, isSel = b === sel && mode !== 'surface';
      o.material = isSel && kind !== 'traj' ? orbitHi : base;
      o.visible = isSel || (showLabels && mode !== 'surface' && (kind === 'major' || (kind === 'moon' && camera.position.distanceTo(b.parent.node.position) < b.parent.R * 400) || (kind === 'traj' && camera.position.length() > 30000)));
    }
    ambient.intensity = mode === 'surface' ? 0.035 : 0.28;
    if (farFromSun) { let best = sun, bd = camera.position.distanceTo(sunPos); for (const h of exoHosts) { const d = camera.position.distanceTo(h.node.position); if (d < bd) { bd = d; best = h; } } light.position.copy(best.node.position); } else light.position.copy(sunPos);
    clouds.rotation.y += 0.00004;
    skyCam.quaternion.copy(camera.quaternion); skyCam.fov = camera.fov; skyCam.aspect = camera.aspect; skyCam.updateProjectionMatrix();
    const skyFar = camera.position.distanceTo(sunPos) > 3e12;
    constGroup.visible = showConst && !skyFar; if (conHi) conHi.visible = !skyFar;
    placeLabels();
    starTime.value = (now / 1000) % 100000; earth.mesh.rotation.y = gmst(jdNow());
    if (now - scaleT > 150) { scaleT = now; updateScale(); }
    if (mode === 'free' && now - hudT > 200) { hudT = now; const nb = free.nearest || nearestBody(); ui.hud.textContent = `${t('speedNow', { v: fmtSpeed(free.speed || 0) })} · ${t('nearest', { n: nameOf(nb.b), d: fmtKm(nb.d) })}`; }
    {
      const w = frameRect.width, h = frameRect.height, target = (!ui.card.hidden && h > w) ? h * 0.22 : 0;
      viewShift += (target - viewShift) * Math.min(1, dt * 6);
      if (viewShift > 0.5) { camera.setViewOffset(w, h, 0, viewShift, w, h); skyCam.setViewOffset(w, h, 0, viewShift, w, h); } else if (camera.view && camera.view.enabled) { camera.clearViewOffset(); skyCam.clearViewOffset(); }
    }
    // when nothing moves for a while, draw 4× less often: saves battery and keeps phones cool (no throttling later)
    const idle = !flight && mode !== 'free' && now - lastAct > 2500;
    if (idle && (++idleN & 3)) { lastF = now; return; }
    renderer.clear(); renderer.render(skyScene, skyCam); renderer.clearDepth(); renderer.render(scene, camera);
    if (!idle) adapt(now); else lastF = now;
  };
  const setLab = (el, show, x, y) => {
    if (!show) { if (el._s !== 0) { el.style.display = 'none'; el._s = 0; } return; }
    if (el._s !== 1) { el.style.display = 'block'; el._s = 1; }
    const tr = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translateX(-50%)`; if (el._t !== tr) { el.style.transform = tr; el._t = tr; }
  };
  function placeLabels() {
    const placed = [], r = frameRect;
    const fits = (x, y, w) => !(y < 58 || uiRects.some(u => x + w / 2 > u.left - 4 && x - w / 2 < u.right + 4 && y + 8 > u.top - 4 && y - 8 < u.bottom + 4) || (pillRect && y > pillRect.top - 8 && y < pillRect.bottom + 8 && x + w / 2 > pillRect.left && x - w / 2 < pillRect.right) || x < -50 || x > r.width + 50 || y < -20 || y > r.height + 20 || placed.some(p => Math.abs(p[0] - x) < (w + p[2]) / 2 && Math.abs(p[1] - y) < 15));
    const scr = new Map(), bigs = [];
    for (const b of bodies) if (b.node.visible) { const s = screenOf(b); scr.set(b, s); if (s && s.rad > 6) bigs.push([b, s]); }
    const hiddenBehind = (b, s) => { for (const [o, so] of bigs) if (o !== b && so.dist < s.dist && Math.hypot(so.x - s.x, so.y - s.y) < so.rad * 1.08 + 4) return true; return false; };
    // Earth: always named, with an arrow at the screen edge when it is out of view
    {
      const v = _pv.copy(earth.node.position).project(camera), behind = v.z > 1;
      let x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height;
      const on = !behind && x > 10 && x < r.width - 10 && y > 70 && y < r.height - 70;
      if (on) { const s = scr.get(earth); const yy = y + (s ? Math.min(s.rad, 200) : 0) + 6; ui.earthTag.textContent = farFromSun ? t('sunEarth') : t('earthW'); ui.earthTag.className = s && hiddenBehind(earth, s) ? 'etag behind' : 'etag'; setLab(ui.earthTag, true, x, yy); placed.push([x, yy, 60]); }
      else {
        let dx = v.x, dy = v.y; if (behind) { dx = -dx; dy = -dy; }
        const cx = r.width / 2, cy = r.height / 2, k = Math.min((r.width / 2 - 70) / Math.max(Math.abs(dx), 1e-6), (r.height / 2 - 90) / Math.max(Math.abs(dy), 1e-6));
        x = cx + dx * k; y = Math.max(pillRect ? pillRect.bottom + 18 : 84, Math.min(r.height - 150, cy - dy * k));
        const ang = Math.atan2(-dy, dx) * 180 / Math.PI;
        ui.earthTag.className = 'etag edge'; ui.earthTag.innerHTML = `<span class="arr" style="transform:rotate(${ang.toFixed(0)}deg)">➜</span>${farFromSun ? t('sunEarth') : t('earthW')}`;
        setLab(ui.earthTag, true, x, y);
      }
    }
    for (const b of ordered) {
      const el = b.label;
      if (b === earth || !showLabels || !b.node.visible || (mode === 'surface' && !(b.type === 'planet' || b.type === 'star' || b.id === 'moon')) || (conSel && b.type === 'star3d' && b.star.con !== conSel) || (b.type === 'dso' && !farFromSun && !showConst && b !== cardBody && b !== focus)) { setLab(el, false); continue; }
      const s = scr.get(b); if (!s || hiddenBehind(b, s)) { setLab(el, false); continue; }
      const x = s.x - r.left, y = s.y - r.top + Math.min(s.rad, 200) + 6, w = 64;
      if (!fits(x, y, w) || (heroRect && mode === 'surface' && s.x > heroRect.left - 30 && s.x < heroRect.right + 30 && s.y < heroRect.bottom + 10 && s.y > heroRect.top - 10)) { setLab(el, false); continue; }
      placed.push([x, y, w]); setLab(el, true, x, y);
    }
    const fwd = new V3(0, 0, -1).applyQuaternion(skyCam.quaternion);
    for (const l of skyLabels) {
      const sel = l.kind === 'con' && l.id === conSel;
      if (farFromSun || (!showConst && !sel) || (!sel && l.kind === 'con' && l.rank > 2 && camera.fov > 30) || l.dir.dot(fwd) < 0.2) { setLab(l.el, false); continue; }
      const v = _pv.copy(l.dir).project(skyCam), x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height + (l.kind === 'star' ? 10 : 0), w = l.kind === 'con' ? 90 : 60;
      if (v.z > 1 || (!sel && !fits(x, y, w))) { setLab(l.el, false); continue; }
      l.el.classList.toggle('sel', sel);
      placed.push([x, y, w]); setLab(l.el, true, x, y);
    }
  }
  function stageH() { return ui.stage.clientHeight || innerHeight; }
  function resize() { const w = ui.stage.clientWidth, h = ui.stage.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }

  // ---------- cards
  function openCard(b) { if (conSel) highlightCon(null); cardHist(b !== ast ? b.id : ''); cardBody = b; ui.card.hidden = false; renderCard(); ui.card.scrollTop = 0; ui.menu.hidden = true; ui.disp.hidden = true; }
  function openCon(id) {
    // constellations are shapes seen from Earth: if we are out among the stars, come home first
    // (we fly to Earth's neighbourhood, with Earth behind us, rather than back onto the asteroid)
    if (camera.position.distanceTo(sunPos) > 3e12 && mode !== 'flight') {
      const h0 = highlightCon(id); highlightCon(null); if (!h0) return;
      closeCard(); pendingCon = id;
      fly({ T: earth.node.position.clone(), u: h0.dir.clone(), d: earth.R * 14, up: CEL_N.clone(), fov: 45 }, 5000, () => enterOrbit(earth, false));
      refreshUI(); return;
    }
    const h = highlightCon(id); if (!h) return;
    cardHist(''); cardBody = { con: id }; ui.card.hidden = false; renderCard(); ui.card.scrollTop = 0; ui.menu.hidden = true; ui.disp.hidden = true;
    if (mode === 'flight') return;
    const wasSurface = mode === 'surface';
    enterFree();
    // north up, as on a sky chart (measured at the constellation itself, so it also works near the celestial poles)
    const nUp = CEL_N.clone().addScaledVector(h.dir, -h.dir.dot(CEL_N));
    if (nUp.lengthSq() < 1e-4) nUp.copy(ECL_UP).addScaledVector(h.dir, -h.dir.dot(ECL_UP));
    free.up.copy(nUp.normalize());
    // something in the way? (standing on the asteroid, its ground hides half the sky): step off it, on the constellation's side
    let to = null;
    if (wasSurface) to = ast.node.position.clone().addScaledVector(h.dir, Math.max(astR * 8, 0.01));
    else for (const b of bodies) {
      if (b.type === 'dso' || !b.node.visible) continue;
      const oc = b.node.position.clone().sub(camera.position), tt = oc.dot(h.dir);
      if (tt > 0 && oc.lengthSq() - tt * tt < (b.R * 1.1) ** 2) { to = b.node.position.clone().addScaledVector(h.dir, Math.max(b.R * 4, b === ast ? 0.01 : b.R + 50)); break; }
    }
    // frame it in the part of the screen the card leaves free (above the card on a phone, left of it on a computer)
    const sr = ui.stage.getBoundingClientRect(), cr = ui.card.getBoundingClientRect(), sw = Math.max(1, sr.width), sh = Math.max(1, sr.height);
    let x0 = sr.left, x1 = sr.right, y0 = sr.top, y1 = sr.bottom;
    { const hd = document.querySelector('header'), r = hd && hd.getBoundingClientRect(); if (r && r.height && r.bottom < sr.top + sh * 0.4) y0 = Math.max(y0, r.bottom + 4); } // small texts over the sky can stay on top of the lines
    if (cr.width > sw * 0.6) y1 = Math.min(y1, cr.top - 6); else if (cr.width) x1 = Math.min(x1, cr.left - 6);
    { const c = $('#controls'), r = c && c.offsetParent !== null && c.getBoundingClientRect(); if (r && r.height && r.top > y0 + 80 && r.top < y1 && r.left < x1) y1 = r.top - 6; } // the buttons at the bottom
    const visW = Math.max(80, x1 - x0), visH = Math.max(80, y1 - y0), aspect = sw / sh, need = h.ext * 2 * 1.3 / DEG;
    const fov1 = Math.min(100, Math.max(25, need * sh / visH, need / aspect * sw / visW));
    const tv = Math.tan(fov1 * DEG / 2), th = tv * aspect, e = need / 2 * DEG;
    // when it is too big for the free area, keep its top (or left) edge in view and let the card cover the rest
    const lim = (c, edge, t) => Math.min(c, Math.tan(Math.atan(edge * t) - e) / t);
    const vs = sh > sw ? 0.44 : 0; // on a phone the picture is already pushed up while a card is open (viewShift, 22 % of the height)
    const cx = ((x0 + x1) / 2 - sr.left) / sw * 2 - 1, cy = 1 - ((y0 + y1) / 2 - sr.top) / sh * 2 - vs, ex = (x1 - sr.left) / sw * 2 - 1, ey = 1 - (y1 - sr.top) / sh * 2 - vs;
    const nx = Math.min(-lim(-cx, 1, th), (cx + ex) / 2), ny = Math.max(lim(cy, 1 - (y0 - sr.top) / sh * 2 - vs, tv), (cy + ey) / 2); // its centre never goes behind the card
    const right = new V3().crossVectors(h.dir, free.up).normalize(), upv = new V3().crossVectors(right, h.dir);
    const f1 = h.dir.clone().addScaledVector(right, -nx * th).addScaledVector(upv, -ny * tv).normalize();
    const t0 = performance.now();
    free.look = { f0: free.fwd.clone(), f1, fov0: camera.fov, fov1, t0, dur: 1600 };
    if (to) free.hop = { from: camera.position.clone(), to, f0: free.fwd.clone(), f1, t0, dur: 1600 };
  }
  // each opened card is a step in the browser history: the Back button (phone or browser) closes it instead of leaving the site
  function cardHist(hash) {
    try { const url = hash ? '#' + hash : location.pathname + location.search; if (history.state && history.state.ca) history.replaceState({ ca: 1 }, '', url); else history.pushState({ ca: 1 }, '', url); } catch (e) {}
  }
  let fromPopstate = false;
  addEventListener('popstate', () => { fromPopstate = true; setTimeout(() => fromPopstate = false, 50); if (!ui.card.hidden) closeCard(true); });
  function closeCard(fromPop) {
    if (cardBody && !fromPop) { try { if (history.state && history.state.ca) { history.back(); return; } } catch (e) {} }
    cardBody = null; ui.card.hidden = true; if (conSel) highlightCon(null); }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function renderCard() {
    const b = cardBody; if (!b) return;
    if (b.con) return renderConCard(b.con);
    if (b.flybys) return renderFlybys();
    if (b.credits) return renderCredits();
    const L = lang === 'fr' ? 1 : 0, dE = b === earth ? 0 : b.node.position.distanceTo(earth.node.position), dS = b.node.position.distanceTo(sun.node.position);
    let html = `<button class="x" id="cardClose" aria-label="${esc(t('close'))}">×</button><p class="eyebrow">${esc(T[lang].type[b.type])}</p><h2>${esc(nameOf(b))}</h2>`;
    const fmtP = d => d < 2 ? nf(d * 24, 1) + ' h' : d < 730 ? nf(d, d < 10 ? 2 : 0) + (lang === 'fr' ? ' jours' : ' days') : nf(d / 365.25, d < 3650 ? 2 : 0) + (lang === 'fr' ? ' ans' : ' years');
    const sizeTxt = () => { if (DIMS[b.id]) return lang === 'fr' ? DIMS[b.id].replace(/\./g, ',') : DIMS[b.id]; const sh = b.shape && SHAPES[b.shape]; if (!sh) return fmtM(b.R * 2000); const k = b.R * 2000 / (2 * Math.cbrt(sh.axes[0] * sh.axes[1] * sh.axes[2])); return sh.axes.map(a => a * 2 * k).map(m => m >= 1000 ? nf(m / 1000, m < 10000 ? 1 : 0) : nf(m, 0)).join(' × ') + (b.R * 2000 >= 1000 ? ' km' : ' m'); };
    if (b.type === 'star3d') {
      const st = b.star, fact = STAR_FACTS[st.name] ? STAR_FACTS[st.name][L] : '';
      html += `<dl class="facts"><div><dt>${esc(t('distSunLy'))}</dt><dd>${esc(t('lyv', { x: nf(st.ly, st.ly < 100 ? 2 : 0) }))}</dd></div>
        <div><dt>${esc(t('spect'))}</dt><dd>${esc(st.spect || '—')}</dd></div>
        <div><dt>${esc(t('lum'))}</dt><dd>${esc(t('xSun', { x: nfs(st.L) }))}</dd></div>
        <div><dt>${esc(t('diameter'))}</dt><dd>${esc(t('xSun', { x: nfs(st.Rsun) }))}</dd></div>
        ${st.con && CON[st.con] ? `<div><dt>${esc(t('constellation'))}</dt><dd><button class="linkbtn" id="conLink">${esc(CON[st.con].names[L])} ›</button></dd></div>` : ''}
        ${b.planets && b.planets.length ? `<div><dt>${esc(t('planetsKnown'))}</dt><dd>${b.planets.length}</dd></div>` : ''}
        ${st.mag != null ? `<div><dt>${esc(t('seenEarth'))}</dt><dd>${esc(t(st.mag < 1.5 ? 'magTop' : st.mag < 6 ? 'magEye' : st.mag < 9 ? 'magBin' : 'magTel'))}</dd></div>` : ''}
        <div><dt>${esc(t('sunFrom'))}</dt><dd>${(() => { const m = 4.83 + 5 * Math.log10(st.ly / 3.2616) - 5; return esc(t(m < 1.5 ? 'magTop' : m < 6 ? 'magEye' : m < 9 ? 'magBin' : 'magTel')); })()}</dd></div></dl>
        ${b.planets && b.planets.length ? `<div class="chips">${b.planets.map(p => `<button class="chip" data-go="${p.id}">${esc(nameOf(p))}</button>`).join('')}</div>` : ''}
        ${fact ? `<p class="fact">${esc(fact)}</p>` : ''}<p class="fact">${esc(t('lightLeft', { y: String(Math.round(2026 - st.ly)), n: nf(st.ly, st.ly < 100 ? 1 : 0) }))}</p>
        <h3>${esc(t('howBig'))}</h3>${sizeSVG(b, b.R * 2000)}`;
    } else if (b.type === 'comet') {
      const P = b.el.P, k = Math.floor((jdNow() - b.el.tp) / P), last = b.el.tp + k * P, next = b.id === 'halley' ? 2474034 : last + P, dstr = jd => new Date((jd - 2440587.5) * 86400000).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { year: 'numeric', month: 'long' });
      html += `<dl class="facts"><div><dt>${esc(t('nucleus'))}</dt><dd>≈ ${esc(fmtM(b.R * 2000))}</dd></div>
        <div><dt>${esc(t('distEarth'))}</dt><dd>${esc(fmtKm(dE))}</dd></div><div><dt>${esc(t('distSun'))}</dt><dd>${esc(fmtKm(dS))}</dd></div>
        <div><dt>${esc(t('orbitSun'))}</dt><dd>${esc(fmtP(P))}</dd></div>
        <div><dt>${esc(t('lastPeri'))}</dt><dd>${esc(dstr(last))}</dd></div><div><dt>${esc(t('nextPeri'))}</dt><dd>${esc(dstr(next))}</dd></div></dl>
        <p class="fact">${esc(COMET_FACTS[b.id][L])}</p><p class="note">${esc(b.activity > 0.02 ? t('tailOn') : t('tailOff'))}</p><h3>${esc(t('howBig'))}</h3>${sizeSVG(b, b.R * 2000)}`;
    } else if (b.type === 'probe') {
      const dS2 = b.node.position.distanceTo(sunPos), lt = dE / 299792.458 / 3600;
      html += `<dl class="facts"><div><dt>${esc(t('launched'))}</dt><dd>${b.year}</dd></div>
        <div><dt>${esc(t('distEarth'))}</dt><dd>${esc(fmtKm(dE))}</dd></div>
        ${b.au ? `<div><dt>${esc(t('distSun'))}</dt><dd>${esc(nf(b.au, 1))} ${lang === "fr" ? "UA" : "AU"}</dd></div><div><dt>${esc(t('lightTime'))}</dt><dd>${esc(nf(lt, 1))} h</dd></div><div><dt>${esc(t('speed'))}</dt><dd>${esc(nf(b.v, 1))} km/s</dd></div>` : ''}</dl>
        <p class="fact">${esc(PROBE_FACTS[b.id][L])}</p><p class="note">${esc(t('probeNote'))}</p>`;
    } else if (b.type === 'dso') {
      const ly = b.ly, dtxt = ly >= 1e6 ? t('mly', { x: nf(ly / 1e6, ly < 1e7 ? 2 : 0) }) : t('lyv', { x: nf(ly, 0) });
      html += `<dl class="facts"><div><dt>${esc(t('dsoKind'))}</dt><dd>${esc(T[lang].dsoKinds[b.kind])}</dd></div>
        <div><dt>${esc(t(b.id === 'milkyway' ? 'distCentre' : 'distSunLy'))}</dt><dd>${esc(dtxt)}</dd></div>
        <div><dt>${esc(t('diameter'))}</dt><dd>${esc(b.kind === 'bh' ? '—' : t('lyv', { x: nf(b.sizeLy, b.sizeLy < 10 ? 1 : 0) }))}</dd></div>
        ${DSO_SEE[b.id] ? `<div><dt>${esc(t('seenEarth'))}</dt><dd>${esc(t(DSO_SEE[b.id]))}</dd></div>` : ''}</dl>
        <p class="fact">${esc(DSO_FACTS[b.id][L])}</p>${b.id === 'milkyway' ? '' : `<p class="fact">${esc(t('lightLeft2', { n: ly >= 1e6 ? t('mlyears', { x: nf(ly / 1e6, 1) }) : nf(ly, 0) + (lang === 'fr' ? ' ans' : ' years') }))}</p>`}<p class="note">${esc(t('dsoNote'))}</p>`;
    } else if (b.type === 'exo') {
      const e = b.exo, meth = { RV: t('mRV'), transit: t('mTransit'), imaging: t('mImg'), timing: t('mTiming'), microlensing: t('mMicro') }[e.m] || e.m;
      html += `<dl class="facts"><div><dt>${esc(t('hostStar'))}</dt><dd><button class="linkbtn" data-go="${b.parent.id}">${esc(nameOf(b.parent))} ›</button></dd></div>
        <div><dt>${esc(t('distSunLy'))}</dt><dd>${esc(t('lyv', { x: nf(b.parent.star.ly, b.parent.star.ly < 100 ? 2 : 0) }))}</dd></div>
        ${e.Me ? `<div><dt>${esc(t('mass'))}</dt><dd>${esc(t('xEarth', { x: nf(e.Me, e.Me < 10 ? 2 : 0) }))}</dd></div>` : ''}
        <div><dt>${esc(t('diameter'))}</dt><dd>${esc((e.measuredR ? '' : '≈ ') + t('xEarth', { x: nf(e.Re, e.Re < 10 ? 2 : 1) }))}</dd></div>
        ${e.P ? `<div><dt>${esc(t('orbitAround', { p: nameOf(b.parent) }))}</dt><dd>${esc(fmtP(e.P))}</dd></div>` : ''}
        <div><dt>${esc(t('distStar'))}</dt><dd>${esc(nf(e.aAU, e.aAU < 1 ? 3 : 1))} ${lang === "fr" ? "UA" : "AU"}</dd></div>
        ${e.y ? `<div><dt>${esc(t('discovered'))}</dt><dd>${esc(String(e.y))}${meth ? ' · ' + esc(meth) : ''}</dd></div>` : ''}</dl>
        ${b.parent.hz ? `<p class="fact">${esc(t(e.aAU >= b.parent.hz[0] && e.aAU <= b.parent.hz[1] ? 'hzIn' : e.aAU < b.parent.hz[0] ? 'hzHot' : 'hzCold'))}</p>` : ''}<p class="note">${esc(t('artist'))}</p><h3>${esc(t('howBig'))}</h3>${sizeSVG(b, b.R * 2000)}`;
    } else if (b.type === 'flyby') {
      const r = b.row, dkm = b.node.position.distanceTo(earth.node.position), ca = new Date((r[1] - 2440587.5) * 86400000), past = r[1] < jdNow();
      const caTxt = fmtWhen(r[1]);
      html += `<dl class="facts"><div><dt>${esc(t('distEarth'))}</dt><dd>${esc(fmtKm(dkm))}</dd></div>
        <div><dt>${esc(t(past ? 'fbWas' : 'fbWill'))}</dt><dd>${esc(caTxt)} · ${esc(fmtKm(r[2] * AU))}</dd></div>
        <div><dt>${esc(t('speed'))}</dt><dd>${esc(nf(r[3], 1))} km/s</dd></div><div><dt>${esc(t('size'))}</dt><dd>≈ ${esc(fmtM(b.R * 2000))}</dd></div><div><dt>${esc(t('seenEarth'))}</dt><dd>${esc(astSee(r[4], dkm, b.node.position))}</dd></div></dl>
        <h3>${esc(t('where'))}</h3>${ruleSVG(dkm / LD)}<h3>${esc(t('howBig'))}</h3>${sizeSVG(b, b.R * 2000)}
        <p class="note">${esc(t('sizeNote', { a: fmtM(diamKm(r[4], 0.25) * 1000), b: fmtM(diamKm(r[4], 0.05) * 1000) }))} ${esc(t('fbDirNote'))}</p>
        <p><a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(r[0])}" target="_blank" rel="noopener">${esc(t('jpl'))} ↗</a></p>`;
    } else if (b === ast) {
      const dkm = distNow(row, jdNow()), ld = dkm / LD, ca = new Date((AST.jdCA - 2440587.5) * 86400000);
      const caTxt = fmtWhen(AST.jdCA);
      html += `<dl class="facts"><div><dt>${esc(t('distEarth'))}</dt><dd>${esc(fmtKm(dkm))}</dd></div><div><dt>${esc(t('lightTo'))}</dt><dd>${esc(fmtLight(dkm))}</dd></div>
        <div><dt>${esc(t('closest'))}</dt><dd>${esc(caTxt)} · ${esc(fmtKm(AST.dMin))}</dd></div>
        <div><dt>${esc(t('speed'))}</dt><dd>${esc(nf(AST.v, 1))} km/s</dd></div><div><dt>${esc(t('size'))}</dt><dd>≈ ${esc(fmtM(AST.Dkm * 1000))}</dd></div><div><dt>${esc(t('seenEarth'))}</dt><dd>${esc(astSee(AST.H, dkm, ast.node.position))}</dd></div></dl>
        <h3>${esc(t('where'))}</h3>${ruleSVG(ld)}<h3>${esc(t('howBig'))}</h3>${sizeSVG(b, AST.Dkm * 1000)}
        <p class="note">${esc(t('sizeNote', { a: fmtM(AST.Dlo * 1000), b: fmtM(AST.Dhi * 1000) }))} ${esc(t('youAre'))}</p>
        <p><a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(AST.des)}" target="_blank" rel="noopener">${esc(t('jpl'))} ↗</a></p>`;
    } else {
      html += `<dl class="facts"><div><dt>${esc(t(b.shape ? 'dims' : 'diameter'))}</dt><dd>${esc(sizeTxt())}</dd></div>
        ${b === earth ? '' : `<div><dt>${esc(t('distEarth'))}</dt><dd>${esc(fmtKm(dE))}</dd></div><div><dt>${esc(t('lightTo'))}</dt><dd>${esc(fmtLight(dE))}</dd></div>`}
        ${b === sun ? '' : `<div><dt>${esc(t('distSun'))}</dt><dd>${esc(fmtKm(dS))}</dd></div>`}
        ${b.orbitP ? `<div><dt>${esc(b.parent ? t('orbitAround', { p: nameOf(b.parent) }) : t('orbitSun'))}</dt><dd>${esc(fmtP(b.orbitP))}</dd></div>` : ''}${worldRows(b)}</dl>
        <p class="fact">${esc(FACTS[b.id][L])}</p>${b.id === 'moon' ? `<p class="note">${esc(t('moonFace'))}</p>` : ''}${b === earth ? `<p class="note">${esc(t('earthNow'))}</p><p class="fact">${esc(t('earthAst', { n: AST.des, d: fmtKm(distNow(row, jdNow())) }))} <button class="linkbtn" id="astLink">${esc(t('earthAstGo'))} ›</button></p>` : ''}${b.id === 'apophis' ? `<p class="fact apo">${esc(t('apoCount', { n: nf(Math.ceil(2462240.4 - jdNow()), 0) }))}</p><p class="note">${esc(t('apoNote'))}</p>` : ''}<h3>${esc(t('howBig'))}</h3>${sizeSVG(b, b.R * 2000)}`;
    }
    if (!(b === ast && mode === 'surface') && focus !== b) html += `<button class="btn primary" id="cardGo">${esc(t('goThere'))}</button>`;
    if (b.id) html += `<button class="share cshare" id="cardShare">${esc(t('shareObj'))}</button>`;
    ui.card.innerHTML = html;
    $('#cardClose').onclick = closeCard;
    const cl = $('#conLink'); if (cl) cl.onclick = () => openCon(b.star.con);
    const al = $('#astLink'); if (al) al.onclick = () => backToAsteroid();
    const cs = $('#cardShare'); if (cs) cs.onclick = () => shareLink(b === ast ? '' : b.id, t('shareObjText', { n: nameOf(b) }), cs);
    ui.card.querySelectorAll('[data-go]').forEach(x => x.onclick = () => goTo(byId[x.dataset.go]));
    const g = $('#cardGo'); if (g) g.onclick = () => (b === ast ? backToAsteroid() : goTo(b));
  }
  function renderConCard(id) {
    const L = lang === 'fr' ? 1 : 0, c = CON[id];
    const inside = bodies.filter(b => b.type === 'star3d' && b.star.con === id).sort((a, b) => (a.star.mag ?? 9) - (b.star.mag ?? 9));
    let html = `<button class="x" id="cardClose" aria-label="${esc(t('close'))}">×</button><p class="eyebrow">${esc(t('conType'))}</p><h2>${esc(c.names[L])}</h2>`;
    if (inside.length) {
      const lys = inside.map(b => b.star.ly);
      html += `<p class="fact">${esc(t('conSpread', { a: nf(Math.min(...lys), 0), b: nf(Math.max(...lys), 0) }))}</p><h3>${esc(t('conStars'))}</h3>
        <div class="chips">${inside.slice(0, 12).map(b => `<button class="chip" data-go="${b.id}">${esc(b.star.name)} · ${esc(t('lyv', { x: nf(b.star.ly, b.star.ly < 100 ? 1 : 0) }))}</button>`).join('')}</div>`;
    } else html += `<p class="fact">${esc(t('conNone'))}</p>`;
    html += `<p class="note">${esc(t('conNote'))}</p>`;
    ui.card.innerHTML = html;
    $('#cardClose').onclick = closeCard;
    ui.card.querySelectorAll('[data-go]').forEach(x => x.onclick = () => goTo(byId[x.dataset.go]));
  }
  function openCredits() { cardHist(''); cardBody = { credits: true }; ui.card.hidden = false; renderCard(); ui.card.scrollTop = 0; ui.menu.hidden = true; ui.disp.hidden = true; }
  function renderCredits() {
    const fr = lang === 'fr', L = [
      ['NASA/JPL — Small-Body Database, Close-Approach Data', 'https://ssd.jpl.nasa.gov/', fr ? 'données publiques' : 'public data'],
      ['Solar System Scope — planet textures', 'https://www.solarsystemscope.com/textures/', 'CC BY 4.0'],
      ['NASA Visible Earth — city lights (via three.js examples)', 'https://visibleearth.nasa.gov/', fr ? 'domaine public' : 'public domain'],
      ['HYG star database v4.1 (astronexus)', 'https://github.com/astronexus/HYG-Database', 'CC BY-SA 4.0'],
      ['d3-celestial — star and constellation data (O. Frohn)', 'https://github.com/ofrohn/d3-celestial', 'BSD-3-Clause'],
      ['Open Exoplanet Catalogue (H. Rein)', 'https://github.com/OpenExoplanetCatalogue/open_exoplanet_catalogue', 'MIT'],
      ['three.js', 'https://threejs.org/', 'MIT'],
      ['Inter, Space Grotesk (Fontsource)', 'https://fontsource.org/', 'SIL OFL 1.1']
    ];
    ui.card.innerHTML = `<button class="x" id="cardClose" aria-label="${esc(t('close'))}">×</button><p class="eyebrow">${fr ? 'À propos' : 'About'}</p><h2>${fr ? 'Crédits et licences' : 'Credits and licences'}</h2>
      <p class="fact">${fr ? 'Les textures des petits corps, les galaxies dessinées et le code du site sont créés pour closestasteroid.com. Les sources ci-dessous sont libres d’usage, y compris commercial, à condition de les citer.' : 'Small-body textures, painted galaxies and the site’s code were made for closestasteroid.com. The sources below are free to use, commercially too, provided they are credited.'}</p>
      <ul class="cred">${L.map(([n, u, l]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a> · ${esc(l)}</li>`).join('')}</ul>
      <p class="note">${fr ? 'Les positions sont calculées à partir d’éléments orbitaux arrondis : c’est une visualisation, pas un outil de navigation.' : 'Positions come from rounded orbital elements: this is a visualisation, not a navigation tool.'}</p>
      <p class="note">${(fr ? [['fr/taille-des-asteroides/', 'Taille des astéroïdes'], ['fr/asteroides-dangereux/', 'Sont-ils dangereux ?'], ['fr/guide-apophis-2029/', 'Guide Apophis 2029'], ['fr/a-propos/', 'À propos et méthode']] : [['how-big-are-asteroids/', 'How big are asteroids?'], ['are-asteroids-dangerous/', 'Are they dangerous?'], ['apophis-2029-guide/', 'Apophis 2029 guide'], ['about/', 'About and method']]).map(([u, l]) => `<a href="/${u}">${l}</a>`).join(' · ')}<br><a href="/${fr ? 'fr/mentions-legales/' : 'legal/'}">${fr ? 'Mentions légales et confidentialité' : 'Legal notice and privacy'}</a> · <a href="/${fr ? 'fr/archives/' : 'archive/'}">${fr ? 'Archives' : 'Archive'}</a></p>`;
    $('#cardClose').onclick = closeCard;
  }
  function openFlybys() { if (conSel) highlightCon(null); cardHist('flybys'); cardBody = { flybys: true }; ui.card.hidden = false; renderCard(); ui.card.scrollTop = 0; ui.menu.hidden = true; ui.disp.hidden = true; }
  function renderFlybys() {
    const now = jdNow(), dfmt = fmtWhen;
    const isCur = r => r[0] === AST.des, rows = [...ROWS.filter(isCur), ...ROWS.filter(r => !isCur(r) && r[1] >= now - 0.02).sort((a, b) => a[1] - b[1]), ...ROWS.filter(r => !isCur(r) && r[1] < now - 0.02).sort((a, b) => b[1] - a[1])];
    let html = `<button class="x" id="cardClose" aria-label="${esc(t('close'))}">×</button><p class="eyebrow">${esc(t('fbEyebrow'))}</p><h2>${esc(t('fbTitle'))}</h2><p class="fact">${esc(t('fbIntro'))}</p>`;
    { const near = ROWS.filter(r => r[2] * AU < LD).length, big = ROWS.reduce((m, r) => r[4] < m[4] ? r : m), fast = ROWS.reduce((m, r) => r[3] > m[3] ? r : m);
      html += `<dl class="facts"><div><dt>${esc(t('fbNear'))}</dt><dd>${near}</dd></div><div><dt>${esc(t('fbBig'))}</dt><dd>${esc(big[0])} · ≈ ${esc(fmtM(diamKm(big[4], 0.14) * 1000))}</dd></div><div><dt>${esc(t('fbFast'))}</dt><dd>${esc(fast[0])} · ${esc(nf(fast[3], 1))} km/s</dd></div></dl><ol class="fb">`; }
    for (const r of rows) {
      const cur = r[0] === AST.des, past = r[1] < now - 0.02, km = r[2] * AU, lo = diamKm(r[4], 0.25) * 1000, hi = diamKm(r[4], 0.05) * 1000;
      const tag = cur ? `<b class="tg now">${esc(t('fbToday'))}</b>` : past ? `<b class="tg">${esc(t('fbPast'))}</b>` : `<b class="tg soon">${esc(t('fbSoon'))}</b>`;
      const fb = flybys.find(x => x.fname === r[0]);
      html += `<li class="${cur ? 'cur' : past ? 'past' : ''}"${cur ? ' data-home="1"' : fb ? ` data-go="${fb.id}"` : ''}><div class="n">${esc(r[0])} ${tag}</div><div class="d">${esc(t('fbClosest', { w: dfmt(r[1]) }))}</div><div class="k">${esc(fmtKm(km))} · ${esc(t('fbLD', { x: nf(km / 384400, 1) }))}${cur ? ' · ' + esc(t('fbNowDist', { d: fmtKm(distNow(r, now)) })) : ''}</div><div class="s">${esc(nf(lo, 0))}–${esc(fmtM(hi))} · ${esc(fmtSpeed(r[3]))}</div></li>`;
    }
    html += `</ol><p class="note">${esc(t('fbLDhelp'))} ${esc(t('fbNote', { d: t('snap') }))}</p>`;
    ui.card.innerHTML = html;
    $('#cardClose').onclick = closeCard;
    const h = ui.card.querySelector('[data-home]'); if (h) h.onclick = () => { closeCard(); backToAsteroid(); };
    ui.card.querySelectorAll('ol.fb [data-go]').forEach(x => x.onclick = () => goTo(byId[x.dataset.go]));
  }
  // scale bar: how long a short line on screen is, at the distance of what you are looking at
  let scaleT = 0;
  function updateScale() {
    const el = $('#scale'); if (!el) return;
    if (mode !== 'orbit' && mode !== 'free') { if (!el.hidden) el.hidden = true; return; }
    const d = mode === 'orbit' ? camera.position.distanceTo(controls.target) : (free.nearest || nearestBody()).d, H = stageH();
    const kmPerPx = 2 * d * Math.tan(camera.fov * DEG / 2) / H, target = kmPerPx * 110;
    let unit = 1, name = 'km';
    if (target > 0.1 * 9.4607e12) { unit = 9.4607e12; name = lang === 'fr' ? 'a.-l.' : 'ly'; } else if (target > 0.05 * AU) { unit = AU; name = lang === 'fr' ? 'UA' : 'AU'; } else if (target < 1) { unit = 0.001; name = 'm'; }
    const v = target / unit, p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p >= 5 ? 5 * p : v / p >= 2 ? 2 * p : p;
    const px = Math.round(n * unit / kmPerPx);
    el.hidden = false; el.style.width = px + 'px'; el.querySelector('span').textContent = nf(n, n < 1 ? (n < 0.1 ? 2 : 1) : 0) + ' ' + name;
  }
  function astSee(H, dkm, pos) { // rough brightness: V = H + 5 log10(r·Δ), phase ignored
    const r = pos.distanceTo(sunPos) / AU, V = H + 5 * Math.log10(Math.max(1e-6, r * dkm / AU));
    return t(V < 6 ? 'magEye' : V < 9 ? 'magBin' : V < 14 ? 'magTel' : 'magBig');
  }
  function fmtLight(km) {
    const s = km / 299792.458;
    return s < 60 ? nf(s, s < 10 ? 1 : 0) + ' s' : s < 3600 ? Math.floor(s / 60) + ' min ' + Math.round(s % 60) + ' s' : s < 86400 ? Math.floor(s / 3600) + ' h ' + Math.round((s % 3600) / 60) + ' min' : nf(s / 86400, 1) + (lang === 'fr' ? ' jours' : ' days');
  }
  function moonRows() { // mean lunation: dates can be off by up to half a day
    const S = 29.530588, now = jdNow(), age = ((now - 2451550.26) % S + S) % S;
    // lit fraction from the real Sun–Earth–Moon angle (the mean cycle above only gives the next dates)
    const E = earth.node.position, sv = sunPos.clone().sub(E), mv = byId.moon.node.position.clone().sub(E), el = sv.angleTo(mv), lit = Math.round((1 - Math.cos(el)) / 2 * 100);
    const lon = v => Math.atan2(-v.z, v.x), waxing = ((lon(mv) - lon(sv)) / DEG + 360) % 360 < 180, e = el / DEG;
    const names = T[lang].phases, ph = names[e < 12 ? 0 : e > 168 ? 4 : waxing ? (e < 80 ? 1 : e < 100 ? 2 : 3) : (e < 80 ? 7 : e < 100 ? 6 : 5)];
    const d = jd => new Date((jd - 2440587.5) * 86400000).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' });
    return `<div><dt>${esc(t('phaseNow'))}</dt><dd>${esc(ph)} · ${lit}${lang === "fr" ? "\u00a0" : ""}%</dd></div><div><dt>${esc(t('nextFull'))}</dt><dd>≈ ${esc(d(now + ((S / 2 - age) % S + S) % S))}</dd></div><div><dt>${esc(t('nextNew'))}</dt><dd>≈ ${esc(d(now + (S - age)))}</dd></div>`;
  }
  function worldRows(b) {
    const w = WORLD[b.id]; if (!w) return '';
    if (b.id === 'moon') return moonRows() + worldRowsBase(b, w);
    if (b === earth) { // season from the Sun's longitude as seen from Earth
      const v = sunPos.clone().sub(earth.node.position), lam = ((Math.atan2(-v.z, v.x) / DEG) + 360) % 360, k = Math.floor(lam / 90), S = T[lang].seasons;
      const mid = (lam + (k + 1) * 90) / 2, days = ((k + 1) * 90 - lam) / (0.9856 * (1 + 0.0334 * Math.cos((mid - 283) * DEG))), nd = new Date(Date.now() + days * 86400000).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' });
      return `<div><dt>${esc(t('season'))}</dt><dd>${esc(S[k])} / ${esc(S[(k + 2) % 4])}</dd></div><div><dt>${esc(t(k % 2 ? 'nextEqx' : 'nextSol'))}</dt><dd>≈ ${esc(nd)}</dd></div>` + worldRowsBase(b, w);
    }
    return skyRow(b) + worldRowsBase(b, w);
  }
  // where to look for a planet tonight: angle from the Sun as seen from Earth, and which side of it
  function skyRow(b) {
    if (b.type !== 'planet' || b === earth) return '';
    const E = earth.node.position, s = sunPos.clone().sub(E), p = b.node.position.clone().sub(E), el = s.angleTo(p) / DEG;
    const lon = v => Math.atan2(-v.z, v.x), dl = ((lon(p) - lon(s)) / DEG + 540) % 360 - 180;
    const key = el < 15 ? 'skySun' : el > 150 ? 'skyNight' : dl > 0 ? 'skyEve' : 'skyMorn';
    const eye = { mercury: 1, venus: 1, mars: 1, jupiter: 1, saturn: 1, uranus: 2, neptune: 3 }[b.id];
    let ph = '';
    if (b.id === 'mercury' || b.id === 'venus') { const a = sunPos.clone().sub(b.node.position).angleTo(E.clone().sub(b.node.position)); ph = `<div><dt>${esc(t('litFrac'))}</dt><dd>${Math.round((1 + Math.cos(a)) / 2 * 100)}${lang === "fr" ? "\u00a0" : ""}%</dd></div>`; }
    return `<div><dt>${esc(t('skyNow'))}</dt><dd>${esc(t(key))}${el >= 15 ? ' · ' + esc(t(eye === 1 ? 'eyeYes' : eye === 2 ? 'eyeBin' : 'eyeTel')) : ''}</dd></div>` + ph;
  }
  function worldRowsBase(b, w) {
    const day = w[0] < 48 ? nf(w[0], 1) + ' h' : nf(w[0] / 24, 1) + (lang === 'fr' ? ' jours terrestres' : ' Earth days');
    return `<div><dt>${esc(t('wDay'))}</dt><dd>${esc(day)}</dd></div><div><dt>${esc(t('wTemp'))}</dt><dd>${esc(lang === 'fr' ? w[1] : w[1].replace(/(\d)\s(\d)/g, '$1,$2'))} °C</dd></div>` +
      (b.id === 'earth' ? '' : `<div><dt>${esc(t('wWeight'))}</dt><dd>${esc(t('wKg', { x: nf(70 * w[2], w[2] < 0.2 ? 1 : 0) }))}</dd></div>`);
  }
  function ruleSVG(ld) {
    const max = Math.max(1.3, ld * 1.15), W = 300, x = v => 12 + v / max * (W - 24);
    const crowd = x(1) - 12 < 50;
    return `<svg class="rule" viewBox="0 0 ${W} 52" role="img" aria-label="${esc(nf(ld, 2))} × Earth–Moon"><line x1="12" y1="22" x2="${W - 12}" y2="22" stroke="currentColor" stroke-opacity=".35"/>
      <circle cx="12" cy="22" r="7" fill="#3a8ee0"/><circle cx="${x(1)}" cy="22" r="4" fill="#c9c6be"/><path d="M${x(ld)} 14 l8 8 -8 8 -8 -8z" fill="#ffb547"/>
      <text x="4" y="46" font-size="11" fill="currentColor">${esc(t('earthW'))}</text><text x="${crowd ? x(1) : x(1) - 12}" y="${crowd ? 9 : 46}" font-size="11" fill="currentColor"${crowd ? ' text-anchor="middle"' : ''}>${esc(t('moonW'))}</text>
      <text x="${Math.min(x(ld) - 10, W - 60)}" y="46" font-size="11" fill="#ffb547">${esc(nf(ld, 2))} ×</text></svg>`;
  }
  function sizeSVG(b, Dm) {
    const L = lang === 'fr' ? 1 : 0, refs = REFS.filter(r => r[0] !== b.id);
    let lo = null, hi = null;
    for (const r of refs) { if (r[1] <= Dm) lo = r; if (!hi && r[1] > Dm) hi = r; }
    const items = [];
    if (lo) items.push({ ref: lo, m: lo[1], shape: lo[2], label: lo[4][L], color: COLORS[lo[0]] });
    items.push({ self: true, m: Dm, shape: b === ast || b.shape ? 'rock' : 'sphere', label: nameOf(b), color: b.type === 'star3d' ? '#' + b.mesh.material.color.getHexString() : COLORS[b.id] });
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
      else if (it.shape === 'rock') out += `<ellipse cx="${cx}" cy="${base - h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${it.color || '#8a7d6e'}"/>`;
      else out += `<circle cx="${cx}" cy="${base - h / 2}" r="${h / 2}" fill="${it.color || '#aaa'}"/>`;
      const half = it.label.length * 2.9 + 2, lx = Math.max(half, Math.min(W - half, cx)); row2 = !row2 && lx - lastLx < 46; lastLx = lx;
      out += `<text x="${lx}" y="${row2 ? 134 : 121}" font-size="10.5" text-anchor="middle" fill="${it.self ? '#ffb547' : 'currentColor'}">${esc(it.label)}</text>`;
      x += w + gap;
    }
    const lines = [], fx = r => { const v = r < 1 ? 1 / r : r; return nf(v, v < 10 ? 1 : 0); };
    const fr = L === 1, nom = r => r[3][fr ? 2 : 0], obj = r => r[3][fr ? 3 : 1], deF = r => fr ? r[3][4] : r[3][1];
    const near = 1.15;
    if (Dm > 12742000 && b.id !== 'earth') lines.push(t('wider', { x: fx(Dm / 12742000), r: obj(REFS[7]) }));
    if (lo && lo[0] !== 'earth' || lo && Dm <= 12742000) { const q = Dm / lo[1]; lines.push(q < near ? t('aboutSize', { r: deF(lo) }) : t(TALL.has(lo[2]) ? 'bigger' : 'wider', { x: fx(q), r: TALL.has(lo[2]) ? deF(lo) : obj(lo) })); }
    if (hi) { const q = hi[1] / Dm; lines.push(q < near ? t('aboutSize', { r: deF(hi) }) : TALL.has(hi[2]) ? t('isBigger', { r: deF(hi), R: nom(hi), x: fx(q) }) : t('isWider', { R: nom(hi), x: fx(q) })); }
    return `<svg class="sizes" viewBox="0 0 ${W} 140" role="img" aria-label="${esc(lines.join(' '))}"><line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="currentColor" stroke-opacity=".3"/>${out}</svg>${lines.map(l => `<p class="fact">${esc(l)}</p>`).join('')}`;
  }

  // ---------- go-to menu
  const starIds = bodies.filter(b => b.type === 'star3d' && b.id.startsWith('st'));
  const MENU = [['today', ['ast']], ['star', ['sun']],
    ['planets', ['mercury', 'venus', 'earth', 'moon', 'mars', 'phobos', 'deimos', 'jupiter', 'amalthea', 'io', 'europa', 'ganymede', 'callisto', 'saturn', 'mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'hyperion', 'iapetus', 'uranus', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'neptune', 'proteus', 'triton', 'nereid']],
    ['dwarfs', ['ceres', 'pluto', 'charon', 'haumea', 'makemake', 'quaoar', 'eris', 'sedna']],
    ['asteroids', ['vesta', 'pallas', 'psyche', 'eros', 'itokawa', 'ryugu', 'bennu', 'didymos', 'dimorphos', 'apophis', 'arrokoth']],
    ['flybys', flybys.slice().sort((a, b) => a.row[1] - b.row[1]).map(b => b.id)], ['comets', comets.map(b => b.id)], ['probes', probes.map(b => b.id)],
    ['exoplanets', exoHosts.flatMap(h => [h.id, ...h.planets.map(p => p.id)])], ['deep', dsos.map(b => b.id)],
    ['nearStars', starIds.filter(b => b.star.ly <= 16).map(b => b.id)], ['brightStars', starIds.filter(b => b.star.ly > 16).map(b => b.id)]];
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const searchText = b => [nameOf(b), ...(NAMES[b.id] || []), ...(b.dname || []), b.star && b.star.alt, ...((b.star && b.star.alts) || []), b.fname, b.cname, b.pname].filter(Boolean).join(' ');
  function renderMenu() {
    const q = norm((ui.search && ui.search.value) || '');
    const L = lang === 'fr' ? 1 : 0, conIds = Object.keys(CON).filter(id => CON[id].segs).sort((a, b) => CON[a].names[L].localeCompare(CON[b].names[L], lang));
    const conHtml = (() => { const list = conIds.filter(id => !q || norm(CON[id].names.join(' ') + ' ' + (CON_ALIAS[id] || '')).includes(q)); return list.length ? `<p class="mh">${esc(T[lang].groups.cons)}</p>` + list.map(id => `<button data-con="${id}">${esc(CON[id].names[L])}</button>`).join('') : ''; })();
    const html = MENU.map(([g, ids]) => { const list = ids.filter(id => !q || norm(searchText(byId[id])).includes(q)); if (!list.length) return '';
      return `<p class="mh">${esc(T[lang].groups[g])}</p>` + list.map(id => `<button data-id="${id}" class="${byId[id].type === 'moon' || byId[id].type === 'exo' ? 'sub' : ''}${id === 'ast' ? ' hot' : ''}">${esc(nameOf(byId[id]))}</button>`).join(''); }).join('') + conHtml;
    ui.menuList.innerHTML = (q ? '' : `<button class="rnd" id="rndBtn">${esc(t('surprise'))}</button>`) + (html || `<p class="mh">${esc(t('noResult'))}</p>`);
    ui.menuList.querySelectorAll('button').forEach(btn => btn.onpointerenter = () => { const b = byId[btn.dataset.id]; if (b && !b.loaded && b.tex) loadBody(b); });
    const rb = $('#rndBtn'); if (rb) rb.onclick = () => { const all = MENU.flatMap(m => m[1]).filter(id => id !== 'ast' && byId[id] !== focus); goTo(byId[all[Math.floor(Math.random() * all.length)]]); };
    ui.menuList.querySelectorAll('button[data-con]').forEach(btn => btn.onclick = () => { ui.menu.hidden = true; openCon(btn.dataset.con); });
    ui.menuList.querySelectorAll('button[data-id]').forEach(btn => btn.onclick = () => { const b = byId[btn.dataset.id]; ui.menu.hidden = true; b === ast ? backToAsteroid() : goTo(b); });
  }
  ui.search.addEventListener('input', renderMenu);
  ui.search.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const f = ui.menuList.querySelector('button'); if (f) f.click(); } });

  // ---------- UI text
  function refreshUI() {
    document.documentElement.lang = lang; if (!PAGE.open) document.title = t('pageTitle');
    document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
    document.querySelectorAll('[data-hen]').forEach(a => a.setAttribute('href', a.dataset[lang === 'fr' ? 'hfr' : 'hen']));
    document.querySelectorAll('[data-tl]').forEach(el => el.setAttribute('aria-label', t(el.dataset.tl)));
    ui.search.placeholder = t('searchPh'); ui.search.setAttribute('aria-label', t('searchPh'));
    const dkm = distNow(row, jdNow());
    $('#heroNameBtn').textContent = AST.des; $('#heroNameBtn').setAttribute('aria-label', t('astCard', { n: AST.des })); $('#heroCA').textContent = t('heroCA', { d: fmtKm(AST.dMin), w: fmtWhen(AST.jdCA) });
    { const r = TODAY_CA || NEXT_CA, b = $('#heroToday'); b.hidden = !r || r[0] === AST.des; if (r) b.textContent = t(TODAY_CA ? 'todayCA' : 'nextCA', { n: r[0], d: fmtKm(r[2] * AU), w: TODAY_CA ? new Date((r[1] - 2440587.5) * 86400000).toLocaleTimeString(lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }) : fmtWhen(r[1]) }); } $('#pillName').textContent = AST.des;
    $('#heroDist').textContent = t('fromEarth', { d: fmtKm(dkm) }); $('#heroLd').textContent = t('ld', { x: nf(dkm / LD, 1) });
    $('#statSize').textContent = '≈ ' + fmtM(AST.Dkm * 1000); $('#statSpeed').textContent = nf(AST.v, 1) + ' km/s'; $('#statData').textContent = t('snap');
    $('#pillDist').textContent = fmtKm(dkm);
    renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', t('cvLabel', { n: AST.des, d: fmtKm(dkm) }));
    const onSurface = mode === 'surface', flying = mode === 'flight';
    ui.hero.hidden = !onSurface; ui.pill.hidden = onSurface || flying; rectDirty = true; ui.hud.hidden = mode !== 'free';
    ui.primary.textContent = onSurface ? t('leave') : t('back'); ui.primary.disabled = flying; ui.gotoBtn.disabled = flying;
    ui.hint.textContent = onSurface ? t('hintSurface') : flying ? t('hintFlight') : mode === 'free' ? t('hintFree') : t('hintOrbit');
    ui.lblBtn.setAttribute('aria-checked', String(showLabels)); ui.conBtn.setAttribute('aria-checked', String(showConst)); ui.scaleBtn.setAttribute('aria-checked', String(!readable)); $('#fastBtn').setAttribute('aria-checked', String(fastMode));
    ui.lang.textContent = lang === 'en' ? 'FR' : 'EN'; ui.lang.setAttribute('aria-label', lang === 'en' ? 'Passer en français' : 'Switch to English');
    for (const b of bodies) b.label.textContent = nameOf(b);
    for (const l of skyLabels) l.el.textContent = l.names[lang === 'fr' ? 1 : 0];
    renderMenu(); if (cardBody) renderCard();
  }
  ui.primary.onclick = () => (mode === 'surface' ? leave() : backToAsteroid());
  ui.pill.onclick = backToAsteroid;
  ui.gotoBtn.onclick = e => { e.stopPropagation(); ui.disp.hidden = true; ui.menu.hidden = !ui.menu.hidden; if (!ui.menu.hidden) { ui.search.value = ''; renderMenu(); if (!coarse) ui.search.focus(); } };
  ui.dispBtn.onclick = e => { e.stopPropagation(); ui.menu.hidden = true; ui.disp.hidden = !ui.disp.hidden; };
  document.addEventListener('click', e => {
    if (!ui.menu.hidden && !ui.menu.contains(e.target) && e.target !== ui.gotoBtn) ui.menu.hidden = true;
    if (!ui.disp.hidden && !ui.disp.contains(e.target) && e.target !== ui.dispBtn) ui.disp.hidden = true;
  });
  ui.lblBtn.onclick = () => { showLabels = !showLabels; refreshUI(); };
  ui.conBtn.onclick = () => { showConst = !showConst; refreshUI(); };
  ui.scaleBtn.onclick = () => { readable = !readable; refreshUI(); };
  { const fb = $('#fsBtn'), de = document.documentElement;
    if (!de.requestFullscreen) fb.hidden = true;
    fb.onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : de.requestFullscreen(); } catch (e) {} ui.disp.hidden = true; };
    document.addEventListener('fullscreenchange', () => { fb.setAttribute('aria-checked', String(!!document.fullscreenElement)); rectDirty = true; }); }
  $('#fastBtn').onclick = () => { fastMode = !fastMode; try { localStorage.setItem('ca-fast', fastMode ? '1' : ''); } catch (e) {} applyQuality(); refreshUI(); };
  $('#credBtn').onclick = () => openCredits();
  $('#navFly').onclick = e => { e.preventDefault(); openFlybys(); };
  $('#navApo').onclick = e => { e.preventDefault(); goTo(byId.apophis); };
  async function shareLink(hash, text, btn) {
    const base = location.origin && location.origin !== 'null' && !/claude|localhost/.test(location.host) ? location.origin + '/' : 'https://closestasteroid.com/', url = base + (hash ? '#' + hash : '');
    try { if (navigator.share) { await navigator.share({ title: 'closestasteroid.com', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); const old = btn.textContent; btn.textContent = t('copied'); setTimeout(() => btn.textContent = old, 2000); } catch (e) {}
  }
  $('#heroNameBtn').onclick = () => openCard(ast);
  $('#heroToday').onclick = () => { const r = TODAY_CA || NEXT_CA, fb = r && flybys.find(b => b.row[0] === r[0]); fb ? openCard(fb) : openFlybys(); };
  $('#shareBtn').onclick = async () => {
    const url = location.origin && location.origin !== 'null' && !/claude|localhost/.test(location.host) ? location.origin + '/' : 'https://closestasteroid.com/';
    const text = t('shareText', { n: AST.des, d: fmtKm(distNow(row, jdNow())) });
    try { if (navigator.share) { await navigator.share({ title: 'closestasteroid.com', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); const sp = $('#shareBtn span'); sp.textContent = t('copied'); setTimeout(() => sp.textContent = t('share'), 2000); } catch (e) {}
  };
  ui.lang.onclick = () => { lang = lang === 'en' ? 'fr' : 'en'; try { localStorage.setItem('ca-lang', lang); } catch (e) {} refreshUI(); };
  addEventListener('resize', () => { resize(); if (mode === 'surface') { const y = surf.yaw, p = surf.pitch; setupSurface(); surf.yaw = y; surf.pitch = p; } });
  setInterval(() => { if (mode !== 'flight') refreshUI(); }, 30000);

  let started = false;
  const go = () => { releaseTex(); if (started) return; started = true; setupSurface(); applySurface(); refreshUI(); raf(); document.body.classList.add('ready'); setTimeout(openHash, 600); };
  function openHash() {
    const h = decodeURIComponent(location.hash.slice(1)).toLowerCase() || PAGE.open || ''; if (!h) return;
    if (h === 'flybys') return openFlybys();
    const b = byId[h] || bodies.find(x => nameOf(x).toLowerCase().replace(/\s+/g, '-') === h);
    if (b && b !== ast) goTo(b);
  }
  addEventListener('hashchange', () => { if (started && !fromPopstate) openHash(); });
  ast.loaded = true;
  if (texQueue) texQueue.unshift( // the asteroid under your feet first
    [ast.tex, tx => { ast.mesh.material.map = tx; ast.mesh.material.color.set(0xffffff); ast.mesh.material.needsUpdate = true; }, true],
    [ast.normal, tx => { ast.mesh.material.normalMap = tx; ast.mesh.material.normalScale.set(1.4, 1.4); ast.mesh.material.needsUpdate = true; }, false]);
  resize(); try { refreshUI(); } catch (e) {} loadShape(ast, go); setTimeout(go, 4000);
}
