// Quest guide: finds the next step towards the current goal and where it is on the map you are on.
import {MAPS} from './data.js';

const matOf = def => { const rows = def.rows || []; for (let y = 0; y < rows.length; y++) { const x = rows[y].indexOf('m'); if (x >= 0) return {x, y}; } return null; };

// Every way out of a map: edge warps, doors into buildings and rifts, and indoor exit mats.
export function links(id, flag) {
  const d = MAPS[id], out = [];
  for (const w of d.warps || []) if (!(w.need && !flag(w.need))) out.push({x: w.x, y: w.y, to: w.to});
  for (const h of d.houses || []) if (h.to && !(h.need && !flag(h.need))) out.push({x: h.door, y: h.y + h.h - 1, to: h.to});
  if (d.exit) { const m = matOf(d); if (m) out.push({x: m.x, y: m.y, to: d.exit.map}); }
  return out;
}

// Breadth-first search over the map graph. Returns the first link to take from `from`, or null when already there.
export function nextLink(from, to, flag) {
  if (from === to) return null;
  const prev = {[from]: null}, q = [from];
  while (q.length) {
    const id = q.shift();
    for (const l of links(id, flag)) {
      if (l.to in prev) continue;
      prev[l.to] = {id, l}; if (l.to === to) { let cur = to; while (prev[cur].id !== from) cur = prev[cur].id; return prev[cur].l; } q.push(l.to);
    }
  }
  return undefined;
}

// Where to point on the current map: {x, y, here, via} or null.
export function guidePoint(map, at, flag, npcs) {
  if (!at || !MAPS[at.map]) return null;
  if (map.id === at.map) {
    let x = at.x, y = at.y;
    if (at.npc) { const n = (npcs || []).find(k => k.id === at.npc) || (MAPS[at.map].npcs || []).find(k => k.id === at.npc); if (!n) return null; x = n.x; y = n.y; }
    return x == null ? null : {x, y, here: true};
  }
  const l = nextLink(map.id, at.map, flag);
  return l ? {x: l.x, y: l.y, here: false, via: MAPS[l.to].name, to: l.to} : null;
}
