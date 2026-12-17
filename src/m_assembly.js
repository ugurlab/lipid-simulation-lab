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
  const st = { mol: { ...PRESETS.dppc }, preset: 'dppc', t: 1, raf: 0, parts: [], target: null, c: 4 };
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
  function shapeSVG(p) {
    const wh = Math.sqrt(st.mol.a0) * 5.2, wt = Math.sqrt(p.v / p.l) * 5.2, L = 120;
    const x = 70, y0 = 40;
    return `<svg class="mol" viewBox="0 0 140 200" role="img" aria-label="${tt('Effective molecular shape', 'Etkin molekül şekli')}">
      <polygon points="${x - wh / 2},${y0 + 14} ${x + wh / 2},${y0 + 14} ${x + wt / 2},${y0 + 14 + L} ${x - wt / 2},${y0 + 14 + L}" fill="#f3d9a6" stroke="#a45b24" stroke-width="1.5"/>
      <ellipse cx="${x}" cy="${y0 + 8}" rx="${wh / 2}" ry="11" fill="#2f6fb0" opacity=".85"/>
      ${tx(x, y0 + 14 + L + 16, 'P = ' + num(p.P, 2), 'g')}</svg>`;
  }
  function pBar(P) {
    const W = 520, x = v => 10 + (W - 20) * Math.min(v, 1.6) / 1.6;
    const zones = [[0, 1 / 3, '#2f6fb0', tt('sphere', 'küre')], [1 / 3, 0.5, '#7c3aed', tt('rod', 'çubuk')], [0.5, 1, '#0b7a6b', tt('bilayer', 'çift tabaka')], [1, 1.6, '#a45b24', tt('inverted', 'ters')]];
    let g = zones.map(([a, b, c, l]) => `<rect x="${x(a)}" y="18" width="${x(b) - x(a)}" height="16" fill="${c}" opacity=".25"/>` + tx((x(a) + x(b)) / 2, 46, l, 'cap', `style="fill:${c}"`)).join('');
    g += ['0', '⅓', '½', '1'].map((l, i) => tx(x([0, 1 / 3, 0.5, 1][i]), 9, l, 'cap')).join('');
    g += `<polygon points="${x(P) - 7},12 ${x(P) + 7},12 ${x(P)},24" fill="#172f2d"/><line x1="${x(P)}" x2="${x(P)}" y1="18" y2="34" stroke="#172f2d" stroke-width="2.5"/>`;
    return `<svg class="mol" viewBox="0 0 ${W} 54" role="img" aria-label="P ${num(P, 2)}">${g}</svg>`;
  }
  function cmcSVG() {
    const W = 520, H = 226, L = 46, B = 40, T = 12, R = 12, max = 30;
    const xs = c => L + (W - L - R) * c / max, ys = c => T + (H - T - B) * (1 - c / max);
    let g = '';
    for (let v = 0; v <= 30; v += 10) g += `<line x1="${L}" x2="${W - R}" y1="${ys(v)}" y2="${ys(v)}" class="gl"/>` + tx(L - 8, ys(v), String(v), 'cap', 'style="text-anchor:end"') + tx(xs(v), H - B + 14, String(v), 'cap');
    g += tx((L + W - R) / 2, H - 4, tt('Total SDS (mM)', 'Toplam SDS (mM)'), 'cap');
    g += `<polyline points="${xs(0)},${ys(0)} ${xs(SDS.cmc)},${ys(SDS.cmc)} ${xs(max)},${ys(SDS.cmc)}" fill="none" stroke="#2f6fb0" stroke-width="2.5"/>`;
    g += `<polyline points="${xs(SDS.cmc)},${ys(0)} ${xs(max)},${ys(max - SDS.cmc)}" fill="none" stroke="#0b7a6b" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    g += `<line x1="${xs(SDS.cmc)}" x2="${xs(SDS.cmc)}" y1="${T}" y2="${H - B}" class="gl hot"/>` + tx(xs(SDS.cmc) + 4, T + 10, 'CMC ' + num(SDS.cmc, 1) + ' mM', 'cap', 'style="text-anchor:start;fill:#a45b24"');
    g += tx(W - R - 4, ys(SDS.cmc) - 10, tt('free molecules', 'serbest moleküller'), 'cap', 'style="text-anchor:end;fill:#2f6fb0"') + tx(W - R - 4, ys(max - SDS.cmc) + 14, tt('in micelles', 'misellerde'), 'cap', 'style="text-anchor:end;fill:#0b7a6b"');
    g += `<line x1="${xs(st.c)}" x2="${xs(st.c)}" y1="${T}" y2="${H - B}" stroke="#172f2d" stroke-width="2"/>`;
    return `<svg class="mol" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tt('Free and micellar SDS against total concentration', 'Toplam derişime karşı serbest ve misel içindeki SDS')}">${g}</svg>`;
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

  function infoHTML() {
    const m = st.mol, p = packing(m), [shapeName, shapeText] = SHAPES[p.shape];
    return `<p class="small muted">${lg(m.name || ['Custom molecule', 'Özel molekül'])}</p>
        <p class="big-name">${lg(shapeName)}</p>
        <div style="display:grid;grid-template-columns:110px 1fr;gap:12px;align-items:center"><div class="mol-wrap">${shapeSVG(p)}</div><p class="small" style="margin:0">${lg(shapeText)}</p></div>
        <div class="mol-wrap" style="margin-top:10px">${pBar(p.P)}</div>
        ${st.preset === 'dope' ? `<div class="note"><p>${tt('Measured: DOPE forms bilayers only below about 10 °C and switches to the inverted hexagonal phase above it (Avanti table, Th). In cell membranes it lives mixed with PC.', 'Ölçülen: DOPE yalnızca yaklaşık 10 °C’nin altında çift tabaka oluşturur, üstünde ters heksagonal faza geçer (Avanti tablosu, Th). Hücre membranlarında PC ile karışık bulunur.')}</p></div>` : ''}`;
  }
  function kvHTML() {
    const p = packing(st.mol);
    return `<div class="kv"><span>${tt('Tail volume v', 'Kuyruk hacmi v')}</span><b>${num(p.v, 0)} Å³</b></div>
        <div class="kv"><span>${tt('Tail length l', 'Kuyruk uzunluğu l')}</span><b>${num(p.l, 1)} Å</b></div>`;
  }
  function update() {
    const R = root(), m = st.mol;
    $('#asInfo', R).innerHTML = infoHTML(); $('#asKv', R).innerHTML = kvHTML();
    for (const [id, key] of [['asChains', 'chains'], ['asN', 'n'], ['asDb', 'db'], ['asA0', 'a0']]) { $('#' + id, R).value = m[key]; $('#' + id + 'Out', R).textContent = m[key]; }
    $$('[data-pre]', R).forEach(b => b.setAttribute('aria-pressed', b.dataset.pre === st.preset));
  }
  function render() {
    const m = st.mol;
    const free = Math.min(st.c, SDS.cmc), mic = Math.max(0, st.c - SDS.cmc);
    root().innerHTML = `
    <div class="grid">
      <article class="card">
        <div class="card-head"><div><h2>${tt('Shape decides the structure', 'Yapıyı şekil belirler')}</h2>
        <p class="small">${tt('In water, the hydrocarbon tails hide from water and the heads stay in contact with it. Which structure forms depends on the shape of the molecule, summarised by the packing parameter P = v / (a₀ · l).', 'Suda hidrokarbon kuyruklar sudan kaçar, başlar suyla temasta kalır. Hangi yapının oluşacağı molekülün şekline bağlıdır; bunu paketlenme parametresi P = v / (a₀ · l) özetler.')}</p></div></div>
        <div class="toolbar tight" role="group" aria-label="${tt('Molecule', 'Molekül')}">${Object.keys(PRESETS).map(k => `<button type="button" class="mini-btn" data-pre="${k}" aria-pressed="${st.preset === k}">${lg(PRESETS[k].name)}</button>`).join('')}<button type="button" class="mini-btn" data-pre="custom" aria-pressed="${st.preset === 'custom'}">${tt('Custom', 'Özel')}</button></div>
        <div class="mol-wrap" id="asDraw"></div>
        <div class="toolbar"><button type="button" class="primary" id="asGo">${tt('Disperse and assemble again', 'Dağıt ve yeniden düzenle')}</button></div>
        <div class="legend"><span><i style="background:#2f6fb0;border-radius:50%"></i>${tt('polar head', 'polar baş')}</span><span><i style="background:#a45b24;height:3px"></i>${tt('hydrocarbon tail', 'hidrokarbon kuyruk')}</span><span><i style="background:#9fd0ec"></i>${tt('water', 'su')}</span></div>
      </article>
      <aside class="card">
        <div id="asInfo">${infoHTML()}</div>
        ${sliderRow('asChains', tt('Tails', 'Kuyruk sayısı'), 1, 2, 1, m.chains, m.chains)}
        ${sliderRow('asN', tt('Carbons per tail', 'Kuyruk başına karbon'), 8, 22, 2, m.n, m.n)}
        ${sliderRow('asDb', tt('cis double bonds per tail', 'Kuyruk başına cis çift bağ'), 0, 2, 1, m.db, m.db)}
        ${sliderRow('asA0', tt('Head-group area a₀ (Å²)', 'Baş grubu alanı a₀ (Å²)'), 30, 100, 1, m.a0, m.a0)}
        <div id="asKv">${kvHTML()}</div>
        <details><summary>${tt('Model', 'Model')}</summary><p>${tt('P = v/(a₀·l) after Israelachvili, Mitchell and Ninham (1976). Tail volume and length use Tanford’s formulas (v = 27.4 + 26.9·m Å³, l = 1.5 + 1.265·m Å, m = tail carbons). Each cis double bond shortens l by 15 %, and the head-group areas of the presets are approximate values chosen to match the observed structures. Treat P as a guide, not an exact prediction.', 'P = v/(a₀·l), Israelachvili, Mitchell ve Ninham’a (1976) göre. Kuyruk hacmi ve uzunluğu Tanford formülleriyle hesaplanır (v = 27,4 + 26,9·m Å³, l = 1,5 + 1,265·m Å, m = kuyruk karbonları). Her cis çift bağ l’yi %15 kısaltır; hazır moleküllerin baş grubu alanları gözlenen yapılara uyacak şekilde seçilmiş yaklaşık değerlerdir. P’yi kesin tahmin değil, yol gösterici olarak kullanın.')}</p></details>
      </aside>
      <article class="card full">
        <h3>${tt('Critical micelle concentration (SDS)', 'Kritik misel derişimi (SDS)')}</h3>
        <p class="small">${tt('Below the CMC, detergent molecules stay single. Above it, every extra molecule goes into micelles, so the concentration of free molecules stops rising. Detergents dissolve membranes and grease only above their CMC.', 'CMC’nin altında deterjan molekülleri tek başına kalır. Üstünde her ek molekül misellere girer; serbest molekül derişimi artık yükselmez. Deterjanlar membranları ve yağı ancak CMC’nin üstünde çözer.')}</p>
        <div class="grid even" style="gap:14px;align-items:center">
          <div class="mol-wrap" id="asCmc">${cmcSVG()}</div>
          <div>${sliderRow('asC', tt('Total SDS', 'Toplam SDS'), 0, 30, 0.5, st.c, num(st.c, 1) + ' mM')}
            <div class="metrics"><div class="metric">${tt('Free', 'Serbest')}<strong id="asFree">${num(free, 1)} mM</strong></div><div class="metric">${tt('In micelles', 'Misellerde')}<strong id="asMic">${num(mic, 1)} mM</strong></div><div class="metric">${tt('Micelles', 'Misel')}<strong id="asNm">${num(mic / SDS.nagg * 1000, 0)} µM</strong></div></div>
            <p class="small">${tt(`SDS in water at 25 °C: CMC ${num(SDS.cmc, 1)} mM; about ${SDS.nagg} molecules per micelle.`, `25 °C’de suda SDS: CMC ${num(SDS.cmc, 1)} mM; misel başına yaklaşık ${SDS.nagg} molekül.`)}</p>
            <div class="note"><p>${tt('<b>Bile salts</b> are flat steroids with one polar face, not cones. Above their CMC they form small mixed micelles with fatty acids and monoacylglycerols, which carry digested fat to the intestinal wall.', '<b>Safra tuzları</b> koni değil, bir yüzü polar olan yassı steroidlerdir. CMC’lerinin üstünde yağ asitleri ve monoaçilgliserollerle küçük karışık miseller oluştururlar; bunlar sindirilmiş yağı bağırsak duvarına taşır.')}</p></div></div>
        </div>
      </article>
    </div>`;
    const R = root();
    $$('[data-pre]', R).forEach(b => b.onclick = () => { const k = b.dataset.pre; st.preset = k; if (k !== 'custom') st.mol = { ...PRESETS[k] }; else st.mol = { ...st.mol, name: null }; update(); animate(false); });
    const bind = (id, key) => { const el = $('#' + id, R); el.oninput = () => { st.mol = { ...st.mol, [key]: +el.value, name: null }; st.preset = 'custom'; update(); animate(false); }; };
    bind('asChains', 'chains'); bind('asN', 'n'); bind('asDb', 'db'); bind('asA0', 'a0');
    $('#asC', R).oninput = e => {
      st.c = +e.target.value; const fr = Math.min(st.c, SDS.cmc), mi = Math.max(0, st.c - SDS.cmc);
      $('#asCOut', R).textContent = num(st.c, 1) + ' mM'; $('#asFree', R).textContent = num(fr, 1) + ' mM'; $('#asMic', R).textContent = num(mi, 1) + ' mM'; $('#asNm', R).textContent = num(mi / SDS.nagg * 1000, 0) + ' µM'; $('#asCmc', R).innerHTML = cmcSVG();
    };
    $('#asGo', R).onclick = () => animate();
    if (!st.target) animate(); else paint();
  }
  registerModule({ id: 'assembly', render, onShow: () => animate(), onHide: () => cancelAnimationFrame(st.raf) });
})();
