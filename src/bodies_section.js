  // ---------- bodies
  const bodies = [], byId = {};
  const sphereGeo = new THREE.SphereGeometry(1, 64, 32);
  const Z = new V3(0, 0, 1);
  function addBody(id, type, R, pos, opt = {}) {
    const node = new THREE.Group(); node.position.copy(pos); scene.add(node);
    const tilt = new THREE.Group(); tilt.rotation.z = (opt.tilt || 0) * DEG; node.add(tilt);
    const isStar = type === 'star' || type === 'star3d';
    const geo = opt.shape ? new THREE.SphereGeometry(1, 160, 80) : sphereGeo;
    const mat = isStar ? new THREE.MeshBasicMaterial({ color: opt.color || 0xffffff }) : new THREE.MeshStandardMaterial({ color: COLORS[id] || '#8e8a84', roughness: 1, metalness: 0 });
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
    loadTex(b.tex, tx => { m.map = tx; if (m.color) m.color.set(0xffffff); m.needsUpdate = true; });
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
    img.src = 'tex/gen/' + b.shape + '_h.png';
  }
  const gen = id => ({ tex: 'gen/' + id + '.jpg', normal: 'gen/' + id + '_n.jpg' });

  const sun = addBody('sun', 'star', 695700, sunPos, { minPx: 7, tex: 'sun.jpg', color: 0xffffff });
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(0.2, 'rgba(255,214,150,.55)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    var glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace;
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
    sun.node.add(new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTex, size: 84, sizeAttenuation: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending })));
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
  const clouds = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, roughness: 1 }));
  clouds.scale.setScalar(1.01); earth.tilt.add(clouds);
  loadTex('earth_clouds.jpg', tx => { clouds.material.alphaMap = tx; clouds.material.opacity = 0.95; clouds.material.needsUpdate = true; }, false);
  earth.mesh.rotation.y = ((jd0 % 1) * 360) * DEG;
  const atm = new THREE.Mesh(sphereGeo, new THREE.MeshBasicMaterial({ color: 0x6fb0ff, transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false }));
  atm.scale.setScalar(1.03); earth.tilt.add(atm);
  addBody('moon', 'moon', 1737.4, rel(P.moon), { parent: earth, tex: 'moon.jpg', data: { orbitP: 27.32 } });
  for (const id of ['sun', 'earth', 'moon']) loadBody(byId[id]);
  {
    const saturn = byId.saturn, rIn = 1.2, rOut = 2.3;
    const rg = new THREE.RingGeometry(rIn, rOut, 160, 1), uv = rg.attributes.uv, p = rg.attributes.position;
    for (let i = 0; i < uv.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - rIn) / (rOut - rIn), 0.5); }
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xd8c8a8, transparent: true, opacity: 0.6, side: THREE.DoubleSide, roughness: 1, depthWrite: false });
    const ring = new THREE.Mesh(rg, ringMat); ring.rotation.x = -Math.PI / 2; saturn.tilt.add(ring);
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
  STARS.stars.forEach((s, i) => {
    const [name, ra, dec, ly, mag, absmag, spect, con, lum0, ci] = s;
    const Teff = 4600 * (1 / (0.92 * ci + 1.7) + 1 / (0.92 * ci + 0.62));
    const L = lum0 > 0 ? lum0 : Math.pow(10, 0.4 * (4.83 - absmag));
    const Rsun = Math.sqrt(L) * Math.pow(5772 / Teff, 2);
    const b = addBody('st' + i, 'star3d', Math.max(Rsun, 0.005) * 695700, sunPos.clone().add(radecToScene(ra, dec, ly * LY)), { color: starColor(ci), minPx: 2.5, data: { star: { name, ly, mag, spect, con, L, Rsun, Teff } } });
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
    b.node.add(new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTex, color: starColor(ci), size: Math.max(10, 34 - mag * 3), sizeAttenuation: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending })));
  });

  // the asteroid of the day: generic boulder at its real size (its true shape is unknown)
  const astR = AST.Dkm / 2;
  const ast = addBody('ast', 'asteroid', astR, new V3(0, 0, 0), { minPx: 3, shape: 'rock', tex: 'gen/rock.jpg', data: { normal: 'gen/rock_n.jpg', nscale: 1.4 } });

  // ---------- orbits (each selectable object keeps its own line, highlighted when selected)
  const orbitGroup = new THREE.Group(); scene.add(orbitGroup);
  const orbitMat = new THREE.LineBasicMaterial({ color: 0x7d8aa6, transparent: true, opacity: 0.24, depthWrite: false });
  const orbitHi = new THREE.LineBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.85, depthWrite: false });
  const addOrbit = (b, pts, kind, mat = orbitMat) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat); l.userData = { b, kind, base: mat }; orbitGroup.add(l); b.orbit = l; return l; };
  for (const id of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) {
    const el = elements(id, (jd0 - J2000) / 36525), pts = [];
    for (let i = 0; i <= 720; i++) pts.push(rel(orbitPoint(el, i / 720 * 2 * Math.PI)));
    addOrbit(byId[id], pts, 'major', id === 'earth' ? new THREE.LineBasicMaterial({ color: 0x5f9bff, transparent: true, opacity: 0.45 }) : orbitMat);
  }
  for (const id in KEP) {
    const el = byId[id].el, pts = [];
    for (let i = 0; i <= 720; i++) pts.push(rel(orbitPoint(el, i / 720 * 2 * Math.PI)));
    addOrbit(byId[id], pts, KEP[id][0] === 'dwarf' ? 'major' : 'minor');
  }
  {
    const pts = [], mr = Math.hypot(...moonGeo(jd0));
    for (let i = 0; i <= 256; i++) { const a = i / 256 * 2 * Math.PI; pts.push(rel(add(earthH, [mr * Math.cos(a), mr * Math.sin(a), 0]))); }
    addOrbit(byId.moon, pts, 'moon');
    for (const [id, par, , r] of MOONS) {
      const c = byId[par].node.position, mp = [];
      for (let i = 0; i <= 160; i++) mp.push(c.clone().add(moonOffset(par, r, i / 160 * 2 * Math.PI)));
      addOrbit(byId[id], mp, 'moon');
    }
    const tp = [];
    for (let i = -60; i <= 60; i++) tp.push(rel(add(earthH, geoAst(AST.jdCA + i / 12))));
    const trajMat = new THREE.LineDashedMaterial({ color: 0xffb547, dashSize: 6000, gapSize: 9000, transparent: true, opacity: 0.8 });
    const tl = addOrbit(ast, tp, 'traj', trajMat); tl.computeLineDistances();
  }

