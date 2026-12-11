// Evergreen text pages (EN + FR). Each entry: [enPath, frPath, (fr, h) => ({ title, desc, body })]. h = helpers from build.mjs.
export const GUIDES = [
['how-big-are-asteroids/', 'fr/taille-des-asteroides/', (fr, h) => {
  const rows = [18, 20, 22, 24, 26, 28, 30, 32].map(H => `<tr><td>${h.num(H, fr)}</td><td>${h.fmtM(h.diam(H, 0.25), fr)} – ${h.fmtM(h.diam(H, 0.05), fr)}</td><td>${h.near(h.diam(H, 0.14))[fr ? 2 : 1]}</td></tr>`).join('');
  return fr ? {
    title: 'Quelle est la taille d’un astéroïde ? Du caillou à 900 km',
    desc: 'Comment on mesure la taille d’un astéroïde à partir de son éclat, tableau de correspondance, et comparaisons avec des objets connus.',
    body: `<h1>Quelle est la taille d’un astéroïde ?</h1>
<p>Les astéroïdes vont du simple rocher de quelques mètres à des mondes de plusieurs centaines de kilomètres. Le plus gros, Cérès, mesure environ 940 km de diamètre ; Vesta, le deuxième, environ 525 km. Mais ceux qui passent près de la Terre sont presque toujours petits : la plupart des astéroïdes du jour sur ce site mesurent entre quelques mètres et quelques dizaines de mètres.</p>
<h2>Comment mesure-t-on leur taille ?</h2>
<p>La plupart des petits astéroïdes ne sont qu’un point lumineux, même dans les grands télescopes. Les astronomes mesurent donc leur <strong>éclat</strong>, ramené à une distance standard : c’est la <strong>magnitude absolue H</strong>. Plus H est grand, plus l’objet est petit.</p>
<p>Le même éclat peut venir d’un petit objet clair ou d’un gros objet sombre. On ne connaît en général pas la couleur de la surface (son <strong>albédo</strong>, la part de lumière qu’elle renvoie), qui va d’environ 5 % pour les plus sombres à 25 % pour les plus clairs. C’est pourquoi on donne toujours une fourchette, avec la formule D = 1 329 km ÷ √albédo × 10<sup>−H/5</sup>.</p>
<h2>Tableau : magnitude H et taille</h2>
<table><tr><th>Magnitude H</th><th>Taille probable</th><th>Comparable à</th></tr>${rows}</table>
<p class="note">Fourchette calculée avec un albédo de 25 % (objet clair) à 5 % (objet sombre).</p>
<h2>Et la forme ?</h2>
<p>Les petits astéroïdes ne sont pas ronds : leur gravité est trop faible pour les arrondir. Beaucoup sont des tas de cailloux tenus ensemble par leur faible gravité, d’autres des blocs allongés ou des formes en « toupie ». Sur closestasteroid.com, la forme de l’astéroïde du jour est une forme vraisemblable générée pour la visualisation : sa vraie forme n’est connue que pour quelques dizaines d’objets photographiés par des sondes ou observés au radar.</p>
<h2>Pourquoi les tailles changent parfois ?</h2>
<p>Quand un astéroïde est observé au radar, en infrarouge ou par une sonde, son albédo est enfin connu et la fourchette se resserre. Apophis, par exemple, est estimé à environ 340 à 375 m depuis les mesures radar et infrarouges.</p>
<a class="big" href="/fr/">Voir l’astéroïde du moment à sa vraie taille</a>`
  } : {
    title: 'How big are asteroids? From boulders to 900 km',
    desc: 'How astronomers estimate an asteroid’s size from its brightness, a size table, and comparisons with familiar objects.',
    body: `<h1>How big are asteroids?</h1>
<p>Asteroids range from boulders a few metres across to worlds hundreds of kilometres wide. The largest, Ceres, is about 940 km in diameter; Vesta, the second largest, about 525 km. But the ones that pass close to Earth are almost always small: most of the daily asteroids on this site are a few metres to a few tens of metres across.</p>
<h2>How is their size measured?</h2>
<p>Most small asteroids are just a point of light, even in large telescopes. Astronomers measure their <strong>brightness</strong>, scaled to a standard distance: the <strong>absolute magnitude H</strong>. The larger H is, the smaller the object.</p>
<p>The same brightness can come from a small bright object or a large dark one. The surface’s reflectivity (its <strong>albedo</strong>) is usually unknown and ranges from about 5% for the darkest to 25% for the brightest. That is why sizes are always given as a range, using D = 1,329 km ÷ √albedo × 10<sup>−H/5</sup>.</p>
<h2>Table: magnitude H and size</h2>
<table><tr><th>Magnitude H</th><th>Likely size</th><th>About the size of</th></tr>${rows}</table>
<p class="note">Range computed with an albedo of 25% (bright) to 5% (dark).</p>
<h2>What about shape?</h2>
<p>Small asteroids are not round: their gravity is too weak to pull them into a sphere. Many are rubble piles held together by their own weak gravity, others are elongated blocks or “spinning top” shapes. On closestasteroid.com, the shape of today’s asteroid is a plausible shape generated for the visualisation: real shapes are known only for a few dozen objects imaged by spacecraft or radar.</p>
<h2>Why do sizes sometimes change?</h2>
<p>When an asteroid is observed by radar, in infrared or by a spacecraft, its albedo becomes known and the range narrows. Apophis, for example, is estimated at about 340 to 375 m from radar and infrared measurements.</p>
<a class="big" href="/">See today’s asteroid at real size</a>`
  };
}],
['are-asteroids-dangerous/', 'fr/asteroides-dangereux/', (fr) => fr ? {
  title: 'Les astéroïdes sont-ils dangereux ? Le risque selon la taille',
  desc: 'Ce qui se passe selon la taille d’un astéroïde, de la simple étoile filante à l’impact majeur, et comment la Terre est surveillée et protégée.',
  body: `<h1>Les astéroïdes sont-ils dangereux ?</h1>
<p>Chaque jour, des tonnes de poussières et de petits cailloux venus de l’espace entrent dans l’atmosphère et s’y consument : ce sont les étoiles filantes. Le danger dépend presque entièrement de la <strong>taille</strong> de l’objet.</p>
<h2>Le risque selon la taille</h2>
<table><tr><th>Taille</th><th>Ce qui se passe</th></tr>
<tr><td>Moins de 25 m</td><td>L’objet se désintègre en général dans l’atmosphère. Il peut produire une boule de feu très brillante et parfois une onde de choc locale.</td></tr>
<tr><td>Environ 20 m</td><td>Le 15 février 2013, un astéroïde de 17 à 20 m a explosé au-dessus de Tcheliabinsk (Russie). L’onde de choc a brisé des milliers de vitres et blessé plus d’un millier de personnes, surtout par des éclats de verre.</td></tr>
<tr><td>Environ 40 à 60 m</td><td>En 1908, à Toungouska (Sibérie), une explosion dans l’air a couché les arbres d’une forêt sur plus de 2 000 km².</td></tr>
<tr><td>140 m et plus</td><td>Dégâts à l’échelle d’une région. La NASA a pour objectif de repérer au moins 90 % des objets de cette taille qui passent près de la Terre.</td></tr>
<tr><td>1 km et plus</td><td>Conséquences mondiales. La grande majorité de ces objets proches de la Terre sont déjà connus et aucun ne menace la Terre dans le siècle à venir.</td></tr>
<tr><td>Environ 10 km</td><td>L’impact qui a contribué à la disparition des dinosaures, il y a 66 millions d’années.</td></tr></table>
<h2>Comment la Terre est-elle surveillée ?</h2>
<p>Des télescopes repèrent chaque nuit de nouveaux objets proches de la Terre. Le Centre d’études des objets proches de la Terre de la NASA (CNEOS, au JPL) et le centre de coordination de l’ESA calculent leurs orbites et le risque d’impact sur les cent prochaines années. Le risque est résumé par l’<strong>échelle de Turin</strong>, de 0 (aucun danger) à 10 (impact certain aux conséquences mondiales). Presque tous les objets sont classés 0.</p>
<h2>Peut-on dévier un astéroïde ?</h2>
<p>Oui, cela a déjà été testé. En septembre 2022, la sonde DART de la NASA a percuté volontairement le petit astéroïde Dimorphos et raccourci son orbite autour de son compagnon d’une trentaine de minutes. C’était la première démonstration qu’un impact peut modifier la trajectoire d’un astéroïde.</p>
<h2>Et les astéroïdes du jour ?</h2>
<p>Les astéroïdes affichés chaque jour sur closestasteroid.com passent tous sans toucher la Terre : leur trajectoire est connue avant leur passage. La plupart sont si petits qu’ils se désintégreraient dans l’atmosphère même s’ils la rencontraient.</p>
<a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>`
} : {
  title: 'Are asteroids dangerous? The risk by size',
  desc: 'What happens depending on an asteroid’s size, from shooting stars to major impacts, and how Earth is watched and protected.',
  body: `<h1>Are asteroids dangerous?</h1>
<p>Every day, tons of dust and small rocks from space enter the atmosphere and burn up: these are shooting stars. The danger depends almost entirely on the object’s <strong>size</strong>.</p>
<h2>The risk by size</h2>
<table><tr><th>Size</th><th>What happens</th></tr>
<tr><td>Under 25 m</td><td>The object usually breaks up in the atmosphere. It can make a very bright fireball and sometimes a local shock wave.</td></tr>
<tr><td>About 20 m</td><td>On 15 February 2013, a 17–20 m asteroid exploded over Chelyabinsk, Russia. The shock wave shattered thousands of windows and injured more than a thousand people, mostly from broken glass.</td></tr>
<tr><td>About 40–60 m</td><td>In 1908 at Tunguska, Siberia, an air burst flattened the trees of a forest over more than 2,000 km².</td></tr>
<tr><td>140 m and larger</td><td>Regional damage. NASA aims to find at least 90% of near-Earth objects this size.</td></tr>
<tr><td>1 km and larger</td><td>Global consequences. The vast majority of these near-Earth objects are already known, and none threatens Earth in the coming century.</td></tr>
<tr><td>About 10 km</td><td>The impact that helped wipe out the dinosaurs, 66 million years ago.</td></tr></table>
<h2>How is Earth watched?</h2>
<p>Telescopes find new near-Earth objects every night. NASA’s Center for Near Earth Object Studies (CNEOS, at JPL) and ESA’s coordination centre compute their orbits and the impact risk over the next hundred years. The risk is summed up on the <strong>Torino scale</strong>, from 0 (no hazard) to 10 (certain impact with global consequences). Almost every object is rated 0.</p>
<h2>Can we deflect an asteroid?</h2>
<p>Yes, it has been tested. In September 2022, NASA’s DART spacecraft deliberately hit the small asteroid Dimorphos and shortened its orbit around its companion by about half an hour. It was the first demonstration that an impact can change an asteroid’s path.</p>
<h2>And today’s asteroids?</h2>
<p>The asteroids shown each day on closestasteroid.com all pass without hitting Earth: their paths are known before they fly by. Most are so small that they would break up in the atmosphere even if they met it.</p>
<a class="big" href="/">See today’s asteroid in 3D</a>`
}],
['apophis-2029-guide/', 'fr/guide-apophis-2029/', (fr) => fr ? {
  title: 'Apophis le 13 avril 2029 : quand et comment le voir à l’œil nu',
  desc: 'Date, heure, distance, taille et visibilité du passage d’Apophis près de la Terre le 13 avril 2029, et les sondes qui vont l’étudier.',
  body: `<h1>Apophis, 13 avril 2029 : le guide</h1>
<p>Le vendredi 13 avril 2029, l’astéroïde (99942) Apophis passera à moins de 32 000 km de la surface de la Terre, plus près que les satellites géostationnaires. C’est le passage le plus proche jamais prévu à l’avance pour un astéroïde de cette taille.</p>
<h2>L’essentiel</h2>
<table><tr><td>Date</td><td>Vendredi 13 avril 2029</td></tr>
<tr><td>Au plus près</td><td>Vers 21 h 45 UTC, soit vers 23 h 45 en France (heure d’été)</td></tr>
<tr><td>Distance</td><td>Moins de 32 000 km de la surface, environ un dixième de la distance Terre-Lune</td></tr>
<tr><td>Taille</td><td>Environ 340 à 375 m, la hauteur d’un gratte-ciel</td></tr>
<tr><td>Danger</td><td>Aucun : un impact en 2029 est exclu, et les calculs excluent aussi tout impact pendant au moins un siècle</td></tr></table>
<h2>Pourra-t-on le voir depuis la France ?</h2>
<p>Oui, si le ciel est dégagé. Apophis sera visible à l’œil nu depuis une grande partie de l’Europe, de l’Afrique et de l’ouest de l’Asie, comme un point lumineux à peu près aussi brillant que les étoiles de la Grande Ourse, qui se déplace lentement mais nettement parmi les étoiles. Pas besoin de télescope ; des jumelles aideront à le suivre.</p>
<h2>Conseils pour l’observer</h2>
<p>Éloignez-vous des lumières de la ville, laissez vos yeux s’habituer au noir une vingtaine de minutes et regardez dans la direction indiquée par une appli d’astronomie le soir même. Les cartes précises du trajet dans le ciel seront publiées par les agences spatiales à l’approche de l’événement.</p>
<h2>Les sondes qui vont l’étudier</h2>
<p>La sonde OSIRIS-APEX de la NASA (l’ancienne OSIRIS-REx, qui a rapporté des échantillons de l’astéroïde Bennu) rejoindra Apophis juste après son passage pour l’étudier de près. L’Agence spatiale européenne prépare la mission Ramses, qui doit accompagner l’astéroïde pendant le passage pour voir comment la gravité terrestre le déforme.</p>
<h2>Ce que le passage va changer</h2>
<p>La gravité de la Terre va modifier l’orbite d’Apophis : elle va s’élargir, et l’astéroïde passera de la famille des Aten à celle des Apollo.</p>
<a class="big" href="/fr/apophis-2029/">Voir le passage d’Apophis en 3D</a>`
} : {
  title: 'Apophis on 13 April 2029: when and how to see it with the naked eye',
  desc: 'Date, time, distance, size and visibility of asteroid Apophis’s close flyby of Earth on 13 April 2029, and the spacecraft that will study it.',
  body: `<h1>Apophis, 13 April 2029: the guide</h1>
<p>On Friday 13 April 2029, asteroid (99942) Apophis will pass less than 32,000 km from Earth’s surface, closer than geostationary satellites. It is the closest approach ever predicted in advance for an asteroid this size.</p>
<h2>Key facts</h2>
<table><tr><td>Date</td><td>Friday 13 April 2029</td></tr>
<tr><td>Closest approach</td><td>Around 21:45 UTC (5:45 p.m. EDT)</td></tr>
<tr><td>Distance</td><td>Less than 32,000 km from the surface, about a tenth of the Earth–Moon distance</td></tr>
<tr><td>Size</td><td>About 340–375 m, the height of a skyscraper</td></tr>
<tr><td>Danger</td><td>None: an impact in 2029 is ruled out, and calculations rule out any impact for at least a century</td></tr></table>
<h2>Where can it be seen?</h2>
<p>If the sky is clear, Apophis will be visible to the naked eye from much of Europe, Africa and western Asia, as a point of light about as bright as the stars of the Big Dipper, moving slowly but clearly across the stars. No telescope needed; binoculars will help you follow it.</p>
<h2>Viewing tips</h2>
<p>Get away from city lights, give your eyes twenty minutes to adapt to the dark, and look where an astronomy app points you that evening. Precise sky charts of its path will be published by space agencies as the event approaches.</p>
<h2>The spacecraft that will study it</h2>
<p>NASA’s OSIRIS-APEX (formerly OSIRIS-REx, which returned samples from asteroid Bennu) will meet Apophis just after the flyby to study it up close. The European Space Agency is preparing the Ramses mission, meant to accompany the asteroid through the flyby and watch how Earth’s gravity reshapes it.</p>
<h2>What the flyby will change</h2>
<p>Earth’s gravity will alter Apophis’s orbit: it will widen, and the asteroid will move from the Aten family to the Apollo family.</p>
<a class="big" href="/apophis-2029/">See the Apophis flyby in 3D</a>`
}],
['asteroid-comet-meteor-difference/', 'fr/asteroide-comete-meteore-difference/', (fr) => fr ? {
  title: 'Astéroïde, comète, météore, météorite : quelle différence ?',
  desc: 'Astéroïde, comète, météoroïde, météore, météorite, objet géocroiseur : des définitions simples, avec des exemples, pour ne plus confondre.',
  body: `<h1>Astéroïde, comète, météore, météorite : quelle différence ?</h1>
<p>Ces mots désignent tous de petits corps du Système solaire, mais pas au même moment de leur histoire ni au même endroit. Voici des définitions simples, du plus gros au plus petit, puis ce qui se passe quand l’un d’eux rencontre la Terre.</p>
<h2>Astéroïde</h2>
<p>Un astéroïde est un corps rocheux ou métallique qui tourne autour du Soleil, trop petit pour être une planète. La plupart se trouvent dans la <strong>ceinture principale</strong>, entre Mars et Jupiter. Leur taille va de quelques mètres à plusieurs centaines de kilomètres. Le plus grand, Cérès (environ 940 km), est aujourd’hui classé comme planète naine. Les astéroïdes sont des restes de la formation des planètes, il y a environ 4,6 milliards d’années : ils n’ont presque pas changé depuis, c’est pourquoi les sondes vont y chercher des échantillons.</p>
<h2>Comète</h2>
<p>Une comète est un noyau de glace, de poussière et de roche, souvent décrit comme une « boule de neige sale ». Les comètes viennent des régions lointaines et froides du Système solaire : la ceinture de Kuiper, au-delà de Neptune, et le nuage d’Oort, beaucoup plus loin. Quand une comète s’approche du Soleil, sa glace se transforme en gaz et libère de la poussière : elle s’entoure d’une chevelure (la coma) et développe une ou deux queues qui peuvent s’étendre sur des millions de kilomètres. Loin du Soleil, une comète ressemble à un astéroïde sombre ; la différence tient surtout à sa composition riche en glace.</p>
<h2>Météoroïde</h2>
<p>Un météoroïde est un tout petit corps qui voyage dans l’espace, du grain de poussière au rocher d’environ un mètre. En dessous d’un mètre environ, on parle de météoroïde ; au-dessus, d’astéroïde. Beaucoup de météoroïdes sont des débris laissés par les comètes le long de leur orbite, ou des éclats arrachés à des astéroïdes lors de collisions.</p>
<h2>Météore (ou étoile filante)</h2>
<p>Le météore n’est pas un objet mais un <strong>phénomène lumineux</strong> : la traînée de lumière que l’on voit quand un météoroïde entre dans l’atmosphère à plusieurs dizaines de kilomètres par seconde. L’air devant lui est si fortement comprimé et chauffé qu’il brille, le plus souvent entre 80 et 120 km d’altitude. Un météore particulièrement brillant s’appelle une <strong>boule de feu</strong> (ou bolide).</p>
<h2>Météorite</h2>
<p>Une météorite est un morceau qui a survécu à la traversée de l’atmosphère et qui est arrivé jusqu’au sol. On en distingue trois grandes familles : les météorites pierreuses (les plus courantes), les météorites métalliques (fer et nickel) et les mixtes. Les musées en conservent beaucoup, et certaines viennent de la Lune ou de Mars, éjectées par d’anciens impacts.</p>
<h2>Pourquoi les pluies d’étoiles filantes reviennent-elles chaque année ?</h2>
<p>Chaque année, aux mêmes dates, la Terre traverse les traînées de poussières laissées par certaines comètes. Les Perséides, autour du 12 août, viennent de la comète Swift-Tuttle. Les Géminides, autour du 14 décembre, sont une exception : elles viennent d’un objet qui ressemble à un astéroïde, (3200) Phaéton.</p>
<h2>Et les objets géocroiseurs ?</h2>
<p>Un <strong>objet géocroiseur</strong> est un astéroïde ou une comète dont l’orbite passe près de celle de la Terre (au plus près du Soleil, il s’en approche à moins de 1,3 fois la distance Terre-Soleil). Les astronomes les classent en quatre familles selon leur orbite : Atira, Aten, Apollo et Amor. Ce sont eux que closestasteroid.com montre chaque jour : l’astéroïde le plus proche de la Terre en ce moment est toujours un géocroiseur, en général petit. Pour savoir s’ils représentent un risque, voir <a href="/fr/asteroides-dangereux/">les astéroïdes sont-ils dangereux ?</a>.</p>
<h2>En résumé</h2>
<table><tr><th>Mot</th><th>Ce que c’est</th></tr>
<tr><td>Astéroïde</td><td>Corps rocheux ou métallique de plus d’un mètre environ, en orbite autour du Soleil</td></tr>
<tr><td>Comète</td><td>Noyau de glace et de poussière, avec chevelure et queue près du Soleil</td></tr>
<tr><td>Météoroïde</td><td>Petit débris de moins d’un mètre environ, dans l’espace</td></tr>
<tr><td>Météore</td><td>La traînée de lumière dans le ciel quand un météoroïde entre dans l’atmosphère</td></tr>
<tr><td>Météorite</td><td>Le morceau qui atteint le sol</td></tr></table>
<a class="big" href="/fr/">Voir l’astéroïde le plus proche en 3D</a>`
} : {
  title: 'Asteroid, comet, meteor, meteorite: what is the difference?',
  desc: 'Asteroid, comet, meteoroid, meteor, meteorite and near-Earth object: simple definitions with examples, so you never mix them up again.',
  body: `<h1>Asteroid, comet, meteor, meteorite: what is the difference?</h1>
<p>These words all describe small bodies of the Solar System, but at different stages of their story and in different places. Here are simple definitions, from the largest to the smallest, and what happens when one of them meets Earth.</p>
<h2>Asteroid</h2>
<p>An asteroid is a rocky or metallic body orbiting the Sun, too small to be a planet. Most of them are in the <strong>main belt</strong>, between Mars and Jupiter. They range from a few metres to several hundred kilometres across. The largest, Ceres (about 940 km), is now classed as a dwarf planet. Asteroids are leftovers from the formation of the planets about 4.6 billion years ago: they have barely changed since, which is why spacecraft go there to collect samples.</p>
<h2>Comet</h2>
<p>A comet is a nucleus of ice, dust and rock, often called a “dirty snowball”. Comets come from the distant, cold regions of the Solar System: the Kuiper Belt beyond Neptune, and the much more remote Oort Cloud. When a comet nears the Sun, its ice turns into gas and releases dust: it grows a hazy head (the coma) and one or two tails that can stretch for millions of kilometres. Far from the Sun, a comet looks like a dark asteroid; the difference lies mainly in its ice-rich make-up.</p>
<h2>Meteoroid</h2>
<p>A meteoroid is a very small body travelling through space, from a grain of dust to a boulder about one metre across. Below roughly one metre it is a meteoroid; above, an asteroid. Many meteoroids are debris shed by comets along their orbits, or chips knocked off asteroids in collisions.</p>
<h2>Meteor (or shooting star)</h2>
<p>A meteor is not an object but a <strong>flash of light</strong>: the streak you see when a meteoroid enters the atmosphere at tens of kilometres per second. The air in front of it is compressed and heated so strongly that it glows, usually 80 to 120 km up. An especially bright meteor is called a <strong>fireball</strong> (or bolide).</p>
<h2>Meteorite</h2>
<p>A meteorite is a piece that survived the trip through the atmosphere and reached the ground. There are three broad families: stony meteorites (the most common), iron meteorites (iron and nickel) and stony-irons. Museums hold many of them, and a few come from the Moon or Mars, blasted off by ancient impacts.</p>
<h2>Why do meteor showers come back every year?</h2>
<p>Every year, on the same dates, Earth passes through trails of dust left by certain comets. The Perseids, around 12 August, come from comet Swift–Tuttle. The Geminids, around 14 December, are an exception: they come from an asteroid-like object, (3200) Phaethon.</p>
<h2>What about near-Earth objects?</h2>
<p>A <strong>near-Earth object</strong> is an asteroid or comet whose orbit brings it close to Earth’s (within 1.3 times the Earth–Sun distance from the Sun at its closest). Astronomers sort them into four families by orbit: Atira, Aten, Apollo and Amor. These are the objects closestasteroid.com shows every day: the asteroid closest to Earth right now is always a near-Earth asteroid, usually a small one. To find out whether they pose a risk, see <a href="/are-asteroids-dangerous/">are asteroids dangerous?</a></p>
<h2>In short</h2>
<table><tr><th>Word</th><th>What it is</th></tr>
<tr><td>Asteroid</td><td>Rocky or metallic body larger than about a metre, orbiting the Sun</td></tr>
<tr><td>Comet</td><td>Nucleus of ice and dust that grows a coma and tail near the Sun</td></tr>
<tr><td>Meteoroid</td><td>Small piece of debris under about a metre, in space</td></tr>
<tr><td>Meteor</td><td>The streak of light in the sky when a meteoroid enters the atmosphere</td></tr>
<tr><td>Meteorite</td><td>The piece that reaches the ground</td></tr></table>
<a class="big" href="/">See the closest asteroid in 3D</a>`
}],
['how-asteroids-are-found/', 'fr/comment-on-trouve-les-asteroides/', (fr) => fr ? {
  title: 'Comment découvre-t-on les astéroïdes proches de la Terre ?',
  desc: 'Télescopes de surveillance, Minor Planet Center, calcul d’orbite et du risque, nom provisoire comme « 2026 XE4 » : comment on repère et suit les astéroïdes géocroiseurs.',
  body: `<h1>Comment découvre-t-on les astéroïdes proches de la Terre ?</h1>
<p>Chaque nuit de beau temps, des télescopes automatiques photographient le ciel à la recherche de points qui bougent. C’est ainsi que sont trouvés la plupart des astéroïdes affichés sur closestasteroid.com, souvent quelques jours seulement avant leur passage.</p>
<h2>1. Repérer un point qui bouge</h2>
<p>Les étoiles sont si lointaines qu’elles semblent immobiles d’une nuit à l’autre. Un astéroïde proche, lui, se déplace devant elles. Les télescopes de surveillance prennent donc plusieurs images de la même zone du ciel, à quelques dizaines de minutes d’intervalle. Un logiciel compare les images et repère les points qui se sont déplacés en ligne droite : ce sont des candidats astéroïdes.</p>
<p>Parmi les grands programmes de surveillance : le <strong>Catalina Sky Survey</strong> (Arizona), <strong>Pan-STARRS</strong> (Hawaï) et <strong>ATLAS</strong>, un réseau de télescopes répartis entre les deux hémisphères pour couvrir tout le ciel. L’<strong>observatoire Vera C. Rubin</strong>, au Chili, a lancé en juin 2026 un relevé de dix ans qui photographie tout le ciel austral toutes les quelques nuits : il devrait multiplier les découvertes.</p>
<h2>2. Prévenir le monde entier</h2>
<p>Les mesures de position sont envoyées au <strong>Minor Planet Center</strong>, l’organisme mandaté par l’Union astronomique internationale pour recueillir les observations de petits corps. Si l’objet est nouveau et peut-être proche de la Terre, il est placé sur une page de confirmation publique : des observatoires du monde entier, y compris des astronomes amateurs bien équipés, le photographient à leur tour pour confirmer qu’il existe et préciser sa trajectoire.</p>
<h2>3. Calculer l’orbite</h2>
<p>Quelques observations sur une seule nuit donnent une orbite approximative. Plus l’objet est suivi longtemps, plus elle devient précise. Les observations radar, quand l’astéroïde passe assez près, donnent sa distance et sa vitesse avec une précision remarquable. Les orbites et les dates de passage publiées par la NASA/JPL, que ce site utilise chaque jour, sont recalculées à mesure que de nouvelles mesures arrivent.</p>
<h2>4. Évaluer le risque</h2>
<p>Deux systèmes automatiques recherchent tout risque d’impact sur les cent prochaines années : <strong>Sentry</strong>, au JPL de la NASA, et <strong>Aegis</strong>, au centre de coordination des objets géocroiseurs de l’Agence spatiale européenne. Quand un objet vient d’être découvert, son orbite est encore floue et un faible risque peut apparaître ; dans presque tous les cas, il disparaît dès que de nouvelles observations précisent la trajectoire.</p>
<h2>Que veut dire un nom comme « 2026 XE4 » ?</h2>
<p>C’est une <strong>désignation provisoire</strong>, donnée à la découverte. Elle se lit ainsi :</p>
<table><tr><td>2026</td><td>L’année de la découverte</td></tr>
<tr><td>X</td><td>La quinzaine : chaque demi-mois a une lettre, de A (1er au 15 janvier) à Y (16 au 31 décembre), sans le I. X correspond au 1er–15 décembre.</td></tr>
<tr><td>E</td><td>L’ordre de découverte dans la quinzaine, de A à Z sans le I : E est le 5e.</td></tr>
<tr><td>4</td><td>Le nombre de fois que l’alphabet de 25 lettres a déjà été parcouru : 4 × 25 + 5 = 105e objet de la quinzaine.</td></tr></table>
<p>Quand l’orbite est bien connue, l’astéroïde reçoit un <strong>numéro</strong> définitif, puis éventuellement un nom choisi par ses découvreurs, comme (99942) Apophis.</p>
<h2>Pourquoi tant d’astéroïdes sont-ils découverts au dernier moment ?</h2>
<p>Un astéroïde de quelques mètres est très peu lumineux : il ne devient visible que lorsqu’il est déjà tout près, parfois à quelques jours de son passage. Les gros astéroïdes, eux, sont presque tous connus depuis longtemps : plus de 90 % des géocroiseurs de plus d’un kilomètre sont déjà répertoriés, et la recherche continue pour ceux de plus de 140 m. La NASA prépare aussi un télescope spatial infrarouge, NEO Surveyor, conçu pour repérer les objets sombres difficiles à voir depuis le sol.</p>
<p>Pour voir les records de passages et leur évolution : <a href="/fr/passages-les-plus-proches/">les astéroïdes passés le plus près de la Terre</a>.</p>
<a class="big" href="/fr/">Voir l’astéroïde le plus proche en 3D</a>`
} : {
  title: 'How are near-Earth asteroids discovered and tracked?',
  desc: 'Sky surveys, the Minor Planet Center, orbit and risk calculations, and what a provisional name like “2026 XE4” means: how near-Earth asteroids are found and followed.',
  body: `<h1>How are near-Earth asteroids discovered and tracked?</h1>
<p>Every clear night, automatic telescopes photograph the sky looking for dots that move. That is how most of the asteroids shown on closestasteroid.com are found, often only a few days before they pass.</p>
<h2>1. Spot a moving dot</h2>
<p>Stars are so far away that they seem fixed from one night to the next. A nearby asteroid, however, drifts in front of them. Sky surveys therefore take several images of the same patch of sky, a few tens of minutes apart. Software compares the images and flags dots that have moved along a straight line: these are asteroid candidates.</p>
<p>Major surveys include the <strong>Catalina Sky Survey</strong> (Arizona), <strong>Pan-STARRS</strong> (Hawaii) and <strong>ATLAS</strong>, a network of telescopes spread across both hemispheres to cover the whole sky. The <strong>Vera C. Rubin Observatory</strong> in Chile started a ten-year survey in June 2026 that images the whole southern sky every few nights: it is expected to multiply discoveries.</p>
<h2>2. Tell the world</h2>
<p>Position measurements are sent to the <strong>Minor Planet Center</strong>, the body appointed by the International Astronomical Union to collect observations of small bodies. If the object is new and may come close to Earth, it goes on a public confirmation page: observatories around the world, including well-equipped amateur astronomers, image it in turn to confirm it is real and refine its path.</p>
<h2>3. Compute the orbit</h2>
<p>A few observations on a single night give a rough orbit. The longer the object is followed, the more precise the orbit becomes. Radar observations, when the asteroid passes close enough, measure its distance and speed with remarkable precision. The orbits and flyby dates published by NASA/JPL, which this site uses every day, are recalculated as new measurements arrive.</p>
<h2>4. Assess the risk</h2>
<p>Two automatic systems search for any impact risk over the next hundred years: <strong>Sentry</strong>, at NASA’s JPL, and <strong>Aegis</strong>, at the European Space Agency’s Near-Earth Object Coordination Centre. Right after discovery the orbit is still fuzzy, and a small risk can show up; in almost every case it disappears as soon as new observations sharpen the path.</p>
<h2>What does a name like “2026 XE4” mean?</h2>
<p>It is a <strong>provisional designation</strong>, given at discovery. It reads like this:</p>
<table><tr><td>2026</td><td>The year of discovery</td></tr>
<tr><td>X</td><td>The half-month: each half-month has a letter, from A (1–15 January) to Y (16–31 December), skipping I. X means 1–15 December.</td></tr>
<tr><td>E</td><td>The order of discovery within that half-month, A to Z without I: E is the 5th.</td></tr>
<tr><td>4</td><td>How many times the 25-letter alphabet has already been used up: 4 × 25 + 5 = the 105th object of the half-month.</td></tr></table>
<p>Once its orbit is well known, the asteroid gets a permanent <strong>number</strong>, and sometimes a name chosen by its discoverers, such as (99942) Apophis.</p>
<h2>Why are so many asteroids found at the last minute?</h2>
<p>An asteroid a few metres wide is very faint: it only becomes visible when it is already very close, sometimes just days before its flyby. Large asteroids, by contrast, are almost all known: more than 90% of near-Earth asteroids larger than a kilometre have been found, and the search goes on for those larger than 140 m. NASA is also preparing an infrared space telescope, NEO Surveyor, designed to spot dark objects that are hard to see from the ground.</p>
<p>For flyby records and how they have changed: <a href="/closest-asteroid-flybys-ever/">the closest asteroid flybys ever recorded</a>.</p>
<a class="big" href="/">See the closest asteroid in 3D</a>`
}],
['about/', 'fr/a-propos/', (fr) => fr ? {
  title: 'À propos de closestasteroid.com : méthode et sources',
  desc: 'Comment closestasteroid.com choisit l’astéroïde le plus proche de la Terre, estime sa taille et se met à jour chaque jour à partir des données de la NASA.',
  body: `<h1>À propos et méthode</h1>
<p>closestasteroid.com vous place debout sur l’astéroïde réellement le plus proche de la Terre en ce moment, à sa vraie taille, au milieu d’un système solaire en 3D que vous pouvez explorer librement.</p>
<h2>D’où viennent les données ?</h2>
<p>Chaque nuit, un robot télécharge la liste des passages proches de la Terre publiée par la NASA/JPL (base des approches proches, <em>Close-Approach Data</em>) : tous les astéroïdes passant à moins de 0,05 unité astronomique (environ 7,5 millions de km) entre sept jours avant et quatorze jours après la date du jour. Le site se met ensuite à jour automatiquement.</p>
<h2>Deux réponses à « le plus proche »</h2>
<p><strong>Le plus proche en ce moment</strong> : pour chaque astéroïde, nous partons de sa distance minimale et de sa vitesse données par la NASA, et nous estimons sa distance actuelle en prolongeant sa trajectoire en ligne droite. C’est précis à quelques pour cent sur quelques jours. Le site recalcule à chaque visite.</p>
<p><strong>Le passage le plus proche du jour</strong> : parmi les astéroïdes dont le point le plus proche tombe aujourd’hui, celui qui passe le plus près. C’est la réponse donnée par la plupart des moteurs de recherche.</p>
<h2>La taille</h2>
<p>Elle est estimée à partir de l’éclat de l’astéroïde (magnitude absolue H) avec un albédo de 5 à 25 %, d’où une fourchette. La forme affichée est générée pour la visualisation : la vraie forme de ces petits objets est inconnue. Voir <a href="/fr/taille-des-asteroides/">quelle est la taille d’un astéroïde</a>.</p>
<h2>Le système solaire</h2>
<p>Les positions des planètes, des lunes et des sondes sont calculées à partir d’éléments orbitaux arrondis : c’est une visualisation pédagogique, pas un outil scientifique ou de navigation. Les étoiles proviennent de catalogues publics ; la liste complète des sources et licences est dans la fiche « Crédits » du site.</p>
<h2>Qui fait ce site ?</h2>
<p>closestasteroid.com est un projet indépendant, conçu et publié en France par un entrepreneur individuel passionné d’astronomie (voir les <a href="/fr/mentions-legales/">mentions légales</a>). Il n’est affilié ni à la NASA ni à l’ESA : il utilise leurs données publiques et cite ses sources dans chaque guide. Les textes sont relus et corrigés dès qu’une erreur est signalée.</p>
<h2>Contact</h2>
<p>Une erreur, une idée ? Écrivez à <a href="mailto:monpotagerenpoche.app@gmail.com">monpotagerenpoche.app@gmail.com</a>. Voir aussi les <a href="/fr/mentions-legales/">mentions légales et la confidentialité</a>.</p>
<a class="big" href="/fr/">Voir l’astéroïde du moment en 3D</a>`
} : {
  title: 'About closestasteroid.com: method and sources',
  desc: 'How closestasteroid.com picks the closest asteroid to Earth, estimates its size and updates every day from NASA data.',
  body: `<h1>About and method</h1>
<p>closestasteroid.com puts you on the asteroid that is really closest to Earth right now, at its real size, inside a 3D solar system you can explore freely.</p>
<h2>Where does the data come from?</h2>
<p>Every night, a robot downloads the list of Earth close approaches published by NASA/JPL (Close-Approach Data): every asteroid passing within 0.05 astronomical units (about 7.5 million km) from seven days before to fourteen days after the current date. The site then updates automatically.</p>
<h2>Two answers to “closest”</h2>
<p><strong>Closest right now</strong>: for each asteroid, we start from NASA’s minimum distance and speed and estimate its current distance by extending its path in a straight line. This is accurate to a few percent over a few days. The site recalculates on every visit.</p>
<p><strong>Closest flyby of the day</strong>: among the asteroids whose closest point falls today, the one passing nearest. This is the answer most search engines give.</p>
<h2>Size</h2>
<p>It is estimated from the asteroid’s brightness (absolute magnitude H) with an albedo of 5 to 25%, hence a range. The shape shown is generated for the visualisation: the real shape of these small objects is unknown. See <a href="/how-big-are-asteroids/">how big are asteroids</a>.</p>
<h2>The solar system</h2>
<p>Positions of planets, moons and spacecraft come from rounded orbital elements: this is an educational visualisation, not a scientific or navigation tool. Stars come from public catalogues; the full list of sources and licences is in the site’s “Credits” card.</p>
<h2>Who runs this site?</h2>
<p>closestasteroid.com is an independent project, designed and published in France by a sole trader with a passion for astronomy (see the <a href="/legal/">legal notice</a>). It is not affiliated with NASA or ESA: it uses their public data and cites its sources in every guide. Texts are reviewed and corrected as soon as an error is reported.</p>
<h2>Contact</h2>
<p>Found an error, have an idea? Write to <a href="mailto:monpotagerenpoche.app@gmail.com">monpotagerenpoche.app@gmail.com</a>. See also the <a href="/legal/">legal notice and privacy</a>.</p>
<a class="big" href="/">See today’s asteroid in 3D</a>`
}]
];
