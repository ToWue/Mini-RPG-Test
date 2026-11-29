// Arena badges: painted emblems, plus the award ceremony shown when a leader hands one over.
export const BADGES = [
  {id: 'bloom', flag: 'badge_bloom', name: 'Bloom Badge', leader: 'Leader Fern', where: 'Greenhouse Arena, Sunpetal Meadow', enamel: ['#7fd36a', '#2f8a3c'], glow: '140,230,120'},
  {id: 'tide', flag: 'badge_tide', name: 'Tide Badge', leader: 'Captain Maris', where: 'Tidepool Arena, Saltspray Shore', enamel: ['#6fc6f0', '#1f6fb0'], glow: '110,200,255'},
  {id: 'spark', flag: 'badge_spark', name: 'Spark Badge', leader: 'Leader Volta', where: 'Spark Works Arena, Mirewood Marsh', enamel: ['#ffe46a', '#e0a010'], glow: '255,220,90'},
  {id: 'stone', flag: 'badge_stone', name: 'Stone Badge', leader: 'Leader Brann', where: 'Cinder Forge Arena, Cinder Hollow', enamel: ['#ff9a4a', '#a0471c'], glow: '255,140,60'}
];
export const badgeById = id => BADGES.find(b => b.id === id || b.flag === id);

// Outline path of each badge, centred on 0,0 with radius 1.
function shape(g, id) {
  g.beginPath();
  if (id === 'bloom') {
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 - Math.PI / 2, cx = Math.cos(a) * .52, cy = Math.sin(a) * .52; g.moveTo(cx + .5, cy); g.arc(cx, cy, .5, 0, Math.PI * 2); }
  } else if (id === 'tide') {
    g.moveTo(0, -1); g.bezierCurveTo(.35, -.55, .95, -.1, .95, .3); g.arc(0, .3, .95, 0, Math.PI); g.bezierCurveTo(-.95, -.1, -.35, -.55, 0, -1);
  } else if (id === 'spark') {
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? .66 : 1; k ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  } else {
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 - Math.PI / 2; k ? g.lineTo(Math.cos(a) * .98, Math.sin(a) * .98) : g.moveTo(Math.cos(a) * .98, Math.sin(a) * .98); }
  }
  g.closePath();
}

function emblem(g, id) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (id === 'bloom') {
    g.fillStyle = '#fff8e8'; g.beginPath(); g.moveTo(0, .42); g.bezierCurveTo(-.5, .1, -.36, -.42, 0, -.48); g.bezierCurveTo(.36, -.42, .5, .1, 0, .42); g.fill();
    g.strokeStyle = '#2f8a3c'; g.lineWidth = .07; g.beginPath(); g.moveTo(0, .38); g.lineTo(0, -.36); g.moveTo(0, .05); g.lineTo(-.16, -.1); g.moveTo(0, -.1); g.lineTo(.15, -.24); g.stroke();
  } else if (id === 'tide') {
    g.strokeStyle = '#fff8e8'; g.lineWidth = .14;
    g.beginPath(); g.moveTo(-.55, .38); g.bezierCurveTo(-.3, .1, -.05, .1, .05, .25); g.bezierCurveTo(.15, .42, .45, .3, .5, .12); g.stroke();
    g.beginPath(); g.arc(-.02, .02, .3, Math.PI * .95, Math.PI * 2.1); g.stroke();
    g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(.28, .0, .07, 0, Math.PI * 2); g.fill();
  } else if (id === 'spark') {
    g.fillStyle = '#2b3a6e'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; k ? g.lineTo(Math.cos(a) * .44, Math.sin(a) * .44) : g.moveTo(Math.cos(a) * .44, Math.sin(a) * .44); } g.closePath(); g.fill();
    g.fillStyle = '#ffe46a'; g.beginPath(); g.moveTo(.08, -.36); g.lineTo(-.18, .06); g.lineTo(-.01, .06); g.lineTo(-.08, .36); g.lineTo(.2, -.06); g.lineTo(.03, -.06); g.closePath(); g.fill();
  } else {
    g.fillStyle = '#5a3a26'; g.beginPath(); g.moveTo(-.42, .38); g.lineTo(-.3, .02); g.lineTo(.0, -.08); g.lineTo(.3, .02); g.lineTo(.42, .38); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(0, -.5); g.bezierCurveTo(.24, -.26, .2, -.05, 0, .02); g.bezierCurveTo(-.2, -.05, -.24, -.26, 0, -.5); g.fill();
    g.fillStyle = '#fff3c2'; g.beginPath(); g.moveTo(0, -.3); g.bezierCurveTo(.1, -.16, .08, -.04, 0, 0); g.bezierCurveTo(-.08, -.04, -.1, -.16, 0, -.3); g.fill();
  }
}

// Draws a badge at x,y with radius r. opts: {locked, t (seconds, moves the shine), shine (0..1 extra glint)}
export function drawBadge(g, id, x, y, r, opts = {}) {
  const b = badgeById(id), t = opts.t || 0;
  g.save(); g.translate(x, y); g.scale(r, r);
  if (opts.locked) {
    shape(g, b.id); g.fillStyle = 'rgba(120,110,95,.18)'; g.fill();
    if (b.id === 'bloom') { g.beginPath(); g.arc(0, 0, .98, 0, Math.PI * 2); }
    g.setLineDash([.12, .1]); g.lineWidth = .08; g.strokeStyle = '#b8ad96'; g.stroke(); g.setLineDash([]);
    g.restore();
    g.fillStyle = '#b8ad96'; g.font = `900 ${Math.round(r * .8)}px Nunito, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, y + r * .05);
    return;
  }
  // drop shadow and dark outline
  g.save(); g.translate(.06, .1); shape(g, b.id); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill(); g.restore();
  shape(g, b.id); g.lineWidth = .16; g.strokeStyle = '#2b2a24'; g.stroke();
  // gold rim
  const gold = g.createLinearGradient(-1, -1, 1, 1); gold.addColorStop(0, '#fff2b0'); gold.addColorStop(.35, '#f2c94c'); gold.addColorStop(.7, '#b8860b'); gold.addColorStop(1, '#ffe48a');
  g.fillStyle = gold; shape(g, b.id); g.fill();
  // enamel inset
  g.save(); g.scale(.78, .78); shape(g, b.id); g.restore();
  const en = g.createRadialGradient(-.25, -.35, .05, 0, 0, 1); en.addColorStop(0, b.enamel[0]); en.addColorStop(1, b.enamel[1]);
  g.fillStyle = en; g.fill();
  g.save(); g.clip();
  emblem(g, b.id);
  // moving shine band
  const sx = ((t * .45) % 1.6) * 3 - 1.8;
  g.globalCompositeOperation = 'lighter';
  const sh = g.createLinearGradient(sx - .3, -1, sx + .3, 1); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, `rgba(255,255,255,${.35 + (opts.shine || 0) * .4})`); sh.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sh; g.fillRect(-1.2, -1.2, 2.4, 2.4);
  g.restore();
  // top highlight
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-.3, -.5, .25, .1, -.5, 0, Math.PI * 2); g.fill();
  g.restore();
}

// ---------- award ceremony ----------
const el = (() => {
  const d = document.createElement('div'); d.id = 'badgeFx'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-live', 'assertive');
  d.innerHTML = '<canvas></canvas><div class="bfx"><small class="bfk">New badge!</small><h2></h2><p class="bfl"></p><p class="bfn"></p><span class="bfc">Tap to continue</span></div>';
  document.body.appendChild(d); return d;
})();
const cv = el.querySelector('canvas');
let cur = null;
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const BadgeFx = {
  get open() { return !!cur; },
  show(id, flags, sound) {
    const b = badgeById(id);
    el.querySelector('h2').textContent = b.name;
    el.querySelector('.bfl').textContent = `from ${b.leader}`;
    const n = BADGES.filter(x => flags[x.flag]).length;
    el.querySelector('.bfn').textContent = n === 4 ? 'All 4 badges! Keeper Marla is waiting.' : `${n} of 4 badges`;
    el.classList.add('on'); el.classList.remove('ready'); document.body.classList.add('badgefx');
    if (sound) { sound.sfx('victory'); setTimeout(() => sound.sfx('evolve'), 650); }
    return new Promise(res => {
      cur = {b, flags, t0: performance.now(), res, sparks: []};
      setTimeout(() => { if (cur) { cur.ready = true; el.classList.add('ready'); } }, 1500);
      requestAnimationFrame(frame);
    });
  },
  key(a) { if (cur && cur.ready && (a === 'a' || a === 'b')) close(); }
};
el.addEventListener('pointerdown', () => { if (cur && cur.ready) close(); });
function close() { const r = cur.res; cur = null; el.classList.remove('on', 'ready'); document.body.classList.remove('badgefx'); r(); }

function frame(now) {
  if (!cur) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  const g = cv.getContext('2d'), t = (now - cur.t0) / 1000, b = cur.b;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const cx = W / 2, cy = H * .33, R = Math.min(W, H * .9) * .16;
  // dim backdrop with a coloured spotlight
  g.fillStyle = `rgba(16,18,28,${Math.min(.78, t * 2)})`; g.fillRect(0, 0, W, H);
  const sp = g.createRadialGradient(cx, cy, 0, cx, cy, R * 4); sp.addColorStop(0, `rgba(${b.glow},${Math.min(.45, t)})`); sp.addColorStop(1, `rgba(${b.glow},0)`);
  g.fillStyle = sp; g.fillRect(0, 0, W, H);
  // rotating rays
  const ra = Math.min(1, Math.max(0, (t - .3) * 2));
  if (ra > 0) {
    g.save(); g.translate(cx, cy); g.rotate(REDUCED ? 0 : t * .35); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 14; k++) { g.rotate(Math.PI * 2 / 14); g.fillStyle = `rgba(${b.glow},${.12 * ra})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-R * .35, -R * 3.4); g.lineTo(R * .35, -R * 3.4); g.closePath(); g.fill(); }
    g.restore();
  }
  // badge flies in, spins and settles with a bounce
  const k = Math.min(1, t / .9), ease = 1 - Math.pow(1 - k, 3), bounce = k < 1 ? 0 : Math.sin(Math.min(1, (t - .9) / .35) * Math.PI) * .08;
  const scale = (REDUCED ? 1 : .2 + .8 * ease) * (1 + bounce), spin = REDUCED ? 1 : Math.cos((1 - ease) * Math.PI * 3);
  const yIn = REDUCED ? 0 : (1 - ease) * H * .35, bob = t > 1.2 && !REDUCED ? Math.sin(t * 2) * 4 : 0;
  g.save(); g.translate(cx, cy + yIn + bob); g.scale(Math.max(.05, Math.abs(spin)), 1);
  g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.8); gl.addColorStop(0, `rgba(${b.glow},.55)`); gl.addColorStop(1, `rgba(${b.glow},0)`); g.fillStyle = gl; g.fillRect(-R * 2, -R * 2, R * 4, R * 4); g.globalCompositeOperation = 'source-over';
  drawBadge(g, b.id, 0, 0, R * scale, {t, shine: t > .9 && t < 1.4 ? 1 : 0});
  g.restore();
  // sparkle burst on landing, then a gentle twinkle
  if (t > .9 && !cur.burst) { cur.burst = true; for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260; cur.sparks.push({x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: .8 + Math.random() * .6}); } }
  if (t > 1.2 && Math.random() < .25) { const a = Math.random() * Math.PI * 2, d = R * (1 + Math.random() * .6); cur.sparks.push({x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: 0, vy: -20, life: 0, max: .9}); }
  g.globalCompositeOperation = 'lighter';
  for (let i = cur.sparks.length - 1; i >= 0; i--) {
    const s = cur.sparks[i]; s.life += 1 / 60; if (s.life > s.max) { cur.sparks.splice(i, 1); continue; }
    s.x += s.vx / 60; s.y += s.vy / 60; s.vx *= .96; s.vy = s.vy * .96 + 2;
    const a = 1 - s.life / s.max, z = 3 + 3 * a; g.fillStyle = `rgba(255,240,180,${a})`;
    g.beginPath(); g.moveTo(s.x, s.y - z); g.lineTo(s.x + z * .3, s.y); g.lineTo(s.x, s.y + z); g.lineTo(s.x - z * .3, s.y); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(s.x - z, s.y); g.lineTo(s.x, s.y + z * .3); g.lineTo(s.x + z, s.y); g.lineTo(s.x, s.y - z * .3); g.closePath(); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  // badge case: all four slots, the new one pops in
  const sr = Math.min(30, W / 14), gap = sr * 2.7, sy = H * .88, x0 = cx - gap * 1.5;
  BADGES.forEach((x, i) => {
    const got = !!cur.flags[x.flag], isNew = x.id === b.id, pop = isNew ? Math.min(1, Math.max(0, (t - 1.1) / .3)) : 1;
    g.fillStyle = 'rgba(255,248,232,.12)'; g.beginPath(); g.arc(x0 + i * gap, sy, sr * 1.15, 0, Math.PI * 2); g.fill();
    if (got && pop > 0) drawBadge(g, x.id, x0 + i * gap, sy, sr * (isNew ? .6 + .4 * pop + Math.sin(pop * Math.PI) * .25 : 1), {t: t + i});
    else drawBadge(g, x.id, x0 + i * gap, sy, sr, {locked: true});
  });
  requestAnimationFrame(frame);
}
