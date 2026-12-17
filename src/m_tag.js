// ---------- Module 2: Triglycerides, saponification, SV and IV ----------
(() => {
  const ACYL = {
    butyric: ['butyryl', 'butiril'], caprylic: ['octanoyl', 'oktanoil'], lauric: ['lauroyl', 'lauroil'], myristic: ['myristoyl', 'miristoil'],
    palmitic: ['palmitoyl', 'palmitoil'], stearic: ['stearoyl', 'stearoil'], oleic: ['oleoyl', 'oleoil'], elaidic: ['elaidoyl', 'elaidoil'],
    linoleic: ['linoleoyl', 'linoleoil'], alinolenic: ['α-linolenoyl', 'α-linolenoil'], erucic: ['erucoyl', 'erusoil'], epa: ['eicosapentaenoyl', 'eikozapentaenoil'], dha: ['docosahexaenoyl', 'dokozaheksaenoil']
  };
  const KEYS = Object.keys(ACYL);
  const fa = k => COMMON_FA.find(r => r[0] === k)[1];
  const code = k => COMMON_FA.find(r => r[0] === k)[3];
  const TAG_PRESETS = [
    ['Tripalmitin', 'Tripalmitin', ['palmitic', 'palmitic', 'palmitic']], ['Triolein', 'Triolein', ['oleic', 'oleic', 'oleic']],
    ['Trilaurin', 'Trilaurin', ['lauric', 'lauric', 'lauric']], ['POS (cocoa butter)', 'POS (kakao yağı)', ['palmitic', 'oleic', 'stearic']],
    ['OLL (seed oils)', 'OLL (tohum yağları)', ['oleic', 'linoleic', 'linoleic']]
  ];
  const UNKNOWN = ['coconut', 'palmkernel', 'palm', 'arachis', 'soybean'];
  const st = { sn: ['palmitic', 'oleic', 'stearic'], saponified: false, lab: null };
  const root = () => $('#tag');
  const mid = r => (r[0] + r[1]) / 2;

  function newLab() {
    const oil = pick(UNKNOWN), O = OILS[oil];
    const sv = mid(O.sv) * (1 + (Math.random() - 0.5) * 0.01), iv = mid(O.iv) * (1 + (Math.random() - 0.5) * 0.02);
    const W1 = +(1.8 + Math.random() * 0.4).toFixed(4), B1 = +(25.0 + (Math.random() - 0.5) * 0.2).toFixed(2);
    const S1 = +(B1 - sv * W1 / (56.1 * 0.5)).toFixed(2);
    const W2 = +Math.min(2.0, Math.max(0.15, 20 / iv)).toFixed(4), B2 = +(45.0 + (Math.random() - 0.5) * 0.3).toFixed(2);
    const S2 = +(B2 - iv * W2 / (12.69 * 0.1)).toFixed(2);
    st.lab = { oil, W1, B1, S1, W2, B2, S2, sv: (B1 - S1) * 0.5 * 56.1 / W1, iv: (B2 - S2) * 0.1 * 12.69 / W2, step: 0, msg: '', wrong: [] };
  }
  newLab();

  function tagSVG(keys, saponified) {
    const GX = 46;
    let g = '', y = 0, prevBottom = null, gly = [];
    keys.forEach((k, i) => {
      const d0 = faDrawing(fa(k), { head: saponified ? 'carboxylate' : 'ester', L: 20 });
      const sO = d0.sO, [bx0, by0, bx1, by1] = d0.box;
      const dx = saponified ? 150 - sO[0] : GX + 34 - sO[0];
      // vertical placement: keep boxes apart
      let dy = prevBottom === null ? 30 - by0 : prevBottom + 16 - by0;
      const yC = sO[1] + dy;
      if (gly.length && yC - gly.at(-1) < 44) dy += 44 - (yC - gly.at(-1));
      g += `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${d0.svg}</g>`;
      gly.push(sO[1] + dy); prevBottom = by1 + dy;
    });
    let back = '';
    const lab = saponified ? ['H₂C–OH', 'HC–OH', 'H₂C–OH'] : ['H₂C', 'HC', 'H₂C'];
    gly.forEach((yy, i) => {
      if (!saponified) back += ln(GX + 16, yy, GX + 26, yy);
      back += tx(GX - (saponified ? 4 : 0), yy, lab[i], 'g', saponified ? 'style="text-anchor:middle"' : '');
      if (i) back += ln(GX, gly[i - 1] + 11, GX, yy - 11);
      if (!saponified) back += tx(GX - 40, yy, 'sn-' + (i + 1), 'cap');
    });
    if (saponified) back += tx(GX, gly.at(-1) + 34, tt('glycerol', 'gliserol'), 'cap') ;
    const W = 640, H = prevBottom + 24;
    return `<svg class="mol" viewBox="-10 0 ${W} ${H.toFixed(0)}" role="img" aria-label="${saponified ? tt('Glycerol and three soap molecules', 'Gliserol ve üç sabun molekülü') : tt('Triacylglycerol', 'Triaçilgliserol')}">${back}${g}</svg>`;
  }

  function oilChart(point) {
    const W = 560, H = 306, L = 50, B = 44, T = 14, R = 14;
    const xs = v => L + (W - L - R) * (v - 175) / (275 - 175), ys = v => T + (H - T - B) * (1 - v / 150);
    let g = '';
    for (let v = 0; v <= 150; v += 25) g += `<line x1="${L}" x2="${W - R}" y1="${ys(v)}" y2="${ys(v)}" class="gl"/>` + tx(L - 8, ys(v), String(v), 'cap', 'style="text-anchor:end"');
    for (let v = 175; v <= 275; v += 25) g += tx(xs(v), H - B + 15, String(v), 'cap');
    g += tx((L + W - R) / 2, H - 6, tt('Saponification value (mg KOH/g)', 'Sabunlaşma sayısı (mg KOH/g)'), 'cap') + `<text x="14" y="${(T + H - B) / 2}" class="cap" transform="rotate(-90 14 ${(T + H - B) / 2})">${tt('Iodine value (g I₂/100 g)', 'İyot sayısı (g I₂/100 g)')}</text>`;
    const cols = ['#2f6fb0', '#a45b24', '#7c3aed', '#0b7a6b', '#c2410c', '#9c327c', '#51666a'];
    Object.entries(OILS).forEach(([k, o], i) => {
      const x0 = xs(o.sv[0]), x1 = xs(o.sv[1]), y0 = ys(o.iv[1]), y1 = ys(o.iv[0]);
      g += `<rect x="${x0}" y="${y0}" width="${Math.max(3, x1 - x0)}" height="${Math.max(3, y1 - y0)}" fill="${cols[i]}" fill-opacity=".18" stroke="${cols[i]}" stroke-width="1.5"/>`;
      const pos = { sunflower: [x0 - 4, y0 + 4, 'end'], soybean: [x1 + 4, y0 - 6, 'start'], rapeseed: [x0 - 4, (y0 + y1) / 2, 'end'], coconut: [x0 - 4, (y0 + y1) / 2, 'end'], palmkernel: [(x0 + x1) / 2, y0 - 9, 'middle'] }[k] || [x1 + 4, (y0 + y1) / 2, 'start'];
      g += tx(pos[0], pos[1], k === 'rapeseed' ? tt('Canola', 'Kanola') : o[LANG], 'cap', `style="text-anchor:${pos[2]};fill:${cols[i]}"`);
    });
    if (point) { const x = xs(Math.min(274, Math.max(176, point.sv))), y = ys(Math.min(149, point.iv)); g += `<circle cx="${x}" cy="${y}" r="7" fill="#172f2d"/><circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#172f2d" stroke-width="1.5"/>`; }
    return `<svg class="mol" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tt('Saponification and iodine values of oils', 'Yağların sabunlaşma ve iyot sayıları')}">${g}</svg>`;
  }

  function labHTML() {
    const L = st.lab;
    const f = (x, d = 2) => num(x, d);
    const stepSV = `<p class="small"><b>${tt('1. Saponification value', '1. Sabunlaşma sayısı')}</b> — ${tt(`${f(L.W1, 4)} g of oil was refluxed with 25.00 mL of 0.5 M ethanolic KOH; the excess KOH was titrated with 0.5000 M HCl.`, `${f(L.W1, 4)} g yağ, 25,00 mL 0,5 M etanollü KOH ile geri soğutucu altında kaynatıldı; artan KOH 0,5000 M HCl ile titre edildi.`)}</p>
      <div class="kv"><span>${tt('Blank (B)', 'Kör (B)')}</span><b>${f(L.B1)} mL</b></div><div class="kv"><span>${tt('Sample (S)', 'Örnek (S)')}</span><b>${f(L.S1)} mL</b></div>
      <p class="small">${tt('SV = (B − S) × N × 56.1 / W', 'SS = (B − S) × N × 56,1 / W')}</p>`;
    const stepIV = `<p class="small"><b>${tt('2. Iodine value (Wijs)', '2. İyot sayısı (Wijs)')}</b> — ${tt(`${f(L.W2, 4)} g of oil reacted with Wijs reagent (ICl); after adding KI, the liberated iodine was titrated with 0.1000 N Na₂S₂O₃.`, `${f(L.W2, 4)} g yağ Wijs reaktifiyle (ICl) tepkimeye girdi; KI eklendikten sonra açığa çıkan iyot 0,1000 N Na₂S₂O₃ ile titre edildi.`)}</p>
      <div class="kv"><span>${tt('Blank (B)', 'Kör (B)')}</span><b>${f(L.B2)} mL</b></div><div class="kv"><span>${tt('Sample (S)', 'Örnek (S)')}</span><b>${f(L.S2)} mL</b></div>
      <p class="small">${tt('IV = (B − S) × N × 12.69 / W', 'İS = (B − S) × N × 12,69 / W')}</p>`;
    let body = stepSV;
    if (L.step === 0) body += `<div class="toolbar tight"><label class="small">${tt('SV', 'SS')} <input type="number" id="labIn" step="0.1" style="width:110px"></label><button type="button" id="labCheck">${tt('Check', 'Kontrol et')}</button></div>`;
    else body += `<p class="small ok">${tt('SV', 'SS')} = ${f(L.sv, 1)} mg KOH/g</p>` + stepIV;
    if (L.step === 1) body += `<div class="toolbar tight"><label class="small">${tt('IV', 'İS')} <input type="number" id="labIn" step="0.1" style="width:110px"></label><button type="button" id="labCheck">${tt('Check', 'Kontrol et')}</button></div>`;
    if (L.step >= 2) body += `<p class="small ok">${tt('IV', 'İS')} = ${f(L.iv, 1)} g I₂/100 g</p><p class="small"><b>${tt('3. Which oil is it?', '3. Bu hangi yağ?')}</b> ${tt('Compare both values with the ranges in the chart.', 'İki değeri grafikteki aralıklarla karşılaştırın.')}</p>
      <div class="choices">${Object.keys(OILS).map(k => `<button type="button" data-oil="${k}" class="${L.step === 3 && k === L.oil ? 'right' : L.wrong.includes(k) ? 'wrong' : ''}" ${L.step === 3 || L.wrong.includes(k) ? 'disabled' : ''}>${OILS[k][LANG]}</button>`).join('')}</div>`;
    body += `<p class="status small" role="status">${L.msg}</p><div class="toolbar tight"><button type="button" id="labNew">${tt('New sample', 'Yeni örnek')}</button></div>`;
    return body;
  }

  function render() {
    const fas = st.sn.map(fa), T = tag(fas);
    const name = st.sn.map((k, i) => `${i + 1}-${lg(ACYL[k])}`).join('-') + (LANG === 'tr' ? '-gliserol' : '-glycerol');
    const sh = st.sn.map(code).join('');
    const chiral = st.sn[0] !== st.sn[2];
    const sat = st.sn.filter(k => !fa(k).db.length || fa(k).db.every(d => d[1] === 't')).filter(k => fa(k).n >= 14).length;
    const physical = sat >= 2 ? tt('likely a solid fat at room temperature', 'oda sıcaklığında büyük olasılıkla katı yağ') : sat === 0 ? tt('likely a liquid oil at room temperature', 'oda sıcaklığında büyük olasılıkla sıvı yağ') : tt('intermediate: may be soft or partly solid', 'ara durum: yumuşak ya da kısmen katı olabilir');
    root().innerHTML = `
    <div class="grid">
      <article class="card">
        <div class="card-head"><div><h2>${st.saponified ? tt('Saponification', 'Sabunlaşma') : tt('Build a triglyceride', 'Bir trigliserit kurun')}</h2>
        <p class="small">${st.saponified ? tt('Hot NaOH hydrolyses the three ester bonds: TAG + 3 NaOH → glycerol + 3 RCOO⁻ Na⁺ (soap).', 'Sıcak NaOH üç ester bağını hidrolizler: TAG + 3 NaOH → gliserol + 3 RCOO⁻ Na⁺ (sabun).') : tt('Choose the fatty acid esterified at each position of glycerol (sn-1, sn-2, sn-3).', 'Gliserolün her konumuna (sn-1, sn-2, sn-3) esterleşecek yağ asidini seçin.')}</p></div></div>
        ${st.saponified ? '' : `<div class="grid even" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${[0, 1, 2].map(i => `<label class="small">sn-${i + 1}<br><select data-sn="${i}" style="width:100%">${KEYS.map(k => `<option value="${k}" ${st.sn[i] === k ? 'selected' : ''}>${lg(commonOf(fa(k))[2]).replace(/ acid| asit/, '')} (${shorthand(fa(k)).split(' ')[0]})</option>`).join('')}</select></label>`).join('')}</div>
        <div class="toolbar tight">${TAG_PRESETS.map((p, i) => `<button type="button" class="mini-btn" data-preset="${i}">${lg(p)}</button>`).join('')}</div>`}
        <div class="mol-wrap fade-in scroll"><div style="min-width:520px">${tagSVG(st.sn, st.saponified)}</div></div>
        <div class="toolbar"><button type="button" class="primary" id="tgSap">${st.saponified ? tt('Back to the triglyceride', 'Trigliseride dön') : tt('Saponify with NaOH', 'NaOH ile sabunlaştır')}</button></div>
        ${st.saponified ? `<div class="note"><p>${tt('Each soap molecule has a charged carboxylate head and a long hydrocarbon tail. Above the critical micelle concentration they gather into micelles that hold grease inside (see Self-assembly).', 'Her sabun molekülünün yüklü bir karboksilat başı ve uzun bir hidrokarbon kuyruğu vardır. Kritik misel derişiminin üstünde, yağı içlerinde tutan misellere toplanırlar (bkz. Kendiliğinden düzenlenme).')}</p></div>` : ''}
      </article>
      <aside class="card">
        <p class="small muted">${tt('This triglyceride', 'Bu trigliserit')} · ${sh}</p>
        <p class="big-name" style="font-size:1.35rem;word-break:break-word">${name}</p>
        <div class="kv"><span>${tt('Formula', 'Formül')}</span><b>C${sub(T.formula.C)}H${sub(T.formula.H)}O₆</b></div>
        <div class="kv"><span>${tt('Molar mass', 'Mol kütlesi')}</span><b>${num(T.mw, 1)} g/mol</b></div>
        <div class="kv"><span>${tt('C=C double bonds', 'C=C çift bağ')}</span><b>${T.dbs}</b></div>
        <div class="kv"><span>${tt('Saponification value', 'Sabunlaşma sayısı')}</span><b>${num(T.sv, 1)} mg KOH/g</b></div>
        <div class="kv"><span>${tt('Iodine value', 'İyot sayısı')}</span><b>${num(T.iv, 1)} g I₂/100 g</b></div>
        <div class="kv"><span>${tt('Glycerol C2', 'Gliserol C2')}</span><b>${chiral ? tt('chiral (sn-1 ≠ sn-3)', 'kiral (sn-1 ≠ sn-3)') : tt('not chiral', 'kiral değil')}</b></div>
        <p class="small">${physical}.</p>
        <details><summary>${tt('How these numbers are calculated', 'Bu sayılar nasıl hesaplanır?')}</summary><p>${tt('Saponification value: mg of KOH needed to saponify 1 g of fat = 3 × 56.1 × 1000 / M. Short chains mean a smaller M and a larger value. Iodine value: g of I₂ added to 100 g of fat = 100 × (number of C=C) × 253.8 / M. More double bonds mean a larger value.', 'Sabunlaşma sayısı: 1 g yağı sabunlaştırmak için gereken mg KOH = 3 × 56,1 × 1000 / M. Kısa zincir daha küçük M ve daha büyük değer demektir. İyot sayısı: 100 g yağa katılan g I₂ = 100 × (C=C sayısı) × 253,8 / M. Daha çok çift bağ daha büyük değer demektir.')}</p></details>
      </aside>
      <article class="card">
        <h3>${tt('Your triglyceride among real oils', 'Trigliseridiniz gerçek yağlar arasında')}</h3>
        <p class="small">${tt('Boxes: Codex ranges for crude oils; dark dot: the triglyceride you built.', 'Kutular: ham yağlar için Codex aralıkları; koyu nokta: kurduğunuz trigliserit.')}</p>
        <div class="mol-wrap">${oilChart({ sv: T.sv, iv: T.iv })}</div>
        <p class="small muted">${tt('Data: Codex Standard for Named Vegetable Oils (CXS 210-1999), Table 2.', 'Veri: Codex Adlandırılmış Bitkisel Yağlar Standardı (CXS 210-1999), Tablo 2.')}</p>
      </article>
      <aside class="card"><h3>${tt('Lab: identify an oil', 'Laboratuvar: bir yağı tanımlayın')}</h3><div id="tgLab">${labHTML()}</div></aside>
    </div>`;
    const R = root();
    $$('[data-sn]', R).forEach(s => s.onchange = () => { st.sn[+s.dataset.sn] = s.value; render(); $(`[data-sn="${s.dataset.sn}"]`, root()).focus(); });
    $$('[data-preset]', R).forEach(b => b.onclick = () => { st.sn = TAG_PRESETS[+b.dataset.preset][2].slice(); render(); });
    $('#tgSap').onclick = () => { st.saponified = !st.saponified; render(); $('#tgSap').focus(); };
    bindLab();
  }
  function bindLab() {
    const R = root(), L = st.lab;
    const rerender = () => { $('#tgLab', R).innerHTML = labHTML(); bindLab(); };
    if ($('#labCheck', R)) $('#labCheck', R).onclick = () => {
      const v = parseFloat(String($('#labIn', R).value).replace(',', '.')), want = L.step === 0 ? L.sv : L.iv;
      if (!(v > 0)) { L.msg = tt('Enter a number.', 'Bir sayı girin.'); rerender(); return; }
      if (Math.abs(v - want) / want <= 0.02) { L.step++; L.msg = `<span class="ok">${tt('Correct.', 'Doğru.')}</span>`; }
      else L.msg = `<span class="bad">${tt('Not quite.', 'Tam değil.')}</span> ${L.step === 0 ? tt('Use B − S in mL, N = 0.5 and W in grams.', 'B − S’yi mL, N = 0,5 ve W’yi gram olarak kullanın.') : tt('Use B − S in mL, N = 0.1 and W in grams.', 'B − S’yi mL, N = 0,1 ve W’yi gram olarak kullanın.')}`;
      rerender(); const inp = $('#labIn', R); inp && inp.focus();
    };
    $$('[data-oil]', R).forEach(b => b.onclick = () => {
      const k = b.dataset.oil, O = OILS[k];
      const fits = L.sv >= O.sv[0] && L.sv <= O.sv[1] && L.iv >= O.iv[0] && L.iv <= O.iv[1];
      if (fits || k === L.oil) {
        const others = Object.keys(OILS).filter(o => o !== k && L.sv >= OILS[o].sv[0] && L.sv <= OILS[o].sv[1] && L.iv >= OILS[o].iv[0] && L.iv <= OILS[o].iv[1]);
        L.oil = k; L.step = 3; L.msg = `<span class="ok">${tt('Correct!', 'Doğru!')}</span> ${tt(`It is ${OILS[k].en.toLowerCase()}: SV ${OILS[k].sv.join('–')}, IV ${OILS[k].iv.join('–')}.`, `Bu ${OILS[k].tr.toLocaleLowerCase('tr')}: SS ${OILS[k].sv.join('–')}, İS ${OILS[k].iv.join('–')}.`)}${others.length ? ' ' + tt(`These two values also fit ${others.map(o => OILS[o].en.toLowerCase()).join(', ')}: a fatty acid analysis (GC) would be needed to decide.`, `Bu iki değer ${others.map(o => OILS[o].tr.toLocaleLowerCase('tr')).join(', ')} için de uygun: ayırt etmek için yağ asidi analizi (GC) gerekir.`) : ''}`; }
      else { L.wrong.push(k); L.msg = `<span class="bad">${tt('Not this one.', 'Bu değil.')}</span> ${tt('Which of your two values falls outside its range?', 'İki değerinizden hangisi onun aralığının dışında?')}`; }
      rerender();
    });
    $('#labNew', R).onclick = () => { newLab(); rerender(); };
  }
  registerModule({ id: 'tag', render });
})();
