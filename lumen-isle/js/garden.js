// Monster Garden: one of every kind you have caught strolls around. Tide creatures swim in the pond.
import {SPECIES} from './battle/data.js';

const LAND = '.,=', WATER = '~';
export function makeGarden(map, st) {
  const kinds = Object.keys(st.caught || {}).filter(k => SPECIES[k]);
  const glowing = new Set([...(st.team || []), ...(st.box || [])].filter(m => m.glow).map(m => m.species));
  const land = [], water = [];
  for (let y = 1; y < map.H - 1; y++) for (let x = 1; x < map.W - 1; x++) { const c = map.at(x, y); if (LAND.includes(c) && y > 2) land.push([x, y]); else if (WATER.includes(c)) water.push([x, y]); }
  const used = new Set(), pick = arr => { for (let k = 0; k < 40; k++) { const p = arr[Math.floor(Math.random() * arr.length)]; if (!used.has(p.join())) { used.add(p.join()); return p; } } return arr[0]; };
  return kinds.map(sp => {
    const swim = SPECIES[sp].type === 'tide' && water.length > 6 && Math.random() < .7, [x, y] = pick(swim ? water : land);
    return {sp, swim, glow: glowing.has(sp), x, y, sx: x, sy: y, prog: 1, wait: Math.random() * 3, flip: Math.random() < .5, hop: Math.random() * 6, heart: 0};
  });
}
export function updateGarden(list, map, dt, px, py, sleepy) {
  for (const c of list) {
    c.heart = Math.max(0, c.heart - dt);
    if (c.prog < 1) { c.prog = Math.min(1, c.prog + dt * (c.swim ? 1.6 : 2.2)); c.hop += dt; continue; }
    if (sleepy) continue;
    c.wait -= dt; if (c.wait > 0) continue;
    c.wait = 1 + Math.random() * 4;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], [dx, dy] = dirs[Math.floor(Math.random() * 4)], nx = c.x + dx, ny = c.y + dy, t = map.at(nx, ny);
    const ok = c.swim ? WATER.includes(t) : LAND.includes(t) && ny > 1;
    if (!ok || (nx === px && ny === py) || list.some(o => o !== c && o.x === nx && o.y === ny)) continue;
    c.sx = c.x; c.sy = c.y; c.x = nx; c.y = ny; c.prog = 0; if (dx) c.flip = dx > 0;
  }
}
export const gardenPos = c => ({x: c.sx + (c.x - c.sx) * c.prog, y: c.sy + (c.y - c.sy) * c.prog});
// Little reactions when you walk up to a creature and press A, by type.
export const GARDEN_LINES = {
  ember: ['is warming itself in a sunny spot.', 'chases a butterfly, its tail flickering.'],
  tide: ['splashes you playfully!', 'blows a stream of bubbles at you.'],
  bloom: ['is sniffing the flowers.', 'rolls happily in the soft grass.'],
  spark: ['zips around you in happy little circles.', 'crackles with joy when it sees you.'],
  gale: ['rides a little breeze over your head.', 'fluffs up its feathers and chirps.'],
  stone: ['sits perfectly still. It looks very content.', 'rolls a pebble back and forth.'],
  sleep: ['is fast asleep. Shh...']
};
