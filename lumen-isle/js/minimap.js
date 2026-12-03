// Mini map: a small live map of the current area in the top right corner.
// Tap it (or press N) for a big view that also names every exit.
import {MAPS} from './data.js';
import {Sound} from './audio.js';
import {fsFlag} from './field.js';

const $ = id => document.getElementById(id);
const el = {wrap: $('mini'), cv: $('miniCv'), big: $('bigmap'), bcv: $('bigCv'), name: $('bigName'), sub: $('bigSub')};
// NPC id -> flag that is set once you have beaten them (their dot turns from orange to cream)
const TRAINER_FLAG = {selene: 'beat_selene', nico2: 'beat_nico', bram: 'beat_bram', nico3: 'beat_nico2', tove: 'beat_tove', marla: 'beat_marla',
  poppy: 'beat_poppy', jo: 'beat_jo', wade: 'beat_wade', ruby: 'beat_ruby', sol: 'beat_sol', nico_r: 'beat_nico_final', fern: 'beat_fern', rosa: 'beat_rosa', theo: 'beat_theo', maris: 'beat_maris', nia: 'beat_nia', bo: 'beat_bo', volta: 'beat_volta', ned: 'beat_ned', pia: 'beat_pia', brann: 'beat_brann', ola: 'beat_ola', gus: 'beat_gus'};
const PX = 8; // resolution of the cached tile image, per tile
let base = {key: '', img: null}, last = 0, state = null, view = 'area';
// Island overview: where each outdoor area sits (column, row). Indoor maps belong to the area around them.
const ISLAND = {ridge: [0, 0], meadow: [0, 1], grove: [1, 1], hollow: [2, 1], village: [0, 2], route: [1, 2], cliffs: [2, 2], shore: [0, 3], marsh: [1, 3]};
export const PARENT = {runehall: 'village', garden: 'village', petalhollow: 'meadow', tidehollow: 'shore', frosthollow: 'ridge', home: 'village', nicohouse: 'village', lighthouse: 'cliffs', greenhouse: 'meadow', tidepool: 'shore', sparkworks: 'marsh', forge: 'hollow', grotto: 'shore', ruins: 'ridge', burrow: 'marsh', magma: 'hollow', sanctum: 'ridge', deep: 'village', crystal: 'village'};
const THEME_COL = {meadow: '#9ad66e', beach: '#f0dca8', marsh: '#7f9e5e', ash: '#9a877a', alpine: '#e4edf1'};
const levels = id => { const e = MAPS[id].encounters; if (!e) return 'No wild creatures'; return 'Lv ' + Math.min(...e.map(x => x[1])) + '\u2013' + Math.max(...e.map(x => x[2])); };

function tileColor(map, c) {
  const th = map.theme || {}, out = map.kind === 'outdoor';
  if (!out) return {'X': '#7f7a70', '~': (map.def.pool || ['#5cc0d6'])[0], '#': '#3a2a22', w: '#8fc4e0', F: '#e2683c', Q: '#ffd84a', R: '#b94e48', m: '#5e7f33', z: '#b8ad98', k: '#7a5232', B: '#d8c8e8', t: '#9a6a3f', c: '#9a6a3f', p: '#4f9a3c', K: '#7a6a5a', l: '#f2c94c'}[c] || '#c8905c';
  switch (c) {
    case 'T': return (th.trees && th.trees[0][0]) || '#2c6f30';
    case '~': return th.lava ? '#f07a34' : th.water ? th.water[0] : map.def.sea ? '#3f9fc9' : '#5cc0d6';
    case 'b': return '#b9864f';
    case '=': return (th.path && th.path[0]) || '#ecd39c';
    case 'g': return (th.grass && th.grass[0]) || '#358232';
    case 'r': case 'x': case 'o': return '#8f8a80';
    case 'f': return '#b9864f';
    case 'S': return '#7a5232';
    case 'L': return '#ffd84a';
    case 'u': return '#6edcff';
    case 'C': return '#c08a3c';
    case 'G': return '#7fd3c3';
    case 'Y': return '#9a958a';
    case 'H': return '#a7a296';
    default: return map.def.dark ? '#4f8a4a' : th.ground || '#7cc35a';
  }
}

function buildBase(map, cleared) {
  const g = document.createElement('canvas'); g.width = map.W * PX; g.height = map.H * PX;
  const x = g.getContext('2d');
  for (let ty = 0; ty < map.H; ty++) for (let tx = 0; tx < map.W; tx++) {
    let c = map.at(tx, ty);
    if (c === 'r' && cleared) c = '=';
    x.fillStyle = tileColor(map, c); x.fillRect(tx * PX, ty * PX, PX, PX);
    if (c === 'T') { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(tx * PX, ty * PX + PX - 2, PX, 2); }
    if (c === ',') { x.fillStyle = '#f49ac1'; x.fillRect(tx * PX + 2, ty * PX + 2, 2, 2); x.fillStyle = '#fff6e0'; x.fillRect(tx * PX + 5, ty * PX + 5, 2, 2); }
  }
  for (const h of map.houses) {
    if (h.temple) { x.fillStyle = '#e8dfc8'; x.fillRect(h.x * PX, h.y * PX, h.w * PX, h.h * PX); x.fillStyle = '#d9a514'; x.fillRect(h.x * PX, h.y * PX, h.w * PX, 2); x.fillStyle = '#b8323e'; x.fillRect(h.door * PX + 1, (h.y + h.h - 1) * PX, PX - 2, PX); continue; }
    if (h.portal) { x.fillStyle = '#8f99a6'; x.fillRect(h.x * PX, h.y * PX, h.w * PX, h.h * PX); x.fillStyle = '#7ad8ff'; x.fillRect(h.door * PX, h.y * PX + 1, PX, h.h * PX - 1); continue; }
    if (h.cave || h.ruin) { x.fillStyle = h.ruin ? '#87919c' : h.rift === 'moss' ? '#66705a' : h.rift === 'lava' ? '#55453f' : '#a3845f'; x.fillRect(h.x * PX, h.y * PX, h.w * PX, h.h * PX); x.fillStyle = '#1a1620'; x.fillRect(h.door * PX + 1, h.y * PX + 2, PX - 2, h.h * PX - 2); x.fillStyle = h.ruin ? '#c4b4ff' : h.rift === 'lava' ? '#ff8c3c' : h.rift === 'moss' ? '#8ce6a0' : '#78e6d6'; x.fillRect(h.door * PX + PX / 2 - 1, h.y * PX + 4, 2, h.h * PX - 6); continue; }
    x.fillStyle = h.tower ? '#fff8e8' : h.roof || '#d9643f'; x.fillRect(h.x * PX, h.y * PX, h.w * PX, h.h * PX);
    x.fillStyle = h.tower ? '#d9643f' : 'rgba(0,0,0,.2)'; x.fillRect(h.x * PX, h.y * PX + (h.h - 1) * PX, h.w * PX, PX * .5);
    if (h.to) { x.fillStyle = '#5a3d27'; x.fillRect(h.door * PX + 2, (h.y + h.h - 1) * PX + 2, PX - 4, PX - 2); }
  }
  return g;
}

// Which way an exit points: off the map edge, or into a house.
function exits(map, flag) {
  const out = [];
  for (const w of map.warps) {
    const dir = w.y === 0 ? 'up' : w.y === map.H - 1 ? 'down' : w.x === 0 ? 'left' : w.x === map.W - 1 ? 'right' : 'up';
    out.push({x: w.x, y: w.y, dir, name: MAPS[w.to].name, closed: !!(w.need && !flag(w.need))});
  }
  for (const h of map.houses) if (h.to) out.push({x: h.door, y: h.y + h.h - 1, dir: 'door', name: MAPS[h.to].name});
  for (const h of map.holes || []) if (flag(fsFlag(map.id, h.x, h.y))) out.push({x: h.x, y: h.y, dir: 'door', name: MAPS[h.to].name});
  if (map.def.exit) out.push({door: true, ...(() => { for (let y = 0; y < map.H; y++) for (let x = 0; x < map.W; x++) if (map.at(x, y) === 'm') return {x, y}; return {x: 0, y: 0}; })(), dir: 'down', name: MAPS[map.def.exit.map].name});
  return out;
}

function arrow(g, cx, cy, r, dir, col) {
  const a = {up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0}[dir] ?? -Math.PI / 2;
  g.save(); g.translate(cx, cy); g.rotate(a);
  g.fillStyle = col; g.strokeStyle = '#2b2a24'; g.lineWidth = Math.max(1, r * .28);
  g.beginPath(); g.moveTo(r, 0); g.lineTo(-r * .7, -r * .8); g.lineTo(-r * .7, r * .8); g.closePath(); g.fill(); g.stroke(); g.restore();
}

function paint(cv, s, st, big, t) {
  const {map} = st, dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(map.W * s), H = Math.round(map.H * s);
  if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, W, H); g.drawImage(base.img, 0, 0, W, H);
  for (const gt of map.gates || []) if (st.flag(gt.flag)) { g.fillStyle = (map.theme && map.theme.path ? map.theme.path[0] : '#ecd39c'); g.fillRect(gt.x * s, gt.y * s, s, s); }
  const fog = map.def.fog && st.fog && st.fog[map.id];
  for (const o of map.obstacles || []) {
    if (map.def.fog && !(fog && fog[o.y * map.W + o.x] === '1')) continue;
    const done = st.flag(o.flag), hole = (map.holes || []).some(h => h.x === o.x && h.y === o.y);
    if (!done) { g.fillStyle = o.c === 'v' ? '#2f5a2a' : o.c === 'q' ? '#6e6962' : '#0e0c14'; g.fillRect(Math.floor(o.x * s), Math.floor(o.y * s), Math.ceil(s), Math.ceil(s)); }
    else if (hole) { g.fillStyle = '#1a1210'; g.beginPath(); g.arc((o.x + .5) * s, (o.y + .5) * s, Math.max(2, s * .38), 0, Math.PI * 2); g.fill(); }
    else if (o.c === 'n') { g.fillStyle = '#ffb04a'; g.beginPath(); g.arc((o.x + .5) * s, (o.y + .5) * s, Math.max(1.5, s * .22), 0, Math.PI * 2); g.fill(); }
  }
  if (map.def.fog) { g.fillStyle = '#1e1b18'; for (let y = 0; y < map.H; y++) for (let x = 0; x < map.W; x++) if (!fog || fog[y * map.W + x] !== '1') g.fillRect(Math.floor(x * s), Math.floor(y * s), Math.ceil(s), Math.ceil(s)); }
  const dot = (tx, ty, r, fill, ring = '#2b2a24') => { g.beginPath(); g.arc((tx + .5) * s, (ty + .5) * s, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); g.lineWidth = Math.max(1, r * .35); g.strokeStyle = ring; g.stroke(); };
  const r = Math.max(2.2, s * .42);
  for (const e of exits(map, st.flag)) {
    if (e.dir === 'door') continue;
    arrow(g, (e.x + .5) * s, (e.y + .5) * s, Math.max(3, s * .55), e.dir, e.closed ? '#a39b90' : '#fff8e8');
  }
  const seenT = (x, y) => !map.def.fog || (fog && fog[y * map.W + x] === '1');
  for (const c of map.chests) if (!st.flag(c.flag) && seenT(c.x, c.y)) { g.fillStyle = '#ffd84a'; g.strokeStyle = '#2b2a24'; g.lineWidth = 1; const z = Math.max(3, s * .6); g.fillRect((c.x + .5) * s - z / 2, (c.y + .5) * s - z / 2, z, z); g.strokeRect((c.x + .5) * s - z / 2, (c.y + .5) * s - z / 2, z, z); }
  for (const i of st.items.filter(i => seenT(i.x, i.y))) {
    const cx = (i.x + .5) * s, cy = (i.y + .5) * s, z = Math.max(2.6, s * .4) * (1 + .15 * Math.sin(t * 5 + i.x));
    g.fillStyle = '#ffd84a'; g.strokeStyle = '#2b2a24'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(cx, cy - z); g.lineTo(cx + z, cy); g.lineTo(cx, cy + z); g.lineTo(cx - z, cy); g.closePath(); g.fill(); g.stroke();
  }
  for (const m of st.marks || []) {
    const cx = (m.x + .5) * s, cy = (m.y + .5) * s, z = Math.max(3.5, s * .6);
    if (m.k === 'x') { g.strokeStyle = '#2b2a24'; g.lineWidth = Math.max(3, s * .35); g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - z, cy - z); g.lineTo(cx + z, cy + z); g.moveTo(cx + z, cy - z); g.lineTo(cx - z, cy + z); g.stroke(); g.strokeStyle = '#e2402e'; g.lineWidth = Math.max(1.8, s * .2); g.stroke(); }
    else { const R2 = z * (1 + .25 * Math.sin(t * 6)); g.fillStyle = 'rgba(255,226,150,.45)'; g.beginPath(); g.arc(cx, cy, R2 * 1.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(cx, cy, R2 * .6, 0, Math.PI * 2); g.fill(); }
  }
  for (const n of st.npcs) {
    if (n.script === 'wren' || n.script === 'pim') { const R2 = Math.max(4, s * .7); g.fillStyle = '#ffd84a'; g.strokeStyle = '#2b2a24'; g.lineWidth = Math.max(1, s * .15); g.beginPath(); g.rect((n.x + .5) * s - R2, (n.y + .5) * s - R2, R2 * 2, R2 * 2); g.fill(); g.stroke(); g.fillStyle = '#2b2a24'; g.font = `900 ${Math.round(R2 * 1.5)}px Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', (n.x + .5) * s, (n.y + .55) * s); continue; }
    const fl = TRAINER_FLAG[n.id], fresh = fl && !st.flag(fl);
    dot(n.x, n.y, r * (fresh ? 1 : .8), fresh ? '#e2683c' : '#fff8e8');
  }
  const pr = r * 1.25, pulse = (t * 1.2) % 1;
  if (st.goal) {
    const gx = (st.goal.x + .5) * s, gy = (st.goal.y + .5) * s, R = Math.max(5, s * (big ? 1.1 : .95)) * (1 + .12 * Math.sin(t * 5));
    g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R * .45 : R; g.lineTo(gx + Math.cos(a) * q, gy + Math.sin(a) * q); } g.closePath();
    g.fillStyle = '#ffd84a'; g.fill(); g.strokeStyle = '#2b2a24'; g.lineWidth = Math.max(1, s * .15); g.stroke();
  }
  g.beginPath(); g.arc((st.px + .5) * s, (st.py + .5) * s, pr + pulse * pr * 2, 0, Math.PI * 2); g.strokeStyle = `rgba(42,157,143,${1 - pulse})`; g.lineWidth = 2; g.stroke();
  dot(st.px, st.py, pr, '#2a9d8f', '#fff8e8');
  if (big) {
    g.font = `900 ${Math.max(11, Math.min(15, s * .7))}px Nunito, system-ui, sans-serif`; g.textBaseline = 'middle';
    for (const e of exits(map, st.flag)) {
      const label = e.name + (e.closed ? ' (closed)' : ''), w = g.measureText(label).width + 12, h = Math.max(18, s * .9);
      let x = (e.x + .5) * s, y = (e.y + .5) * s;
      if (e.dir === 'up') y += s * 1.3; else if (e.dir === 'down') y -= s * 1.3; else if (e.dir === 'left') x += s * .8 + w / 2; else if (e.dir === 'right') x -= s * .8 + w / 2; else y -= s * 1.1;
      x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)); y = Math.max(h / 2 + 2, Math.min(H - h / 2 - 2, y));
      g.fillStyle = 'rgba(43,42,36,.82)'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill();
      g.fillStyle = e.closed ? '#c9c0b0' : '#fff8e8'; g.textAlign = 'center'; g.fillText(label, x, y + 1);
    }
  }
}

function paintIsland(cv, st, t) {
  const cw = 168, ch = 74, gx = 34, gy = 30, pad = 26, W0 = pad * 2 + cw * 3 + gx * 2, H0 = pad * 2 + ch * 4 + gy * 3;
  const k = Math.min(1.25, (innerWidth - 40) / W0, (innerHeight - 170) / H0), W = Math.round(W0 * k), H = Math.round(H0 * k), dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  const g = cv.getContext('2d'); g.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
  const here = PARENT[st.map.id] || st.map.id, seen = id => id === here || !!(st.visited || {})[id];
  const box = id => { const [c, r] = ISLAND[id]; return {x: pad + c * (cw + gx), y: pad + r * (ch + gy)}; };
  g.fillStyle = '#5cc0d6'; g.fillRect(0, 0, W0, H0);
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const x = (i * 97 + t * 8) % W0, y = (i * 53) % H0; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y); g.stroke(); }
  g.fillStyle = '#f0dca8'; g.beginPath(); g.roundRect(8, 8, W0 - 16, H0 - 16, 40); g.fill();
  g.fillStyle = '#8fcf6a'; g.beginPath(); g.roundRect(16, 16, W0 - 32, H0 - 32, 34); g.fill();
  const done = new Set();
  for (const id of Object.keys(ISLAND)) for (const w of MAPS[id].warps || []) {
    if (!ISLAND[w.to]) continue;
    const key = [id, w.to].sort().join('-'); if (done.has(key)) continue; done.add(key);
    const a = box(id), b = box(w.to), lock = w.need && !st.flag(w.need);
    g.strokeStyle = lock ? '#8a8378' : '#e9c98a'; g.lineWidth = 12; g.setLineDash(lock ? [6, 8] : []); g.lineCap = 'round';
    g.beginPath(); g.moveTo(a.x + cw / 2, a.y + ch / 2); g.lineTo(b.x + cw / 2, b.y + ch / 2); g.stroke(); g.setLineDash([]);
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const id of Object.keys(ISLAND)) {
    const {x, y} = box(id), d = MAPS[id], vis = seen(id), cur = id === here;
    g.fillStyle = vis ? (d.dark ? '#4f8a4a' : THEME_COL[d.theme] || '#7cc35a') : '#c9c0b0';
    g.strokeStyle = cur ? '#2a9d8f' : '#2b2a24'; g.lineWidth = cur ? 5 : 3;
    g.beginPath(); g.roundRect(x, y, cw, ch, 14); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,248,232,.92)'; g.beginPath(); g.roundRect(x + 8, y + 8, cw - 16, 30, 9); g.fill();
    g.fillStyle = '#2b2a24'; g.font = '900 15px Nunito, system-ui, sans-serif'; g.fillStyle = vis ? '#2b2a24' : '#8a8378'; g.fillText(d.name, x + cw / 2, y + 24);
    g.font = '800 12px Nunito, system-ui, sans-serif'; g.fillStyle = !vis ? '#4a463c' : d.dark || d.theme === 'ash' || d.theme === 'marsh' ? '#fff8e8' : '#2b2a24';
    const left = vis ? (d.npcs || []).filter(n => TRAINER_FLAG[n.id] && !st.flag(TRAINER_FLAG[n.id])).length : 0;
    g.fillText(vis ? levels(id) + (id === 'cliffs' ? ' \u00b7 Lighthouse' : '') : 'Not visited yet', x + cw / 2, y + 52);
    if (left) { g.fillStyle = '#e2683c'; g.beginPath(); g.arc(x + cw - 10, y + 10, 11, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2b2a24'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff8e8'; g.font = '900 13px Nunito, system-ui, sans-serif'; g.fillText(String(left), x + cw - 10, y + 11); }
    if (st.goalMap && (PARENT[st.goalMap] || st.goalMap) === id) {
      const R = 13 * (1 + .1 * Math.sin(t * 5)), sx = x + cw - 18, sy = y + ch - 16;
      g.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr2 = q % 2 ? R * .45 : R; g.lineTo(sx + Math.cos(a) * rr2, sy + Math.sin(a) * rr2); } g.closePath();
      g.fillStyle = '#ffd84a'; g.fill(); g.strokeStyle = '#2b2a24'; g.lineWidth = 2.5; g.stroke();
    }
    if (cur) {
      const p = (t * 1.2) % 1; g.strokeStyle = `rgba(42,157,143,${1 - p})`; g.lineWidth = 3; g.beginPath(); g.arc(x + 16, y + ch - 14, 7 + p * 12, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#2a9d8f'; g.strokeStyle = '#fff8e8'; g.lineWidth = 2.5; g.beginPath(); g.arc(x + 16, y + ch - 14, 7, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  }
}

export const Minimap = {
  get open() { return open; },
  // Called every frame with the live state; draws at about 15 fps.
  draw(st, show, t) {
    state = st;
    const on = show && Sound.settings.minimap !== false;
    el.wrap.classList.toggle('on', on);
    if (!on && !open) return;
    const key = st.map.id + (st.cleared ? '+' : '');
    if (base.key !== key) { base = {key, img: buildBase(st.map, st.cleared)}; last = 0; }
    if (t - last < .066 && !open) return;
    last = t;
    if (on) { const s = Math.min(150 / st.map.W, 108 / st.map.H, 7); paint(el.cv, s, st, false, t); }
    if (open) {
      if (view === 'island') paintIsland(el.bcv, st, t);
      else { const vw = innerWidth - 40, vh = innerHeight - 190, s = Math.min(vw / st.map.W, vh / st.map.H, 26); paint(el.bcv, s, st, true, t); }
    }
  },
  toggle() {
    if (!state) return;
    open = !open; Sound.sfx(open ? 'select' : 'back');
    el.big.classList.toggle('on', open);
    if (open) Minimap.setView('area');
  },
  setView(v) {
    view = v; last = 0;
    el.name.textContent = v === 'island' ? 'Lumen Isle' : state.map.name;
    el.sub.textContent = v === 'island' ? 'Numbers show trainers left to beat' : state.map.kind === 'outdoor' ? 'Lumen Isle' : '';
    for (const b of document.querySelectorAll('.bmtabs button')) b.classList.toggle('sel', b.dataset.v === v);
    document.querySelector('.bmlegend').style.display = v === 'island' ? 'none' : '';
  },
  key(a) {
    if (!open) return;
    if (a === 'left' || a === 'right') { Sound.sfx('move'); Minimap.setView(view === 'area' ? 'island' : 'area'); }
    else if (['a', 'b', 'menu', 'map'].includes(a)) Minimap.toggle();
  }
};
for (const b of document.querySelectorAll('.bmtabs button')) b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sound.sfx('select'); Minimap.setView(b.dataset.v); });
el.wrap.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Minimap.toggle(); });
el.big.addEventListener('pointerdown', e => { e.preventDefault(); if (open) Minimap.toggle(); });
