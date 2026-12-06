  // ---------- comets (JPL orbits; tails point away from the Sun and grow near it)
  const COMETS = {
    halley: ['1P/Halley', 5.5, [0.575, 0.968, 162, 59.1, 112, 2446469.974, 27700], 'itokawa'],
    encke: ['2P/Encke', 2.4, [0.339, 0.847, 11.3, 334, 187, 2460240.035, 1210], 'deimos'],
    churyumov: ['67P/Churyumov-Gerasimenko', 1.7, [1.24, 0.641, 7.04, 50.1, 12.8, 2457247.589, 2350], 'arrokoth'],
    halebopp: ['C/1995 O1 Hale-Bopp', 30, [0.891, 0.995, 89.3, 283, 130, 2450537.135, 863000], 'psyche'],
    swifttuttle: ['109P/Swift-Tuttle', 13, [0.96, 0.963, 113, 139, 153, 2448968.5, 48700], 'phobos'],
    wirtanen: ['46P/Wirtanen', 0.6, [1.06, 0.659, 11.7, 82.2, 356, 2458465.431, 1990], 'didymos']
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
    const b = addBody(id, 'comet', R, pos, { shape, tex: 'gen/' + shape + '.jpg', minPx: 3, data: { normal: 'gen/' + shape + '_n.jpg', tint: 0x707070, el, orbitP: el.P, cname: name } });
    b.mesh.material.color.set(0x5a5a5a);
    const r = Math.hypot(...hp) / AU, act = r < 6 ? Math.min(1, Math.pow(2.2 / r, 2)) : 0; b.activity = act; b.rSun = r;
    if (act > 0.02) {
      const anti = pos.clone().sub(sunPos).normalize(), vel = rel(kepPos(el, jd0 + 1)).sub(pos).normalize();
      const L = 2.5e7 * Math.min(4, Math.pow(1.6 / r, 2)), tails = new THREE.Group(); tails.position.copy(pos); scene.add(tails);
      const ion = new THREE.Mesh(tailGeo, tailMat(0x7fb8ff, 0.9 * act)); ion.scale.set(L * 0.04, L * 1.2, L * 0.04); ion.quaternion.setFromUnitVectors(new V3(0, -1, 0), anti); tails.add(ion);
      const dustDir = anti.clone().multiplyScalar(0.85).add(vel.clone().multiplyScalar(-0.3)).normalize();
      const dust = new THREE.Mesh(tailGeo, tailMat(0xfff0d6, 0.75 * act)); dust.scale.set(L * 0.12, L * 0.8, L * 0.12); dust.quaternion.setFromUnitVectors(new V3(0, -1, 0), dustDir); tails.add(dust);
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
  function dsoTex(kind, seed) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.globalCompositeOperation = 'lighter';
    const blob = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    if (kind === 'spiral') {
      blob(128, 128, 60, '255,236,200', 0.9);
      for (let i = 0; i < 2600; i++) { const arm = i % 2, t = rnd() * 5.5, ang = t + arm * Math.PI + (rnd() - 0.5) * 0.5, rr = 8 + t * 21 + (rnd() - 0.5) * 10; const x = 128 + Math.cos(ang) * rr, y = 128 + Math.sin(ang) * rr * 0.45; blob(x, y, 2 + rnd() * 4, rnd() < 0.15 ? '255,160,190' : '190,210,255', 0.18); }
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
      for (let i = 0; i < 400; i++) { const a = rnd() * 6.28, r = 62 + (rnd() - 0.5) * 22; blob(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.8, 9, i % 3 ? '120,220,200' : '255,140,110', 0.07); }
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
    pleiades: ['Pleiades (M45)', 'Pléiades (M45)', 'cluster', 444, 56.75, 24.12, 20]
  };
  const dsos = [];
  Object.keys(DSO).forEach((id, i) => {
    const [en, fr, kind, ly, ra, dec, size] = DSO[id];
    const b = addBody(id, 'dso', size * LY / 2, sunPos.clone().add(radecToScene(ra, dec, ly * LY)), { minPx: 7, data: { dname: [en, fr], kind, ly, sizeLy: size } });
    b.tilt.remove(b.mesh);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dsoTex(kind, 101 + i * 37), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: kind === 'bh' ? 1 : 0.9 }));
    sp.scale.set(2, 2, 1); b.mesh = sp; b.tilt.add(sp); dsos.push(b);
  });

