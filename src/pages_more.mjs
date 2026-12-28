import fs from 'fs';
// More evergreen content (EN + FR): extra sections for existing guides, FAQs, and new pages.
// ADD[enPath] is inserted before the final "see in 3D" button of that guide; FAQ[enPath] becomes a visible FAQ + FAQPage data.

export const ADD = {
  'apophis-2029-guide/': {
    en: `<h2>Why Apophis once worried astronomers</h2>
<p>Apophis was discovered on 19 June 2004 by Roy Tucker, David Tholen and Fabrizio Bernardi at Kitt Peak, Arizona. In December 2004, with only a few months of observations, the chance that it would hit Earth in 2029 briefly rose to about 2.7%. It reached level 4 on the Torino scale, the highest rating any asteroid has ever received.</p>
<p>Older images found in archives, and new observations, quickly ruled out an impact in 2029. Small chances remained for 2036 and then 2068. In March 2021, radar measurements made during a more distant flyby sharpened the orbit enough for NASA to rule out any impact for at least the next hundred years.</p>
<h2>Why 2029 matters to science</h2>
<p>Asteroids of this size pass this close to Earth only about once every thousand years on average. For the first time, scientists will watch such an encounter in detail: how Earth’s gravity changes the asteroid’s spin, whether it triggers small landslides on its surface, and what its interior is made of. What we learn will help prepare for the day an asteroid needs to be deflected.</p>
<h2>How it compares</h2>
<table><tr><th></th><th>Distance from Earth’s surface</th></tr>
<tr><td>International Space Station</td><td>about 400 km</td></tr>
<tr><td>GPS satellites</td><td>about 20,200 km</td></tr>
<tr><td><strong>Apophis, 13 April 2029</strong></td><td><strong>about 31,600 km</strong></td></tr>
<tr><td>Geostationary satellites</td><td>about 35,800 km</td></tr>
<tr><td>The Moon</td><td>about 384,000 km (centre to centre)</td></tr></table>`,
    fr: `<h2>Pourquoi Apophis a inquiété les astronomes</h2>
<p>Apophis a été découvert le 19 juin 2004 par Roy Tucker, David Tholen et Fabrizio Bernardi, à Kitt Peak (Arizona). En décembre 2004, avec seulement quelques mois d’observations, la probabilité qu’il touche la Terre en 2029 est brièvement montée à environ 2,7 %. Il a atteint le niveau 4 sur l’échelle de Turin, le plus haut jamais attribué à un astéroïde.</p>
<p>Des images plus anciennes retrouvées dans les archives, puis de nouvelles observations, ont vite exclu un impact en 2029. De faibles probabilités subsistaient pour 2036, puis pour 2068. En mars 2021, des mesures radar faites lors d’un passage plus lointain ont assez précisé l’orbite pour que la NASA exclue tout impact pendant au moins cent ans.</p>
<h2>Pourquoi 2029 compte pour la science</h2>
<p>Un astéroïde de cette taille ne passe aussi près de la Terre qu’environ une fois tous les mille ans en moyenne. Pour la première fois, les scientifiques pourront observer une telle rencontre en détail : comment la gravité terrestre modifie la rotation de l’astéroïde, si elle déclenche de petits glissements de terrain à sa surface, et de quoi est fait son intérieur. Ces connaissances aideront à préparer le jour où il faudra dévier un astéroïde.</p>
<h2>Pour comparer</h2>
<table><tr><th></th><th>Distance à la surface de la Terre</th></tr>
<tr><td>Station spatiale internationale</td><td>environ 400 km</td></tr>
<tr><td>Satellites GPS</td><td>environ 20 200 km</td></tr>
<tr><td><strong>Apophis, 13 avril 2029</strong></td><td><strong>environ 31 600 km</strong></td></tr>
<tr><td>Satellites géostationnaires</td><td>environ 35 800 km</td></tr>
<tr><td>La Lune</td><td>environ 384 000 km (de centre à centre)</td></tr></table>`
  },
  'are-asteroids-dangerous/': {
    en: `<h2>The Torino scale, explained</h2>
<p>When a newly found asteroid has a small chance of hitting Earth in the next century, astronomers rate it on the Torino scale. It combines the probability of impact with the energy the impact would release.</p>
<table><tr><th>Level</th><th>Meaning</th></tr>
<tr><td>0 (white)</td><td>No hazard: the chance of a collision is zero or practically zero. Almost every known asteroid is here.</td></tr>
<tr><td>1 (green)</td><td>Normal: a routine discovery whose chance of impact is extremely low. New observations almost always bring it back to 0.</td></tr>
<tr><td>2–4 (yellow)</td><td>Deserves attention from astronomers. Apophis reached 4 in December 2004 before being cleared, and <a href="/asteroid-2024-yr4/">2024 YR4</a> reached 3 in January 2025.</td></tr>
<tr><td>5–7 (orange)</td><td>Threatening: a close encounter with a serious but uncertain risk. No asteroid has ever been rated this high.</td></tr>
<tr><td>8–10 (red)</td><td>Certain collision, with local (8), regional (9) or global (10) consequences.</td></tr></table>
<p>Specialists also use the Palermo scale, which compares an object’s risk with the natural background risk of an impact between now and the predicted date.</p>
<h2>Who protects the planet?</h2>
<p>NASA set up a Planetary Defense Coordination Office in 2016 to find and track potentially hazardous objects and to plan a response. ESA runs its own Planetary Defence Office and the Near-Earth Object Coordination Centre near Rome. Under the United Nations, the International Asteroid Warning Network shares information between observatories, and the Space Mission Planning Advisory Group brings space agencies together to prepare deflection missions. After DART, ESA’s Hera spacecraft, launched in October 2024, was sent to survey Dimorphos and measure the effects of the impact in detail.</p>`,
    fr: `<h2>L’échelle de Turin, expliquée</h2>
<p>Quand un astéroïde qui vient d’être découvert a une faible probabilité de toucher la Terre au cours du siècle, les astronomes le classent sur l’échelle de Turin. Elle combine la probabilité d’impact et l’énergie que libérerait l’impact.</p>
<table><tr><th>Niveau</th><th>Signification</th></tr>
<tr><td>0 (blanc)</td><td>Aucun danger : la probabilité de collision est nulle ou pratiquement nulle. Presque tous les astéroïdes connus sont à ce niveau.</td></tr>
<tr><td>1 (vert)</td><td>Normal : une découverte de routine, avec une probabilité d’impact extrêmement faible. De nouvelles observations la ramènent presque toujours à 0.</td></tr>
<tr><td>2 à 4 (jaune)</td><td>Mérite l’attention des astronomes. Apophis a atteint 4 en décembre 2004 avant d’être mis hors de cause, et <a href="/fr/asteroide-2024-yr4/">2024 YR4</a> a atteint 3 en janvier 2025.</td></tr>
<tr><td>5 à 7 (orange)</td><td>Menaçant : une rencontre proche avec un risque sérieux mais incertain. Aucun astéroïde n’a jamais été classé aussi haut.</td></tr>
<tr><td>8 à 10 (rouge)</td><td>Collision certaine, aux conséquences locales (8), régionales (9) ou mondiales (10).</td></tr></table>
<p>Les spécialistes utilisent aussi l’échelle de Palerme, qui compare le risque d’un objet au risque naturel d’impact d’ici la date prévue.</p>
<h2>Qui protège la planète ?</h2>
<p>La NASA a créé en 2016 un bureau de coordination de la défense planétaire, chargé de repérer et suivre les objets potentiellement dangereux et de préparer une réponse. L’ESA a son propre bureau de défense planétaire et son centre de coordination des objets géocroiseurs, près de Rome. Sous l’égide des Nations unies, le réseau international d’alerte aux astéroïdes (IAWN) partage les informations entre observatoires, et le groupe consultatif SMPAG réunit les agences spatiales pour préparer d’éventuelles missions de déviation. Après DART, la sonde Hera de l’ESA, lancée en octobre 2024, a été envoyée étudier Dimorphos pour mesurer en détail les effets de l’impact.</p>`
  },
  'how-big-are-asteroids/': {
    en: `<h2>The biggest asteroids</h2>
<table><tr><th>Asteroid</th><th>Diameter</th><th>Note</th></tr>
<tr><td>Ceres</td><td>about 940 km</td><td>Dwarf planet, orbited by NASA’s Dawn (2015–2018)</td></tr>
<tr><td>Vesta</td><td>about 525 km</td><td>Orbited by Dawn (2011–2012); sometimes visible to the naked eye</td></tr>
<tr><td>Pallas</td><td>about 510 km</td><td>Steeply tilted orbit</td></tr>
<tr><td>Hygiea</td><td>about 430 km</td><td>Nearly round</td></tr></table>
<p>All the asteroids of the main belt put together have less than 5% of the mass of our Moon, and Ceres alone holds about a third of it.</p>`,
    fr: `<h2>Les plus gros astéroïdes</h2>
<table><tr><th>Astéroïde</th><th>Diamètre</th><th>Remarque</th></tr>
<tr><td>Cérès</td><td>environ 940 km</td><td>Planète naine, étudiée en orbite par la sonde Dawn de la NASA (2015-2018)</td></tr>
<tr><td>Vesta</td><td>environ 525 km</td><td>Étudiée par Dawn (2011-2012) ; parfois visible à l’œil nu</td></tr>
<tr><td>Pallas</td><td>environ 510 km</td><td>Orbite très inclinée</td></tr>
<tr><td>Hygie</td><td>environ 430 km</td><td>Presque ronde</td></tr></table>
<p>Tous les astéroïdes de la ceinture principale réunis ont moins de 5 % de la masse de notre Lune, et Cérès en représente à elle seule environ un tiers.</p>`
  }
};

export const FAQ = {
  'how-big-are-asteroids/': {
    en: [['What is the largest asteroid?', 'Ceres, about 940 km across, in the main belt between Mars and Jupiter. It is also classed as a dwarf planet.'],
      ['How big are the asteroids that pass close to Earth?', 'Most of those passing closer than the Moon are a few metres to a few tens of metres across: the size of a car, a bus or a house. Larger ones pass much less often.'],
      ['Why is an asteroid’s size given as a range?', 'Because it is estimated from its brightness, and the same brightness can come from a small bright object or a larger dark one. Until its albedo is measured, the size stays uncertain by up to a factor of two.']],
    fr: [['Quel est le plus gros astéroïde ?', 'Cérès, environ 940 km de diamètre, dans la ceinture principale entre Mars et Jupiter. Elle est aussi classée comme planète naine.'],
      ['Quelle taille font les astéroïdes qui passent près de la Terre ?', 'La plupart de ceux qui passent plus près que la Lune mesurent de quelques mètres à quelques dizaines de mètres : la taille d’une voiture, d’un bus ou d’une maison. Les plus gros passent beaucoup plus rarement.'],
      ['Pourquoi la taille d’un astéroïde est-elle donnée sous forme de fourchette ?', 'Parce qu’elle est estimée à partir de son éclat, et qu’un même éclat peut venir d’un petit objet clair ou d’un objet plus gros et sombre. Tant que son albédo n’est pas mesuré, la taille reste incertaine, jusqu’à un facteur deux.']]
  },
  'are-asteroids-dangerous/': {
    en: [['Is an asteroid going to hit Earth soon?', 'No known asteroid larger than about 140 m has a significant chance of hitting Earth in the next hundred years. Small objects hit regularly but break up in the atmosphere.'],
      ['How often do asteroids hit Earth?', 'Dust and pebbles every day; objects of a few metres several times a year, usually exploding harmlessly high in the atmosphere; an object like Chelyabinsk (about 20 m) roughly once or twice a century.'],
      ['Could we stop an asteroid heading for Earth?', 'For a small or medium asteroid found years in advance, yes: NASA’s DART mission showed in 2022 that hitting an asteroid with a spacecraft can change its path.']],
    fr: [['Un astéroïde va-t-il bientôt toucher la Terre ?', 'Aucun astéroïde connu de plus d’environ 140 m n’a de probabilité significative de toucher la Terre dans les cent prochaines années. Les petits objets la touchent régulièrement mais se désintègrent dans l’atmosphère.'],
      ['À quelle fréquence les astéroïdes touchent-ils la Terre ?', 'Des poussières et des cailloux chaque jour ; des objets de quelques mètres plusieurs fois par an, qui explosent en général sans danger très haut dans l’atmosphère ; un objet comme celui de Tcheliabinsk (environ 20 m) environ une à deux fois par siècle.'],
      ['Pourrait-on arrêter un astéroïde qui se dirige vers la Terre ?', 'Pour un astéroïde petit ou moyen repéré des années à l’avance, oui : la mission DART de la NASA a montré en 2022 qu’en percutant un astéroïde avec une sonde, on peut modifier sa trajectoire.']]
  },
  'apophis-2029-guide/': {
    en: [['Will Apophis hit Earth in 2029?', 'No. Its orbit is known very precisely: it will pass about 31,600 km above Earth’s surface, and NASA has ruled out any impact for at least a century.'],
      ['What time is the Apophis flyby?', 'Closest approach is expected around 21:45 UTC on Friday 13 April 2029, which is 23:45 in France (summer time).'],
      ['Will I need a telescope to see Apophis?', 'No. From Europe, Africa and western Asia it should be visible to the naked eye as a moving point of light, if the sky is clear and dark. Binoculars make it easier to follow.']],
    fr: [['Apophis va-t-il toucher la Terre en 2029 ?', 'Non. Son orbite est connue très précisément : il passera à environ 31 600 km au-dessus de la surface de la Terre, et la NASA a exclu tout impact pendant au moins un siècle.'],
      ['À quelle heure passera Apophis ?', 'Le passage au plus près est attendu vers 21 h 45 UTC le vendredi 13 avril 2029, soit vers 23 h 45 en France (heure d’été).'],
      ['Faudra-t-il un télescope pour voir Apophis ?', 'Non. Depuis l’Europe, l’Afrique et l’ouest de l’Asie, il devrait être visible à l’œil nu comme un point lumineux qui se déplace, si le ciel est dégagé et sombre. Des jumelles aideront à le suivre.']]
  },
  'asteroid-comet-meteor-difference/': {
    en: [['Is a shooting star a falling star?', 'No. A shooting star is a meteor: a small piece of space debris, often smaller than a grain of sand, burning up in the atmosphere. It has nothing to do with stars.'],
      ['What is the difference between a meteor and a meteorite?', 'The meteor is the streak of light in the sky; the meteorite is the piece of rock or metal that survives and lands on the ground.'],
      ['Can an asteroid become a comet?', 'Some objects blur the line: a few “active asteroids” release dust, and some old comets that have lost their ice look like asteroids. The difference mostly comes down to how much ice they contain.']],
    fr: [['Une étoile filante est-elle une étoile qui tombe ?', 'Non. Une étoile filante est un météore : un petit débris venu de l’espace, souvent plus petit qu’un grain de sable, qui se consume dans l’atmosphère. Cela n’a rien à voir avec les étoiles.'],
      ['Quelle est la différence entre un météore et une météorite ?', 'Le météore est la traînée de lumière dans le ciel ; la météorite est le morceau de roche ou de métal qui survit et tombe au sol.'],
      ['Un astéroïde peut-il devenir une comète ?', 'Certains objets brouillent la frontière : quelques « astéroïdes actifs » libèrent de la poussière, et de vieilles comètes qui ont perdu leur glace ressemblent à des astéroïdes. La différence tient surtout à la quantité de glace qu’ils contiennent.']]
  },
  'how-asteroids-are-found/': {
    en: [['How many near-Earth asteroids are known?', 'Tens of thousands, and several thousand new ones are found every year. The Minor Planet Center and NASA/JPL keep the up-to-date counts.'],
      ['Can amateurs discover asteroids?', 'Yes. Amateur astronomers have discovered many asteroids and still play a useful role in follow-up observations that confirm new discoveries and refine their orbits.'],
      ['Why are some asteroids only found after they pass?', 'Small asteroids coming from the direction of the Sun are hidden in daylight glare, so ground-based telescopes cannot see them until they are on the night side of Earth.']],
    fr: [['Combien d’astéroïdes géocroiseurs connaît-on ?', 'Des dizaines de milliers, et plusieurs milliers de nouveaux sont découverts chaque année. Le Minor Planet Center et la NASA/JPL tiennent les décomptes à jour.'],
      ['Les amateurs peuvent-ils découvrir des astéroïdes ?', 'Oui. Des astronomes amateurs ont découvert de nombreux astéroïdes et jouent toujours un rôle utile dans les observations de suivi qui confirment les découvertes et précisent les orbites.'],
      ['Pourquoi certains astéroïdes ne sont-ils découverts qu’après leur passage ?', 'Les petits astéroïdes qui arrivent depuis la direction du Soleil sont noyés dans la lumière du jour : les télescopes au sol ne peuvent les voir qu’une fois passés du côté nuit de la Terre.']]
  }
};

// New pages: [enPath, frPath, (fr) => ({ title, desc, body, faq?, kind? })]
export const MORE = [
['asteroid-missions/', 'fr/missions-vers-les-asteroides/', (fr) => fr ? {
  title: 'Les sondes qui ont visité des astéroïdes : toutes les grandes missions',
  desc: 'Galileo, NEAR Shoemaker, Hayabusa, Dawn, OSIRIS-REx, DART, Lucy, Psyche, Hera, Tianwen-2 : les missions vers les astéroïdes et ce qu’elles ont découvert.',
  body: `<h1>Les sondes qui ont visité des astéroïdes</h1>
<p>Depuis 1991, plus d’une douzaine de sondes ont survolé, photographié, touché ou même rapporté sur Terre des morceaux d’astéroïdes. Ces missions ont montré que ces petits corps sont bien plus variés qu’on ne l’imaginait : tas de cailloux, blocs de métal, astéroïdes doubles ou à lune. Voici les grandes étapes.</p>
<h2>Les premiers survols</h2>
<p>En 1991, la sonde Galileo de la NASA, en route vers Jupiter, réalise le premier survol d’un astéroïde : Gaspra. Deux ans plus tard, elle découvre qu’Ida possède une petite lune, Dactyle : c’est la première preuve qu’un astéroïde peut avoir un satellite.</p>
<h2>Se poser sur un astéroïde</h2>
<p>La sonde NEAR Shoemaker de la NASA se met en orbite autour d’Éros en 2000, l’étudie pendant un an, puis s’y pose le 12 février 2001 : c’est le premier atterrissage sur un astéroïde, alors que la sonde n’avait pas été conçue pour cela.</p>
<h2>Rapporter des échantillons</h2>
<table><tr><th>Mission</th><th>Astéroïde</th><th>Retour sur Terre</th></tr>
<tr><td>Hayabusa (Japon)</td><td>Itokawa</td><td>2010 : premiers grains d’astéroïde rapportés sur Terre</td></tr>
<tr><td>Hayabusa2 (Japon)</td><td>Ryugu</td><td>Décembre 2020 : environ 5 g d’un astéroïde riche en carbone</td></tr>
<tr><td>OSIRIS-REx (NASA)</td><td>Bennu</td><td>24 septembre 2023 : environ 120 g, le plus gros échantillon d’astéroïde</td></tr></table>
<p>Ces échantillons contiennent des minéraux formés en présence d’eau et des molécules organiques, dont des acides aminés : ils aident à comprendre d’où viennent l’eau et les briques de la vie sur Terre. La Chine a lancé en mai 2025 la sonde Tianwen-2, qui doit rapporter des échantillons du petit astéroïde géocroiseur Kamoʻoalewa.</p>
<h2>Les géants de la ceinture</h2>
<p>La sonde Dawn de la NASA est la première à s’être mise en orbite autour de deux corps différents : Vesta (2011-2012), puis Cérès (2015-2018). Elle a révélé sur Cérès des taches très brillantes, des dépôts de sels laissés par une eau salée venue de l’intérieur.</p>
<h2>Dévier un astéroïde</h2>
<p>Le 26 septembre 2022, la sonde DART de la NASA a percuté volontairement Dimorphos, la petite lune de l’astéroïde Didymos, à environ 6 km/s. L’orbite de Dimorphos autour de Didymos a été raccourcie d’environ 32 minutes : c’est la première fois que l’humanité modifie le mouvement d’un corps céleste. La sonde Hera de l’ESA, lancée en octobre 2024, a été envoyée sur place pour mesurer les effets de l’impact.</p>
<h2>Les missions en cours</h2>
<p><strong>Lucy</strong> (NASA, lancée en 2021) part explorer les astéroïdes troyens, qui partagent l’orbite de Jupiter. En chemin, elle a survolé Dinkinesh en 2023, découvrant que sa lune était faite de deux lobes collés, puis Donaldjohanson en 2025. <strong>Psyche</strong> (NASA, lancée en octobre 2023) doit atteindre en 2029 l’astéroïde (16) Psyché, peut-être le cœur métallique d’une ancienne planète en formation. <strong>OSIRIS-APEX</strong>, l’ancienne OSIRIS-REx, est en route pour rejoindre <a href="/fr/guide-apophis-2029/">Apophis</a> juste après son passage près de la Terre en avril 2029.</p>
<h2>Et les comètes ?</h2>
<p>La sonde européenne Rosetta a accompagné la comète 67P/Tchourioumov-Guérassimenko de 2014 à 2016, et son atterrisseur Philae s’y est posé en novembre 2014 : une première sur une comète. Pour la différence entre comètes et astéroïdes, voir <a href="/fr/asteroide-comete-meteore-difference/">astéroïde, comète, météore</a>.</p>
<a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>`,
  faq: [['Quel est le premier astéroïde visité par une sonde ?', 'Gaspra, survolé par la sonde Galileo de la NASA en octobre 1991.'],
    ['A-t-on déjà rapporté des morceaux d’astéroïde sur Terre ?', 'Oui : le Japon depuis Itokawa (2010) et Ryugu (2020), et la NASA depuis Bennu (2023).'],
    ['A-t-on déjà dévié un astéroïde ?', 'Oui, à titre de test : en 2022, la sonde DART a modifié l’orbite de Dimorphos autour de Didymos d’environ 32 minutes.']]
} : {
  title: 'Spacecraft that visited asteroids: every major mission',
  desc: 'Galileo, NEAR Shoemaker, Hayabusa, Dawn, OSIRIS-REx, DART, Lucy, Psyche, Hera, Tianwen-2: the missions to asteroids and what they discovered.',
  body: `<h1>Spacecraft that visited asteroids</h1>
<p>Since 1991, more than a dozen spacecraft have flown past, photographed, touched or even brought back pieces of asteroids. These missions showed that these small bodies are far more varied than expected: rubble piles, blocks of metal, double asteroids and asteroids with moons. Here are the milestones.</p>
<h2>The first flybys</h2>
<p>In 1991, NASA’s Galileo spacecraft, on its way to Jupiter, made the first flyby of an asteroid: Gaspra. Two years later it found that Ida has a small moon, Dactyl — the first proof that an asteroid can have a satellite.</p>
<h2>Landing on an asteroid</h2>
<p>NASA’s NEAR Shoemaker went into orbit around Eros in 2000, studied it for a year, then touched down on 12 February 2001: the first landing on an asteroid, by a spacecraft that was never designed to land.</p>
<h2>Bringing samples home</h2>
<table><tr><th>Mission</th><th>Asteroid</th><th>Return to Earth</th></tr>
<tr><td>Hayabusa (Japan)</td><td>Itokawa</td><td>2010: the first asteroid grains brought to Earth</td></tr>
<tr><td>Hayabusa2 (Japan)</td><td>Ryugu</td><td>December 2020: about 5 g from a carbon-rich asteroid</td></tr>
<tr><td>OSIRIS-REx (NASA)</td><td>Bennu</td><td>24 September 2023: about 120 g, the largest asteroid sample</td></tr></table>
<p>These samples contain minerals formed in the presence of water and organic molecules, including amino acids: they help explain where Earth’s water and the building blocks of life came from. In May 2025 China launched Tianwen-2, which is to bring back samples from the small near-Earth asteroid Kamoʻoalewa.</p>
<h2>The giants of the belt</h2>
<p>NASA’s Dawn was the first spacecraft to orbit two different bodies: Vesta (2011–2012), then Ceres (2015–2018). On Ceres it revealed very bright spots, salt deposits left by briny water from inside.</p>
<h2>Deflecting an asteroid</h2>
<p>On 26 September 2022, NASA’s DART spacecraft deliberately hit Dimorphos, the small moon of asteroid Didymos, at about 6 km/s. Dimorphos’s orbit around Didymos was shortened by about 32 minutes: the first time humanity changed the motion of a celestial body. ESA’s Hera spacecraft, launched in October 2024, was sent there to measure the effects of the impact.</p>
<h2>Missions under way</h2>
<p><strong>Lucy</strong> (NASA, launched 2021) is heading to the Trojan asteroids, which share Jupiter’s orbit. On the way it flew past Dinkinesh in 2023 — finding that its moon is made of two lobes stuck together — and Donaldjohanson in 2025. <strong>Psyche</strong> (NASA, launched October 2023) is due to reach asteroid (16) Psyche in 2029, possibly the metal core of an early planet. <strong>OSIRIS-APEX</strong>, formerly OSIRIS-REx, is on its way to meet <a href="/apophis-2029-guide/">Apophis</a> just after its close pass by Earth in April 2029.</p>
<h2>What about comets?</h2>
<p>ESA’s Rosetta accompanied comet 67P/Churyumov–Gerasimenko from 2014 to 2016, and its Philae lander touched down in November 2014 — a first on a comet. For how comets differ from asteroids, see <a href="/asteroid-comet-meteor-difference/">asteroid, comet, meteor</a>.</p>
<a class="big" href="/">See today’s asteroid in 3D</a>`,
  faq: [['What was the first asteroid visited by a spacecraft?', 'Gaspra, flown past by NASA’s Galileo in October 1991.'],
    ['Have pieces of asteroids been brought to Earth?', 'Yes: by Japan from Itokawa (2010) and Ryugu (2020), and by NASA from Bennu (2023).'],
    ['Has an asteroid ever been deflected?', 'Yes, as a test: in 2022 NASA’s DART changed the orbit of Dimorphos around Didymos by about 32 minutes.']]
}],
['how-fast-do-asteroids-travel/', 'fr/vitesse-des-asteroides/', (fr, h) => {
  // Live figures, recomputed at every build from the NASA/JPL data the robot refreshes each night
  const cad = JSON.parse(fs.readFileSync('src/cad.json', 'utf8')).rows.map(r => r[3]).sort((a, b) => a - b);
  let ex = null; try { ex = JSON.parse(fs.readFileSync('data/extra.json', 'utf8')); } catch (e) {}
  const med = a => a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
  const k1 = x => x.toLocaleString(fr ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const kmh = x => h.num(Math.round(x * 3600 / 1000) * 1000, fr);
  const n = cad.length, lo = cad[0], mid = med(cad), hi = cad[n - 1];
  const rec = ex ? ex.records.map(r => r.v).sort((a, b) => a - b) : [];
  const apo = ex ? ex.upcoming.find(r => /Apophis/.test(r.name)) : null;
  const apoTxt = apo ? (fr ? `<tr><td>Apophis, 13 avril 2029 (NASA/JPL)</td><td>${k1(apo.v)} km/s</td><td>${kmh(apo.v)} km/h</td></tr>` : `<tr><td>Apophis, 13 April 2029 (NASA/JPL)</td><td>${k1(apo.v)} km/s</td><td>${kmh(apo.v)} km/h</td></tr>`) : '';
  const recTxt = rec.length ? (fr ? ` Pour les ${rec.length} passages les plus proches jamais mesurés (voir <a href="/fr/passages-les-plus-proches/">les records</a>), la vitesse médiane monte à ${k1(med(rec))} km/s : plus un astéroïde passe près, plus la Terre l’accélère.` : ` For the ${rec.length} closest flybys ever measured (see <a href="/closest-asteroid-flybys-ever/">the records</a>), the median speed rises to ${k1(med(rec))} km/s: the closer an asteroid passes, the more Earth speeds it up.`) : '';
  return fr ? {
    title: 'À quelle vitesse vont les astéroïdes ? Les vraies vitesses près de la Terre',
    desc: 'La vitesse des astéroïdes qui passent près de la Terre, d’après les données NASA/JPL du moment, pourquoi aucun ne peut nous toucher à moins de 11 km/s, et des comparaisons simples.',
    updated: '2026-12-14',
    body: `<h1>À quelle vitesse vont les astéroïdes ?</h1>
<p>Les astéroïdes qui passent près de la Terre la croisent en général à <strong>5 à 20 km/s</strong> environ, soit de 18 000 à 72 000 km/h. À 10 km/s, un astéroïde ferait Paris–New York (environ 5 800 km) en moins de 10 minutes, et la distance Terre-Lune (384 400 km) en un peu moins de 11 heures.</p>
<h2>Les vitesses des passages du moment</h2>
<p>Parmi les ${n} astéroïdes qui passent à moins de 0,05 unité astronomique (environ 7,5 millions de km) de la Terre entre la semaine dernière et les deux prochaines semaines, d’après la NASA/JPL, la vitesse au plus près va de ${k1(lo)} à ${k1(hi)} km/s. La moitié dépasse <strong>${k1(mid)} km/s</strong> (${kmh(mid)} km/h).${recTxt}</p>
<table><tr><th>Objet</th><th>Vitesse</th><th>En km/h</th></tr>
<tr><td>Vitesse médiane des passages de cette période</td><td>${k1(mid)} km/s</td><td>${kmh(mid)} km/h</td></tr>
${apoTxt}
<tr><td>Météore de Tcheliabinsk, 15 février 2013 (NASA/JPL)</td><td>18,6 km/s</td><td>${kmh(18.6)} km/h</td></tr>
<tr><td>La Terre autour du Soleil (vitesse moyenne, NASA)</td><td>29,8 km/s</td><td>${kmh(29.78)} km/h</td></tr></table>
<p class="note">Ce tableau est recalculé à chaque mise à jour du site avec les données de la NASA/JPL.</p>
<h2>Vitesse par rapport à quoi ?</h2>
<p>Autour du Soleil, un astéroïde géocroiseur file à peu près aussi vite que la Terre, environ 30 km/s. Mais la Terre et lui tournent dans le même sens : ce qui compte pour un passage, c’est la <strong>vitesse relative</strong>, la différence entre les deux mouvements. C’est elle que la NASA/JPL publie pour chaque approche (« v relative ») et que ce site affiche.</p>
<h2>Pourquoi jamais moins de 11 km/s à l’impact ?</h2>
<p>En approchant, l’astéroïde est attiré et accéléré par la Terre. Même un objet qui arriverait presque à l’arrêt atteindrait la surface (en l’absence d’atmosphère) à au moins la <strong>vitesse de libération</strong> de la Terre, 11,2 km/s. C’est pourquoi les météoroïdes entrent dans l’atmosphère entre environ 11 et 72 km/s.</p>
<h2>Et 72 km/s au maximum ?</h2>
<p>Un objet lié au Soleil ne peut pas, à la distance de la Terre, dépasser environ 42 km/s (la vitesse de libération du Soleil à cette distance, 29,8 × √2). S’il arrive de face, sa vitesse s’ajoute aux 29,8 km/s de la Terre : environ 72 km/s. Les plus rapides sont des poussières de comètes sur des orbites inclinées ou à contresens ; les astéroïdes géocroiseurs, sur des orbites proches de celle de la Terre, sont en général bien plus lents.</p>
<h2>La vitesse change tout à l’impact</h2>
<p>L’énergie d’un impact grandit comme le carré de la vitesse : deux fois plus vite, c’est quatre fois plus d’énergie. L’objet de Tcheliabinsk, d’environ 18 m, a libéré à 18,6 km/s l’énergie d’environ 440 kilotonnes de TNT en explosant à 23 km d’altitude. Pour savoir ce que provoque un astéroïde selon sa taille, voir <a href="/fr/asteroides-dangereux/">les astéroïdes sont-ils dangereux ?</a></p>
<a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>`,
    faq: [['À quelle vitesse va un astéroïde ?', `Ceux qui passent près de la Terre la croisent en général à 5 à 20 km/s. Pour les passages du moment, d’après la NASA/JPL, la vitesse médiane est de ${k1(mid)} km/s, soit environ ${kmh(mid)} km/h.`],
      ['Quelle est la vitesse minimale d’un astéroïde qui touche la Terre ?', 'Environ 11 km/s : la gravité terrestre accélère tout objet qui tombe sur la Terre jusqu’à au moins sa vitesse de libération, 11,2 km/s.'],
      ['Un astéroïde peut-il aller plus vite que la Terre ?', 'Oui. Par rapport à la Terre, un objet qui arrive de face peut atteindre environ 72 km/s, mais c’est surtout le cas de poussières de comètes ; les astéroïdes géocroiseurs sont en général bien plus lents.']]
  } : {
    title: 'How fast do asteroids travel? Real speeds near Earth',
    desc: 'How fast the asteroids passing Earth are going, from current NASA/JPL data, why none can hit us at less than 11 km/s, and simple comparisons.',
    updated: '2026-12-14',
    body: `<h1>How fast do asteroids travel?</h1>
<p>Asteroids passing close to Earth usually fly by at about <strong>5 to 20 km/s</strong>, or 18,000 to 72,000 km/h (11,000 to 45,000 mph). At 10 km/s an asteroid would cross from London to New York (about 5,600 km) in under 10 minutes, and cover the Earth–Moon distance (384,400 km) in just under 11 hours.</p>
<h2>Speeds of the current flybys</h2>
<p>Among the ${n} asteroids passing within 0.05 astronomical units (about 7.5 million km) of Earth between last week and the next two weeks, according to NASA/JPL, the speed at closest approach ranges from ${k1(lo)} to ${k1(hi)} km/s. Half of them are faster than <strong>${k1(mid)} km/s</strong> (${kmh(mid)} km/h).${recTxt}</p>
<table><tr><th>Object</th><th>Speed</th><th>In km/h</th></tr>
<tr><td>Median speed of this period’s flybys</td><td>${k1(mid)} km/s</td><td>${kmh(mid)} km/h</td></tr>
${apoTxt}
<tr><td>Chelyabinsk meteor, 15 February 2013 (NASA/JPL)</td><td>18.6 km/s</td><td>${kmh(18.6)} km/h</td></tr>
<tr><td>Earth around the Sun (average, NASA)</td><td>29.8 km/s</td><td>${kmh(29.78)} km/h</td></tr></table>
<p class="note">This table is recalculated at every update of the site from NASA/JPL data.</p>
<h2>Speed relative to what?</h2>
<p>Around the Sun, a near-Earth asteroid moves about as fast as Earth, roughly 30 km/s. But both travel in the same direction, so what matters for a flyby is the <strong>relative speed</strong>, the difference between the two motions. That is the figure NASA/JPL publishes for each close approach (“V relative”) and the one this site shows.</p>
<h2>Why never less than 11 km/s on impact?</h2>
<p>As it approaches, an asteroid is pulled and sped up by Earth. Even an object arriving almost at rest would reach the surface (ignoring the air) at no less than Earth’s <strong>escape velocity</strong>, 11.2 km/s. That is why meteoroids enter the atmosphere at about 11 to 72 km/s.</p>
<h2>Why 72 km/s at most?</h2>
<p>At Earth’s distance from the Sun, an object still bound to the Sun cannot move faster than about 42 km/s (the Sun’s escape velocity there, 29.8 × √2). If it comes head-on, its speed adds to Earth’s 29.8 km/s: about 72 km/s. The fastest are comet dust on tilted or backward orbits; near-Earth asteroids, on orbits similar to Earth’s, are usually much slower.</p>
<h2>Speed is what makes an impact powerful</h2>
<p>The energy of an impact grows with the square of the speed: twice as fast means four times the energy. The Chelyabinsk object, about 18 m across, released at 18.6 km/s the energy of about 440 kilotons of TNT, exploding 23 km above the ground. For what happens depending on size, see <a href="/are-asteroids-dangerous/">are asteroids dangerous?</a></p>
<a class="big" href="/">See today’s asteroid in 3D</a>`,
    faq: [['How fast does an asteroid travel?', `Those passing close to Earth usually fly by at 5 to 20 km/s. For the current flybys, according to NASA/JPL, the median speed is ${k1(mid)} km/s, or about ${kmh(mid)} km/h.`],
      ['What is the slowest an asteroid can hit Earth?', 'About 11 km/s: Earth’s gravity speeds up anything falling onto it to at least its escape velocity, 11.2 km/s.'],
      ['Can an asteroid go faster than Earth?', 'Yes. Relative to Earth, an object coming head-on can reach about 72 km/s, but that is mostly comet dust; near-Earth asteroids are usually much slower.']]
  };
}],
['asteroid-2024-yr4/', 'fr/asteroide-2024-yr4/', (fr) => fr ? {
    title: 'Astéroïde 2024 YR4 : va-t-il toucher la Terre ou la Lune en 2032 ?',
    desc: 'Non : la NASA et l’ESA ont exclu tout impact de 2024 YR4 le 22 décembre 2032, sur la Terre comme sur la Lune. Taille, dates et chiffres, et pourquoi le risque est monté puis retombé.',
    updated: '2026-12-21',
    body: `<h1>Astéroïde 2024 YR4 : va-t-il toucher la Terre ou la Lune en 2032 ?</h1>
<p><strong>Non, ni l’une ni l’autre.</strong> Le risque pour la Terre a été écarté en février 2025. Le risque pour la Lune l’a été en mars 2026, grâce au télescope spatial James Webb. Le 22 décembre 2032, 2024 YR4 passera à environ <strong>21 200 km de la Lune</strong>, soit à peu près six fois le diamètre de la Lune.</p>
<h2>L’essentiel en chiffres</h2>
<table><tr><th></th><th>2024 YR4</th></tr>
<tr><td>Découverte</td><td>27 décembre 2024, par le télescope ATLAS de Río Hurtado, au Chili</td></tr>
<tr><td>Taille</td><td>53 à 67 m, mesurée en infrarouge par le télescope James Webb</td></tr>
<tr><td>Risque maximal annoncé pour la Terre</td><td>3,1 % le 18 février 2025</td></tr>
<tr><td>Risque maximal annoncé pour la Lune</td><td>4,3 %, en 2025</td></tr>
<tr><td>Risque d’impact en 2032 aujourd’hui</td><td>Exclu pour la Lune, plus de risque notable pour la Terre</td></tr></table>
<h2>Comment le risque est monté, puis retombé</h2>
<table><tr><th>Date</th><th>Ce qui s’est passé</th></tr>
<tr><td>25 décembre 2024</td><td>L’astéroïde passe près de la Terre, deux jours avant d’être découvert.</td></tr>
<tr><td>27 janvier 2025</td><td>La probabilité d’un impact sur la Terre le 22 décembre 2032 dépasse 1 %. Il est classé au niveau 3 de l’échelle de Turin.</td></tr>
<tr><td>18 février 2025</td><td>La probabilité atteint son maximum : 3,1 %.</td></tr>
<tr><td>19 février 2025</td><td>De nouvelles observations la font tomber à 1,5 %.</td></tr>
<tr><td>24 février 2025</td><td>Elle n’est plus que de 0,004 % : l’alerte est levée pour la Terre.</td></tr>
<tr><td>2 avril 2025</td><td>Il reste 3,8 % de probabilité d’un impact sur la Lune, puis 4,3 % après d’autres mesures.</td></tr>
<tr><td>18 et 26 février 2026</td><td>Le télescope James Webb retrouve l’astéroïde, extrêmement faible, à des millions de kilomètres.</td></tr>
<tr><td>5 mars 2026</td><td>L’ESA annonce, avec la NASA et l’équipe de Webb, que l’impact sur la Lune est exclu.</td></tr></table>
<h2>Pourquoi la probabilité monte-t-elle avant de tomber à zéro ?</h2>
<p>Juste après une découverte, l’orbite est mal connue : pour une date lointaine, l’astéroïde peut se trouver n’importe où dans une très longue zone. Chaque nouvelle observation raccourcit cette zone. Tant que la Terre reste dedans, elle en occupe une part de plus en plus grande et la probabilité augmente. Puis, le plus souvent, la zone rétrécit encore, la Terre se retrouve dehors, et la probabilité s’effondre. Une hausse n’est donc pas le signe que l’astéroïde « se rapproche » : c’est le calcul qui se précise.</p>
<h2>Et s’il avait touché la Terre ?</h2>
<p>D’après la NASA, un objet de cette taille exploserait probablement dans l’atmosphère. Selon sa taille exacte et le lieu, il pourrait briser des vitres ou causer de légers dégâts dans une ville ; au-dessus de l’océan, un tsunami important serait peu probable. Pour les autres tailles, voir <a href="/fr/asteroides-dangereux/">les astéroïdes sont-ils dangereux ?</a></p>
<h2>Quand le reverra-t-on ?</h2>
<p>2024 YR4 revient dans le voisinage de la Terre en 2028, à environ 20 fois la distance de la Lune, sans aucun risque d’impact. Les astronomes pourront alors l’observer de nouveau. Pour les passages d’astéroïdes plus gros, voir <a href="/fr/prochains-grands-passages/">les prochains grands passages</a> et <a href="/fr/guide-apophis-2029/">Apophis le 13 avril 2029</a>.</p>
<a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>`,
    faq: [['L’astéroïde 2024 YR4 va-t-il toucher la Terre en 2032 ?', 'Non. La probabilité a atteint 3,1 % le 18 février 2025, puis est tombée à 0,004 % le 24 février 2025. La NASA conclut qu’il ne présente pas de risque notable pour la Terre en 2032 ni après.'],
      ['2024 YR4 va-t-il toucher la Lune ?', 'Non. Les observations du télescope James Webb des 18 et 26 février 2026 ont exclu cet impact : l’astéroïde passera à environ 21 200 km de la Lune le 22 décembre 2032.'],
      ['Quelle est la taille de 2024 YR4 ?', 'Entre 53 et 67 m, d’après les mesures infrarouges du télescope James Webb en mars 2025. Les premières estimations allaient de 40 à 90 m.']]
  } : {
    title: 'Asteroid 2024 YR4: will it hit Earth or the Moon in 2032?',
    desc: 'No: NASA and ESA have ruled out an impact by 2024 YR4 on 22 December 2032, on Earth and on the Moon. Its size, dates and figures, and why the risk rose before it fell.',
    updated: '2026-12-21',
    body: `<h1>Asteroid 2024 YR4: will it hit Earth or the Moon in 2032?</h1>
<p><strong>No, neither.</strong> The risk to Earth was dismissed in February 2025. The risk to the Moon was ruled out in March 2026, thanks to the James Webb Space Telescope. On 22 December 2032, 2024 YR4 will pass about <strong>21,200 km (13,200 miles) from the Moon</strong>, roughly six times the Moon’s own width.</p>
<h2>Key figures</h2>
<table><tr><th></th><th>2024 YR4</th></tr>
<tr><td>Discovery</td><td>27 December 2024, by the ATLAS telescope in Río Hurtado, Chile</td></tr>
<tr><td>Size</td><td>53 to 67 m (174 to 220 ft), measured in infrared by the Webb telescope</td></tr>
<tr><td>Highest risk announced for Earth</td><td>3.1% on 18 February 2025</td></tr>
<tr><td>Highest risk announced for the Moon</td><td>4.3%, in 2025</td></tr>
<tr><td>Risk of a 2032 impact today</td><td>Ruled out for the Moon, no significant risk for Earth</td></tr></table>
<h2>How the risk rose, then fell</h2>
<table><tr><th>Date</th><th>What happened</th></tr>
<tr><td>25 December 2024</td><td>The asteroid passes close to Earth, two days before it is discovered.</td></tr>
<tr><td>27 January 2025</td><td>The chance of an Earth impact on 22 December 2032 passes 1%. It is rated 3 on the Torino scale.</td></tr>
<tr><td>18 February 2025</td><td>The probability peaks at 3.1%.</td></tr>
<tr><td>19 February 2025</td><td>New observations bring it down to 1.5%.</td></tr>
<tr><td>24 February 2025</td><td>It is down to 0.004%: the alert is over for Earth.</td></tr>
<tr><td>2 April 2025</td><td>A 3.8% chance of hitting the Moon remains, later 4.3% after more measurements.</td></tr>
<tr><td>18 and 26 February 2026</td><td>The Webb telescope finds the asteroid again, extremely faint and millions of kilometres away.</td></tr>
<tr><td>5 March 2026</td><td>ESA announces, with NASA and the Webb team, that a Moon impact is ruled out.</td></tr></table>
<h2>Why does the probability rise before it drops to zero?</h2>
<p>Just after a discovery, the orbit is poorly known: on a distant date, the asteroid could be anywhere in a very long zone. Each new observation shortens that zone. As long as Earth is still inside it, Earth takes up a growing share of it and the probability goes up. Then, most of the time, the zone shrinks further, Earth falls outside it, and the probability collapses. A rising number does not mean the asteroid is “getting closer”: it means the calculation is getting sharper.</p>
<h2>What if it had hit Earth?</h2>
<p>According to NASA, an object this size would probably explode in the atmosphere. Depending on its exact size and the place, it could break windows or cause minor damage across a city; over the ocean, a significant tsunami would be unlikely. For other sizes, see <a href="/are-asteroids-dangerous/">are asteroids dangerous?</a></p>
<h2>When will we see it again?</h2>
<p>2024 YR4 comes back to Earth’s neighbourhood in 2028, at about 20 times the Moon’s distance, with no chance of impact. Astronomers will be able to observe it again then. For flybys of bigger asteroids, see <a href="/coming-asteroid-flybys/">big flybys coming up</a> and <a href="/apophis-2029-guide/">Apophis on 13 April 2029</a>.</p>
<a class="big" href="/">See today’s asteroid in 3D</a>`,
    faq: [['Will asteroid 2024 YR4 hit Earth in 2032?', 'No. The probability peaked at 3.1% on 18 February 2025, then fell to 0.004% on 24 February 2025. NASA concludes that it poses no significant risk to Earth in 2032 and beyond.'],
      ['Will 2024 YR4 hit the Moon?', 'No. Webb telescope observations on 18 and 26 February 2026 ruled it out: the asteroid will pass about 21,200 km (13,200 miles) from the Moon on 22 December 2032.'],
      ['How big is 2024 YR4?', 'Between 53 and 67 m (174 to 220 ft), from Webb’s infrared measurements in March 2025. The first estimates ranged from 40 to 90 m.']]
}],
['what-is-the-asteroid-belt/', 'fr/ceinture-d-asteroides/', (fr) => fr ? {
    title: 'La ceinture d’astéroïdes : où elle est, combien d’astéroïdes, est-elle dangereuse ?',
    desc: 'La ceinture principale entre Mars et Jupiter : sa distance, 1,1 à 1,9 million d’astéroïdes de plus d’1 km, une masse totale inférieure à celle de la Lune, et pourquoi les sondes la traversent sans danger.',
    updated: '2026-12-28',
    body: `<h1>Qu’est-ce que la ceinture d’astéroïdes ?</h1>
<p>La <strong>ceinture principale d’astéroïdes</strong> est une large zone entre les orbites de Mars et de Jupiter, où tourne la grande majorité des astéroïdes connus. D’après la NASA, elle compte entre <strong>1,1 et 1,9 million d’astéroïdes de plus d’1 km</strong>, et des millions de plus petits. Pourtant, elle est presque vide : tous ensemble, les astéroïdes pèsent moins que la Lune.</p>
<h2>L’essentiel en chiffres</h2>
<table><tr><th></th><th>Ceinture principale</th></tr>
<tr><td>Où ?</td><td>Entre Mars et Jupiter, à environ 2 à 4 fois la distance Terre-Soleil</td></tr>
<tr><td>Nombre d’astéroïdes de plus d’1 km</td><td>1,1 à 1,9 million (estimation NASA)</td></tr>
<tr><td>Masse de tous les astéroïdes réunis</td><td>Moins que celle de la Lune</td></tr>
<tr><td>Le plus gros objet</td><td>Cérès, environ 940 km, plus d’un tiers de la masse de la ceinture</td></tr>
<tr><td>Durée d’un tour du Soleil</td><td>3 à 6 ans</td></tr>
<tr><td>Écart typique entre deux astéroïdes de plus d’1 km</td><td>Quelques centaines de milliers de km, de l’ordre de la distance Terre-Lune (384 400 km)</td></tr></table>
<h2>Où se trouve-t-elle ?</h2>
<p>La ceinture s’étend entre Mars et Jupiter, à environ 2 à 4 fois la distance qui sépare la Terre du Soleil. Vesta tourne en moyenne à 353 millions de km du Soleil (2,4 unités astronomiques) et Cérès à 414 millions de km (2,8 unités astronomiques). Les astéroïdes y font le tour du Soleil en 3 à 6 ans, dans le même sens que les planètes.</p>
<h2>Pourquoi n’est-elle pas devenue une planète ?</h2>
<p>Au début du Système solaire, la gravité de Jupiter, la plus grosse planète, a empêché les roches de cette zone de s’assembler en une planète. Elle les a au contraire fait se percuter et se briser : les astéroïdes actuels sont les restes de cette époque. La ceinture n’est donc pas une planète qui aurait explosé, mais une planète qui ne s’est jamais formée.</p>
<p>Jupiter sculpte encore la ceinture aujourd’hui. À certaines distances, un astéroïde ferait un nombre simple de tours (3 pour 1 tour de Jupiter, par exemple) : il recevrait toujours la même poussée au même endroit et serait chassé. Ces zones presque vides s’appellent les <strong>lacunes de Kirkwood</strong>.</p>
<h2>De quoi sont faits ces astéroïdes ?</h2>
<p>Les plus nombreux sont les astéroïdes <strong>de type C</strong>, sombres, faits d’argiles et de roches silicatées ; ils dominent dans la partie extérieure de la ceinture. Les astéroïdes <strong>de type S</strong>, pierreux, faits de silicates et de nickel-fer, sont surtout dans la partie intérieure. Les <strong>types M</strong>, plus rares, sont métalliques : c’est le cas de Psyché, visé par la sonde de la NASA du même nom. Voir <a href="/fr/missions-vers-les-asteroides/">les sondes qui ont visité des astéroïdes</a>.</p>
<h2>Est-ce aussi encombré que dans les films ?</h2>
<p>Non, pas du tout. Entre deux astéroïdes de plus d’1 km, il y a en moyenne quelques centaines de milliers de kilomètres, à peu près la distance de la Terre à la Lune. La sonde Pioneer 10, lancée en 1972, a été la première à traverser la ceinture ; depuis, des sondes comme Galileo, Cassini, Juno ou New Horizons l’ont traversée sans encombre, et Dawn s’est mise en orbite autour de Vesta (2011) puis de Cérès (2015).</p>
<h2>La ceinture menace-t-elle la Terre ?</h2>
<p>La ceinture elle-même reste entre Mars et Jupiter. Mais de temps en temps, la gravité de Jupiter ou un passage près de Mars fait sortir un astéroïde de la ceinture. Certains finissent sur une orbite qui les amène près de la Terre : ce sont les <strong>géocroiseurs</strong>, comme ceux que ce site montre chaque jour. Les petits sont de loin les plus nombreux, et la plupart sont inoffensifs : voir <a href="/fr/asteroides-dangereux/">les astéroïdes sont-ils dangereux ?</a> et <a href="/fr/comment-on-trouve-les-asteroides/">comment on les découvre</a>.</p>
<h2>Et les autres groupes d’astéroïdes ?</h2>
<p>D’autres astéroïdes partagent l’orbite de Jupiter, en avance ou en retard de 60° sur elle : ce sont les <strong>Troyens</strong>. D’après la NASA, ils pourraient être à peu près aussi nombreux que ceux de la ceinture principale. Plus loin, au-delà de Neptune, la ceinture de Kuiper rassemble des corps glacés comme Pluton. Les mots du sujet sont expliqués dans le <a href="/fr/glossaire-asteroides/">glossaire</a>.</p>
<a class="big" href="/fr/">Voir l’astéroïde le plus proche de la Terre en 3D</a>`,
    faq: [['Où se trouve la ceinture d’astéroïdes ?', 'Entre les orbites de Mars et de Jupiter, à environ 2 à 4 fois la distance Terre-Soleil. Cérès, son plus gros objet, tourne en moyenne à 414 millions de km du Soleil.'],
      ['Combien y a-t-il d’astéroïdes dans la ceinture ?', 'D’après la NASA, 1,1 à 1,9 million d’astéroïdes de plus d’1 km, et des millions de plus petits. Leur masse totale reste inférieure à celle de la Lune.'],
      ['Une sonde peut-elle traverser la ceinture d’astéroïdes ?', 'Oui, sans danger particulier : les astéroïdes de plus d’1 km sont séparés en moyenne de quelques centaines de milliers de km. Pioneer 10 l’a traversée la première après son lancement en 1972, et de nombreuses sondes depuis.'],
      ['Pourquoi la ceinture d’astéroïdes n’a-t-elle pas formé de planète ?', 'La gravité de Jupiter a empêché ces roches de s’assembler au début du Système solaire, et les a fait se percuter et se briser.']]
  } : {
    title: 'What is the asteroid belt? Where it is, how many asteroids, is it dangerous?',
    desc: 'The main belt between Mars and Jupiter: its distance, 1.1 to 1.9 million asteroids larger than 1 km, a total mass smaller than the Moon’s, and why spacecraft cross it safely.',
    updated: '2026-12-28',
    body: `<h1>What is the asteroid belt?</h1>
<p>The <strong>main asteroid belt</strong> is a wide region between the orbits of Mars and Jupiter, where the vast majority of known asteroids orbit the Sun. According to NASA, it holds <strong>1.1 to 1.9 million asteroids larger than 1 km</strong> (0.6 miles), and millions of smaller ones. Yet it is mostly empty: all the asteroids together weigh less than the Moon.</p>
<h2>Key figures</h2>
<table><tr><th></th><th>Main belt</th></tr>
<tr><td>Where?</td><td>Between Mars and Jupiter, about 2 to 4 times the Earth–Sun distance</td></tr>
<tr><td>Asteroids larger than 1 km</td><td>1.1 to 1.9 million (NASA estimate)</td></tr>
<tr><td>Mass of all asteroids combined</td><td>Less than the Moon’s</td></tr>
<tr><td>Largest object</td><td>Ceres, about 940 km (580 miles), over a third of the belt’s mass</td></tr>
<tr><td>Time to orbit the Sun</td><td>3 to 6 years</td></tr>
<tr><td>Typical gap between two asteroids larger than 1 km</td><td>A few hundred thousand km, about the Earth–Moon distance (384,400 km)</td></tr></table>
<h2>Where is it?</h2>
<p>The belt lies between Mars and Jupiter, about 2 to 4 times as far from the Sun as Earth. Vesta orbits on average 353 million km from the Sun (2.4 astronomical units) and Ceres 414 million km (2.8 astronomical units). Asteroids there take 3 to 6 years to go around the Sun, in the same direction as the planets.</p>
<h2>Why didn’t it become a planet?</h2>
<p>Early in the Solar System’s history, the gravity of Jupiter, the largest planet, stopped the rocks in this region from coming together into a planet. Instead it made them collide and break apart: today’s asteroids are the leftovers of that time. So the belt is not a planet that exploded, but a planet that never formed.</p>
<p>Jupiter still shapes the belt today. At some distances, an asteroid would make a simple number of orbits (3 for every 1 of Jupiter’s, for example): it would get the same push at the same place again and again, and be thrown out. These nearly empty lanes are called the <strong>Kirkwood gaps</strong>.</p>
<h2>What are these asteroids made of?</h2>
<p>The most common are <strong>C-type</strong> asteroids, dark and made of clay and silicate rock; they dominate the outer belt. <strong>S-type</strong> asteroids, stony, made of silicates and nickel-iron, are mostly in the inner belt. Rarer <strong>M-types</strong> are metallic, like Psyche, the target of NASA’s spacecraft of the same name. See <a href="/asteroid-missions/">spacecraft that visited asteroids</a>.</p>
<h2>Is it as crowded as in the movies?</h2>
<p>Not at all. Two asteroids larger than 1 km are on average a few hundred thousand kilometres apart, roughly the distance from Earth to the Moon. Pioneer 10, launched in 1972, was the first spacecraft to cross the belt; since then spacecraft such as Galileo, Cassini, Juno and New Horizons have crossed it without trouble, and Dawn went into orbit around Vesta (2011) and then Ceres (2015).</p>
<h2>Is the asteroid belt a threat to Earth?</h2>
<p>The belt itself stays between Mars and Jupiter. But from time to time, Jupiter’s gravity or a close pass by Mars knocks an asteroid out of the belt. Some end up on orbits that bring them near Earth: these are the <strong>near-Earth asteroids</strong>, like the ones this site shows every day. Small ones are by far the most numerous, and most are harmless: see <a href="/are-asteroids-dangerous/">are asteroids dangerous?</a> and <a href="/how-asteroids-are-found/">how they are found</a>.</p>
<h2>What about other groups of asteroids?</h2>
<p>Other asteroids share Jupiter’s orbit, 60° ahead of or behind it: the <strong>Trojans</strong>. According to NASA, they may be about as numerous as main-belt asteroids. Much farther out, beyond Neptune, the Kuiper belt holds icy bodies such as Pluto. The words used here are explained in the <a href="/asteroid-glossary/">glossary</a>.</p>
<a class="big" href="/">See the closest asteroid to Earth in 3D</a>`,
    faq: [['Where is the asteroid belt?', 'Between the orbits of Mars and Jupiter, about 2 to 4 times the Earth–Sun distance. Ceres, its largest object, orbits on average 414 million km from the Sun.'],
      ['How many asteroids are in the asteroid belt?', 'According to NASA, 1.1 to 1.9 million asteroids larger than 1 km, and millions of smaller ones. Their total mass is still less than the Moon’s.'],
      ['Can a spacecraft fly through the asteroid belt?', 'Yes, with no particular danger: asteroids larger than 1 km are on average a few hundred thousand km apart. Pioneer 10 crossed it first after its 1972 launch, and many spacecraft have since.'],
      ['Why didn’t the asteroid belt form a planet?', 'Jupiter’s gravity stopped these rocks from coming together early in the Solar System’s history, and made them collide and break apart.']]
}],
['asteroid-glossary/', 'fr/glossaire-asteroides/', (fr) => {
  const T = fr ? [
    ['Albédo', 'Part de la lumière du Soleil renvoyée par une surface : environ 5 % pour un astéroïde très sombre, 25 % ou plus pour un astéroïde clair. Il sert à passer de l’éclat à la taille.'],
    ['Amor, Apollo, Aten, Atira', 'Les quatre familles d’astéroïdes géocroiseurs, selon leur orbite. Les Apollo et les Aten croisent l’orbite de la Terre ; les Amor s’en approchent par l’extérieur sans la croiser ; les Atira restent entièrement à l’intérieur de l’orbite terrestre.'],
    ['Approche proche', 'Moment où un astéroïde passe au plus près de la Terre (ou d’une autre planète), avec la distance minimale et la vitesse relative à ce moment (voir <a href="/fr/vitesse-des-asteroides/">la vitesse des astéroïdes</a>). La NASA/JPL publie la liste de ces approches.'],
    ['Astéroïde potentiellement dangereux (PHA)', 'Astéroïde dont l’orbite passe à moins de 0,05 unité astronomique (environ 7,5 millions de km) de celle de la Terre et dont la magnitude absolue est de 22 ou moins (environ 140 m ou plus). Ce n’est pas une prédiction d’impact, seulement une catégorie à surveiller.'],
    ['Boule de feu (bolide)', 'Météore particulièrement brillant, plus lumineux que la planète Vénus. Les réseaux de caméras et les satellites en détectent plusieurs par jour dans le monde.'],
    ['Ceinture principale', 'Zone entre Mars et Jupiter où tourne la grande majorité des astéroïdes connus. Voir <a href="/fr/ceinture-d-asteroides/">la ceinture d’astéroïdes</a>.'],
    ['Désignation provisoire', 'Nom donné à la découverte, comme « 2026 XE4 » : l’année, une lettre pour la quinzaine, une lettre et un nombre pour l’ordre de découverte. Voir <a href="/fr/comment-on-trouve-les-asteroides/">comment on découvre les astéroïdes</a>.'],
    ['Distance lunaire (DL ou LD)', 'Distance moyenne entre la Terre et la Lune, environ 384 400 km. Unité pratique pour les passages d’astéroïdes : « 0,5 LD » veut dire deux fois plus près que la Lune.'],
    ['Échelle de Palerme', 'Échelle logarithmique utilisée par les spécialistes : elle compare le risque d’impact d’un objet au risque naturel moyen d’ici la même date. Une valeur négative signifie un risque inférieur au risque de fond.'],
    ['Échelle de Turin', 'Échelle de 0 à 10 qui résume le risque d’impact d’un objet pour le public. Presque tous les astéroïdes sont classés 0 ; <a href="/fr/asteroide-2024-yr4/">2024 YR4</a> a brièvement atteint 3. Voir <a href="/fr/asteroides-dangereux/">les astéroïdes sont-ils dangereux ?</a>.'],
    ['Géocroiseur (NEO, NEA)', 'Objet (astéroïde ou comète) dont l’orbite l’amène, au plus près du Soleil, à moins de 1,3 unité astronomique de celui-ci, donc près de l’orbite de la Terre.'],
    ['Magnitude absolue (H)', 'Éclat qu’aurait un astéroïde s’il était placé à 1 unité astronomique du Soleil et de la Terre, éclairé de face. Plus H est grand, plus l’objet est petit : H = 22 correspond à environ 140 m, H = 28 à une dizaine de mètres.'],
    ['Météore, météorite, météoroïde', 'Le météoroïde est un petit débris dans l’espace ; le météore est la traînée de lumière quand il entre dans l’atmosphère ; la météorite est le morceau qui arrive au sol. Voir <a href="/fr/asteroide-comete-meteore-difference/">la différence en détail</a>.'],
    ['Minor Planet Center', 'Organisme mandaté par l’Union astronomique internationale pour recevoir toutes les observations d’astéroïdes et de comètes, attribuer les désignations et publier les orbites.'],
    ['MOID', 'Distance minimale entre deux orbites (de l’anglais <em>Minimum Orbit Intersection Distance</em>). Une MOID faible avec la Terre signifie que les orbites se frôlent, pas que les deux corps s’y trouveront au même moment.'],
    ['Périhélie, aphélie', 'Points de l’orbite où l’objet est respectivement le plus près et le plus loin du Soleil.'],
    ['Tas de gravats', 'Astéroïde fait de blocs et de cailloux tenus ensemble par leur faible gravité, plutôt que d’un seul bloc de roche. Ryugu et Bennu en sont des exemples.'],
    ['Troyens', 'Astéroïdes qui partagent l’orbite d’une planète, en avance ou en retard de 60° sur elle. Ceux de Jupiter se comptent par milliers ; la sonde Lucy part les explorer.'],
    ['Unité astronomique (UA ou AU)', 'Distance moyenne entre la Terre et le Soleil, fixée à 149 597 870,7 km. Environ 390 fois la distance Terre-Lune.']
  ] : [
    ['Absolute magnitude (H)', 'The brightness an asteroid would have if placed 1 astronomical unit from both the Sun and Earth, fully lit. The larger H is, the smaller the object: H = 22 is about 140 m, H = 28 about ten metres.'],
    ['Albedo', 'The share of sunlight a surface reflects: about 5% for a very dark asteroid, 25% or more for a bright one. It links brightness to size.'],
    ['Amor, Apollo, Aten, Atira', 'The four families of near-Earth asteroids, by orbit. Apollos and Atens cross Earth’s orbit; Amors approach it from outside without crossing; Atiras stay entirely inside Earth’s orbit.'],
    ['Astronomical unit (AU)', 'The average Earth–Sun distance, fixed at 149,597,870.7 km. About 390 times the Earth–Moon distance.'],
    ['Close approach', 'The moment an asteroid passes nearest to Earth (or another planet), with the minimum distance and relative speed at that time (see <a href="/how-fast-do-asteroids-travel/">how fast asteroids travel</a>). NASA/JPL publishes the list of these approaches.'],
    ['Fireball (bolide)', 'An especially bright meteor, brighter than the planet Venus. Camera networks and satellites detect several every day worldwide.'],
    ['Lunar distance (LD)', 'The average Earth–Moon distance, about 384,400 km. A handy unit for asteroid flybys: “0.5 LD” means twice as close as the Moon.'],
    ['Main belt', 'The region between Mars and Jupiter where the vast majority of known asteroids orbit. See <a href="/what-is-the-asteroid-belt/">what is the asteroid belt?</a>'],
    ['Meteor, meteorite, meteoroid', 'The meteoroid is a small piece of debris in space; the meteor is the streak of light when it enters the atmosphere; the meteorite is the piece that reaches the ground. See <a href="/asteroid-comet-meteor-difference/">the difference in detail</a>.'],
    ['Minor Planet Center', 'The body appointed by the International Astronomical Union to receive every observation of asteroids and comets, assign designations and publish orbits.'],
    ['MOID', 'Minimum Orbit Intersection Distance: the closest distance between two orbits. A small MOID with Earth means the orbits come close, not that both bodies will be there at the same time.'],
    ['Near-Earth object (NEO, NEA)', 'An asteroid or comet whose orbit brings it, at its closest to the Sun, within 1.3 astronomical units of it, and so near Earth’s orbit.'],
    ['Palermo scale', 'A logarithmic scale used by specialists: it compares an object’s impact risk with the average natural risk up to the same date. A negative value means less than the background risk.'],
    ['Perihelion, aphelion', 'The points of an orbit closest to and farthest from the Sun.'],
    ['Potentially hazardous asteroid (PHA)', 'An asteroid whose orbit comes within 0.05 astronomical units (about 7.5 million km) of Earth’s and whose absolute magnitude is 22 or less (about 140 m or larger). It is not an impact prediction, only a category to watch.'],
    ['Provisional designation', 'The name given at discovery, such as “2026 XE4”: the year, a letter for the half-month, then a letter and number for the order of discovery. See <a href="/how-asteroids-are-found/">how asteroids are found</a>.'],
    ['Rubble pile', 'An asteroid made of boulders and pebbles held together by their weak gravity, rather than one solid rock. Ryugu and Bennu are examples.'],
    ['Torino scale', 'A 0 to 10 scale summing up an object’s impact risk for the public. Almost every asteroid is rated 0; <a href="/asteroid-2024-yr4/">2024 YR4</a> briefly reached 3. See <a href="/are-asteroids-dangerous/">are asteroids dangerous?</a>'],
    ['Trojans', 'Asteroids that share a planet’s orbit, 60° ahead of or behind it. Jupiter’s number in the thousands; NASA’s Lucy is on its way to explore them.']
  ];
  return fr ? { title: 'Glossaire des astéroïdes : les mots à connaître, expliqués simplement', desc: 'Distance lunaire, unité astronomique, magnitude absolue, albédo, géocroiseur, PHA, MOID, échelles de Turin et de Palerme : le vocabulaire des astéroïdes expliqué simplement.',
    body: `<h1>Glossaire des astéroïdes</h1><p>Les mots utilisés sur closestasteroid.com et dans l’actualité des astéroïdes, expliqués simplement, par ordre alphabétique. Pour aller plus loin, chaque définition renvoie vers le guide qui en parle.</p><dl class="gloss">${T.map(([k, v]) => `<dt id="${k.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}">${k}</dt><dd>${v}</dd>`).join('')}</dl><a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>` }
    : { title: 'Asteroid glossary: the words you need, explained simply', desc: 'Lunar distance, astronomical unit, absolute magnitude, albedo, near-Earth object, PHA, MOID, Torino and Palermo scales: asteroid vocabulary explained simply.',
    body: `<h1>Asteroid glossary</h1><p>The words used on closestasteroid.com and in asteroid news, explained simply, in alphabetical order. Each definition links to the guide that covers it in more depth.</p><dl class="gloss">${T.map(([k, v]) => `<dt id="${k.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}">${k}</dt><dd>${v}</dd>`).join('')}</dl><a class="big" href="/">See today’s asteroid in 3D</a>` };
}],
['contact/', 'fr/contact/', (fr) => fr ? {
  kind: 'page', title: 'Nous contacter – closestasteroid.com', desc: 'Signaler une erreur, proposer une idée ou poser une question sur closestasteroid.com.',
  body: `<h1>Contact</h1><p>Une erreur dans un chiffre, une idée pour le site, une question sur un astéroïde ? Écrivez à <a href="mailto:monpotagerenpoche.app@gmail.com">monpotagerenpoche.app@gmail.com</a>. Les messages sont lus personnellement ; nous répondons dès que possible, en français ou en anglais.</p>
<h2>Pour signaler une erreur</h2><p>Indiquez la page concernée (son adresse), ce qui vous semble faux et, si possible, votre source. Les données des astéroïdes viennent de la NASA/JPL et sont mises à jour chaque nuit : un écart de quelques kilomètres peut simplement venir d’un nouveau calcul d’orbite.</p>
<h2>Suivre le site</h2><p>L’astéroïde du jour est publié chaque matin sur <a href="https://bsky.app/profile/closestasteroid.com">Bluesky</a>, <a href="https://mastodon.social/@closestasteroid">Mastodon</a> et <a href="https://x.com/asteroidtoday">X</a>.</p>
<h2>Vos données</h2><p>Aucune donnée n’est demandée pour utiliser le site. Si vous nous écrivez, votre adresse sert uniquement à vous répondre. Voir les <a href="/fr/mentions-legales/">mentions légales et la confidentialité</a>.</p>`
} : {
  kind: 'page', title: 'Contact – closestasteroid.com', desc: 'Report an error, suggest an idea or ask a question about closestasteroid.com.',
  body: `<h1>Contact</h1><p>Spotted a wrong figure, have an idea for the site, or a question about an asteroid? Write to <a href="mailto:monpotagerenpoche.app@gmail.com">monpotagerenpoche.app@gmail.com</a>. Messages are read personally and answered as soon as possible, in English or French.</p>
<h2>Reporting an error</h2><p>Please give the page concerned (its address), what looks wrong and, if possible, your source. Asteroid data comes from NASA/JPL and is refreshed every night: a difference of a few kilometres may simply come from a new orbit calculation.</p>
<h2>Follow the site</h2><p>Today’s asteroid is posted every morning on <a href="https://bsky.app/profile/closestasteroid.com">Bluesky</a>, <a href="https://mastodon.social/@closestasteroid">Mastodon</a> and <a href="https://x.com/asteroidtoday">X</a>.</p>
<h2>Your data</h2><p>No data is needed to use the site. If you write to us, your address is used only to reply. See the <a href="/legal/">legal notice and privacy</a> page.</p>`
}]
];

// External sources shown at the end of each guide (official pages, checked): [label, url]
const S = {
  ca: ['NASA/JPL CNEOS – Close approach data', 'https://cneos.jpl.nasa.gov/ca/'], sentry: ['NASA/JPL CNEOS – Sentry impact monitoring', 'https://cneos.jpl.nasa.gov/sentry/'],
  torino: ['NASA/JPL CNEOS – Torino impact hazard scale', 'https://cneos.jpl.nasa.gov/sentry/torino_scale.html'], neocc: ['ESA – Near-Earth Object Coordination Centre', 'https://neo.ssa.esa.int/'],
  mpc: ['IAU Minor Planet Center', 'https://www.minorplanetcenter.net/'], pd: ['NASA – Planetary defense', 'https://science.nasa.gov/planetary-defense/'],
  dart: ['NASA – DART mission', 'https://science.nasa.gov/mission/dart/'], hera: ['ESA – Hera mission', 'https://www.esa.int/Space_Safety/Hera'],
  orex: ['NASA – OSIRIS-REx mission', 'https://science.nasa.gov/mission/osiris-rex/'], lucy: ['NASA – Lucy mission', 'https://science.nasa.gov/mission/lucy/'],
  psyche: ['NASA – Psyche mission', 'https://science.nasa.gov/mission/psyche/'], dawn: ['NASA – Dawn mission', 'https://science.nasa.gov/mission/dawn/'],
  apophis: ['NASA – Apophis', 'https://science.nasa.gov/solar-system/asteroids/apophis/'], meteors: ['NASA – Meteors and meteorites', 'https://science.nasa.gov/solar-system/meteors-meteorites/'],
  rubin: ['Vera C. Rubin Observatory', 'https://rubinobservatory.org/'],
  cadapi: ['NASA/JPL – Close-approach data API (definitions)', 'https://ssd-api.jpl.nasa.gov/doc/cad.html'], earth: ['NASA – Earth fact sheet', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html'],
  yr4: ['NASA – 2024 YR4 facts', 'https://science.nasa.gov/solar-system/asteroids/2024-yr4-facts'], yr4moon: ['ESA – 2024 YR4 will not impact the Moon', 'https://www.esa.int/Space_Safety/Planetary_Defence/Asteroid_2024_YR4_will_not_impact_the_Moon'],
  yr4t3: ['NASA/JPL CNEOS – 2024 YR4 reaches Torino level 3', 'https://cneos.jpl.nasa.gov/news/news210.html'], yr4ll: ['NASA – Lessons learned from 2024 YR4 (PDF)', 'https://ntrs.nasa.gov/api/citations/20250006886/downloads/2025-05%20Lessons%20Learned%202024%20YR4.pdf'],
  astfacts: ['NASA – Asteroid facts', 'https://science.nasa.gov/solar-system/asteroids/facts'], esaast: ['ESA – Asteroids', 'https://www.esa.int/Science_Exploration/Space_Science/Asteroids'],
  dlrvc: ['DLR – Vesta and Ceres', 'https://www.dlr.de/en/research-and-transfer/projects-and-missions/dawn/vesta-and-ceres-born-at-the-same-time-and-yet-so-different/'], beltdens: ['SwRI (Lucy mission) – The density of the asteroid belt', 'https://lucy.swri.edu/MainBeltDensity.html'],
  pioneer: ['NASA – Pioneer 10 crosses the asteroid belt', 'https://www.nasa.gov/image-article/pioneer-10-crosses-the-asteroid-belt/'], spbelt: ['Space.com – Asteroid belt: what it is and how it formed', 'https://www.space.com/16105-asteroid-belt.html'],
  chel: ['NASA/JPL CNEOS – The Chelyabinsk fireball (2013)', 'https://cneos.jpl.nasa.gov/news/fireball_130301.html'], ams: ['American Meteor Society – Meteor FAQ', 'https://amsmeteors.org/faq']
};
export const SOURCES = {
  'how-big-are-asteroids/': [S.ca, S.dawn, S.neocc], 'asteroid-comet-meteor-difference/': [S.meteors, S.neocc, S.ca],
  'are-asteroids-dangerous/': [S.torino, S.sentry, S.pd, S.dart, S.hera], 'how-asteroids-are-found/': [S.mpc, S.sentry, S.neocc, S.rubin],
  'asteroid-missions/': [S.dart, S.hera, S.orex, S.lucy, S.psyche, S.dawn], 'apophis-2029-guide/': [S.apophis, S.sentry, S.orex],
  'asteroid-glossary/': [S.ca, S.torino, S.mpc, S.neocc], 'coming-asteroid-flybys/': [S.ca, S.sentry], 'closest-asteroid-flybys-ever/': [S.ca, S.neocc],
  'asteroid-2024-yr4/': [S.yr4, S.yr4moon, S.yr4t3, S.yr4ll],
  'what-is-the-asteroid-belt/': [S.astfacts, S.esaast, S.dlrvc, S.beltdens, S.pioneer, S.dawn, S.spbelt],
  'how-fast-do-asteroids-travel/': [S.ca, S.cadapi, S.earth, S.chel, S.ams]
};
// first publication dates (all guides were revised on 11 December 2026)
export const PUBLISHED = { 'how-big-are-asteroids/': '2026-12-06', 'are-asteroids-dangerous/': '2026-12-06', 'apophis-2029-guide/': '2026-12-06', 'about/': '2026-12-06', 'coming-asteroid-flybys/': '2026-12-06', 'closest-asteroid-flybys-ever/': '2026-12-06', 'how-fast-do-asteroids-travel/': '2026-12-14', 'asteroid-2024-yr4/': '2026-12-21', 'what-is-the-asteroid-belt/': '2026-12-28' };
// pictures of the 3D view, placed before the first section of a guide
export const FIG = {
  'how-big-are-asteroids/': ['asteroid-surface-3d', 'A small near-Earth asteroid at its real size, with Earth in the sky, as shown on closestasteroid.com.', 'Un petit astéroïde géocroiseur à sa vraie taille, avec la Terre dans le ciel, tel qu’il apparaît sur closestasteroid.com.', 'Surface of a small asteroid in 3D, with Earth in the sky', 'Surface d’un petit astéroïde en 3D, avec la Terre dans le ciel'],
  'asteroid-comet-meteor-difference/': ['asteroid-surface-3d', 'Asteroids like this one are rocky leftovers from the birth of the planets (3D view from closestasteroid.com).', 'Les astéroïdes comme celui-ci sont des restes rocheux de la naissance des planètes (vue 3D de closestasteroid.com).', 'Rocky asteroid surface in 3D', 'Surface rocheuse d’un astéroïde en 3D'],
  'apophis-2029-guide/': ['apophis-3d', 'Apophis among the orbits of the Solar System, in the 3D view of closestasteroid.com. Its two-lobed shape follows radar observations.', 'Apophis parmi les orbites du Système solaire, dans la vue 3D de closestasteroid.com. Sa forme à deux lobes suit les observations radar.', 'Asteroid Apophis in a 3D view of the Solar System', 'L’astéroïde Apophis dans une vue 3D du Système solaire']
};
