// Language support: English (source text) and German.
// German text lives in i18n_de.js as an English -> German dictionary plus patterns for text built at runtime.
// The game keeps writing English; this module translates at the edges:
//  - data tables (moves, items, maps, scripts...) are swapped in place, and swapped back for English
//  - dialog / battle text goes through t()
//  - everything else that lands in the page or on a canvas is caught by a DOM observer and a fillText hook.
import {DE, DE_PATTERNS} from './i18n_de.js';

const KEY = 'lumen-lang';
let LANG = 'en';
try { LANG = localStorage.getItem(KEY) || (/^de\b/i.test((globalThis.navigator && navigator.language) || '') ? 'de' : 'en'); } catch (e) { LANG = 'en'; }
if (LANG !== 'de') LANG = 'en';

// German -> English for switching back; skip German words that are also English keys ("Normal", "Wind", "Team"...)
const REV = {}; for (const k in DE) if (DE[k] !== k && DE[DE[k]] === undefined) REV[DE[k]] = k;
const cache = new Map();
export const missing = new Set();
const letters = /[A-Za-z]{2}/;

export const lang = () => LANG;

function nameDE(s) {
  let m = s.match(/^Wild (.+)$/); if (m) return m[1] + ' (wild)';
  m = s.match(/^The foe’s (.+)$/); if (m) return m[1] + ' (Gegner)';
  m = s.match(/^(.+)'s ([^\s']+)$/); if (m) return `${m[2]} von ${tr(m[1])}`;
  return s;
}

function tr(s) {
  if (LANG === 'en' || typeof s !== 'string' || !s || !letters.test(s)) return s;
  if (DE[s] !== undefined) return DE[s];
  const c = cache.get(s); if (c !== undefined) return c;
  let out = null;
  // keep leading/trailing spaces of fragments
  const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], core = s.trim();
  if (core !== s && DE[core] !== undefined) out = lead + DE[core] + trail;
  if (out === null) for (const [rx, fn] of DE_PATTERNS) { const m = core.match(rx); if (m) { out = lead + fn(m, tr, nameDE) + trail; break; } }
  if (out === null) { out = s; if (globalThis.__i18nDebug && !REV[s]) missing.add(s); }
  if (cache.size > 4000) cache.clear();
  cache.set(s, out);
  return out;
}
export const t = tr;

// ---------- data tables ----------
const SKIP = new Set(['id', 'sp', 'species', 'type', 'flag', 'set', 'need', 'map', 'script', 'pal', 'to', 'give', 'item', 'badge', 'style', 'kind', 'theme', 'legend', 'music', 'icon', 'cls']);
const swaps = [];
let tables = [];
function walk(o, seen) {
  if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (typeof v === 'string') { if (!SKIP.has(k) && DE[v] !== undefined) swaps.push([o, k, v]); }
    else if (v && typeof v === 'object') walk(v, seen);
  }
}
export function registerTables(list) {
  tables = list; swaps.length = 0; const seen = new Set();
  for (const o of list) walk(o, seen);
  applyTables();
}
function applyTables() { for (const [o, k, en] of swaps) o[k] = LANG === 'de' ? DE[en] : en; }

// ---------- page text ----------
const ATTRS = ['placeholder', 'aria-label', 'title'];
const skipEl = el => el && el.closest && el.closest('[data-noi18n]');
function fixText(node) {
  const v = node.nodeValue; if (!v || !letters.test(v)) return;
  if (skipEl(node.parentElement)) return;
  if (LANG === 'de') { const n = tr(v); if (n !== v) node.nodeValue = n; }
  else { const c = v.trim(), en = REV[c]; if (en !== undefined) node.nodeValue = v.replace(c, en); }
}
function fixEl(el) {
  if (el.nodeType === 3) { fixText(el); return; }
  if (el.nodeType !== 1 || skipEl(el)) return;
  for (const a of ATTRS) if (el.hasAttribute(a)) {
    const v = el.getAttribute(a), key = 'data-en-' + a;
    if (!el.hasAttribute(key) || (el.getAttribute(key) !== v && REV[v] === undefined && tr(el.getAttribute(key)) !== v)) el.setAttribute(key, v);
    const en = el.getAttribute(key), want = LANG === 'de' ? tr(en) : en;
    if (v !== want) el.setAttribute(a, want);
  }
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) fixText(n);
}
let obs = null;
export function startDom() {
  fixEl(document.body);
  obs = new MutationObserver(list => {
    for (const r of list) {
      if (r.type === 'childList') r.addedNodes.forEach(fixEl);
      else if (r.type === 'attributes') fixEl(r.target);
    }
  });
  obs.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ATTRS});
  // canvas text
  const P = CanvasRenderingContext2D.prototype, f = P.fillText, s = P.strokeText;
  P.fillText = function (txt, ...a) { return f.call(this, LANG === 'de' ? tr(txt) : txt, ...a); };
  P.strokeText = function (txt, ...a) { return s.call(this, LANG === 'de' ? tr(txt) : txt, ...a); };
  const mt = P.measureText; P.measureText = function (txt) { return mt.call(this, LANG === 'de' ? tr(txt) : txt); };
  document.documentElement.lang = LANG;
}

export function setLang(l) {
  LANG = l === 'de' ? 'de' : 'en';
  try { localStorage.setItem(KEY, LANG); } catch (e) {}
  cache.clear(); applyTables();
  if (typeof document === 'undefined') return;
  document.documentElement.lang = LANG;
  if (obs) fixEl(document.body);
  document.dispatchEvent(new Event('langchange'));
}
