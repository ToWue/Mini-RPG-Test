// Shared constants, global game state and small drawing helpers.
export const T = 48;

export const G = {
  cv: null, ctx: null, map: null, t: 0, dt: .016,
  Z: 1, S: 1, dpr: 1, cssW: 1, cssH: 1,
  cam: {x: 0, y: 0, init: false},
  dusk: 0, st: null, P: null, mode: 'title',
  fade: null, enc: null, creature: null, busy: false,
  particles: [], lastOutdoor: null
};

export const DX = {up: 0, down: 0, left: -1, right: 1};
export const DY = {up: -1, down: 1, left: 0, right: 0};
export const OPP = {up: 'down', down: 'up', left: 'right', right: 'left'};

export const seeded = s => {
  s = (Math.abs(Math.floor(s)) % 2147483646) + 1;
  return () => (s = s * 16807 % 2147483647) / 2147483647;
};

export const rr = (g, x, y, w, h, r) => {
  const [a, b, c, d] = typeof r === 'number' ? [r, r, r, r] : r;
  g.beginPath(); g.moveTo(x + a, y); g.lineTo(x + w - b, y); g.quadraticCurveTo(x + w, y, x + w, y + b);
  g.lineTo(x + w, y + h - c); g.quadraticCurveTo(x + w, y + h, x + w - c, y + h); g.lineTo(x + d, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - d); g.lineTo(x, y + a); g.quadraticCurveTo(x, y, x + a, y); g.closePath();
};
export const ell = (g, x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2); g.fill(); };
export const circ = (g, x, y, r, col) => ell(g, x, y, r, r, col);

// Additive radial light. Call with globalCompositeOperation = 'lighter'.
export const glow = (g, x, y, r, a, col) => {
  if (a <= .003 || r <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${col},${Math.min(1, a)})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
};

const KEY = 'lumen-save-v1';
export const freshState = () => ({map: 'home', x: 7, y: 3, face: 'down', flags: {}, bag: {}, team: [], box: [], starter: null, rival: null, shells: 0});
export function saveGame(st) {
  try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; }
}
export function loadGame() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.map ? s : null; } catch (e) { return null; }
}
