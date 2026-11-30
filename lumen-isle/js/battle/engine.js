// Lumen Isle battle engine. Pure logic: no DOM, no drawing.
// step(battle, action) resolves one turn and returns a list of events; describe(event) turns one into text.
import {CHART, SPECIES, MOVES, STATUS, BATTLE_ITEMS, STAT_NAMES, HELD, heldBoost, weatherMult} from './data.js';

// ---------- randomness ----------
export function rngFrom(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- creatures ----------
export const xpToNext = L => Math.round(10 * L ** 1.5);
export function statsFor(sp, L) {
  const s = SPECIES[sp], f = k => Math.max(1, Math.round(s.base[k] * (L + 2) / 7));
  return {hp: f('hp'), atk: f('atk'), def: f('def'), spd: f('spd')};
}
export function movesAt(sp, L) {
  const known = [];
  for (const [l, m] of SPECIES[sp].learn) if (l <= L && !known.includes(m)) known.push(m);
  return known.slice(-4);
}
export function createMon(sp, L, opts = {}) {
  if (!SPECIES[sp]) throw new Error('Unknown species ' + sp);
  const stats = statsFor(sp, L);
  return {species: sp, name: opts.name || SPECIES[sp].name, level: L, xp: 0, hp: stats.hp, stats,
    moves: movesAt(sp, L).map(id => ({id, uses: MOVES[id].uses})), status: null, canEvolve: false, pendingLearn: [], glow: !!opts.glow};
}
export const typeOf = mon => SPECIES[mon.species].type;
export const effectiveness = (moveType, defType) => (moveType ? CHART[moveType][defType] : 1);
export const stageMult = s => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s));
export function effStat(mon, k) {
  let v = mon.stats[k] * (k !== 'hp' && mon.stg ? stageMult(mon.stg[k] || 0) : 1);
  if (k === 'atk' && mon.status && mon.status.id === 'burn') v *= .75;
  if (k === 'spd' && mon.status && mon.status.id === 'soak') v *= .5;
  return v;
}
// DMG scales every hit; tuned so an even fight takes 2-3 hits per creature.
export const DMG = (typeof globalThis !== 'undefined' && globalThis.__DMG) || 1.45;
function baseDamage(att, def, mv) {
  return (((2 * att.level / 5 + 2) * mv.power * (effStat(att, 'atk') / effStat(def, 'def'))) / 50 + 2) * DMG;
}
const avgHits = mv => (mv.hits ? (mv.hits[0] + mv.hits[1]) / 2 : 1);
export function calcDamage(att, def, moveId, rng, opt = {}) {
  const mv = MOVES[moveId];
  const stab = mv.type && mv.type === typeOf(att) ? 1.25 : 1;
  const eff = effectiveness(mv.type, typeOf(def));
  const crit = opt.crit !== undefined ? opt.crit : rng() < (mv.crit || 1 / 16);
  const R = opt.roll !== undefined ? opt.roll : .85 + rng() * .15;
  return {dmg: Math.max(1, Math.floor(baseDamage(att, def, mv) * stab * eff * R * (crit ? 1.5 : 1) * heldBoost(att, mv) * weatherMult(opt.weather, mv))), eff, crit};
}
export function expectedDamage(att, def, moveId, weather) {
  const mv = MOVES[moveId];
  if (!mv.power) return 0;
  const stab = mv.type && mv.type === typeOf(att) ? 1.25 : 1;
  const critX = 1 + ((mv.crit || 1 / 16) * .5);
  return baseDamage(att, def, mv) * stab * effectiveness(mv.type, typeOf(def)) * .925 * mv.acc * avgHits(mv) * critX * heldBoost(att, mv) * weatherMult(weather, mv);
}
export function catchChance(mon, orbBonus = 1) {
  const p = (1 - 2 / 3 * mon.hp / mon.stats.hp) * SPECIES[mon.species].catch * orbBonus * (mon.status ? 1.5 : 1);
  return Math.max(0, Math.min(.95, p));
}

// ---------- level-up + evolution ----------
export function gainXp(mon, amount, ev = []) {
  if (mon.hp <= 0) return ev;
  mon.xp += amount;
  ev.push({t: 'xp', name: mon.name, amount, mon});
  while (mon.xp >= xpToNext(mon.level) && mon.level < 50) {
    mon.xp -= xpToNext(mon.level);
    const old = mon.stats;
    mon.level++;
    mon.stats = statsFor(mon.species, mon.level);
    mon.hp = Math.min(mon.stats.hp, mon.hp + mon.stats.hp - old.hp);
    ev.push({t: 'levelup', mon, name: mon.name, level: mon.level, gains: {hp: mon.stats.hp - old.hp, atk: mon.stats.atk - old.atk, def: mon.stats.def - old.def, spd: mon.stats.spd - old.spd}});
    for (const [l, m] of SPECIES[mon.species].learn) {
      if (l !== mon.level || mon.moves.some(s => s.id === m)) continue;
      if (mon.moves.length < 4) { mon.moves.push({id: m, uses: MOVES[m].uses}); ev.push({t: 'learn', name: mon.name, move: m}); }
      else { mon.pendingLearn.push(m); ev.push({t: 'learn-full', name: mon.name, move: m}); }
    }
    const evo = SPECIES[mon.species].evolve;
    if (evo && mon.level >= evo.at && !mon.canEvolve) { mon.canEvolve = true; ev.push({t: 'evolve-ready', name: mon.name, to: evo.to}); }
  }
  return ev;
}
export function evolve(mon) {
  const evo = SPECIES[mon.species].evolve;
  if (!evo) return false;
  const old = mon.stats, renamed = mon.name === SPECIES[mon.species].name;
  mon.species = evo.to; mon.stats = statsFor(mon.species, mon.level);
  mon.hp = Math.min(mon.stats.hp, mon.hp + mon.stats.hp - old.hp);
  if (renamed) mon.name = SPECIES[evo.to].name;
  mon.canEvolve = false;
  const sig = SPECIES[mon.species].sig, at = sig && SPECIES[mon.species].learn.find(([, m]) => m === sig)[0];
  if (sig && mon.level >= at && !mon.moves.some(s => s.id === sig) && !mon.pendingLearn.includes(sig)) {
    if (mon.moves.length < 4) { mon.moves.push({id: sig, uses: MOVES[sig].uses}); return {learned: sig}; }
    mon.pendingLearn.push(sig);
  }
  return true;
}
export function learnMove(mon, moveId, replaceIdx) {
  mon.moves[replaceIdx] = {id: moveId, uses: MOVES[moveId].uses};
  mon.pendingLearn = mon.pendingLearn.filter(m => m !== moveId);
}

// ---------- battle ----------
const active = side => side.team[side.active];
const alive = team => team.some(m => m.hp > 0);
const firstAlive = team => team.findIndex(m => m.hp > 0);

export function createBattle({player, enemy, kind = 'wild', bag = {}, enemyBag = {}, trainer = '', seed = 1, rng, weather = null, ai = null, xpMult = 1, catchMult = 1, foeHeals = 1} = {}) {
  if (!player || !player.length || firstAlive(player) < 0) throw new Error('Player needs a creature that can fight');
  const b = {kind, trainer, weather, xpMult, catchMult, rng: rng || rngFrom(seed), turn: 0, over: false, result: null, runAttempts: 0, pending: null, caught: null,
    sides: [
      {team: player, active: firstAlive(player), bag, style: 'trainer'},
      {team: enemy, active: 0, bag: enemyBag, style: ai || (kind === 'wild' ? 'wild' : kind === 'boss' ? 'boss' : 'trainer'), usedHeal: false, heals: 0, healMax: foeHeals, lastSwapTurn: -9}
    ]};
  for (const sd of b.sides) for (const m of sd.team) { m.stg = {atk: 0, def: 0, spd: 0}; m._berry = false; m._endured = false; }
  b.participants = new Set([b.sides[0].active]);
  return b;
}
export function label(b, si, mon) {
  mon = mon || active(b.sides[si]);
  if (si === 0) return mon.name;
  return b.kind === 'wild' ? 'Wild ' + mon.name : (b.trainer ? b.trainer + "'s " : 'The foe’s ') + mon.name;
}

export function legalActions(b, si = 0) {
  const side = b.sides[si], m = active(side);
  if (b.over) return {moves: [], swaps: [], items: [], canRun: false, canCatch: false, struggle: false};
  const swaps = side.team.map((t, i) => i).filter(i => i !== side.active && side.team[i].hp > 0);
  if (b.pending === 'swap' && si === 0) return {forcedSwap: true, moves: [], swaps, items: [], canRun: false, canCatch: false, struggle: false};
  const rooted = m.status && m.status.id === 'root';
  const moves = m.moves.map((s, i) => i).filter(i => m.moves[i].uses > 0);
  const items = Object.keys(BATTLE_ITEMS).filter(k => (BATTLE_ITEMS[k].heal || BATTLE_ITEMS[k].cure) && (side.bag[k] || 0) > 0);
  const wild = b.kind === 'wild' && si === 0;
  return {moves, struggle: moves.length === 0, swaps: rooted ? [] : swaps, items,
    canRun: wild && !rooted, canCatch: wild && Object.keys(BATTLE_ITEMS).some(k => BATTLE_ITEMS[k].catchBonus && (side.bag[k] || 0) > 0), rooted};
}

function validate(b, act) {
  const la = legalActions(b, 0);
  if (!act || !act.type) throw new Error('Missing action');
  if (la.forcedSwap && act.type !== 'swap') throw new Error('Must swap in a new creature');
  if (act.type === 'move' && !(la.moves.includes(act.idx) || (la.struggle && act.idx === -1))) throw new Error('Move not usable');
  if (act.type === 'swap' && !la.swaps.includes(act.idx)) throw new Error('Cannot swap to that creature');
  if (act.type === 'item') {
    if (!la.items.includes(act.item)) throw new Error('No ' + act.item + ' left');
    const t = b.sides[0].team[act.target != null ? act.target : b.sides[0].active];
    if (!t || t.hp <= 0) throw new Error('Target cannot use items');
  }
  if (act.type === 'run' && !la.canRun) throw new Error('Cannot run');
  if (act.type === 'catch' && (!la.canCatch || (b.sides[0].bag[act.orb || 'orb'] || 0) <= 0)) throw new Error('Cannot throw an orb');
}

const PRIORITY = {run: 3, swap: 2, item: 2, catch: 2, move: 0};
const moveOf = q => { const s = q.mon.moves[q.act.idx]; return MOVES[s ? s.id : 'bump']; };

export function step(b, act) {
  if (b.over) return [];
  const ev = [];
  if (b.pending === 'swap') {
    validate(b, act);
    doSwap(b, 0, act.idx, ev);
    b.pending = null;
    return ev;
  }
  validate(b, act);
  const eAct = chooseAction(b, 1);
  b.turn++;
  const queue = [{si: 0, act, mon: active(b.sides[0])}, {si: 1, act: eAct, mon: active(b.sides[1])}];
  const spd = q => effStat(q.mon, 'spd');
  const tie = b.rng();
  for (const q of queue) { const h = HELD[q.mon.held]; q.quick = q.act.type === 'move' && h && h.quick && b.rng() < h.quick; }
  const pri = q => PRIORITY[q.act.type] + (q.act.type === 'move' ? (moveOf(q).prio || 0) + (q.quick ? .5 : 0) : 0);
  queue.sort((x, y) => (pri(y) - pri(x)) || (spd(y) - spd(x)) || (tie < .5 ? -1 : 1));
  for (const q of queue) {
    if (b.over) break;
    const side = b.sides[q.si];
    if (q.act.type === 'move' && (active(side) !== q.mon || q.mon.hp <= 0)) continue;
    if (q.act.type === 'run') doRun(b, ev);
    else if (q.act.type === 'swap') doSwap(b, q.si, q.act.idx, ev);
    else if (q.act.type === 'item') doItem(b, q.si, q.act.item, q.act.target != null ? q.act.target : side.active, ev);
    else if (q.act.type === 'catch') doCatch(b, q.act.orb || 'orb', ev);
    else { if (q.quick && queue.some(o => o !== q && o.act.type === 'move' && !o.quick)) ev.push({t: 'held-quick', side: q.si, name: label(b, q.si), item: q.mon.held}); doMove(b, q.si, q.act.idx, ev); }
  }
  if (!b.over) endOfTurn(b, ev);
  return ev;
}

function doMove(b, si, idx, ev) {
  const side = b.sides[si], foe = b.sides[1 - si], u = active(side), t = active(foe);
  if (u.status && u.status.id === 'shock' && b.rng() < .25) { ev.push({t: 'shock-skip', side: si, name: label(b, si)}); return; }
  const slot = idx >= 0 ? u.moves[idx] : null, id = slot ? slot.id : 'bump', mv = MOVES[id];
  if (slot) slot.uses--;
  ev.push({t: 'move', side: si, name: label(b, si), move: id, struggle: !slot});
  if (mv.heal) {
    const amt = Math.min(u.stats.hp - u.hp, Math.floor(u.stats.hp * mv.heal));
    u.hp += amt; ev.push({t: 'heal', side: si, name: label(b, si), amount: amt, hp: u.hp});
    return;
  }
  if (b.rng() > mv.acc) { ev.push({t: 'miss', side: si, name: label(b, si)}); return; }
  if (mv.power) {
    const n = mv.hits ? mv.hits[0] + Math.floor(b.rng() * (mv.hits[1] - mv.hits[0] + 1)) : 1;
    let total = 0, crit = false, eff = 1, k = 0;
    let endured = false;
    for (; k < n && t.hp > 0; k++) {
      const r = calcDamage(u, t, id, b.rng, {weather: b.weather});
      let d = r.dmg;
      // Friendship: a close partner may hang on with 1 HP, once per battle.
      if (si === 1 && d >= t.hp && t.hp > 1 && !t._endured && (t.friend || 0) >= 100 && b.rng() < (t.friend / 255) * .3) { d = t.hp - 1; t._endured = endured = true; }
      t.hp = Math.max(0, t.hp - d); total += d; crit = crit || r.crit; eff = r.eff;
      if (endured) { k++; break; }
    }
    ev.push({t: 'damage', side: 1 - si, name: label(b, 1 - si), amount: total, eff, crit, hp: t.hp, max: t.stats.hp, hits: mv.hits ? k : 0});
    if (endured) ev.push({t: 'endure', side: 1 - si, name: label(b, 1 - si)});
    if (mv.drain && u.hp < u.stats.hp) {
      const amt = Math.min(u.stats.hp - u.hp, Math.max(1, Math.floor(total * mv.drain)));
      u.hp += amt; ev.push({t: 'drain', side: si, name: label(b, si), amount: amt, hp: u.hp});
    }
    if (t.hp <= 0) faint(b, 1 - si, ev); else berry(b, 1 - si, t, ev);
    if (mv.recoil && !b.over) {
      const d = Math.min(u.hp, Math.max(1, Math.floor(total * mv.recoil)));
      u.hp -= d; ev.push({t: 'recoil', side: si, name: label(b, si), amount: d, hp: u.hp});
      if (u.hp <= 0) faint(b, si, ev); else berry(b, si, u, ev);
    }
    if (t.hp <= 0) return;
  }
  if (mv.boost) {
    const tg = mv.boost.who === 'self' ? u : t, tsi = mv.boost.who === 'self' ? si : 1 - si;
    if (!mv.power || b.rng() < (mv.chance || 0)) {
      const cur = tg.stg[mv.boost.stat] || 0, nv = Math.max(-3, Math.min(3, cur + mv.boost.n));
      ev.push({t: 'stat', side: tsi, name: label(b, tsi, tg), stat: mv.boost.stat, n: mv.boost.n, capped: nv === cur});
      tg.stg[mv.boost.stat] = nv;
    }
  }
  if (mv.status) {
    const roll = mv.power ? b.rng() < (mv.chance || 0) : true;
    if (!t.status && roll) { t.status = {id: mv.status, turns: 3}; ev.push({t: 'status', side: 1 - si, name: label(b, 1 - si), status: mv.status}); }
    else if (!mv.power) ev.push({t: 'fail', side: si, name: label(b, si)});
  }
}

function berry(b, si, m, ev) {
  const h = HELD[m.held];
  if (!h || !h.heal || m._berry || m.hp <= 0 || m.hp > m.stats.hp / 2) return;
  m._berry = true; const amt = Math.min(m.stats.hp - m.hp, Math.floor(m.stats.hp * h.heal)); m.hp += amt;
  ev.push({t: 'held-heal', side: si, name: label(b, si, m), item: m.held, amount: amt, hp: m.hp});
}
function faint(b, si, ev) {
  const m = active(b.sides[si]);
  m.status = null;
  ev.push({t: 'faint', side: si, name: label(b, si, m)});
  if (si === 1) {
    const amt = Math.round(SPECIES[m.species].xp * m.level / 3 * (b.kind === 'wild' ? 1 : 1.5) * (b.xpMult || 1));
    for (const i of b.participants) { const pm = b.sides[0].team[i]; if (pm && pm.hp > 0) gainXp(pm, amt, ev); }
    // Team XP: everyone else still standing gets half, in one quiet message
    const rest = b.sides[0].team.filter((pm, i) => !b.participants.has(i) && pm.hp > 0), half = Math.max(1, Math.round(amt / 2));
    if (rest.length) { ev.push({t: 'xp-share', amount: half, n: rest.length}); for (const pm of rest) { const e2 = gainXp(pm, half, []); for (const x of e2) if (x.t !== 'xp') ev.push(x); } }
    if (!alive(b.sides[1].team)) end(b, 'win', ev);
  } else if (!alive(b.sides[0].team)) end(b, 'lose', ev);
}

function doSwap(b, si, idx, ev) {
  const side = b.sides[si];
  const out = active(side);
  out.stg = {atk: 0, def: 0, spd: 0};
  side.active = idx;
  if (si === 0) b.participants.add(idx);
  ev.push({t: 'swap', side: si, idx, from: out.name, name: label(b, si), out: out.hp > 0});
}

function doItem(b, si, item, target, ev) {
  const side = b.sides[si], m = side.team[target], it = BATTLE_ITEMS[item];
  side.bag[item] = (side.bag[item] || 0) - 1;
  if (it.heal) {
    const amt = Math.min(it.heal, m.stats.hp - m.hp); m.hp += amt;
    ev.push({t: 'item', side: si, item, name: label(b, si, m), amount: amt, hp: m.hp});
  } else if (it.cure) {
    const had = m.status ? m.status.id : null; m.status = null;
    ev.push({t: 'item', side: si, item, name: label(b, si, m), cured: had});
  }
}

function doCatch(b, orb, ev) {
  const side = b.sides[0], t = active(b.sides[1]);
  side.bag[orb] = (side.bag[orb] || 0) - 1;
  const p = catchChance(t, BATTLE_ITEMS[orb].catchBonus * (b.catchMult || 1)), q = Math.cbrt(p);
  let wobbles = 0;
  while (wobbles < 3 && b.rng() < q) wobbles++;
  const success = wobbles === 3;
  ev.push({t: 'catch', name: label(b, 1), orb, wobbles, success, chance: p});
  if (success) { t.status = null; b.caught = t; end(b, 'caught', ev); }
}

function doRun(b, ev) {
  const me = active(b.sides[0]), foe = active(b.sides[1]);
  const ok = effStat(me, 'spd') >= effStat(foe, 'spd') || b.rng() < .5 + .25 * b.runAttempts;
  b.runAttempts++;
  ev.push({t: 'run', success: ok, name: me.name});
  if (ok) end(b, 'ran', ev);
}

function endOfTurn(b, ev) {
  for (const si of [0, 1]) {
    const side = b.sides[si], m = active(side);
    if (b.over || m.hp <= 0 || !m.status) continue;
    if (m.status.id === 'burn') {
      const d = Math.max(1, Math.floor(m.stats.hp / 10));
      m.hp = Math.max(0, m.hp - d);
      ev.push({t: 'burn', side: si, name: label(b, si), amount: d, hp: m.hp});
      if (m.hp <= 0) { faint(b, si, ev); continue; }
      berry(b, si, m, ev);
    }
    if (--m.status.turns <= 0) { ev.push({t: 'cured', side: si, name: label(b, si), status: m.status.id}); m.status = null; }
  }
  if (b.over) return;
  const e = b.sides[1];
  if (active(e).hp <= 0 && alive(e.team)) {
    const idx = bestBench(e, active(b.sides[0]));
    doSwap(b, 1, idx, ev);
    b.participants = new Set([b.sides[0].active]);
  }
  if (active(b.sides[0]).hp <= 0 && alive(b.sides[0].team)) { b.pending = 'swap'; ev.push({t: 'need-swap'}); }
}

function end(b, result, ev) { b.over = true; b.result = result; ev.push({t: 'end', result}); }

// ---------- AI ----------
function bestBench(side, foe) {
  const cands = side.team.map((m, i) => i).filter(i => i !== side.active && side.team[i].hp > 0);
  if (!cands.length) return null;
  const score = i => {
    const m = side.team[i];
    const weak = effectiveness(typeOf(foe), typeOf(m)) >= 2 ? -2 : 0;
    const strong = Math.max(...m.moves.map(s => effectiveness(MOVES[s.id].type, typeOf(foe)))) >= 2 ? 1 : 0;
    return weak + strong + m.hp / m.stats.hp * .5;
  };
  return cands.sort((a, c) => score(c) - score(a))[0];
}

export function chooseAction(b, si) {
  const me = b.sides[si], foe = b.sides[1 - si], m = active(me), f = active(foe), rng = b.rng;
  const usable = m.moves.map((s, i) => i).filter(i => m.moves[i].uses > 0);
  if (!usable.length) return {type: 'move', idx: -1};
  if (me.style === 'boss') {
    if ((me.heals || 0) < (me.healMax || 1) && m.hp < m.stats.hp * .3 && ((me.bag.super_berry || 0) > 0 || (me.bag.berry || 0) > 0)) { me.usedHeal = true; me.heals = (me.heals || 0) + 1; return {type: 'item', item: (me.bag.super_berry || 0) > 0 ? 'super_berry' : 'berry', target: me.active}; }
    const threatened = effectiveness(typeOf(f), typeOf(m)) >= 2;
    if (threatened && b.turn - me.lastSwapTurn >= 2 && !(m.status && m.status.id === 'root')) {
      const alt = bestBench(me, f);
      if (alt != null && effectiveness(typeOf(f), typeOf(me.team[alt])) < 2) { me.lastSwapTurn = b.turn; return {type: 'swap', idx: alt}; }
    }
  }
  const value = i => {
    const mv = MOVES[m.moves[i].id];
    if (mv.heal) return m.hp < m.stats.hp * .4 ? f.stats.hp * .3 : 0;
    if (mv.boost && !mv.power) { const tg = mv.boost.who === 'self' ? m : f, st = (tg.stg || {})[mv.boost.stat] || 0; return mv.boost.who === 'self' ? (st < 2 && m.hp > m.stats.hp * .5 ? f.stats.hp * .14 : 0) : (st > -2 ? f.stats.hp * .12 * mv.acc : 0); }
    if (!mv.power) return f.status ? 0 : f.stats.hp * .18 * mv.acc;
    let v = expectedDamage(m, f, m.moves[i].id, b.weather) + (mv.status && !f.status ? mv.chance * 3 : 0);
    if (v >= f.hp) v = f.stats.hp * 2 + (mv.prio ? 5 : 0) - (mv.recoil ? 3 : 0); // a sure knockout: take it, quick moves first
    else { if (mv.recoil) v *= m.hp > m.stats.hp * .4 ? .9 : .6; if (mv.drain) v *= m.hp < m.stats.hp * .6 ? 1.25 : 1.05; }
    return v;
  };
  if (me.style === 'wild') {
    const w = usable.map(i => { const mv = MOVES[m.moves[i].id]; return mv.power ? 3 : value(i) > 0 ? 1 : 0; });
    const total = w.reduce((a, c) => a + c, 0);
    if (!total) return {type: 'move', idx: usable[0]};
    let r = rng() * total;
    for (let k = 0; k < usable.length; k++) { r -= w[k]; if (r < 0) return {type: 'move', idx: usable[k]}; }
    return {type: 'move', idx: usable[usable.length - 1]};
  }
  if (rng() < .2) return {type: 'move', idx: usable[Math.floor(rng() * usable.length)]};
  return {type: 'move', idx: usable.reduce((a, c) => (value(c) > value(a) ? c : a))};
}

// ---------- text ----------
const EFF_TEXT = {2: "It's super effective!", .5: "It's not very effective..."};
export function describe(e) {
  switch (e.t) {
    case 'move': return e.struggle ? `${e.name} is out of moves and bumps in desperately!` : `${e.name} used ${MOVES[e.move].name}!`;
    case 'damage': return [e.hits ? `Hit ${e.hits} time${e.hits > 1 ? 's' : ''}!` : '', e.crit ? 'A critical hit!' : '', EFF_TEXT[e.eff] || ''].filter(Boolean).join(' ');
    case 'drain': return `${e.name} drained ${e.amount} HP.`;
    case 'xp-share': return `The rest of the team gained ${e.amount} XP each.`;
    case 'endure': return `${e.name} hung on for you with 1 HP!`;
    case 'held-heal': return `${e.name} ate its ${HELD[e.item].name} and recovered ${e.amount} HP!`;
    case 'held-quick': return `${e.name}'s ${HELD[e.item].name} let it move first!`;
    case 'recoil': return `${e.name} is hurt by the recoil!`;
    case 'miss': return `${e.name}'s attack missed!`;
    case 'heal': return e.amount ? `${e.name} recovered ${e.amount} HP.` : `${e.name} is already healthy.`;
    case 'status': return {burn: `${e.name} was burned!`, soak: `${e.name} is soaked and slows down!`, root: `${e.name} is rooted in place!`, shock: `${e.name} is shocked!`}[e.status];
    case 'fail': return 'But it failed!';
    case 'shock-skip': return `${e.name} is shocked and can't move!`;
    case 'burn': return `${e.name} is hurt by its burn.`;
    case 'stat': return e.capped ? `${e.name}'s ${STAT_NAMES[e.stat]} won't go any ${e.n > 0 ? 'higher' : 'lower'}!` : `${e.name}'s ${STAT_NAMES[e.stat]} ${e.n > 0 ? 'rose' : 'fell'}${Math.abs(e.n) > 1 ? ' sharply' : ''}!`;
    case 'cured': return `${e.name} shook off the ${STATUS[e.status].name.toLowerCase()}.`;
    case 'faint': return `${e.name} fainted!`;
    case 'swap': return e.side === 0 ? (e.out ? `Come back, ${e.from}! Go, ${e.name}!` : `Go, ${e.name}!`) : `${e.name} steps in!`;
    case 'item': return e.cured !== undefined ? `Used a Tonic. ${e.name} ${e.cured ? 'feels fine again.' : 'had nothing to cure.'}` : `Used a Berry. ${e.name} recovered ${e.amount} HP.`;
    case 'catch': return e.success ? `Gotcha! ${e.name.replace('Wild ', '')} was caught!` : ['Oh no! It broke free right away!', 'Argh! Almost had it!', 'So close!'][Math.min(2, e.wobbles)];
    case 'run': return e.success ? 'Got away safely!' : "Couldn't get away!";
    case 'xp': return `${e.name} gained ${e.amount} XP.`;
    case 'levelup': return `${e.name} grew to level ${e.level}!`;
    case 'learn': return `${e.name} learned ${MOVES[e.move].name}!`;
    case 'learn-full': return `${e.name} wants to learn ${MOVES[e.move].name}, but already knows four moves.`;
    case 'evolve-ready': return `${e.name} is glowing... it's ready to evolve!`;
    case 'need-swap': return 'Choose your next creature.';
    case 'end': return {win: 'You won the battle!', lose: 'You have no creatures left that can fight...', ran: '', caught: ''}[e.result];
    default: return '';
  }
}

// ---------- simulation (balancing + tests) ----------
export function simulate(makeBattle, n = 200, maxTurns = 80) {
  let wins = 0, turns = 0, stuck = 0;
  for (let k = 0; k < n; k++) {
    const b = makeBattle(k);
    while (!b.over && b.turn < maxTurns) {
      if (b.pending === 'swap') { step(b, {type: 'swap', idx: legalActions(b).swaps[0]}); continue; }
      step(b, chooseAction(b, 0));
    }
    if (!b.over) stuck++;
    if (b.result === 'win') wins++;
    turns += b.turn;
  }
  return {winRate: wins / n, avgTurns: turns / n, stuck};
}
