// ---------- Lipid chemistry core ----------
// A fatty acid: {n: carbons, db: [[pos, 'c'|'t'], ...]} where pos is the Δ position (bond Cpos=Cpos+1, counted from COOH = C1).
const FA = (n, db = []) => ({ n, db: db.slice().sort((a, b) => a[0] - b[0]) });
const faKey = f => f.n + ':' + f.db.map(([p, g]) => p + g).join(',');

// Common fatty acids. Names [en, tr]; letter code used in triacylglycerol shorthand.
const COMMON_FA = [
  ['butyric', FA(4), ['Butyric acid', 'Bütirik asit'], 'B'],
  ['caproic', FA(6), ['Caproic acid', 'Kaproik asit'], 'Co'],
  ['caprylic', FA(8), ['Caprylic acid', 'Kaprilik asit'], 'Cy'],
  ['capric', FA(10), ['Capric acid', 'Kaprik asit'], 'C'],
  ['lauric', FA(12), ['Lauric acid', 'Laurik asit'], 'La'],
  ['myristic', FA(14), ['Myristic acid', 'Miristik asit'], 'M'],
  ['palmitic', FA(16), ['Palmitic acid', 'Palmitik asit'], 'P'],
  ['stearic', FA(18), ['Stearic acid', 'Stearik asit'], 'S'],
  ['arachidic', FA(20), ['Arachidic acid', 'Araşidik asit'], 'A'],
  ['behenic', FA(22), ['Behenic acid', 'Behenik asit'], 'Be'],
  ['lignoceric', FA(24), ['Lignoceric acid', 'Lignoserik asit'], 'Lg'],
  ['palmitoleic', FA(16, [[9, 'c']]), ['Palmitoleic acid', 'Palmitoleik asit'], 'Po'],
  ['oleic', FA(18, [[9, 'c']]), ['Oleic acid', 'Oleik asit'], 'O'],
  ['elaidic', FA(18, [[9, 't']]), ['Elaidic acid', 'Elaidik asit'], 'E'],
  ['vaccenic', FA(18, [[11, 't']]), ['Vaccenic acid', 'Vaksenik asit'], 'V'],
  ['linoleic', FA(18, [[9, 'c'], [12, 'c']]), ['Linoleic acid', 'Linoleik asit'], 'L'],
  ['alinolenic', FA(18, [[9, 'c'], [12, 'c'], [15, 'c']]), ['α-Linolenic acid', 'α-Linolenik asit'], 'Ln'],
  ['glinolenic', FA(18, [[6, 'c'], [9, 'c'], [12, 'c']]), ['γ-Linolenic acid', 'γ-Linolenik asit'], 'γLn'],
  ['arachidonic', FA(20, [[5, 'c'], [8, 'c'], [11, 'c'], [14, 'c']]), ['Arachidonic acid', 'Araşidonik asit'], 'An'],
  ['epa', FA(20, [[5, 'c'], [8, 'c'], [11, 'c'], [14, 'c'], [17, 'c']]), ['Eicosapentaenoic acid (EPA)', 'Eikozapentaenoik asit (EPA)'], 'EPA'],
  ['erucic', FA(22, [[13, 'c']]), ['Erucic acid', 'Erusik asit'], 'Er'],
  ['dha', FA(22, [[4, 'c'], [7, 'c'], [10, 'c'], [13, 'c'], [16, 'c'], [19, 'c']]), ['Docosahexaenoic acid (DHA)', 'Dokozaheksaenoik asit (DHA)'], 'DHA'],
  ['nervonic', FA(24, [[15, 'c']]), ['Nervonic acid', 'Nervonik asit'], 'Nv']
];
const commonOf = f => COMMON_FA.find(r => faKey(r[1]) === faKey(f)) || null;

// Melting points (°C) from Van den Bremt et al. 2012, OCL 19:83, Table 1 (doi:10.1051/ocl.2012.0441).
const MP = { '4:': -7.9, '6:': -3.9, '8:': 16.3, '10:': 31.3, '12:': 44.0, '14:': 54.4, '16:': 62.9, '18:': 69.6, '20:': 75.4, '22:': 80.0, '18:9c': 13.4, '18:9c,12c': -5.0, '18:9c,12c,15c': -11.0 };
const meltingPoint = f => MP[faKey(f)] ?? null;

// Systematic names
const NUM_EN = { 4: 'but', 5: 'pent', 6: 'hex', 7: 'hept', 8: 'oct', 9: 'non', 10: 'dec', 11: 'undec', 12: 'dodec', 13: 'tridec', 14: 'tetradec', 15: 'pentadec', 16: 'hexadec', 17: 'heptadec', 18: 'octadec', 19: 'nonadec', 20: 'icos', 21: 'henicos', 22: 'docos', 23: 'tricos', 24: 'tetracos' };
const NUM_TR = { 4: 'büt', 5: 'pent', 6: 'heks', 7: 'hept', 8: 'okt', 9: 'non', 10: 'dek', 11: 'undek', 12: 'dodek', 13: 'tridek', 14: 'tetradek', 15: 'pentadek', 16: 'heksadek', 17: 'heptadek', 18: 'oktadek', 19: 'nonadek', 20: 'ikos', 21: 'henikos', 22: 'dokos', 23: 'trikos', 24: 'tetrakos' };
const MULT = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta'];
const MULT_TR = ['', '', 'di', 'tri', 'tetra', 'penta', 'heksa', 'hepta'];
function systematicName(f, lang) {
  const stem = (lang === 'tr' ? NUM_TR : NUM_EN)[f.n];
  const k = f.db.length;
  const acid = lang === 'tr' ? ' asit' : ' acid';
  if (!k) return stem + (lang === 'tr' ? 'anoik' : 'anoic') + acid;
  const ez = '(' + f.db.map(([p, g]) => p + (g === 'c' ? 'Z' : 'E')).join(',') + ')-';
  const locs = f.db.map(d => d[0]).join(',');
  const mult = (lang === 'tr' ? MULT_TR : MULT)[k];
  const core = k === 1 ? `${stem}-${locs}-${lang === 'tr' ? 'enoik' : 'enoic'}` : `${stem}a-${locs}-${mult}${lang === 'tr' ? 'enoik' : 'enoic'}`;
  return ez + core + acid;
}
const shorthand = f => f.n + ':' + f.db.length + (f.db.length ? ' Δ' + f.db.map(([p, g]) => p + (g === 'c' ? 'c' : 't')).join(',') : '');
const omegaClass = f => f.db.length ? f.n - f.db.at(-1)[0] : null;
const faFormula = f => ({ C: f.n, H: 2 * f.n - 2 * f.db.length, O: 2 });
const MW = { C: 12.011, H: 1.008, O: 15.999 };
const faMW = f => { const x = faFormula(f); return x.C * MW.C + x.H * MW.H + x.O * MW.O; };
// Valid double-bond positions: between C2 and C(n-1); no two double bonds on neighbouring bonds.
function canPlace(f, p) { return p >= 2 && p <= f.n - 2 && !f.db.some(([q]) => Math.abs(q - p) === 1); }
function cycleBond(f, p) {
  const cur = f.db.find(d => d[0] === p);
  if (!cur) return canPlace(f, p) ? FA(f.n, [...f.db, [p, 'c']]) : f;
  if (cur[1] === 'c') return FA(f.n, f.db.map(d => d[0] === p ? [p, 't'] : d));
  return FA(f.n, f.db.filter(d => d[0] !== p));
}

// ---- Triacylglycerols ----
const GLYCEROL = 3 * MW.C + 8 * MW.H + 3 * MW.O, WATER = 2 * MW.H + MW.O, KOH = 56.106, I2 = 253.809;
function tag(fas) {
  const mw = GLYCEROL + fas.reduce((s, f) => s + faMW(f), 0) - 3 * WATER;
  const dbs = fas.reduce((s, f) => s + f.db.length, 0);
  const C = 3 + fas.reduce((s, f) => s + f.n, 0), H = 8 + fas.reduce((s, f) => s + faFormula(f).H, 0) - 6;
  return { mw, dbs, sv: 3 * KOH * 1000 / mw, iv: 100 * dbs * I2 / mw, formula: { C, H, O: 6 } };
}
// Codex Stan 210-1999 Table 2 (SV mg KOH/g; IV Wijs) and Table 1 (fatty acid %, ranges).
const OILS = {
  coconut: { en: 'Coconut oil', tr: 'Hindistan cevizi yağı', sv: [248, 265], iv: [6.3, 10.6], fa: { '12:0': [45.1, 53.2], '14:0': [16.8, 21.0], '16:0': [7.5, 10.2], '18:0': [2.0, 4.0], '18:1': [5.0, 10.0], '18:2': [1.0, 2.5], '18:3': [0, 0.2] } },
  palm: { en: 'Palm oil', tr: 'Palm yağı', sv: [190, 209], iv: [50.0, 55.0], fa: { '12:0': [0, 0.5], '14:0': [0.5, 2.0], '16:0': [39.3, 47.5], '18:0': [3.5, 6.0], '18:1': [36.0, 44.0], '18:2': [9.0, 12.0], '18:3': [0, 0.5] } },
  palmkernel: { en: 'Palm kernel oil', tr: 'Palm çekirdeği yağı', sv: [230, 254], iv: [14.1, 21.0] },
  soybean: { en: 'Soybean oil', tr: 'Soya yağı', sv: [189, 195], iv: [124, 139], fa: { '12:0': [0, 0.1], '14:0': [0, 0.2], '16:0': [8.0, 13.5], '18:0': [2.0, 5.4], '18:1': [17, 30], '18:2': [48.0, 59.0], '18:3': [4.5, 11.0] } },
  sunflower: { en: 'Sunflower oil', tr: 'Ayçiçek yağı', sv: [188, 194], iv: [118, 141], fa: { '12:0': [0, 0.1], '14:0': [0, 0.2], '16:0': [5.0, 7.6], '18:0': [2.7, 6.5], '18:1': [14.0, 39.4], '18:2': [48.3, 74.0], '18:3': [0, 0.3] } },
  rapeseed: { en: 'Rapeseed (canola) oil', tr: 'Kanola (kolza) yağı', sv: [182, 193], iv: [105, 126], fa: { '12:0': [0, 0], '14:0': [0, 0.2], '16:0': [2.5, 7.0], '18:0': [0.8, 3.0], '18:1': [51.0, 70.0], '18:2': [15.0, 30.0], '18:3': [5.0, 14.0] } },
  arachis: { en: 'Peanut (arachis) oil', tr: 'Yer fıstığı yağı', sv: [187, 196], iv: [86, 107] }
};

// ---- Self-assembly: packing parameter P = v / (a0 · lc), Israelachvili, Mitchell & Ninham 1976 ----
// Tanford: v = 27.4 + 26.9·m Å³, lmax = 1.5 + 1.265·m Å, m = carbons in the hydrocarbon tail (chain carbons − 1, the C=O carbon excluded).
// Illustrative simplification: each cis double bond shortens the effective chain length by 15 %.
function packing({ chains, n, db, a0 }) {
  const m = n - 1;
  const v = chains * (27.4 + 26.9 * m);
  const l = (1.5 + 1.265 * m) * (1 - 0.15 * db);
  const P = v / (a0 * l);
  const shape = P < 1 / 3 ? 'sphere' : P < 0.5 ? 'rod' : P <= 1 ? 'bilayer' : 'inverted';
  return { v, l, P, shape };
}
const SDS = { cmc: 8.2, nagg: 62 }; // mM, 25 °C; aggregation number near the CMC

// ---- Membranes: main transition temperatures (°C), Avanti Polar Lipids table (Silvius 1982; NIST LIPIDAT) ----
const PCS = {
  DLPC: { tm: -2, chains: '12:0/12:0', sat: true }, DMPC: { tm: 24, chains: '14:0/14:0', sat: true },
  DPPC: { tm: 41, chains: '16:0/16:0', sat: true }, DSPC: { tm: 55, chains: '18:0/18:0', sat: true },
  POPC: { tm: -2, chains: '16:0/18:1 Δ9c', sat: false, kinks: 1 }, DOPC: { tm: -17, chains: '18:1 Δ9c/18:1 Δ9c', sat: false, kinks: 2 },
  DEPC: { tm: 12, chains: '18:1 Δ9t/18:1 Δ9t', sat: false, kinks: 0, trans: true }, DLiPC: { tm: -57, chains: '18:2/18:2', sat: false, kinks: 4 }
};
// Illustrative two-state model: fluid fraction is a sigmoid around Tm; cholesterol broadens the transition
// and lowers its enthalpy until it disappears near 40–50 mol %.
function membraneState(tm, T, chol) {
  const w = 0.7 + 0.45 * chol;              // °C, half-width grows with cholesterol
  const f = 1 / (1 + Math.exp(-(T - tm) / w));
  const dH = Math.max(0, 1 - chol / 45);
  const cp = dH * f * (1 - f) / w;          // derivative of f, scaled by enthalpy
  // order parameter: gel 0.9, fluid 0.3; cholesterol pulls both toward liquid-ordered ~0.7
  const S0 = 0.9 * (1 - f) + 0.3 * f, pull = Math.min(chol / 40, 1);
  const S = S0 + (0.7 - S0) * pull * 0.85;
  return { f, cp, S, w, dH };
}

if (typeof module !== 'undefined') module.exports = { FA, faKey, COMMON_FA, commonOf, meltingPoint, systematicName, shorthand, omegaClass, faMW, canPlace, cycleBond, tag, OILS, packing, SDS, PCS, membraneState };
