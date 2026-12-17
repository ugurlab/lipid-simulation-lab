// ---------- Module 4: Membranes and fluidity ----------
(() => {
  const N = 22;
  const st = { lipid: 'DPPC', T: 25, chol: 0, raf: 0, t: 0, seed: Array.from({ length: 2 * N }, () => ({ ph: Math.random() * 6.3, r: Math.random(), cr: Math.random() })) };
  const root = () => $('#membrane');

  function bilayerSVG() {
    const L = PCS[st.lipid], s = membraneState(L.tm, st.T, st.chol);
    const W = 600, H = 300, mid = 150;
    const nChol = Math.round(N * st.chol / 100);
    let g = '';
    for (let leaf = 0; leaf < 2; leaf++) {
      const dir = leaf ? -1 : 1;
      // cholesterol slots: those with the smallest cr values
      const order = st.seed.slice(leaf * N, leaf * N + N).map((o, i) => [o.cr, i]).sort((a, b) => a[0] - b[0]).slice(0, nChol).map(x => x[1]);
      const chol = new Set(order);
      for (let i = 0; i < N; i++) {
        const sd = st.seed[leaf * N + i];
        // domains: lipids on the left melt last when the membrane is part-fluid
        const fluid = (i + sd.r * 3) / (N + 3) > 1 - s.f;
        const lo = Math.min(st.chol / 40, 1);
        const amp = (fluid ? 6.5 : 0) * (1 - 0.65 * lo);
        const len = (fluid ? 58 : 84) + (fluid ? 22 : 0) * lo * 0.7;
        const drift = fluid && !reduceMotion() ? 5 * Math.sin(st.t * 0.6 + sd.ph) * (1 - lo) : 0;
        const x = 22 + i * 26 + drift, yh = mid - dir * (len + 12);
        if (chol.has(i)) {
          const y0 = mid - dir * 74, y1 = mid - dir * 22;
          g += `<rect x="${x - 5}" y="${Math.min(y0, y1)}" width="10" height="${Math.abs(y1 - y0)}" rx="3" class="chol"/><line x1="${x}" y1="${y1}" x2="${x + 3}" y2="${mid - dir * 6}" class="tail thin"/><circle cx="${x}" cy="${y0 - dir * 5}" r="4" class="oh"/>`;
          continue;
        }
        const tilt = fluid ? 0 : 0.18;
        for (const [o, k] of [[-4, 0], [4, 1]]) {
          const kinked = L.kinks && (L.kinks >= 2 || k === 1) ? 1 : 0;
          const pts = [];
          for (let j = 0; j <= 7; j++) {
            const yy = yh + dir * (12 + j * len / 7);
            let xx = x + o + tilt * j * len / 7 * (leaf ? -1 : 1);
            xx += amp * Math.sin(sd.ph * (k + 1) + j * 1.25 + st.t * (fluid ? 2.4 : 0.5));
            if (kinked && j >= 4) xx += (L.kinks >= 4 ? 6 : 8) * (o < 0 ? -1 : 1);
            if (L.kinks >= 4 && j >= 6) xx -= 10 * (o < 0 ? -1 : 1);
            pts.push(xx.toFixed(1) + ',' + yy.toFixed(1));
          }
          g += `<polyline points="${pts.join(' ')}" class="tail${fluid ? ' fl' : ''}"/>`;
        }
        g += `<circle cx="${x}" cy="${yh}" r="8.5" class="head${fluid ? ' fl' : ''}"/>`;
      }
    }
    return `<svg class="mol" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tt('Bilayer cross-section', 'Çift tabaka kesiti')}"><rect width="${W}" height="${H}" fill="#eef7fb"/><rect x="0" y="${mid - 96}" width="${W}" height="192" fill="#fbf6ea"/>${g}</svg>`;
  }

  function dscSVG() {
    const L = PCS[st.lipid];
    const W = 560, H = 226, Lm = 40, B = 40, T = 12, R = 12;
    const xs = t => Lm + (W - Lm - R) * (t + 40) / 120, peak = membraneState(0, 0, 0).cp;
    const ys = c => T + (H - T - B) * (1 - Math.min(c / peak, 1));
    let g = '';
    for (let t = -40; t <= 80; t += 20) g += `<line x1="${xs(t)}" x2="${xs(t)}" y1="${T}" y2="${H - B}" class="gl"/>` + tx(xs(t), H - B + 14, String(t), 'cap');
    g += tx((Lm + W - R) / 2, H - 4, tt('Temperature (°C)', 'Sıcaklık (°C)'), 'cap') + `<text x="14" y="${(T + H - B) / 2}" class="cap" transform="rotate(-90 14 ${(T + H - B) / 2})">${tt('Heat capacity', 'Isı kapasitesi')}</text>`;
    let d = '';
    for (let t = -40; t <= 80; t += 0.25) d += (d ? 'L' : 'M') + xs(t).toFixed(1) + ',' + ys(membraneState(L.tm, t, st.chol).cp).toFixed(1);
    g += `<path d="${d}" fill="none" stroke="#c2410c" stroke-width="2.4"/>`;
    g += `<line x1="${xs(st.T)}" x2="${xs(st.T)}" y1="${T}" y2="${H - B}" stroke="#172f2d" stroke-width="2"/>` + tx(xs(st.T) + 4, T + 8, deg(st.T), 'cap', 'style="text-anchor:start"');
    if (L.tm >= -40) g += tx(xs(L.tm), H - B - 8, 'Tm', 'cap', 'style="fill:#c2410c"');
    return `<svg class="mol" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tt('Simulated DSC curve', 'Benzetimli DSC eğrisi')}">${g}</svg>`;
  }

  function stateText() {
    const L = PCS[st.lipid], s = membraneState(L.tm, st.T, st.chol);
    let name, text;
    if (st.chol >= 30) { name = tt('Liquid-ordered (Lo)', 'Sıvı-düzenli (Lo)'); text = tt('With this much cholesterol there is no sharp melting: chains are fairly ordered, yet the lipids still diffuse sideways.', 'Bu kadar kolesterolle keskin bir erime olmaz: zincirler oldukça düzenlidir ama lipitler yine de yanlara doğru hareket eder.'); }
    else if (s.f < 0.1) { name = tt('Gel (Lβ′)', 'Jel (Lβ′)'); text = tt('Tails are stretched out straight and packed tightly; the lipids hardly move.', 'Kuyruklar dümdüz uzanmış ve sıkı paketlenmiş; lipitler neredeyse hareket etmez.'); }
    else if (s.f > 0.9) { name = tt('Fluid (Lα)', 'Akışkan (Lα)'); text = tt('Tails are disordered and wriggle; the membrane is thinner and lipids diffuse quickly in the plane.', 'Kuyruklar düzensiz ve kıvrılıyor; membran incelir, lipitler düzlemde hızla yayılır.'); }
    else { name = tt('Gel and fluid together', 'Jel ve akışkan bir arada'); text = tt('Right at the transition, gel and fluid domains coexist.', 'Tam geçiş sıcaklığında jel ve akışkan bölgeler bir arada bulunur.'); }
    return { name, text, s };
  }

  function paint() {
    const el = $('#mbDraw'); if (!el) return;
    el.innerHTML = bilayerSVG();
  }
  function loop() {
    cancelAnimationFrame(st.raf);
    if (reduceMotion()) { paint(); return; }
    let last = 0;
    const step = now => { if (!last) last = now; st.t += (now - last) / 1000; last = now; paint(); st.raf = requestAnimationFrame(step); };
    st.raf = requestAnimationFrame(step);
  }

  function infoHTML() {
    const L = PCS[st.lipid], { name, text, s } = stateText();
    return `<p class="small muted">${st.lipid} · ${L.chains} · Tm ${deg(L.tm)}</p>
        <p class="big-name">${name}</p><p class="small">${text}</p>
        <div class="metrics"><div class="metric">${tt('Fluid fraction', 'Akışkan oran')}<strong>${num(s.f * 100, 0)}%</strong></div><div class="metric">${tt('Chain order S', 'Zincir düzeni S')}<strong>${num(s.S, 2)}</strong></div><div class="metric">${tt('ΔT to Tm', 'Tm’ye uzaklık')}<strong>${(st.T - L.tm > 0 ? '+' : st.T - L.tm < 0 ? '−' : '') + Math.abs(st.T - L.tm)} °C</strong></div></div>`;
  }
  function tableHTML() {
    return `<h3>${tt('All eight lipids at', 'Sekiz lipit,')} ${deg(st.T)}</h3>
        <table class="nb"><thead><tr><th>${tt('Lipid', 'Lipit')}</th><th>${tt('Chains', 'Zincirler')}</th><th>Tm</th><th>${tt('State', 'Durum')}</th></tr></thead><tbody>
        ${Object.entries(PCS).map(([k, v]) => `<tr${k === st.lipid ? ' style="font-weight:700"' : ''}><td>${k}</td><td>${v.chains}</td><td>${deg(v.tm)}</td><td>${st.T > v.tm + 1 ? tt('fluid', 'akışkan') : st.T < v.tm - 1 ? tt('gel', 'jel') : tt('melting', 'eriyor')}</td></tr>`).join('')}</tbody></table>`;
  }
  function update() {
    const R = root();
    $('#mbInfo', R).innerHTML = infoHTML(); $('#mbTable', R).innerHTML = tableHTML(); $('#mbDsc', R).innerHTML = dscSVG();
    $('#mbTOut', R).textContent = deg(st.T); $('#mbCOut', R).textContent = st.chol + ' mol%';
    $$('[data-lip]', R).forEach(b => b.setAttribute('aria-pressed', b.dataset.lip === st.lipid));
    paint();
  }
  function render() {
    root().innerHTML = `
    <div class="grid">
      <article class="card">
        <div class="card-head"><div><h2>${tt('Melt a membrane', 'Bir membranı eritin')}</h2>
        <p class="small">${tt('A cross-section of a phosphatidylcholine bilayer. Change the lipid, the temperature and the cholesterol content.', 'Bir fosfatidilkolin çift tabakasının kesiti. Lipiti, sıcaklığı ve kolesterol oranını değiştirin.')}</p></div></div>
        <div class="toolbar tight" role="group" aria-label="${tt('Lipid', 'Lipit')}">${Object.keys(PCS).map(k => `<button type="button" class="mini-btn" data-lip="${k}" aria-pressed="${st.lipid === k}">${k}</button>`).join('')}</div>
        ${sliderRow('mbT', tt('Temperature', 'Sıcaklık'), -40, 80, 1, st.T, deg(st.T))}
        ${sliderRow('mbC', tt('Cholesterol', 'Kolesterol'), 0, 50, 5, st.chol, st.chol + ' mol%')}
        <div class="mol-wrap" id="mbDraw"></div>
        <div class="legend"><span><i style="background:#2f6fb0;border-radius:50%"></i>${tt('PC head (gel)', 'PC başı (jel)')}</span><span><i style="background:#0b7a6b;border-radius:50%"></i>${tt('PC head (fluid)', 'PC başı (akışkan)')}</span><span><i style="background:#c9a44c"></i>${tt('cholesterol', 'kolesterol')}</span></div>
      </article>
      <aside class="card">
        <div id="mbInfo">${infoHTML()}</div>
        <div class="prompt"><p><b>${tt('Try it', 'Deneyin')}</b></p><p>${tt('1. DPPC: find the temperature where half of the lipids are fluid. · 2. At 37 °C, which of the eight lipids are fluid? · 3. DPPC with 0, 20 and 40 % cholesterol: what happens to the DSC peak? · 4. Bacteria grown in the cold make more unsaturated chains. Compare DSPC and DOPC at 10 °C.', '1. DPPC: lipitlerin yarısının akışkan olduğu sıcaklığı bulun. · 2. 37 °C’de sekiz lipitten hangileri akışkan? · 3. %0, %20 ve %40 kolesterollü DPPC: DSC tepesine ne oluyor? · 4. Soğukta üreyen bakteriler daha çok doymamış zincir yapar. 10 °C’de DSPC ile DOPC’yi karşılaştırın.')}</p></div>
      </aside>
      <article class="card">
        <h3>${tt('Differential scanning calorimetry', 'Diferansiyel taramalı kalorimetri')}</h3>
        <p class="small">${tt('As a sample is heated, melting the chains absorbs heat, giving a peak at Tm. Cholesterol broadens the peak and makes it smaller until it disappears.', 'Örnek ısıtılırken zincirlerin erimesi ısı soğurur ve Tm’de bir tepe verir. Kolesterol tepeyi genişletip küçültür, sonunda tepe kaybolur.')}</p>
        <div class="mol-wrap" id="mbDsc">${dscSVG()}</div>
      </article>
      <aside class="card">
        <div id="mbTable">${tableHTML()}</div>
        <details><summary>${tt('Data and model', 'Veri ve model')}</summary><p>${tt('Tm values: Avanti Polar Lipids table of phase transition temperatures (from Silvius 1982 and the NIST LIPIDAT database). The bilayer picture, the curve shape, the order parameter and the effect of cholesterol come from a simple illustrative two-state model, not from measurements; the state column ignores cholesterol.', 'Tm değerleri: Avanti Polar Lipids faz geçiş sıcaklıkları tablosu (Silvius 1982 ve NIST LIPIDAT veritabanından). Çift tabaka resmi, eğrinin şekli, düzen parametresi ve kolesterolün etkisi ölçümlerden değil, basit ve temsilî bir iki durumlu modelden gelir; durum sütunu kolesterolü hesaba katmaz.')}</p></details>
      </aside>
    </div>`;
    const R = root();
    $$('[data-lip]', R).forEach(b => b.onclick = () => { st.lipid = b.dataset.lip; update(); });
    for (const [id, key] of [['mbT', 'T'], ['mbC', 'chol']]) $('#' + id, R).oninput = e => { st[key] = +e.target.value; update(); };
    paint();
    if (!root().hidden) loop();
  }
  registerModule({ id: 'membrane', render, onShow: loop, onHide: () => cancelAnimationFrame(st.raf) });
})();
