// The shop: a panel of item cards with painted icons, prices, a quantity stepper and a Buy button.
import {SHOP, ITEMS} from './data.js';

// ---------- item icons ----------
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const CHARM = {cinder_charm: '#e2683c', seaglass_charm: '#3a87c2', petal_charm: '#4f9a3c', storm_charm: '#d9a514', granite_charm: '#8a6a44', feather_charm: '#5fb3a6', star_charm: '#b48cff'};
export function drawItemIcon(g, id, s) {
  g.save(); g.scale(s / 48, s / 48); g.lineJoin = 'round'; g.lineCap = 'round';
  const out = () => { g.lineWidth = 2.5; g.strokeStyle = '#2b2a24'; g.stroke(); };
  if (id.endsWith('berry') && id !== 'honey_berry') {
    const col = {berry: '#d9435a', super_berry: '#8a3cc0', golden_berry: '#f2c94c'}[id];
    g.beginPath(); g.arc(24, 28, 13, 0, Math.PI * 2); g.fillStyle = col; g.fill(); out();
    circ(g, 19, 23, 4, 'rgba(255,255,255,.55)');
    g.fillStyle = '#4f9a3c'; g.beginPath(); g.ellipse(29, 13, 7, 3.5, -.5, 0, Math.PI * 2); g.fill(); out();
    if (id === 'golden_berry') { g.strokeStyle = '#fff3c2'; g.lineWidth = 2; for (const [x, y] of [[38, 18], [10, 34]]) { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.moveTo(x, y - 4); g.lineTo(x, y + 4); g.stroke(); } }
  } else if (id === 'honey_berry') {
    g.beginPath(); g.arc(24, 28, 13, 0, Math.PI * 2); g.fillStyle = '#f2a03c'; g.fill(); out();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(18, 18); g.quadraticCurveTo(24, 30, 30, 18); g.fill(); circ(g, 24, 33, 3, '#ffd84a');
  } else if (id === 'tonic') {
    g.beginPath(); g.moveTo(19, 8); g.lineTo(29, 8); g.lineTo(29, 16); g.lineTo(36, 26); g.lineTo(36, 40); g.lineTo(12, 40); g.lineTo(12, 26); g.lineTo(19, 16); g.closePath(); g.fillStyle = '#e8f4ff'; g.fill(); out();
    g.fillStyle = '#6fc6f0'; g.fillRect(13.5, 28, 21, 10.5); g.fillStyle = '#b8323e'; g.fillRect(18, 5, 12, 5);
  } else if (id.endsWith('orb')) {
    const top = {orb: '#f2b33c', rare_orb: '#9b7be0', star_orb: '#2b3a6e'}[id];
    g.beginPath(); g.arc(24, 25, 15, 0, Math.PI * 2); g.fillStyle = '#fff8e8'; g.fill();
    g.beginPath(); g.arc(24, 25, 15, Math.PI, 0); g.fillStyle = top; g.fill();
    g.beginPath(); g.arc(24, 25, 15, 0, Math.PI * 2); out();
    g.fillStyle = '#2b2a24'; g.fillRect(9, 23.5, 30, 3); circ(g, 24, 25, 5, '#2b2a24'); circ(g, 24, 25, 3, '#fff8e8');
    if (id === 'star_orb') { g.fillStyle = '#ffd84a'; for (const [x, y] of [[18, 16], [30, 14]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 1.5 : 3.5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }
    else circ(g, 18, 17, 3, 'rgba(255,255,255,.6)');
  } else if (id === 'revive_seed') {
    g.beginPath(); g.ellipse(24, 30, 11, 13, 0, 0, Math.PI * 2); g.fillStyle = '#c8873a'; g.fill(); out();
    g.strokeStyle = '#4f9a3c'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 18); g.quadraticCurveTo(22, 10, 28, 6); g.stroke();
    g.fillStyle = '#86d065'; g.beginPath(); g.ellipse(31, 8, 6, 3, -.4, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(18, 11, 5, 2.5, .5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff3c2'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 26); g.lineTo(24, 36); g.moveTo(19, 31); g.lineTo(29, 31); g.stroke();
  } else if (id === 'calm_bell') {
    g.beginPath(); g.moveTo(14, 34); g.quadraticCurveTo(14, 12, 24, 10); g.quadraticCurveTo(34, 12, 34, 34); g.closePath(); g.fillStyle = '#9fdcf2'; g.fill(); out();
    g.fillStyle = '#5aa7e0'; g.fillRect(11, 33, 26, 4); circ(g, 24, 40, 3.5, '#f2c94c'); circ(g, 24, 8, 3, '#2b2a24');
    g.strokeStyle = 'rgba(43,42,36,.4)'; g.lineWidth = 1.5; g.beginPath(); g.arc(24, 24, 24, -.5, .5); g.stroke();
  } else if (id === 'glow_lure') {
    g.beginPath(); g.moveTo(15, 14); g.lineTo(33, 14); g.lineTo(35, 40); g.lineTo(13, 40); g.closePath(); g.fillStyle = 'rgba(255,240,200,.9)'; g.fill(); out();
    g.fillStyle = '#c8873a'; g.fillRect(14, 8, 20, 6);
    const gr = g.createRadialGradient(24, 28, 1, 24, 28, 11); gr.addColorStop(0, '#fff3c2'); gr.addColorStop(1, '#ffb0d0'); g.fillStyle = gr; g.beginPath(); g.arc(24, 28, 9, 0, Math.PI * 2); g.fill();
  } else if (id === 'sun_drop') {
    g.beginPath(); g.moveTo(24, 6); g.bezierCurveTo(32, 18, 37, 24, 37, 31); g.arc(24, 31, 13, 0, Math.PI); g.bezierCurveTo(11, 24, 16, 18, 24, 6); g.closePath();
    const gr = g.createLinearGradient(12, 10, 36, 44); gr.addColorStop(0, '#fff3c2'); gr.addColorStop(1, '#f2a03c'); g.fillStyle = gr; g.fill(); out();
    circ(g, 20, 28, 3, 'rgba(255,255,255,.75)');
  } else if (id === 'swift_shell') {
    g.beginPath(); g.moveTo(10, 36); g.quadraticCurveTo(12, 10, 24, 8); g.quadraticCurveTo(36, 10, 38, 36); g.closePath(); g.fillStyle = '#f4a6b0'; g.fill(); out();
    g.strokeStyle = '#d9707a'; g.lineWidth = 2; for (const x of [16, 24, 32]) { g.beginPath(); g.moveTo(24, 10); g.lineTo(x, 35); g.stroke(); }
  } else if (CHARM[id]) {
    g.strokeStyle = '#8a6a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 6); g.lineTo(24, 16); g.lineTo(34, 6); g.stroke();
    g.beginPath(); g.moveTo(24, 14); g.lineTo(36, 27); g.lineTo(24, 42); g.lineTo(12, 27); g.closePath(); g.fillStyle = CHARM[id]; g.fill(); out();
    circ(g, 20, 24, 3, 'rgba(255,255,255,.55)'); g.strokeStyle = '#f2c94c'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 18); g.lineTo(24, 38); g.stroke();
  } else { g.beginPath(); g.arc(24, 24, 14, 0, Math.PI * 2); g.fillStyle = '#e8dfc8'; g.fill(); out(); }
  g.restore();
}
export function iconCanvas(id, css = 40) {
  const c = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = c.height = Math.round(css * dpr); c.style.width = c.style.height = css + 'px';
  drawItemIcon(c.getContext('2d'), id, css * dpr); return c;
}

// ---------- the shop panel ----------
const el = document.createElement('div'); el.id = 'shop'; el.className = 'panel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Shop');
el.innerHTML = '<div class="shh"><div><b class="shk"></b><small class="shg"></small></div><span class="shm"></span><button class="shx" aria-label="Close shop">Close</button></div><div class="shl"></div><div class="shd"></div>';
document.body.appendChild(el);
const $ = s => el.querySelector(s);
let cur = null;

export const Shop = {
  get open() { return !!cur; },
  show({who, st, badges, sound}) {
    cur = {who, st, badges, sound, sel: 0, qty: 1, msg: ''};
    $('.shk').textContent = who || 'Shop'; $('.shg').textContent = 'Prices in shells. More stock arrives as you win badges.';
    el.classList.add('on'); document.body.classList.add('shopopen'); render();
    return new Promise(res => { cur.res = res; });
  },
  key(a) {
    if (!cur) return;
    const list = SHOP;
    if (a === 'up' || a === 'down') { cur.sel = (cur.sel + (a === 'up' ? -1 : 1) + list.length) % list.length; cur.qty = 1; cur.msg = ''; cur.sound && cur.sound.sfx('move'); render(true); }
    else if (a === 'left' || a === 'right') { setQty(cur.qty + (a === 'left' ? -1 : 1)); }
    else if (a === 'a') buy();
    else if (a === 'b' || a === 'menu' || a === 'esc') close();
  }
};
$('.shx').addEventListener('click', () => close());
function close() { if (!cur) return; const r = cur.res; cur.sound && cur.sound.sfx('back'); cur = null; el.classList.remove('on'); document.body.classList.remove('shopopen'); r(); }
const locked = x => (x.badges || 0) > cur.badges;
function setQty(q) { const x = SHOP[cur.sel]; const max = Math.max(1, Math.min(99, Math.floor((cur.st.shells || 0) / x.price))); cur.qty = Math.max(1, Math.min(max, q)); cur.msg = ''; render(); }
function buy() {
  const x = SHOP[cur.sel], cost = x.price * cur.qty;
  if (locked(x)) { cur.msg = `Win ${x.badges} arena badges to unlock this.`; cur.sound && cur.sound.sfx('bump'); return render(); }
  if ((cur.st.shells || 0) < cost) { cur.msg = "You don't have enough shells for that."; cur.sound && cur.sound.sfx('bump'); return render(); }
  cur.st.shells -= cost; cur.st.bag[x.id] = (cur.st.bag[x.id] || 0) + cur.qty;
  cur.st.stats = cur.st.stats || {}; cur.st.stats.spent = (cur.st.stats.spent || 0) + cost;
  cur.msg = `Bought ${cur.qty} ${cur.qty > 1 ? ITEMS[x.id].plural : ITEMS[x.id].name}!`; cur.qty = 1;
  cur.sound && cur.sound.sfx('item'); render();
}
function render(scroll) {
  const st = cur.st; $('.shm').textContent = `${st.shells || 0} shells`;
  const list = $('.shl'); list.innerHTML = ''; let cat = '';
  SHOP.forEach((x, i) => {
    if (x.cat !== cat) { cat = x.cat; const h = document.createElement('h4'); h.textContent = cat; list.appendChild(h); }
    const b = document.createElement('button'); b.className = 'shi' + (i === cur.sel ? ' sel' : '') + (locked(x) ? ' lock' : '');
    const nm = document.createElement('b'); nm.textContent = ITEMS[x.id].name;
    const pr = document.createElement('span'); pr.textContent = locked(x) ? `${x.badges} badge${x.badges === 1 ? '' : 's'}` : `${x.price}`;
    b.append(iconCanvas(x.id, 34), nm, pr);
    b.addEventListener('click', () => { cur.sel = i; cur.qty = 1; cur.msg = ''; cur.sound && cur.sound.sfx('select'); render(); });
    list.appendChild(b);
    if (i === cur.sel && scroll) b.scrollIntoView({block: 'nearest'});
  });
  const x = SHOP[cur.sel], it = ITEMS[x.id], d = $('.shd'); d.innerHTML = '';
  const top = document.createElement('div'); top.className = 'sdt'; top.append(iconCanvas(x.id, 64));
  const tx = document.createElement('div'); const h = document.createElement('h3'); h.textContent = it.name; const p = document.createElement('p'); p.textContent = it.desc;
  const own = document.createElement('small'); own.textContent = `In your bag: ${st.bag[x.id] || 0}`; tx.append(h, p, own); top.appendChild(tx); d.appendChild(top);
  if (locked(x)) { const l = document.createElement('p'); l.className = 'slock'; l.textContent = `In stock after ${x.badges} arena badges. You have ${cur.badges}.`; d.appendChild(l); }
  else {
    const row = document.createElement('div'); row.className = 'sqty';
    const minus = document.createElement('button'); minus.textContent = '−'; minus.setAttribute('aria-label', 'One less'); minus.addEventListener('click', () => setQty(cur.qty - 1));
    const q = document.createElement('b'); q.textContent = '×' + cur.qty;
    const plus = document.createElement('button'); plus.textContent = '+'; plus.setAttribute('aria-label', 'One more'); plus.addEventListener('click', () => setQty(cur.qty + 1));
    const buyB = document.createElement('button'); buyB.className = 'sbuy'; const cost = x.price * cur.qty; buyB.textContent = `Buy for ${cost} shells`;
    if ((st.shells || 0) < cost) buyB.classList.add('poor');
    buyB.addEventListener('click', buy);
    row.append(minus, q, plus, buyB); d.appendChild(row);
  }
  if (cur.msg) { const m = document.createElement('p'); m.className = 'smsg'; m.textContent = cur.msg; d.appendChild(m); }
  const hint = document.createElement('small'); hint.className = 'shint'; hint.textContent = 'Up/Down pick · Left/Right amount · Space buy · Esc close'; d.appendChild(hint);
}
