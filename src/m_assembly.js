// ---------- Module 3: Self-assembly ----------
(() => {
  const PRESETS = {
    sds: { name: ['SDS (detergent)', 'SDS (deterjan)'], chains: 1, n: 12, db: 0, a0: 70, head: ['sulfate (–OSO₃⁻)', 'sülfat (–OSO₃⁻)'] },
    lysopc: { name: ['Lyso-PC 16:0', 'Liso-PC 16:0'], chains: 1, n: 16, db: 0, a0: 65, head: ['phosphocholine', 'fosfokolin'] },
    dppc: { name: ['DPPC (16:0/16:0 PC)', 'DPPC (16:0/16:0 PC)'], chains: 2, n: 16, db: 0, a0: 64, head: ['phosphocholine', 'fosfokolin'] },
    dopc: { name: ['DOPC (18:1/18:1 PC)', 'DOPC (18:1/18:1 PC)'], chains: 2, n: 18, db: 1, a0: 72, head: ['phosphocholine', 'fosfokolin'] },
    dope: { name: ['DOPE (18:1/18:1 PE)', 'DOPE (18:1/18:1 PE)'], chains: 2, n: 18, db: 1, a0: 45, head: ['phosphoethanolamine (small)', 'fosfoetanolamin (küçük)'] }
  };
  const SHAPES = {
    sphere: [['Spherical micelle', 'Küresel misel'], ['Cone-shaped molecules: a big head over a thin tail. Heads cover the surface, tails fill a small core.', 'Koni biçimli moleküller: ince kuyruğun üstünde büyük bir baş. Başlar yüzeyi örter, kuyruklar küçük bir çekirdeği doldurur.']],
    rod: [['Cylindrical (rod) micelle', 'Silindirik (çubuk) misel'], ['Truncated cones: they pack best on a cylinder surface.', 'Kesik koniler: en iyi bir silindir yüzeyinde paketlenirler.']],
    bilayer: [['Bilayer / vesicle', 'Çift tabaka / vezikül'], ['Cylinder-shaped molecules pack in flat sheets. A sheet closes on itself into a vesicle so no tail edge meets water.', 'Silindir biçimli moleküller düz tabakalar oluşturur. Tabaka, hiçbir kuyruk kenarı suya değmesin diye kendi üstüne kapanıp vezikül olur.']],
    inverted: [['Inverted phase (HII)', 'Ters faz (HII)'], ['Inverted cones: the small heads gather around thin water channels, tails point outwards.', 'Ters koniler: küçük başlar ince su kanallarının çevresinde toplanır, kuyruklar dışa bakar.']]
  };
  const st = { mol: { ...PRESETS.dppc }, preset: 'dppc', t: 1, raf: 0, parts: [], target: null };
  const root = () => $('#assembly');

  // Target positions {x, y, a} (a = direction head→tail, radians) for each aggregate
  function layout(shape) {
    const T = [], cx = 270, cy = 175;
    if (shape === 'sphere') { const n = 22; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; T.push({ x: cx + 78 * Math.cos(a), y: cy + 78 * Math.sin(a), a: a + Math.PI, L: 58 }); } }
    if (shape === 'rod') {
      for (let x = 150; x <= 390; x += 20) { T.push({ x, y: cy - 62, a: Math.PI / 2, L: 56 }); T.push({ x, y: cy + 62, a: -Math.PI / 2, L: 56 }); }
      for (const [ex, angs] of [[150, [120, 150, 180, 210, 240]], [390, [-60, -30, 0, 30, 60]]]) for (const d of angs) {
        const r = d * Math.PI / 180, x = ex + 62 * Math.cos(r), y = cy + 62 * Math.sin(r);
        T.push({ x, y, a: Math.atan2(cy - y, ex - x), L: 56 });
      }
    }
    if (shape === 'bilayer') {
      const Ro = 150, Ri = 150 - 2 * 46 - 6;
      for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI; T.push({ x: cx + Ro * Math.cos(a), y: cy + Ro * Math.sin(a), a: a + Math.PI, L: 46 }); }
      for (let i = 0; i < 17; i++) { const a = i / 17 * 2 * Math.PI; T.push({ x: cx + Ri * Math.cos(a), y: cy + Ri * Math.sin(a), a, L: 46 }); }
    }
    if (shape === 'inverted') {
      const cs = [[200, 120], [340, 120], [130, 240], [270, 240], [410, 240]];
      for (const [x0, y0] of cs) for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI; T.push({ x: x0 + 20 * Math.cos(a), y: y0 + 20 * Math.sin(a), a, L: 42 }); }
    }
    return T;
  }
  function scatter(n) { return Array.from({ length: n }, () => ({ x: 30 + Math.random() * 480, y: 30 + Math.random() * 290, a: Math.random() * 2 * Math.PI, L: 48, d: Math.random() * 0.35 })); }

  function aggSVG() {
    const p = packing(st.mol), T = st.target, S = st.parts;
    const e = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const headR = 5 + Math.sqrt(st.mol.a0) * 0.55;
    let water = '', g = '';
    const cur = [];
    if (p.shape === 'bilayer') water = `<circle cx="270" cy="175" r="44" fill="#d9ecf7" opacity="${e(st.t)}"/>` + tx(270, 175, tt('water', 'su'), 'cap', `opacity="${e(st.t)}"`);
    if (p.shape === 'inverted') for (const [x0, y0] of [[200, 120], [340, 120], [130, 240], [270, 240], [410, 240]]) water += `<circle cx="${x0}" cy="${y0}" r="13" fill="#9fd0ec" opacity="${e(st.t)}"/>`;
    T.forEach((t, i) => {
      const s = S[i], k = e((st.t - s.d) / (1 - 0.35));
      const x = s.x + (t.x - s.x) * k, y = s.y + (t.y - s.y) * k;
      let da = t.a - s.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      const a = s.a + da * k, L = s.L + (t.L - s.L) * k;
      cur.push({ x, y, a, L });
      const ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
      const tails = st.mol.chains === 2 ? [-3.2, 3.2] : [0];
      for (const o of tails) {
        const x0 = x + ux * headR * 0.8 + px * o, y0 = y + uy * headR * 0.8 + py * o;
        if (st.mol.db) { const mx = x0 + ux * L * 0.5, my = y0 + uy * L * 0.5; const kx = mx + px * o * 1.6 + px * 3, ky = my + py * o * 1.6 + py * 3; g += `<polyline points="${x0.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)} ${(kx + ux * L * 0.5).toFixed(1)},${(ky + uy * L * 0.5).toFixed(1)}" class="tail"/>`; }
        else g += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${(x0 + ux * L).toFixed(1)}" y2="${(y0 + uy * L).toFixed(1)}" class="tail"/>`;
      }
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${headR.toFixed(1)}" class="head"/>`;
    });
    st.cur = cur;
    return `<svg class="mol" viewBox="0 0 540 350" role="img" aria-label="${lg(SHAPES[p.shape][0])}"><rect x="0" y="0" width="540" height="350" fill="#eef7fb"/>${water}${g}</svg>`;
  }
  function animate(fromScatter = true) {
    cancelAnimationFrame(st.raf);
    const p = packing(st.mol);
    st.target = layout(p.shape);
    if (fromScatter || !st.cur || st.cur.length !== st.target.length) st.parts = scatter(st.target.length);
    else st.parts = st.cur.map(c => ({ ...c, d: Math.random() * 0.2 }));
    if (reduceMotion()) { st.t = 1.35; paint(); return; }
    st.t = 0; let last = 0;
    const step = now => { if (!last) last = now; st.t += (now - last) / 2200; last = now; paint(); if (st.t < 1.35) st.raf = requestAnimationFrame(step); };
    st.raf = requestAnimationFrame(step);
  }
  function paint() { const el = $('#asDraw'); if (el) el.innerHTML = aggSVG(); }

  function caption() {
    const p = packing(st.mol), [name, text] = SHAPES[p.shape];
    return `<p class="big-name">${lg(name)}</p><p class="small">${lg(text)}</p>`;
  }
  function render() {
    root().innerHTML = `
    <div class="grid">
      <article class="card full">
        <div class="card-head"><div><h2>${tt('Shape decides the structure', 'Yapıyı şekil belirler')}</h2>
        <p class="small">${tt('In water, the hydrocarbon tails hide from water and the polar heads stay in contact with it. Molecules with one tail and a big head gather into small spheres (micelles); molecules with two tails line up in a double layer that closes into a hollow sphere (vesicle).', 'Suda hidrokarbon kuyruklar sudan kaçar, polar başlar suyla temasta kalır. Tek kuyruklu ve büyük başlı moleküller küçük küreler (misel) oluşturur; iki kuyruklu moleküller çift tabaka hâlinde dizilir ve bu tabaka içi boş bir küreye (vezikül) kapanır.')}</p></div></div>
        <div class="toolbar tight" role="group" aria-label="${tt('Molecule', 'Molekül')}">${Object.keys(PRESETS).map(k => `<button type="button" class="mini-btn" data-pre="${k}" aria-pressed="${st.preset === k}">${lg(PRESETS[k].name)}</button>`).join('')}</div>
        <div class="grid as-row">
          <div><div class="mol-wrap" id="asDraw"></div>
            <div class="toolbar"><button type="button" class="primary" id="asGo">${tt('Disperse and assemble again', 'Dağıt ve yeniden düzenle')}</button></div>
            <div class="legend"><span><i style="background:#2f6fb0;border-radius:50%"></i>${tt('polar head', 'polar baş')}</span><span><i style="background:#a45b24;height:3px"></i>${tt('hydrocarbon tail', 'hidrokarbon kuyruk')}</span><span><i style="background:#9fd0ec"></i>${tt('water', 'su')}</span></div></div>
          <div id="asCap">${caption()}</div>
        </div>
      </article>
    </div>`;
    const R = root();
    $$('[data-pre]', R).forEach(b => b.onclick = () => { st.preset = b.dataset.pre; st.mol = { ...PRESETS[st.preset] }; $$('[data-pre]', R).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#asCap', R).innerHTML = caption(); animate(false); });
    $('#asGo', R).onclick = () => animate();
    if (!st.target) animate(); else paint();
  }
  registerModule({ id: 'assembly', render, onShow: () => animate(), onHide: () => cancelAnimationFrame(st.raf) });
})();
