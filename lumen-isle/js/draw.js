// Everything drawn per frame: sprites, props, furniture and lighting.
import {T, G, rr, ell, circ, glow, seeded} from './core.js';
import {drawCreature} from './creatures.js';

const C = () => G.ctx;

// ---------- outdoor props ----------
export function drawTree(o, t) {
  const ctx = C(), cx = o.x * T + T / 2, by = o.y * T + T - 6, s = o.s, sw = Math.sin(t * 1.1 + o.ph) * 1.4;
  ell(ctx, cx + 8, by - 1, 25 * s, 9 * s, 'rgba(20,60,25,.28)');
  if (o.kind === 'pine') {
    ctx.fillStyle = '#5a3d27'; ctx.fillRect(cx - 4, by - 14, 8, 14);
    for (let k = 0; k < 3; k++) {
      const w = (26 - k * 6) * s, y0 = by - 10 - k * 16 * s, h = 26 * s, x = cx + sw * (k + 1) * .4;
      ctx.fillStyle = o.p[k === 2 ? 1 : 0]; ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x, y0 - h); ctx.lineTo(x + w, y0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = o.p[2]; ctx.beginPath(); ctx.moveTo(x - w * .5, y0 - h * .35); ctx.lineTo(x, y0 - h); ctx.lineTo(x - w * .1, y0 - h * .2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(x - w * .35, y0 - h * .62); ctx.lineTo(x, y0 - h); ctx.lineTo(x + w * .35, y0 - h * .62); ctx.quadraticCurveTo(x, y0 - h * .52, x - w * .35, y0 - h * .62); ctx.fill();
    }
    return;
  }
  if (o.kind === 'palm') {
    ctx.strokeStyle = '#a8794a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, by); ctx.quadraticCurveTo(cx + 10 * s, by - 30 * s, cx + 4 * s + sw, by - 58 * s); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,60,30,.4)'; ctx.lineWidth = 7; ctx.setLineDash([2, 6]); ctx.stroke(); ctx.setLineDash([]);
    const tx = cx + 4 * s + sw, ty = by - 58 * s;
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .62 + Math.sin(t * 1.3 + o.ph + k) * .05; ctx.save(); ctx.translate(tx, ty); ctx.rotate(a); ell(ctx, 18 * s, 4 * s, 20 * s, 6 * s, o.p[k % 2]); ell(ctx, 18 * s, 2 * s, 16 * s, 2.5 * s, o.p[2]); ctx.restore(); }
    circ(ctx, tx - 3, ty + 4, 4 * s, '#7a5232'); circ(ctx, tx + 4, ty + 5, 4 * s, '#8a603a');
    return;
  }
  if (o.kind === 'dead') {
    ctx.strokeStyle = o.p[0]; ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, by); ctx.lineTo(cx + sw * .3, by - 46 * s); ctx.stroke();
    ctx.lineWidth = 4; for (const [dx, dy, ex, ey] of [[0, -26, -16, -40], [0, -34, 14, -50], [0, -44, -8, -58], [-10, -36, -20, -46]]) { ctx.beginPath(); ctx.moveTo(cx + dx * s, by + dy * s); ctx.lineTo(cx + ex * s, by + ey * s); ctx.stroke(); }
    ctx.strokeStyle = o.p[2]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 2, by - 4); ctx.lineTo(cx - 2, by - 40 * s); ctx.stroke();
    const gl = .5 + .5 * Math.sin(t * 2 + o.ph); circ(ctx, cx + 3, by - 18 * s, 2.2, `rgba(255,${140 + 60 * gl},60,${.5 + .5 * gl})`);
    return;
  }
  if (o.kind === 'stalag') {
    for (const [dx, w, h, k] of [[-12, 9, 30, 0], [8, 11, 42, 1], [-2, 13, 52, 2], [16, 7, 22, 0]]) {
      const x = cx + dx * s, hh = h * s;
      ctx.fillStyle = o.p[k]; ctx.beginPath(); ctx.moveTo(x - w * s, by); ctx.quadraticCurveTo(x - w * .3 * s, by - hh * .6, x, by - hh); ctx.quadraticCurveTo(x + w * .3 * s, by - hh * .6, x + w * s, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(x - w * .6 * s, by); ctx.quadraticCurveTo(x - w * .25 * s, by - hh * .5, x, by - hh); ctx.lineTo(x - w * .1 * s, by); ctx.closePath(); ctx.fill();
    }
    return;
  }
  if (o.kind === 'crystal') {
    const ph = o.ph || 0, g2 = .75 + .25 * Math.sin(t * 2 + ph * 3);
    ell(ctx, cx + 6, by - 1, 20 * s, 6 * s, 'rgba(0,0,0,.25)');
    const cols = o.p, shards = [[-10, 34, -.25, 0], [0, 54, 0, 1], [10, 40, .25, 2], [-4, 26, -.5, 2], [12, 24, .55, 0]];
    for (const [dx, h, r, ci] of shards) {
      ctx.save(); ctx.translate(cx + dx * s, by - 2); ctx.rotate(r); const w = 8 * s, hh = h * s;
      ctx.fillStyle = cols[ci]; ctx.globalAlpha = .9; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w * .8, -hh * .75); ctx.lineTo(0, -hh); ctx.lineTo(w * .8, -hh * .75); ctx.lineTo(w, 0); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = .55 * g2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-w * .35, -2); ctx.lineTo(-w * .3, -hh * .7); ctx.lineTo(0, -hh * .92); ctx.lineTo(-w * .05, -2); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1; ctx.restore();
    }
    return;
  }
  if (o.kind === 'moonrock') {
    ell(ctx, cx + 8, by - 1, 24 * s, 7 * s, 'rgba(0,0,0,.25)');
    ctx.fillStyle = o.p[0]; ctx.beginPath(); ctx.ellipse(cx, by - 18 * s, 22 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = o.p[1]; ctx.beginPath(); ctx.ellipse(cx - 4 * s, by - 22 * s, 17 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill();
    for (const [dx, dy, r] of [[-8, -26, 4], [6, -16, 3], [-2, -12, 2.4]]) { ell(ctx, cx + dx * s, by + dy * s, r * s, r * .7 * s, 'rgba(60,62,80,.45)'); ell(ctx, cx + dx * s + .8, by + dy * s - .8, r * .6 * s, r * .35 * s, o.p[2]); }
    return;
  }
  if (o.kind === 'column') {
    const h = 96 * s, w = 24 * s;
    ell(ctx, cx + 10, by - 1, 22 * s, 7 * s, 'rgba(0,0,0,.25)');
    ctx.fillStyle = o.p[0]; ctx.fillRect(cx - w / 2 - 5, by - 10, w + 10, 10);
    ctx.fillStyle = '#d9a514'; ctx.fillRect(cx - w / 2 - 5, by - 12, w + 10, 3);
    ctx.fillStyle = o.p[1]; ctx.fillRect(cx - w / 2, by - h, w, h - 10);
    ctx.fillStyle = o.p[2]; ctx.fillRect(cx - w / 2, by - h, 7, h - 10);
    ctx.fillStyle = 'rgba(80,60,30,.14)'; for (let k = 1; k < 4; k++) ctx.fillRect(cx - w / 2 + k * w / 4, by - h, 1.5, h - 10);
    ctx.fillStyle = '#f2c94c'; ctx.fillRect(cx - w / 2 - 6, by - h - 8, w + 12, 9);
    ctx.fillStyle = '#b8860b'; ctx.fillRect(cx - w / 2 - 6, by - h, w + 12, 2);
    ctx.fillStyle = '#ffe48a'; ctx.fillRect(cx - w / 2 - 6, by - h - 8, w + 12, 2);
    return;
  }
  if (o.kind === 'pillar') {
    const h = (34 + (o.ph % 1) * 26) * s, w = 22 * s;
    ctx.fillStyle = o.p[0]; ctx.fillRect(cx - w / 2 - 3, by - 8, w + 6, 8);
    ctx.fillStyle = o.p[1]; ctx.fillRect(cx - w / 2, by - h, w, h - 6);
    ctx.fillStyle = o.p[2]; ctx.fillRect(cx - w / 2, by - h, 6, h - 6);
    ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 1; k < 4; k++) ctx.fillRect(cx - w / 2 + k * w / 4, by - h, 1.5, h - 6);
    ctx.fillStyle = o.p[2]; ctx.beginPath(); ctx.moveTo(cx - w / 2 - 2, by - h); ctx.lineTo(cx - w / 4, by - h - 6); ctx.lineTo(cx + 2, by - h - 1); ctx.lineTo(cx + w / 3, by - h - 8); ctx.lineTo(cx + w / 2 + 2, by - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(cx - w / 2, by - h - 2, w, 3);
    return;
  }
  if (o.kind === 'willow') {
    ctx.fillStyle = '#5a4630'; rr(ctx, cx - 6, by - 26, 12, 26, 4); ctx.fill();
    const ty = by - 44 * s;
    circ(ctx, cx + sw, ty, 26 * s, o.p[0]); circ(ctx, cx + sw - 3, ty - 4, 22 * s, o.p[1]);
    ctx.strokeStyle = o.p[2]; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const x = cx + sw - 24 * s + k * 6 * s, w = Math.sin(t * 1.4 + o.ph + k) * 2; ctx.beginPath(); ctx.moveTo(x, ty - 4); ctx.quadraticCurveTo(x + w, ty + 14 * s, x + w * 1.5, ty + (26 + (k % 3) * 6) * s); ctx.stroke(); }
    return;
  }
  ctx.fillStyle = '#6e4a2c'; rr(ctx, cx - 6, by - 22, 12, 22, 4); ctx.fill();
  ctx.fillStyle = '#8a603a'; rr(ctx, cx - 6, by - 22, 5, 22, [4, 0, 0, 4]); ctx.fill();
  const ty = by - 40 * s;
  circ(ctx, cx + sw, ty + 5, 27 * s, o.p[0]);
  circ(ctx, cx + sw - 2, ty, 25 * s, o.p[1]);
  circ(ctx, cx + sw - 8 * s, ty - 7 * s, 14 * s, o.p[2]);
  circ(ctx, cx + sw - 12 * s, ty - 12 * s, 5 * s, 'rgba(255,255,220,.45)');
}

const ARENA_COL = {bloom: ['#4f9a3c', '#6fbf4f', '#3d7a2d'], tide: ['#3a87c2', '#5aa7e0', '#2a6c9e'], spark: ['#d9a514', '#ffd84a', '#a8800f'], stone: ['#8a6a44', '#a8865c', '#6a4f34']};
// Starfire Sanctum: a golden temple with a stone sun, four columns and great bronze doors that swing open.
export function templeOpenK(t) {
  if (G.st && G.st.flags.sanctum_open) return 1;
  return G.templeOpen ? Math.min(1, Math.max(0, (t - G.templeOpen.t0) / 1.6)) : 0;
}
function drawTemple(h, t) {
  const ctx = C(), x0 = h.x * T, w = h.w * T, by = (h.y + h.h) * T, cx = h.door * T + T / 2, k = templeOpenK(t), pulse = .5 + .5 * Math.sin(t * 2);
  ell(ctx, cx + 8, by - 2, w / 2 + 26, 16, 'rgba(20,30,40,.3)');
  // three wide steps
  for (let i = 0; i < 3; i++) { const inset = i * 10, y = by - 10 - i * 9; ctx.fillStyle = i % 2 ? '#d8ccb0' : '#e8dfc8'; ctx.fillRect(x0 - 18 + inset, y, w + 36 - inset * 2, 10); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(x0 - 18 + inset, y + 8, w + 36 - inset * 2, 2); }
  const base = by - 28, top = base - 128;
  // back wall and the glowing doorway
  ctx.fillStyle = '#bfae8a'; ctx.fillRect(x0 + 2, top, w - 4, base - top);
  const dw = 70, dh = 100, dx = cx - dw / 2, dy = base - dh;
  const inside = ctx.createLinearGradient(0, dy, 0, base); inside.addColorStop(0, `rgba(255,${200 + 40 * k},120,${.25 + .75 * k})`); inside.addColorStop(1, `rgba(255,150,60,${.2 + .8 * k})`);
  ctx.fillStyle = '#2a1a10'; rr(ctx, dx, dy, dw, dh, [dw / 2, dw / 2, 0, 0]); ctx.fill();
  ctx.fillStyle = inside; rr(ctx, dx, dy, dw, dh, [dw / 2, dw / 2, 0, 0]); ctx.fill();
  // bronze doors swing open
  const ow = (dw / 2) * (1 - k * .82);
  for (const side of [-1, 1]) {
    const px = side < 0 ? dx : dx + dw - ow;
    const br = ctx.createLinearGradient(px, 0, px + ow, 0); br.addColorStop(0, '#8a5a2a'); br.addColorStop(.5, '#c8873a'); br.addColorStop(1, '#7a4a20');
    ctx.save(); ctx.beginPath(); rr(ctx, dx, dy, dw, dh, [dw / 2, dw / 2, 0, 0]); ctx.clip();
    ctx.fillStyle = br; ctx.fillRect(px, dy, ow, dh);
    if (ow > 10) { ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2; ctx.strokeRect(px + 4, dy + 26, ow - 8, dh - 34); circ(ctx, side < 0 ? px + ow - 7 : px + 7, base - 46, 3, '#ffd84a'); }
    ctx.restore();
  }
  if (k < .05) { // the sun seal across the closed doors
    ctx.strokeStyle = `rgba(255,216,74,${.6 + .4 * pulse})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, base - 56, 12, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 15, base - 56 + Math.sin(a) * 15); ctx.lineTo(cx + Math.cos(a) * 21, base - 56 + Math.sin(a) * 21); ctx.stroke(); }
  }
  // four fluted columns with gold capitals
  for (const fx of [.08, .3, .7, .92]) {
    const ccx = x0 + w * fx, cw = 22;
    if (Math.abs(ccx - cx) < dw / 2 + 6) continue;
    ctx.fillStyle = '#e8dfc8'; ctx.fillRect(ccx - cw / 2, top + 12, cw, base - top - 12);
    ctx.fillStyle = '#fff6e0'; ctx.fillRect(ccx - cw / 2, top + 12, 6, base - top - 12);
    ctx.fillStyle = 'rgba(80,60,30,.15)'; for (let i = 1; i < 4; i++) ctx.fillRect(ccx - cw / 2 + i * cw / 4, top + 12, 1.5, base - top - 12);
    ctx.fillStyle = '#f2c94c'; ctx.fillRect(ccx - cw / 2 - 5, top + 4, cw + 10, 9); ctx.fillRect(ccx - cw / 2 - 4, base - 8, cw + 8, 8);
  }
  // red and gold banners
  for (const fx of [.19, .81]) { const bx = x0 + w * fx, sw = Math.sin(t * 1.4 + fx * 9) * 2; ctx.fillStyle = '#b8323e'; ctx.beginPath(); ctx.moveTo(bx - 9, top + 18); ctx.lineTo(bx + 9, top + 18); ctx.lineTo(bx + 9 + sw, top + 70); ctx.lineTo(bx + sw, top + 62); ctx.lineTo(bx - 9 + sw, top + 70); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffd84a'; circ(ctx, bx + sw * .5, top + 36, 4, '#ffd84a'); ctx.fillRect(bx - 9, top + 18, 18, 3); }
  // entablature and pediment with the stone sun
  ctx.fillStyle = '#d9a514'; ctx.fillRect(x0 - 8, top - 4, w + 16, 10);
  ctx.fillStyle = '#e8dfc8'; ctx.fillRect(x0 - 4, top - 16, w + 8, 13);
  ctx.fillStyle = '#e8dfc8'; ctx.beginPath(); ctx.moveTo(x0 - 12, top - 16); ctx.lineTo(cx, top - 74); ctx.lineTo(x0 + w + 12, top - 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d9a514'; ctx.lineWidth = 4; ctx.stroke();
  const sy = top - 38;
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, sy, 70 + 20 * k, .35 + .2 * pulse + .3 * k, '255,200,90'); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffd84a';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * .2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - .12) * 15, sy + Math.sin(a - .12) * 15); ctx.lineTo(cx + Math.cos(a) * 26, sy + Math.sin(a) * 26); ctx.lineTo(cx + Math.cos(a + .12) * 15, sy + Math.sin(a + .12) * 15); ctx.closePath(); ctx.fill(); }
  circ(ctx, cx, sy, 15, '#f2c94c'); circ(ctx, cx - 4, sy - 4, 6, '#fff3c2');
  // fire bowls on the steps
  for (const fx of [x0 - 6, x0 + w + 6]) drawFlame(ctx, fx, by - 30, t, 1, 1.2);
  if (k > 0) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, base - 10, 120, .5 * k, '255,190,100'); ctx.globalCompositeOperation = 'source-over'; }
}
function drawFlame(ctx, x, y, t, a, s = 1) {
  ctx.fillStyle = '#5a4a3a'; rr(ctx, x - 12 * s, y, 24 * s, 9 * s, [2, 2, 8, 8]); ctx.fill();
  ctx.fillStyle = '#d9a514'; ctx.fillRect(x - 13 * s, y - 1, 26 * s, 3);
  if (a <= 0) { circ(ctx, x - 3, y - 1, 2, '#e2683c'); circ(ctx, x + 4, y - 1, 1.6, '#e2683c'); return; }
  for (const [c, sc, ph] of [['#e2522c', 1, 0], ['#ff9a3c', .72, 1.3], ['#ffe48a', .42, 2.1]]) {
    const hh = (26 + 6 * Math.sin(t * 9 + ph + x)) * s * sc * a, ww = 10 * s * sc * Math.min(1, a * 1.4);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - ww, y); ctx.quadraticCurveTo(x - ww * .9, y - hh * .55, x + Math.sin(t * 6 + ph) * 3, y - hh); ctx.quadraticCurveTo(x + ww * .9, y - hh * .55, x + ww, y); ctx.closePath(); ctx.fill();
  }
}
// Braziers lining the Sanctum hall. k: 0 = unlit, rises to 1 as it bursts into flame.
export const brazierK = l => l.litAt == null ? 0 : Math.min(1, (G.t - l.litAt) / .5);
export function drawBrazier(o, t, k) {
  const ctx = C(), cx = o.x * T + T / 2, by = o.y * T + T - 6;
  ell(ctx, cx + 6, by, 16, 5, 'rgba(0,0,0,.3)');
  ctx.fillStyle = '#8a7c62'; ctx.fillRect(cx - 7, by - 34, 14, 34); ctx.fillStyle = '#a89a7e'; ctx.fillRect(cx - 7, by - 34, 4, 34);
  ctx.fillStyle = '#d9a514'; ctx.fillRect(cx - 10, by - 6, 20, 6); ctx.fillRect(cx - 9, by - 36, 18, 3);
  drawFlame(ctx, cx, by - 44, t, k, 1);
  if (k > 0 && k < 1) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, by - 50, 60, (1 - k) * .8, '255,230,160'); ctx.globalCompositeOperation = 'source-over'; }
}

// Aurora Gate: a free-standing stone ring with dragon wings, floating rune stones and the northern lights inside.
function drawPortal(h, t) {
  const ctx = C(), cx = h.door * T + T / 2, by = (h.y + h.h) * T, open = G.st && G.st.flags.beat_sol, cy = by - 74, R = 58, r = 42;
  ell(ctx, cx + 6, by - 2, 86, 14, 'rgba(20,30,50,.3)');
  // plinth
  ctx.fillStyle = '#c9d2da'; rr(ctx, cx - 64, by - 16, 128, 14, 6); ctx.fill(); ctx.fillStyle = '#e4ebf0'; rr(ctx, cx - 50, by - 24, 100, 10, 5); ctx.fill();
  // stone dragon wings behind the ring
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(cx + sd * (R - 6), cy - 6); ctx.scale(sd, 1);
    ctx.fillStyle = '#8f99a6'; ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(18, -46); ctx.lineTo(64, -60); ctx.lineTo(54, -34);
    for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(48 - i * 12, -18 + i * 2, 40 - i * 12, -12 + i * 6);
    ctx.lineTo(0, 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6f7884'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, 8); ctx.lineTo(62, -58); ctx.moveTo(14, -6); ctx.lineTo(48, -30); ctx.moveTo(10, 10); ctx.lineTo(30, -8); ctx.stroke();
    ctx.fillStyle = '#f4f8fa'; ctx.beginPath(); ctx.moveTo(18, -46); ctx.lineTo(64, -60); ctx.lineTo(58, -52); ctx.lineTo(22, -40); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // the inner sky
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = open ? '#0b1430' : '#16122a'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (open) {
    ctx.globalCompositeOperation = 'lighter';
    const cols = ['90,255,190', '90,200,255', '190,140,255', '120,255,160'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = `rgba(${cols[i]},.32)`; ctx.beginPath();
      for (let yy = -r; yy <= r; yy += 6) { const xx = cx - 30 + i * 18 + Math.sin(yy * .06 + t * (1.2 + i * .3) + i) * 12; yy === -r ? ctx.moveTo(xx - 6, cy + yy) : ctx.lineTo(xx - 6, cy + yy); }
      for (let yy = r; yy >= -r; yy -= 6) { const xx = cx - 30 + i * 18 + Math.sin(yy * .06 + t * (1.2 + i * .3) + i) * 12; ctx.lineTo(xx + 8, cy + yy); }
      ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 9; i++) circ(ctx, cx - r + ((i * 37 + t * 6) % (r * 2)), cy - r + (i * 23) % (r * 2), 1.4, 'rgba(255,255,255,.8)');
    glow(ctx, cx, cy, r * 1.1, .35 + .1 * Math.sin(t * 2), '140,230,255');
    ctx.globalCompositeOperation = 'source-over';
  } else {
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(150,120,220,${.25 + .1 * i})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 10 + i * 11, t * (i % 2 ? -1 : 1) * .6, t * (i % 2 ? -1 : 1) * .6 + 4.2); ctx.stroke(); }
  }
  ctx.restore();
  // the stone ring, block by block, with snow on top
  const N = 14;
  for (let i = 0; i < N; i++) {
    const a0 = i / N * Math.PI * 2 - Math.PI / 2 + .02, a1 = (i + 1) / N * Math.PI * 2 - Math.PI / 2 - .02;
    ctx.fillStyle = i % 2 ? '#8f99a6' : '#a3adb8'; ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.arc(cx, cy, r, a1, a0, true); ctx.closePath(); ctx.fill();
    const mid = (a0 + a1) / 2;
    if (Math.sin(mid) < -.55) { ctx.fillStyle = '#f4f8fa'; ctx.beginPath(); ctx.arc(cx, cy, R + 2, a0, a1); ctx.arc(cx, cy, R - 6, a1, a0, true); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = `rgba(${open ? '140,230,255' : '170,150,230'},${.45 + .35 * Math.sin(t * 2 + i)})`; ctx.lineWidth = 1.6;
    const gx = cx + Math.cos(mid) * (R + r) / 2, gy = cy + Math.sin(mid) * (R + r) / 2;
    ctx.beginPath(); ctx.moveTo(gx - 3, gy - 3); ctx.lineTo(gx + 3, gy + 3); ctx.moveTo(gx + 3, gy - 3); ctx.lineTo(gx, gy); ctx.stroke();
  }
  // keystone
  ctx.fillStyle = '#c9d2da'; ctx.beginPath(); ctx.moveTo(cx - 12, cy - R - 10); ctx.lineTo(cx + 12, cy - R - 10); ctx.lineTo(cx + 8, cy - r + 4); ctx.lineTo(cx - 8, cy - r + 4); ctx.closePath(); ctx.fill();
  circ(ctx, cx, cy - R + 2, 4, open ? '#8ce6ff' : '#b49cff');
  if (!open) { // rune chains
    ctx.strokeStyle = `rgba(200,180,255,${.6 + .3 * Math.sin(t * 3)})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - r * .8, cy - r * .5); ctx.lineTo(cx + r * .8, cy + r * .5); ctx.moveTo(cx + r * .8, cy - r * .5); ctx.lineTo(cx - r * .8, cy + r * .5); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.stroke();
  }
  // floating rune stones
  for (let i = 0; i < 4; i++) {
    const a = t * .5 + i * Math.PI / 2, fx = cx + Math.cos(a) * (R + 26), fy = cy + Math.sin(a) * 18 - 30 + Math.sin(t * 2 + i) * 4;
    ctx.fillStyle = '#7f8890'; ctx.beginPath(); ctx.moveTo(fx, fy - 9); ctx.lineTo(fx + 6, fy); ctx.lineTo(fx, fy + 9); ctx.lineTo(fx - 6, fy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = open ? '#8ce6ff' : '#b49cff'; ctx.fillRect(fx - 1, fy - 4, 2, 8);
  }
  if (open) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, cy, 120, .25, '140,230,255'); ctx.globalCompositeOperation = 'source-over'; }
}

// The old village well. Sealed with a stone lid until Sol is beaten, then light glows up from deep below.
function drawWell(h, t) {
  const ctx = C(), cx = h.x * T + h.w * T / 2, by = (h.y + h.h) * T, open = G.st && G.st.flags.beat_sol;
  ell(ctx, cx + 6, by - 4, 46, 12, 'rgba(20,60,25,.28)');
  ctx.fillStyle = '#8f8a80'; rr(ctx, cx - 38, by - 40, 76, 36, 10); ctx.fill();
  ctx.fillStyle = '#a8a296'; for (let k = 0; k < 5; k++) rr(ctx, cx - 36 + k * 15, by - 40 + (k % 2) * 3, 13, 11, 3), ctx.fill();
  ctx.fillStyle = '#1a1620'; ell(ctx, cx, by - 40, 32, 9, '#1a1620');
  if (open) {
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, by - 40, 60, .35 + .15 * Math.sin(t * 2), '159,227,216'); ctx.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 3; k++) { const p = (t * .5 + k / 3) % 1; circ(ctx, cx - 10 + k * 10, by - 44 - p * 40, 2 * (1 - p), `rgba(159,227,216,${1 - p})`); }
    // rope ladder hanging over the rim
    ctx.strokeStyle = '#c8a46a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 8, by - 46); ctx.lineTo(cx - 8, by - 6); ctx.moveTo(cx + 8, by - 46); ctx.lineTo(cx + 8, by - 6); ctx.stroke();
    ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - 8, by - 38 + k * 9); ctx.lineTo(cx + 8, by - 38 + k * 9); ctx.stroke(); }
    // bouncing arrow: you can go in here
    const ay = by - 128 + Math.sin(t * 4) * 5; ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#2b2a24'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - 9, ay); ctx.lineTo(cx + 9, ay); ctx.lineTo(cx + 9, ay + 10); ctx.lineTo(cx + 16, ay + 10); ctx.lineTo(cx, ay + 24); ctx.lineTo(cx - 16, ay + 10); ctx.lineTo(cx - 9, ay + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  else { ctx.fillStyle = '#7f7a70'; ctx.beginPath(); ctx.ellipse(cx, by - 42, 34, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 20, by - 44); ctx.lineTo(cx + 18, by - 40); ctx.stroke(); }
  ctx.fillStyle = '#6a4a2e'; ctx.fillRect(cx - 34, by - 86, 6, 48); ctx.fillRect(cx + 28, by - 86, 6, 48);
  ctx.fillStyle = '#d9643f'; ctx.beginPath(); ctx.moveTo(cx - 44, by - 82); ctx.lineTo(cx, by - 104); ctx.lineTo(cx + 44, by - 82); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a9452a'; ctx.fillRect(cx - 44, by - 84, 88, 4);
  ctx.strokeStyle = '#5a3d27'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, by - 82); ctx.lineTo(cx, by - 56); ctx.stroke(); rr(ctx, cx - 6, by - 58, 12, 10, 2); ctx.fillStyle = '#8a603a'; ctx.fill();
}
// A shaft of moonlight falling onto a glowing stone circle: the way to the moon and back.
function drawBeam(h, t) {
  const ctx = C(), cx = h.x * T + h.w * T / 2, by = (h.y + h.h) * T, pulse = .5 + .5 * Math.sin(t * 2);
  ell(ctx, cx, by - 14, 56, 16, '#5e5a7e'); ell(ctx, cx, by - 16, 48, 13, '#8a86aa');
  ctx.strokeStyle = `rgba(220,230,255,${.6 + .3 * pulse})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, by - 16, 36, 9, 0, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + t * .3; circ(ctx, cx + Math.cos(a) * 42, by - 16 + Math.sin(a) * 11, 2.5, '#e8ecff'); }
  ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createLinearGradient(0, by - 260, 0, by - 10); gr.addColorStop(0, 'rgba(220,230,255,0)'); gr.addColorStop(.6, `rgba(220,230,255,${.22 + .08 * pulse})`); gr.addColorStop(1, `rgba(240,244,255,${.4 + .1 * pulse})`);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(cx - 22, by - 260); ctx.lineTo(cx + 22, by - 260); ctx.lineTo(cx + 40, by - 14); ctx.lineTo(cx - 40, by - 14); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 5; k++) { const p = (t * .25 + k / 5) % 1; circ(ctx, cx - 20 + (k * 11) % 40, by - 20 - p * 200, 2 * (1 - p * .5), `rgba(255,255,255,${.8 * (1 - p)})`); }
  ctx.globalCompositeOperation = 'source-over';
}
// A rocky cliff with a glowing rift: the entrance to a dungeon (cave = Sunken Grotto, ruin = Skyhold Ruins).
function drawRiftCliff(h, t) {
  const ctx = C(), x0 = h.x * T, w = h.w * T, by = (h.y + h.h) * T, cx = h.door * T + T / 2;
  const ruin = !!h.ruin, open = !ruin || (G.st && G.st.flags.beat_sol);
  const pal = ruin ? {rock: ['#a7b0ba', '#87919c', '#6a7480'], top: '#f4f8fa', edge: '#c9d2da', glow: open ? '159,227,216' : '170,150,230'}
    : h.rift === 'crystal' ? {rock: ['#5e5a7e', '#4e4a6a', '#3e3a5a'], top: '#b9a3f0', edge: '#8a7cb0', glow: '185,163,240'}
    : h.rift === 'moss' ? {rock: ['#7f8a66', '#66705a', '#4f574a'], top: '#8fbf62', edge: '#a7b48a', glow: '140,236,160'}
    : h.rift === 'lava' ? {rock: ['#6e5a50', '#55453f', '#3e322e'], top: '#8a7468', edge: '#9a8070', glow: '255,140,60'}
    : {rock: ['#c2a27c', '#a3845f', '#7f6649'], top: '#ecd9ad', edge: '#d9bf95', glow: '120,230,214'};
  const L = x0 - 16, R = x0 + w + 16, H = ruin ? 128 : 108, r = seeded(h.x * 131 + h.y * 17);
  ell(ctx, cx + 6, by - 2, (R - L) / 2 + 8, 14, 'rgba(20,40,25,.28)');
  // cliff body with a jagged top
  const top = []; for (let k = 0; k <= 8; k++) { const x = L + (R - L) * k / 8, edge = Math.min(k, 8 - k); top.push([x, by - H * (.5 + .1 * edge + r() * .14) - (edge === 0 ? -20 : 0)]); }
  const body = ctx.createLinearGradient(0, by - H, 0, by);
  body.addColorStop(0, pal.rock[0]); body.addColorStop(.55, pal.rock[1]); body.addColorStop(1, pal.rock[2]);
  ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(L - 6, by);
  for (const [x, y] of top) ctx.lineTo(x, y);
  ctx.lineTo(R + 6, by); ctx.closePath(); ctx.fill();
  // strata and cracks
  ctx.strokeStyle = 'rgba(40,30,20,.16)'; ctx.lineWidth = 2;
  for (let k = 1; k < 4; k++) { const yy = by - H * k * .2 - 6; ctx.beginPath(); ctx.moveTo(L + 4, yy + r() * 6); ctx.bezierCurveTo(L + (R - L) * .3, yy - 5, L + (R - L) * .7, yy + 6, R - 4, yy + r() * 6 - 3); ctx.stroke(); }
  // light top rim (sand or snow)
  ctx.fillStyle = pal.top; ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
  for (const [x, y] of top) ctx.lineTo(x, y);
  for (let k = top.length - 1; k >= 0; k--) ctx.lineTo(top[k][0] + 2, top[k][1] + (ruin ? 10 : 6) + (k % 2) * 4);
  ctx.closePath(); ctx.fill();
  // the rift: a zig-zag fissure, wide at the bottom
  const rh = H * .78, pts = [];
  for (let k = 0; k <= 6; k++) { const f = k / 6, hw = 21 * (1 - f) + 3, jx = (k % 2 ? 6 : -5) * (1 - f * .4); pts.push([cx + jx, by - f * rh, hw]); }
  const fiss = (pad, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y, hw], k) => k ? ctx.lineTo(x - hw - pad, y) : ctx.moveTo(x - hw - pad, y)); for (let k = pts.length - 1; k >= 0; k--) ctx.lineTo(pts[k][0] + pts[k][2] + pad, pts[k][1]); ctx.closePath(); ctx.fill(); };
  fiss(5, pal.edge); fiss(2, 'rgba(30,24,20,.55)');
  const dark = ctx.createLinearGradient(0, by - rh, 0, by);
  dark.addColorStop(0, '#0d0b12'); dark.addColorStop(1, ruin ? '#1d1a30' : '#10242a'); fiss(0, dark);
  const pulse = .5 + .5 * Math.sin(t * 2.2);
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, cx, by - rh * .35, 46, (open ? .3 : .16) + .12 * pulse, pal.glow);
  ctx.globalCompositeOperation = 'source-over';
  if (open) for (let k = 0; k < 4; k++) { const p = (t * .35 + k / 4) % 1; circ(ctx, cx + Math.sin(t * 1.3 + k * 2) * 6, by - 10 - p * rh * .7, 2.4 * (1 - p), `rgba(${pal.glow},${1 - p})`); }
  // crystals at the mouth
  const crystal = (x, y, s, tilt) => { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.fillStyle = `rgba(${pal.glow},.9)`; ctx.beginPath(); ctx.moveTo(-5 * s, 0); ctx.lineTo(0, -20 * s); ctx.lineTo(5 * s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(-1.5 * s, -2); ctx.lineTo(0, -17 * s); ctx.lineTo(1.5 * s, -2); ctx.closePath(); ctx.fill(); ctx.restore(); };
  crystal(cx - 26, by - 2, 1, -.35); crystal(cx - 33, by - 1, .7, -.6); crystal(cx + 27, by - 2, 1.1, .3); crystal(cx + 35, by, .65, .55);
  if (ruin) {
    // carved standing stones with runes on both sides
    for (const sx of [cx - 50, cx + 50]) {
      ctx.fillStyle = '#7d8590'; rr(ctx, sx - 11, by - 64, 22, 64, [8, 8, 2, 2]); ctx.fill();
      ctx.fillStyle = '#959ea8'; rr(ctx, sx - 11, by - 64, 8, 64, [8, 0, 0, 2]); ctx.fill();
      ctx.fillStyle = '#f4f8fa'; rr(ctx, sx - 11, by - 66, 22, 6, 3); ctx.fill();
      ctx.strokeStyle = `rgba(${pal.glow},${.55 + .4 * pulse})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx - 4, by - 50); ctx.lineTo(sx + 4, by - 44); ctx.lineTo(sx - 4, by - 38); ctx.moveTo(sx, by - 30); ctx.lineTo(sx, by - 20); ctx.moveTo(sx - 4, by - 25); ctx.lineTo(sx + 4, by - 25); ctx.stroke();
    }
    if (!open) {
      // a rune seal across the rift
      ctx.strokeStyle = `rgba(200,180,255,${.6 + .35 * pulse})`; ctx.lineWidth = 2.5;
      for (const yy of [by - 18, by - 38, by - 58]) { ctx.beginPath(); ctx.moveTo(cx - 20, yy); ctx.lineTo(cx + 20, yy); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(cx, by - 38, 9, 0, Math.PI * 2); ctx.stroke();
    }
  } else {
    if (h.rift === 'moss') { for (const [dx, dy] of [[-40, -30], [36, -44], [-20, -70], [30, -16]]) { ctx.strokeStyle = '#4f7a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + dx, by + dy - 20); ctx.quadraticCurveTo(cx + dx + 6, by + dy, cx + dx - 2, by + dy + 14); ctx.stroke(); } circ(ctx, cx - 44, by - 6, 5, '#ffd84a'); circ(ctx, cx + 44, by - 4, 4, '#e8c6ff'); }
    else if (h.rift === 'lava') { ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, by - 4, 40, .25 + .1 * Math.sin(t * 3), '255,120,40'); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = `rgba(255,150,60,${.5 + .3 * Math.sin(t * 2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 40, by - 30); ctx.lineTo(cx - 32, by - 18); ctx.lineTo(cx - 36, by - 8); ctx.moveTo(cx + 36, by - 50); ctx.lineTo(cx + 30, by - 36); ctx.stroke(); }
    else { ell(ctx, cx - 44, by - 4, 9, 4, 'rgba(120,200,220,.65)'); circ(ctx, cx + 46, by - 5, 4, '#8f7a5c'); circ(ctx, cx + 39, by - 3, 3, '#a68e6c'); }
  }
}
export function drawHouse(h, t = 0) {
  const ctx = C(), x0 = h.x * T, y0 = h.y * T, w = h.w * T, ht = h.h * T, wy = y0 + T * 1.05;
  if (h.temple) { drawTemple(h, t); return; }
  if (h.well) { drawWell(h, t); return; }
  if (h.beam) { drawBeam(h, t); return; }
  if (h.portal) { drawPortal(h, t); return; }
  if (h.cave || h.ruin) { drawRiftCliff(h, t); return; }
  ctx.fillStyle = 'rgba(20,60,25,.26)'; rr(ctx, x0 + 14, y0 + ht - 16, w, 22, 10); ctx.fill();
  ctx.fillStyle = '#f4e7c9'; rr(ctx, x0 + 6, wy, w - 12, ht - (wy - y0) - 4, 6); ctx.fill();
  ctx.fillStyle = '#e2cfa6'; rr(ctx, x0 + 6, y0 + ht - 16, w - 12, 12, [0, 0, 6, 6]); ctx.fill();
  ctx.fillStyle = 'rgba(120,90,50,.18)'; ctx.fillRect(x0 + w - 26, wy, 20, ht - (wy - y0) - 4);
  const dx = h.door * T + T / 2;
  for (const wx of [x0 + 28, x0 + w - 30]) {
    if (Math.abs(wx - dx) < 30) continue;
    ctx.fillStyle = '#8a6a44'; rr(ctx, wx - 16, wy + 30, 32, 28, 6); ctx.fill();
    ctx.fillStyle = '#ffe49c'; rr(ctx, wx - 12, wy + 34, 24, 20, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(wx - 9, wy + 37, 6, 14);
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(wx - 1.5, wy + 34, 3, 20);
  }
  ctx.fillStyle = '#7a5232'; rr(ctx, dx - 15, y0 + ht - 46, 30, 42, [14, 14, 2, 2]); ctx.fill();
  ctx.fillStyle = '#9a6a3f'; rr(ctx, dx - 11, y0 + ht - 42, 22, 38, [11, 11, 1, 1]); ctx.fill();
  circ(ctx, dx + 6, y0 + ht - 22, 2.2, '#ffd84a');
  ctx.fillStyle = '#b8a58a'; rr(ctx, x0 + w - 52, y0 - 30, 18, 34, 3); ctx.fill();
  ctx.fillStyle = '#d6c6aa'; ctx.fillRect(x0 + w - 55, y0 - 32, 24, 7);
  const ry = y0 + T * 1.3;
  ctx.fillStyle = h.roofD; ctx.beginPath(); ctx.moveTo(x0 - 6, ry + 6); ctx.lineTo(x0 + w + 6, ry + 6); ctx.lineTo(x0 + w - 16, y0 - 12); ctx.lineTo(x0 + 16, y0 - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = h.roof; ctx.beginPath(); ctx.moveTo(x0 - 6, ry - 2); ctx.lineTo(x0 + w + 6, ry - 2); ctx.lineTo(x0 + w - 16, y0 - 16); ctx.lineTo(x0 + 16, y0 - 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = h.roofL; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let k = 1; k < 4; k++) { const yy = y0 - 16 + k * (ry - y0 + 14) / 4, inset = 16 - k * 5.5; ctx.beginPath(); ctx.moveTo(x0 + inset + 6, yy); ctx.lineTo(x0 + w - inset - 6, yy); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(x0 + 16, y0 - 16); ctx.lineTo(x0 + w * .45, y0 - 16); ctx.lineTo(x0 + w * .3, ry - 2); ctx.lineTo(x0 - 6, ry - 2); ctx.closePath(); ctx.fill();
  if (h.arena) {
    const c = ARENA_COL[h.arena], fx = x0 + w / 2, won = G.st && G.st.flags['badge_' + h.arena];
    ctx.fillStyle = '#5a3d27'; ctx.fillRect(fx - 2, y0 - 58, 4, 44);
    const wv = Math.sin(t * 3) * 3; ctx.fillStyle = c[1]; ctx.beginPath(); ctx.moveTo(fx + 2, y0 - 58); ctx.quadraticCurveTo(fx + 16, y0 - 54 + wv, fx + 30, y0 - 50); ctx.lineTo(fx + 2, y0 - 40); ctx.closePath(); ctx.fill();
    circ(ctx, h.door * T + T / 2, y0 + ht - 58, 12, '#fff8e8'); circ(ctx, h.door * T + T / 2, y0 + ht - 58, 9, c[0]);
    if (won) { ctx.fillStyle = '#ffd84a'; ctx.font = '900 12px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('\u2605', h.door * T + T / 2, y0 + ht - 54); }
    for (const px of [x0 + 10, x0 + w - 16]) { ctx.fillStyle = c[2]; ctx.fillRect(px, wy + 8, 6, ht - (wy - y0) - 14); }
  }
}
export function drawGate(gt, t, theme) {
  const ctx = C(), X = gt.x * T, Y = gt.y * T, open = G.st && G.st.flags[gt.flag];
  if (open) { ctx.fillStyle = 'rgba(159,227,216,.18)'; ctx.fillRect(X + 4, Y + T - 8, T - 8, 4); return; }
  const gl = .7 + .3 * Math.sin(t * 2.4 + gt.x);
  ell(ctx, X + T / 2, Y + T - 4, 22, 6, 'rgba(0,0,0,.3)');
  const col = theme && theme.snow ? ['#b9d8ff', '#e6f2ff'] : ['#7fd3c3', '#c8f4ec'];
  for (const [dx, h, w] of [[-14, 30, 8], [-4, 46, 10], [8, 38, 9], [17, 26, 7]]) {
    const x = X + T / 2 + dx;
    ctx.fillStyle = col[0]; ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(x - w, Y + T - 4); ctx.lineTo(x, Y + T - 4 - h); ctx.lineTo(x + w, Y + T - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col[1]; ctx.globalAlpha = .6 * gl; ctx.beginPath(); ctx.moveTo(x - w * .5, Y + T - 4); ctx.lineTo(x, Y + T - 4 - h); ctx.lineTo(x - w * .1, Y + T - 4); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
}
export function drawRiddle(r, t, solved) {
  const ctx = C(), cx = r.x * T + T / 2, by = r.y * T + T - 6, gl = solved ? .9 : .4 + .4 * Math.sin(t * 2 + r.x);
  ell(ctx, cx + 4, by, 18, 6, 'rgba(0,0,0,.3)');
  ctx.fillStyle = '#7f7a70'; rr(ctx, cx - 15, by - 40, 30, 40, [12, 12, 3, 3]); ctx.fill();
  ctx.fillStyle = '#9a958a'; rr(ctx, cx - 15, by - 40, 10, 40, [12, 0, 0, 3]); ctx.fill();
  ctx.strokeStyle = `rgba(159,227,216,${gl})`; ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx - 7, by - 32 + k * 9); ctx.lineTo(cx + 7, by - 32 + k * 9); ctx.stroke(); }
  if (!solved) { ctx.fillStyle = '#ffd84a'; ctx.font = '900 14px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', cx, by - 46 + Math.sin(t * 3) * 2); }
}

export function drawFence(map, f) {
  const ctx = C(), x0 = f.x * T, by = f.y * T + T - 12, right = map.at(f.x + 1, f.y) === 'f';
  ctx.fillStyle = 'rgba(20,60,25,.22)'; ctx.fillRect(x0, by - 2, T, 6);
  ctx.fillStyle = '#b9864f'; ctx.fillRect(x0, by - 22, right ? T : T - 8, 5); ctx.fillRect(x0, by - 12, right ? T : T - 8, 5);
  for (const px of right ? [x0 + 4, x0 + T / 2 + 4] : [x0 + 4, x0 + T / 2 + 4, x0 + T - 6]) {
    ctx.fillStyle = '#d8a468'; rr(ctx, px - 4, by - 28, 9, 28, [4, 4, 1, 1]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(px - 3, by - 25, 2, 20);
  }
}

export function drawSign(p) {
  const ctx = C(), cx = p.x * T + T / 2, by = p.y * T + T - 8;
  ell(ctx, cx + 4, by, 16, 5, 'rgba(20,60,25,.25)');
  ctx.fillStyle = '#7a5232'; ctx.fillRect(cx - 3, by - 20, 6, 20);
  rr(ctx, cx - 19, by - 38, 38, 22, 5); ctx.fill();
  ctx.fillStyle = '#dcae70'; rr(ctx, cx - 16, by - 35, 32, 16, 3); ctx.fill();
  ctx.fillStyle = '#9b7146'; ctx.fillRect(cx - 11, by - 30, 22, 2.5); ctx.fillRect(cx - 11, by - 25, 15, 2.5);
}

export function drawGrass(map, o, t) {
  const ctx = C(), key = o.x + ',' + o.y, r = map.rustle[key] || 0, x0 = o.x * T, y0 = o.y * T;
  ell(ctx, x0 + T / 2, y0 + T - 7, 24, 8, 'rgba(30,80,30,.35)');
  ctx.lineCap = 'round';
  for (const b of map.blades[key]) {
    const sw = Math.sin(t * 1.8 + o.x * .7 + o.y * .4 + b.ph) * 2.5 + r * Math.sin(t * 28 + b.ph) * 7;
    const bx = x0 + b.dx, by = y0 + b.dy;
    const gc = map.theme ? map.theme.grass : ['#358232', '#77cc55'];
    ctx.strokeStyle = gc[0]; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + sw * .3, by - b.h * .6, bx + sw, by - b.h); ctx.stroke();
    ctx.strokeStyle = gc[1]; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(bx - 1, by - 2); ctx.quadraticCurveTo(bx - 1 + sw * .3, by - b.h * .6, bx - 1 + sw, by - b.h + 1); ctx.stroke();
  }
}

export function drawLantern(o, t, dusk) {
  const ctx = C(), cx = o.x * T + T / 2, by = o.y * T + T - 8, f = .9 + .1 * Math.sin(t * 9 + o.ph);
  ell(ctx, cx + 5, by, 13, 4.5, 'rgba(20,60,25,.28)');
  ctx.fillStyle = '#5a3d27'; ctx.fillRect(cx - 2.5, by - 36, 5, 36);
  ctx.fillStyle = '#7a5434'; ctx.fillRect(cx - 2.5, by - 36, 2, 36);
  ctx.fillStyle = '#4a3220'; rr(ctx, cx - 8, by - 37, 16, 4, 2); ctx.fill();
  ctx.fillStyle = `rgb(255,${Math.round(196 + 30 * dusk * f)},${Math.round(110 + 40 * dusk)})`; rr(ctx, cx - 7, by - 52, 14, 16, 3); ctx.fill();
  ctx.fillStyle = `rgba(255,248,220,${.45 + .5 * dusk * f})`; rr(ctx, cx - 3.5, by - 49, 7, 10, 2); ctx.fill();
  ctx.fillStyle = '#4a3220'; ctx.fillRect(cx - 7, by - 45, 14, 1.5);
  ctx.beginPath(); ctx.moveTo(cx - 10, by - 51); ctx.lineTo(cx, by - 59); ctx.lineTo(cx + 10, by - 51); ctx.closePath(); ctx.fill();
  circ(ctx, cx, by - 60, 2, '#4a3220');
}

export function drawRock(o) {
  const ctx = C(), cx = o.x * T + T / 2, by = o.y * T + T - 6, s = o.s, c = o.col || ['#7f7a70', '#8f8a80', '#a7a296'];
  ell(ctx, cx + 6, by, 24 * s, 8 * s, 'rgba(20,50,25,.3)');
  circ(ctx, cx - 8 * s, by - 14 * s, 15 * s, c[0]);
  circ(ctx, cx + 8 * s, by - 18 * s, 19 * s, c[1]);
  circ(ctx, cx + 3 * s, by - 24 * s, 11 * s, c[2]);
  circ(ctx, cx - 1 * s, by - 29 * s, 4 * s, 'rgba(255,255,240,.35)');
}

export function drawPouch(i, t) {
  const ctx = C(), cx = i.x * T + T / 2, by = i.y * T + T - 10;
  ell(ctx, cx + 3, by + 2, 13, 4.5, 'rgba(20,50,25,.3)');
  ctx.fillStyle = '#c98f52'; rr(ctx, cx - 11, by - 18, 22, 19, [9, 9, 8, 8]); ctx.fill();
  ctx.fillStyle = '#e0aa6a'; rr(ctx, cx - 8, by - 15, 7, 11, 4); ctx.fill();
  ctx.fillStyle = '#8a603a'; rr(ctx, cx - 7, by - 22, 14, 5, 2); ctx.fill();
  ctx.fillStyle = '#c98f52'; ctx.beginPath(); ctx.moveTo(cx - 6, by - 22); ctx.lineTo(cx - 9, by - 29); ctx.lineTo(cx + 9, by - 29); ctx.lineTo(cx + 6, by - 22); ctx.closePath(); ctx.fill();
  const tw = Math.max(0, Math.sin(t * 3 + i.x));
  if (tw > .4) { const a = (tw - .4) / .6, sx = cx + 10, sy = by - 30; ell(ctx, sx, sy, 6 * a, 1.2, `rgba(255,250,220,${a})`); ell(ctx, sx, sy, 1.2, 6 * a, `rgba(255,250,220,${a})`); }
}

export function drawGlowcap(o, t) {
  const ctx = C(), cx = o.x * T + T / 2, by = o.y * T + T - 10;
  for (let k = 0; k < o.n; k++) {
    const x = cx + (k - (o.n - 1) / 2) * 13, h = 10 + ((k + o.x) % 3) * 5, sw = Math.sin(t * 1.5 + o.ph + k) * 1.2, r = 7 + ((k + o.y) % 2) * 2;
    ell(ctx, x + 2, by + 1, r, 2.5, 'rgba(10,30,30,.3)');
    ctx.fillStyle = '#efe6d2'; rr(ctx, x - 2.5, by - h, 5, h, 2); ctx.fill();
    ctx.fillStyle = '#3fb0d9'; ctx.beginPath(); ctx.ellipse(x + sw, by - h, r, r * .45, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#7fe3ff'; ctx.beginPath(); ctx.ellipse(x + sw, by - h, r, r * .8, 0, Math.PI, 0); ctx.fill();
    circ(ctx, x + sw - r * .35, by - h - r * .35, 1.6, '#e8fbff'); circ(ctx, x + sw + r * .3, by - h - r * .2, 1.2, '#e8fbff');
  }
}
export function drawChest(c, open) {
  const ctx = C(), X = c.x * T, by = c.y * T + T - 8;
  ell(ctx, X + T / 2 + 3, by + 1, 20, 5, 'rgba(10,30,20,.35)');
  ctx.fillStyle = '#7a5232'; rr(ctx, X + 8, by - 22, T - 16, 22, 4); ctx.fill();
  ctx.fillStyle = '#f2c94c'; ctx.fillRect(X + 8, by - 13, T - 16, 3); ctx.fillRect(X + T / 2 - 2, by - 22, 4, 22);
  if (open) { ctx.fillStyle = '#2b1a10'; rr(ctx, X + 10, by - 26, T - 20, 6, 2); ctx.fill(); ctx.fillStyle = '#8a603a'; rr(ctx, X + 8, by - 40, T - 16, 14, [6, 6, 1, 1]); ctx.fill(); }
  else { ctx.fillStyle = '#8a603a'; rr(ctx, X + 7, by - 32, T - 14, 12, [8, 8, 2, 2]); ctx.fill(); ctx.fillStyle = '#f2c94c'; ctx.fillRect(X + T / 2 - 2, by - 32, 4, 12); circ(ctx, X + T / 2, by - 18, 3, '#ffe49c'); }
}
export function drawBoulder(b) {
  const ctx = C(), x = (b.sx + (b.x - b.sx) * b.prog) * T + T / 2, by = (b.sy + (b.y - b.sy) * b.prog) * T + T - 6;
  ell(ctx, x + 5, by, 22, 7, 'rgba(10,30,20,.35)');
  circ(ctx, x, by - 18, 20, '#7f7a70'); circ(ctx, x - 3, by - 21, 17, '#999386');
  circ(ctx, x - 4, by - 33, 10, '#5aa743'); circ(ctx, x + 7, by - 31, 7, '#6fbf4f'); circ(ctx, x - 12, by - 27, 6, '#4f9a3c');
  circ(ctx, x - 9, by - 22, 3, 'rgba(255,255,240,.3)');
}
// ---------- field-skill obstacles, hidden holes and Lumen shards ----------
// fx: {k: 0..1, dx, dy} while a field skill is clearing this obstacle.
export function drawObstacle(o, t, fx) {
  const ctx = C(), cx = o.x * T + T / 2, by = o.y * T + T - 6, k = fx ? fx.k : 0, r = seeded(Math.floor(o.seed) + 3);
  if (o.c === 'v') {
    if (k >= 1) return;
    ctx.save();
    const fly = Math.max(0, k - .25) / .75;
    ctx.translate(cx + (fx ? fx.dx : 0) * fly * 70, by - fly * 40); ctx.rotate((fx ? (fx.dx || 1) : 0) * fly * 2.4); ctx.scale(1.18 * (1 - fly * .5), 1.18 * (1 - fly * .5)); ctx.globalAlpha = 1 - fly;
    const sw = Math.sin(t * 1.6 + o.seed) * 1.2 + (k > 0 && k < .25 ? Math.sin(t * 60) * 3 : 0);
    ell(ctx, 4, 0, 24, 7, 'rgba(20,40,20,.3)');
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = -Math.PI * (.15 + i * .14), L = 18 + r() * 10; ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(Math.cos(a) * L * .6 + sw, -8 + Math.sin(a) * L * .4, Math.cos(a) * L + sw, -8 + Math.sin(a) * L); ctx.stroke(); }
    for (const [dx, dy, rr2, c] of [[-12, -12, 11, '#2f5a2a'], [11, -13, 12, '#2f5a2a'], [0, -20, 13, '#3c6e33'], [-8, -26, 9, '#4f8a3e'], [9, -27, 8, '#4f8a3e'], [1, -33, 6, '#5e9c48']]) circ(ctx, dx + sw * (-dy / 30), dy, rr2, c);
    ctx.fillStyle = '#e8dcc0';
    for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, d = 8 + r() * 11, x = Math.cos(a) * d + sw * .5, y = -18 + Math.sin(a) * d * .9; ctx.beginPath(); ctx.moveTo(x, y - 2.5); ctx.lineTo(x + 2, y + 1.5); ctx.lineTo(x - 2, y + 1.5); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 4; i++) circ(ctx, -10 + r() * 20, -30 + r() * 18, 2.2, '#9a2a5a');
    ctx.restore();
  } else if (o.c === 'q') {
    if (k >= .55) return;
    const sh = k > 0 ? (Math.random() - .5) * 5 * Math.min(1, k * 4) : 0, s = 1.12;
    ell(ctx, cx + 6, by, 26 * s, 8 * s, 'rgba(20,30,25,.32)');
    circ(ctx, cx - 9 * s + sh, by - 15 * s, 16 * s, '#76716a'); circ(ctx, cx + 9 * s + sh, by - 19 * s, 19 * s, '#8a857c'); circ(ctx, cx + 2 * s + sh, by - 27 * s, 13 * s, '#a29d92');
    circ(ctx, cx - 3 * s + sh, by - 33 * s, 4 * s, 'rgba(255,255,240,.3)');
    ctx.strokeStyle = '#3e3a34'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pts of [[[-2, -40], [3, -30], [-3, -22], [4, -12], [1, -4]], [[3, -30], [12, -26], [18, -30]], [[-3, -22], [-13, -18], [-18, -22]], [[4, -12], [13, -8]]]) {
      ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(cx + x * s + sh, by + y * s) : ctx.moveTo(cx + x * s + sh, by + y * s)); ctx.stroke();
    }
  } else if (o.c === 'n') {
    if (k >= 1) return;
    const cy = by - 22, a = 1 - k;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34); g.addColorStop(0, `rgba(4,4,10,${.95 * a})`); g.addColorStop(.7, `rgba(8,8,16,${.8 * a})`); g.addColorStop(1, 'rgba(8,8,16,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 34, 30, 0, 0, Math.PI * 2); ctx.fill();
    const burn = k > 0 ? `rgba(255,${Math.round(200 - 120 * k)},80,${a})` : 'rgba(225,232,245,.75)';
    ctx.strokeStyle = burn; ctx.lineWidth = 1.2;
    const N = 8, sp = i => { const ang = i / N * Math.PI * 2 + .2; return [Math.cos(ang), Math.sin(ang) * .9]; };
    for (let i = 0; i < N; i++) { const [ux, uy] = sp(i); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + ux * 28, cy + uy * 28); ctx.stroke(); }
    for (const R of [7, 14, 21]) { ctx.beginPath(); for (let i = 0; i <= N; i++) { const [ux, uy] = sp(i % N), [vx, vy] = sp((i + 1) % N); if (!i) ctx.moveTo(cx + ux * R, cy + uy * R); const mx = cx + (ux + vx) / 2 * R * .82, my = cy + (uy + vy) / 2 * R * .82; ctx.quadraticCurveTo(mx, my, cx + vx * R, cy + vy * R); } ctx.stroke(); }
    if (!k) { const bl = (t + o.seed) % 5 < .15; if (!bl) { circ(ctx, cx - 5, cy + 2, 1.8, 'rgba(255,220,120,.85)'); circ(ctx, cx + 5, cy + 2, 1.8, 'rgba(255,220,120,.85)'); } }
  }
}
// What is left once an obstacle is cleared: a hidden hole, or a torch where the webs were.
export function drawCleared(o, t, hole) {
  const ctx = C(), cx = o.x * T + T / 2, cy = o.y * T + T / 2 + 4;
  if (hole) {
    ell(ctx, cx, cy + 2, 22, 13, 'rgba(60,40,20,.35)');
    ell(ctx, cx, cy, 19, 11, '#3a2a1c'); ell(ctx, cx, cy + 1, 16, 8.5, '#120c08');
    ctx.strokeStyle = '#a8794a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 6, cy - 9); ctx.lineTo(cx - 5, cy + 6); ctx.moveTo(cx + 6, cy - 9); ctx.lineTo(cx + 5, cy + 6); ctx.stroke();
    ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx - 6, cy - 6 + k * 5); ctx.lineTo(cx + 6, cy - 6 + k * 5); ctx.stroke(); }
    const p = .5 + .5 * Math.sin(t * 2 + o.x); ell(ctx, cx, cy + 4, 9, 3, `rgba(127,227,216,${.18 + .15 * p})`);
    if (o.c === 'v') for (let k = 0; k < 4; k++) circ(ctx, cx - 18 + k * 12, cy + 9 - (k % 2) * 3, 3, '#4f8a3e');
    if (o.c === 'q') for (let k = 0; k < 4; k++) circ(ctx, cx - 17 + k * 11, cy + 10 - (k % 2) * 3, 3.2, '#8a857c');
    return;
  }
  if (o.c === 'n') {
    const by = o.y * T + T - 8;
    ell(ctx, cx + 2, by, 9, 3, 'rgba(0,0,0,.35)');
    ctx.fillStyle = '#5a3d27'; rr(ctx, cx - 2.5, by - 30, 5, 30, 2); ctx.fill();
    ctx.fillStyle = '#7a5232'; rr(ctx, cx - 6, by - 34, 12, 6, 2); ctx.fill();
    const f = Math.sin(t * 9 + o.x) * 1.5;
    ctx.fillStyle = '#f08a3c'; ctx.beginPath(); ctx.moveTo(cx - 5, by - 34); ctx.quadraticCurveTo(cx - 5, by - 44, cx + f, by - 50); ctx.quadraticCurveTo(cx + 5, by - 44, cx + 5, by - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe48a'; ctx.beginPath(); ctx.moveTo(cx - 2.5, by - 34); ctx.quadraticCurveTo(cx - 2, by - 40, cx + f * .5, by - 44); ctx.quadraticCurveTo(cx + 2, by - 40, cx + 2.5, by - 34); ctx.closePath(); ctx.fill();
  }
}
export function drawShard(s, t) {
  const ctx = C(), cx = s.x * T + T / 2, by = s.y * T + T - 8, y = by - 26 + Math.sin(t * 2.4 + s.x) * 3, w = 3 + 8 * Math.abs(Math.cos(t * 1.3 + s.y)), h = 15;
  ell(ctx, cx + 2, by, 10 - (y - by + 26) * .3, 3, 'rgba(20,40,50,.3)');
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, y, 26, .3 + .1 * Math.sin(t * 3 + s.x), '127,227,216'); ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createLinearGradient(cx - w, y - h, cx + w, y + h); g.addColorStop(0, '#f2fffd'); g.addColorStop(.45, '#8fe6da'); g.addColorStop(1, '#3a8fb0');
  ctx.fillStyle = g; ctx.strokeStyle = 'rgba(20,70,80,.75)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx, y - h); ctx.lineTo(cx + w, y - 3); ctx.lineTo(cx, y + h); ctx.lineTo(cx - w, y - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, y - h + 2); ctx.lineTo(cx + w * .3, y - 3); ctx.lineTo(cx, y + h - 3); ctx.stroke();
  const tw = Math.max(0, Math.sin(t * 3.3 + s.x * 2));
  if (tw > .5) { const a = (tw - .5) / .5, sx = cx + 9, sy = y - 13; ell(ctx, sx, sy, 6 * a, 1.2, `rgba(255,255,255,${a})`); ell(ctx, sx, sy, 1.2, 6 * a, `rgba(255,255,255,${a})`); }
}

// ---------- treasure maps, record board, ghost ship ----------
export function drawMapPiece(p, t) {
  const ctx = C(), cx = p.x * T + T / 2, by = p.y * T + T - 10, b = Math.sin(t * 2.2 + p.x) * 1.5;
  ell(ctx, cx + 2, by + 2, 13, 4, 'rgba(30,25,15,.3)');
  ctx.save(); ctx.translate(cx, by - 8 + b); ctx.rotate(-.18);
  ctx.fillStyle = '#e8d4a0'; rr(ctx, -13, -6, 26, 12, 3); ctx.fill();
  ctx.fillStyle = '#d4bc84'; ctx.beginPath(); ctx.ellipse(-13, 0, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(13, 0, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c23a2e'; ctx.fillRect(-2, -6, 4, 12);
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(-5, 1); ctx.moveTo(5, -2); ctx.lineTo(9, 2); ctx.stroke();
  ctx.restore();
  const tw = Math.max(0, Math.sin(t * 2.6 + p.y)); if (tw > .6) { const a = (tw - .6) / .4; ell(ctx, cx + 11, by - 18, 5 * a, 1, `rgba(255,250,220,${a})`); ell(ctx, cx + 11, by - 18, 1, 5 * a, `rgba(255,250,220,${a})`); }
}
export function drawDigX(d, t) {
  const ctx = C(), cx = d.x * T + T / 2, cy = d.y * T + T / 2 + 4, p = .5 + .5 * Math.sin(t * 3);
  ell(ctx, cx, cy, 16, 8, 'rgba(90,60,30,.25)');
  ctx.strokeStyle = `rgba(200,40,30,${.75 + .25 * p})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 10, cy - 7); ctx.lineTo(cx + 10, cy + 7); ctx.moveTo(cx + 10, cy - 7); ctx.lineTo(cx - 10, cy + 7); ctx.stroke();
  for (let k = 0; k < 3; k++) circ(ctx, cx - 14 + k * 14, cy + 9 - (k % 2) * 16, 2, 'rgba(120,90,50,.6)');
}
export function drawRecordBoard(b, t) {
  const ctx = C(), cx = b.x * T + T / 2, by = b.y * T + T - 4;
  ell(ctx, cx + 3, by, 22, 6, 'rgba(6,6,18,.45)');
  ctx.fillStyle = '#5a3d27'; ctx.fillRect(cx - 16, by - 20, 4, 20); ctx.fillRect(cx + 12, by - 20, 4, 20);
  ctx.fillStyle = '#c9a24a'; rr(ctx, cx - 21, by - 62, 42, 44, 5); ctx.fill();
  ctx.fillStyle = '#23253a'; rr(ctx, cx - 17, by - 58, 34, 36, 3); ctx.fill();
  ctx.fillStyle = '#ffe48a'; ctx.font = '900 9px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⏱', cx, by - 47);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = k ? 'rgba(232,228,220,.55)' : '#ffe48a'; ctx.fillRect(cx - 12, by - 41 + k * 6, 24 - k * 5, 2.2); }
  ctx.textAlign = 'left';
  const tw = Math.max(0, Math.sin(t * 2 + 1.3)); if (tw > .6) { const a = (tw - .6) / .4; ell(ctx, cx + 18, by - 62, 6 * a, 1.2, `rgba(255,250,220,${a})`); ell(ctx, cx + 18, by - 62, 1.2, 6 * a, `rgba(255,250,220,${a})`); }
}
// The Lantern Wraith: a see-through ghost ship anchored off Saltspray Shore at night.
export function drawGhostShip(t, a) {
  const ctx = C(), x = 27 * T, y = 14.2 * T + Math.sin(t * .9) * 4, rock = Math.sin(t * .7) * .04;
  ctx.save(); ctx.globalAlpha = .82 * a; ctx.translate(x, y); ctx.rotate(rock);
  ctx.fillStyle = 'rgba(127,227,216,.12)'; ctx.beginPath(); ctx.ellipse(0, 6, 110, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3f6e78'; ctx.beginPath(); ctx.moveTo(-92, -14); ctx.lineTo(96, -20); ctx.lineTo(78, 8); ctx.lineTo(-74, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6fa3a8'; ctx.fillRect(-88, -18, 182, 6);
  for (let i = 0; i < 6; i++) circ(ctx, -60 + i * 26, -5, 4, `rgba(180,255,240,${.55 + .35 * Math.sin(t * 3 + i)})`);
  ctx.strokeStyle = '#4a7a80'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -18); ctx.lineTo(-30, -130); ctx.moveTo(34, -20); ctx.lineTo(34, -112); ctx.stroke();
  const sail = (mx, top, h, w) => { ctx.fillStyle = 'rgba(214,250,245,.62)'; ctx.beginPath(); ctx.moveTo(mx - w, top); ctx.quadraticCurveTo(mx + Math.sin(t * 1.3) * 6, top + h * .5, mx - w + 4, top + h); ctx.lineTo(mx + w - 6, top + h - 4); ctx.lineTo(mx + w - 10, top + h * .6); ctx.lineTo(mx + w - 3, top + h * .45); ctx.quadraticCurveTo(mx + w + Math.sin(t * 1.3) * 6, top + h * .2, mx + w, top); ctx.closePath(); ctx.fill(); };
  sail(-30, -122, 58, 34); sail(34, -104, 50, 28);
  ctx.fillStyle = '#7fe3d8'; ctx.beginPath(); ctx.moveTo(-30, -136); ctx.lineTo(-4, -130); ctx.lineTo(-30, -124); ctx.closePath(); ctx.fill();
  circ(ctx, 96, -26, 5, `rgba(255,240,180,${.7 + .3 * Math.sin(t * 4)})`);
  ctx.restore();
}

// ---------- Rune Hall ----------
// Trophies: gold when won, a dark silhouette under a glass dome when not.
const GOLD = {d: '#a8740e', m: '#e0aa22', l: '#ffe07a', w: '#fff6cc'}, DIM = {d: '#1c1d2e', m: '#2a2c42', l: '#35384f', w: '#40435e'};
function plinth(ctx, cx, by, w, h, won, k = 0) {
  ell(ctx, cx + 4, by, w * .6 + 4, 7, 'rgba(6,6,18,.5)');
  ctx.fillStyle = '#2a2c44'; rr(ctx, cx - w / 2 - 3, by - 8, w + 6, 8, 2); ctx.fill();
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, '#d9d3c6'); g.addColorStop(.45, '#f4f0e8'); g.addColorStop(1, '#a9a294');
  ctx.fillStyle = g; ctx.fillRect(cx - w / 2 + 3, by - h, w - 6, h - 8);
  ctx.fillStyle = 'rgba(120,110,95,.25)'; ctx.fillRect(cx - w / 2 + 7, by - h + 4, 2, h - 14); ctx.fillRect(cx + w / 2 - 9, by - h + 4, 2, h - 14);
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(cx - w / 2, by - h - 2, w, 4); ctx.fillRect(cx - w / 2 + 2, by - 11, w - 4, 2);
  ctx.fillStyle = '#f6f2ea'; rr(ctx, cx - w / 2 - 2, by - h - 6, w + 4, 5, 2); ctx.fill();
  ctx.fillStyle = won ? '#d9a514' : '#6a6450'; rr(ctx, cx - 8, by - h / 2 - 7, 16, 8, 2); ctx.fill();
  ctx.fillStyle = won ? '#ffe48a' : '#857e68'; ctx.fillRect(cx - 6, by - h / 2 - 4, 12, 1.5);
  if (k) for (let i = 0; i < 6; i++) circ(ctx, cx - 15 + i * 6, by - 15, 1.8, i < Math.round(k * 6) ? '#ffe48a' : '#4a4640');
  return by - h - 6;
}
function cup(ctx, cx, top, P, s, gems) {
  ctx.save(); ctx.translate(cx, top); ctx.scale(s, s);
  ctx.fillStyle = P.m; rr(ctx, -11, -6, 22, 6, 2); ctx.fill(); ctx.fillStyle = P.d; rr(ctx, -4, -17, 8, 12, 2); ctx.fill(); ell(ctx, 0, -17, 7, 2.5, P.m);
  ctx.strokeStyle = P.m; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(-17, -32, 7, Math.PI * .5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(17, -32, 7, -Math.PI * .5, Math.PI * .5); ctx.stroke();
  const g = ctx.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, P.d); g.addColorStop(.3, P.l); g.addColorStop(.55, P.m); g.addColorStop(1, P.d);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-18, -42); ctx.quadraticCurveTo(-17, -19, 0, -17); ctx.quadraticCurveTo(17, -19, 18, -42); ctx.closePath(); ctx.fill();
  ell(ctx, 0, -42, 18, 4.5, P.l); ell(ctx, 0, -41.5, 15, 2.8, P.d);
  ctx.strokeStyle = P.w; ctx.globalAlpha = .7; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -38); ctx.quadraticCurveTo(-11, -25, -5, -21); ctx.stroke(); ctx.globalAlpha = 1;
  gems.forEach((c, i) => { const x = -9 + i * 6; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, -33); ctx.lineTo(x + 2.4, -30); ctx.lineTo(x, -27); ctx.lineTo(x - 2.4, -30); ctx.closePath(); ctx.fill(); });
  ctx.restore();
}
function star(ctx, x, y, R, r, rot) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
function twinkle(ctx, x, y, t, ph, s = 1) {
  const a = Math.max(0, Math.sin(t * 2.2 + ph)); if (a < .2) return;
  const k = (a - .2) / .8; ell(ctx, x, y, 7 * k * s, 1.3, `rgba(255,252,230,${k})`); ell(ctx, x, y, 1.3, 7 * k * s, `rgba(255,252,230,${k})`);
}
const TROPHY_SP = {dragon: 'aurorix', serpent: 'abyssor'};
export function drawTrophy(r, t, id, won, k) {
  const ctx = C(), cx = r.x * T + T / 2, by = r.y * T + T - 2, grand = id === 'grand', P = won ? GOLD : DIM;
  const top = plinth(ctx, cx, by, grand ? 50 : 38, grand ? 36 : 30, won, grand ? k || 0 : 0);
  const S = grand ? 1.15 : 1.32; ctx.save(); ctx.translate(cx, top); ctx.scale(S, S); ctx.translate(-cx, -top);
  if (won) {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, cx, top - (grand ? 46 : 30), grand ? 90 : 56, .32 + .08 * Math.sin(t * 2 + r.x), '255,210,110');
    if (grand || id === 'champion') { ctx.save(); ctx.translate(cx, top - (grand ? 46 : 34)); ctx.rotate(t * .25); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); const g = ctx.createLinearGradient(0, 0, 0, -(grand ? 90 : 55)); g.addColorStop(0, 'rgba(255,230,150,.35)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(0, -(grand ? 90 : 55)); ctx.lineTo(3, 0); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (id === 'arena') cup(ctx, cx, top, P, 1, won ? ['#5aa743', '#3a87c2', '#ffd84a', '#a98b5e'] : [P.l, P.l, P.l, P.l]);
  else if (grand) cup(ctx, cx, top, P, 1.55, won ? ['#e2683c', '#3a87c2', '#5aa743', '#ffd84a'] : [P.l, P.l, P.l, P.l]);
  else if (id === 'lamp') {
    ell(ctx, cx, top - 1, 14, 4, P.d);
    const g = ctx.createLinearGradient(cx - 11, 0, cx + 11, 0); g.addColorStop(0, P.d); g.addColorStop(.35, P.l); g.addColorStop(1, P.m);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 11, top - 2); ctx.lineTo(cx - 7, top - 42); ctx.lineTo(cx + 7, top - 42); ctx.lineTo(cx + 11, top - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = won ? '#fff6e0' : P.w; for (const y of [12, 28]) { ctx.beginPath(); ctx.moveTo(cx - 10.5 + y * .1, top - y); ctx.lineTo(cx + 10.5 - y * .1, top - y); ctx.lineTo(cx + 10 - (y + 6) * .1, top - y - 6); ctx.lineTo(cx - 10 + (y + 6) * .1, top - y - 6); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = P.d; rr(ctx, cx - 10, top - 46, 20, 4, 1); ctx.fill();
    ctx.fillStyle = won ? '#fffbe0' : P.w; rr(ctx, cx - 6, top - 57, 12, 11, 2); ctx.fill();
    ctx.fillStyle = P.d; ctx.beginPath(); ctx.moveTo(cx - 9, top - 57); ctx.lineTo(cx, top - 67); ctx.lineTo(cx + 9, top - 57); ctx.closePath(); ctx.fill(); circ(ctx, cx, top - 68, 2.2, P.l);
    if (won) { ctx.globalCompositeOperation = 'lighter'; const a = t * 1.3, L = 70, y0 = top - 52; for (const o of [0, Math.PI]) { const g2 = ctx.createRadialGradient(cx, y0, 2, cx, y0, L); g2.addColorStop(0, 'rgba(255,240,180,.55)'); g2.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(cx, y0); ctx.lineTo(cx + Math.cos(a + o - .16) * L, y0 + Math.sin(a + o - .16) * L * .35); ctx.lineTo(cx + Math.cos(a + o + .16) * L, y0 + Math.sin(a + o + .16) * L * .35); ctx.closePath(); ctx.fill(); } glow(ctx, cx, y0, 22, .7, '255,246,200'); ctx.globalCompositeOperation = 'source-over'; }
  } else if (id === 'champion') {
    ctx.fillStyle = P.d; rr(ctx, cx - 3, top - 18, 6, 18, 2); ctx.fill(); ell(ctx, cx, top - 1, 10, 3, P.m);
    const sy = top - 36, rot = Math.sin(t * .8) * .08;
    const g = ctx.createLinearGradient(cx - 20, sy - 20, cx + 20, sy + 20); g.addColorStop(0, P.w); g.addColorStop(.4, P.l); g.addColorStop(1, P.d);
    ctx.fillStyle = g; star(ctx, cx, sy, 21, 9, rot); ctx.fill(); ctx.strokeStyle = P.d; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = won ? '#fffbe0' : P.l; star(ctx, cx, sy, 9, 4, rot); ctx.fill();
  } else if (id === 'crown') {
    ctx.fillStyle = won ? '#b8323e' : P.m; rr(ctx, cx - 17, top - 12, 34, 12, 6); ctx.fill();
    ctx.fillStyle = won ? '#d9475a' : P.l; rr(ctx, cx - 14, top - 12, 28, 4, 3); ctx.fill();
    for (const x of [-16, 16]) circ(ctx, cx + x, top - 2, 2.5, P.m);
    const g = ctx.createLinearGradient(cx - 14, 0, cx + 14, 0); g.addColorStop(0, P.d); g.addColorStop(.35, P.l); g.addColorStop(1, P.m);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 13, top - 12); ctx.lineTo(cx - 14, top - 32); ctx.lineTo(cx - 7, top - 24); ctx.lineTo(cx, top - 36); ctx.lineTo(cx + 7, top - 24); ctx.lineTo(cx + 14, top - 32); ctx.lineTo(cx + 13, top - 12); ctx.closePath(); ctx.fill();
    for (const [x, y] of [[-14, -33], [0, -37], [14, -33]]) circ(ctx, cx + x, top + y, 2.6, P.w);
    ctx.fillStyle = P.d; ctx.fillRect(cx - 13, top - 17, 26, 2);
    for (const x of [-8, 0, 8]) { ctx.fillStyle = won ? '#8fe6da' : P.l; ctx.beginPath(); ctx.moveTo(cx + x, top - 22); ctx.lineTo(cx + x + 2.6, top - 18.5); ctx.lineTo(cx + x, top - 15); ctx.lineTo(cx + x - 2.6, top - 18.5); ctx.closePath(); ctx.fill(); }
  } else if (TROPHY_SP[id]) {
    ctx.fillStyle = P.d; rr(ctx, cx - 14, top - 5, 28, 5, 2); ctx.fill();
    drawCreature(ctx, TROPHY_SP[id], cx, top - 4, id === 'dragon' ? .36 : .4, 1.3, {tint: won ? '214,166,40,.72' : '24,24,40,.94', flip: r.x < 7});
  }
  if (won) { const H = grand ? 80 : 56; twinkle(ctx, cx - 16, top - H * .7, t, r.x); twinkle(ctx, cx + 15, top - H * .4, t, r.x + 2.1); twinkle(ctx, cx + 4, top - H, t, r.x + 4.2, .8); }
  else {
    const H = grand ? 92 : 70, W = grand ? 30 : 22;
    ctx.fillStyle = 'rgba(150,175,240,.07)'; ctx.strokeStyle = 'rgba(190,210,255,.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - W, top); ctx.lineTo(cx - W, top - H + W); ctx.quadraticCurveTo(cx - W, top - H, cx, top - H); ctx.quadraticCurveTo(cx + W, top - H, cx + W, top - H + W); ctx.lineTo(cx + W, top); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - W + 5, top - 8); ctx.lineTo(cx - W + 5, top - H + W + 4); ctx.stroke();
  }
  ctx.restore();
}
// Banners, wall torches and a rose window that fills with colour as runes light up.
export function drawHall(map, t, frac) {
  const ctx = C(), Y = T, cx = map.heart ? map.heart.x * T + T / 2 : map.W * T / 2;
  for (const bx of [3, 4, 10, 11]) {
    const X = bx * T + T / 2, sw = Math.sin(t * .9 + bx) * 1.2;
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(X - 14, Y + 3, 28, 3);
    ctx.fillStyle = '#26306a'; ctx.beginPath(); ctx.moveTo(X - 11, Y + 5); ctx.lineTo(X + 11, Y + 5); ctx.lineTo(X + 11 + sw, Y + 38); ctx.lineTo(X + sw, Y + 31); ctx.lineTo(X - 11 + sw, Y + 38); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d9a514'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X + sw * .5, Y + 10); ctx.lineTo(X + sw * .6, Y + 26); ctx.moveTo(X - 5, Y + 14); ctx.lineTo(X + 5 + sw * .5, Y + 20); ctx.moveTo(X + 5, Y + 13); ctx.lineTo(X - 5 + sw * .5, Y + 22); ctx.stroke();
  }
  for (const tx of [1, 6, 8, 13]) {
    const X = tx * T + T / 2, base = Y + 26;
    ctx.fillStyle = '#5a4a3a'; rr(ctx, X - 5, base, 10, 6, 2); ctx.fill(); ctx.fillStyle = '#3a2e24'; ctx.fillRect(X - 1.5, base + 6, 3, 8);
    for (const [c, sc, ph] of [['#e2522c', 1, 0], ['#ff9a3c', .7, 1.3], ['#ffe48a', .4, 2.1]]) {
      const hh = (14 + 3 * Math.sin(t * 9 + ph + tx)) * sc, ww = 5 * sc;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X - ww, base); ctx.quadraticCurveTo(X - ww, base - hh * .5, X + Math.sin(t * 6 + ph) * 1.5, base - hh); ctx.quadraticCurveTo(X + ww, base - hh * .5, X + ww, base); ctx.closePath(); ctx.fill();
    }
  }
  const wy = Y + 4, R = 30, N = 12, lit = Math.round(frac * N);
  ctx.fillStyle = '#23253a'; ctx.beginPath(); ctx.arc(cx, wy, R + 5, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(cx, wy, R + 3, 0, Math.PI); ctx.lineTo(cx - R - 3, wy); ctx.fill();
  const cols = ['#e2683c', '#3a87c2', '#5aa743', '#ffd84a', '#9a8a6a', '#b9a3f0'];
  for (let i = 0; i < N; i++) {
    const a0 = i / N * Math.PI, a1 = (i + 1) / N * Math.PI, on = i < lit;
    ctx.fillStyle = on ? cols[i % cols.length] : '#3a3d58'; ctx.beginPath(); ctx.moveTo(cx, wy); ctx.arc(cx, wy, R, a0, a1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  circ(ctx, cx, wy, 8, frac >= 1 ? '#fffbe8' : '#4a4e7a'); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, wy, 8, 0, Math.PI * 2); ctx.stroke();
}
export function drawStall(n) {
  const ctx = C(), X = n.x * T, Y = n.y * T;
  ctx.fillStyle = '#8a603a'; ctx.fillRect(X - 14, Y - 20, 4, T + 8); ctx.fillRect(X + T + 10, Y - 20, 4, T + 8);
  for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#fff8e8' : '#e2683c'; ctx.fillRect(X - 16 + k * 14, Y - 26, 14, 14); }
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(X - 16, Y - 14, 84, 4);
  ctx.fillStyle = '#b07a48'; rr(ctx, X + T - 4, Y + 18, 22, 16, 3); ctx.fill();
  circ(ctx, X + T + 3, Y + 16, 4, '#f2b33c'); circ(ctx, X + T + 11, Y + 16, 4, '#f49ac1');
  // a hanging SHOP sign so the stall is easy to spot
  const sx = X + T / 2 + 10, sy = Y - 50;
  ctx.strokeStyle = '#5a3d27'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 18, Y - 26); ctx.lineTo(sx - 18, sy + 10); ctx.moveTo(sx + 18, Y - 26); ctx.lineTo(sx + 18, sy + 10); ctx.stroke();
  ctx.fillStyle = '#2b2a24'; rr(ctx, sx - 30, sy - 9, 60, 22, 6); ctx.fill(); ctx.fillStyle = '#ffd84a'; rr(ctx, sx - 28, sy - 7, 56, 18, 5); ctx.fill();
  ctx.fillStyle = '#2b2a24'; ctx.font = '900 12px Nunito, system-ui, sans-serif'; const fs = Math.min(12, 12 * 38 / ctx.measureText('SHOP').width); ctx.font = `900 ${fs.toFixed(1)}px Nunito, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SHOP', sx + 6, sy + 2);
  circ(ctx, sx - 17, sy + 2, 5, '#fff8e8'); ctx.fillStyle = '#f2b33c'; ctx.beginPath(); ctx.arc(sx - 17, sy + 2, 5, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#2b2a24'; ctx.fillRect(sx - 22, sy + 1.3, 10, 1.4);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
export function drawLighthouse(h, t, lit) {
  const ctx = C(), x0 = h.x * T, y0 = h.y * T, w = h.w * T, base = y0 + h.h * T - 4, top = y0 - T * .55, cx = x0 + w / 2;
  ell(ctx, cx + 12, base, w * .7, 12, 'rgba(10,30,20,.3)');
  const bw = w - 10, tw = w - 34;
  const lerpW = y => bw + (tw - bw) * (base - y) / (base - top);
  for (let k = 0; k < 5; k++) {
    const yA = base - (base - top) * k / 5, yB = base - (base - top) * (k + 1) / 5;
    ctx.fillStyle = k % 2 ? '#d9443f' : '#f6efe0';
    ctx.beginPath(); ctx.moveTo(cx - lerpW(yA) / 2, yA); ctx.lineTo(cx + lerpW(yA) / 2, yA); ctx.lineTo(cx + lerpW(yB) / 2, yB); ctx.lineTo(cx - lerpW(yB) / 2, yB); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.moveTo(cx + bw / 4, base); ctx.lineTo(cx + bw / 2, base); ctx.lineTo(cx + tw / 2, top); ctx.lineTo(cx + tw / 8, top); ctx.closePath(); ctx.fill();
  const dx = h.door * T + T / 2;
  ctx.fillStyle = '#5a3d27'; rr(ctx, dx - 12, base - 34, 24, 34, [12, 12, 1, 1]); ctx.fill();
  ctx.fillStyle = '#2b3a5c'; rr(ctx, cx - tw / 2 - 8, top - 6, tw + 16, 8, 3); ctx.fill();
  ctx.fillStyle = lit ? '#ffe49c' : '#5c6a85'; rr(ctx, cx - tw / 2 + 2, top - 30, tw - 4, 24, 3); ctx.fill();
  ctx.fillStyle = '#2b3a5c'; for (let k = 0; k < 4; k++) ctx.fillRect(cx - tw / 2 + 2 + k * (tw - 6) / 3, top - 30, 2, 24);
  ctx.fillStyle = '#d9443f'; ctx.beginPath(); ctx.moveTo(cx - tw / 2 - 2, top - 30); ctx.quadraticCurveTo(cx, top - 54, cx + tw / 2 + 2, top - 30); ctx.closePath(); ctx.fill();
  circ(ctx, cx, top - 46, 3, '#2b3a5c');
}

// ---------- characters ----------
// Player headwear for the different styles. Head centre (x, hy), radius 12.
const star5 = (ctx, cx, cy, r) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; ctx.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); };
function hairUnder(ctx, pal, x, hy, face, side, dir) {
  ctx.fillStyle = pal.hair;
  if (face === 'up') circ(ctx, x, hy + 1, 12, pal.hair);
  else if (face === 'down') { ctx.fillRect(x - 12, hy - 3, 3, 8); ctx.fillRect(x + 9, hy - 3, 3, 8); }
  else ctx.fillRect(x - dir * 10 - 2, hy - 3, 4, 9);
}
function drawHeadwear(ctx, pal, x, hy, face, side, dir, t) {
  const k = pal.head;
  if (k === 'wizard') {
    hairUnder(ctx, pal, x, hy, face, side, dir);
    const lean = side ? -dir * 7 : 5, sway = Math.sin(t * 2) * 1.2;
    ctx.fillStyle = pal.cap; ctx.beginPath(); ctx.moveTo(x - 11, hy - 5); ctx.quadraticCurveTo(x - 4, hy - 20, x + lean + sway, hy - 33); ctx.quadraticCurveTo(x + 4, hy - 20, x + 11, hy - 5); ctx.closePath(); ctx.fill();
    ell(ctx, x - (side ? dir * 2 : 0), hy - 5, side ? 16 : 18, 4.2, pal.capD);
    ctx.fillStyle = '#ffd84a'; if (face !== 'up') star5(ctx, x + (side ? dir * 2 : 0), hy - 15, 3.6);
    circ(ctx, x + lean + sway, hy - 33, 2.2, '#ffd84a');
  } else if (k === 'ranger') {
    hairUnder(ctx, pal, x, hy, face, side, dir);
    ell(ctx, x - (side ? dir * 1.5 : 0), hy - 5, side ? 17 : 20, side ? 4 : 5.5, pal.capD);
    ctx.fillStyle = pal.cap; rr(ctx, x - 9.5, hy - 18, 19, 14, 6); ctx.fill();
    ctx.fillStyle = '#3d2a17'; ctx.fillRect(x - 9.5, hy - 9, 19, 3);
    if (face !== 'up') { ctx.fillStyle = '#e2b13c'; ctx.beginPath(); ctx.ellipse(x + (side ? -dir * 6 : 6), hy - 10, 2, 5, side ? -dir * .6 : .5, 0, Math.PI * 2); ctx.fill(); }
  } else if (k === 'spiky') {
    ctx.fillStyle = pal.hair;
    if (face === 'up') circ(ctx, x, hy, 12.6, pal.hair);
    else { ctx.beginPath(); ctx.arc(x, hy - 1, 12.8, Math.PI, 0); ctx.fill(); }
    if (face === 'down') { ctx.fillRect(x - 12.8, hy - 2, 4, 7); ctx.fillRect(x + 8.8, hy - 2, 4, 7); }
    if (side) ctx.fillRect(x - dir * 12.8 - 2, hy - 2, 5, 9);
    const sp = side ? [[-10, -6, -dir * 10], [-4, -13, -dir * 9], [3, -14, -dir * 7], [9, -10, -dir * 5]] : [[-11, -5, -7], [-6, -12, -4], [0, -14, 0], [6, -12, 4], [11, -5, 7]];
    for (const [ox, oy, tip] of sp) { const bx = x + (side ? -dir * ox : ox); ctx.beginPath(); ctx.moveTo(bx - 4, hy + oy + 4); ctx.lineTo(bx + tip * .3 + (side ? 0 : 0), hy + oy - 9); ctx.lineTo(bx + 4, hy + oy + 4); ctx.closePath(); ctx.fill(); }
    if (face === 'down') { ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x - 6, hy - 9, 5, 2); }
  } else if (k === 'sailor') {
    hairUnder(ctx, pal, x, hy, face, side, dir);
    ctx.fillStyle = pal.cap; ctx.beginPath(); ctx.ellipse(x, hy - 12, 14.5, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.capD; rr(ctx, x - 11.5, hy - 11, 23, 7, 2.5); ctx.fill();
    ctx.fillStyle = '#2b2a24';
    if (face === 'down') { rr(ctx, x - 9, hy - 5, 18, 3.4, 1.7); ctx.fill(); }
    else if (side) { rr(ctx, x + (dir > 0 ? 3 : -14), hy - 5, 11, 3.4, 1.7); ctx.fill(); }
    if (face !== 'up') circ(ctx, x + (side ? dir * 5 : 0), hy - 7.5, 1.8, '#ffd84a');
  } else if (k === 'hood') {
    ctx.fillStyle = pal.cap;
    if (face === 'up') { circ(ctx, x, hy - 1, 14.6, pal.cap); ctx.beginPath(); ctx.moveTo(x - 5, hy - 13); ctx.lineTo(x, hy - 21); ctx.lineTo(x + 5, hy - 13); ctx.fill(); }
    else {
      const cx = x - (side ? dir * 2 : 0);
      ctx.beginPath(); ctx.arc(cx, hy - 1, 14.6, Math.PI * .92, Math.PI * 2.08); ctx.arc(x + (side ? dir * 3 : 0), hy + 1, 10.4, Math.PI * 2.1, Math.PI * .9, true); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 4, hy - 14); ctx.lineTo(cx - (side ? dir * 8 : 0), hy - 22); ctx.lineTo(cx + 4, hy - 14); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.arc(x + (side ? dir * 3 : 0), hy + 1, 10.4, Math.PI * 1.1, Math.PI * 1.9); ctx.lineTo(x + (side ? dir * 3 : 0), hy - 4); ctx.fill();
    }
  }
}

export function drawChar(x, fy, face, phase, moving, pal, t, opt = {}) {
  const ctx = C();
  const bob = moving ? -Math.abs(Math.sin(phase)) * 2.5 : Math.sin(t * 2.2) * .6;
  const sw = moving ? Math.sin(phase) * 4 : 0, side = face === 'left' || face === 'right', dir = face === 'left' ? -1 : 1;
  ell(ctx, x, fy, 13, 5, 'rgba(20,50,25,.3)');
  ctx.fillStyle = '#3b3f5c';
  if (side) { rr(ctx, x - 5 + sw, fy - 11, 7, 11, 3); ctx.fill(); rr(ctx, x - 2 - sw, fy - 11, 7, 11, 3); ctx.fill(); }
  else { rr(ctx, x - 8, fy - 11 - Math.max(0, sw) * .7, 7, 11, 3); ctx.fill(); rr(ctx, x + 1, fy - 11 - Math.max(0, -sw) * .7, 7, 11, 3); ctx.fill(); }
  const by = fy - 27 + bob;
  const packW = pal.pack ? 14 : 10;
  if (side) { ctx.fillStyle = '#9b6b3f'; rr(ctx, x - dir * 13 - packW / 2, by + (pal.pack ? -4 : 2), packW, pal.pack ? 19 : 13, 4); ctx.fill(); }
  if (pal.cape) { // cloak behind the body; it sways a little when walking
    const sway = moving ? Math.sin(phase) * 1.5 : Math.sin(t * 2) * .5; ctx.fillStyle = pal.cape; ctx.beginPath();
    if (face === 'up') { ctx.moveTo(x - 12, by - 1); ctx.lineTo(x + 12, by - 1); ctx.lineTo(x + 15 + sway, fy - 6); ctx.lineTo(x - 15 + sway, fy - 6); }
    else if (side) { ctx.moveTo(x - dir * 2, by - 1); ctx.lineTo(x - dir * 11, by); ctx.lineTo(x - dir * (18 + sway), fy - 5); ctx.lineTo(x - dir * 4, fy - 8); }
    else { ctx.moveTo(x - 12, by); ctx.lineTo(x + 12, by); ctx.lineTo(x + 15, fy - 8); ctx.lineTo(x - 15, fy - 8); }
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = pal.body; rr(ctx, x - 11, by, 22, 18, 7); ctx.fill();
  ctx.fillStyle = pal.bodyL; rr(ctx, x - 9, by + 3, 5, 11, 3); ctx.fill();
  if (face === 'up') { ctx.fillStyle = '#9b6b3f'; rr(ctx, x - (pal.pack ? 12 : 9), by + (pal.pack ? -4 : 2), pal.pack ? 24 : 18, pal.pack ? 20 : 14, 5); ctx.fill(); ctx.fillStyle = '#b8854f'; ctx.fillRect(x - 6, by + 5, 12, 3); }
  const skin = pal.skin || '#f5cfa8', skinD = pal.skinD || '#f2c9a0';
  if (side) circ(ctx, x + sw * .6 * dir, by + 11, 3.6, skinD);
  else { circ(ctx, x - 12, by + 10 + sw * .5, 3.6, skinD); circ(ctx, x + 12, by + 10 - sw * .5, 3.6, skinD); }
  ctx.fillStyle = pal.scarf; rr(ctx, x - 11, by - 2, 22, 6, 3); ctx.fill();
  if (moving || face === 'up') { const tx = side ? x - dir * 12 : x + 5, flap = Math.sin(t * 14) * 2; rr(ctx, tx - 3, by + 1 + flap * .4, 7, 10, 3); ctx.fill(); }
  const hy = by - 10;
  if (pal.long) { // long hair and a ponytail, drawn behind the head
    const hc = pal.hair || '#5a3b2a', sway = Math.sin(t * 3 + (moving ? phase : 0)) * 2;
    if (face === 'down') { rr(ctx, x - 14, hy - 4, 28, 24, 9); ctx.fillStyle = hc; ctx.fill(); }
    else if (side) { ctx.fillStyle = hc; ctx.beginPath(); ctx.ellipse(x - dir * 12 + sway * .5, hy + 8, 6, 12, dir * .3, 0, Math.PI * 2); ctx.fill(); circ(ctx, x - dir * 9, hy + 1, 4, pal.scarf); }
  }
  if (pal.head === 'hood') circ(ctx, x - (side ? dir * 2 : 0), hy - 1, 15, pal.capD);
  circ(ctx, x, hy, 12, skin);
  if (pal.head && pal.head !== 'beanie') drawHeadwear(ctx, pal, x, hy, face, side, dir, t);
  else if (pal.hat === false) {
    ctx.fillStyle = pal.hair;
    if (face === 'up') circ(ctx, x, hy, 12.6, pal.hair);
    else { ctx.beginPath(); ctx.arc(x, hy - 1, 12.8, Math.PI, 0); ctx.fill(); }
    if (face === 'down') { ctx.fillRect(x - 12.8, hy - 2, 4, 10); ctx.fillRect(x + 8.8, hy - 2, 4, 10); }
    if (side) ctx.fillRect(x - dir * 12.8 - (dir > 0 ? 0 : 0) - 2, hy - 2, 5, 11);
    circ(ctx, x - (side ? dir * 6 : 0), hy - 13, 5.5, pal.hair);
    circ(ctx, x - (side ? dir * 6 : 0) - 1.5, hy - 14.5, 2, 'rgba(255,255,255,.25)');
  } else {
    if (face === 'up') circ(ctx, x, hy + 1, 12, pal.hair || '#5a3b2a');
    ctx.fillStyle = pal.hair || '#5a3b2a';
    if (face === 'down') { ctx.fillRect(x - 12, hy - 3, 3, 8); ctx.fillRect(x + 9, hy - 3, 3, 8); }
    if (side) ctx.fillRect(x - dir * 10 - 2, hy - 3, 4, 9);
    ctx.fillStyle = pal.cap; ctx.beginPath(); ctx.arc(x, hy - 1, 12.6, Math.PI, 0); ctx.fill();
    ctx.fillStyle = pal.capD;
    if (face === 'down') { rr(ctx, x - 12.5, hy - 3, 25, 4, 2); ctx.fill(); }
    else if (side) { rr(ctx, x + (dir > 0 ? 0 : -17), hy - 3, 17, 4, 2); ctx.fill(); }
    else { rr(ctx, x - 12.5, hy - 3, 25, 3, 1.5); ctx.fill(); }
    circ(ctx, x, hy - 14, 3.6, pal.pom);
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(x - 4, hy - 6, 4, Math.PI, Math.PI * 1.8); ctx.fill();
  }
  if (pal.long && face === 'up') { ctx.fillStyle = pal.hair || '#5a3b2a'; rr(ctx, x - 11, hy + 2, 22, 18, 8); ctx.fill(); circ(ctx, x, hy + 16, 5, pal.hair || '#5a3b2a'); circ(ctx, x, hy + 6, 3.5, pal.scarf); }
  if (pal.long && face === 'down') { ctx.strokeStyle = '#2b2a24'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 7, hy + 1.2); ctx.lineTo(x - 5.5, hy + 2); ctx.moveTo(x + 7, hy + 1.2); ctx.lineTo(x + 5.5, hy + 2); ctx.stroke(); }
  if (face === 'down') { circ(ctx, x - 4.5, hy + 3, 1.9, '#2b2a24'); circ(ctx, x + 4.5, hy + 3, 1.9, '#2b2a24'); ell(ctx, x - 7.5, hy + 7, 2.4, 1.4, 'rgba(240,120,110,.5)'); ell(ctx, x + 7.5, hy + 7, 2.4, 1.4, 'rgba(240,120,110,.5)'); }
  if (side) { circ(ctx, x + dir * 6, hy + 3, 1.9, '#2b2a24'); ell(ctx, x + dir * 5, hy + 7, 2.4, 1.4, 'rgba(240,120,110,.5)'); }
  if (opt.rod && !side) {
    const ux = x + 10, uy = by + 11, tx2 = x + 14, ty2 = face === 'up' ? by - 30 : by - 14;
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(tx2, ty2); ctx.stroke();
  }
  if (opt.rod && side) {
    const tipX = x + dir * 34, tipY = by - 20, bobX = x + dir * 40, bobY = fy + 10 + Math.sin(t * 2) * 1.5;
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x + dir * 4, by + 11); ctx.lineTo(tipX, tipY); ctx.stroke();
    if (opt.rodOnly) return;
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(bobX, tipY + 10, bobX, bobY); ctx.stroke();
    circ(ctx, bobX, bobY, 3, '#e2683c'); ctx.fillStyle = '#fff8e8'; ctx.fillRect(bobX - 3, bobY - 1, 6, 1.5);
  }
}

export function drawZappip(x, fy, s, t) {
  const ctx = C();
  ctx.save(); ctx.translate(x, fy); ctx.scale(s, s);
  ell(ctx, 0, 0, 12, 4, 'rgba(20,50,25,.3)');
  const b = -Math.abs(Math.sin(t * 9)) * 3;
  ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(-4, -26 + b); ctx.lineTo(2, -38 + b); ctx.lineTo(1, -31 + b); ctx.lineTo(8, -36 + b); ctx.lineTo(4, -24 + b); ctx.closePath(); ctx.fill();
  circ(ctx, 0, -14 + b, 13, '#8fa8f5'); circ(ctx, -2, -16 + b, 10, '#a9bdff'); ell(ctx, 0, -9 + b, 8, 5, '#e8eeff');
  ell(ctx, -13, -12 + b, 5, 3.4, '#6f88e0'); ell(ctx, 13, -12 + b, 5, 3.4, '#6f88e0');
  circ(ctx, -4.5, -17 + b, 3.4, '#2b2a24'); circ(ctx, 4.5, -17 + b, 3.4, '#2b2a24'); circ(ctx, -3.5, -18.2 + b, 1.2, '#fff'); circ(ctx, 5.5, -18.2 + b, 1.2, '#fff');
  ctx.fillStyle = '#f08a3c'; ctx.beginPath(); ctx.moveTo(-2.5, -12.5 + b); ctx.lineTo(2.5, -12.5 + b); ctx.lineTo(0, -9.5 + b); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------- interiors ----------
const BOOKS = ['#d9643f', '#3d8f9e', '#f2c94c', '#7b5cc4', '#46b37a', '#e8e0cc', '#c0504d'];
export function drawFurn(map, f, t) {
  const ctx = C(), X = f.x * T, Y = f.y * T, cx = X + T / 2, at = map.at;
  if (f.c === 'k') {
    const left = at(f.x - 1, f.y) === 'k', right = at(f.x + 1, f.y) === 'k';
    ell(ctx, cx, Y + T - 2, 24, 5, 'rgba(40,20,10,.25)');
    ctx.fillStyle = '#6e4a2c'; rr(ctx, X + (left ? 0 : 2), Y - 30, T - (left ? 0 : 2) - (right ? 0 : 2), T + 26, [left ? 0 : 5, right ? 0 : 5, right ? 0 : 3, left ? 0 : 3]); ctx.fill();
    ctx.fillStyle = '#4b311e'; ctx.fillRect(X + (left ? 0 : 6), Y - 26, T - (left ? 0 : 6) - (right ? 0 : 6), T + 16);
    const rnd = seeded(f.seed);
    for (let s = 0; s < 3; s++) {
      const sy = Y - 26 + s * 21, base = sy + 19;
      ctx.fillStyle = '#7a5232'; ctx.fillRect(X + (left ? 0 : 6), base, T - (left ? 0 : 6) - (right ? 0 : 6), 3);
      let bx = X + (left ? 1 : 8);
      while (bx < X + T - (right ? 1 : 10)) {
        const bw = 4 + Math.floor(rnd() * 4), bh = 11 + Math.floor(rnd() * 6);
        if (rnd() < .15) { bx += bw; continue; }
        ctx.fillStyle = BOOKS[Math.floor(rnd() * BOOKS.length)]; ctx.fillRect(bx, base - bh, Math.min(bw, X + T - (right ? 0 : 8) - bx), bh);
        ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(bx, base - bh + 3, Math.min(bw, 2), 2);
        bx += bw + 1;
      }
    }
  } else if (f.c === 'B') {
    if (at(f.x, f.y - 1) === 'B') return;
    ell(ctx, cx + 4, Y + 2 * T - 6, 22, 6, 'rgba(40,20,10,.28)');
    ctx.fillStyle = '#8a603a'; rr(ctx, X + 3, Y - 6, T - 6, 2 * T - 4, 7); ctx.fill();
    ctx.fillStyle = '#6e4a2c'; rr(ctx, X + 3, Y - 14, T - 6, 18, [9, 9, 2, 2]); ctx.fill();
    ctx.fillStyle = '#fff8e8'; rr(ctx, X + 7, Y + 2, T - 14, 2 * T - 20, 5); ctx.fill();
    ctx.fillStyle = '#ffffff'; rr(ctx, X + 10, Y + 5, T - 20, 13, 6); ctx.fill();
    ctx.fillStyle = 'rgba(150,130,110,.25)'; ctx.fillRect(X + 12, Y + 15, T - 24, 2);
    ctx.fillStyle = map.def.blanket || '#5a8ad0'; rr(ctx, X + 6, Y + 24, T - 12, 2 * T - 40, [4, 4, 6, 6]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(X + 6, Y + 24, T - 12, 6);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; for (let k = 0; k < 3; k++) ctx.fillRect(X + 10, Y + 38 + k * 14, T - 20, 3);
  } else if (f.c === 't') {
    const l = at(f.x - 1, f.y) === 't', r = at(f.x + 1, f.y) === 't';
    ell(ctx, cx, Y + T - 4, 24, 5, 'rgba(40,20,10,.25)');
    ctx.fillStyle = '#7a5232';
    if (!l) ctx.fillRect(X + 8, Y + 26, 5, 18);
    if (!r) ctx.fillRect(X + T - 13, Y + 26, 5, 18);
    ctx.fillStyle = '#8a5a38'; rr(ctx, X + (l ? 0 : 3), Y + 12, T - (l ? 0 : 3) - (r ? 0 : 3), 20, [l ? 0 : 6, r ? 0 : 6, r ? 0 : 6, l ? 0 : 6]); ctx.fill();
    ctx.fillStyle = '#b07a48'; rr(ctx, X + (l ? 0 : 3), Y + 8, T - (l ? 0 : 3) - (r ? 0 : 3), 18, [l ? 0 : 6, r ? 0 : 6, r ? 0 : 6, l ? 0 : 6]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(X + (l ? 0 : 6), Y + 10, T - (l ? 0 : 6) - (r ? 0 : 6), 2);
    if (!l) { circ(ctx, cx - 4, Y + 16, 5, '#fff8e8'); circ(ctx, cx - 4, Y + 16, 3, '#9a6a3f'); }
    else { ell(ctx, cx + 2, Y + 17, 9, 5, '#d9a35a'); ell(ctx, cx, Y + 15, 6, 2.5, '#ecc07a'); }
  } else if (f.c === 'c') {
    ell(ctx, cx + 2, Y + T - 8, 13, 4, 'rgba(40,20,10,.25)');
    ctx.fillStyle = '#6e4a2c'; ctx.fillRect(cx - 9, Y + 26, 4, 14); ctx.fillRect(cx + 5, Y + 26, 4, 14);
    ell(ctx, cx, Y + 26, 13, 7, '#7a5232'); ell(ctx, cx, Y + 24, 13, 7, '#a8714a'); ell(ctx, cx - 3, Y + 22, 5, 2, 'rgba(255,255,255,.2)');
  } else if (f.c === 'p') {
    const by = Y + T - 8, sw = Math.sin(t * 1.4 + f.x) * 1.5;
    ell(ctx, cx + 3, by + 2, 14, 4, 'rgba(40,20,10,.25)');
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .45; ctx.save(); ctx.translate(cx, by - 18); ctx.rotate(a + sw * .03); ell(ctx, 0, -12, 5, 13, k % 2 ? '#4f9a3c' : '#6fbf4f'); ctx.restore(); }
    ctx.fillStyle = '#c96a43'; rr(ctx, cx - 11, by - 18, 22, 18, [3, 3, 7, 7]); ctx.fill();
    ctx.fillStyle = '#e08a5e'; rr(ctx, cx - 13, by - 21, 26, 6, 3); ctx.fill();
  } else if (f.c === 'K') {
    ctx.fillStyle = '#7a5232'; rr(ctx, X + 1, Y - 4, T - 2, T, 4); ctx.fill();
    ctx.fillStyle = '#8a603a'; rr(ctx, X + 6, Y + 14, T - 12, T - 24, 3); ctx.fill();
    circ(ctx, cx, Y + 26, 2, '#ffd84a');
    ctx.fillStyle = '#efe6d6'; rr(ctx, X - 1, Y - 10, T + 2, 12, 4); ctx.fill();
    ell(ctx, cx, Y - 10, 13, 5, '#2f3346'); ctx.fillStyle = '#3b3f5c'; rr(ctx, cx - 12, Y - 22, 24, 14, [4, 4, 6, 6]); ctx.fill();
    ell(ctx, cx, Y - 22, 12, 4, '#4c5170'); circ(ctx, cx, Y - 26, 2.5, '#2f3346');
  } else if (f.c === 'l') {
    const by = Y + T - 8;
    ell(ctx, cx + 3, by + 1, 12, 4, 'rgba(40,20,10,.25)');
    ell(ctx, cx, by - 2, 9, 3.5, '#6e4a2c'); ctx.fillStyle = '#6e4a2c'; ctx.fillRect(cx - 1.5, by - 48, 3, 46);
    ctx.fillStyle = '#f3d08a'; ctx.beginPath(); ctx.moveTo(cx - 8, by - 62); ctx.lineTo(cx + 8, by - 62); ctx.lineTo(cx + 13, by - 46); ctx.lineTo(cx - 13, by - 46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(cx - 7, by - 60, 4, 12);
  }
}

// window skies and fireplaces sit in the wall row, behind everything else
export function drawWalls(map, t, dusk) {
  const ctx = C();
  for (const w of map.walls) {
    const X = w.x * T, Y = w.y * T;
    if (w.c === 'w') {
      ctx.fillStyle = '#8a603a'; rr(ctx, X + 7, Y + 6, T - 14, T - 20, 4); ctx.fill();
      const sky = ctx.createLinearGradient(0, Y + 10, 0, Y + T - 18);
      sky.addColorStop(0, dusk > .5 ? '#3f4a8a' : '#9fdcf2'); sky.addColorStop(1, dusk > .5 ? '#f0906a' : '#ffe7b5');
      ctx.fillStyle = sky; rr(ctx, X + 11, Y + 10, T - 22, T - 28, 2); ctx.fill();
      if (dusk > .5) { circ(ctx, X + 18, Y + 15, 1, '#fff'); circ(ctx, X + 30, Y + 13, .8, '#fff'); }
      ctx.fillStyle = '#8a603a'; ctx.fillRect(X + T / 2 - 1.5, Y + 10, 3, T - 28); ctx.fillRect(X + 11, Y + 18, T - 22, 2.5);
      ctx.fillStyle = map.def.curtain || '#d9707a';
      rr(ctx, X + 4, Y + 4, 9, T - 18, [4, 2, 6, 4]); ctx.fill(); rr(ctx, X + T - 13, Y + 4, 9, T - 18, [2, 4, 4, 6]); ctx.fill();
      ctx.fillStyle = '#c49a6c'; rr(ctx, X + 4, Y + T - 15, T - 8, 5, 2); ctx.fill();
    } else if (w.c === 'Q') {
      if (map.at(w.x - 1, w.y) === 'Q') continue;
      const lit = !!(G.st && G.st.flags.light_on), cx = X + T, cy = Y + T / 2 + 2;
      ctx.fillStyle = '#8a6a2a'; rr(ctx, X + 6, Y + 2, 2 * T - 12, T + 2, 10); ctx.fill();
      ctx.fillStyle = '#c9a24a'; rr(ctx, X + 10, Y + 6, 2 * T - 20, T - 6, 8); ctx.fill();
      const g = ctx.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, 22);
      g.addColorStop(0, lit ? '#fffbe8' : '#8fa0b8'); g.addColorStop(1, lit ? '#ffc94a' : '#4a5670');
      ctx.fillStyle = g; circ(ctx, cx, cy, 20, g);
      ctx.strokeStyle = lit ? 'rgba(255,250,220,.8)' : 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
      for (const r of [8, 14]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
    } else {
      ctx.fillStyle = '#8d857b'; rr(ctx, X - 6, Y + 2, T + 12, T + 8, [14, 14, 2, 2]); ctx.fill();
      ctx.fillStyle = '#a39b90'; for (let k = 0; k < 5; k++) { rr(ctx, X - 3 + (k % 3) * 18, Y + 6 + Math.floor(k / 3) * 14, 14, 10, 3); ctx.fill(); }
      ctx.fillStyle = '#6e4a2c'; ctx.fillRect(X - 8, Y + 2, T + 16, 6);
      ctx.fillStyle = '#24160f'; rr(ctx, X + 7, Y + 16, T - 14, T - 6, [12, 12, 0, 0]); ctx.fill();
      ctx.fillStyle = '#5a3d27'; rr(ctx, X + 11, Y + T + 2, T - 22, 6, 3); ctx.fill();
      for (let k = 0; k < 3; k++) {
        const fx = X + 16 + k * 8, fh = 14 + Math.sin(t * 9 + k * 2) * 4 + (k === 1 ? 6 : 0), base = Y + T + 3;
        ctx.fillStyle = '#f08a3c'; ctx.beginPath(); ctx.moveTo(fx - 5, base); ctx.quadraticCurveTo(fx - 4, base - fh * .6, fx + Math.sin(t * 7 + k) * 2, base - fh); ctx.quadraticCurveTo(fx + 4, base - fh * .6, fx + 5, base); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(fx - 2.5, base); ctx.quadraticCurveTo(fx - 2, base - fh * .4, fx, base - fh * .6); ctx.quadraticCurveTo(fx + 2, base - fh * .4, fx + 2.5, base); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#7f776e'; rr(ctx, X - 8, Y + T + 6, T + 16, 9, 3); ctx.fill();
    }
  }
}

// ---------- lighting ----------
const mr = seeded(77);
const motes = Array.from({length: 48}, (_, i) => ({x: mr(), y: mr(), s: .5 + mr() * .8, ph: mr() * 6, sp: .4 + mr(), fly: i % 2 === 0}));
const wrapv = (v, m) => ((v % m) + m) % m;

function drawMotes(t, dusk, dayA, flyOK) {
  const ctx = C(), cw = G.cv.width, ch = G.cv.height, Z = G.Z, cam = G.cam;
  for (const mo of motes) {
    const sx = wrapv(mo.x * cw + t * 7 * mo.sp * Z - cam.x * Z * .3 + Math.sin(t * .7 + mo.ph) * 14 * Z, cw);
    const sy = wrapv(mo.y * ch - t * 5 * mo.sp * Z - cam.y * Z * .3 + Math.cos(t * .9 + mo.ph) * 10 * Z, ch);
    if (mo.fly) { if (!flyOK) continue; const b = Math.max(0, Math.sin(t * 1.7 + mo.ph)) ** 3 * Math.min(1, Math.max(0, dusk - .2) / .65); glow(ctx, sx, sy, 9 * Z * mo.s, b * .8, '214,255,120'); glow(ctx, sx, sy, 2 * Z * mo.s, b, '250,255,210'); }
    else glow(ctx, sx, sy, 3 * Z * mo.s, dayA * (.25 + .25 * Math.sin(t * 2 + mo.ph)), '255,244,206');
  }
}

export function lightOutdoor(map, t, dusk, vis, pl) {
  const ctx = C(), cw = G.cv.width, ch = G.cv.height, mn = Math.min(cw, ch), Z = G.Z, cam = G.cam, dark = !!map.def.dark, th = map.theme || {};
  if (dark) dusk = .95;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (dusk > .01) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = dark ? (map.def.dim || 'rgb(58,70,128)') : `rgb(${Math.round(255 - 150 * dusk)},${Math.round(255 - 165 * dusk)},${Math.round(255 - 80 * dusk)})`;
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.setTransform(Z, 0, 0, Z, -cam.x * Z, -cam.y * Z);
  const lit = .14 + .66 * dusk;
  for (const w of map.windows) { if (!vis(w.x, w.y)) continue; const f = .93 + .07 * Math.sin(t * 6 + w.x); glow(ctx, w.x, w.y, w.door ? 44 : 78, lit * (w.door ? .4 : .6) * f, '255,176,86'); }
  for (const l of map.lanterns) {
    const bz = map.def.braziers, bk = bz ? brazierK(l) : 1, cx = l.x * T + T / 2, cy = l.y * T + T - (bz ? 64 : 52), f = (.9 + .07 * Math.sin(t * 9 + l.ph) + .04 * Math.sin(t * 23 + l.ph)) * bk;
    if (!vis(cx, cy) || bk <= 0) continue;
    if (bz) { glow(ctx, cx, cy + 20, 150, .5 * f, '255,150,60'); glow(ctx, cx, cy, 34, .55 * f, '255,236,170'); continue; }
    glow(ctx, cx, cy + 30, 150, lit * .72 * f, '255,160,70'); glow(ctx, cx, cy, 28, (.3 + .55 * dusk) * f, '255,232,170');
  }
  for (const g of map.glowcaps) { if (!vis(g.x * T, g.y * T)) continue; const f = .85 + .15 * Math.sin(t * 2 + g.ph); glow(ctx, g.x * T + T / 2, g.y * T + T - 20, 90, (dark ? .55 : .2 + .3 * dusk) * f, '110,220,255'); glow(ctx, g.x * T + T / 2, g.y * T + T - 22, 20, .5 * f, '220,250,255'); }
  if (G.st) for (const o of map.obstacles) {
    if (!G.st.flags[o.flag] || !vis(o.x * T, o.y * T)) continue;
    const cx = o.x * T + T / 2;
    if (o.c === 'n') { const f = .9 + .1 * Math.sin(t * 9 + o.x); glow(ctx, cx, o.y * T + T - 40, 150, (dark ? .55 : .2 + .4 * dusk) * f, '255,160,70'); glow(ctx, cx, o.y * T + T - 48, 20, .6 * f, '255,236,170'); }
    else if (map.holes.some(h => h.x === o.x && h.y === o.y)) glow(ctx, cx, o.y * T + T / 2 + 6, 34, .15 + .25 * dusk, '127,227,216');
  }
  if (G.st) for (const s of map.shards) if (!G.st.flags['shard_' + s.id] && vis(s.x * T, s.y * T)) glow(ctx, s.x * T + T / 2, s.y * T + T - 34, 60, (dark ? .45 : .12 + .35 * dusk) * (.85 + .15 * Math.sin(t * 3 + s.x)), '127,227,216');
  if (dark && pl && G.st && (G.st.flags.has_lantern || map.def.cave)) { const f = .92 + .06 * Math.sin(t * 7); glow(ctx, pl.x, pl.y - 20, 200, .55 * f, '255,190,110'); glow(ctx, pl.x + 10, pl.y - 26, 26, .6 * f, '255,236,190'); }
  for (const h of map.houses) if (h.tower && G.st && G.st.flags.light_on) {
    const cx = h.x * T + h.w * T / 2, cy = h.y * T - T * .55 - 18, a = t * .9;
    glow(ctx, cx, cy, 120, .7, '255,230,150');
    for (const k of [0, Math.PI]) {
      const ang = a + k, L = 900;
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, L); g.addColorStop(0, 'rgba(255,236,170,.32)'); g.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang - .12) * L, cy + Math.sin(ang - .12) * L * .5); ctx.lineTo(cx + Math.cos(ang + .12) * L, cy + Math.sin(ang + .12) * L * .5); ctx.closePath(); ctx.fill();
    }
  }
  if (th.lava) for (const w of map.water) {
    if (!vis(w.x * T, w.y * T) || map.at(w.x, w.y) !== '~') continue;
    const f = .8 + .2 * Math.sin(t * 1.7 + w.x * 1.3 + w.y * .7);
    glow(ctx, w.x * T + T / 2, w.y * T + T / 2, 64, (.22 + .2 * dusk) * f, '255,120,40');
  }
  for (const w of map.water) {
    if (th.lava || th.ice) break;
    if (!vis(w.x * T, w.y * T) || map.at(w.x, w.y) !== '~' || map.at(w.x, w.y - 1) !== '~') continue;
    const tw = Math.sin(t * 2.6 + w.x * 7.1 + w.y * 3.3);
    if (tw < .82) continue;
    const gx = w.x * T + 10 + (w.x * 29 + w.y * 13) % 28, gy = w.y * T + 12 + (w.x * 7 + w.y * 31) % 24, a = (tw - .82) / .18 * (1 - dusk * .5);
    ell(ctx, gx, gy, 7 * a, 1, `rgba(255,255,240,${a * .9})`); ell(ctx, gx, gy, 1, 5 * a, `rgba(255,255,240,${a * .9})`); glow(ctx, gx, gy, 10, a * .5, '255,255,230');
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const glare = (th.snow ? .3 : 1) * (G.weather === 'rain' ? .2 : G.weather === 'sun' ? 1.7 : 1), ray = .075 * (1 - dusk * .9) * glare;
  if (ray > .004) {
    ctx.save(); ctx.translate(-cw * .15, -ch * .25); ctx.rotate(-.5);
    for (let k = 0; k < 6; k++) {
      const x = (k * .2 + .04 * Math.sin(t * .15 + k)) * cw * 1.5, w = (.04 + .05 * ((k * 37) % 5) / 5) * cw, a = ray * (.55 + .45 * Math.sin(t * .4 + k * 2.1));
      const g = ctx.createLinearGradient(0, 0, 0, ch * 1.7); g.addColorStop(0, `rgba(255,222,150,${a})`); g.addColorStop(1, 'rgba(255,222,150,0)');
      ctx.fillStyle = g; ctx.fillRect(x, 0, w, ch * 1.7);
    }
    ctx.restore();
  }
  const sunX = cw * .12 - (cam.x / (map.W * T)) * cw * .25, sunY = -ch * .06 - (cam.y / (map.H * T)) * ch * .1;
  glow(ctx, sunX, sunY, mn * .75, .3 * (1 - dusk * .55) * glare, dusk > .5 ? '255,140,90' : '255,206,140');
  const fl = (1 - dusk) * (.85 + .15 * Math.sin(t * 1.3)), vx = cw / 2 - sunX, vy = ch / 2 - sunY;
  for (const [d, r, a, col] of [[.32, .05, .1, '255,214,150'], [.55, .018, .16, '190,232,255'], [.78, .1, .05, '255,176,120'], [1.18, .035, .11, '205,255,205'], [1.45, .16, .035, '255,224,186'], [1.7, .025, .1, '255,200,230']]) {
    const x = sunX + vx * d, y = sunY + vy * d, rad = r * mn, A = a * fl;
    if (A < .003) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(${col},${A * .5})`); g.addColorStop(.75, `rgba(${col},${A})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
  }
  drawMotes(t, th.fireflies ? Math.max(dusk, .75) : dusk, (1 - dusk * .8) * glare, true);
  if (th.lava) for (let i = 0; i < 30; i++) { const p = (t * .12 + i / 30) % 1, x = wrapv(i * 173.3 * Z - cam.x * Z * .6 + Math.sin(t + i) * 20 * Z, cw), y = ch - p * ch * 1.1; glow(ctx, x, y, 5 * Z, (1 - p) * .9, '255,150,60'); }
  ctx.globalCompositeOperation = 'source-over';
  if (G.weather === 'rain') {
    ctx.fillStyle = 'rgba(40,60,95,.16)'; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(205,225,255,.5)'; ctx.lineWidth = 1.4 * Z;
    for (let i = 0; i < 120; i++) { const x = wrapv(i * 61.7 * Z - cam.x * Z + t * 90 * Z, cw + 40) - 20, y = wrapv(i * 37.3 * Z + t * 620 * Z, ch + 40) - 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4 * Z, y + 13 * Z); ctx.stroke(); }
    for (let i = 0; i < 24; i++) { const p = (t * 2.2 + i / 24) % 1, x = wrapv(i * 151.3 * Z - cam.x * Z, cw), y = wrapv(i * 97.1 * Z - cam.y * Z, ch); ctx.strokeStyle = `rgba(220,235,255,${.5 * (1 - p)})`; ctx.lineWidth = Z; ctx.beginPath(); ctx.ellipse(x, y, (2 + p * 6) * Z, (1 + p * 2.5) * Z, 0, 0, Math.PI * 2); ctx.stroke(); }
  } else if (G.weather === 'wind') {
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2 * Z; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const l = (40 + (i % 4) * 22) * Z, x = wrapv(i * 211 * Z + t * 420 * Z - cam.x * Z, cw + l * 2) - l, y = wrapv(i * 89 * Z - cam.y * Z * .5, ch); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y - 5 * Z, x + l, y); ctx.stroke(); }
  }
  if (th.snow) for (let i = 0; i < 70; i++) {
    const sp = .5 + (i % 7) * .12, x = wrapv(i * 97.7 * Z + Math.sin(t * .8 + i) * 18 * Z - cam.x * Z * .4 + t * 10 * Z, cw), y = wrapv(i * 61.3 * Z + t * 34 * sp * Z - cam.y * Z * .4, ch);
    circ(ctx, x, y, (1.2 + (i % 3) * .7) * Z, 'rgba(255,255,255,.85)');
  }
  const warm = ctx.createLinearGradient(0, 0, cw * .7, ch);
  warm.addColorStop(0, `rgba(255,200,120,${.24 * (1 - dusk * .7) * glare})`); warm.addColorStop(.65, 'rgba(255,200,120,0)');
  ctx.fillStyle = warm; ctx.fillRect(0, 0, cw, ch);
  vignette(dusk > .4 ? '18,14,40' : '40,22,14', .4 + .15 * dusk);
}

export function lightHall(map, t, frac, lit, all) {
  const ctx = C(), cw = G.cv.width, ch = G.cv.height, Z = G.Z, cam = G.cam;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(182,184,224)'; ctx.fillRect(0, 0, cw, ch);
  ctx.globalCompositeOperation = 'lighter';
  ctx.setTransform(Z, 0, 0, Z, -cam.x * Z, -cam.y * Z);
  for (const tx of [1, 6, 8, 13]) { const f = .9 + .1 * Math.sin(t * 9 + tx); glow(ctx, tx * T + T / 2, T + 18, 120, .32 * f, '255,160,70'); glow(ctx, tx * T + T / 2, T + 16, 18, .5 * f, '255,236,170'); }
  for (let y = 0; y < map.H; y++) for (let x = 0; x < map.W; x++) if (map.at(x, y) === 'X') glow(ctx, x * T + T / 2, y * T + 20, 22, .2 + .08 * Math.sin(t * 2 + y), '127,227,216');
  const spot = (x, y, w, a) => { const g = ctx.createLinearGradient(0, y - T * 2.6, 0, y + 6); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, `rgba(255,236,190,${a})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w * .25, y - T * 2.6); ctx.lineTo(x + w * .25, y - T * 2.6); ctx.lineTo(x + w, y + 6); ctx.lineTo(x - w, y + 6); ctx.closePath(); ctx.fill(); ell(ctx, x, y + 2, w * 1.1, 9, `rgba(255,226,160,${a * .7})`); };
  for (const r of map.runes) { const x = r.x * T + T / 2, y = r.y * T + T - 2; if (lit(r)) { spot(x, y, 34, .2 + .03 * Math.sin(t * 2 + r.x)); glow(ctx, x, y - 60, 80, .25, '255,206,120'); } else glow(ctx, x, y - 40, 40, .06, '150,170,255'); }
  if (map.heart) { const h = map.heart, x = h.x * T + T / 2, y = h.y * T + T - 2; if (all) { spot(x, y, 50, .3); glow(ctx, x, y - 70, 200, .4, '255,226,150'); } else glow(ctx, x, y - 50, 90 + 60 * frac, .08 + .2 * frac, '150,180,255'); glow(ctx, x, T + 4, 60, .1 + .3 * frac, '255,236,200'); }
  { const g = ctx.createLinearGradient(0, T * 2, 0, T * 9); g.addColorStop(0, `rgba(190,200,255,${.06 + .1 * frac})`); g.addColorStop(1, 'rgba(190,200,255,0)'); ctx.fillStyle = g; const cx = (map.heart ? map.heart.x : 8) * T + T / 2; ctx.beginPath(); ctx.moveTo(cx - 30, T * 2); ctx.lineTo(cx + 30, T * 2); ctx.lineTo(cx + 110, T * 9); ctx.lineTo(cx - 110, T * 9); ctx.closePath(); ctx.fill(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawMotes(t, .2, .55, false);
  ctx.globalCompositeOperation = 'source-over';
  vignette('8,6,24', .6);
}

export function lightIndoor(map, t, dusk) {
  const ctx = C(), cw = G.cv.width, ch = G.cv.height, Z = G.Z, cam = G.cam;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgb(${Math.round(236 - 70 * dusk)},${Math.round(220 - 80 * dusk)},${Math.round(204 - 40 * dusk)})`;
  ctx.fillRect(0, 0, cw, ch);
  ctx.globalCompositeOperation = 'lighter';
  ctx.setTransform(Z, 0, 0, Z, -cam.x * Z, -cam.y * Z);
  for (const w of map.walls) {
    const X = w.x * T, Y = w.y * T;
    if (w.c === 'w') {
      const col = dusk > .5 ? '150,170,255' : '255,226,160', a = dusk > .5 ? .07 : .17 * (1 - dusk * .6);
      const g = ctx.createLinearGradient(0, Y + T - 16, 0, Y + T * 3.6);
      g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath();
      ctx.moveTo(X + 11, Y + T - 16); ctx.lineTo(X + T - 11, Y + T - 16); ctx.lineTo(X + T + 40, Y + T * 3.6); ctx.lineTo(X + 30, Y + T * 3.6); ctx.closePath(); ctx.fill();
      glow(ctx, X + T / 2, Y + T / 2, 34, dusk > .5 ? .05 : .14, col);
    } else if (w.c === 'F') {
      const f = .85 + .1 * Math.sin(t * 11) + .06 * Math.sin(t * 27 + 1);
      glow(ctx, X + T / 2, Y + T + 4, 210, .42 * f, '255,140,50');
      glow(ctx, X + T / 2, Y + T - 4, 46, .45 * f, '255,210,120');
    }
  }
  if (G.st && G.st.flags.light_on) for (const w of map.walls) if (w.c === 'Q' && map.at(w.x - 1, w.y) !== 'Q') { const f = .94 + .06 * Math.sin(t * 3); glow(ctx, w.x * T + T, w.y * T + T / 2, 330, .55 * f, '255,214,120'); glow(ctx, w.x * T + T, w.y * T + T / 2, 60, .8, '255,250,220'); }
  if (map.def.scene === 'ash') for (const p of map.pools) { const f = .85 + .15 * Math.sin(t * 2 + p.x); glow(ctx, p.x * T + T / 2, p.y * T + T / 2, 70, .35 * f, '255,120,40'); }
  for (const f of map.furn) if (f.c === 'l') { const fl = .95 + .05 * Math.sin(t * 5); glow(ctx, f.x * T + T / 2, f.y * T + T - 62, 170, (.32 + .3 * dusk) * fl, '255,196,110'); glow(ctx, f.x * T + T / 2, f.y * T + T - 56, 26, .4, '255,236,190'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawMotes(t, dusk, .5, false);
  ctx.globalCompositeOperation = 'source-over';
  vignette('30,16,8', .5);
}

function vignette(col, a) {
  const ctx = C(), cw = G.cv.width, ch = G.cv.height;
  const vg = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * .35, cw / 2, ch / 2, Math.hypot(cw, ch) * .62);
  vg.addColorStop(0, `rgba(${col},0)`); vg.addColorStop(1, `rgba(${col},${a})`);
  ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
}
