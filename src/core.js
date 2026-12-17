// ---------- Language and app shell ----------
let LANG = (navigator.language || 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en';
const tt = (en, tr) => LANG === 'tr' ? tr : en;
const lg = a => a[LANG === 'tr' ? 1 : 0];
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const num = (x, d = 1) => { const s = x.toFixed(d); return LANG === 'tr' ? s.replace('.', ',') : s; };
const deg = x => { const d = Number.isInteger(x) ? 0 : 1; return (x < 0 ? '−' + num(-x, d) : num(x, d)) + ' °C'; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const faName = f => { const c = commonOf(f); return c ? lg(c[2]) : systematicName(f, LANG); };

const MODULES = [];
const registerModule = m => MODULES.push(m);
const TAB_TITLES = [['fatty', 'Fatty acids', 'Yağ asitleri'], ['tag', 'Triglycerides', 'Trigliseritler'], ['assembly', 'Self-assembly', 'Kendiliğinden düzenlenme'], ['membrane', 'Membranes', 'Membranlar']];
let activeTab = 'fatty';
function showTab(id) {
  activeTab = id;
  for (const m of MODULES) { const el = $('#' + m.id); const on = m.id === id; el.hidden = !on; if (on && m.onShow) m.onShow(); if (!on && m.onHide) m.onHide(); }
  renderShell();
}
function renderShell() {
  document.documentElement.lang = LANG;
  document.title = tt('Lipid Simulation Lab', 'Lipit Simülasyon Laboratuvarı') + ' · Desk & Bench';
  $('#appName').textContent = tt('Lipid Simulation Lab', 'Lipit Simülasyon Laboratuvarı');
  $('#version').textContent = tt('Version', 'Sürüm') + ' 1.0';
  $('#heroTitle').textContent = tt('Lipid Simulation Lab', 'Lipit Simülasyon Laboratuvarı');
  $('#heroLead').textContent = tt(
    'Build fatty acids bond by bond, assemble triglycerides and saponify them, watch amphiphiles organize into micelles and bilayers, and melt a membrane.',
    'Yağ asitlerini bağ bağ kurun, trigliserit oluşturup sabunlaştırın, amfifillerin misel ve çift tabakaya dizilişini izleyin ve bir membranı eritin.');
  $('#tabs').setAttribute('aria-label', tt('Lab sections', 'Laboratuvar bölümleri'));
  $('#tabs').innerHTML = TAB_TITLES.map(([id, en, tr], i) => `<button type="button" data-tab="${id}" aria-pressed="${id === activeTab}" aria-controls="${id}"><b>${i + 1}</b>${tt(en, tr)}</button>`).join('');
  $$('#tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === LANG));
  $('#madeBy').innerHTML = tt('Made by', 'Hazırlayan:') + ' <a href="https://github.com/ugurlab">ugurlab</a> · <a href="https://ugurlab.github.io/desk-and-bench/">Desk &amp; Bench</a>';
}
function setLang(l) { LANG = l; renderShell(); for (const m of MODULES) m.render(); }

// Multiple-choice helper. q = {text, html, choices, answer, explain, hint}
function quizBlock(container, q, onNext) {
  container.innerHTML = `<p class="quiz-q">${q.text}</p>${q.html || ''}<div class="choices">${q.choices.map((c, i) => `<button type="button" data-i="${i}">${c}</button>`).join('')}</div><p class="status small" role="status"></p><div class="toolbar tight"><button type="button" class="next">${tt('Next question', 'Sonraki soru')}</button></div>`;
  const status = $('.status', container);
  $$('.choices button', container).forEach(b => b.onclick = () => {
    if (+b.dataset.i === q.answer) {
      $$('.choices button', container).forEach(x => x.disabled = true); b.classList.add('right');
      status.innerHTML = `<span class="ok">${tt('Correct.', 'Doğru.')}</span> ${q.explain}`;
    } else { b.classList.add('wrong'); b.disabled = true; status.innerHTML = `<span class="bad">${tt('Not this one.', 'Bu değil.')}</span> ${q.hint || tt('Try another answer.', 'Başka bir cevap deneyin.')}`; }
  });
  $('.next', container).onclick = onNext;
}
// Slider row helper
const sliderRow = (id, label, min, max, step, val, out) => `<div class="slider-row"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output id="${id}Out">${out}</output></div>`;
