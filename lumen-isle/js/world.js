// Map loading, collision and the pre-rendered ground layer.
import {T, G, rr, ell, circ, seeded} from './core.js';
import {MAPS} from './data.js';
import {OBSTACLES, fsFlag} from './field.js';

const WALK = {outdoor: '.,=gbuo', indoor: '_Rmz'};
// x = rock that always blocks (r is the rockslide Bram clears)
const FLOORISH = '_RmkBtcpKlzX~AEP';
const TREE_PAL = [['#2c6f30', '#3f9140', '#66b84e'], ['#285f3d', '#36864b', '#5cb065'], ['#3a7a29', '#4f9634', '#80c24b']];
const FLOWER = ['#fff6e0', '#f49ac1', '#ffd84a', '#b9a3f0'];
// Area themes: ground, grass, paths, trees, water. `tree` picks the tree shape in draw.js.
export const THEMES = {
  default: {ground: '#7cc35a', blade: '#64ad49', path: ['#ecd39c', '#d7b97d'], trees: TREE_PAL, tree: 'round', grass: ['#358232', '#77cc55'], flowers: FLOWER, edge: ['#5c9c41', '#467c33'], bg: '#2b5a30', fall: ['#e9a04a', '#d9643f', '#f2c25a', '#8fcf5a'], rock: ['#7f7a70', '#8f8a80', '#a7a296']},
  meadow: {ground: '#8ccf62', blade: '#72ba50', path: ['#f0d9a4', '#dcc087'], trees: [['#c9668a', '#e88aab', '#ffc8da'], ['#2f7a34', '#45994a', '#6fc256'], ['#d98aad', '#f3aecb', '#fff0f5']], tree: 'round', grass: ['#3f8f36', '#86d65f'], flowers: FLOWER, flowerDensity: .16, edge: ['#64a948', '#4c8a38'], bg: '#3a6a32', fall: ['#f6bfd5', '#ffd0de', '#fff6e0', '#f49ac1'], rock: ['#7f7a70', '#8f8a80', '#a7a296']},
  beach: {ground: '#f0dca8', blade: '#e2c88e', path: ['#c9a06a', '#b08654'], plank: true, trees: [['#3f8f3a', '#58ad45', '#8fd068']], tree: 'palm', grass: ['#7f9a3e', '#b9d070'], flowers: ['#f4a6b0', '#fff6e0', '#e8c4a0', '#9fd4e8'], flowerDensity: .07, shells: true, edge: ['#f6e8c0', '#e3cd98'], bg: '#c8b07a', fall: null, water: ['#5cc0d6', '#1f5f99'], rock: ['#8a8378', '#9c958a', '#b8b1a4']},
  marsh: {ground: '#6f9450', blade: '#5c7f42', path: ['#a88f62', '#8f774f'], plank: true, trees: [['#3d5f34', '#4f7a42', '#76a060'], ['#355a3a', '#477049', '#6c9a66']], tree: 'willow', grass: ['#3f5f30', '#9ab865'], flowers: ['#b9a3f0', '#fff6e0', '#d6c9ff'], flowerDensity: .03, edge: ['#4f7038', '#3c5a2c'], bg: '#24402a', fall: ['#8aa860', '#6f9450'], water: ['#7ea98a', '#3d6a58'], fireflies: true, rock: ['#6a6e60', '#7a7e70', '#94988a']},
  ash: {ground: '#7d6c62', blade: '#6a5a52', path: ['#9a8576', '#86715f'], trees: [['#3a302e', '#4d403b', '#6a5a52']], tree: 'dead', grass: ['#5a4a3a', '#a8905e'], flowers: ['#e2683c', '#ffd84a'], flowerDensity: .01, edge: ['#3e3633', '#2e2826'], bg: '#2e2624', fall: null, water: ['#ffc35c', '#e2522c'], lava: true, rock: ['#3e3633', '#4e4440', '#6a5e56']},
  deep: {ground: '#4a4048', blade: '#5a4e56', dots: true, path: ['#6a5a5e', '#5a4c50'], trees: [['#2e2630', '#40343e', '#5a4c56']], tree: 'stalag', grass: ['#3a5a6a', '#7fb3c0'], flowers: ['#9fe3d8', '#ffb0d0'], flowerDensity: .03, edge: ['#3a3038', '#2a222a'], bg: '#120e14', fall: null, water: ['#2a4a7a', '#14264a'], rock: ['#3a3038', '#4a4048', '#6a5a5e']},
  crystal: {ground: '#4e4a6a', blade: '#5e5a7e', dots: true, path: ['#6e6a8e', '#5e5a7e'], trees: [['#7fd3c3', '#b9a3f0', '#ffb0d0']], tree: 'crystal', grass: ['#5a4a8a', '#b9a3f0'], flowers: ['#9fe3d8', '#fff'], flowerDensity: .03, edge: ['#3e3a5a', '#2e2a4a'], bg: '#100c1e', fall: null, water: ['#3a6aaa', '#1a2a6a'], rock: ['#3e3a5a', '#4e4a6a', '#6e6a8e']},
  moon: {ground: '#b8bac8', blade: '#a8aabb', dots: true, path: ['#9a9cac', '#8a8c9c'], trees: [['#7a7c8e', '#9a9cae', '#c8cad8']], tree: 'moonrock', grass: ['#6a6c8a', '#c8cae8'], flowers: ['#fff8e8', '#b9d8ff'], flowerDensity: .015, edge: ['#5a5c6e', '#45475a'], bg: '#05060f', fall: null, water: ['#3a4a9a', '#1a2260'], rock: ['#7a7c8e', '#9a9cae', '#c8cad8'], fireflies: true},
  sanctum: {ground: '#cfc2a6', blade: '#bfb194', dots: false, path: ['#b8323e', '#962832'], trees: [['#9a8a6a', '#e8dfc8', '#fff6e0']], tree: 'column', grass: ['#6f8a5a', '#b9cf8e'], flowers: ['#ffd84a'], flowerDensity: 0, edge: ['#8a7c62', '#6e6250'], bg: '#0e0c18', fall: null, water: ['#3a4a9a', '#1a2260'], rock: ['#8a7c62', '#a89a7e', '#cfc2a6']},
  magma: {ground: '#5a4a44', blade: '#4d3f3a', dots: true, path: ['#7a665a', '#68564c'], trees: [['#2e2624', '#3e3431', '#56483f']], tree: 'stalag', grass: ['#5a4a3a', '#c8905e'], flowers: ['#ff8c3c', '#ffd84a'], flowerDensity: .015, edge: ['#3e3633', '#2e2826'], bg: '#1a1412', fall: null, water: ['#ffc35c', '#e2522c'], lava: true, rock: ['#3e3633', '#4e4440', '#6a5e56']},
  burrow: {ground: '#5a5c46', blade: '#6a6c52', dots: true, path: ['#76705c', '#665f4e'], trees: [['#3a3e2e', '#4e5640', '#6a7656']], tree: 'stalag', grass: ['#3f7a3a', '#9fd36a'], flowers: ['#ffd84a', '#e8c6ff'], flowerDensity: .04, edge: ['#464a38', '#363a2c'], bg: '#191c14', fall: null, water: ['#4a6a4a', '#2a4232'], rock: ['#464a38', '#5a5c46', '#76705c']},
  cave: {ground: '#5e5850', blade: '#6e675e', dots: true, path: ['#7a7268', '#6a6258'], trees: [['#3e3833', '#544c45', '#6e665d']], tree: 'stalag', grass: ['#2f6a5a', '#7fd3c3'], flowers: ['#9fe3d8', '#b9a3f0'], flowerDensity: .03, edge: ['#4a443e', '#3a3530'], bg: '#1e1b18', fall: null, water: ['#3f6f8a', '#1f3a52'], rock: ['#4a443e', '#5e5850', '#7a7268']},
  ruins: {ground: '#b7b49c', blade: '#a29f86', dots: true, path: ['#9a8f7c', '#857b69'], trees: [['#7d776b', '#a39c8c', '#cfc7b4']], tree: 'pillar', grass: ['#6f8a5a', '#b9cf8e'], flowers: ['#ffffff', '#b9d8ff', '#e8c6ff'], flowerDensity: .03, edge: ['#d1cbb6', '#b5ae97'], bg: '#2a3040', fall: null, water: ['#c8ecf8', '#8cc4e2'], ice: false, snow: false, rock: ['#7f8890', '#949ca4', '#b4bcc4']},
  alpine: {ground: '#d9e5eb', blade: '#b9cbd4', path: ['#b3aa9c', '#9c9284'], trees: [['#1f4a3e', '#2f6a55', '#4f8f75'], ['#24503f', '#33715a', '#5a9a80']], tree: 'pine', grass: ['#5f8f96', '#c4e2e6'], flowers: ['#ffffff', '#b9d8ff', '#ffe9a8'], flowerDensity: .04, edge: ['#f4f8fa', '#d4e0e6'], bg: '#c9d8df', fall: null, water: ['#d4f0fa', '#8cc4e2'], ice: true, snow: true, rock: ['#7f8890', '#949ca4', '#b4bcc4']}
};
export const themeOf = map => THEMES[map.def.theme] || THEMES.default;
const cache = {};

export function getMap(id) { return cache[id] || (cache[id] = loadMap(id)); }

function loadMap(id) {
  const def = MAPS[id], kind = def.kind, pad = kind === 'indoor' ? '#' : 'T';
  const W = Math.max(...def.rows.map(r => r.length)), H = def.rows.length;
  const m = def.rows.map(r => (r + pad.repeat(W)).slice(0, W).split(''));
  const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H) ? m[y][x] : pad;
  const rnd = seeded(def.seed || 7), th = THEMES[def.theme] || THEMES.default;
  const map = {
    id, def, kind, W, H, m, at, name: def.name, houses: def.houses || [], warps: def.warps || [], signs: def.signs || {},
    trees: [], fences: [], grass: [], water: [], lanterns: [], rocks: [], furn: [], walls: [], signsPos: [], glowcaps: [], boulders: [], chests: [], gates: [], riddles: [], pools: [],
    obstacles: [], runes: [], heart: null, board: null, shards: def.shards || [], holes: Object.entries(def.holes || {}).map(([k, h]) => { const [x, y] = k.split(',').map(Number); return {x, y, ...h}; }),
    blades: {}, rustle: {}, flowers: [], windows: [], static: null, staticS: 0
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = at(x, y);
    if (kind === 'outdoor') {
      if (c === 'T') map.trees.push({x, y, p: th.trees[Math.floor(rnd() * th.trees.length)], s: .9 + rnd() * .25, ph: rnd() * 6, kind: th.tree});
      else if (c === 'f') map.fences.push({x, y});
      else if (c === 'g') {
        map.grass.push({x, y});
        map.blades[x + ',' + y] = Array.from({length: 9}, () => ({dx: 5 + rnd() * 38, dy: 18 + rnd() * 26, h: 15 + rnd() * 10, ph: rnd() * 6})).sort((a, b) => a.dy - b.dy);
      } else if (c === '~' || c === 'b') map.water.push({x, y});
      else if (c === 'L') map.lanterns.push({x, y, ph: rnd() * 6});
      else if (c === 'r') map.rocks.push({x, y, s: .85 + rnd() * .3});
      else if (c === 'x') map.rocks.push({x, y, s: .8 + rnd() * .35, fixed: true, col: th.rock});
      else if (c === 'S') map.signsPos.push({x, y});
      else if (c === 'u') map.glowcaps.push({x, y, ph: rnd() * 6, n: 2 + Math.floor(rnd() * 2)});
      else if (c === 'o') map.boulders.push({x, y, hx: x, hy: y, sx: x, sy: y, prog: 1});
      else if (c === 'C') map.chests.push({x, y, ...(def.chests || {})[x + ',' + y]});
      else if (c === 'G') map.gates.push({x, y, flag: (def.gates || {})[x + ',' + y]});
      else if (c === 'Y') map.riddles.push({x, y, script: (def.riddles || {})[x + ',' + y]});
      else if (OBSTACLES.includes(c)) map.obstacles.push({x, y, c, flag: fsFlag(id, x, y), seed: rnd() * 1000});
      if (c === ',' || (c === '.' && rnd() < (th.flowerDensity || .05))) {
        const n = c === ',' ? 4 : 2 + Math.floor(rnd() * 2), F = th.flowers;
        for (let k = 0; k < n; k++) map.flowers.push({x: x * T + 8 + rnd() * 32, y: y * T + 10 + rnd() * 30, c: F[c === ',' ? (y + k) % F.length : Math.floor(rnd() * F.length)], shell: th.shells && c === '.'});
      }
    } else {
      if ('kBtcpKl'.includes(c)) map.furn.push({x, y, c, seed: rnd() * 1000});
      if (c === 'w' || c === 'F' || c === 'Q') map.walls.push({x, y, c});
      if (c === '~') map.pools.push({x, y});
      if (c === 'A') map.runes.push({x, y, i: map.runes.length});
      if (c === 'E') map.heart = {x, y};
      if (c === 'P') map.board = {x, y};
    }
  }
  for (const h of map.houses) {
    if (h.cave || h.ruin || h.portal || h.temple || h.well || h.beam) continue;
    const x0 = h.x * T, y0 = h.y * T, w = h.w * T, wy = y0 + T * 1.05, dx = h.door * T + T / 2;
    for (const wx of [x0 + 28, x0 + w - 30]) if (Math.abs(wx - dx) >= 30) map.windows.push({x: wx, y: wy + 44});
    map.windows.push({x: dx, y: y0 + h.h * T - 12, door: true});
  }
  map.npcs = (def.npcs || []).map(n => ({...n, sx: n.x, sy: n.y, hx: n.x, hy: n.y, prog: 1, moving: false, phase: 0,
    face: n.face || 'down', baseFace: n.face || 'down', timer: 1 + rnd() * 3, talking: false}));
  map.items = def.items || [];
  map.theme = th;
  map.butterflies = kind === 'outdoor' && !th.lava && !th.snow ? Array.from({length: 6}, (_, k) => ({x: (3 + rnd() * (W - 6)) * T, y: (3 + rnd() * (H - 6)) * T,
    a: .3 + rnd() * .4, b: .2 + rnd() * .3, r: 40 + rnd() * 60, c: ['#fff6e0', '#ffd84a', '#f49ac1'][k % 3], ph: rnd() * 6})) : [];
  return map;
}

export function tileWalkable(map, x, y) {
  const c = map.at(x, y);
  if (c === 'r') return !!(G.st && G.st.flags.path_clear);
  if (c === 'G') { const g = map.gates.find(k => k.x === x && k.y === y); return !!(g && G.st && G.st.flags[g.flag]); }
  if (OBSTACLES.includes(c) && map.kind === 'outdoor') return !!(G.st && G.st.flags[fsFlag(map.id, x, y)]);
  return WALK[map.kind].includes(c);
}
export function resetPuzzles(map) { for (const b of map.boulders) Object.assign(b, {x: b.hx, y: b.hy, sx: b.hx, sy: b.hy, prog: 1}); }
export const holeAt = (map, x, y) => map.holes.find(h => h.x === x && h.y === y);
export function doorAt(map, x, y) { return map.houses.find(h => h.to && x === h.door && y === h.y + h.h - 1); }

const radii = (at, x, y, pred, R) => {
  const s = (i, j) => pred(at(i, j));
  return [s(x - 1, y) || s(x, y - 1) ? 0 : R, s(x + 1, y) || s(x, y - 1) ? 0 : R, s(x + 1, y) || s(x, y + 1) ? 0 : R, s(x - 1, y) || s(x, y + 1) ? 0 : R];
};

export function buildStatic(map) {
  const S = G.S;
  if (map.static && Math.abs(map.staticS - S) < .01) return;
  const off = document.createElement('canvas');
  off.width = Math.ceil(map.W * T * S); off.height = Math.ceil(map.H * T * S);
  const g = off.getContext('2d'); g.scale(S, S);
  const r2 = seeded((map.def.seed || 7) * 31);
  if (map.kind === 'outdoor') buildOutdoor(map, g, r2); else buildIndoor(map, g, r2);
  map.static = off; map.staticS = S;
}

function buildOutdoor(map, g, r2) {
  const {W, H, at} = map, th = map.theme;
  g.fillStyle = map.def.dark ? '#5e9e52' : th.ground; g.fillRect(0, 0, W * T, H * T);
  g.lineCap = 'round';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if ((x + y) % 2) { g.fillStyle = 'rgba(255,255,210,.035)'; g.fillRect(x * T, y * T, T, T); }
    g.strokeStyle = th.blade; g.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const px = x * T + 6 + r2() * 36, py = y * T + 9 + r2() * 33;
      if (th.shells || th.lava || th.dots) { ell(g, px, py, 2.2, 1.5, th.blade); continue; }
      if (th.snow) { ell(g, px, py, 3, 1.4, k ? '#ffffff' : th.blade); continue; }
      g.beginPath(); g.moveTo(px - 3, py - 5); g.lineTo(px, py); g.lineTo(px + 3, py - 6); g.stroke();
    }
  }
  const wet = c => c === '~' || c === 'b';
  let minY = H, maxY = 0;
  for (const w of map.water) { minY = Math.min(minY, w.y); maxY = Math.max(maxY, w.y); }
  const tall = maxY - minY > 8;
  const wg = g.createLinearGradient(0, minY * T, 0, (maxY + 1) * T);
  wg.addColorStop(0, th.water ? th.water[0] : map.def.sea ? '#5cc0d6' : tall ? '#62c4da' : '#79d6e4'); wg.addColorStop(1, th.water ? th.water[1] : map.def.sea ? '#1f5f99' : tall ? '#3a92bb' : '#2c82ab');
  const bridges = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = at(x, y), X = x * T, Y = y * T;
    const isPath = k => k === '=' || k === 'r';
    if (isPath(c)) {
      g.save(); rr(g, X - .6, Y - .6, T + 1.2, T + 1.2, radii(at, x, y, isPath, 15)); g.clip();
      g.fillStyle = th.path[0]; g.fillRect(X - 1, Y - 1, T + 2, T + 2);
      if (th.plank) { g.fillStyle = th.path[1]; for (let k = 0; k < 4; k++) g.fillRect(X, Y + k * 12 + 10, T, 2); }
      if (!isPath(at(x, y - 1))) { g.fillStyle = 'rgba(60,40,20,.22)'; g.fillRect(X, Y, T, 5); }
      if (!isPath(at(x - 1, y))) { g.fillStyle = 'rgba(60,40,20,.1)'; g.fillRect(X, Y, 4, T); }
      if (!th.plank) for (let k = 0; k < 3; k++) ell(g, X + 6 + r2() * 36, Y + 8 + r2() * 34, 2.6, 1.8, th.path[1]);
      g.restore();
    } else if (wet(c)) {
      g.save(); rr(g, X - .6, Y - .6, T + 1.2, T + 1.2, radii(at, x, y, wet, 22)); g.clip();
      g.fillStyle = wg; g.fillRect(X - 1, Y - 1, T + 2, T + 2);
      if (th.lava) { for (let k = 0; k < 3; k++) ell(g, X + 8 + r2() * 32, Y + 10 + r2() * 28, 5 + r2() * 4, 2.4, 'rgba(255,236,150,.55)'); }
      if (th.ice && r2() < .4) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.beginPath(); const cx = X + 10 + r2() * 28; g.moveTo(cx, Y + 6); g.lineTo(cx + 6, Y + 22); g.lineTo(cx - 2, Y + 36); g.stroke(); }
      if (!wet(at(x, y - 1))) { g.fillStyle = th.edge[0]; g.fillRect(X, Y, T, 10); g.fillStyle = th.edge[1]; g.fillRect(X, Y + 10, T, 4); g.fillStyle = th.lava ? 'rgba(90,20,10,.35)' : 'rgba(16,60,90,.3)'; g.fillRect(X, Y + 14, T, 6); }
      if (!wet(at(x - 1, y))) { g.fillStyle = 'rgba(16,60,90,.2)'; g.fillRect(X, Y, 6, T); }
      if (!wet(at(x, y + 1))) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X, Y + T - 6, T, 2.5); }
      g.restore();
      if (c === 'b') bridges.push({X, Y});
      else if (!map.def.sea && !th.lava && !th.ice && !th.water && r2() < .22 && wet(at(x, y - 1)) && !tall) {
        const cx = X + 14 + r2() * 20, cy = Y + 14 + r2() * 20;
        ell(g, cx + 2, cy + 3, 10, 6, 'rgba(16,60,90,.25)');
        g.fillStyle = '#5db04c'; g.beginPath(); g.moveTo(cx, cy); g.ellipse(cx, cy, 10, 6.5, 0, .5, Math.PI * 2 - .1); g.closePath(); g.fill();
        ell(g, cx - 3, cy - 2, 4, 2, '#86cf6a');
      } else if (tall && !th.lava && !th.ice && r2() < .3) {
        ell(g, X + 10 + r2() * 28, Y + 20 + r2() * 20, 5, 3.5, '#9aa39a'); // stepping stone
      }
    }
  }
  for (const {X, Y} of bridges) {
    g.fillStyle = 'rgba(16,50,70,.35)'; g.fillRect(X - 2, Y + T - 4, T + 4, 6);
    g.fillStyle = '#b9864f'; g.fillRect(X - 2, Y + 3, T + 4, T - 6);
    g.fillStyle = '#9a6a3f'; for (let k = 0; k < 6; k++) g.fillRect(X + k * 8 + 3, Y + 3, 1.5, T - 6);
    g.fillStyle = '#7a5232'; g.fillRect(X - 2, Y + 1, T + 4, 5); g.fillRect(X - 2, Y + T - 8, T + 4, 5);
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(X - 2, Y + 1, T + 4, 1.5);
  }
  for (const f of map.flowers) {
    if (f.shell) { ell(g, f.x + 1, f.y + 2, 4, 2, 'rgba(90,70,30,.2)'); g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, 4, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,90,60,.35)'; g.lineWidth = 1; for (const a of [-.6, 0, .6]) { g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + Math.sin(a) * 4, f.y - Math.cos(a) * 4); g.stroke(); } continue; }
    ell(g, f.x + 1, f.y + 3, 5, 2, 'rgba(30,70,20,.25)');
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; circ(g, f.x + Math.cos(a) * 3.2, f.y + Math.sin(a) * 3.2, 2.6, f.c); }
    circ(g, f.x, f.y, 1.8, f.c === '#ffd84a' ? '#e2683c' : '#ffd84a');
  }
}

function buildIndoor(map, g, r2) {
  const {W, H, at, def} = map;
  const floorish = c => FLOORISH.includes(c);
  const isFace = (x, y) => { const c = at(x, y); return c === 'w' || c === 'F' || c === 'Q' || (c === '#' && floorish(at(x, y + 1))); };
  const isDark = (x, y) => at(x, y) === '#' && !isFace(x, y);
  g.fillStyle = '#1a1210'; g.fillRect(0, 0, W * T, H * T);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = at(x, y), X = x * T, Y = y * T;
    if (floorish(c) && def.stone) {
      const F = def.floor;
      g.fillStyle = F[(x * 3 + y * 5 + (x * y) % 3) % F.length]; g.fillRect(X, Y, T, T);
      g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(X + 3, Y + 3, T - 8, 3);
      g.fillStyle = 'rgba(8,8,20,.35)'; g.fillRect(X, Y + T - 2, T, 2); g.fillRect(X + T - 2, Y, 2, T);
      if (r2() < .3) { g.strokeStyle = 'rgba(10,10,24,.3)'; g.lineWidth = 1; g.beginPath(); const cx = X + 8 + r2() * 30, cy = Y + 8 + r2() * 30; g.moveTo(cx, cy); g.lineTo(cx + 6, cy + 4); g.lineTo(cx + 9, cy + 11); g.stroke(); }
      if (isFace(x, y - 1)) { const sh = g.createLinearGradient(0, Y, 0, Y + 16); sh.addColorStop(0, 'rgba(6,6,18,.5)'); sh.addColorStop(1, 'rgba(6,6,18,0)'); g.fillStyle = sh; g.fillRect(X, Y, T, 16); }
    } else if (isFace(x, y) && def.stone) {
      g.fillStyle = def.wall; g.fillRect(X, Y, T, T);
      for (let r = 0; r < 4; r++) { const off = r % 2 ? 0 : T / 4; g.fillStyle = def.wallS; for (let b = -1; b < 3; b++) g.fillRect(X + off + b * T / 2 + 1, Y + 6 + r * 9, T / 2 - 2, 7); }
      g.fillStyle = '#23253a'; g.fillRect(X, Y, T, 6);
      g.fillStyle = '#2a2c44'; g.fillRect(X, Y + T - 10, T, 10);
      g.fillStyle = '#c9a24a'; g.fillRect(X, Y + T - 10, T, 2);
    } else if (def.stone && !floorish(c)) {
      g.fillStyle = '#14131e'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#24233a';
      if (!isDark(x + 1, y) && x + 1 < W) g.fillRect(X + T - 4, Y, 4, T);
      if (!isDark(x - 1, y) && x > 0) g.fillRect(X, Y, 4, T);
      if (!isDark(x, y - 1) && y > 0 && !isFace(x, y - 1)) g.fillRect(X, Y, T, 4);
    } else if (floorish(c)) {
      for (let k = 0; k < 4; k++) {
        const py = Y + k * 12;
        g.fillStyle = (def.floor || ['#c8905c', '#c08654', '#cd9763', '#c48b57'])[Math.floor(r2() * 4)];
        g.fillRect(X, py, T, 12);
        g.fillStyle = 'rgba(110,60,25,.35)'; g.fillRect(X, py + 11, T, 1);
        g.fillRect(X + 6 + ((y * 4 + k) * 19 + x * 7) % 36, py, 1, 11);
      }
      if (isFace(x, y - 1)) { const sh = g.createLinearGradient(0, Y, 0, Y + 12); sh.addColorStop(0, 'rgba(50,25,10,.35)'); sh.addColorStop(1, 'rgba(50,25,10,0)'); g.fillStyle = sh; g.fillRect(X, Y, T, 12); }
      if (isDark(x - 1, y)) { g.fillStyle = 'rgba(50,25,10,.22)'; g.fillRect(X, Y, 6, T); }
    } else if (isFace(x, y)) {
      g.fillStyle = def.wall || '#f3e1c2'; g.fillRect(X, Y, T, T);
      g.fillStyle = def.wallS || '#ead2aa'; for (let i = 0; i < 4; i++) g.fillRect(X + i * 12 + 4, Y + 8, 4, T - 24);
      g.fillStyle = '#c49a6c'; g.fillRect(X, Y, T, 6);
      g.fillStyle = '#a8714a'; g.fillRect(X, Y + T - 16, T, 16);
      g.fillStyle = '#8a5a38'; g.fillRect(X, Y + T - 16, T, 3);
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(X, Y + T - 11, T, 2);
    } else {
      g.fillStyle = '#33241d'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#4a3529';
      if (!isDark(x + 1, y) && x + 1 < W) g.fillRect(X + T - 4, Y, 4, T);
      if (!isDark(x - 1, y) && x > 0) g.fillRect(X, Y, 4, T);
      if (!isDark(x, y - 1) && y > 0 && !isFace(x, y - 1)) g.fillRect(X, Y, T, 4);
    }
    if (c === '~') {
      const P = def.pool || ['#5cc0d6', '#2a86b8'], wet = k => at(k[0], k[1]) === '~';
      g.save(); rr(g, X - .6, Y - .6, T + 1.2, T + 1.2, radii(at, x, y, k => k === '~', 14)); g.clip();
      const pg = g.createLinearGradient(0, Y, 0, Y + T); pg.addColorStop(0, P[0]); pg.addColorStop(1, P[1]); g.fillStyle = pg; g.fillRect(X - 1, Y - 1, T + 2, T + 2);
      if (!wet([x, y - 1])) { g.fillStyle = 'rgba(40,30,20,.35)'; g.fillRect(X, Y, T, 8); }
      for (let k = 0; k < 3; k++) ell(g, X + 8 + r2() * 30, Y + 12 + r2() * 26, 5 + r2() * 4, 1.6, 'rgba(255,255,240,.35)');
      g.restore();
    }
    if (c === 'X') {
      const kind = def.pillar || 'stone';
      ell(g, X + T / 2 + 4, Y + T - 6, 20, 7, 'rgba(40,25,15,.3)');
      if (kind === 'rune') {
        g.fillStyle = '#23253a'; rr(g, X + 9, Y + T - 12, T - 18, 10, 3); g.fill();
        g.fillStyle = '#34374f'; rr(g, X + 13, Y + 2, T - 26, T - 10, [8, 8, 2, 2]); g.fill();
        g.fillStyle = '#41445f'; g.fillRect(X + 13, Y + 6, 5, T - 16);
        g.strokeStyle = '#7fd3c3'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(X + T / 2, Y + 10); g.lineTo(X + T / 2, Y + 28); g.moveTo(X + T / 2 - 5, Y + 15); g.lineTo(X + T / 2 + 5, Y + 21); g.moveTo(X + T / 2 + 5, Y + 13); g.lineTo(X + T / 2 - 5, Y + 23); g.stroke();
      } else if (kind === 'planter') {
        g.fillStyle = '#a8714a'; rr(g, X + 6, Y + 18, T - 12, T - 22, 5); g.fill(); g.fillStyle = '#c08a5a'; g.fillRect(X + 6, Y + 18, T - 12, 5);
        for (const [dx, dy, r, cc] of [[14, 16, 11, '#3d7a2d'], [30, 14, 12, '#4f9a3c'], [22, 8, 11, '#5aa743'], [30, 6, 5, '#86d065'], [14, 8, 4, '#f49ac1']]) circ(g, X + dx, Y + dy, r, cc);
      } else if (kind === 'coil') {
        g.fillStyle = '#6f6a60'; rr(g, X + 8, Y + 10, T - 16, T - 14, 6); g.fill(); g.fillStyle = '#8f8a80'; rr(g, X + 8, Y + 10, T - 16, 8, 6); g.fill();
        g.strokeStyle = '#d9a514'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(X + 10, Y + 20 + k * 6); g.lineTo(X + T - 10, Y + 22 + k * 6); g.stroke(); }
        circ(g, X + T / 2, Y + 8, 6, '#ffd84a'); circ(g, X + T / 2, Y + 8, 3, '#fff6c4');
      } else {
        g.fillStyle = '#9a958a'; rr(g, X + 8, Y + 4, T - 16, T - 8, 4); g.fill(); g.fillStyle = '#b4afa3'; g.fillRect(X + 8, Y + 4, T - 16, 6); g.fillStyle = '#7f7a70'; g.fillRect(X + T - 14, Y + 10, 6, T - 14);
      }
    }
    if (c === 'z') {
      g.fillStyle = '#b8ad98'; g.fillRect(X, Y, T, T);
      for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#a89c86' : '#c9bfab'; g.fillRect(X + 2, Y + k * 12, T - 4, 10); g.fillStyle = 'rgba(60,40,20,.3)'; g.fillRect(X + 2, Y + k * 12 + 10, T - 4, 2); }
    }
    if (c === 'm') {
      g.fillStyle = '#5e7f33'; rr(g, X + 6, Y + 8, T - 12, T - 18, 6); g.fill();
      g.fillStyle = '#86aa4f'; for (let k = 0; k < 3; k++) g.fillRect(X + 10, Y + 14 + k * 8, T - 20, 3);
      const sh = g.createLinearGradient(0, Y + T - 12, 0, Y + T); sh.addColorStop(0, 'rgba(255,220,150,0)'); sh.addColorStop(1, 'rgba(255,220,150,.25)'); g.fillStyle = sh; g.fillRect(X, Y + T - 12, T, 12);
    }
  }
  // rugs
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (at(x, y) !== 'R') continue;
    const X = x * T, Y = y * T, s = (i, j) => at(i, j) === 'R';
    g.save(); rr(g, X + (s(x - 1, y) ? 0 : 4), Y + (s(x, y - 1) ? 0 : 4), T - (s(x - 1, y) ? 0 : 4) - (s(x + 1, y) ? 0 : 4), T - (s(x, y - 1) ? 0 : 4) - (s(x, y + 1) ? 0 : 4), radii(at, x, y, k => k === 'R', 8)); g.clip();
    g.fillStyle = '#b94e48'; g.fillRect(X, Y, T, T);
    g.fillStyle = '#e0a64e';
    if (!s(x - 1, y)) g.fillRect(X + 9, Y, 3, T);
    if (!s(x + 1, y)) g.fillRect(X + T - 12, Y, 3, T);
    if (!s(x, y - 1)) g.fillRect(X, Y + 9, T, 3);
    if (!s(x, y + 1)) g.fillRect(X, Y + T - 12, T, 3);
    g.fillStyle = '#d9704f'; g.beginPath(); g.moveTo(X + T / 2, Y + 14); g.lineTo(X + T - 14, Y + T / 2); g.lineTo(X + T / 2, Y + T - 14); g.lineTo(X + 14, Y + T / 2); g.closePath(); g.fill();
    g.restore();
  }
}
