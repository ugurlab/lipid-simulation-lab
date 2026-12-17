// ---------- Module 1: Fatty acid builder ----------
(() => {
  const PRESETS = ['lauric', 'palmitic', 'stearic', 'oleic', 'elaidic', 'linoleic', 'alinolenic', 'arachidonic', 'epa', 'dha'];
  const st = { f: COMMON_FA.find(r => r[0] === 'oleic')[1], quiz: null };
  const root = () => $('#fatty');
  const fa = k => COMMON_FA.find(r => r[0] === k)[1];

  function stack(f, label, ref) {
    const rows = 5, gap = 6;
    const d = faDrawing(f, { head: 'acid' });
    const [x0, y0, , y1] = d.box, h = y1 - y0;
    const x1 = Math.max(d.box[2], faDrawing(ref, { head: 'acid' }).box[2]);
    let g = '';
    for (let i = 0; i < rows; i++) g += `<g transform="translate(0 ${(i * (h + gap)).toFixed(1)})">${d.svg}</g>`;
    const H = rows * (h + gap) - gap;
    return `<svg class="mol" viewBox="${(x0 - 6).toFixed(1)} ${(y0 - 6).toFixed(1)} ${(x1 - x0 + 12).toFixed(1)} ${(H + 12).toFixed(1)}" role="img" aria-label="${label}">${g}</svg>`;
  }

  function mpChart(f) {
    const W = 520, H = 256, L = 46, B = 40, T = 14, R = 14;
    const xs = n => L + (W - L - R) * (n - 4) / 20, ys = t => T + (H - T - B) * (1 - (t + 20) / 110);
    let g = '';
    for (let t = -20; t <= 90; t += 20) g += `<line x1="${L}" x2="${W - R}" y1="${ys(t)}" y2="${ys(t)}" class="gl"/>` + tx(L - 8, ys(t), String(t), 'cap', 'style="text-anchor:end"');
    for (let n = 4; n <= 24; n += 4) g += tx(xs(n), H - B + 14, String(n), 'cap');
    g += tx((L + W - R) / 2, H - 6, tt('Carbon atoms', 'Karbon sayısı'), 'cap');
    g += `<line x1="${L}" x2="${W - R}" y1="${ys(37)}" y2="${ys(37)}" class="gl hot"/>` + tx(W - R - 2, ys(37) - 8, tt('body 37 °C', 'vücut 37 °C'), 'cap', 'style="text-anchor:end;fill:#a45b24"');
    g += `<line x1="${L}" x2="${W - R}" y1="${ys(20)}" y2="${ys(20)}" class="gl room"/>` + tx(W - R - 2, ys(20) - 8, tt('room 20 °C', 'oda 20 °C'), 'cap', 'style="text-anchor:end;fill:#2f6fb0"');
    const sat = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22].map(n => [n, meltingPoint(FA(n))]);
    g += `<polyline points="${sat.map(([n, t]) => xs(n) + ',' + ys(t)).join(' ')}" fill="none" stroke="#51666a" stroke-width="2"/>`;
    for (const [n, t] of sat) g += `<circle cx="${xs(n)}" cy="${ys(t)}" r="4" fill="#51666a"/>`;
    const uns = [['oleic', '18:1'], ['linoleic', '18:2'], ['alinolenic', '18:3']];
    uns.forEach(([k, lab], i) => { const t = meltingPoint(fa(k)); g += `<circle cx="${xs(18) + 10 + i * 10}" cy="${ys(t)}" r="4.5" fill="#0b7a6b"/>` + tx(xs(18) + 34 + i * 10, ys(t), lab, 'cap', 'style="text-anchor:start;fill:#0b7a6b"'); });
    const mp = meltingPoint(f);
    if (mp !== null) { const x = f.db.length ? xs(18) + 10 + (f.db.length - 1) * 10 : xs(f.n); g += `<circle cx="${x}" cy="${ys(mp)}" r="9" fill="none" stroke="#c2410c" stroke-width="2.5"/>`; }
    return `<svg class="mol" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tt('Melting point against chain length', 'Zincir uzunluğuna karşı erime noktası')}">${g}</svg>`;
  }

  function info(f) {
    const c = commonOf(f), mp = meltingPoint(f), om = omegaClass(f);
    const trans = f.db.some(d => d[1] === 't'), cisN = f.db.filter(d => d[1] === 'c').length;
    const state = t => mp === null ? '—' : mp > t ? tt('solid', 'katı') : tt('liquid', 'sıvı');
    const notes = [];
    if (c && (c[0] === 'linoleic' || c[0] === 'alinolenic')) notes.push(tt('<b>Essential fatty acid.</b> Humans cannot put a double bond beyond C9, so linoleic (ω-6) and α-linolenic (ω-3) acids must come from the diet.', '<b>Esansiyel yağ asidi.</b> İnsan C9’un ötesine çift bağ koyamaz; bu yüzden linoleik (ω-6) ve α-linolenik (ω-3) asit besinle alınmalıdır.'));
    if (trans) notes.push(tt('<b>Trans double bond.</b> The chain stays almost straight, so it packs like a saturated chain. Industrial trans fats form during partial hydrogenation of oils; small amounts also come from ruminant fat.', '<b>Trans çift bağ.</b> Zincir neredeyse düz kalır ve doymuş zincir gibi sıkı paketlenir. Endüstriyel trans yağlar yağların kısmi hidrojenasyonunda oluşur; az miktarı geviş getiren hayvanların yağından gelir.'));
    if (cisN) notes.push(tt(`<b>${cisN} cis double bond${cisN > 1 ? 's' : ''}.</b> Each cis bond puts a ~30° bend into the real chain (drawn as a kink), so neighbouring chains cannot pack tightly.`, `<b>${cisN} cis çift bağ.</b> Her cis bağ gerçek zincire yaklaşık 30°’lik bir bükülme katar (çizimde kıvrım); komşu zincirler sıkı paketlenemez.`));
    if (om === 3 || om === 6) notes.push(tt(`<b>ω-${om} family:</b> the last double bond is ${om} carbons from the methyl (ω) end. Animals can lengthen and desaturate these chains towards the carboxyl end, but cannot move a fatty acid from one ω family to another.`, `<b>ω-${om} ailesi:</b> son çift bağ metil (ω) ucundan ${om} karbon uzakta. Hayvanlar bu zincirleri karboksil ucuna doğru uzatıp doymamış hâle getirebilir, ama bir ω ailesinden diğerine geçiremez.`));
    return `
      <p class="small muted">${tt('This fatty acid', 'Bu yağ asidi')}</p>
      <p class="big-name">${c ? lg(c[2]) : tt('Unnamed fatty acid', 'Adı olmayan yağ asidi')}</p>
      <p class="small" style="word-break:break-word">${systematicName(f, LANG)}</p>
      <div class="kv"><span>${tt('Shorthand', 'Kısa gösterim')}</span><b>${shorthand(f)}</b></div>
      <div class="kv"><span>${tt('ω family', 'ω ailesi')}</span><b>${om ? 'ω-' + om : tt('saturated', 'doymuş')}</b></div>
      <div class="kv"><span>${tt('Formula', 'Formül')}</span><b>C${sub(f.n)}H${sub(2 * f.n - 2 * f.db.length)}O₂</b></div>
      <div class="kv"><span>${tt('Molar mass', 'Mol kütlesi')}</span><b>${num(faMW(f), 2)} g/mol</b></div>
      <div class="kv"><span>${tt('Melting point', 'Erime noktası')}</span><b>${mp === null ? tt('not in the reference table', 'kaynak tabloda yok') : deg(mp)}</b></div>
      <div class="kv"><span>${tt('At 20 °C / 37 °C', '20 °C / 37 °C’de')}</span><b>${state(20)} / ${state(37)}</b></div>
      ${notes.map(n => `<div class="note"><p>${n}</p></div>`).join('')}`;
  }

  function newQuiz() {
    const kind = pick(['omega', 'mp', 'short', 'omega', 'mp']);
    if (kind === 'omega') {
      const k = pick(['linoleic', 'alinolenic', 'arachidonic', 'epa', 'dha', 'oleic', 'glinolenic', 'palmitoleic']), f = fa(k), om = omegaClass(f);
      const choices = ['ω-3', 'ω-6', 'ω-7', 'ω-9'];
      return { text: tt('Which ω family does this fatty acid belong to?', 'Bu yağ asidi hangi ω ailesindendir?'), html: `<div class="mol-wrap">${faSVG(f, { nums: true, omega: true }, '')}</div>`, choices, answer: choices.indexOf('ω-' + om),
        explain: tt(`Count from the ω (methyl) carbon: the first double bond starts at carbon ${om}. ${lg(commonOf(f)[2])} is ω-${om}.`, `ω (metil) karbonundan sayın: ilk çift bağ ${om}. karbonda başlıyor. ${lg(commonOf(f)[2])}, ω-${om} ailesindendir.`),
        hint: tt('ω counting starts at the methyl end, not at the carboxyl group.', 'ω sayımı karboksil grubundan değil, metil ucundan başlar.') };
    }
    if (kind === 'mp') {
      const pool = ['lauric', 'myristic', 'palmitic', 'stearic', 'oleic', 'linoleic', 'alinolenic', 'capric', 'caprylic'];
      const [a, b] = shuffle(pool).slice(0, 2).map(fa);
      const hi = meltingPoint(a) > meltingPoint(b) ? 0 : 1;
      return { text: tt('Which of these has the higher melting point?', 'Hangisinin erime noktası daha yüksek?'), choices: [lg(commonOf(a)[2]) + ' (' + shorthand(a) + ')', lg(commonOf(b)[2]) + ' (' + shorthand(b) + ')'], answer: hi,
        explain: tt(`${lg(commonOf(a)[2])}: ${deg(meltingPoint(a))}; ${lg(commonOf(b)[2])}: ${deg(meltingPoint(b))}. Longer chains raise the melting point; cis double bonds lower it.`, `${lg(commonOf(a)[2])}: ${deg(meltingPoint(a))}; ${lg(commonOf(b)[2])}: ${deg(meltingPoint(b))}. Uzun zincir erime noktasını yükseltir, cis çift bağ düşürür.`),
        hint: tt('Compare double bonds first, then chain length.', 'Önce çift bağları, sonra zincir uzunluğunu karşılaştırın.') };
    }
    const k = pick(['oleic', 'linoleic', 'alinolenic', 'palmitoleic', 'arachidonic', 'erucic', 'glinolenic']), f = fa(k);
    const right = shorthand(f);
    const wrong = [shorthand(FA(f.n, f.db.map(([p, g]) => [f.n - p, g]))), f.n + ':' + f.db.length + ' Δ' + f.db.map(([p]) => (p + 1) + 'c').join(','), (f.n - 2) + ':' + f.db.length + ' Δ' + f.db.map(([p]) => p + 'c').join(',')];
    const choices = shuffle([...new Set([right, ...wrong])]).slice(0, 4);
    if (!choices.includes(right)) choices[0] = right;
    return { text: tt('Which shorthand describes this fatty acid?', 'Bu yağ asidini hangi kısa gösterim tanımlar?'), html: `<div class="mol-wrap">${faSVG(f, { nums: false }, '')}</div>`, choices, answer: choices.indexOf(right),
      explain: tt(`${right}: ${f.n} carbons, ${f.db.length} double bond(s); Δ numbers count from the carboxyl carbon (C1).`, `${right}: ${f.n} karbon, ${f.db.length} çift bağ; Δ numaraları karboksil karbonundan (C1) sayılır.`),
      hint: tt('Number the chain from the COOH carbon as C1.', 'Zinciri COOH karbonu C1 olacak şekilde numaralayın.') };
  }

  function render() {
    const f = st.f;
    root().innerHTML = `
    <div class="grid">
      <article class="card">
        <div class="card-head"><div><h2>${tt('Build a fatty acid', 'Bir yağ asidi kurun')}</h2>
        <p class="small">${tt('Click a C–C bond to make it a cis double bond, click again for trans, a third time to make it single again. Numbers count from the carboxyl carbon (Δ); ω marks the methyl end.', 'Bir C–C bağına tıklayınca cis çift bağ olur, yeniden tıklayınca trans, üçüncü tıkta tekrar tekli bağ. Numaralar karboksil karbonundan sayılır (Δ); ω metil ucunu gösterir.')}</p></div></div>
        <div class="toolbar tight" role="group" aria-label="${tt('Common fatty acids', 'Yaygın yağ asitleri')}">${PRESETS.map(k => `<button type="button" class="mini-btn" data-k="${k}" aria-pressed="${faKey(fa(k)) === faKey(f)}">${lg(commonOf(fa(k))[2]).replace(/ acid| asit/, '').replace(/\s*\(.*\)/, '')}</button>`).join('')}</div>
        <div class="toolbar tight"><span class="small muted">${tt('Chain length', 'Zincir uzunluğu')}</span>
          <button type="button" id="faMinus" class="mini-btn" ${f.n <= 4 ? 'disabled' : ''} aria-label="${tt('Shorter', 'Kısalt')}">−</button><b>${f.n} C</b><button type="button" id="faPlus" class="mini-btn" ${f.n >= 24 ? 'disabled' : ''} aria-label="${tt('Longer', 'Uzat')}">+</button>
          <button type="button" id="faClear" class="mini-btn" ${f.db.length ? '' : 'disabled'}>${tt('Remove double bonds', 'Çift bağları kaldır')}</button></div>
        <div class="mol-wrap scroll">${faSVG(f, { nums: true, omega: true, clickable: true, cls: 'fa', scale: 1.35 }, systematicName(f, LANG))}</div>
        <div class="legend"><span><i style="background:#0b7a6b;height:3px"></i>cis</span><span><i style="background:#a45b24;height:3px"></i>trans</span><span style="color:#7c3aed"><b>ω</b> ${tt('methyl end', 'metil ucu')}</span></div>
      </article>
      <aside class="card">${info(f)}</aside>
      <article class="card">
        <h3>${tt('How the chains pack', 'Zincirler nasıl paketlenir?')}</h3>
        <p class="small">${tt('Five copies side by side, compared with the saturated chain of the same length. Tighter packing means more van der Waals contact and a higher melting point.', 'Beş kopya yan yana; aynı uzunluktaki doymuş zincirle karşılaştırma. Sıkı paketlenme daha fazla van der Waals teması ve daha yüksek erime noktası demektir.')}</p>
        <div class="grid even" style="gap:10px"><div><span class="label">${tt('This fatty acid', 'Bu yağ asidi')}</span><div class="mol-wrap">${stack(f, tt('Packing of this fatty acid', 'Bu yağ asidinin paketlenmesi'), FA(f.n))}</div></div>
        <div><span class="label">${tt('Saturated', 'Doymuş')} ${f.n}:0</span><div class="mol-wrap">${stack(FA(f.n), tt('Packing of the saturated chain', 'Doymuş zincirin paketlenmesi'), f)}</div></div></div>
      </article>
      <aside class="card">
        <h3>${tt('Melting points', 'Erime noktaları')}</h3>
        <p class="small">${tt('Saturated acids (grey) and the C18 acids with 1–3 cis double bonds (green). The orange ring marks your fatty acid when it is in the table.', 'Doymuş asitler (gri) ve 1–3 cis çift bağlı C18 asitleri (yeşil). Turuncu halka, tablodaysa sizin yağ asidinizi gösterir.')}</p>
        <div class="mol-wrap">${mpChart(f)}</div>
        <p class="small muted">${tt('Data: Van den Bremt et al., OCL 2012, Table 1.', 'Veri: Van den Bremt ve ark., OCL 2012, Tablo 1.')}</p>
      </aside>
      <article class="card full" id="faQuiz"><h2>${tt('Check yourself', 'Kendinizi sınayın')}</h2><div class="quiz"></div></article>
    </div>`;
    const R = root();
    $$('[data-k]', R).forEach(b => b.onclick = () => { st.f = fa(b.dataset.k); render(); });
    $('#faMinus').onclick = () => { st.f = FA(f.n - 1, f.db.filter(([p]) => p <= f.n - 3)); render(); };
    $('#faPlus').onclick = () => { st.f = FA(f.n + 1, f.db); render(); };
    $('#faClear').onclick = () => { st.f = FA(f.n); render(); };
    const toggle = p => { st.f = cycleBond(st.f, p); render(); const el = $(`.hitb[data-p="${p}"]`, root()); el && el.focus(); };
    $$('.hitb', R).forEach(h => { h.onclick = () => toggle(+h.dataset.p); h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(+h.dataset.p); } }; });
    if (!st.quiz) st.quiz = newQuiz();
    const draw = () => quizBlock($('#faQuiz .quiz'), st.quiz, () => { st.quiz = newQuiz(); draw(); });
    draw();
  }
  registerModule({ id: 'fatty', render: () => { st.quiz = null; render(); } });
})();
