// Creature sprites. Each draws facing LEFT with its feet at (0, 0), about 60-80 units tall.
// drawCreature handles flipping, hit flash / evolution silhouette, fading and idle motion.
import {rr, ell, circ} from './core.js';

const TAU = Math.PI * 2;
let buf = null, bctx = null;

function eye(g, x, y, r, t, ph, sleep) {
  const blink = sleep || (t + ph) % 4.2 < .12;
  if (blink) { g.strokeStyle = '#2b2a24'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y + r * .7, x + r, y); g.stroke(); return; }
  circ(g, x, y, r, '#2b2a24'); circ(g, x - r * .35, y - r * .35, r * .38, '#fff');
}
function flame(g, x, y, s, t, ph = 0) {
  const f = Math.sin(t * 12 + ph) * 1.5, h = 14 * s + Math.sin(t * 9 + ph) * 2 * s;
  g.fillStyle = '#f08a3c'; g.beginPath(); g.moveTo(x - 6 * s, y); g.quadraticCurveTo(x - 7 * s, y - h * .6, x + f, y - h); g.quadraticCurveTo(x + 7 * s, y - h * .6, x + 6 * s, y); g.closePath(); g.fill();
  g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(x - 3 * s, y); g.quadraticCurveTo(x - 3 * s, y - h * .4, x + f * .5, y - h * .6); g.quadraticCurveTo(x + 3 * s, y - h * .4, x + 3 * s, y); g.closePath(); g.fill();
}
function tri(g, a, b, c, col) { g.fillStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.closePath(); g.fill(); }
const legs = (g, xs, y, w, h, col) => { g.fillStyle = col; for (const x of xs) { rr(g, x - w / 2, y - h, w, h, w / 2); g.fill(); } };

const ART = {
  // ---------- deep island ----------
  lumiworm(g, t, o) {
    const N = 9;
    for (let k = N; k >= 0; k--) { const u = k / N, x = -24 + u * 52, y = -10 - Math.sin(u * Math.PI * 1.4 + t * 3) * 8 - (1 - u) * 20, r = 11 - u * 4; circ(g, x, y, r, k % 2 ? '#4a5cc0' : '#5a6cd0'); circ(g, x, y + r * .4, r * .55, '#c8d4ff'); }
    const p = .6 + .4 * Math.sin(t * 4); g.globalAlpha = .5 * p; circ(g, 30, -14 - Math.sin(1.4 * Math.PI + t * 3) * 8, 14, '#ffe46a'); g.globalAlpha = 1;
    circ(g, 30, -14 - Math.sin(1.4 * Math.PI + t * 3) * 8, 7, '#ffe46a');
    const hy = -30 - Math.sin(t * 3) * 8;
    circ(g, -26, hy, 13, '#5a6cd0'); ell(g, -34, hy + 4, 7, 5, '#c8d4ff');
    g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, hy - 12); g.quadraticCurveTo(-30, hy - 24, -22, hy - 26); g.stroke(); circ(g, -22, hy - 26, 3, '#ffe46a');
    eye(g, -30, hy - 3, 3, t, .4, o.sleep);
  },
  stalagor(g, t, o) {
    const b = Math.sin(t * 1.6) * 1;
    legs(g, [-16, -4, 12, 22], 0, 9, 14, '#5e5850');
    g.fillStyle = '#6e675e'; g.beginPath(); g.moveTo(20, -14 + b); g.quadraticCurveTo(44, -14, 50, -2); g.quadraticCurveTo(36, -6, 18, -6 + b); g.fill();
    ell(g, 2, -20 + b, 26, 13, '#7a7268'); ell(g, -2, -14 + b, 16, 6, '#b8b0a4');
    for (let k = 0; k < 6; k++) tri(g, [-14 + k * 7, -30 + b], [-11 + k * 7, -50 + b - (k % 2) * 8], [-8 + k * 7, -30 + b], k % 2 ? '#9fe3d8' : '#8a8278');
    ell(g, -26, -28 + b, 14, 10, '#7a7268'); circ(g, -36, -27 + b, 2.2, '#2b2a24');
    tri(g, [-30, -36 + b], [-26, -48 + b], [-22, -36 + b], '#8a8278');
    if ((t + .2) % 4.2 < .12) eye(g, -28, -31 + b, 2.8, 0, 0, true); else { ell(g, -28, -31 + b, 3.2, 2.6, '#ffb347'); ell(g, -28, -31 + b, 1, 2.2, '#2b2a24'); }
  },
  sporeling(g, t, o) {
    const b = Math.sin(t * 2.4) * 1.5;
    legs(g, [-7, 7], 0, 8, 10, '#e8dfc8');
    ell(g, 0, -18 + b, 14, 14, '#f3ead6'); ell(g, -3, -14 + b, 8, 7, '#fff8e8');
    g.fillStyle = '#8a5cc4'; g.beginPath(); g.ellipse(0, -36 + b, 30, 20, 0, Math.PI, Math.PI * 2); g.quadraticCurveTo(28, -28 + b, 0, -30 + b); g.quadraticCurveTo(-28, -28 + b, -30, -36 + b); g.fill();
    for (const [x, y, r] of [[-14, -44, 5], [4, -50, 6], [18, -40, 4], [-4, -40, 3]]) circ(g, x, y + b, r, '#9fe3d8');
    g.globalAlpha = .12 + .08 * Math.sin(t * 3); circ(g, 0, -38 + b, 30, '#b9a3f0'); g.globalAlpha = 1;
    eye(g, -6, -20 + b, 3, t, 1.6, o.sleep); eye(g, 5, -20 + b, 3, t, 1.6, o.sleep); ell(g, 0, -13 + b, 3, 1.6, '#d9707a');
    for (let k = 0; k < 3; k++) { const p = (t * .4 + k / 3) % 1; circ(g, -16 + k * 16, -50 - p * 30 + b, 2 * (1 - p), `rgba(185,163,240,${1 - p})`); }
  },
  prismite(g, t, o) {
    const b = Math.sin(t * 2) * 1;
    legs(g, [-10, 10], 0, 7, 8, '#5a5c6e');
    ell(g, 0, -16 + b, 22, 15, '#6e7080');
    const cols = ['#9fe3d8', '#b9a3f0', '#ffb0d0', '#9fdcf2'];
    for (let k = 0; k < 9; k++) { const a = Math.PI * (1.05 + k * .11), x = Math.cos(a) * 18 + 4, y = -18 + b + Math.sin(a) * 14; tri(g, [x - 5, y + 4], [x + Math.cos(a) * 16, y + Math.sin(a) * 16 - 4], [x + 5, y + 4], cols[k % 4]); }
    g.globalAlpha = .5; for (let k = 0; k < 9; k += 2) { const a = Math.PI * (1.05 + k * .11); circ(g, Math.cos(a) * 30 + 4, -18 + b + Math.sin(a) * 26, 2, '#fff'); } g.globalAlpha = 1;
    ell(g, -20, -12 + b, 10, 8, '#8a8c9e'); circ(g, -29, -11 + b, 2.2, '#2b2a24');
    eye(g, -20, -15 + b, 2.8, t, .9, o.sleep);
  },
  shardwing(g, t, o) {
    const b = -26 + Math.sin(t * 3.2) * 4, f = Math.sin(t * 7) * .25;
    for (const [sd, col] of [[1, 'rgba(159,227,216,.75)'], [-1, 'rgba(185,163,240,.75)']]) {
      g.save(); g.translate(2, b - 4); g.rotate(sd * (.55 + f)); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(8 * sd, -30); g.lineTo(18 * sd, -22); g.lineTo(26 * sd, -34); g.lineTo(30 * sd, -10); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(18 * sd, -22); g.stroke(); g.restore();
    }
    ell(g, 2, b, 10, 13, '#5a6cd0'); ell(g, 0, b + 4, 6, 7, '#c8d4ff');
    tri(g, [-4, b - 10], [-8, b - 24], [0, b - 12], '#9fe3d8'); tri(g, [4, b - 10], [8, b - 24], [6, b - 12], '#b9a3f0');
    eye(g, -3, b - 4, 2.6, t, .2, o.sleep);
    g.strokeStyle = '#5a6cd0'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, b + 12); g.lineTo(0, -2); g.stroke();
  },
  geodile(g, t, o) {
    const b = Math.sin(t * 1.5) * 1;
    g.fillStyle = '#2f6a7a'; g.beginPath(); g.moveTo(22, -12 + b); g.quadraticCurveTo(50, -14, 58, -2); g.quadraticCurveTo(40, -4, 20, -4 + b); g.fill();
    legs(g, [-18, -6, 10, 20], 0, 8, 10, '#245a68');
    ell(g, 2, -16 + b, 28, 11, '#2f7a8a'); ell(g, 0, -10 + b, 20, 5, '#d8f0e8');
    for (let k = 0; k < 6; k++) tri(g, [-14 + k * 7, -24 + b], [-11 + k * 7, -40 + b - (k % 2) * 6], [-8 + k * 7, -24 + b], k % 2 ? '#b9a3f0' : '#9fe3d8');
    g.fillStyle = '#2f7a8a'; g.beginPath(); g.moveTo(-24, -24 + b); g.lineTo(-56, -18 + b); g.lineTo(-56, -12 + b); g.lineTo(-24, -10 + b); g.closePath(); g.fill();
    g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) tri(g, [-52 + k * 7, -12 + b], [-49 + k * 7, -8 + b], [-46 + k * 7, -12 + b], '#fff');
    circ(g, -30, -26 + b, 6, '#2f7a8a'); eye(g, -30, -27 + b, 2.8, t, 1.2, o.sleep);
  },
  lunabun(g, t, o) {
    const hop = Math.max(0, Math.sin(t * 3)) * 6;
    legs(g, [-6, 8], -hop, 8, 9, '#c8c8d8');
    ell(g, 0, -20 - hop, 16, 15, '#e8e8f4'); ell(g, -2, -15 - hop, 9, 7, '#ffffff'); circ(g, 16, -22 - hop, 6, '#ffffff');
    for (const [x, r] of [[-12, -.25], [-2, .15]]) { g.save(); g.translate(x, -44 - hop); g.rotate(r + Math.sin(t * 2 + x) * .05); ell(g, 0, -14, 5, 15, '#e8e8f4'); ell(g, 0, -13, 2.5, 11, '#b9a3f0'); g.restore(); }
    circ(g, -10, -36 - hop, 12, '#e8e8f4'); circ(g, -19, -34 - hop, 2, '#d9707a');
    g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(-8, -46 - hop, 5, Math.PI * .3, Math.PI * 1.6); g.arc(-6, -47 - hop, 4, Math.PI * 1.5, Math.PI * .4, true); g.fill();
    eye(g, -14, -38 - hop, 2.8, t, .5, o.sleep);
  },
  cometail(g, t, o) {
    const b = Math.sin(t * 2.6) * 1.2;
    for (let k = 0; k < 6; k++) { const p = k / 6; g.globalAlpha = .9 - p * .7; circ(g, 18 + k * 9, -24 - k * 4 + Math.sin(t * 6 + k) * 2, 8 - k, k % 2 ? '#ffd84a' : '#f08a3c'); } g.globalAlpha = 1;
    legs(g, [-12, -4, 8, 14], 0, 6, 12, '#2b2f5a');
    ell(g, 0, -20 + b, 20, 12, '#3a3f7a'); ell(g, -4, -15 + b, 11, 6, '#c8d4ff');
    for (const [x, y] of [[6, -26], [12, -20], [0, -28]]) circ(g, x, y + b, 1.6, '#fff8e8');
    circ(g, -16, -32 + b, 12, '#3a3f7a'); ell(g, -25, -28 + b, 7, 5, '#c8d4ff'); circ(g, -31, -30 + b, 2, '#2b2a24');
    tri(g, [-24, -40 + b], [-22, -56 + b], [-16, -42 + b], '#3a3f7a'); tri(g, [-12, -42 + b], [-6, -56 + b], [-6, -40 + b], '#3a3f7a');
    flame(g, -14, -42 + b, .6, t, 1);
    if ((t + .7) % 4.2 < .12) eye(g, -19, -34 + b, 3, 0, 0, true); else { ell(g, -19, -34 + b, 3.2, 2.8, '#ffd84a'); ell(g, -19.4, -34 + b, 1, 2.4, '#2b2a24'); }
  },
  orbitoad(g, t, o) {
    const b = -14 + Math.sin(t * 1.8) * 4;
    ell(g, 0, -2, 18, 4, 'rgba(159,227,216,.25)');
    g.strokeStyle = '#ffd84a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, b - 14, 32, 8, -.15, Math.PI, Math.PI * 2); g.stroke();
    ell(g, 0, b - 14, 22, 18, '#3a87c2'); ell(g, 0, b - 8, 15, 10, '#d8f0ff');
    for (const [x, y] of [[-10, -24], [10, -22], [2, -30]]) circ(g, x, y + b, 2.4, '#7fd3c3');
    circ(g, -10, b - 30, 7, '#3a87c2'); circ(g, 8, b - 30, 7, '#3a87c2'); eye(g, -10, b - 31, 3.2, t, .3, o.sleep); eye(g, 8, b - 31, 3.2, t, .3, o.sleep);
    g.strokeStyle = '#1f4a7a'; g.lineWidth = 2; g.beginPath(); g.arc(-1, b - 16, 7, .2, Math.PI - .2); g.stroke();
    g.strokeStyle = '#ffd84a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, b - 14, 32, 8, -.15, 0, Math.PI); g.stroke();
    circ(g, 30 * Math.cos(t), b - 14 + 8 * Math.sin(t), 3, '#fff3c2');
  },
  abyssor(g, t, o) {
    const b = Math.sin(t * 1.3) * 3;
    // coils rising out of dark water
    ell(g, 14, -2, 56, 8, 'rgba(60,120,170,.45)');
    for (const [x, r] of [[22, 16], [50, 12]]) { g.fillStyle = '#245a8a'; g.beginPath(); g.arc(x, -2, r, Math.PI, Math.PI * 2); g.fill(); g.fillStyle = '#9fdcf2'; g.beginPath(); g.arc(x, -2, r * .55, Math.PI, Math.PI * 2); g.fill(); for (let j = -1; j <= 1; j++) tri(g, [x + j * 7 - 4, -2 - r + 3 + Math.abs(j) * 3], [x + j * 7, -2 - r - 10 + Math.abs(j) * 4], [x + j * 7 + 4, -2 - r + 3 + Math.abs(j) * 3], '#7fd3c3'); }
    g.strokeStyle = 'rgba(227,243,255,.8)'; g.lineWidth = 2; for (const x of [-20, 6, 36, 64]) { g.beginPath(); g.arc(x, 0, 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    // long neck
    const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push([-6 - Math.sin(u * 2.6 + t) * 10 * (1 - u * .5) - u * 18, -6 - u * 100 + b * u]); }
    for (let k = 0; k <= 10; k++) { const [x, y] = pts[k], r = 14 - k * .6; circ(g, x, y, r, '#245a8a'); circ(g, x - r * .35, y, r * .5, '#9fdcf2'); }
    for (let k = 2; k <= 9; k++) { const [x, y] = pts[k]; tri(g, [x + 8, y + 4], [x + 22, y - 2], [x + 10, y - 4], '#7fd3c3'); }
    const [hx, hy] = pts[10];
    // head with crest and glowing eyes
    ell(g, hx - 10, hy - 4, 22, 13, '#245a8a'); ell(g, hx - 22, hy + 2, 12, 6, '#9fdcf2');
    for (const [dx, h, r] of [[2, 26, -.3], [10, 22, .1], [16, 18, .5]]) { g.save(); g.translate(hx + dx, hy - 10); g.rotate(r); g.fillStyle = '#7fd3c3'; g.beginPath(); g.moveTo(-4, 4); g.quadraticCurveTo(-6, -h * .5, 0, -h); g.quadraticCurveTo(6, -h * .4, 4, 4); g.fill(); g.restore(); }
    g.strokeStyle = '#e3f3ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 30, hy + 4); g.quadraticCurveTo(hx - 44, hy + 12, hx - 48, hy + 26); g.stroke();
    const gl = .6 + .4 * Math.sin(t * 2); g.globalAlpha = .45 * gl; circ(g, hx - 14, hy - 6, 8, '#8ce6ff'); g.globalAlpha = 1;
    ell(g, hx - 14, hy - 6, 4, 3, '#8ce6ff'); ell(g, hx - 14.5, hy - 6, 1.2, 2.6, '#0b1430');
  },
  // ---------- final (third) forms ----------
  pyrolion(g, t, o) {
    const b = Math.sin(t * 1.8) * 1.4;
    // sun-orb tail
    g.strokeStyle = '#a8322a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(28, -34); g.quadraticCurveTo(58, -40, 56, -74 + Math.sin(t * 2) * 3); g.stroke();
    circ(g, 56, -80 + Math.sin(t * 2) * 3, 9, '#ffd84a'); flame(g, 56, -84 + Math.sin(t * 2) * 3, 1.4, t, 2);
    // body, armour and legs
    legs(g, [-24, -10, 14, 28], 0, 12, 26, '#a8322a');
    for (const x of [-24, -10, 14, 28]) ell(g, x - 1, -2, 8, 4, '#ffd84a');
    ell(g, 4, -36 + b, 38, 22, '#cf4a30'); ell(g, -4, -28 + b, 24, 12, '#ffe2b0');
    g.fillStyle = '#f2c94c'; g.beginPath(); g.moveTo(-6, -58 + b); g.lineTo(26, -56 + b); g.lineTo(22, -42 + b); g.lineTo(-2, -44 + b); g.closePath(); g.fill();
    // blazing sun mane
    const hx = -30, hy = -74 + b;
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + t * .4, r1 = 26, r2 = 44 + Math.sin(t * 8 + k) * 4; tri(g, [hx + Math.cos(a - .18) * r1, hy + Math.sin(a - .18) * r1], [hx + Math.cos(a) * r2, hy + Math.sin(a) * r2], [hx + Math.cos(a + .18) * r1, hy + Math.sin(a + .18) * r1], k % 2 ? '#ffd84a' : '#f08a3c'); }
    circ(g, hx, hy, 28, '#e2522c');
    // head
    circ(g, hx, hy, 20, '#cf4a30'); ell(g, hx - 10, hy + 7, 11, 8, '#ffe2b0'); circ(g, hx - 19, hy + 4, 3, '#2b2a24');
    tri(g, [hx - 2, hy - 22], [hx + 4, hy - 40], [hx + 10, hy - 18], '#cf4a30');
    for (const [dx, s2] of [[-12, .9], [-2, 1.2], [8, .9]]) flame(g, hx + dx, hy - 20, s2, t, dx);
    if ((t + .5) % 4.2 < .12) eye(g, hx - 8, hy - 3, 3.6, 0, 0, true); else { ell(g, hx - 8, hy - 3, 4, 3.4, '#ffd84a'); ell(g, hx - 8.5, hy - 3, 1.3, 3, '#2b2a24'); }
  },
  leviahound(g, t, o) {
    const b = Math.sin(t * 1.7) * 1.5, sw = Math.sin(t * 2.2);
    // great wave tail fin curling up behind
    g.fillStyle = '#245f92'; g.beginPath(); g.moveTo(20, -30); g.quadraticCurveTo(60, -30, 66, -70 + sw * 3); g.quadraticCurveTo(54, -52, 30, -18); g.closePath(); g.fill();
    g.fillStyle = '#7fd3c3'; g.beginPath(); g.moveTo(62, -66 + sw * 3); g.quadraticCurveTo(84, -96 + sw * 4, 70, -108 + sw * 4); g.quadraticCurveTo(78, -86, 58, -70); g.closePath(); g.fill();
    g.strokeStyle = '#e3f3ff'; g.lineWidth = 3; g.beginPath(); g.arc(70, -96 + sw * 4, 8, Math.PI * .2, Math.PI * 1.4); g.stroke();
    // body
    legs(g, [-20, -6, 14, 26], 0, 11, 22, '#1d4f7a');
    for (const x of [-20, -6, 14, 26]) ell(g, x - 1, -1, 7, 3.5, '#7fd3c3');
    ell(g, 4, -32 + b, 36, 20, '#2f7ab8'); ell(g, -2, -24 + b, 24, 10, '#e3f3ff');
    for (let k = 0; k < 4; k++) { g.fillStyle = '#7fd3c3'; g.beginPath(); g.moveTo(-6 + k * 10, -50 + b); g.quadraticCurveTo(-2 + k * 10, -66 + b, 6 + k * 10, -62 + b); g.lineTo(4 + k * 10, -50 + b); g.closePath(); g.fill(); }
    // long neck and finned head
    g.fillStyle = '#2f7ab8'; g.beginPath(); g.moveTo(-26, -40 + b); g.quadraticCurveTo(-34, -70 + b, -30, -94 + b); g.lineTo(-14, -92 + b); g.quadraticCurveTo(-14, -66 + b, -6, -44 + b); g.closePath(); g.fill();
    g.fillStyle = '#e3f3ff'; g.beginPath(); g.moveTo(-28, -46 + b); g.quadraticCurveTo(-32, -70 + b, -28, -90 + b); g.lineTo(-24, -90 + b); g.quadraticCurveTo(-26, -68 + b, -20, -46 + b); g.closePath(); g.fill();
    ell(g, -28, -100 + b, 18, 13, '#2f7ab8'); ell(g, -42, -96 + b, 12, 7, '#e3f3ff'); circ(g, -52, -98 + b, 2.6, '#1b2a3a');
    for (const [x, r, l] of [[-24, -.4, 22], [-14, .1, 26], [-4, .5, 18]]) { g.save(); g.translate(x, -108 + b); g.rotate(r + Math.sin(t * 3 + x) * .05); g.fillStyle = '#7fd3c3'; g.beginPath(); g.moveTo(-4, 6); g.quadraticCurveTo(-6, -l * .5, 0, -l); g.quadraticCurveTo(6, -l * .4, 4, 6); g.fill(); g.restore(); }
    g.strokeStyle = 'rgba(227,243,255,.8)'; g.lineWidth = 1.5; for (const dy of [0, 4]) { g.beginPath(); g.moveTo(-46, -93 + b + dy); g.quadraticCurveTo(-58, -90 + b + dy * 2, -64, -82 + b + dy * 2); g.stroke(); }
    eye(g, -32, -104 + b, 3.6, t, .3, o.sleep);
    for (let k = 0; k < 4; k++) { const p = (t * .45 + k / 4) % 1; g.strokeStyle = `rgba(220,245,255,${1 - p})`; g.lineWidth = 1.5; g.beginPath(); g.arc(-10 + k * 12, -70 - p * 40, 3, 0, TAU); g.stroke(); }
  },
  grovecrown(g, t, o) {
    const b = Math.sin(t * 1.2) * .8;
    legs(g, [-28, -10, 16, 32], 2, 14, 18, '#6a4a2e');
    for (const x of [-28, -10, 16, 32]) { g.strokeStyle = '#4f3622'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 3, -14); g.lineTo(x - 2, 0); g.stroke(); }
    // shell dome
    g.fillStyle = '#5a7a34'; g.beginPath(); g.ellipse(4, -28 + b, 46, 30, 0, Math.PI, TAU); g.fill();
    g.fillStyle = '#6f9440'; g.beginPath(); g.ellipse(4, -28 + b, 40, 24, 0, Math.PI, TAU); g.fill();
    g.strokeStyle = 'rgba(40,60,20,.4)'; g.lineWidth = 2; for (const x of [-18, 4, 26]) { g.beginPath(); g.moveTo(x, -28 + b); g.lineTo(x + 4, -48 + b); g.stroke(); }
    ell(g, 4, -26 + b, 48, 7, '#8a6a44');
    // the forest on its back
    const tree = (x, h, c1, c2, round) => { g.fillStyle = '#5a3d27'; g.fillRect(x - 2.5, -50 + b - h * .4, 5, h * .4 + 4);
      if (round) { circ(g, x, -50 + b - h * .55, h * .3, c1); circ(g, x - h * .1, -50 + b - h * .65, h * .18, c2); }
      else for (let k = 0; k < 3; k++) tri(g, [x - h * (.3 - k * .07), -50 + b - h * (.3 + k * .2)], [x, -50 + b - h * (.7 + k * .17) + Math.sin(t + x) ], [x + h * (.3 - k * .07), -50 + b - h * (.3 + k * .2)], k % 2 ? c2 : c1); };
    tree(-20, 40, '#2f6a3a', '#4f8f55'); tree(26, 36, '#2f6a3a', '#4f8f55'); tree(4, 62, '#3f8a3a', '#6fbf4f', true); tree(-6, 34, '#86d065', '#b9e28e', true);
    for (const [x, c] of [[-30, '#f49ac1'], [16, '#ffd84a'], [36, '#fff6e0'], [-10, '#e8c6ff']]) circ(g, x, -48 + b, 3, c);
    // head with branch antlers
    g.fillStyle = '#4f9a3c'; g.beginPath(); g.moveTo(-36, -24 + b); g.quadraticCurveTo(-52, -30 + b, -54, -46 + b); g.lineTo(-40, -48 + b); g.quadraticCurveTo(-36, -34 + b, -28, -30 + b); g.closePath(); g.fill();
    circ(g, -52, -50 + b, 14, '#4f9a3c'); ell(g, -60, -44 + b, 9, 6, '#d9f0c0'); circ(g, -67, -46 + b, 2.2, '#2b2a24');
    g.strokeStyle = '#6a4a2e'; g.lineWidth = 3; g.lineCap = 'round';
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-50 + sd * 4, -62 + b); g.lineTo(-48 + sd * 12, -80 + b); g.moveTo(-49 + sd * 8, -72 + b); g.lineTo(-40 + sd * 12, -76 + b); g.stroke(); circ(g, -48 + sd * 12, -82 + b, 4, '#86d065'); }
    eye(g, -55, -53 + b, 3.2, t, 1.1, o.sleep);
  },
  stormcrest(g, t, o) {
    const b = Math.sin(t * 3) * 3, fl = Math.sin(t * 6) * .15;
    // lightning tail streamers
    for (const [dy, len] of [[-4, 60], [4, 48]]) { g.strokeStyle = '#ffd84a'; g.lineWidth = 5; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); let x = 16, y = -40 + b + dy; g.moveTo(x, y); for (let k = 1; k <= 4; k++) { x += len / 4; y += (k % 2 ? -10 : 10); g.lineTo(x, y); } g.stroke(); }
    // great jagged wings
    for (const [sd, col, dx] of [[-1, '#1f2a6a', 10], [1, '#34408f', 0]]) {
      g.save(); g.translate(dx, -66 + b); g.rotate(sd * .1 + fl * sd - .2);
      g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(30, -50); g.lineTo(26, -36); g.lineTo(48, -62); g.lineTo(42, -40); g.lineTo(66, -56); g.lineTo(50, -24); g.lineTo(62, -18); g.lineTo(20, 8); g.closePath(); g.fill();
      g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.beginPath(); g.moveTo(6, -4); g.lineTo(30, -26); g.lineTo(24, -20); g.lineTo(52, -36); g.stroke();
      g.restore();
    }
    // body and talons
    g.strokeStyle = '#2b2a24'; g.lineWidth = 3; for (const x of [-8, 6]) { g.beginPath(); g.moveTo(x, -26 + b); g.lineTo(x, -4); g.lineTo(x - 5, 0); g.moveTo(x, -4); g.lineTo(x + 4, 0); g.stroke(); }
    ell(g, 0, -42 + b, 20, 24, '#4a5cc0'); ell(g, -6, -36 + b, 11, 15, '#ffe46a');
    g.strokeStyle = '#34408f'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-14, -42 + b + k * 6); g.lineTo(-6, -44 + b + k * 6); g.lineTo(2, -40 + b + k * 6); g.stroke(); }
    // head with a crest of bolts
    circ(g, -14, -74 + b, 14, '#4a5cc0');
    for (const [dx, h, r] of [[-6, 26, -.5], [2, 32, -.2], [10, 24, .1]]) { g.save(); g.translate(-14 + dx, -84 + b); g.rotate(r); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(4, -h * .45); g.lineTo(0, -h * .4); g.lineTo(5, -h); g.lineTo(-3, -h * .5); g.lineTo(1, -h * .55); g.lineTo(-4, 0); g.closePath(); g.fill(); g.restore(); }
    tri(g, [-26, -76 + b], [-40, -70 + b], [-26, -68 + b], '#ffb347');
    if ((t + 1.4) % 4.2 < .12) eye(g, -19, -77 + b, 3.2, 0, 0, true); else { ell(g, -19, -77 + b, 3.6, 3.2, '#e8f4ff'); ell(g, -19.5, -77 + b, 1.2, 2.6, '#1f2a6a'); }
    if (Math.sin(t * 7) > .8) { g.strokeStyle = 'rgba(255,240,150,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40, -110 + b); g.lineTo(-34, -98 + b); g.lineTo(-40, -94 + b); g.lineTo(-32, -82 + b); g.stroke(); }
  },
  tempestra(g, t, o) {
    const b = -40 + Math.sin(t * 1.6) * 5;
    // spinning tornado tail down to the ground
    for (let k = 0; k < 7; k++) { const y = -4 - k * 8, w = 6 + k * 4, ph = t * 6 + k; g.strokeStyle = `rgba(200,246,238,${.85 - k * .06})`; g.lineWidth = 4; g.beginPath(); g.ellipse(Math.sin(ph * .3) * 3, y, w, 3, 0, ph % TAU, ph % TAU + 4.5); g.stroke(); }
    // cloud body coiling
    const N = 16, pts = [];
    for (let k = 0; k <= N; k++) { const u = k / N; pts.push([-34 + u * 70 + Math.sin(u * 6 + t * 2) * 4, b - 22 + Math.sin(u * Math.PI * 2 + t * 1.8) * 16 - u * 8]); }
    for (let k = N; k >= 0; k--) { const u = k / N, [x, y] = pts[k], r = 6 + (1 - u) * 13; circ(g, x, y, r, k % 2 ? '#5fb3a6' : '#7fd3c3'); circ(g, x - r * .2, y + r * .4, r * .55, '#e9fbf6'); }
    // ribbon wings
    for (const [sd, col] of [[-1, 'rgba(228,251,246,.85)'], [1, 'rgba(159,227,216,.85)']]) { g.fillStyle = col; g.beginPath(); g.moveTo(-12, b - 34); g.quadraticCurveTo(10, b - 80 - sd * 8 + Math.sin(t * 3) * 6, 50, b - 70 - sd * 12); g.quadraticCurveTo(20, b - 56, 4, b - 30); g.closePath(); g.fill(); }
    // head
    const [hx, hy] = pts[0];
    circ(g, hx - 6, hy - 10, 17, '#6fc4b7'); ell(g, hx - 18, hy - 4, 10, 7, '#e9fbf6'); circ(g, hx - 27, hy - 6, 2.4, '#2b2a24');
    for (const [dx, r] of [[-2, -.7], [8, -.3]]) { g.save(); g.translate(hx + dx, hy - 24); g.rotate(r); g.strokeStyle = '#e9fbf6'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-8, -16, 4, -26); g.stroke(); g.restore(); }
    eye(g, hx - 13, hy - 14, 3.4, t, .8, o.sleep);
    for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.1; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(Math.cos(a) * 46, b - 30 + Math.sin(a) * 14, 6, a, a + 3); g.stroke(); }
  },
  colossite(g, t, o) {
    const b = Math.sin(t * 1.1) * 1, glow2 = .6 + .4 * Math.sin(t * 2.4);
    legs(g, [-16, 16], 0, 22, 30, '#6f6a60');
    for (const x of [-16, 16]) { ell(g, x, -2, 14, 6, '#8f8a80'); }
    // boulder torso
    g.fillStyle = '#7f7a70'; g.beginPath(); g.moveTo(-34, -30 + b); g.lineTo(-38, -70 + b); g.lineTo(-20, -96 + b); g.lineTo(18, -98 + b); g.lineTo(38, -72 + b); g.lineTo(34, -30 + b); g.closePath(); g.fill();
    g.fillStyle = '#948f84'; g.beginPath(); g.moveTo(-38, -70 + b); g.lineTo(-20, -96 + b); g.lineTo(0, -97 + b); g.lineTo(-10, -66 + b); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,36,30,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, -40 + b); g.lineTo(-8, -52 + b); g.lineTo(14, -44 + b); g.moveTo(20, -80 + b); g.lineTo(28, -60 + b); g.stroke();
    // glowing amber core
    g.globalAlpha = .5 * glow2; circ(g, 0, -60 + b, 18, '#ffb347'); g.globalAlpha = 1;
    g.fillStyle = '#ffb347'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(Math.cos(a) * 10, -60 + b + Math.sin(a) * 10); } g.closePath(); g.fill();
    circ(g, -3, -63 + b, 3.5, '#fff3c2');
    // moss and crystal shoulders
    ell(g, 24, -94 + b, 12, 5, '#6f9440'); ell(g, -30, -80 + b, 8, 4, '#6f9440');
    for (const [x, h, c] of [[-40, 26, '#9fe3d8'], [-30, 34, '#7fd3c3'], [30, 30, '#b9a3f0'], [40, 22, '#9fe3d8']]) tri(g, [x - 6, -92 + b], [x, -92 + b - h], [x + 6, -92 + b], c);
    // huge fists
    for (const [x, d] of [[-48, -1], [46, 1]]) { ell(g, x, -54 + b, 11, 20, '#6f6a60'); circ(g, x + d * 2, -28 + b, 16, '#7f7a70'); circ(g, x + d * 2 - 5, -32 + b, 6, '#948f84'); }
    // small head
    g.fillStyle = '#8f8a80'; rr(g, -14, -120 + b, 28, 24, 8); g.fill();
    ell(g, -6, -110 + b, 4, 3, `rgba(255,190,90,${.6 + .4 * glow2})`); ell(g, 6, -110 + b, 4, 3, `rgba(255,190,90,${.6 + .4 * glow2})`);
    g.fillStyle = '#6f6a60'; g.fillRect(-14, -122 + b, 28, 5);
  },
  emberkit(g, t, o) {
    const b = Math.sin(t * 2.4) * 1;
    g.strokeStyle = '#e2683c'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(16, -22); g.quadraticCurveTo(34, -26, 30, -46); g.stroke();
    flame(g, 30, -44, 1, t);
    legs(g, [-12, -4, 8, 15], 0, 6, 12, '#d9702a');
    ell(g, 0, -20 + b, 22, 15, '#f08a3c'); ell(g, -5, -15 + b, 12, 8, '#fff1d6');
    tri(g, [-30, -48 + b], [-26, -66 + b], [-17, -52 + b], '#f08a3c'); tri(g, [-27, -55 + b], [-26, -66 + b], [-22, -57 + b], '#3b2a22');
    tri(g, [-14, -50 + b], [-6, -66 + b], [-4, -48 + b], '#f08a3c'); tri(g, [-9, -59 + b], [-6, -66 + b], [-5, -58 + b], '#3b2a22');
    circ(g, -18, -40 + b, 15, '#f08a3c'); ell(g, -27, -35 + b, 8, 6, '#fff1d6'); circ(g, -34, -37 + b, 2.4, '#2b2a24');
    eye(g, -22, -43 + b, 3.2, t, 0, o.sleep); ell(g, -12, -36 + b, 3, 2, 'rgba(240,120,110,.5)');
  },
  blazelynx(g, t, o) {
    const b = Math.sin(t * 2.2) * 1.2;
    for (const [ang, ph] of [[-.55, 0], [-.15, 1.3], [.25, 2.6]]) {
      g.save(); g.translate(14, -16); g.rotate(ang + Math.sin(t * 2 + ph) * .07);
      g.strokeStyle = '#a8322a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(18, -4, 24, -28); g.stroke();
      flame(g, 24, -26, 1.1, t, ph); g.restore();
    }
    ell(g, 10, -14, 18, 14, '#b8402a'); ell(g, 16, -2, 8, 4, '#ffe2b0');
    ell(g, -4, -34 + b, 14, 22, '#cf4a30'); ell(g, -9, -30 + b, 8, 15, '#ffe2b0');
    g.fillStyle = '#a8322a'; for (const x of [-15, -6]) { rr(g, x - 3.5, -24, 7, 24, 3.5); g.fill(); ell(g, x - 1, -1, 5, 3, '#ffe2b0'); }
    for (let k = 0; k < 9; k++) { const a = Math.PI * (.85 + k * .17), hx = -14 + Math.cos(a) * 16, hy = -56 + b + Math.sin(a) * 14; tri(g, [hx - 5, hy + 3], [-14 + Math.cos(a) * 30, -56 + b + Math.sin(a) * 26 + Math.sin(t * 9 + k) * 2], [hx + 5, hy + 3], k % 2 ? '#ffd84a' : '#f08a3c'); }
    tri(g, [-23, -64 + b], [-27, -90 + b], [-15, -68 + b], '#cf4a30'); tri(g, [-25, -84 + b], [-27, -94 + b], [-22, -84 + b], '#2b2a24');
    tri(g, [-11, -66 + b], [-4, -90 + b], [-3, -63 + b], '#cf4a30'); tri(g, [-5, -84 + b], [-4, -94 + b], [-2, -83 + b], '#2b2a24');
    circ(g, -14, -56 + b, 14, '#cf4a30'); ell(g, -24, -50 + b, 8, 6, '#ffe2b0'); circ(g, -31, -52 + b, 2.6, '#2b2a24');
    tri(g, [-14, -70 + b], [-10, -62 + b], [-18, -62 + b], '#ffd84a');
    if ((t + .9) % 4.2 < .12) eye(g, -19, -58 + b, 3.4, 0, 0, true); else { ell(g, -19, -58 + b, 3.6, 3.2, '#ffd84a'); ell(g, -19.5, -58 + b, 1.2, 2.8, '#2b2a24'); }
  },
  puddlepup(g, t, o) {
    const b = Math.sin(t * 2.6) * 1.2;
    g.fillStyle = '#3c82c0'; g.beginPath(); g.moveTo(18, -22); g.quadraticCurveTo(32, -30 + Math.sin(t * 5) * 3, 30, -16); g.quadraticCurveTo(26, -18, 18, -16); g.fill();
    legs(g, [-12, -3, 8, 15], 0, 7, 11, '#3c82c0');
    ell(g, 0, -19 + b, 23, 15, '#5aa7e0'); ell(g, -6, -14 + b, 12, 7, '#e3f3ff');
    circ(g, 8, -26 + b, 3.5, '#8ccaf0'); circ(g, 14, -20 + b, 2.5, '#8ccaf0');
    circ(g, -16, -38 + b, 16, '#5aa7e0'); ell(g, -27, -33 + b, 8, 6, '#e3f3ff'); circ(g, -34, -35 + b, 2.6, '#2b2a24');
    g.save(); g.translate(-6, -42 + b); g.rotate(.35 + Math.sin(t * 3) * .05); ell(g, 0, 8, 6, 12, '#3c82c0'); g.restore();
    g.fillStyle = '#9fdcf2'; g.beginPath(); g.moveTo(-16, -66 + b); g.quadraticCurveTo(-23, -56 + b, -16, -53 + b); g.quadraticCurveTo(-9, -56 + b, -16, -66 + b); g.fill();
    eye(g, -21, -41 + b, 3.3, t, 1.7, o.sleep); ell(g, -11, -34 + b, 3, 2, 'rgba(240,120,110,.45)');
  },
  tidehound(g, t, o) {
    const b = Math.sin(t * 2.2) * 1.2, sw = Math.sin(t * 3) * .12;
    g.save(); g.translate(20, -16 + b); g.rotate(-.55 + sw); ell(g, 14, 0, 18, 9, '#245f92');
    g.fillStyle = '#7fd3c3'; g.beginPath(); g.moveTo(28, 0); g.quadraticCurveTo(40, -18, 48, -16); g.quadraticCurveTo(38, -2, 48, 14); g.quadraticCurveTo(40, 10, 28, 0); g.fill(); g.restore();
    ell(g, 0, -22 + b, 26, 16, '#2f7ab8'); ell(g, -8, -16 + b, 16, 8, '#e3f3ff');
    for (const [x, y] of [[6, -28], [14, -22], [10, -32]]) circ(g, x, y + b, 2.4, '#7fd3c3');
    g.fillStyle = '#7fd3c3'; g.beginPath(); g.moveTo(-2, -36 + b); g.quadraticCurveTo(6, -58 + b, 18, -52 + b); g.quadraticCurveTo(12, -42 + b, 14, -34 + b); g.closePath(); g.fill();
    legs(g, [-17, -7], 0, 8, 18, '#245f92'); ell(g, -18, -1, 6, 3, '#7fd3c3'); ell(g, -8, -1, 6, 3, '#7fd3c3');
    for (let k = 0; k < 4; k++) { const x = -28 + k * 6, y = -40 + b + (k % 2) * 3; g.fillStyle = '#e3f3ff'; g.beginPath(); g.arc(x, y, 5, Math.PI, TAU); g.quadraticCurveTo(x + 2, y + 5, x - 5, y); g.fill(); }
    for (const [x, r] of [[-30, -.5], [-17, .35]]) { g.save(); g.translate(x, -60 + b); g.rotate(r); g.fillStyle = '#7fd3c3'; g.beginPath(); g.moveTo(-4, 6); g.quadraticCurveTo(-6, -8, 0, -18); g.quadraticCurveTo(6, -6, 4, 6); g.fill(); g.restore(); }
    circ(g, -24, -50 + b, 15, '#2f7ab8'); ell(g, -35, -44 + b, 9, 6, '#e3f3ff'); circ(g, -43, -46 + b, 2.8, '#1b2a3a');
    g.strokeStyle = 'rgba(27,42,58,.6)'; g.lineWidth = 1.2; for (const dy of [-1, 2]) { g.beginPath(); g.moveTo(-38, -42 + b + dy); g.lineTo(-48, -40 + b + dy * 2); g.stroke(); }
    eye(g, -28, -53 + b, 3.4, t, .4, o.sleep);
    for (let k = 0; k < 3; k++) { const p = (t * .5 + k / 3) % 1; g.strokeStyle = `rgba(220,245,255,${1 - p})`; g.lineWidth = 1.5; g.beginPath(); g.arc(-4 + k * 8 + Math.sin(t * 2 + k) * 3, -60 - p * 26, 2.5 * (1 - p * .4), 0, TAU); g.stroke(); }
  },
  sproutle(g, t, o) {
    const b = Math.sin(t * 2) * .8;
    legs(g, [-14, 14], 0, 9, 9, '#8fc964'); legs(g, [-6, 6], 2, 9, 9, '#7ab552');
    circ(g, -22, -18 + b, 11, '#a8d878'); eye(g, -26, -20 + b, 2.8, t, 2.2, o.sleep); ell(g, -18, -15 + b, 2.5, 1.6, 'rgba(240,120,110,.5)');
    g.save(); ell(g, 2, -18 + b, 22, 17, '#3d7a2d'); ell(g, 2, -21 + b, 20, 15, '#4f9a3c');
    for (const [x, y] of [[-6, -26], [6, -28], [12, -18], [-2, -14], [-12, -18]]) circ(g, x + 2, y + b, 4.5, '#6fbf4f');
    g.restore(); ell(g, 2, -6 + b, 21, 4, '#b9d88f');
    const sw = Math.sin(t * 2.5) * .15;
    g.save(); g.translate(-22, -28 + b); g.rotate(sw); g.strokeStyle = '#4f9a3c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -10); g.stroke();
    g.save(); g.translate(0, -10); g.rotate(-.7); ell(g, -5, 0, 6, 3.5, '#6fbf4f'); g.restore(); g.save(); g.translate(0, -10); g.rotate(.7); ell(g, 5, 0, 6, 3.5, '#86d065'); g.restore(); g.restore();
  },
  thornback(g, t, o) {
    const b = Math.sin(t * 1.8) * 1, nk = Math.sin(t * 1.5) * 1.5;
    g.fillStyle = '#4f9a3c'; g.beginPath(); g.moveTo(18, -24 + b); g.quadraticCurveTo(42, -20, 50, -4); g.quadraticCurveTo(36, -10, 14, -12 + b); g.closePath(); g.fill();
    legs(g, [-4, 20], 2, 10, 14, '#2f6624');
    for (let k = 0; k < 5; k++) { const x = -8 + k * 7, y = -38 + b - Math.sin(k / 4 * Math.PI) * 8; g.save(); g.translate(x, y); g.rotate(-.35 + k * .17); ell(g, 0, -8, 6, 12, k % 2 ? '#86d065' : '#6fbf4f'); g.strokeStyle = '#3d7a2d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 3); g.lineTo(0, -17); g.stroke(); g.restore(); }
    ell(g, 4, -24 + b, 26, 16, '#5aa743'); ell(g, 0, -16 + b, 18, 7, '#d8ecb0');
    legs(g, [-12, 12], 0, 11, 16, '#3d7a2d');
    for (const [x, y, c] of [[8, -30, '#f49ac1'], [18, -22, '#fff6e0']]) { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circ(g, x + Math.cos(a) * 3, y + b + Math.sin(a) * 3, 2.4, c); } circ(g, x, y + b, 1.6, '#e2683c'); }
    g.strokeStyle = '#5aa743'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, -28 + b); g.quadraticCurveTo(-30, -40 + b, -28 + nk, -58 + b); g.stroke();
    g.strokeStyle = '#d8ecb0'; g.lineWidth = 4; g.beginPath(); g.moveTo(-18, -24 + b); g.quadraticCurveTo(-34, -38 + b, -33 + nk, -54 + b); g.stroke();
    ell(g, -33 + nk, -62 + b, 13, 10, '#5aa743'); ell(g, -43 + nk, -59 + b, 6, 5, '#6fbf4f'); circ(g, -47 + nk, -60 + b, 1.6, '#2b2a24');
    eye(g, -34 + nk, -65 + b, 3, t, .9, o.sleep);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t * .4; circ(g, -27 + nk + Math.cos(a) * 4.5, -74 + b + Math.sin(a) * 4.5, 3, '#f49ac1'); } circ(g, -27 + nk, -74 + b, 2.6, '#ffd84a');
  },
  zappip(g, t, o) {
    const b = -Math.abs(Math.sin(t * 4)) * 2;
    legs(g, [-4, 4], 0, 3, 7, '#f08a3c');
    tri(g, [4, -28 + b], [-2, -42 + b], [-1, -35 + b], '#ffd84a'); tri(g, [-1, -35 + b], [-8, -40 + b], [-4, -26 + b], '#ffd84a');
    circ(g, 0, -16 + b, 14, '#8fa8f5'); circ(g, 2, -18 + b, 11, '#a9bdff'); ell(g, -2, -10 + b, 8, 5, '#e8eeff');
    const f = Math.sin(t * 10) * .3;
    g.save(); g.translate(10, -16 + b); g.rotate(-.3 + f); ell(g, 4, 0, 7, 4, '#6f88e0'); g.restore();
    tri(g, [-12, -16 + b], [-19, -13 + b], [-12, -11 + b], '#f08a3c');
    eye(g, -6, -19 + b, 3.4, t, .6, o.sleep); ell(g, -2, -12 + b, 2.6, 1.6, 'rgba(240,120,110,.45)');
  },
  mossmole(g, t, o) {
    const b = Math.sin(t * 1.6) * 1;
    legs(g, [-14, 12], 0, 10, 8, '#6e5236');
    ell(g, 0, -20 + b, 25, 19, '#8a6a44'); ell(g, -6, -14 + b, 13, 8, '#a8865c');
    for (const [x, y, r] of [[-2, -36, 9], [8, -34, 8], [16, -28, 7], [-10, -32, 6]]) circ(g, x, y + b, r, '#5aa743');
    for (const [x, y] of [[0, -40], [12, -36]]) { circ(g, x, y + b, 2.2, '#fff6e0'); circ(g, x, y + b, 1, '#ffd84a'); }
    ell(g, -27, -20 + b, 7, 5, '#f49ac1'); circ(g, -33, -21 + b, 2.2, '#c0507d');
    eye(g, -18, -26 + b, 2.6, t, 3, true);
    g.fillStyle = '#e8d8b8'; for (const x of [-22, -17, -12]) { rr(g, x - 2, -4, 4, 6, 2); g.fill(); }
  },
  shellby(g, t, o) {
    const b = Math.sin(t * 1.4) * .8;
    ell(g, -4, -6, 28, 7, '#a8cfc6'); ell(g, -4, -8, 26, 6, '#c3e3db');
    g.strokeStyle = '#a8cfc6'; g.lineWidth = 3; g.lineCap = 'round';
    for (const dx of [-30, -24]) { g.beginPath(); g.moveTo(dx + 2, -16); g.lineTo(dx - 2, -32 + Math.sin(t * 2 + dx) * 2); g.stroke(); circ(g, dx - 2, -33 + Math.sin(t * 2 + dx) * 2, 3.2, '#c3e3db'); }
    ell(g, -24, -16, 9, 8, '#c3e3db');
    eye(g, -28, -17, 2.4, t, 1.3, true);
    circ(g, 6, -28 + b, 20, '#2a6874'); circ(g, 6, -29 + b, 18, '#3d8f9e');
    g.strokeStyle = '#7fd3c3'; g.lineWidth = 3; g.beginPath();
    for (let a = 0; a < 3.6 * Math.PI; a += .2) { const r = 15 - a * 1.25; const x = 6 + Math.cos(a) * r, y = -29 + b + Math.sin(a) * r; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
    circ(g, -1, -38 + b, 4, 'rgba(255,255,255,.3)');
  },
  cindercrow(g, t, o) {
    const b = Math.sin(t * 3) * 1;
    legs(g, [-4, 4], 0, 3, 9, '#f2c94c');
    tri(g, [12, -24 + b], [32, -18 + b], [28, -30 + b], '#2b2a36'); tri(g, [28, -30 + b], [32, -18 + b], [34, -24 + b], '#f08a3c');
    ell(g, 0, -24 + b, 18, 14, '#3b3a48');
    g.save(); g.translate(6, -24 + b); g.rotate(-.15 + Math.sin(t * 6) * .12); ell(g, 2, 0, 14, 9, '#2b2a36'); ell(g, 12, 2, 5, 4, '#f08a3c'); g.restore();
    circ(g, -14, -38 + b, 11, '#3b3a48');
    tri(g, [-23, -40 + b], [-34, -36 + b], [-23, -34 + b], '#f2c94c');
    tri(g, [-12, -48 + b], [-6, -56 + b], [-4, -46 + b], '#3b3a48'); tri(g, [-7, -53 + b], [-6, -56 + b], [-4, -51 + b], '#f08a3c');
    const blink = (t + .5) % 4.2 < .12;
    if (blink) eye(g, -16, -40 + b, 2.8, 0, 0, true); else { circ(g, -16, -40 + b, 3.4, '#ffd84a'); circ(g, -16.5, -40 + b, 1.6, '#2b2a24'); }
    for (let k = 0; k < 3; k++) { const p = (t * .6 + k / 3) % 1; circ(g, 10 + k * 6 + Math.sin(t * 3 + k) * 3, -20 - p * 30, 1.6 * (1 - p), `rgba(255,${150 + k * 30},60,${1 - p})`); }
  },
  glimmoth(g, t, o) {
    const b = -6 + Math.sin(t * 2) * 4, f = .75 + Math.abs(Math.sin(t * 7)) * .25;
    ell(g, 0, 0, 12, 3.5, 'rgba(0,0,0,.0)');
    g.save(); g.translate(4, -30 + b); g.scale(1, f);
    for (const [ry, rot, col] of [[-1, -.5, '#c9b8ff'], [1, .6, '#b39ef5']]) { g.save(); g.rotate(rot); ell(g, 14, 0, 20, 14 - (ry > 0 ? 3 : 0), col); circ(g, 18, 0, 5, '#ffd84a'); circ(g, 18, 0, 2.4, '#fff6e0'); g.restore(); }
    g.restore();
    ell(g, -4, -28 + b, 8, 13, '#f3e9d2'); for (let k = 0; k < 3; k++) ell(g, -4, -22 + b + k * 5, 7, 1.4, '#e2d3b0');
    circ(g, -8, -42 + b, 9, '#f3e9d2');
    g.strokeStyle = '#c9b8ff'; g.lineWidth = 2; for (const dx of [-12, -6]) { g.beginPath(); g.moveTo(dx, -49 + b); g.quadraticCurveTo(dx - 6, -60 + b, dx - 10, -58 + b); g.stroke(); }
    eye(g, -12, -43 + b, 3.4, t, 2.6, o.sleep);
    const tw = (t * 1.3) % 1; circ(g, 22 - tw * 10, -50 + b + tw * 20, 1.8 * (1 - tw), `rgba(255,250,200,${1 - tw})`);
  },
  voltwing(g, t, o) {
    const b = Math.sin(t * 3) * 1.5, f = Math.sin(t * 5) * .12;
    for (const [dy, len] of [[0, 36], [7, 28]]) { g.strokeStyle = '#ffd84a'; g.lineWidth = 4; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); let x = 8, y = -20 + b + dy; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += len / 4; y += k % 2 ? -7 : 7; g.lineTo(x, y); } g.stroke(); }
    for (const [rot, col, dx] of [[-1.3 + f, '#34408f', 8], [-.9 + f, '#4a5cc0', 2]]) {
      g.save(); g.translate(dx, -36 + b); g.rotate(rot); ell(g, 22, 0, 26, 10, col);
      g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(28, -6); g.lineTo(44, -2); g.lineTo(36, 0); g.lineTo(52, 5); g.lineTo(30, 7); g.closePath(); g.fill(); g.restore();
    }
    legs(g, [-4, 4], 0, 3.5, 12, '#f2b33c');
    ell(g, 0, -28 + b, 15, 17, '#4a5cc0'); ell(g, -4, -22 + b, 9, 11, '#ffe9a0');
    g.strokeStyle = '#f2b33c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -30 + b); g.lineTo(-3, -24 + b); g.lineTo(-7, -20 + b); g.lineTo(-2, -14 + b); g.stroke();
    circ(g, -10, -48 + b, 11, '#4a5cc0');
    for (const [x, h, r] of [[-14, 18, -.5], [-8, 24, -.25], [-2, 16, 0]]) { g.save(); g.translate(x, -56 + b); g.rotate(r); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(-3, 0); g.lineTo(1, -h * .55); g.lineTo(-2, -h * .5); g.lineTo(3, -h); g.lineTo(4, -h * .4); g.lineTo(2, 0); g.closePath(); g.fill(); g.restore(); }
    tri(g, [-19, -50 + b], [-31, -46 + b], [-19, -43 + b], '#f2b33c');
    if ((t + .3) % 4.2 < .12) eye(g, -13, -50 + b, 3, 0, 0, true); else { circ(g, -13, -50 + b, 3.4, '#fff6c4'); circ(g, -14, -50 + b, 1.8, '#2b2a24'); }
  },
  mosshulk(g, t, o) {
    const b = Math.sin(t * 1.4) * 1.2;
    g.fillStyle = '#6e4a2c'; g.fillRect(10, -100 + b, 6, 34); circ(g, 13, -104 + b, 15, '#3f8f3a'); circ(g, 5, -99 + b, 10, '#58ad45'); circ(g, 22, -97 + b, 9, '#4f9a3c'); circ(g, 9, -108 + b, 4, 'rgba(255,255,220,.35)');
    legs(g, [-10, 10], 0, 14, 16, '#5e4530'); ell(g, -11, -1, 9, 3, '#4a3624'); ell(g, 9, -1, 9, 3, '#4a3624');
    ell(g, 0, -40 + b, 24, 30, '#7a5c3c'); ell(g, -5, -34 + b, 14, 19, '#a8865c');
    for (const [x, y, r] of [[-16, -62, 12], [0, -70, 13], [16, -62, 12], [22, -48, 9], [-22, -48, 9], [6, -74, 7]]) circ(g, x, y + b, r, '#4f9a3c');
    for (const [x, y, r] of [[-6, -72, 5], [10, -68, 5], [-18, -58, 4]]) circ(g, x, y + b, r, '#6fbf4f');
    for (const [x, y, c] of [[-14, -66, '#f49ac1'], [14, -66, '#fff6e0'], [20, -52, '#ffd84a']]) { circ(g, x, y + b, 2.6, c); circ(g, x, y + b, 1.1, '#e2683c'); }
    for (const [x, s2] of [[-25, 1], [25, -1]]) { ell(g, x, -36 + b, 8, 16, '#6a4f34'); for (let k = -1; k <= 1; k++) tri(g, [x + k * 4 - 2, -22 + b], [x + k * 4, -14 + b], [x + k * 4 + 2, -22 + b], '#e8d8b8'); }
    ell(g, -10, -50 + b, 9, 6, '#a8865c'); ell(g, -16, -51 + b, 3.6, 2.6, '#3b2a22');
    eye(g, -16, -58 + b, 3, t, 1.1, o.sleep); eye(g, -4, -58 + b, 3, t, 1.1, o.sleep);
  },
  conchord(g, t, o) {
    const b = Math.sin(t * 1.2) * 1;
    g.strokeStyle = '#8fd0c6'; g.lineWidth = 4; g.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const x = -20 + k * 6, w = Math.sin(t * 3 + k) * 3; g.beginPath(); g.moveTo(x, -14); g.quadraticCurveTo(x - 4 + w, -6, x - 6 + w, -1); g.quadraticCurveTo(x - 8 + w, 2, x - 4 + w, 1); g.stroke(); }
    const ax = [[2, -28, 22, 18], [8, -44, 18, 15], [13, -58, 14, 12], [17, -70, 10, 9], [20, -80, 7, 6], [22, -87, 4, 4]];
    ax.forEach(([x, y, rx, ry], i) => {
      ell(g, x, y + b, rx, ry, i % 2 ? '#5fb3b0' : '#7fd3c3');
      g.strokeStyle = 'rgba(31,85,96,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + b + ry * .3, rx * .9, ry * .5, 0, .2, Math.PI - .2); g.stroke();
      if (i < 4) for (const s2 of [-1, 1]) tri(g, [x + s2 * rx * .8 - 3, y + b - ry * .2], [x + s2 * (rx + 7), y + b - ry * .7], [x + s2 * rx * .8 + 2, y + b - ry * .6], '#f3ead6');
    });
    ell(g, -6, -26 + b, 12, 16, '#f49ac1'); ell(g, -6, -26 + b, 8, 12, '#ffd0de');
    ell(g, -14, -18 + b, 13, 11, '#b8e6dd');
    eye(g, -19, -21 + b, 2.8, t, 1.8, o.sleep); eye(g, -9, -21 + b, 2.8, t, 1.8, o.sleep);
    g.strokeStyle = '#2b2a24'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(-14, -14 + b, 2.4, 1.6 + Math.abs(Math.sin(t * 3)) * 1.2, 0, 0, TAU); g.stroke();
    for (let k = 0; k < 2; k++) { const p = (t * .45 + k / 2) % 1, x = -26 - p * 14 + k * 6, y = -40 - p * 30 + b; g.globalAlpha *= 1 - p; circ(g, x, y, 3, '#fff8e8'); g.strokeStyle = '#fff8e8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 2.6, y); g.lineTo(x + 2.6, y - 10); g.lineTo(x + 7, y - 8); g.stroke(); g.globalAlpha /= Math.max(.001, 1 - p); }
  },
  ashraven(g, t, o) {
    const b = Math.sin(t * 2.6) * 1.5, f = Math.sin(t * 4) * .1;
    const wing = (x, y, ang, len, col, tip) => { g.save(); g.translate(x, y); g.rotate(ang); for (let k = 0; k < 5; k++) { g.save(); g.rotate((k - 2) * .17); ell(g, len * .55, 0, len * .55, 4 + (4 - Math.abs(k - 2)) * .8, col); ell(g, len * .98, 0, len * .16, 3, tip); g.restore(); } g.restore(); };
    for (let k = 0; k < 3; k++) { const y = -16 + k * 5 + b; tri(g, [6, y - 3], [40, y + 4 + k * 3], [6, y + 3], '#2b2a36'); flame(g, 40, y + 6 + k * 3, .55, t, k); }
    wing(6, -44 + b, -.85 + f, 42, '#2b2a36', '#f08a3c');
    legs(g, [-4, 4], 0, 3.5, 10, '#f2c94c');
    ell(g, 0, -32 + b, 13, 20, '#4a4858'); ell(g, -3, -30 + b, 6, 13, '#3b3a48');
    g.strokeStyle = '#ffb35c'; g.lineWidth = 2; for (const dy of [-6, 0, 6]) { g.beginPath(); g.moveTo(-8, -32 + b + dy); g.lineTo(-3, -28 + b + dy); g.lineTo(2, -32 + b + dy); g.stroke(); }
    wing(-4, -44 + b, -2.3 - f, 38, '#3b3a48', '#ffb35c');
    circ(g, -6, -58 + b, 10, '#4a4858');
    for (let k = 0; k < 3; k++) flame(g, -10 + k * 5, -66 + b, .75, t, k * 2);
    tri(g, [-15, -59 + b], [-28, -55 + b], [-15, -53 + b], '#f2c94c');
    if ((t + .2) % 4.2 < .12) eye(g, -9, -60 + b, 3, 0, 0, true); else { circ(g, -9, -60 + b, 3.6, '#ffb35c'); circ(g, -9.5, -60 + b, 1.7, '#2b2a24'); }
    for (let k = 0; k < 4; k++) { const p = (t * .5 + k / 4) % 1; circ(g, 10 + k * 7 + Math.sin(t * 3 + k) * 4, -30 - p * 44, 2 * (1 - p), `rgba(255,${140 + k * 25},60,${1 - p})`); }
  },
  luminmoth(g, t, o) {
    const b = -10 + Math.sin(t * 1.8) * 5, f = .72 + Math.abs(Math.sin(t * 4)) * .28;
    const wings = (list) => { g.save(); g.translate(2, -48 + b); g.scale(1, f); for (const [rot, rx, ry, col, sp] of list) { g.save(); g.rotate(rot); ell(g, rx * .8, 0, rx, ry, col); ell(g, rx * .8, 0, rx * .75, ry * .7, 'rgba(255,255,255,.12)'); circ(g, rx * 1.05, 0, ry * .42, sp); circ(g, rx * 1.05, 0, ry * .2, '#2b2a24'); circ(g, rx * 1.05 - 2, -2, ry * .1, '#fff'); g.restore(); } g.restore(); };
    wings([[-.85, 30, 20, '#2f8f8a', '#ffd84a'], [.45, 22, 14, '#3fa8a0', '#ffb35c']]);
    g.globalCompositeOperation = 'lighter'; circ(g, -2, -24 + b, 22, 'rgba(255,200,100,.22)'); g.globalCompositeOperation = 'source-over';
    circ(g, -2, -24 + b, 12, '#ffb347'); ell(g, -5, -27 + b, 5, 7, '#ffe2a0');
    g.strokeStyle = '#d9643f'; g.lineWidth = 1.5; for (const dx of [-6, 0, 6]) { g.beginPath(); g.ellipse(-2, -24 + b, Math.abs(dx) + 2, 12, 0, 0, TAU); g.stroke(); }
    g.fillStyle = '#7a5232'; g.fillRect(-7, -37 + b, 10, 3); g.fillRect(-4, -13 + b, 4, 3);
    g.strokeStyle = '#ffd84a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-2, -10 + b); g.lineTo(-2 + Math.sin(t * 3) * 2, -2 + b); g.stroke();
    for (let k = 0; k < 7; k++) { const a = Math.PI + k / 6 * Math.PI; circ(g, -6 + Math.cos(a) * 10, -46 + b + Math.sin(a) * 6, 5, '#fff8e8'); }
    wings([[-.3, 20, 11, 'rgba(127,211,195,.85)', '#ffd84a']]);
    circ(g, -9, -56 + b, 9, '#fff8e8');
    g.strokeStyle = '#ffd84a'; g.lineWidth = 2;
    for (const dx of [-14, -6]) { g.beginPath(); g.moveTo(dx, -63 + b); g.quadraticCurveTo(dx - 6, -80 + b, dx - 14, -80 + b); g.stroke(); for (let k = 1; k < 4; k++) { const x = dx - 3 - k * 3, y = -66 - k * 4 + b; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 3); g.stroke(); } }
    eye(g, -13, -57 + b, 3.8, t, 2.1, o.sleep);
  },
  lumikoi(g, t, o) {
    const b = -14 + Math.sin(t * 2) * 3, sw = Math.sin(t * 3.2);
    g.globalCompositeOperation = 'lighter'; circ(g, 0, -26 + b, 30, 'rgba(160,230,255,.16)'); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(200,240,255,.7)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -4, 22, 5, 0, 0, TAU); g.stroke();
    g.save(); g.translate(20, -26 + b); g.rotate(sw * .25);
    g.fillStyle = '#ffb8a0'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(18, -16, 30, -12); g.quadraticCurveTo(20, 0, 30, 14); g.quadraticCurveTo(18, 14, 0, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(16, -8, 24, -8); g.quadraticCurveTo(16, 0, 4, 0); g.fill(); g.restore();
    ell(g, 0, -26 + b, 24, 13, '#fff8f0');
    for (const [x, y, rx, ry] of [[-4, -32, 9, 6], [10, -24, 7, 5], [-12, -22, 5, 4]]) ell(g, x, y + b, rx, ry, '#f07a4a');
    ell(g, 2, -36 + b, 6, 3, '#ffd84a');
    g.save(); g.translate(-2, -16 + b); g.rotate(.5 + sw * .2); ell(g, 6, 0, 9, 4, 'rgba(255,184,160,.9)'); g.restore();
    g.save(); g.translate(0, -38 + b); g.rotate(-.4 - sw * .15); ell(g, 6, -4, 10, 4, 'rgba(255,184,160,.9)'); g.restore();
    g.strokeStyle = '#f2b33c'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (const dy of [-1, 3]) { g.beginPath(); g.moveTo(-22, -24 + b + dy); g.quadraticCurveTo(-30, -20 + b + dy * 2, -32 + sw * 2, -14 + b + dy * 2); g.stroke(); }
    eye(g, -15, -29 + b, 3, t, 1.5, o.sleep);
    for (let k = 0; k < 3; k++) { const p = (t * .6 + k / 3) % 1; g.strokeStyle = `rgba(220,245,255,${1 - p})`; g.lineWidth = 1.4; g.beginPath(); g.arc(-20 - k * 5, -40 - p * 22 + b, 2.4, 0, TAU); g.stroke(); }
  },
  sunnybud(g, t, o) {
    const b = -Math.abs(Math.sin(t * 2.4)) * 1.5;
    legs(g, [-6, 6], 0, 6, 6, '#4f9a3c');
    ell(g, 0, -14 + b, 13, 12, '#6fbf4f'); ell(g, -2, -11 + b, 8, 6, '#d8ecb0');
    for (const x of [-12, 12]) { g.save(); g.translate(x, -16 + b); g.rotate((x < 0 ? -.6 : .6) + Math.sin(t * 3 + x) * .15); ell(g, x < 0 ? -6 : 6, 0, 8, 4, '#86d065'); g.restore(); }
    g.strokeStyle = '#4f9a3c'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -24 + b); g.lineTo(0, -28 + b); g.stroke();
    for (let k = 0; k < 7; k++) { g.save(); g.translate(0, -36 + b); g.rotate((k - 3) * .42); ell(g, 0, -9, 5, 9, k % 2 ? '#ffd84a' : '#f2c94c'); g.restore(); }
    circ(g, 0, -36 + b, 9, '#ffe27a');
    eye(g, -4, -36 + b, 2.4, t, .5, o.sleep); eye(g, 3, -36 + b, 2.4, t, .5, o.sleep);
    ell(g, -6, -32 + b, 2.2, 1.4, 'rgba(240,120,110,.5)');
  },
  solflora(g, t, o) {
    const b = Math.sin(t * 2) * 1.5, sw = Math.sin(t * 1.6) * .08;
    for (const [x, c] of [[-14, '#3d7a2d'], [-6, '#4f9a3c'], [4, '#3d7a2d'], [12, '#4f9a3c']]) tri(g, [x - 7, 0], [x, -24], [x + 7, 0], c);
    g.strokeStyle = '#5aa743'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(-4, -34 + b, -2, -52 + b); g.stroke();
    for (const s2 of [-1, 1]) { g.save(); g.translate(-2, -38 + b); g.rotate(s2 * (.8 + Math.sin(t * 2 + s2) * .2)); ell(g, 0, -14, 5, 13, '#6fbf4f'); g.restore(); }
    g.save(); g.translate(-4, -66 + b); g.rotate(sw);
    for (let k = 0; k < 14; k++) { g.save(); g.rotate(k / 14 * TAU + t * .25); ell(g, 0, -18, 5, 10, k % 2 ? '#ffd84a' : '#f2b33c'); g.restore(); }
    circ(g, 0, 0, 13, '#8a5a30'); circ(g, 0, 0, 10, '#6e4a2c');
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; circ(g, Math.cos(a) * 6, Math.sin(a) * 6, 1.3, '#a8794a'); }
    eye(g, -5, -2, 2.8, t, 1.2, o.sleep); eye(g, 4, -2, 2.8, t, 1.2, o.sleep);
    g.strokeStyle = '#2b2a24'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 2, 3, .3, Math.PI - .3); g.stroke();
    g.restore();
  },
  otterpop(g, t, o) {
    const b = Math.sin(t * 2.6) * 1;
    g.fillStyle = '#8a603a'; g.beginPath(); g.moveTo(9, -8); g.quadraticCurveTo(26, -8, 28, 2); g.quadraticCurveTo(18, 0, 7, -2); g.fill();
    legs(g, [-6, 6], 0, 6, 6, '#6e4a2c');
    ell(g, 0, -18 + b, 12, 16, '#a8794a'); ell(g, -2, -15 + b, 8, 11, '#f3dfc0');
    circ(g, -5, -19 + b, 5, '#9fdcf2'); g.strokeStyle = '#5aa7e0'; g.lineWidth = 1.2; for (const a of [-.6, 0, .6]) { g.beginPath(); g.moveTo(-5, -15 + b); g.lineTo(-5 + Math.sin(a) * 5, -15 + b - Math.cos(a) * 7); g.stroke(); }
    ell(g, -10, -21 + b, 4, 3, '#8a603a'); ell(g, 0, -22 + b, 4, 3, '#8a603a');
    circ(g, -2, -38 + b, 11, '#a8794a'); ell(g, -9, -34 + b, 6, 4.5, '#f3dfc0'); circ(g, -14, -35 + b, 2, '#2b2a24');
    circ(g, 5, -46 + b, 3, '#8a603a'); circ(g, -9, -47 + b, 3, '#8a603a');
    g.fillStyle = '#5aa7e0'; g.beginPath(); g.moveTo(3, -50 + b); g.quadraticCurveTo(-1, -44 + b, 3, -42 + b); g.quadraticCurveTo(7, -44 + b, 3, -50 + b); g.fill();
    eye(g, -6, -40 + b, 2.6, t, .7, o.sleep);
    g.strokeStyle = 'rgba(43,42,36,.6)'; g.lineWidth = 1; for (const dy of [-1, 2]) { g.beginPath(); g.moveTo(-12, -34 + b + dy); g.lineTo(-20, -33 + b + dy * 2); g.stroke(); }
  },
  otterain(g, t, o) {
    const b = -12 + Math.sin(t * 1.8) * 3;
    g.strokeStyle = 'rgba(159,220,242,.8)'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (let k = 0; k < 6; k++) { const p = (t * 1.4 + k / 6) % 1, x = -18 + k * 8, y = -6 + b + p * (10 - b); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1, y + 5); g.stroke(); }
    for (const [x, y, r, c] of [[-18, -12, 9, '#c8d8e4'], [0, -8, 12, '#c8d8e4'], [18, -10, 9, '#c8d8e4'], [-18, -15, 10, '#eef5fa'], [-6, -19, 13, '#eef5fa'], [8, -17, 12, '#eef5fa'], [20, -13, 9, '#eef5fa']]) circ(g, x, y + b, r, c);
    g.strokeStyle = '#7a5232'; g.lineWidth = 7; g.beginPath(); g.moveTo(22, -30 + b); g.quadraticCurveTo(38, -36 + b, 34, -52 + b); g.stroke();
    ell(g, 4, -30 + b, 24, 10, '#7a5232'); ell(g, 0, -27 + b, 16, 5, '#f3dfc0');
    for (let k = 0; k < 4; k++) { const x = -2 + k * 7; g.fillStyle = '#5aa7e0'; g.beginPath(); g.arc(x, -38 + b, 4, Math.PI, TAU); g.quadraticCurveTo(x + 1, -35 + b, x - 4, -38 + b); g.fill(); }
    circ(g, -20, -40 + b, 12, '#8a603a'); ell(g, -28, -36 + b, 7, 5, '#f3dfc0'); circ(g, -34, -37 + b, 2, '#2b2a24');
    circ(g, -14, -50 + b, 3.4, '#7a5232'); circ(g, -25, -51 + b, 3.4, '#7a5232');
    ell(g, -18, -26 + b, 4, 3, '#8a603a'); circ(g, -22, -27 + b, 3.6, '#fff8e8');
    eye(g, -22, -43 + b, 2.8, t, 1.9, o.sleep);
  },
  emberfly(g, t, o) {
    const b = -16 + Math.sin(t * 3) * 4, f = Math.abs(Math.sin(t * 14));
    g.globalCompositeOperation = 'lighter'; circ(g, 10, -20 + b, 16, 'rgba(255,150,60,.25)'); g.globalCompositeOperation = 'source-over';
    ell(g, 10, -20 + b, 9, 7, '#ffb347'); ell(g, 12, -21 + b, 5, 4, '#ffe27a');
    g.strokeStyle = '#2b2a24'; g.lineWidth = 1.2; for (const x of [-4, 0, 4]) { g.beginPath(); g.moveTo(x - 2, -18 + b); g.lineTo(x - 4, -10 + b); g.stroke(); }
    ell(g, -2, -24 + b, 8, 7, '#3b3a48');
    g.save(); g.translate(0, -30 + b); g.scale(1, f * .8 + .2); ell(g, 8, -6, 12, 6, 'rgba(220,240,255,.75)'); ell(g, 4, -8, 10, 5, 'rgba(220,240,255,.6)'); g.restore();
    circ(g, -12, -26 + b, 7, '#4a4858');
    g.strokeStyle = '#4a4858'; g.lineWidth = 1.5; for (const dx of [-14, -10]) { g.beginPath(); g.moveTo(dx, -32 + b); g.quadraticCurveTo(dx - 4, -40 + b, dx - 8, -40 + b); g.stroke(); circ(g, dx - 8, -40 + b, 1.8, '#ffb347'); }
    if ((t + .6) % 4.2 < .12) eye(g, -14, -27 + b, 2.6, 0, 0, true); else { circ(g, -14, -27 + b, 3.2, '#ffd84a'); circ(g, -14.5, -27 + b, 1.5, '#2b2a24'); }
  },
  nimbuzz(g, t, o) {
    const b = -12 + Math.sin(t * 2.2) * 3, sh = Math.sin(t * 20) > .6;
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(0, -16 + b); g.lineTo(6, -6 + b); g.lineTo(2, -6 + b); g.lineTo(7, 4 + b); g.lineTo(-3, -8 + b); g.lineTo(1, -8 + b); g.closePath(); g.fill();
    for (const [x, y, r] of [[-12, -26, 10], [0, -32, 13], [12, -26, 10], [-4, -20, 11], [8, -20, 10]]) circ(g, x, y + b, r, '#7f86a3');
    for (const [x, y, r] of [[-12, -29, 6], [0, -36, 8], [12, -29, 6]]) circ(g, x, y + b, r, '#a4abc6');
    eye(g, -6, -26 + b, 2.6, t, 2.9, o.sleep); eye(g, 4, -26 + b, 2.6, t, 2.9, o.sleep);
    g.strokeStyle = '#2b2a24'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-9, -31 + b); g.lineTo(-4, -30 + b); g.moveTo(1, -30 + b); g.lineTo(6, -31 + b); g.stroke();
    ell(g, -10, -21 + b, 2.6, 1.6, '#ffd84a'); ell(g, 8, -21 + b, 2.6, 1.6, '#ffd84a');
    if (sh) { g.strokeStyle = '#fff6a0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(16, -38 + b); g.lineTo(20, -42 + b); g.lineTo(18, -43 + b); g.lineTo(23, -48 + b); g.stroke(); }
  },
  echobat(g, t, o) {
    const b = -16 + Math.sin(t * 4) * 3, f = Math.sin(t * 10) * .35;
    for (const s2 of [-1, 1]) {
      g.save(); g.translate(s2 * 6, -28 + b); g.scale(s2, 1); g.rotate(-f);
      g.fillStyle = '#5a4f7a'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -16, 28, -8); g.lineTo(24, -1); g.lineTo(19, -3); g.lineTo(15, 3); g.lineTo(10, 0); g.lineTo(5, 5); g.closePath(); g.fill(); g.restore();
    }
    circ(g, 0, -26 + b, 11, '#7a6fa0'); ell(g, -1, -22 + b, 6, 6, '#c9b8ff');
    tri(g, [-9, -33 + b], [-13, -52 + b], [-2, -36 + b], '#7a6fa0'); tri(g, [-8, -36 + b], [-11, -47 + b], [-4, -37 + b], '#f49ac1');
    tri(g, [2, -36 + b], [9, -52 + b], [9, -33 + b], '#7a6fa0'); tri(g, [4, -37 + b], [8, -47 + b], [8, -35 + b], '#f49ac1');
    eye(g, -5, -28 + b, 2.6, t, 1.4, o.sleep); eye(g, 3, -28 + b, 2.6, t, 1.4, o.sleep);
    tri(g, [-3, -21 + b], [-2, -17 + b], [-1, -21 + b], '#fff');
    for (let k = 0; k < 3; k++) { const p = (t * .9 + k / 3) % 1; g.strokeStyle = `rgba(201,184,255,${1 - p})`; g.lineWidth = 2; g.beginPath(); g.arc(-12 - p * 18, -28 + b, 4 + p * 10, Math.PI * .7, Math.PI * 1.3); g.stroke(); }
  },
  sonarwing(g, t, o) {
    const b = Math.sin(t * 1.8) * 1.2;
    legs(g, [-6, 6], 0, 5, 14, '#3f3560');
    g.fillStyle = '#3f3560'; g.beginPath(); g.moveTo(-6, -60 + b); g.quadraticCurveTo(-36, -40, -32, -4);
    for (let k = 0; k < 6; k++) { const x = -32 + k * 12; g.quadraticCurveTo(x + 6, -10, x + 12, -4); }
    g.quadraticCurveTo(34, -40, 6, -60 + b); g.closePath(); g.fill();
    g.strokeStyle = '#5a4f7a'; g.lineWidth = 2; for (const x of [-22, -10, 10, 22]) { g.beginPath(); g.moveTo(0, -56 + b); g.lineTo(x, -6); g.stroke(); }
    ell(g, 0, -34 + b, 13, 22, '#6a5f90'); ell(g, -2, -32 + b, 8, 14, '#c9b8ff');
    for (const [x, rot] of [[-16, -.5], [12, .4]]) {
      g.save(); g.translate(x, -76 + b); g.rotate(rot); ell(g, 0, 0, 9, 15, '#6a5f90'); ell(g, 0, 1, 6, 11, '#9fe3d8');
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 1, 3, 6, 0, 0, TAU); g.stroke(); g.restore();
    }
    circ(g, -2, -60 + b, 11, '#6a5f90'); tri(g, [-6, -70 + b], [-2, -80 + b], [2, -70 + b], '#9fe3d8');
    for (const x of [-7, 2]) { circ(g, x, -61 + b, 3.2, '#9fe3d8'); circ(g, x - .6, -61 + b, 1.4, '#1d2a3a'); }
    for (let k = 0; k < 2; k++) { const p = (t * .7 + k / 2) % 1; g.strokeStyle = `rgba(159,227,216,${(1 - p) * .8})`; g.lineWidth = 2; g.beginPath(); g.arc(-16, -76 + b, 14 + p * 22, Math.PI * .8, Math.PI * 1.4); g.stroke(); }
  },
  lanterneel(g, t, o) {
    const b = -10 + Math.sin(t * 2) * 3, pts = [];
    for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push([-16 + u * 44, -24 + b + Math.sin(u * Math.PI * 2 + t * 3) * 7]); }
    const [ex, ey] = pts[10]; tri(g, [ex - 2, ey], [ex + 10, ey - 8], [ex + 10, ey + 8], '#5a74d0');
    for (let k = 10; k >= 0; k--) { const u = k / 10, [x, y] = pts[k], r = 3 + (1 - u) * 7; circ(g, x, y, r, '#2f4a7a'); circ(g, x - r * .1, y + r * .45, r * .45, '#ffe9a0'); if (k % 2 === 0 && k) circ(g, x, y - r * .4, 1.6, '#ffd84a'); }
    const [hx, hy] = pts[0];
    circ(g, hx, hy, 10, '#2f4a7a'); ell(g, hx - 6, hy + 4, 6, 3, '#ffe9a0');
    g.strokeStyle = '#2f4a7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx + 2, hy - 9); g.quadraticCurveTo(hx - 4, hy - 24, hx - 14, hy - 18); g.stroke();
    const gl = .7 + .3 * Math.sin(t * 4);
    g.globalCompositeOperation = 'lighter'; circ(g, hx - 14, hy - 18, 9 * gl, 'rgba(255,230,120,.4)'); g.globalCompositeOperation = 'source-over';
    circ(g, hx - 14, hy - 18, 3.6, '#ffe27a');
    circ(g, hx - 3, hy - 3, 3.4, '#fff'); circ(g, hx - 4, hy - 3, 1.8, '#1d2a3a');
  },
  mimichest(g, t, o) {
    const b = -Math.abs(Math.sin(t * 3)) * 2, op = .3 + Math.abs(Math.sin(t * 1.5)) * .25;
    legs(g, [-12, 12], 0, 6, 6, '#5a3d27');
    g.fillStyle = '#3a1f28'; g.beginPath(); g.ellipse(0, -24 + b, 18, 6, 0, Math.PI, TAU); g.fill();
    g.fillStyle = '#8a603a'; rr(g, -20, -24 + b, 40, 22, 4); g.fill();
    g.fillStyle = '#c08a3c'; g.fillRect(-15, -24 + b, 4, 22); g.fillRect(11, -24 + b, 4, 22);
    for (let k = 0; k < 6; k++) tri(g, [-16 + k * 6.4, -24 + b], [-13 + k * 6.4, -19 + b], [-10 + k * 6.4, -24 + b], '#fff8e8');
    ell(g, -6, -26 + b, 6, 3, '#e2557a');
    g.save(); g.translate(20, -24 + b); g.rotate(-op);
    g.fillStyle = '#9a6a3f'; rr(g, -40, -14, 40, 14, [8, 8, 2, 2]); g.fill();
    g.fillStyle = '#c08a3c'; g.fillRect(-35, -14, 4, 14); g.fillRect(-9, -14, 4, 14);
    for (let k = 0; k < 6; k++) tri(g, [-36 + k * 6.4, 0], [-33 + k * 6.4, -5 + 10], [-30 + k * 6.4, 0], '#fff8e8');
    circ(g, -27, -7, 3.4, '#fff'); circ(g, -28, -7, 1.8, '#2b2a24'); circ(g, -15, -7, 3.4, '#fff'); circ(g, -16, -7, 1.8, '#2b2a24');
    g.restore();
    circ(g, 0, -12 + b, 3.4, '#ffd84a');
  },
  runeling(g, t, o) {
    const b = -10 + Math.sin(t * 2) * 3, gl = .6 + .4 * Math.sin(t * 2.5);
    g.fillStyle = '#8f8a80'; rr(g, -12, -46 + b, 24, 32, 9); g.fill();
    g.fillStyle = '#a7a296'; rr(g, -12, -46 + b, 9, 32, [9, 0, 0, 9]); g.fill();
    ell(g, 4, -46 + b, 7, 3, '#6fbf4f');
    g.strokeStyle = `rgba(127,211,195,${gl})`; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -24 + b); g.lineTo(0, -36 + b); g.lineTo(5, -31 + b); g.moveTo(0, -30 + b); g.lineTo(-5, -26 + b); g.stroke();
    eye(g, -4, -40 + b, 2.6, t, 3.6, o.sleep); eye(g, 4, -40 + b, 2.6, t, 3.6, o.sleep);
    const a = t * 1.6; circ(g, -18 + Math.sin(a) * 2, -26 + b + Math.cos(a) * 3, 4.5, '#7f7a70'); circ(g, 17 - Math.sin(a) * 2, -24 + b - Math.cos(a) * 3, 4.5, '#7f7a70');
  },
  runegard(g, t, o) {
    const b = Math.sin(t * 1.2) * .8, gl = .6 + .4 * Math.sin(t * 2);
    legs(g, [-8, 8], 0, 10, 20, '#6f6a60');
    g.fillStyle = '#8f8a80'; g.beginPath(); g.moveTo(-18, -18 + b); g.lineTo(-15, -60 + b); g.lineTo(15, -60 + b); g.lineTo(18, -18 + b); g.closePath(); g.fill();
    g.fillStyle = '#a7a296'; g.beginPath(); g.moveTo(-18, -18 + b); g.lineTo(-15, -60 + b); g.lineTo(-5, -60 + b); g.lineTo(-7, -18 + b); g.closePath(); g.fill();
    circ(g, -16, -58 + b, 8, '#a7a296'); circ(g, 16, -58 + b, 8, '#9a958a');
    g.strokeStyle = `rgba(127,211,195,${gl})`; g.lineWidth = 3; g.beginPath(); g.arc(0, -40 + b, 7, 0, TAU); g.moveTo(0, -47 + b); g.lineTo(0, -33 + b); g.stroke();
    g.fillStyle = '#9a958a'; rr(g, -10, -82 + b, 20, 22, 6); g.fill();
    g.fillStyle = '#3a3a40'; g.fillRect(-9, -74 + b, 18, 5); g.fillStyle = `rgba(127,211,195,${.6 + .4 * gl})`; g.fillRect(-7, -73 + b, 5, 3); g.fillRect(2, -73 + b, 5, 3);
    tri(g, [-3, -82 + b], [2, -94 + b], [5, -82 + b], '#7fd3c3');
    g.fillStyle = '#7f7a70'; rr(g, 14, -54 + b, 7, 30, 3); g.fill();
    ell(g, -22, -38 + b, 12, 19, '#7f7a70'); ell(g, -22, -38 + b, 9, 15, '#8f8a80');
    g.strokeStyle = `rgba(127,211,195,${gl})`; g.lineWidth = 2; g.beginPath(); g.moveTo(-22, -48 + b); g.lineTo(-22, -28 + b); g.moveTo(-28, -40 + b); g.lineTo(-16, -36 + b); g.stroke();
  },
  aurorix(g, t, o) {
    const b = Math.sin(t * 1.4) * 2, f = Math.sin(t * 1.8) * .08;
    const wing = (x, y, rot, sc, al) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha *= al;
      const gr = g.createLinearGradient(0, 0, 80, -60); gr.addColorStop(0, '#3fa8a0'); gr.addColorStop(.5, '#7f6fe0'); gr.addColorStop(1, '#f49ac1');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, -60); g.lineTo(88, -50); g.quadraticCurveTo(70, -30, 80, -10); g.quadraticCurveTo(60, -18, 54, -2); g.quadraticCurveTo(36, -10, 26, 6); g.closePath(); g.fill();
      g.strokeStyle = '#2b3a6a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, -60); g.lineTo(88, -50); g.moveTo(40, -60); g.lineTo(80, -10); g.moveTo(40, -60); g.lineTo(54, -2); g.stroke();
      g.restore();
    };
    g.strokeStyle = '#3a4f8a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(26, -18); g.quadraticCurveTo(64, -10, 72, -34 + Math.sin(t * 2) * 4); g.stroke();
    tri(g, [66, -36 + Math.sin(t * 2) * 4], [86, -52 + Math.sin(t * 2) * 4], [78, -28 + Math.sin(t * 2) * 4], '#9fe3d8');
    wing(14, -50 + b, -.2 + f, 1, .7);
    legs(g, [16, 28], 0, 10, 20, '#2b3a6a');
    ell(g, 6, -30 + b, 30, 20, '#3a4f8a'); ell(g, 0, -24 + b, 20, 11, '#cfe8f0');
    legs(g, [-18, -6], 0, 10, 22, '#2f4278');
    for (const x of [-22, -18, -14, -10, -6, -2]) tri(g, [x - 1.5, 0], [x - 3, 4], [x + 1.5, 0], '#e8f0f8');
    wing(-2, -52 + b, -.5 - f, 1.1, 1);
    g.strokeStyle = '#3a4f8a'; g.lineWidth = 16; g.beginPath(); g.moveTo(-12, -40 + b); g.quadraticCurveTo(-34, -62 + b, -30, -92 + b); g.stroke();
    g.strokeStyle = '#cfe8f0'; g.lineWidth = 6; g.beginPath(); g.moveTo(-20, -36 + b); g.quadraticCurveTo(-40, -60 + b, -38, -88 + b); g.stroke();
    for (let k = 0; k < 4; k++) { const c = ['#9fe3d8', '#b9a3f0', '#f49ac1', '#ffe9a0'][k], w = Math.sin(t * 2 + k) * 4; g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(-26 + k * 2, -96 + b + k * 6); g.quadraticCurveTo(-10 + w, -88 + b + k * 8, 2 + w * 1.5, -96 + b + k * 10); g.stroke(); }
    tri(g, [-34, -106 + b], [-20, -124 + b], [-26, -102 + b], '#e8f0f8'); tri(g, [-40, -106 + b], [-34, -126 + b], [-32, -104 + b], '#d4e0ea');
    ell(g, -36, -98 + b, 16, 12, '#3a4f8a'); ell(g, -50, -94 + b, 11, 7, '#425a98'); circ(g, -58, -96 + b, 1.6, '#1d2a3a');
    g.strokeStyle = '#2b3a6a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-60, -91 + b); g.quadraticCurveTo(-48, -88 + b, -38, -92 + b); g.stroke();
    if ((t + 1.4) % 5 < .12) eye(g, -40, -101 + b, 3.6, 0, 0, true); else { ell(g, -40, -101 + b, 4.4, 3.4, '#9fe3d8'); ell(g, -40.5, -101 + b, 1.2, 3, '#1d2a3a'); }
    for (let k = 0; k < 6; k++) { const p = (t * .4 + k / 6) % 1, x = -60 + k * 26 + Math.sin(t + k) * 6, y = -60 - p * 70 + b, a = Math.sin(p * Math.PI); ell(g, x, y, 4 * a, .8, `rgba(255,248,210,${a})`); ell(g, x, y, .8, 4 * a, `rgba(255,248,210,${a})`); }
  },
  breezel(g, t, o) {
    const b = Math.sin(t * 3) * 1.2;
    g.strokeStyle = '#8fd8cc'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(16, -18 + b); g.quadraticCurveTo(36, -22 + b, 34, -38 + b); g.quadraticCurveTo(32, -48 + b, 24, -44 + b); g.stroke();
    g.strokeStyle = '#e4fbf6'; g.lineWidth = 2.5; g.beginPath(); g.arc(28, -40 + b, 5 + Math.sin(t * 4), 0, Math.PI * 1.5); g.stroke();
    legs(g, [-14, -6, 8, 14], 0, 5, 9, '#5fb3a6');
    ell(g, 0, -16 + b, 22, 10, '#7fcfc2'); ell(g, -4, -12 + b, 14, 5, '#e9fbf6');
    tri(g, [-24, -36 + b], [-27, -49 + b], [-17, -38 + b], '#7fcfc2'); tri(g, [-14, -36 + b], [-10, -48 + b], [-8, -33 + b], '#7fcfc2');
    tri(g, [-23, -39 + b], [-26, -46 + b], [-20, -40 + b], '#e9fbf6');
    circ(g, -20, -28 + b, 11, '#7fcfc2'); ell(g, -28, -24 + b, 6, 4.5, '#e9fbf6'); circ(g, -33, -25 + b, 2, '#2b2a24');
    eye(g, -22, -31 + b, 2.8, t, .8, o.sleep); ell(g, -15, -25 + b, 2.6, 1.6, 'rgba(240,120,110,.45)');
    for (let k = 0; k < 2; k++) { const p = (t * .8 + k / 2) % 1; g.strokeStyle = `rgba(220,250,245,${1 - p})`; g.lineWidth = 2; g.beginPath(); g.moveTo(20 + p * 20, -8 - k * 14); g.lineTo(32 + p * 20, -8 - k * 14); g.stroke(); }
  },
  zephyrin(g, t, o) {
    const b = -14 + Math.sin(t * 2) * 4, N = 14, pts = [];
    for (let k = 0; k <= N; k++) { const u = k / N; pts.push([-22 + u * 58, b - 30 + Math.sin(u * Math.PI * 1.7 + t * 2) * 11 + u * 14]); }
    g.strokeStyle = 'rgba(228,251,246,.8)'; g.lineWidth = 3; g.lineCap = 'round'; const [ex, ey] = pts[N]; g.beginPath(); g.arc(ex + 6, ey - 4, 6, Math.PI * .5, Math.PI * 2.1); g.stroke();
    for (let k = N; k >= 0; k--) { const u = k / N, [x, y] = pts[k], r = 4.5 + (1 - u) * 10; circ(g, x, y, r, k % 2 ? '#5fb3a6' : '#6fc4b7'); circ(g, x - r * .2, y + r * .38, r * .5, '#e9fbf6'); }
    for (const k of [4, 8, 12]) { const [x, y] = pts[k], r = 4.5 + (1 - k / N) * 10; for (const [dx, dy, s] of [[-4, -r, .7], [2, -r - 3, .9], [7, -r, .6]]) circ(g, x + dx, y + dy, 5 * s, '#ffffff'); }
    const [wx, wy] = pts[3]; g.save(); g.translate(wx, wy - 6); g.rotate(-1 + Math.sin(t * 6) * .25); ell(g, 10, 0, 12, 4.5, '#9fe3d8'); g.restore();
    const [hx, hy] = pts[0];
    g.strokeStyle = '#e9fbf6'; g.lineWidth = 3; for (const [dx, h] of [[2, 14], [8, 11]]) { g.beginPath(); g.moveTo(hx + dx - 4, hy - 8); g.quadraticCurveTo(hx + dx + 6, hy - h, hx + dx + 12, hy - h - 4); g.stroke(); }
    circ(g, hx, hy, 14, '#6fc4b7'); ell(g, hx - 11, hy + 3, 9, 7, '#e9fbf6'); circ(g, hx - 18, hy + 1, 2, '#2b2a24');
    eye(g, hx - 3, hy - 3, 3.2, t, .2, o.sleep);
    for (let k = 0; k < 3; k++) { const p = (t * .9 + k / 3) % 1; g.strokeStyle = `rgba(220,250,245,${1 - p})`; g.lineWidth = 2.5; g.beginPath(); g.moveTo(26 + p * 24, -12 - k * 14); g.lineTo(42 + p * 24, -12 - k * 14); g.stroke(); }
  },
  petalpuff(g, t, o) {
    const b = -Math.abs(Math.sin(t * 2.2)) * 2;
    legs(g, [-7, 7], 0, 6, 6, '#e48aa9');
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t * .3; circ(g, Math.cos(a) * 15, -22 + b + Math.sin(a) * 13, 9, '#ffd6e5'); }
    circ(g, 0, -22 + b, 17, '#ffc2d8');
    for (const [x, r] of [[-9, -.5], [9, .5]]) { g.save(); g.translate(x, -37 + b); g.rotate(r + Math.sin(t * 2.5 + x) * .1); ell(g, 0, -6, 5, 9, '#f49ac1'); ell(g, 0, -6, 2.5, 6, '#ffe0ec'); g.restore(); }
    circ(g, 0, -40 + b, 3, '#ffd84a');
    eye(g, -8, -24 + b, 2.8, t, 1.4, o.sleep); eye(g, 4, -24 + b, 2.8, t, 1.4, o.sleep);
    ell(g, -12, -18 + b, 3, 1.8, 'rgba(240,100,120,.5)'); ell(g, 8, -18 + b, 3, 1.8, 'rgba(240,100,120,.5)');
    g.strokeStyle = '#2b2a24'; g.lineWidth = 1.6; g.beginPath(); g.arc(-2, -20 + b, 2.4, .3, Math.PI - .3); g.stroke();
  },
  gullet(g, t, o) {
    const b = Math.sin(t * 2.8) * 1;
    legs(g, [-3, 5], 0, 3, 8, '#f08a3c');
    tri(g, [10, -18 + b], [30, -22 + b], [26, -12 + b], '#c9d0d8');
    ell(g, 0, -20 + b, 18, 12, '#f2f6f9'); ell(g, -2, -15 + b, 12, 6, '#ffffff');
    g.save(); g.translate(6, -24 + b); g.rotate(-.2 + Math.sin(t * 5) * .15); ell(g, 4, 0, 15, 7, '#a9b4bf'); ell(g, 14, 2, 5, 4, '#4a5560'); g.restore();
    circ(g, -14, -34 + b, 10, '#f2f6f9');
    tri(g, [-22, -37 + b], [-35, -33 + b], [-22, -31 + b], '#ffd84a'); circ(g, -31, -33 + b, 1.6, '#e2683c');
    eye(g, -16, -36 + b, 2.6, t, 2.4, o.sleep);
    ell(g, -12, -43 + b, 5, 2, '#c9d0d8');
  },
  crabbit(g, t, o) {
    const b = Math.sin(t * 3) * 1;
    g.strokeStyle = '#2a6c9e'; g.lineWidth = 3; g.lineCap = 'round';
    for (const x of [-14, -7, 7, 14]) { g.beginPath(); g.moveTo(x, -10); g.lineTo(x + (x < 0 ? -6 : 6), 0); g.stroke(); }
    for (const [x, s2] of [[-24, 1], [24, -1]]) {
      const op = .25 + Math.abs(Math.sin(t * 4 + x)) * .3;
      g.save(); g.translate(x, -22 + b); g.scale(s2, 1);
      g.save(); g.rotate(-op); ell(g, -6, 0, 9, 4.5, '#f08a6c'); g.restore();
      g.save(); g.rotate(op * .6); ell(g, -6, 2, 8, 3.5, '#d9654c'); g.restore();
      circ(g, 2, 2, 5, '#f08a6c'); g.restore();
    }
    ell(g, 0, -16 + b, 21, 12, '#3a87c2'); ell(g, 0, -19 + b, 17, 8, '#5aa7e0'); ell(g, -6, -22 + b, 7, 3, 'rgba(255,255,255,.35)');
    for (const x of [-6, 4]) { g.strokeStyle = '#2a6c9e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, -26 + b); g.lineTo(x, -33 + b); g.stroke(); circ(g, x, -35 + b, 3.6, '#fff'); if ((t + 1.1) % 4.2 > .12) circ(g, x - .8, -35 + b, 2, '#2b2a24'); }
    g.strokeStyle = '#1f5a86'; g.lineWidth = 1.6; g.beginPath(); g.arc(-1, -16 + b, 3, .3, Math.PI - .3); g.stroke();
  },
  clawsurge(g, t, o) {
    const b = Math.sin(t * 2) * 1, op = .2 + Math.abs(Math.sin(t * 2.5)) * .3;
    for (let k = 0; k < 4; k++) ell(g, 12 + k * 6, -14 + k * 2.5, 7 - k, 5.5 - k * .6, k % 2 ? '#2a6c9e' : '#3a87c2');
    tri(g, [34, -8], [44, -14], [42, 0], '#7fd3c3');
    legs(g, [-8, 8], 0, 7, 16, '#245f92');
    g.save(); g.translate(18, -44 + b); g.rotate(.6 + op * .4); ell(g, 6, 0, 8, 5, '#f08a6c'); ell(g, 12, -2, 6, 3, '#d9654c'); g.restore();
    ell(g, 0, -40 + b, 16, 22, '#2a6c9e'); ell(g, -3, -44 + b, 10, 15, '#3a87c2');
    g.strokeStyle = 'rgba(16,50,80,.45)'; g.lineWidth = 2; for (const y of [-32, -24]) { g.beginPath(); g.moveTo(-14, y + b); g.quadraticCurveTo(0, y + 4 + b, 14, y + b); g.stroke(); }
    g.strokeStyle = '#245f92'; g.lineWidth = 2; for (const [dx, c] of [[0, 30], [4, 24]]) { g.beginPath(); g.moveTo(-8 + dx, -72 + b); g.quadraticCurveTo(10 + c * .3, -90 + b, 20 + c, -84 + b + Math.sin(t * 2 + dx) * 3); g.stroke(); }
    for (const [x, h] of [[-12, 12], [-6, 16], [0, 10]]) { g.strokeStyle = '#f49ac1'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -70 + b); g.lineTo(x - 2, -70 - h + b); g.lineTo(x - 6, -74 - h + b); g.moveTo(x - 1, -70 - h * .6 + b); g.lineTo(x + 3, -73 - h * .6 + b); g.stroke(); }
    ell(g, -6, -64 + b, 11, 9, '#3a87c2'); ell(g, -14, -61 + b, 5, 4, '#2a6c9e');
    for (const x of [-12, -2]) { circ(g, x, -68 + b, 3.6, '#fff'); if ((t + .4) % 4.2 > .12) circ(g, x - 1, -68 + b, 2, '#2b2a24'); }
    g.strokeStyle = '#245f92'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, -44 + b); g.lineTo(-24, -38 + b); g.stroke();
    g.save(); g.translate(-30, -38 + b);
    g.save(); g.rotate(-op); ell(g, -10, -2, 15, 8, '#f08a6c'); tri(g, [-22, -4], [-28, -1], [-21, 1], '#fff1e6'); g.restore();
    g.save(); g.rotate(op * .5); ell(g, -9, 4, 12, 6, '#d9654c'); g.restore();
    circ(g, 2, 0, 9, '#f08a6c'); circ(g, 0, -3, 3, 'rgba(255,255,255,.35)'); g.restore();
  },
  croakle(g, t, o) {
    const b = -Math.abs(Math.sin(t * 2)) * 1.5, th = Math.sin(t * 4) * 1.5;
    ell(g, 12, -4, 12, 5, '#3f9a8a');
    ell(g, 2, -16 + b, 19, 14, '#4fb3a0'); ell(g, -4, -11 + b, 12, 7, '#e8f6d8');
    ell(g, -12, -2, 7, 3, '#3f9a8a'); ell(g, -3, -2, 6, 3, '#3f9a8a');
    for (const [x, y] of [[8, -14], [13, -21], [2, -24]]) circ(g, x, y + b, 2, '#3f9a8a');
    ell(g, -14, -17 + b, 6 + th * .6, 5 + th * .5, '#f7e9b0');
    circ(g, -8, -28 + b, 12, '#4fb3a0');
    for (const x of [-14, -2]) circ(g, x, -36 + b, 6, '#4fb3a0');
    eye(g, -14, -37 + b, 3.2, t, 1.9, o.sleep); eye(g, -2, -37 + b, 3.2, t, 1.9, o.sleep);
    g.strokeStyle = '#2b2a24'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-19, -25 + b); g.quadraticCurveTo(-12, -22 + b, -4, -25 + b); g.stroke();
    g.fillStyle = '#6fbf4f'; g.beginPath(); g.moveTo(4, -41 + b); g.ellipse(4, -41 + b, 10, 4, -.25, .45, TAU - .1); g.closePath(); g.fill();
  },
  fungloom(g, t, o) {
    const b = Math.sin(t * 1.6) * 1;
    legs(g, [-8, 8], 0, 8, 6, '#e0d2b4');
    g.fillStyle = '#f3e9d2'; rr(g, -12, -30 + b, 24, 28, 10); g.fill();
    ell(g, 0, -9 + b, 10, 4, '#e2d3b0');
    eye(g, -6, -18 + b, 2.6, t, 2.8, true); eye(g, 4, -18 + b, 2.6, t, 2.8, true);
    ell(g, -9, -13 + b, 2.6, 1.6, 'rgba(240,120,110,.45)');
    ell(g, 0, -34 + b, 26, 14, '#7a3f7a'); ell(g, 0, -37 + b, 24, 12, '#9b4f9b'); ell(g, 0, -27 + b, 22, 4, '#5e2e5e');
    for (const [x, y, r] of [[-12, -40, 4], [2, -45, 3.5], [13, -36, 3], [-3, -35, 2.5]]) circ(g, x, y + b, r, '#f7e3ff');
    for (let k = 0; k < 4; k++) { const p = (t * .4 + k / 4) % 1; circ(g, -14 + k * 9 + Math.sin(t * 2 + k) * 4, -46 - p * 26 + b, 2 * (1 - p), `rgba(190,240,150,${1 - p})`); }
  },
  pebblit(g, t, o) {
    const b = Math.sin(t * 1.8) * .8;
    legs(g, [-9, 9], 0, 7, 5, '#77726a');
    g.fillStyle = '#8f8a80'; g.beginPath(); g.moveTo(-20, -6 + b); g.lineTo(-16, -26 + b); g.lineTo(-4, -34 + b); g.lineTo(12, -30 + b); g.lineTo(20, -14 + b); g.lineTo(16, -4 + b); g.closePath(); g.fill();
    g.fillStyle = '#a7a296'; g.beginPath(); g.moveTo(-14, -24 + b); g.lineTo(-4, -32 + b); g.lineTo(10, -28 + b); g.lineTo(2, -22 + b); g.closePath(); g.fill();
    ell(g, 8, -31 + b, 7, 3, '#6fbf4f'); circ(g, 4, -33 + b, 2.6, '#86d065');
    eye(g, -10, -17 + b, 2.8, t, 3.3, o.sleep); eye(g, 0, -17 + b, 2.8, t, 3.3, o.sleep);
    ell(g, -13, -11 + b, 2.6, 1.6, 'rgba(240,120,110,.4)');
    g.strokeStyle = '#5c584f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, -20 + b); g.lineTo(15, -12 + b); g.stroke();
  },
  bouldron(g, t, o) {
    const b = Math.sin(t * 1.3) * 1;
    legs(g, [-14, 14], 0, 13, 12, '#6f6a60');
    circ(g, 30, -26 + b, 10, '#77726a'); circ(g, 32, -14 + b, 9, '#8f8a80');
    g.fillStyle = '#7f7a70'; g.beginPath(); g.moveTo(-26, -8 + b); g.lineTo(-24, -40 + b); g.lineTo(-8, -58 + b); g.lineTo(12, -56 + b); g.lineTo(26, -38 + b); g.lineTo(24, -8 + b); g.closePath(); g.fill();
    g.fillStyle = '#9a958a'; g.beginPath(); g.moveTo(-20, -38 + b); g.lineTo(-8, -54 + b); g.lineTo(8, -52 + b); g.lineTo(-2, -40 + b); g.closePath(); g.fill();
    for (const [x, h, c] of [[-10, 14, '#b9a3f0'], [-2, 20, '#d6c9ff'], [8, 12, '#9f86f0']]) tri(g, [x - 4, -55 + b], [x, -55 - h + b], [x + 4, -55 + b], c);
    ell(g, 16, -50 + b, 8, 3, '#6fbf4f');
    circ(g, -30, -28 + b, 10, '#8f8a80'); circ(g, -32, -16 + b, 9, '#9a958a');
    g.fillStyle = '#5c584f'; g.fillRect(-18, -40 + b, 10, 2.5); g.fillRect(-4, -40 + b, 10, 2.5);
    eye(g, -13, -35 + b, 3, t, .7, o.sleep); eye(g, 1, -35 + b, 3, t, .7, o.sleep);
    g.strokeStyle = '#5c584f'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, -30 + b); g.lineTo(18, -20 + b); g.lineTo(14, -12 + b); g.stroke();
  },
  magmite(g, t, o) {
    const b = Math.sin(t * 1.5) * .8;
    ell(g, 0, -6, 28, 7, '#d9573a'); ell(g, -2, -8, 26, 6, '#f08a3c');
    ell(g, -24, -14, 9, 9, '#f08a3c');
    g.strokeStyle = '#f08a3c'; g.lineWidth = 2.5; g.lineCap = 'round';
    for (const dx of [-28, -22]) { const w = Math.sin(t * 2 + dx) * 2; g.beginPath(); g.moveTo(dx, -20); g.lineTo(dx - 3, -30 + w); g.stroke(); circ(g, dx - 3, -31 + w, 2.6, '#ffd84a'); }
    eye(g, -27, -15, 2.4, t, .4, o.sleep);
    ell(g, 6, -22 + b, 20, 16, '#3b3330'); ell(g, 6, -24 + b, 18, 13, '#4d4340');
    const gl = .6 + .4 * Math.sin(t * 3);
    g.strokeStyle = `rgba(255,${150 + Math.round(60 * gl)},70,1)`; g.lineWidth = 2.2;
    for (const pts of [[[-6, -26], [0, -20], [-2, -12]], [[8, -34], [10, -24], [18, -20]], [[16, -30], [22, -26]]]) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y + b) : g.moveTo(x, y + b)); g.stroke(); }
    flame(g, 8, -35 + b, .7, t);
  },
  crystallo(g, t, o) {
    const b = -8 + Math.sin(t * 2) * 3;
    ell(g, 0, 0, 14, 3.5, 'rgba(0,0,0,0)');
    g.fillStyle = '#9f86f0'; g.beginPath(); g.moveTo(0, -58 + b); g.lineTo(15, -34 + b); g.lineTo(0, -12 + b); g.lineTo(-15, -34 + b); g.closePath(); g.fill();
    g.fillStyle = '#c9b8ff'; g.beginPath(); g.moveTo(0, -58 + b); g.lineTo(-15, -34 + b); g.lineTo(0, -30 + b); g.closePath(); g.fill();
    g.fillStyle = '#e6dcff'; g.beginPath(); g.moveTo(0, -58 + b); g.lineTo(-6, -40 + b); g.lineTo(0, -38 + b); g.closePath(); g.fill();
    eye(g, -6, -33 + b, 2.8, t, 2.2, o.sleep); eye(g, 4, -33 + b, 2.8, t, 2.2, o.sleep);
    for (let k = 0; k < 3; k++) {
      const a = t * 1.5 + k * 2.09, x = Math.cos(a) * 24, y = -34 + b + Math.sin(a) * 8;
      if (Math.sin(a) < 0) g.globalAlpha *= .7;
      g.fillStyle = '#e6dcff'; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 3.5, y); g.lineTo(x, y + 6); g.lineTo(x - 3.5, y); g.closePath(); g.fill();
      if (Math.sin(a) < 0) g.globalAlpha /= .7;
    }
    const tw = (t * 1.2) % 1; circ(g, 10 - tw * 6, -54 + b - tw * 8, 1.8 * (1 - tw), `rgba(255,255,255,${1 - tw})`);
  },
  voltram(g, t, o) {
    const b = Math.sin(t * 2.2) * 1;
    legs(g, [-16, -6, 10, 18], 0, 6, 14, '#3b3a48');
    for (const [x, y, r] of [[18, -24, 9], [12, -34, 10], [0, -38, 11], [-10, -32, 10], [6, -22, 11], [-6, -22, 10], [16, -16, 8]]) circ(g, x, y + b, r, '#ffe27a');
    for (const [x, y, r] of [[8, -38, 5], [-4, -40, 4], [18, -30, 4]]) circ(g, x, y + b, r, '#fff6c4');
    g.strokeStyle = '#fff6a0'; g.lineWidth = 2; g.lineJoin = 'round';
    if (Math.sin(t * 7) > .3) { g.beginPath(); g.moveTo(22, -40 + b); g.lineTo(26, -46 + b); g.lineTo(24, -46 + b); g.lineTo(28, -52 + b); g.stroke(); }
    ell(g, -24, -34 + b, 10, 9, '#3b3a48'); ell(g, -31, -30 + b, 6, 4.5, '#4a4858'); circ(g, -34, -31 + b, 1.6, '#2b2a24');
    circ(g, -14, -42 + b, 7, '#ffe27a');
    g.strokeStyle = '#f2b33c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(-18, -41 + b, 7, Math.PI * .9, Math.PI * 2.4); g.stroke();
    g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.beginPath(); g.arc(-18, -41 + b, 3, 0, Math.PI * 1.5); g.stroke();
    const blink = (t + 1.7) % 4.2 < .12;
    if (blink) eye(g, -26, -36 + b, 2.6, 0, 0, true); else { circ(g, -26, -36 + b, 3, '#ffd84a'); circ(g, -26.5, -36 + b, 1.4, '#2b2a24'); }
  }

};

export const SPRITE_H = {lumiworm: 56, stalagor: 58, sporeling: 70, prismite: 52, shardwing: 70, geodile: 46, lunabun: 76, cometail: 60, orbitoad: 64, abyssor: 140, pyrolion: 126, leviahound: 120, grovecrown: 118, stormcrest: 124, tempestra: 116, colossite: 124, emberkit: 66, blazelynx: 94, puddlepup: 66, tidehound: 82, sproutle: 46, thornback: 82, zappip: 42, mossmole: 44, shellby: 50, cindercrow: 56, glimmoth: 64, voltwing: 84, mosshulk: 112, conchord: 92, ashraven: 86, luminmoth: 90, breezel: 50, zephyrin: 62, petalpuff: 52, gullet: 46, crabbit: 42, clawsurge: 96, croakle: 46, fungloom: 54, pebblit: 38, bouldron: 76, magmite: 46, crystallo: 64, voltram: 56, lumikoi: 54, sunnybud: 48, solflora: 92, otterpop: 54, otterain: 66, emberfly: 48, nimbuzz: 54, echobat: 58, sonarwing: 96, lanterneel: 50, mimichest: 46, runeling: 56, runegard: 100, aurorix: 140};

// Draw a creature. opt: {flip, flash (0..1 white), tint: 'r,g,b,a' overlay, glow: golden shimmer, alpha, sleep, squash}
export function drawCreature(g, sp, x, y, s, t, opt = {}) {
  const art = ART[sp];
  if (!art) return;
  const flip = opt.flip ? -1 : 1, sq = opt.squash || 0;
  if (!opt.flash && !opt.tint && !opt.glow) {
    g.save(); g.translate(x, y); g.scale(s * flip * (1 + sq), s * (1 - sq)); g.globalAlpha *= opt.alpha == null ? 1 : opt.alpha;
    ell(g, 0, 0, 24, 6, 'rgba(20,40,20,.25)'); art(g, t, opt); g.restore();
    return;
  }
  const W = 256, px = Math.max(1, s);
  if (!buf) { buf = document.createElement('canvas'); bctx = buf.getContext('2d'); }
  const size = Math.ceil(W * px / 1.5);
  if (buf.width !== size) { buf.width = buf.height = size; }
  bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, size, size);
  bctx.globalCompositeOperation = 'source-over';
  bctx.translate(size / 2, size * .8); bctx.scale(px / 1.5 * flip, px / 1.5); art(bctx, t, opt);
  bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalCompositeOperation = 'source-atop';
  if (opt.glow) {
    const sh = bctx.createLinearGradient(0, 0, size, size), p = (t * .25) % 1;
    sh.addColorStop(0, 'rgba(255,214,110,.42)'); sh.addColorStop(Math.max(0, p - .1), 'rgba(255,170,200,.32)'); sh.addColorStop(p, 'rgba(255,250,220,.6)'); sh.addColorStop(Math.min(1, p + .1), 'rgba(255,170,200,.32)'); sh.addColorStop(1, 'rgba(255,214,110,.42)');
    bctx.fillStyle = sh; bctx.fillRect(0, 0, size, size);
  }
  if (opt.tint) { bctx.fillStyle = `rgba(${opt.tint})`; bctx.fillRect(0, 0, size, size); }
  if (opt.flash) { bctx.fillStyle = `rgba(255,255,255,${Math.min(1, opt.flash)})`; bctx.fillRect(0, 0, size, size); }
  g.save(); g.globalAlpha *= opt.alpha == null ? 1 : opt.alpha;
  const k = s / (px / 1.5);
  g.translate(x, y); g.scale(k * (1 + sq), k * (1 - sq)); g.drawImage(buf, -size / 2, -size * .8); g.restore();
  if (opt.glow) for (let i = 0; i < 4; i++) {
    const ph = (t * .7 + i / 4) % 1, a = Math.sin(ph * Math.PI), sx = x + Math.cos(i * 2.1 + t * .3) * 26 * s, sy = y - (20 + i * 12) * s;
    ell(g, sx, sy, 5 * s * a, 1 * s, `rgba(255,248,210,${a})`); ell(g, sx, sy, 1 * s, 5 * s * a, `rgba(255,248,210,${a})`);
  }
}
