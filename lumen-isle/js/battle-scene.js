// The battle screen: draws the arena, plays engine events as animations and text, and runs the menus.
import {G, rr, ell, circ, glow} from './core.js';
import {SPECIES, MOVES, STATUS, TYPE_NAMES, BATTLE_ITEMS, HELD, WEATHER, moveTag} from './battle/data.js';
import {createBattle, step, legalActions, describe, label, xpToNext, evolve, learnMove, effectiveness, typeOf} from './battle/engine.js';
import {drawCreature} from './creatures.js';
import {t} from './i18n.js';
import {Sound} from './audio.js';

const $ = id => document.getElementById(id);
const el = {foe: $('bfoe'), you: $('byou'), box: $('bbox'), msg: $('bmsg'), acts: $('bacts')};
const TYPE_COL = {ember: '255,140,60', tide: '90,170,240', bloom: '110,200,80', spark: '255,216,74', stone: '214,170,112', gale: '190,240,230'};
// Battle backdrops per area theme: sky (day, dusk), far hills, bushes, ground, grass blades, creature pads.
const BG = {
  meadow: {sky: [['#9fdcf2', '#ffe7b5'], ['#4a4f8f', '#f0906a']], hills: ['#8cc47a', '#6fae5c'], bush: ['#3f8f3a', '#58ad45'], ground: ['#86c865', '#6cb250'], blade: '#5fa246', pad: ['#4f8a3d', '#7cc35a']},
  sunpetal: {sky: [['#a9e2f5', '#fff0c0'], ['#4a4f8f', '#f0906a']], hills: ['#a6d67e', '#8cc462'], bush: ['#4f9a3c', '#6fbf4f'], ground: ['#9ad66e', '#7fc457'], blade: '#6aae4c', pad: ['#5c9a44', '#8fd068'], flowers: true},
  beach: {sky: [['#8fd4f0', '#fff1c8'], ['#4a4f8f', '#f0906a']], sea: true, ground: ['#f2dfae', '#e3c98e'], blade: null, pad: ['#c9ad74', '#ecd6a2'], shells: true},
  marsh: {sky: [['#b6d3c4', '#e9e2b4'], ['#3d4a6a', '#a07a5a']], hills: ['#6f8f5a', '#566f45'], bush: ['#3a5a35', '#4d7043'], ground: ['#6d8c4f', '#577642'], blade: '#4a6a38', pad: ['#3e5a33', '#64844b'], mist: true},
  ash: {sky: [['#d9a98a', '#f4c99c'], ['#4a2f3f', '#c0603a']], hills: ['#6e5c56', '#574842'], bush: ['#3a302e', '#4d3f3a'], ground: ['#7d6c62', '#675950'], blade: '#5a4c45', pad: ['#4e423c', '#8c7a6e'], embers: true},
  cave: {sky: [['#2a2622', '#3e3833'], ['#1e1b18', '#2a2622']], hills: ['#4a443e', '#3e3833'], bush: ['#3e3833', '#544c45'], ground: ['#5e5850', '#4a443e'], blade: null, pad: ['#3e3833', '#6e675e'], crystals: true},
  sanctum: {sky: [['#2a2050', '#e8a050'], ['#160f30', '#c06a40']], hills: ['#3a3048', '#2c2438'], bush: ['#e8dfc8', '#f2c94c'], ground: ['#cfc2a6', '#a89a7e'], blade: null, pad: ['#b8323e', '#d9a514'], columns: true, stars: true},
  moon: {sky: [['#05060f', '#1a1f3a'], ['#05060f', '#1a1f3a']], hills: ['#5a5c6e', '#45475a'], bush: ['#8a8c9e', '#a8aabb'], ground: ['#b8bac8', '#8a8c9e'], blade: null, pad: ['#6e7080', '#d8dae6'], stars: true, earth: true, craters: true},
  alpine: {sky: [['#a8d0f0', '#eaf3ff'], ['#2a3570', '#8a7ab0']], hills: ['#eef4f8', '#d3e0e8'], bush: ['#2f5a4a', '#3f7560'], ground: ['#e2ebef', '#c9d8df'], blade: '#aec2cb', pad: ['#a9bcc6', '#f2f7fa'], snow: true, pines: true}
};
let S = null;

export const Battle = {
  get active() { return !!S; },
  get _S() { return S; },
  start(opts) {
    const b = createBattle({player: opts.team, enemy: opts.enemy, kind: opts.kind, bag: opts.bag, enemyBag: opts.enemyBag || {}, trainer: opts.trainer || '', weather: opts.weather || null, ai: opts.ai || null, xpMult: opts.xpMult || 1, catchMult: opts.catchMult || 1, foeHeals: opts.foeHeals || 1, seed: (Math.random() * 1e9) | 0});
    S = {b, opts, t: 0, tweens: [], parts: [], menu: null, sel: 0, msg: {text: '', shown: 0, res: null, wait: false}, fade: 1, shake: 0, white: 0, orb: null, evo: null,
      vis: [vis(b.sides[0].team[b.sides[0].active]), vis(b.sides[1].team[0])], disp: [null, null]};
    S.disp = [dispOf(S.vis[0].mon), dispOf(S.vis[1].mon)];
    S.vis[0].dx = -1; S.vis[1].dx = 1; S.vis[0].hidden = true;
    document.body.classList.add('inbattle');
    buildPanel(el.foe, false); buildPanel(el.you, true);
    el.foe.classList.remove('on'); el.you.classList.remove('on');
    return new Promise(res => { S.done = res; run().catch(e => { console.error(e); finish({result: 'ran'}); }); });
  },
  update(dt) { if (S) update(dt); },
  render(ctx, cw, ch, dpr, t, dusk) { if (S) render(ctx, cw, ch, dpr, t, dusk); },
  key(a) { if (S) key(a); }
};

const vis = mon => ({mon, dx: 0, dy: 0, s: 1, alpha: 1, flash: 0, hidden: false, squash: 0});
const dispOf = mon => ({hp: mon.hp, level: mon.level, xp: mon.xp, status: mon.status ? mon.status.id : null, carry: 0});
const wait = sec => tween(sec, () => {});
function tween(dur, fn, ease = x => x) { return new Promise(res => S.tweens.push({t: 0, dur, fn, ease, res})); }
const outBack = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const inOut = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;

// ---------- layout ----------
function layout(W, H) {
  const portrait = H > W * 1.1, base = Math.min(W, H);
  if (portrait) return {portrait, foe: {x: W * .68, y: H * .33, s: W / 260}, you: {x: W * .32, y: H * .56, s: W / 205}, horizon: H * .22};
  if (H < 520) return {portrait, foe: {x: W * .7, y: H * .33, s: H / 235}, you: {x: W * .3, y: H * .6, s: H / 205}, horizon: H * .2};
  return {portrait, foe: {x: W * .7, y: H * .43, s: base / 270}, you: {x: W * .3, y: H * .7, s: base / 215}, horizon: H * .3};
}

// ---------- panels ----------
function buildPanel(p, mine) {
  p.innerHTML = '';
  const top = document.createElement('div'); top.className = 'bt';
  const nm = document.createElement('b'); const lv = document.createElement('span'); lv.className = 'blv'; top.append(nm, lv);
  const chips = document.createElement('div'); chips.className = 'bchips';
  const hp = document.createElement('div'); hp.className = 'bhp';
  const lab = document.createElement('span'); lab.textContent = 'HP';
  const bar = document.createElement('div'); bar.className = 'bbar'; const fill = document.createElement('i'); bar.appendChild(fill);
  hp.append(lab, bar);
  let nums = null, xp = null;
  if (mine) { nums = document.createElement('span'); nums.className = 'bnum'; hp.appendChild(nums); xp = document.createElement('div'); xp.className = 'bxp'; xp.appendChild(document.createElement('i')); }
  p.append(top, chips, hp); if (xp) p.appendChild(xp);
  p._r = {nm, lv, chips, fill, nums, xp, key: ''};
}
function syncPanel(p, si) {
  const v = S.vis[si], d = S.disp[si], m = v.mon, r = p._r, sp = SPECIES[m.species];
  r.nm.textContent = si === 1 ? label(S.b, 1, m) : m.name; r.lv.textContent = 'Lv ' + d.level;
  const key = sp.type + (d.status || '') + (m.glow ? 'g' : '') + (m.held || '');
  if (r.key !== key) {
    r.key = key; r.chips.innerHTML = '';
    const c = document.createElement('span'); c.className = 'chip ' + sp.type; c.textContent = TYPE_NAMES[sp.type]; r.chips.appendChild(c);
    if (m.glow) { const gl = document.createElement('span'); gl.className = 'chip glowc'; gl.textContent = 'Glowing'; r.chips.appendChild(gl); }
    if (m.held && HELD[m.held]) { const hc = document.createElement('span'); hc.className = 'chip held'; hc.textContent = HELD[m.held].name; r.chips.appendChild(hc); }
    if (d.status) { const s = document.createElement('span'); s.className = 'chip st'; s.textContent = STATUS[d.status].name; r.chips.appendChild(s); }
  }
  const pct = Math.max(0, d.hp / m.stats.hp);
  r.fill.style.width = (pct * 100).toFixed(1) + '%'; r.fill.className = pct < .25 ? 'low' : pct < .5 ? 'mid' : '';
  if (r.nums) r.nums.textContent = Math.round(d.hp) + ' / ' + m.stats.hp;
  if (r.xp) r.xp.firstChild.style.width = Math.min(100, d.xp / xpToNext(d.level) * 100) + '%';
}

// ---------- messages + menus ----------
// Messages advance on a tap, or by themselves after `hold` seconds so battles keep moving.
function say(text, waitForKey = true, hold = .75) {
  if (!text) return Promise.resolve();
  clearMenu();
  S.msg = {text: t(text), shown: 0, res: null, wait: waitForKey, idle: 0, hold};
  return new Promise(res => { S.msg.res = res; });
}
function clearMenu() { S.menu = null; el.acts.innerHTML = ''; el.box.classList.remove('menu'); document.body.classList.remove('bmenu'); }
function menu(items, back) {
  S.menu = {items, back}; S.sel = Math.max(0, items.findIndex(i => !i.disabled));
  el.box.classList.add('menu'); document.body.classList.toggle('bmenu', items.length > 3);
  return new Promise(res => { S.menu.res = res; renderMenu(); });
}
function renderMenu() {
  const m = S.menu; el.acts.innerHTML = '';
  m.items.forEach((it, i) => {
    const b = document.createElement('button');
    b.className = 'ba' + (i === S.sel ? ' sel' : '') + (it.cls ? ' ' + it.cls : ''); b.disabled = !!it.disabled;
    const n = document.createElement('b'); n.textContent = it.label; b.appendChild(n);
    if (it.sub || it.type !== undefined) {
      // second line: type chip, strong/weak badge, then power and uses
      const s = document.createElement('small');
      if (it.type !== undefined) { const c = document.createElement('span'); c.className = 'chip ' + (it.type || 'none'); c.textContent = it.type ? TYPE_NAMES[it.type] : 'Plain'; s.appendChild(c); }
      if (it.badge) { const e = document.createElement('em'); e.className = 'eff ' + it.badge[0]; e.textContent = it.badge[1]; s.appendChild(e); }
      if (it.sub) it.sub.split(' \u00b7 ').forEach((part, k) => { if (k) s.appendChild(document.createTextNode(' \u00b7 ')); const g = document.createElement('span'); g.className = 'nw'; g.textContent = part; s.appendChild(g); });
      b.appendChild(s);
    }
    b.addEventListener('click', () => { if (!it.disabled) pick(i); });
    el.acts.appendChild(b);
  });
  if (m.back) { const b = document.createElement('button'); b.className = 'ba back'; b.textContent = 'Back'; b.addEventListener('click', () => pick(-1)); el.acts.appendChild(b); }
}
function pick(i) { const m = S.menu; if (!m) return; Sound.sfx(i < 0 ? 'back' : 'select'); const res = m.res; clearMenu(); res(i < 0 ? null : m.items[i].value); }
function key(a) {
  if (S.msg.res && S.msg.wait) {
    if (a === 'a' || a === 'b') { if (S.msg.shown < S.msg.text.length) S.msg.shown = S.msg.text.length; else { const r = S.msg.res; S.msg.res = null; r(); } }
    return;
  }
  const m = S.menu; if (!m) return;
  const n = m.items.length, cols = Math.max(1, getComputedStyle(el.acts).gridTemplateColumns.split(' ').length);
  const move = d => { let i = S.sel; for (let k = 0; k < n; k++) { i = (i + d + n) % n; if (!m.items[i].disabled) break; } S.sel = i; renderMenu(); Sound.sfx('move'); };
  if (a === 'left') move(-1); else if (a === 'right') move(1);
  else if (a === 'up') move(-cols); else if (a === 'down') move(cols);
  else if (a === 'a') pick(S.sel);
  else if (a === 'b' && m.back) pick(-1);
}
el.box.addEventListener('pointerdown', e => { if (S && S.msg.res && S.msg.wait && !e.target.closest('button')) key('a'); });

// ---------- main flow ----------
async function run() {
  const b = S.b, L0 = S.opts.kind === 'wild';
  await tween(.45, k => { S.fade = 1 - k; });
  await tween(.6, k => { S.vis[1].dx = 1 - k; }, inOut);
  el.foe.classList.add('on');
  if (S.opts.legend) { S.shake = 1.6; Sound.sfx('rumble'); Sound.sfx('roar'); sparkle(1, '200,240,255', 40); const li = S.opts.legendIntro || ['The ruins tremble...', `The legendary ${S.vis[1].mon.name} spreads its wings!`]; await say(li[0], true, 1.1); await say(li[1], true, 1.4); }
  else if (L0 && S.vis[1].mon.glow) { Sound.sfx('chime'); sparkle(1, '255,230,160', 30); await say(`A wild ${S.vis[1].mon.name} appeared... and it's glowing!`); }
  else if (L0) await say(`A wild ${S.vis[1].mon.name} appeared!`, true, 1.1);
  else { await say(`${b.trainer} wants to battle!`); await say(`${b.trainer} sends out ${S.vis[1].mon.name}!`); }
  if (b.weather && WEATHER[b.weather]) await say(WEATHER[b.weather].text, true, 1.3);
  await sendOut(0, S.vis[0].mon, true);
  if (L0 && S.opts.tip) S.opts.tip('catch');
  while (!b.over) {
    const act = b.pending === 'swap' ? await chooseSwap(true) : await chooseAction();
    if (!act) continue;
    const snap = new Map(); for (const sd of b.sides) for (const m of sd.team) snap.set(m, {hp: m.hp, status: m.status ? m.status.id : null});
    let ev;
    try { ev = step(b, act); } catch (e) { await say(e.message); continue; }
    await play(ev, snap);
  }
  await afterBattle();
}

async function chooseAction() {
  const b = S.b, me = S.vis[0].mon, la = legalActions(b);
  say(`What will ${me.name} do?`, false);
  while (true) {
    const top = await menu([
      {label: 'Fight', value: 'fight', cls: 'fight'}, {label: 'Bag', value: 'bag'},
      {label: 'Team', value: 'team', disabled: !b.sides[0].team.some((m, i) => i !== b.sides[0].active && m.hp > 0)},
      {label: 'Run', value: 'run', disabled: !la.canRun, sub: b.kind !== 'wild' ? 'Not in trainer battles' : la.rooted ? 'Rooted!' : ''}
    ], false);
    if (top === 'run') return {type: 'run'};
    if (top === 'fight') {
      if (la.struggle) return {type: 'move', idx: -1};
      if (S.opts.tip) S.opts.tip('types');
      const foe = b.sides[1].team[b.sides[1].active];
      const mv = await menu(me.moves.map((s, i) => {
        const m = MOVES[s.id], e = m.power ? effectiveness(m.type, typeOf(foe)) : 1;
        return {label: m.name, value: i, type: m.type, sub: moveTag(m) + ' · ' + s.uses + '/' + m.uses, disabled: s.uses <= 0,
          badge: !m.power ? null : e >= 2 ? ['strong', '\u25b2 Strong'] : e < 1 ? ['weak', '\u25bc Weak'] : null};
      }), true);
      if (mv != null) return {type: 'move', idx: mv};
    }
    if (top === 'bag') {
      const bag = b.sides[0].bag, items = [];
      const it = (id, ok, sub) => items.push({label: BATTLE_ITEMS[id].name, value: id, sub: '×' + (bag[id] || 0) + (sub ? ' · ' + sub : ''), disabled: !(bag[id] > 0) || !ok});
      it('berry', me.hp < me.stats.hp, 'heal 20');
      if (bag.super_berry > 0) it('super_berry', me.hp < me.stats.hp, 'heal 60');
      if (bag.golden_berry > 0) it('golden_berry', me.hp < me.stats.hp, 'full heal');
      it('tonic', !!me.status, 'cure status');
      if (b.kind === 'wild') { it('orb', true, 'catch'); if (bag.rare_orb > 0) it('rare_orb', true, 'catch x1.5'); if (bag.star_orb > 0) it('star_orb', true, 'catch x2.5'); }
      const pickd = await menu(items, true);
      if (pickd && BATTLE_ITEMS[pickd].catchBonus) return {type: 'catch', orb: pickd};
      if (pickd) return {type: 'item', item: pickd};
    }
    if (top === 'team') { const sw = await chooseSwap(false); if (sw) return sw; }
    say(`What will ${me.name} do?`, false);
  }
}
async function chooseSwap(forced) {
  const b = S.b, la = legalActions(b), side = b.sides[0];
  if (forced) await say('Choose your next creature.', false);
  const pickd = await menu(side.team.map((m, i) => ({label: m.name + '  Lv ' + m.level, value: i, sub: m.hp <= 0 ? 'Fainted' : i === side.active ? 'In battle' : `HP ${m.hp}/${m.stats.hp}`, disabled: !la.swaps.includes(i)})), !forced);
  if (pickd == null) return null;
  return {type: 'swap', idx: pickd};
}

// ---------- event playback ----------
async function play(events, snap) {
  for (const e of events) {
    const si = e.side, v = si != null ? S.vis[si] : null, d = si != null ? S.disp[si] : null;
    switch (e.t) {
      case 'move': await say(describe(e), false); await wait(.1); await attackAnim(si, MOVES[e.move]); break;
      case 'damage': {
        const n = Math.max(1, e.hits || 1), from = d.hp;
        for (let k = 0; k < n; k++) {
          hit(si, e.crit && k === n - 1, n > 1 ? .7 : 1); Sound.sfx(e.crit || e.eff >= 2 ? 'super' : e.eff < 1 ? 'weak' : 'hit'); if (e.eff >= 2) S.shake = Math.max(S.shake, .6);
          const a = from + (e.hp - from) * k / n, z = from + (e.hp - from) * (k + 1) / n;
          await tween(n > 1 ? .16 : .32, q => { d.hp = a + (z - a) * q; }, inOut);
        }
        if (e.crit || e.eff !== 1 || e.hits) await say(describe(e), true, .65);
        break;
      }
      case 'held-quick': await say(describe(e), true, .7); break;
      case 'drain': case 'recoil': case 'held-heal': {
        if (e.t !== 'recoil') { sparkle(si, '150,230,120', 12); Sound.sfx('heal'); } else { hit(si, false, .5); Sound.sfx('weak'); }
        const from = d.hp; await tween(.28, k => { d.hp = from + (e.hp - from) * k; });
        await say(describe(e), true, .6); break;
      }
      case 'miss': case 'fail': case 'shock-skip': await say(describe(e)); break;
      case 'heal': case 'item': {
        if (e.t === 'item') await say(describe(e), false);
        sparkle(si, '140,230,140'); Sound.sfx('heal');
        if (e.hp != null) { const from = d.hp; await tween(.35, k => { d.hp = from + (e.hp - from) * k; }); }
        if (e.cured !== undefined) d.status = null;
        if (e.t === 'heal') await say(describe(e)); else await wait(.4);
        break;
      }
      case 'status': d.status = e.status; ring(si, e.status); Sound.sfx('status'); await say(describe(e)); break;
      case 'burn': { ring(si, 'burn'); hit(si, false, .5); Sound.sfx('weak'); const from = d.hp; await tween(.3, k => { d.hp = from + (e.hp - from) * k; }); await say(describe(e), true, .6); break; }
      case 'cured': d.status = null; await say(describe(e)); break;
      case 'endure': { sparkle(si, '255,150,180', 22); Sound.sfx('chime'); await say(describe(e), true, 1.1); break; }
      case 'faint': if (si === 0 && S.opts.tip) S.opts.tip('faint'); d.status = null; Sound.sfx('faint'); await tween(.45, k => { v.dy = k * 30; v.alpha = 1 - k; }); v.hidden = true; await say(describe(e)); break;
      case 'swap': {
        const mon = S.b.sides[si].team[e.idx];
        if (e.out) { if (si === 0) await say(`Come back, ${e.from}!`, false); await recall(si); }
        if (si === 0) await sendOut(0, mon, false, snap);
        else { S.vis[1] = vis(mon); S.vis[1].s = 0; const p = snap.get(mon); S.disp[1] = {...dispOf(mon), hp: p ? p.hp : mon.hp, status: p ? p.status : null}; await tween(.4, k => { S.vis[1].s = k; }, outBack); await say(describe(e)); }
        break;
      }
      case 'catch': await catchAnim(e); break;
      case 'run': await say(describe(e)); break;
      case 'xp-share': await say(describe(e)); break;
      case 'xp': {
        if (e.mon !== S.vis[0].mon) { await say(describe(e)); break; }
        await say(describe(e), false);
        const D = S.disp[0], need = xpToNext(D.level), to = Math.min(need, D.xp + e.amount), from = D.xp;
        D.carry = D.xp + e.amount - to;
        await tween(.4, k => { D.xp = from + (to - from) * k; });
        await wait(.12);
        break;
      }
      case 'levelup': {
        if (e.mon === S.vis[0].mon) {
          const D = S.disp[0]; D.level = e.level; D.xp = 0; sparkle(0, '255,230,140', 24); Sound.sfx('levelup');
          D.hp = Math.min(e.mon.stats.hp, D.hp + e.gains.hp);
          const to = Math.min(xpToNext(D.level), D.carry); D.carry -= to; await tween(.4, k => { D.xp = to * k; });
        }
        await say(describe(e), true, 1.3);
        break;
      }
      case 'learn': case 'learn-full': case 'evolve-ready': await say(describe(e), true, 1.4); break;
      case 'need-swap': break;
      case 'end': if (e.result === 'win') { Sound.stop(); Sound.sfx('victory'); } if (e.result === 'win') await say(S.b.kind === 'wild' ? 'You won the battle!' : `You defeated ${S.b.trainer}!`, true, 1.2); else if (e.result === 'lose') await say(describe(e)); break;
    }
  }
}

async function sendOut(si, mon, first, snap) {
  const v = vis(mon); v.s = 0; S.vis[si] = v;
  const p = snap && snap.get(mon);
  S.disp[si] = {...dispOf(mon), hp: p ? p.hp : mon.hp, status: p ? p.status : (mon.status ? mon.status.id : null)};
  burst(si, '255,248,232', 18); Sound.sfx('swap');
  await tween(.45, k => { v.s = k; }, outBack);
  (si === 0 ? el.you : el.foe).classList.add('on');
  await say(`Go, ${mon.name}!`, first);
  if (!first) await wait(.15);
}
async function recall(si) { const v = S.vis[si]; burst(si, '255,248,232', 12); await tween(.35, k => { v.s = 1 - k; v.flash = k; }); v.hidden = true; }

// ---------- effects ----------
function pos(si) { const L = S.L, p = si === 0 ? L.you : L.foe, v = S.vis[si]; return {x: p.x + v.dx * S.W * .6, y: p.y + v.dy, s: p.s * v.s, h: 50 * p.s}; }
function hit(si, crit, amt = 1) {
  const v = S.vis[si];
  tween(.4, k => { v.flash = (1 - k) * .9 * amt; v.dx = Math.sin(k * 30) * .015 * (1 - k) * amt; });
  if (crit) { S.white = .5; S.shake = 1; }
  const p = pos(si);
  for (let i = 0; i < 8 * amt; i++) { const a = Math.random() * Math.PI * 2; S.parts.push({x: p.x, y: p.y - p.h * .6, vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, life: 0, max: .35, kind: 'star', col: '255,248,232', size: 5}); }
}
function sparkle(si, col, n = 14) { const p = pos(si); for (let i = 0; i < n; i++) S.parts.push({x: p.x + (Math.random() - .5) * 70 * p.s, y: p.y - Math.random() * p.h * 1.2, vx: 0, vy: -40 - Math.random() * 40, life: 0, max: .9 + Math.random() * .4, kind: 'glow', col, size: 4}); }
function burst(si, col, n) { const p = pos(si); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; S.parts.push({x: p.x, y: p.y - p.h * .5, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, life: 0, max: .45, kind: 'glow', col, size: 5}); } }
function ring(si, status) {
  const col = {burn: '255,140,60', soak: '90,170,240', root: '110,200,80', shock: '255,216,74'}[status] || '255,248,232';
  const p = pos(si); for (let i = 0; i < 3; i++) S.parts.push({x: p.x, y: p.y - p.h * .4, vx: 0, vy: 0, life: -i * .12, max: .6, kind: 'ring', col, size: 30 * p.s});
}
async function attackAnim(si, mv) {
  const a = S.vis[si], from = pos(si), to = pos(1 - si), dir = si === 0 ? 1 : -1;
  if (mv.heal) { sparkle(si, '140,230,140', 20); await wait(.5); return; }
  await tween(.14, k => { a.dx = dir * .04 * k; });
  tween(.18, k => { a.dx = dir * .04 * (1 - k); });
  const col = TYPE_COL[mv.type] || '255,248,232';
  if (!mv.power) {
    if (mv.boost) { const tg = mv.boost.who === 'self' ? si : 1 - si; if (mv.boost.n > 0) sparkle(tg, col, 16); else ring(tg); await wait(.35); return; }
    ring(1 - si, mv.status); await wait(.35); return;
  }
  if (mv.type === 'stone') {
    for (let i = 0; i < 7; i++) S.parts.push({x: to.x + (Math.random() - .5) * 70, y: to.y - 220 - Math.random() * 60, vx: 0, vy: 420 + Math.random() * 120, life: -i * .03, max: .42, kind: 'rock', col, size: 6 + Math.random() * 6, rot: Math.random() * 6});
    await wait(.4); S.shake = Math.max(S.shake, .5); return;
  }
  if (mv.type === 'gale') {
    for (let i = 0; i < 10; i++) { const sx = from.x + dir * 30, sy = from.y - from.h * .6, ex = to.x + (Math.random() - .5) * 40, ey = to.y - to.h * (.3 + Math.random() * .5); S.parts.push({x: sx, y: sy, sx, sy, ex, ey, arc: (i % 2 ? 1 : -1) * 50, life: -i * .03, max: .36, kind: 'shot', type: 'gale', col, size: 10, rot: 0}); }
    await wait(.38); return;
  }
  if (mv.type === 'spark') { S.bolt = {x: to.x, y: to.y - to.h * .5, t: 0}; await wait(.35); S.bolt = null; return; }
  if (!mv.type) { await tween(.16, k => { a.dx = dir * .12 * Math.sin(k * Math.PI); }); return; }
  const n = mv.type === 'bloom' ? 8 : 12;
  for (let i = 0; i < n; i++) {
    const delay = i * .025, sx = from.x + dir * 30, sy = from.y - from.h * .6, ex = to.x + (Math.random() - .5) * 30, ey = to.y - to.h * .5 + (Math.random() - .5) * 30;
    S.parts.push({x: sx, y: sy, sx, sy, ex, ey, arc: mv.type === 'tide' ? 60 : 20, life: -delay, max: .38, kind: 'shot', type: mv.type, col, size: mv.type === 'ember' ? 7 : 5, rot: Math.random() * 6});
  }
  await wait(.42);
  for (let i = 0; i < 10; i++) { const ang = Math.random() * Math.PI * 2; S.parts.push({x: to.x, y: to.y - to.h * .5, vx: Math.cos(ang) * 120, vy: Math.sin(ang) * 120 - 40, life: 0, max: .4, kind: 'glow', col, size: 4}); }
}
async function catchAnim(e) {
  const f = pos(1), y0 = pos(0), v = S.vis[1];
  await say(`You threw a ${BATTLE_ITEMS[e.orb].name}!`, false);
  Sound.sfx('throw');
  const orb = S.orb = {x: y0.x, y: y0.y - 60, rot: 0, rare: e.orb === 'rare_orb', star: e.orb === 'star_orb', glow: 0};
  const sx = orb.x, sy = orb.y, ex = f.x, ey = f.y - f.h * .55;
  await tween(.6, k => { orb.x = sx + (ex - sx) * k; orb.y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * 120; orb.rot = k * 12; });
  orb.glow = 1; burst(1, '255,240,180', 14);
  await tween(.3, k => { v.flash = k; v.s = 1 - k; });
  v.hidden = true;
  await tween(.3, k => { orb.y = ey + (f.y - 10 - ey) * k; orb.glow = 1 - k; }, x => x * x);
  for (let w = 0; w < e.wobbles; w++) { await wait(.35); Sound.sfx('wobble'); await tween(.4, k => { orb.rot = Math.sin(k * Math.PI * 2) * .5; }); }
  await wait(.3);
  if (e.success) {
    Sound.stop(); Sound.sfx('caught');
    for (let i = 0; i < 3; i++) S.parts.push({x: orb.x + (i - 1) * 20, y: orb.y - 20, vx: (i - 1) * 40, vy: -120, life: 0, max: .9, kind: 'star', col: '255,216,74', size: 9});
    await say(describe(e));
  } else {
    S.orb = null; v.hidden = false; burst(1, '255,248,232', 14);
    await tween(.35, k => { v.s = k; v.flash = 1 - k; }, outBack);
    await say(describe(e));
  }
}

// ---------- after the battle ----------
async function afterBattle() {
  const b = S.b, team = b.sides[0].team;
  if (b.result === 'caught') {
    if (S.opts.nick) {
      say(`Give ${b.caught.name} a nickname?`, false);
      const c = await menu([{label: 'Yes', value: 1}, {label: 'No thanks', value: 0}], false);
      if (c === 1) b.caught.name = await S.opts.nick(b.caught.name);
    }
    const text = S.opts.onCaught ? S.opts.onCaught(b.caught) : '';
    await say(text);
  }
  if (b.result === 'win' || b.result === 'caught' || b.result === 'ran') {
    for (const m of team) if (m.canEvolve && m.hp > 0) await evolveSeq(m);
    for (const m of team) for (const mv of [...m.pendingLearn]) await learnPrompt(m, mv);
  }
  if (b.result === 'lose') await say(S.opts.safe ? 'Your team is worn out.' : 'You hurry back home...');
  S.orb = null;
  await tween(.45, k => { S.fade = k; });
  finish({result: b.result, caught: b.caught});
}
function finish(out) {
  el.foe.classList.remove('on'); el.you.classList.remove('on'); clearMenu(); el.msg.textContent = '';
  document.body.classList.remove('inbattle');
  const done = S.done; S = null; done(out);
}
async function evolveSeq(m) {
  const oldSp = m.species, newSp = SPECIES[oldSp].evolve.to, oldName = m.name;
  S.vis[1].hidden = true; el.foe.classList.remove('on'); el.you.classList.remove('on');
  S.vis[0] = vis(m); S.vis[0].hidden = true;
  S.evo = {oldSp, newSp, t: 0, phase: 0};
  await say(`What? ${oldName} is evolving!`);
  Sound.sfx('evolve'); setTimeout(() => Sound.sfx('evolve'), 1300);
  await tween(3.2, k => { S.evo.t = k; });
  const res = evolve(m); S.white = 1; if (S.opts.onEvolve) S.opts.onEvolve(m.species); Sound.sfx('levelup');
  S.evo.done = true; sparkle(0, '255,230,140', 30);
  await say(`${oldName} evolved into ${SPECIES[newSp].name}!`);
  if (res && res.learned) { Sound.sfx('levelup'); await say(`${m.name} learned its signature move, ${MOVES[res.learned].name}!`, true, 1.6); }
  S.evo = null; S.vis[0] = vis(m); S.disp[0] = dispOf(m);
}
async function learnPrompt(m, mv) {
  await say(`${m.name} wants to learn ${MOVES[mv].name}. Forget a move to make room?`);
  const items = m.moves.map((s, i) => ({label: 'Forget ' + MOVES[s.id].name, value: i})); items.push({label: `Don't learn ${MOVES[mv].name}`, value: -1});
  const c = await menu(items, false);
  if (c >= 0) { const old = MOVES[m.moves[c].id].name; learnMove(m, mv, c); await say(`${m.name} forgot ${old} and learned ${MOVES[mv].name}!`); }
  else { m.pendingLearn = m.pendingLearn.filter(x => x !== mv); await say(`${m.name} did not learn ${MOVES[mv].name}.`); }
}

// ---------- update + render ----------
function update(dt) {
  S.t += dt;
  for (let i = S.tweens.length - 1; i >= 0; i--) {
    const tw = S.tweens[i]; tw.t += dt;
    const k = Math.min(1, tw.t / tw.dur); tw.fn(tw.ease(k));
    if (k >= 1) { S.tweens.splice(i, 1); tw.res(); }
  }
  const m = S.msg;
  if (m.text && m.shown < m.text.length) { const b0 = Math.floor(m.shown); m.shown = Math.min(m.text.length, m.shown + dt * (Sound.settings.fastText ? 160 : 80)); if (Math.floor(m.shown) > b0) Sound.blip(); el.msg.textContent = m.text.slice(0, Math.floor(m.shown)); }
  else if (m.text) {
    el.msg.textContent = m.text;
    if (m.res) { m.idle += dt; if (!m.wait || m.idle > m.hold) { const r = m.res; m.res = null; r(); } }
  }
  el.box.classList.toggle('waiting', !!(m.res && m.wait && m.shown >= m.text.length));
  for (let i = S.parts.length - 1; i >= 0; i--) {
    const p = S.parts[i]; p.life += dt;
    if (p.life > p.max) { S.parts.splice(i, 1); continue; }
    if (p.life < 0) continue;
    if (p.kind === 'shot') { const k = p.life / p.max; p.x = p.sx + (p.ex - p.sx) * k; p.y = p.sy + (p.ey - p.sy) * k - Math.sin(k * Math.PI) * p.arc; p.rot += dt * 10; }
    else { p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.kind === 'star') p.vy += 300 * dt; }
  }
  S.white = Math.max(0, S.white - dt * 2.5); S.shake = Math.max(0, S.shake - dt * 4);
  if (S.bolt) S.bolt.t += dt;
  syncPanel(el.foe, 1); syncPanel(el.you, 0);
}

function render(ctx, cw, ch, dpr, t, dusk) {
  const W = cw / dpr, H = ch / dpr; S.W = W; S.H = H;
  const L = S.L = layout(W, H);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over';
  const sh = S.shake * 6; if (sh) ctx.translate((Math.random() - .5) * sh, (Math.random() - .5) * sh);
  drawBackdrop(ctx, W, H, L, t, dusk, BG[S.opts.scene] || BG.meadow);
  // creatures
  if (S.evo) {
    const e = S.evo, p = L.you, x = W / 2, y = L.portrait ? H * .45 : H * .62, s = p.s * 1.15;
    const freq = 2 + e.t * 14, showNew = e.done || Math.sin(e.t * freq * 6) > 0;
    glow(ctx, x, y - 40 * s, 140 * s, .35 + e.t * .4, '255,236,180');
    drawCreature(ctx, showNew ? e.newSp : e.oldSp, x, y, s, t, {flip: true, flash: e.done ? 0 : .92});
  } else {
    for (const si of [1, 0]) {
      const v = S.vis[si]; if (v.hidden || v.s <= 0) continue;
      const p = si === 0 ? L.you : L.foe;
      drawCreature(ctx, v.mon.species, p.x + v.dx * W * .6, p.y + v.dy, p.s * v.s * (si === 1 && S.opts.legend ? .62 : 1), t + si * 1.7, {flip: si === 0, flash: v.flash, alpha: v.alpha, sleep: false, glow: v.mon.glow});
    }
  }
  if (S.orb) {
    const o = S.orb; ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
    ell(ctx, 0, 14, 10, 3, 'rgba(20,40,20,.25)');
    circ(ctx, 0, 0, 11, '#fff8e8'); ctx.fillStyle = o.star ? '#2b3a6e' : o.rare ? '#9b7be0' : '#f2b33c'; ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#2b2a24'; ctx.fillRect(-11, -1.5, 22, 3); circ(ctx, 0, 0, 4, '#2b2a24'); circ(ctx, 0, 0, 2.4, '#fff8e8'); circ(ctx, -4, -5, 2.4, 'rgba(255,255,255,.6)');
    ctx.restore();
    if (o.glow) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, o.x, o.y, 60, o.glow * .6, '255,236,170'); ctx.globalCompositeOperation = 'source-over'; }
  }
  if (S.bolt) {
    const b = S.bolt; ctx.strokeStyle = `rgba(255,236,120,${1 - b.t * 2})`; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath();
    let x = b.x + 30, y = -10; ctx.moveTo(x, y);
    while (y < b.y) { y += 26; x = b.x + (Math.random() - .5) * 40; ctx.lineTo(x, Math.min(y, b.y)); }
    ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, b.x, b.y, 90, .5, '255,236,120'); ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const p of S.parts) {
    if (p.life < 0) continue;
    const a = 1 - p.life / p.max;
    if (p.kind === 'ring') { ctx.strokeStyle = `rgba(${p.col},${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * (1.4 - a), p.size * .5 * (1.4 - a), 0, 0, Math.PI * 2); ctx.stroke(); }
    else if (p.kind === 'shot' && p.type === 'bloom') { ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ell(ctx, 0, 0, 7, 3.5, '#6fbf4f'); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; }
    else if (p.kind === 'rock') { ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.life * 6); ell(ctx, 0, 0, p.size, p.size * .8, '#9a7b55'); ell(ctx, -p.size * .3, -p.size * .3, p.size * .4, p.size * .3, '#c9a77a'); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; }
    else if (p.kind === 'shot' && p.type === 'gale') { ctx.strokeStyle = `rgba(${p.col},${a * .9})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 1.3); ctx.stroke(); }
    else if (p.kind === 'shot' && p.type === 'tide') { circ(ctx, p.x, p.y, p.size, `rgba(${p.col},.9)`); circ(ctx, p.x - 1.5, p.y - 1.5, p.size * .4, 'rgba(255,255,255,.8)'); }
    else { glow(ctx, p.x, p.y, p.size * 2.5, a * .9, p.col); circ(ctx, p.x, p.y, p.size * .45 * a + .5, `rgba(255,255,240,${a})`); }
  }
  ctx.globalCompositeOperation = 'source-over';
  drawWeather(ctx, W, H, t, BG[S.opts.scene] || BG.meadow);
  const sun = ctx.createRadialGradient(W * .1, -H * .05, 0, W * .1, -H * .05, Math.max(W, H) * .7);
  sun.addColorStop(0, `rgba(255,210,140,${.35 * (1 - dusk * .6)})`); sun.addColorStop(1, 'rgba(255,210,140,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H);
  if (dusk > .05) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${Math.round(255 - 110 * dusk)},${Math.round(255 - 120 * dusk)},${Math.round(255 - 60 * dusk)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .62);
  vg.addColorStop(0, 'rgba(30,20,10,0)'); vg.addColorStop(1, 'rgba(30,20,10,.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (S.white > 0) { ctx.fillStyle = `rgba(255,255,255,${S.white})`; ctx.fillRect(0, 0, W, H); }
  if (S.fade > 0) { ctx.fillStyle = `rgba(22,36,27,${S.fade})`; ctx.fillRect(0, 0, W, H); }
}
function drawBackdrop(ctx, W, H, L, t, dusk, B) {
  const sky = ctx.createLinearGradient(0, 0, 0, L.horizon);
  sky.addColorStop(0, mix(B.sky[0][0], B.sky[1][0], dusk)); sky.addColorStop(1, mix(B.sky[0][1], B.sky[1][1], dusk));
  ctx.fillStyle = sky; ctx.fillRect(-10, -10, W + 20, L.horizon + 12);
  if (B.sea) {
    const sg = ctx.createLinearGradient(0, L.horizon - 30, 0, L.horizon + 8); sg.addColorStop(0, mix('#5cc0d6', '#3a5a8a', dusk)); sg.addColorStop(1, mix('#2a86b8', '#23406a', dusk));
    ctx.fillStyle = sg; ctx.fillRect(-10, L.horizon - 30, W + 20, 40);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const x = ((i * 137 + t * 14) % (W + 80)) - 40, y = L.horizon - 22 + (i % 3) * 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(-10, L.horizon + 6);
    for (let x = -10; x <= W + 20; x += 16) ctx.lineTo(x, L.horizon + 2 + Math.sin(x * .05 + t * 2) * 3); ctx.lineTo(W + 20, L.horizon + 10); ctx.lineTo(-10, L.horizon + 10); ctx.closePath(); ctx.fill();
  } else {
    for (const [k, col, amp] of [[0, B.hills[0], 18], [1, B.hills[1], 12]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-10, L.horizon + 6);
      for (let x = -10; x <= W + 20; x += 20) ctx.lineTo(x, L.horizon - amp * (B.snow ? 2.2 : 1) - Math.sin(x * .012 + k * 2) * amp * (B.snow ? 1.6 : .8) + k * 10);
      ctx.lineTo(W + 20, L.horizon + 6); ctx.closePath(); ctx.fill();
    }
    if (B.earth) { const ex = W * .78, ey = L.horizon * .35, er = Math.min(W, H) * .07; circ(ctx, ex, ey, er, '#3a87c2'); ctx.fillStyle = '#6fbf4f'; ctx.beginPath(); ctx.ellipse(ex - er * .3, ey - er * .2, er * .35, er * .25, .4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(ex + er * .35, ey + er * .3, er * .25, er * .18, -.3, 0, Math.PI * 2); ctx.fill(); circ(ctx, ex - er * .35, ey - er * .4, er * .2, 'rgba(255,255,255,.6)'); }
    if (B.stars) for (let i = 0; i < 40; i++) circ(ctx, (i * 131.7) % W, (i * 47.3) % (L.horizon * .8), 1 + (i % 3) * .5, `rgba(255,248,220,${.5 + .4 * Math.sin(t * 2 + i)})`);
    if (B.columns) for (let x = 30; x < W; x += 110) { ctx.fillStyle = 'rgba(232,223,200,.85)'; ctx.fillRect(x - 12, L.horizon - 150, 24, 156); ctx.fillStyle = '#f2c94c'; ctx.fillRect(x - 17, L.horizon - 158, 34, 9); ctx.fillRect(x - 16, L.horizon - 4, 32, 6); ctx.fillStyle = 'rgba(255,190,100,.25)'; ctx.fillRect(x - 12, L.horizon - 150, 6, 156); }
    if (!B.columns) for (let x = 10; x < W; x += 34) {
      const y = L.horizon + 4 + Math.sin(x) * 3, r = 16 + (x * 7 % 9);
      if (B.pines) { ctx.fillStyle = B.bush[0]; ctx.beginPath(); ctx.moveTo(x - r * .7, y); ctx.lineTo(x, y - r * 2.4); ctx.lineTo(x + r * .7, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f4f8fa'; ctx.beginPath(); ctx.moveTo(x - r * .3, y - r * 1.5); ctx.lineTo(x, y - r * 2.4); ctx.lineTo(x + r * .3, y - r * 1.5); ctx.closePath(); ctx.fill(); }
      else { circ(ctx, x, y - 10, r, B.bush[0]); circ(ctx, x - 4, y - 14, r * .55, B.bush[1]); }
    }
  }
  const gr = ctx.createLinearGradient(0, L.horizon, 0, H); gr.addColorStop(0, B.ground[0]); gr.addColorStop(1, B.ground[1]);
  ctx.fillStyle = gr; ctx.fillRect(-10, L.horizon + 4, W + 20, H);
  if (B.craters) for (let i = 0; i < 9; i++) { const x = (i * 173.3) % W, y = L.horizon + 24 + ((i * 61.7) % (H - L.horizon - 30)), r = 10 + (i % 4) * 6; ell(ctx, x, y, r * 1.6, r * .5, 'rgba(60,62,80,.35)'); ell(ctx, x + 2, y - 2, r * 1.3, r * .35, 'rgba(255,255,255,.18)'); }
  if (B.blade) {
    ctx.strokeStyle = B.blade; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const x = (i * 97.3) % W, y = L.horizon + 20 + ((i * 53.7) % (H - L.horizon)); ctx.beginPath(); ctx.moveTo(x - 3, y - 5); ctx.lineTo(x, y); ctx.lineTo(x + 3, y - 6); ctx.stroke(); }
  }
  if (B.crystals) for (let i = 0; i < 14; i++) { const x = (i * 113.7) % W, y = L.horizon - 6 + (i % 3) * 4, h = 14 + (i % 4) * 8; ctx.fillStyle = i % 2 ? 'rgba(159,227,216,.8)' : 'rgba(185,163,240,.8)'; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x, y - h); ctx.lineTo(x + 5, y); ctx.closePath(); ctx.fill(); }
  if (B.shells) for (let i = 0; i < 26; i++) { const x = (i * 97.3) % W, y = L.horizon + 20 + ((i * 53.7) % (H - L.horizon)); ell(ctx, x, y, 3, 2, i % 3 ? '#d9bf88' : '#f4a6b0'); }
  if (B.flowers) for (let i = 0; i < 40; i++) { const x = (i * 71.3) % W, y = L.horizon + 18 + ((i * 41.7) % (H - L.horizon)); circ(ctx, x, y, 2.6, ['#fff6e0', '#f49ac1', '#ffd84a', '#b9a3f0'][i % 4]); }
  for (const [p, rx] of [[L.foe, 86], [L.you, 104]]) {
    ell(ctx, p.x, p.y + 4 * p.s, rx * p.s, 22 * p.s, B.pad[0]); ell(ctx, p.x, p.y, rx * p.s, 20 * p.s, B.pad[1]); ell(ctx, p.x - 10 * p.s, p.y - 4 * p.s, rx * .7 * p.s, 11 * p.s, 'rgba(255,255,220,.18)');
  }
  if (B.mist) for (let i = 0; i < 5; i++) { const x = ((i * 233 + t * 10) % (W + 300)) - 150, y = L.horizon + 10 + i * (H - L.horizon) * .17; const g = ctx.createRadialGradient(x, y, 0, x, y, 160); g.addColorStop(0, 'rgba(230,240,225,.22)'); g.addColorStop(1, 'rgba(230,240,225,0)'); ctx.fillStyle = g; ctx.fillRect(x - 160, y - 160, 320, 320); }
}
function drawWeather(ctx, W, H, t, B) {
  const w = S.b && S.b.weather;
  if (w === 'rain') {
    ctx.fillStyle = 'rgba(40,60,90,.18)'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(210,230,255,.55)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 90; i++) { const x = ((i * 73.7 + t * 120) % (W + 60)) - 30, y = (i * 47.3 + t * 700) % (H + 40) - 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16); ctx.stroke(); }
  } else if (w === 'sun') {
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, W * .12, H * .02, Math.max(W, H) * .55, .32, '255,210,120'); ctx.globalCompositeOperation = 'source-over';
  } else if (w === 'wind') {
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const x = ((i * 157 + t * 520) % (W + 300)) - 150, y = 30 + (i * 61) % (H * .8), l = 40 + (i % 4) * 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y - 6, x + l, y); ctx.stroke(); }
  }
  if (w && WEATHER[w]) {
    const label = WEATHER[w].icon + ' ' + WEATHER[w].name; ctx.font = '900 14px Nunito, system-ui, sans-serif'; const tw = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(43,42,36,.72)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, 10, tw, 26, 13); ctx.fill();
    ctx.fillStyle = '#fff8e8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, W / 2, 24); ctx.textAlign = 'left';
  }
  if (B.snow) for (let i = 0; i < 50; i++) { const x = ((i * 89.3 + Math.sin(t + i) * 20 + t * 12) % W + W) % W, y = ((i * 57.1 + t * 40 * (.6 + (i % 5) * .1)) % H); circ(ctx, x, y, 1.4 + (i % 3) * .6, 'rgba(255,255,255,.85)'); }
  if (B.embers) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const p = ((t * .25 + i / 26) % 1), x = (i * 113.7) % W + Math.sin(t * 2 + i) * 12, y = H - p * H; glow(ctx, x, y, 6, (1 - p) * .8, '255,140,60'); } ctx.globalCompositeOperation = 'source-over'; }
}
function mix(a, b, k) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
}
