// Character creator: boy or girl, skin tone and one of six styles (each its own hat, outfit and hair). Saved as st.look.
import {lang, setLang} from './i18n.js';
import {G} from './core.js';
import {drawChar} from './draw.js';

export const LOOK = {
  style: [['boy', 'Boy'], ['girl', 'Girl']],
  skin: ['#f5cfa8', '#e8b88a', '#c98f62', '#9a6440', '#6e4630'],
  hair: ['#5a3b2a', '#2b2a24', '#d9a45a', '#c0504d', '#e8e0cc', '#7b5cc4'],
  outfit: [
    {name: 'Teal', cap: '#2a9d8f', capD: '#1f7a6f', body: '#3c6fb8', bodyL: '#5a8ad0', scarf: '#f08a3c'},
    {name: 'Ember', cap: '#d9573a', capD: '#a9452a', body: '#3b3a48', bodyL: '#4a4858', scarf: '#ffd84a'},
    {name: 'Violet', cap: '#7b5cc4', capD: '#5d4399', body: '#f0ede2', bodyL: '#ffffff', scarf: '#46b37a'},
    {name: 'Meadow', cap: '#f2c94c', capD: '#d9a514', body: '#4f9a3c', bodyL: '#6fbf4f', scarf: '#3c6fb8'},
    {name: 'Blossom', cap: '#f49ac1', capD: '#d9709d', body: '#3d8f9e', bodyL: '#5fb3c0', scarf: '#fff8e8'},
    {name: 'Night', cap: '#2b3a5c', capD: '#1d2840', body: '#c8873a', bodyL: '#e0a85a', scarf: '#d9643f'}
  ],
  cap: [[true, 'Cap on'], [false, 'No cap']],
  // the six styles: each one is a whole outfit with its own silhouette
  kit: [
    ['explorer', 'Explorer', {head: 'beanie', cap: '#2a9d8f', capD: '#1f7a6f', body: '#3c6fb8', bodyL: '#5a8ad0', scarf: '#f08a3c', hair: '#5a3b2a', pack: true}],
    ['stargazer', 'Stargazer', {head: 'wizard', cap: '#5b3fa8', capD: '#3f2a7a', body: '#6d4fc2', bodyL: '#8a6ee0', scarf: '#ffd84a', hair: '#e8e0cc', cape: '#33235f'}],
    ['ranger', 'Ranger', {head: 'ranger', cap: '#9a6a35', capD: '#6b4220', body: '#4f7a3a', bodyL: '#6a9a4f', scarf: '#e2b13c', hair: '#a0522d'}],
    ['rebel', 'Rebel', {head: 'spiky', cap: '#ff5a4a', capD: '#c9402f', body: '#2b2a34', bodyL: '#45434f', scarf: '#ffd84a', hair: '#ff5a4a'}],
    ['sailor', 'Sailor', {head: 'sailor', cap: '#fffaf0', capD: '#24366b', body: '#f4f1e8', bodyL: '#ffffff', scarf: '#24366b', hair: '#2b2a24'}],
    ['shadow', 'Shadow', {head: 'hood', cap: '#3f5a4a', capD: '#2c4235', body: '#4b6b58', bodyL: '#5f8570', scarf: '#c9a24a', hair: '#2b2a24', cape: '#2c4235'}]
  ]
};
export const defaultLook = () => ({style: 'boy', skin: 0, kit: 'explorer'});
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c * k))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(c => f(c).toString(16).padStart(2, '0')).join(''); };
export function playerPal(look) {
  const legacy = look && look.kit === undefined && look.outfit !== undefined; // saves from before the six styles
  const l = {...defaultLook(), ...(legacy ? {kit: undefined} : {}), ...(look || {})}, skin = LOOK.skin[l.skin] || LOOK.skin[0], skinD = shade(skin, .95), long = l.style === 'girl';
  if (!legacy) { const k = (LOOK.kit.find(x => x[0] === l.kit) || LOOK.kit[0])[2]; return {pom: '#fff8e8', ...k, skin, skinD, long}; }
  const o = LOOK.outfit[l.outfit] || LOOK.outfit[0];
  return {cap: o.cap, capD: o.capD, pom: '#fff8e8', scarf: o.scarf, body: o.body, bodyL: o.bodyL, hair: LOOK.hair[l.hair] || LOOK.hair[0], skin, skinD, long, hat: l.cap ? undefined : false};
}

// ---------- the creator panel ----------
const el = document.createElement('div'); el.id = 'creator'; el.className = 'panel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Choose your look');
el.innerHTML = '<h2>Who are you?</h2><div class="crw"><canvas class="crp"></canvas><div class="cro"></div></div><button class="tb crd">That’s me!</button><small class="crh">Up/Down pick a row · Left/Right change · Enter done</small>';
document.body.appendChild(el);
const cv = el.querySelector('.crp'), opts = el.querySelector('.cro');
let cur = null;
const LOOK_ROWS = [['style', 'Character'], ['skin', 'Skin'], ['kit', 'Style']];
// Extra rows for a new game: language and difficulty (text buttons like style/cap).
const EXTRA = {lang: [['en', 'English'], ['de', 'Deutsch']], diff: [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']]};
let ROWS = LOOK_ROWS;
const TEXT_ROWS = k => k === 'style' || k === 'cap' || EXTRA[k];
const textOpts = k => EXTRA[k] || LOOK[k];
const choices = k => TEXT_ROWS(k) || k === 'kit' ? textOpts(k).map(x => x[0]) : LOOK[k].map((_, i) => i);

export const Creator = {
  get open() { return !!cur; },
  show(look, sound, title, extra) {
    cur = {look: {...defaultLook(), ...(look && look.kit === undefined ? {style: look.style || 'boy', skin: look.skin || 0} : look || {}), ...(extra ? {lang: lang(), diff: 'normal'} : {})}, row: 0, sound, t0: performance.now()};
    ROWS = extra ? [['lang', 'Language'], ...LOOK_ROWS, ['diff', 'Difficulty']] : LOOK_ROWS;
    el.querySelector('h2').textContent = title || 'Who are you?';
    el.classList.add('on'); document.body.classList.add('creatoropen'); render(); requestAnimationFrame(frame);
    return new Promise(res => { cur.res = res; });
  },
  key(a) {
    if (!cur || performance.now() - cur.t0 < 450) return;
    if (a === 'up' || a === 'down') { cur.row = (cur.row + (a === 'up' ? -1 : 1) + ROWS.length) % ROWS.length; cur.sound && cur.sound.sfx('move'); render(); }
    else if (a === 'left' || a === 'right') { const k = ROWS[cur.row][0], c = choices(k), i = c.indexOf(cur.look[k]); set(k, c[(i + (a === 'left' ? -1 : 1) + c.length) % c.length]); }
    else if (a === 'a') done();
  }
};
el.querySelector('.crd').addEventListener('click', () => done());
function set(k, v) { cur.look[k] = v; if (k === 'lang') setLang(v); cur.sound && cur.sound.sfx('select'); render(); }
function done() { if (!cur) return; const r = cur.res, l = cur.look; cur.sound && cur.sound.sfx('chime'); cur = null; el.classList.remove('on'); document.body.classList.remove('creatoropen'); r(l); }
function render() {
  opts.innerHTML = '';
  ROWS.forEach(([k, label], ri) => {
    const row = document.createElement('div'); row.className = 'crr' + (ri === cur.row ? ' sel' : '');
    const lb = document.createElement('b'); lb.textContent = label; row.appendChild(lb);
    const box = document.createElement('div'); box.className = 'crc';
    if (TEXT_ROWS(k)) for (const [v, txt] of textOpts(k)) { const b = document.createElement('button'); b.className = 'crt' + (cur.look[k] === v ? ' on' : ''); b.textContent = txt; b.addEventListener('click', () => { cur.row = ri; set(k, v); }); box.appendChild(b); }
    else if (k === 'kit') for (const [v, txt] of LOOK.kit) {
      const b = document.createElement('button'); b.className = 'crk' + (cur.look.kit === v ? ' on' : '');
      const c = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2); c.width = 60 * dpr; c.height = 72 * dpr; c.style.width = '60px'; c.style.height = '72px';
      const g = c.getContext('2d'), old = G.ctx; G.ctx = g; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.translate(30, 86); g.scale(1.15, 1.15); drawChar(0, 0, 'down', 0, false, playerPal({...cur.look, kit: v}), 0); G.ctx = old;
      const n = document.createElement('small'); n.textContent = txt; b.append(c, n);
      b.addEventListener('click', () => { cur.row = ri; set(k, v); }); box.appendChild(b);
    }
    else LOOK[k].forEach((v, i) => {
      const b = document.createElement('button'); b.className = 'crs' + (cur.look[k] === i ? ' on' : '');
      if (k === 'outfit') { b.style.background = `linear-gradient(135deg, ${v.cap} 50%, ${v.body} 50%)`; b.setAttribute('aria-label', v.name + ' outfit'); }
      else { b.style.background = v; b.setAttribute('aria-label', `${label} colour ${i + 1}`); }
      b.addEventListener('click', () => { cur.row = ri; set(k, i); }); box.appendChild(b);
    });
    row.appendChild(box); opts.appendChild(row);
  });
}
function frame(now) {
  if (!cur) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), W = 160, H = 220;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  const g = cv.getContext('2d'), t = (now - cur.t0) / 1000, faces = ['down', 'right', 'up', 'left'], face = faces[Math.floor(t / 1.4) % 4];
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  g.fillStyle = '#e9f4e2'; g.beginPath(); g.ellipse(W / 2, H - 22, 52, 14, 0, 0, Math.PI * 2); g.fill();
  const old = G.ctx; G.ctx = g; g.save(); g.translate(W / 2, H - 22); g.scale(2.7, 2.7); drawChar(0, 0, face, t * 9, true, playerPal(cur.look), t); g.restore(); G.ctx = old;
  requestAnimationFrame(frame);
}
