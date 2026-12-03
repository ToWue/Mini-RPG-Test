// Lumen Isle: game loop, input, player, NPCs, scripts, warps and rendering order.
import {T, G, DX, DY, OPP, rr, circ, ell, glow, saveGame, loadGame, freshState} from './core.js';
import {MAPS, SCRIPTS, ITEMS, PALS, TEXTS, TRAINERS, RIVAL_PICK, PRICES, TOWER} from './data.js';
import {SPECIES, MOVES as BMOVES, WEATHER, HELD} from './battle/data.js';
import {createMon} from './battle/engine.js';
import {Battle} from './battle-scene.js';
import {drawCreature, SPRITE_H} from './creatures.js';
import {Sound} from './audio.js';
import {TROPHIES, GRAND, trophyState} from './trophies.js';
import {makeGarden, updateGarden, gardenPos, GARDEN_LINES} from './garden.js';
import {TREASURES, pieceFlag, digFlag, mapDone, piecesOn, digsOn, DEX_GIFTS} from './treasure.js';
import {SPLITS, checkSplits, seedSplits, fmtClock, loadRecords} from './records.js';
import {newTid} from './trade.js';
import {FIELD, fsFlag, helperFor, shardCount, hasBonus, teamMax, SHARD_BONUS, SHARD_TOTAL} from './field.js';
const musicFor = map => map.def.music || (map.kind === 'indoor' ? 'indoor' : map.id);
let lastBump = 0;
import {getMap, buildStatic, tileWalkable, doorAt, resetPuzzles, holeAt} from './world.js';
import * as D from './draw.js';
import {UI, DIFF_NAME, DIFFS} from './ui.js';
import {Minimap, PARENT} from './minimap.js';
import {guidePoint} from './guide.js';
import {BadgeFx} from './badges.js';
import {Shop} from './shop.js';
import {checkAch, achList} from './achievements.js';
import {Creator, playerPal, LOOK} from './look.js';
import {t, registerTables, startDom, setLang, lang} from './i18n.js';
import {SHOP, LOG_HINTS, TIPS} from './data.js';
import {TYPE_NAMES, STAT_NAMES, STATUS, BATTLE_ITEMS} from './battle/data.js';
import {BADGES as BADGE_LIST} from './badges.js';
import {ACH} from './achievements.js';
// Language: data tables are swapped to German in place when that language is picked.
registerTables([ITEMS, SHOP, LOG_HINTS, TIPS, TEXTS, MAPS, TRAINERS, TOWER, SCRIPTS, SPECIES, BMOVES, HELD, WEATHER, TYPE_NAMES, STAT_NAMES, STATUS, BATTLE_ITEMS, BADGE_LIST, ACH, LOOK, FIELD, SHARD_BONUS, TROPHIES, [GRAND], GARDEN_LINES, TREASURES, SPLITS]);
startDom();

const wrap = document.getElementById('wrap'), cv = document.getElementById('cv');
G.cv = cv; G.ctx = cv.getContext('2d');
const P = {x: 0, y: 0, sx: 0, sy: 0, prog: 1, face: 'down', moving: false, phase: 0, steps: 0};
const F = {x: 0, y: 0, sx: 0, sy: 0, prog: 1, face: 'left', on: false};
let running = false, lastGoal = '';
G.P = P;
let held = [];
const DIRS = ['up', 'down', 'left', 'right'];

// ---------- sizing ----------
function resize() {
  G.dpr = Math.min(window.devicePixelRatio || 1, 2);
  G.cssW = wrap.clientWidth; G.cssH = wrap.clientHeight;
  cv.width = Math.round(G.cssW * G.dpr); cv.height = Math.round(G.cssH * G.dpr);
  let z = Math.sqrt(G.cssW * G.cssH / (T * T * 125));
  z = Math.min(Math.max(z, .6), 2.4);
  G.Z = z * G.dpr;
  const ns = Math.min(G.Z, 2.2);
  if (Math.abs(ns - G.S) > .01) { G.S = ns; if (G.map) buildStatic(G.map); }
}
const ro = new ResizeObserver(resize); ro.observe(wrap);
resize();

// ---------- state helpers ----------
// Every catchable wild species that is not an evolution (Henrik's creature log goal).
const EVOS = new Set(Object.values(SPECIES).filter(s => s.evolve).map(s => s.evolve.to));
const WILD = Object.keys(SPECIES).filter(k => SPECIES[k].catch > 0 && !EVOS.has(k) && !SPECIES[k].legend);
const BADGES = ['badge_bloom', 'badge_tide', 'badge_spark', 'badge_stone'];
const badgeCount = () => BADGES.filter(b => G.st && G.st.flags[b]).length;
const wildCaught = () => WILD.filter(s => G.st && G.st.caught && G.st.caught[s]).length;
const bees = () => ['bee1', 'bee2', 'bee3'].filter(b => G.st && G.st.flags[b]).length;
const isNight = () => G.dusk > .45, nightIdx = () => Math.floor((G.t || 0) / 150);
const flag = f => {
  if (f === 'caught_all') return wildCaught() === WILD.length;
  if (f === 'bees_all') return bees() === 3;
  if (f === 'badges_all') return badgeCount() === 4;
  if (f === 'shards_all') return shardCount(G.st) >= SHARD_TOTAL;
  if (f === 'night') return isNight();
  if (f === 'ghost_tonight') return G.ghostNight === nightIdx() && isNight();
  if (f === 'marla_home') return badgeCount() === 4 || !!(G.st && G.st.flags.beat_marla);
  if (f.startsWith('bag:')) { const [, id, n] = f.split(':'); return ((G.st && G.st.bag[id]) || 0) >= +n; }
  return !!(G.st && G.st.flags[f]);
};
const lead = () => G.st && G.st.team.find(m => m.hp > 0);
const fill = s => s.replace(/\{name\}/g, (G.st && G.st.name) || 'you').replace(/\{wildcaught\}/g, wildCaught()).replace(/\{wildtotal\}/g, WILD.length).replace(/\{bees\}/g, bees()).replace(/\{badges\}/g, badgeCount()).replace(/\{bag:(\w+)\}/g, (_, id) => (G.st && G.st.bag[id]) || 0)
  .replace(/\{trophies\}/g, () => trophyState(G.st).n).replace(/\{gardencount\}/g, () => Object.keys((G.st && G.st.caught) || {}).filter(k => SPECIES[k]).length).replace(/\{shards\}/g, () => shardCount(G.st));
function markSeen(sp) { G.st.seen = G.st.seen || {}; G.st.seen[sp] = true; }
function markCaught(sp) { markSeen(sp); G.st.caught = G.st.caught || {}; G.st.caught[sp] = true; }
function goalInfo() {
  const f = flag, A = (text, map, npc, x, y, short) => ({text, short: short || text, at: map ? {map, npc, x, y} : null});
  if (!f('has_starter')) return A("Visit Henrik in the teal-roofed house.", 'nicohouse', 'henrik');
  if (!f('nico_route')) return A('Find Nico by the village pond.', 'village', 'nico');
  if (!f('beat_nico')) return A('Meet Nico at the start of Mossy Route, east of the village.', 'route', 'nico2');
  const ARENAS = [['badge_bloom', 'Bloom Badge', 'Greenhouse Arena in Sunpetal Meadow, north of the village', 'greenhouse', 'fern'], ['badge_tide', 'Tide Badge', 'Tidepool Arena on Saltspray Shore, south of the village', 'tidepool', 'maris'],
    ['badge_spark', 'Spark Badge', 'Spark Works Arena in Mirewood Marsh, south of Mossy Route', 'sparkworks', 'volta'], ['badge_stone', 'Stone Badge', 'Cinder Forge Arena in Cinder Hollow, north of the Lighthouse Cliffs', 'forge', 'brann']];
  const next = ARENAS.find(a => !f(a[0]));
  if (next) {
    if (next[0] === 'badge_stone' && !f('beat_bram')) return A('Battle Bram the hiker on Mossy Route. He can clear the rockslide to the cliffs.', 'route', 'bram', null, null, 'Battle Bram on Mossy Route to clear the rockslide');
    return A(`Win the ${next[1]} at the ${next[2]} (${badgeCount()} of 4 badges).`, next[3], next[4], null, null, `Win the ${next[1]} at the ${MAPS[next[3]].name}`);
  }
  if (!f('beat_bram')) return A('Battle Bram the hiker on Mossy Route.', 'route', 'bram');
  if (!f('beat_nico2')) return A('Take the cleared cliff path at the east end of Mossy Route.', 'cliffs', 'nico3');
  if (!f('beat_tove')) return A('Enter the lighthouse at the end of the cliffs.', 'lighthouse', 'tove');
  if (!f('beat_marla')) return A('Climb the lighthouse stairs to Keeper Marla. Show her your four badges!', 'lighthouse', 'marla');
  if (!f('beat_nico_final')) return A('Nico is waiting for a final battle on Starfall Ridge, north of Sunpetal Meadow.', 'ridge', 'nico_r');
  if (f('beat_sol') && !f('aurorix_caught') && !f('aurorix_seen')) return A('Something huge stirs in the Skyhold Ruins, through the Aurora Gate on Starfall Ridge...', 'ruins', null, 15, 3, 'Go through the Aurora Gate to the Skyhold Ruins');
  if (!f('beat_sol')) return A('Challenge Sol in the Starfire Sanctum at the top of Starfall Ridge.', 'sanctum', 'sol', null, null, 'Challenge Sol in the Starfire Sanctum');
  if (!f('visit_deep')) return A('A cold wind rises from the old well in Driftwood Village. Climb down!', 'deep', null, 13, 1, 'Climb down the old well in the village');
  if (!f('visit_crystal')) return A('Find the glowing rift that leads deeper, into the Crystal Caverns.', 'crystal', null, 14, 1, 'Find the way down to the Crystal Caverns');
  if (!f('visit_moon')) return A('A beam of moonlight falls into the Crystal Caverns. Step into it!', 'moon', null, 14, 4, 'Follow the moonbeam in the Crystal Caverns');
  if (!f('beat_selene')) return A('Someone is watching the stars on the moon. Battle Stargazer Selene!', 'moon', 'selene', null, null, 'Battle Stargazer Selene on the moon');
  if (!f('abyssor_caught')) {
    if (!f('aurorix_caught')) return A('Catch Aurorix in the Skyhold Ruins. Only a true dragon tamer can wake the serpent of the underground lake.', 'ruins', null, 15, 3, 'Catch Aurorix in the Skyhold Ruins');
    if (!['riddle_k1', 'riddle_k2', 'riddle_k3'].every(k => f(k))) return A('Solve the three riddle stones around the underground lake in the Crystal Caverns.', 'crystal', null, ...[['riddle_k1', 6, 9], ['riddle_k2', 22, 9], ['riddle_k3', 14, 14]].find(r => !f(r[0])).slice(1), 'Solve the riddle stones by the underground lake');
    return A('Something enormous waits under the lake in the Crystal Caverns.', 'crystal', null, 14, 12, 'Face the serpent of the underground lake');
  }
  if (!f('log_reward')) return A(`Catch every kind of wild creature for Henrik (${wildCaught()} of ${WILD.length}).`);
  return A('Explore Lumen Isle and hunt for glowing creatures.');
}
const goal = () => goalInfo().text;
// ---------- quest guide: a tracker pill, a star over the next stop, and the same star on the maps ----------
const guide = {pt: null, key: '', t: 0};
const qEl = document.getElementById('quest');
function updateGuide(dt) {
  guide.t -= dt; if (guide.t > 0) return; guide.t = .25;
  const on = G.mode === 'play' && G.st && G.map && Sound.settings.guide !== false;
  if (!on) { guide.pt = null; guide.map = null; qEl.classList.remove('on'); return; }
  const info = goalInfo(), pt = guidePoint(G.map, info.at, flag, G.map.npcs.filter(npcVisible));
  guide.pt = pt; guide.map = info.at && info.at.map;
  const sub = !info.at ? 'Open the map with N to plan your route.' : !pt ? '' : pt.here ? 'It is in this area. Follow the star!' : `Next stop: ${pt.via}. Follow the star!`;
  const bonusOn = flag('log_quest') && !flag('log_reward') && info.at, bonus = bonusOn ? `\u2605 Bonus: creature log ${wildCaught()} of ${WILD.length}` : '';
  if (qEl.querySelector('#qBonus').textContent !== bonus) qEl.querySelector('#qBonus').textContent = bonus;
  const key = info.short + '|' + sub;
  if (key !== guide.key) {
    const fresh = guide.key && info.short !== guide.key.split('|')[0];
    guide.key = key; qEl.querySelector('#qTxt').textContent = info.short; qEl.querySelector('#qSub').textContent = sub;
    if (fresh) { qEl.classList.remove('pulse'); void qEl.offsetWidth; qEl.classList.add('pulse'); }
    if (fresh || !guide.shown) guide.bigT = 7;
  }
  guide.shown = true; guide.bigT = (guide.bigT || 0) - .25; qEl.classList.toggle('big', guide.bigT > 0);
  qEl.classList.add('on'); guide.rect = qEl.getBoundingClientRect();
}
document.addEventListener('langchange', () => { guide.key = null; lastGoal = ''; if (G.map) buildStatic(G.map); });
qEl.addEventListener('click', () => { if (canControl()) { held = []; Minimap.toggle(); } });
function drawGuide(ctx, cam, Z, cw, ch, t) {
  const pt = guide.pt;
  if (!pt || !canControl() && !P.moving) return;
  const wx = pt.x * T + T / 2, wy = pt.y * T - (pt.here ? 46 : 20);
  const near = Math.abs(pt.x - P.x) + Math.abs(pt.y - P.y) <= 1;
  if (near) return;
  let sx = (wx - cam.x) * Z, sy = (wy - cam.y) * Z;
  const m = 46 * G.dpr, ty0 = (pt.y * T + T / 2 - cam.y) * Z, inside = sx > m && sx < cw - m && ty0 > m * .5 && ty0 < ch - m;
  if (inside) sy = Math.max(sy, 26 * G.dpr);
  const sc = G.dpr * 1.15, bob = Math.sin(t * 4) * 5 * G.dpr;
  const star = (x, y, r) => { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); };
  ctx.save();
  if (inside) {
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, sy + bob, 34 * sc, .35 + .15 * Math.sin(t * 4), '255,216,74'); ctx.globalCompositeOperation = 'source-over';
    star(sx, sy + bob, 13 * sc); ctx.fillStyle = '#ffd84a'; ctx.fill(); ctx.lineWidth = 2.5 * sc; ctx.strokeStyle = '#2b2a24'; ctx.stroke();
    ctx.fillStyle = '#2b2a24'; ctx.beginPath(); ctx.moveTo(sx - 6 * sc, sy + bob + 17 * sc); ctx.lineTo(sx + 6 * sc, sy + bob + 17 * sc); ctx.lineTo(sx, sy + bob + 25 * sc); ctx.closePath(); ctx.fill();
  } else {
    const cx = cw / 2, cy = ch / 2, a = Math.atan2(sy - cy, sx - cx);
    const k = Math.min((cw / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (ch / 2 - m * 1.2) / Math.abs(Math.sin(a) || 1e-6));
    const ex = cx + Math.cos(a) * k, pulse = 1 + .08 * Math.sin(t * 5); let ey = cy + Math.sin(a) * k;
    const qr = guide.rect; if (qr && ex < (qr.right + 30) * G.dpr && ey < (qr.bottom + 34) * G.dpr) ey = (qr.bottom + 34) * G.dpr;
    ctx.translate(ex, ey);
    ctx.fillStyle = 'rgba(43,42,36,.82)'; ctx.beginPath(); ctx.arc(0, 0, 20 * sc * pulse, 0, Math.PI * 2); ctx.fill();
    star(0, 0, 10 * sc); ctx.fillStyle = '#ffd84a'; ctx.fill();
    ctx.rotate(a); ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#2b2a24'; ctx.lineWidth = 2.5 * sc; ctx.beginPath(); ctx.moveTo(36 * sc * pulse, 0); ctx.lineTo(19 * sc, -12 * sc); ctx.lineTo(19 * sc, 12 * sc); ctx.closePath(); ctx.stroke(); ctx.fill();
  }
  ctx.restore();
}
const npcVisible = n => (!n.show || flag(n.show)) && !(n.hide && flag(n.hide));
const liveItems = () => G.map.items.filter(i => !flag(i.flag));
const liveShards = () => G.map.shards.filter(s => !flag('shard_' + s.id));
const livePieces = () => piecesOn(flag, G.map.id);
const wanderHere = () => !!(G.night && !G.night.done && G.night.map === G.map.id && isNight());
const livePets = () => (G.map.def.pets || []).filter(p => G.st && p.sp !== G.st.starter && p.sp !== G.st.rival);
const canControl = () => G.mode === 'play' && !G.busy && !G.fade && !G.enc && !G.fish && !UI.dialogOpen && !UI.menuOpen && !Minimap.open;
const legendReady = l => l && !flag(l.flag) && (l.need || []).every(f => flag(f));
const legendHere = map => { const l = map.def.legend; return legendReady(l) && G.legendIn ? l : null; };
const legendWaiting = map => { const l = map.def.legend; return legendReady(l) && !G.legendIn ? l : null; };
// The dragon swoops in with a rumble and a screen shake the first time you come close on each visit.
async function legendAppear() {
  const lg0 = G.map.def.legend; G.camFocus = {x: lg0.x * T + T / 2, y: lg0.y * T - 20};
  G.busy = true; held = []; G.legendIn = {t: 0}; Sound.sfx('rumble'); G.shake = 1;
  await new Promise(r => setTimeout(r, 1300));
  Sound.sfx('roar'); G.shake = 1.8;
  const lg = G.map.def.legend, x = lg.x * T + T / 2, y = lg.y * T + T - 6;
  for (let k = 0; k < 26; k++) { const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 120; P_.push({k: 'dust', x: x + Math.cos(a) * 30, y, vx: Math.cos(a) * v, vy: -20 - Math.random() * 50, life: 0, max: .9}); }
  await new Promise(r => setTimeout(r, 900));
  G.legendIn = 'done'; G.busy = false;
  await runScript([{say: G.map.def.legend.appear || 'The ground shakes! A colossal dragon swoops down out of the clouds and lands among the ruins.', who: null}]);
  G.camFocus = null;
}
function occupied(x, y, self) {
  const lg = legendHere(G.map); if (lg && Math.abs(x - lg.x) <= 1 && y >= lg.y - 1 && y <= lg.y) return true;
  for (const n of G.map.npcs) if (n !== self && npcVisible(n) && n.x === x && n.y === y) return true;
  if (liveItems().some(i => i.x === x && i.y === y)) return true;
  if (liveShards().some(i => i.x === x && i.y === y)) return true;
  if (livePieces().some(i => i.x === x && i.y === y)) return true;
  if (wanderHere() && G.night.x === x && G.night.y === y) return true;
  if (livePets().some(p => p.x === x && p.y === y)) return true;
  if (G.map.boulders.some(b => b.x === x && b.y === y)) return true;
  return self !== P && G.mode === 'play' && P.x === x && P.y === y;
}
const canWalk = (x, y, self) => tileWalkable(G.map, x, y) && !occupied(x, y, self);
function save() {
  if (G.mode !== 'play' || !G.st) return false;
  Object.assign(G.st, {map: G.map.id, x: P.x, y: P.y, face: P.face});
  return saveGame(G.st);
}

// ---------- weather ----------
// Each area has a chance of its weather on any given day (one day = one dusk cycle), so it changes as time passes.
function weatherNow(map) {
  if (window.__weather !== undefined) return window.__weather;
  const w = map.kind === 'outdoor' && map.def.weather; if (!w) return null;
  const day = Math.floor((G.t || 0) / 150), seed = map.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9973;
  const h = Math.abs(Math.sin(day * 12.9898 + seed * 78.233) * 43758.5453) % 1;
  return h < w.chance ? w.kind : null;
}
function updateWeather(announce) {
  const w = weatherNow(G.map);
  if (w !== G.weather) {
    const was = G.weather; G.weather = w;
    if (announce && G.mode === 'play') UI.toast(w ? `${WEATHER[w].icon} ${w === 'rain' ? 'It started to rain.' : w === 'sun' ? 'The sun came out.' : 'The wind picked up.'}` : `The ${WEATHER[was].name.toLowerCase()} has stopped.`, 3200);
  }
  if (w && G.mode === 'play') tip('weather');
}
const tip = id => UI.tip(id);
const hearts = m => Math.min(5, Math.floor((m.friend || 0) / 51));
function befriend(m, n) {
  if (!m) return;
  m.friend = Math.max(0, Math.min(255, (m.friend == null ? 70 : m.friend) + n));
  if (m.friend >= 150) tip('friend');
}

// ---------- maps + transitions ----------
function enterMap(id, x, y, face) {
  if (G.map && G.map.id !== id) G.map.static = null;
  G.map = getMap(id); buildStatic(G.map); resetPuzzles(G.map);
  G.legendIn = null; G.shake = 0; G.camFocus = null; G.solMet = false;
  if (G.st) G.st.flags['visit_' + id] = true;
  if (G.map.def.braziers) for (const l of G.map.lanterns) l.litAt = null;
  if (G.st) { G.st.visited = G.st.visited || {}; G.st.visited[PARENT[id] || id] = true; }
  for (const n of G.map.npcs) if (n.aside && flag(n.aside.flag)) Object.assign(n, {x: n.aside.x, y: n.aside.y, sx: n.aside.x, sy: n.aside.y, prog: 1, moving: false});
  Object.assign(P, {x, y, sx: x, sy: y, prog: 1, moving: false, face: face || P.face, steps: 0});
  G.cam.init = false; G.particles.length = 0;
  placeFollower(); reveal();
  if (G.map.def.fog) tip('dungeon');
  if (G.map.def.hall) tip('hall');
  G.garden = G.map.def.garden && G.st ? makeGarden(G.map, G.st) : null; if (G.garden) tip('garden');
  for (const pet of (G.map.def.pets || [])) markSeen(pet.sp);
  G.weather = undefined; updateWeather(false);
  if (G.map.kind === 'outdoor') { if (G.lastOutdoor !== id) { UI.banner(G.map.name, 'Lumen Isle' + (G.weather ? ' \u00b7 ' + WEATHER[G.weather].icon + ' ' + WEATHER[G.weather].name : '')); Sound.sfx('chime'); } G.lastOutdoor = id; if (id !== 'village') tip('map'); else if (G.st && G.st.flags.got_berries) tip('shop'); }
  Sound.music(musicFor(G.map));
  save();
}
function go(id, x, y, face) { held = []; Sound.sfx('door'); G.fade = {phase: 'out', t: 0, fn: () => enterMap(id, x, y, face)}; }
// The true ending: after the second legendary is caught, the credits roll, then the bonus challenge opens.
async function finale() {
  G.st.flags.game_complete = true; save();
  await UI.say(null, 'Light above the sea, a dragon in the sky, a serpent in the deep... Every legend of Lumen Isle has found its trainer.', 'got');
  await new Promise(res => { G.fade = {phase: 'out', t: 0, hold: .6, done: res, white: true}; });
  Sound.music('credits'); await UI.credits(G.st.team, G.st.name, 'Every legend of Lumen Isle has found its trainer.'); Sound.music(musicFor(G.map));
  if (!G.st.flags.log_reward) { G.st.flags.log_quest = true; Sound.sfx('chime'); await UI.say(null, `Bonus challenge! Henrik wants a record of every wild creature on Lumen Isle. Catch all ${WILD.length} kinds to earn the Glow Charm. You have ${wildCaught()} so far.`, 'got'); tip('bonus'); }
}
function tryEnter(h) {
  if (h.need && !flag(h.need)) return runScript([{say: h.blocked, who: null}]);
  if (h.temple && !flag('sanctum_open')) return openTemple(h);
  return enterHouse(h);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
// The first visit to the Starfire Sanctum: the sun seal glows, the ground shakes and the great doors swing open in a flood of light.
async function openTemple(h) {
  held = [];
  await runScript([{say: 'Great bronze doors stand beneath a blazing stone sun. As you step closer, the sun seal begins to glow...', who: null}]);
  G.busy = true; G.camFocus = {x: h.door * T + T / 2, y: (h.y + h.h) * T - 130};
  await wait(700);
  Sound.sfx('rumble'); G.shake = 1.3; G.templeOpen = {t0: G.t};
  await wait(1000); Sound.sfx('evolve');
  await wait(1100);
  G.st.flags.sanctum_open = true; G.templeOpen = null;
  await wait(400);
  G.camFocus = null; G.busy = false; Sound.sfx('door');
  const e = MAPS[h.to].entry;
  G.fade = {phase: 'out', t: 0, white: true, hold: .25, fn: () => enterMap(h.to, e.x, e.y, e.face)};
}
function enterHouse(h) { const e = h.tx != null ? {x: h.tx, y: h.ty, face: h.face || 'down'} : MAPS[h.to].entry; go(h.to, e.x, e.y, e.face); }
// Wells, gates, moonbeams and rifts can be used from any side, not just the front.
const portalAt = (map, x, y) => map.houses.find(h => h.to && (h.well || h.portal || h.beam || h.cave) && x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
function updateFade(dt) {
  const f = G.fade; if (!f) return;
  f.t += dt;
  if (f.phase === 'out' && f.t >= .3) { if (f.fn) f.fn(); f.phase = 'hold'; f.t = 0; }
  else if (f.phase === 'hold' && f.t >= (f.hold || 0)) { f.phase = 'in'; f.t = 0; }
  else if (f.phase === 'in' && f.t >= .35) { G.fade = null; if (f.done) f.done(); }
}
const fadeAlpha = () => { const f = G.fade; if (!f) return 0; return f.phase === 'out' ? f.t / .3 : f.phase === 'hold' ? 1 : 1 - f.t / .35; };

// ---------- scripts ----------
async function exec(cmds, who) {
  for (const c of cmds) {
    if (typeof c === 'string') await UI.say(who, fill(c));
    else if (c.say) { if (c.got) Sound.sfx('item'); await UI.say(c.who !== undefined ? c.who : who, fill(c.say), c.got ? 'got' : ''); }
    else if (c.if) {
      const neg = c.if[0] === '!', f = neg ? c.if.slice(1) : c.if;
      if (await exec((neg ? !flag(f) : flag(f)) ? (c.then || []) : (c.else || []), who) === 'abort') return 'abort';
    } else if (c.set === 'ghost_tonight') { G.ghostNight = nightIdx(); }
    else if (c.dexgifts) { if (await dexGifts(who) === 'abort') return 'abort'; }
    else if (c.set) { G.st.flags[c.set] = true; const tp = {has_rod: 'fishing', quest_bees: 'quest', quest_glass: 'quest', badge_bloom: 'badge', badge_tide: 'badge', badge_spark: 'badge', badge_stone: 'badge'}[c.set]; if (tp) tip(tp); }
    else if (c.starter) {
      const m = createMon(c.starter, 5); m.friend = 120;
      G.st.team.push(m); G.st.starter = c.starter; G.st.rival = RIVAL_PICK[c.starter]; G.st.flags.has_starter = true; markCaught(c.starter); markSeen(G.st.rival);
      Sound.sfx('item'); await UI.say(null, `You chose ${m.name}! It nuzzles your hand.`, 'got');
      await nickname(m); tip('menu');
    } else if (c.battle) {
      UI.close();
      const out = await battleFlow(trainerOpts(c.battle));
      if (out.result !== 'win') return 'abort';
      const rw = Math.round((TRAINERS[c.battle].reward || 0) * (hasBonus(G.st, 'pouch') ? 1.25 : 1));
      if (rw) { G.st.shells = (G.st.shells || 0) + rw; await UI.say(null, `You got ${rw} shells for winning!`, 'got'); }
    }
    else if (c.give === 'shells') {
      G.st.shells = (G.st.shells || 0) + c.n;
      Sound.sfx('item'); await UI.say(null, `You found ${c.n} shells!`, 'got');
    } else if (c.heal) {
      healTeam(); UI.close(); Sound.sfx('heal'); await new Promise(res => { G.fade = {phase: 'out', t: 0, hold: .3, done: res, white: true}; });
      await UI.say(null, 'Your team is fully healed!', 'got');
    } else if (c.badge) {
      UI.close(); await BadgeFx.show(c.badge, G.st.flags, Sound);
    } else if (c.mimic) {
      UI.close();
      const out = await battleFlow(wildOpts({sp: c.mimic.sp, lv: c.mimic.lv}));
      if (out.result === 'lose' || out.result === 'ran') return 'abort';
    } else if (c.legend) {
      UI.close();
      const lg = G.map.def.legend, nm = SPECIES[lg.sp].name; markSeen(lg.sp); G.st.flags[lg.sp + '_seen'] = true;
      const opts = {...wildOpts({sp: lg.sp, lv: lg.lv, legend: true}), legend: true, legendIntro: lg.intro, ai: 'boss', enemyBag: {berry: 1}};
      opts.enemy[0].glow = false;
      const out = await battleFlow(opts);
      if (out.result === 'caught') {
        G.st.flags[lg.flag] = true; G.legendIn = null; await UI.say(null, `Everything falls silent. ${nm} is your partner now.`, 'got');
        if (lg.sp === 'abyssor' && !G.st.flags.game_complete) await finale();
      }
      else if (out.result === 'win') { G.legendIn = null; await UI.say(null, `${nm} vanishes in a swirl of light... It will return.`); }
      else if (out.result === 'ran') await UI.say(null, `${nm} watches you go. It will wait here.`);
      else return 'abort';
    } else if (c.tower) {
      await tower(who);
    } else if (c.shop) {
      await shop(who);
    } else if (c.box) {
      await storageBox(who);
    } else if (c.ending) {
      UI.close(); G.st.flags.light_on = true; save();
      await new Promise(res => { G.fade = {phase: 'out', t: 0, hold: .6, done: res, white: true}; });
      Sound.sfx('evolve'); await UI.say(null, 'The great lamp blazes back to life! Its beam sweeps across the whole island. Lumen Isle has its light again... but your adventure is not over yet.', 'got');
    } else if (c.take) {
      G.st.bag[c.take] = Math.max(0, (G.st.bag[c.take] || 0) - (c.n || 1));
    } else if (c.give) {
      const it = ITEMS[c.give], n = c.n || 1;
      G.st.bag[c.give] = (G.st.bag[c.give] || 0) + n;
      Sound.sfx('item'); await UI.say(null, `You got ${n} ${n > 1 ? it.plural : it.name}!`, 'got');
      if (it.held) tip('held');
    } else if (c.choice) {
      const i = await UI.choose(c.who !== undefined ? c.who : who, fill(c.choice), c.options.map(o => o.t));
      if (await exec(c.options[i].do || [], who) === 'abort') return 'abort';
    } else if (c.rest) { UI.close(); Sound.sfx('heal'); await new Promise(res => { G.fade = {phase: 'out', t: 0, hold: .7, fn: healTeam, done: res}; }); }
  }
}
async function nickname(m) {
  const i = await UI.choose(null, `Give ${m.name} a nickname?`, ['Yes', 'No']);
  if (i !== 0) return;
  UI.close();
  const n = await UI.ask(`Nickname for ${m.name}`, m.name);
  m.name = n;
  await UI.say(null, `${n} wiggles happily.`);
}
async function shop(who) {
  UI.close(); held = [];
  await Shop.show({who: who || 'Shop', st: G.st, badges: badgeCount(), sound: Sound});
}
// ---------- Lighthouse Challenge ----------
function towerOpts(streak) {
  const ace = (streak + 1) % 5 === 0, size = ace ? 4 : 3, lv = Math.min(50, 14 + Math.floor(streak * .75) + (ace ? 1 : 0)), r = () => Math.random();
  const picks = [...TOWER.pool].sort(() => r() - .5).slice(0, size);
  const enemy = picks.map(sp => { const m = createMon(sp, dlv(lv) - Math.floor(r() * 2)); if (ace || r() < .25) m.held = TOWER.held[Math.floor(r() * TOWER.held.length)]; return m; });
  const name = (ace ? 'Tower Ace ' : '') + TOWER.names[Math.floor(r() * TOWER.names.length)];
  return {...battleHooks, scene: 'beach', weather: null, safe: true, kind: ace ? 'boss' : 'trainer', trainer: name, team: G.st.team, bag: G.st.bag, enemyBag: ace ? {berry: 1} : {}, enemy};
}
async function tower(who) {
  if (!G.st.team.length) return;
  healTeam(); Sound.sfx('heal');
  await UI.say(who, 'Your team is fully healed. From here on, it is win after win. Good luck!');
  let streak = 0;
  while (true) {
    const opts = towerOpts(streak);
    await UI.say(who, `Battle ${streak + 1}: ${opts.trainer} steps up!`);
    UI.close();
    const out = await battleFlow(opts);
    if (out.result !== 'win') {
      const best = G.st.towerBest || 0;
      await UI.say(who, `Your run ends at ${streak} win${streak === 1 ? '' : 's'}. ` + (streak >= best && streak > 0 ? 'That is your best streak yet!' : `Your record is ${best}.`));
      break;
    }
    streak++;
    const shells = 60 + streak * 20; G.st.shells = (G.st.shells || 0) + shells;
    if (streak > (G.st.towerBest || 0)) { G.st.towerBest = streak; UI.toast(`New Lighthouse Challenge record: ${streak}!`); }
    await UI.say(null, `You won ${shells} shells. Streak: ${streak}.`, 'got');
    if (streak % 5 === 0) {
      const [it, n] = TOWER.prizes[(streak / 5 - 1) % TOWER.prizes.length];
      G.st.bag[it] = (G.st.bag[it] || 0) + n; Sound.sfx('item');
      await UI.say(who, `Five more wins! Here is a prize: ${n > 1 ? n + ' ' + ITEMS[it].plural : ITEMS[it].name}.`, 'got');
    }
    if (streak % 3 === 0) { healTeam(); Sound.sfx('heal'); await UI.say(who, 'Let me patch up your team. Keep going!'); }
    const c = await UI.choose(who, `${streak} win${streak === 1 ? '' : 's'} in a row! Keep going?`, ['Next battle!', 'Stop here']);
    if (c === 1) { await UI.say(who, `You stopped at ${streak}. Well battled!`); break; }
  }
  healTeam();
  save();
}

async function storageBox(who) {
  const box = G.st.box, team = G.st.team;
  if (!box.length) { await UI.say(who, 'The storage box is empty. Catch more creatures and it fills up when your team is full.'); return; }
  const i = await UI.choose(who, 'Which creature should join your team?', [...box.map(m => `${m.name}, Lv ${m.level}`), 'Never mind']);
  if (i >= box.length) return;
  const m = box[i];
  if (team.length < teamMax(G.st)) { box.splice(i, 1); team.push(m); await UI.say(who, `${m.name} joined your team!`); return; }
  const j = await UI.choose(who, 'Your team is full. Who should rest in the box instead?', [...team.map(x => `${x.name}, Lv ${x.level}`), 'Never mind']);
  if (j >= team.length) return;
  box[i] = team[j]; team[j] = m;
  await UI.say(who, `${m.name} joined your team, and ${box[i].name} is resting in the box.`);
}
async function runScript(cmds, who) {
  G.busy = true; held = [];
  try { await exec(cmds, who); } finally { UI.close(); G.busy = false; save(); checkGoal(); }
}
function checkGoal() {
  const g = goal();
  if (lastGoal && g !== lastGoal) UI.toast('New goal: ' + g, 4200);
  lastGoal = g;
}
async function talk(npc) {
  npc.talking = true; npc.face = OPP[P.face];
  await runScript(SCRIPTS[npc.script] || ['...'], npc.name);
  npc.talking = false;
  if (npc.fixed) npc.face = npc.baseFace;
  if (npc.aside && flag(npc.aside.flag) && (npc.x !== npc.aside.x || npc.y !== npc.aside.y)) { npc.sx = npc.x; npc.sy = npc.y; npc.x = npc.aside.x; npc.y = npc.aside.y; npc.prog = 0; npc.moving = true; npc.face = 'right'; }
  if (!npcVisible(npc)) puff(npc.x * T + T / 2, npc.y * T + T - 16);
}
function interact() {
  if (!canControl() || P.moving) return;
  const map = G.map, tx = P.x + DX[P.face], ty = P.y + DY[P.face];
  const npc = map.npcs.find(n => npcVisible(n) && n.x === tx && n.y === ty);
  if (npc) return talk(npc);
  const ld = lead();
  if (ld && F.on && F.x === tx && F.y === ty && !(P.x === F.x && P.y === F.y)) {
    if (!G._petT || G.t - G._petT > 30) { G._petT = G.t; befriend(ld, 1); }
    const hz = hearts(ld), pick = a => a[Math.floor(Math.random() * a.length)];
    const mood = ld.hp < ld.stats.hp * .35 ? 'looks tired. Maybe Mum can help it rest.'
      : hz >= 5 ? pick(['gazes up at you, glowing with trust.', 'leans against you and refuses to let go.', 'would follow you anywhere. That much is clear.'])
      : hz >= 4 ? pick(['sticks close to your side.', 'does a proud little twirl for you.', 'nuzzles your hand and hums.'])
      : hz >= 2 ? pick(['looks up at you happily.', 'nuzzles your hand.', 'hops in a little circle.'])
      : pick(['watches you curiously.', 'sniffs your sleeve, still a bit shy.', 'seems to be getting used to you.']);
    for (let k = 0; k < Math.max(1, hz); k++) P_.push({k: 'heart', x: F.x * T + T / 2 + (k - hz / 2) * 10, y: F.y * T + T - 40, vx: (Math.random() - .5) * 20, vy: -30 - k * 6, life: -k * .12, max: 1.3});
    return runScript([{say: `${ld.name} ${mood}` + (ld.glow && hz < 4 ? ' It shimmers softly.' : ''), who: null}]);
  }
  const pet = livePets().find(p => p.x === tx && p.y === ty);
  if (pet) return runScript([`${SPECIES[pet.sp].name} is curled up, fast asleep.`]);
  const it = liveItems().find(i => i.x === tx && i.y === ty);
  if (it) return runScript([{give: it.item, n: it.n}, {set: it.flag}]).then(() => puff(it.x * T + T / 2, it.y * T + T - 14));
  const h = doorAt(map, tx, ty);
  const pt = portalAt(map, tx, ty); if (pt) return tryEnter(pt);
  if (h && P.face === 'up') return tryEnter(h);
  const lg = legendHere(map);
  if (lg && Math.abs(tx - lg.x) <= 1 && ty >= lg.y - 1 && ty <= lg.y) return runScript(SCRIPTS[lg.script || 'aurorix']);
  const rd = map.riddles.find(k => k.x === tx && k.y === ty);
  if (rd) return runScript(SCRIPTS[rd.script]);
  const gt = map.gates.find(k => k.x === tx && k.y === ty);
  if (gt && !flag(gt.flag)) return runScript([{say: 'A wall of glowing crystal blocks the way. A riddle stone nearby might open it.', who: null}]);
  const chest = map.chests.find(k => k.x === tx && k.y === ty);
  if (chest && chest.mimic && !flag(chest.flag)) return runScript([{say: 'You reach for the chest... and it snaps its lid at you! It was a Mimichest!', who: null}, {mimic: chest.mimic}, {say: 'Behind where it sat, something glitters.', who: null}, {give: chest.item, n: chest.n}, {set: chest.flag}]);
  if (chest) return runScript(flag(chest.flag) ? [TEXTS.C] : [{say: 'You opened the chest!', who: null}, {give: chest.item, n: chest.n}, {set: chest.flag}]);
  if (map.boulders.some(b => b.x === tx && b.y === ty)) return runScript([TEXTS.o]);
  const sh = liveShards().find(i => i.x === tx && i.y === ty);
  if (sh) return takeShard(sh);
  const pc = livePieces().find(i => i.x === tx && i.y === ty);
  if (pc) return takePiece(pc);
  const dg = digsOn(flag, map.id).find(tr => (tr.dig.x === tx && tr.dig.y === ty) || (tr.dig.x === P.x && tr.dig.y === P.y));
  if (dg) return digTreasure(dg);
  if (wanderHere() && G.night.x === tx && G.night.y === ty) return nightBattle();
  if (G.garden) { const gc = gardenAt(tx, ty); if (gc) return gardenPet(gc); }
  if (map.board && tx === map.board.x && ty === map.board.y) return recordBoard();
  const ob = map.obstacles.find(o => o.x === tx && o.y === ty && !flag(o.flag));
  if (ob) return useField(ob);
  if (holeAt(map, tx, ty) && flag(fsFlag(map.id, tx, ty))) return runScript([{say: 'A hidden hole with a rope ladder. Step in to climb down.', who: null}]);
  if (map.def.hall) {
    const ts = trophyState(G.st), rn = map.runes.find(r => r.x === tx && r.y === ty);
    if (rn && ts.list[rn.i]) { const tr = ts.list[rn.i]; return runScript([{say: tr.name, who: null, got: tr.won}, tr.desc, tr.won ? 'Yours! It gleams under the light.' : 'The pedestal is still empty.']); }
    if (map.heart && tx === map.heart.x && ty === map.heart.y) {
      const cmds = [{say: GRAND.name, who: null, got: ts.all}, `${ts.n} of ${TROPHIES.length} trophies won.`];
      if (!ts.all) cmds.push(GRAND.desc);
      else if (!flag('grand_reward')) cmds.push({say: 'The Grand Lumen Cup is yours! A golden glow fills the hall, and a gift waits inside the cup.', who: null}, {give: 'sun_drop', n: 3}, {set: 'grand_reward'});
      else cmds.push('It is yours. Lumen Isle will never forget its greatest trainer.');
      return runScript(cmds);
    }
  }
  const c = map.at(tx, ty);
  if (c === '~' && flag('has_rod')) {
    if (map.theme.lava) return runScript(['Fishing in lava? Your rod would turn to ash!']);
    if (map.theme.ice) return runScript(['The pond is frozen solid. Not a single bite up here.']);
    if (map.def.fish) return startFishing(tx, ty);
  }
  const sv = map.signs[tx + ',' + ty];
  let txt = c === 'S' ? (Array.isArray(sv) ? (flag(sv[0]) ? sv[1] : sv[2]) : sv) : ((map.def.texts || {})[c] || TEXTS[c]);
  if (c === 'Q' && flag('light_on')) txt = 'The great lamp blazes with warm, steady light. You can feel your team humming beside it.';
  if (c === 'r' && flag('path_clear')) txt = null;
  if (c === 'w' && G.dusk > .5) txt = 'The lanterns are lit outside. The village looks sleepy and warm.';
  if (txt) runScript([txt]);
}

// ---------- field skills + Lumen shards ----------
// Face a bramble, cracked rock or webbed passage and press A. A creature of the right type clears it for good.
async function useField(ob) {
  const f = FIELD[ob.c], m = helperFor(G.st, f.type);
  G.busy = true; held = [];
  try {
    await UI.say(null, f.look);
    if (!m) { await UI.say(null, f.need); UI.close(); tip('field'); return; }
    const i = await UI.choose(null, f.ask.replace('{mon}', m.name), ['Yes', 'No']);
    UI.close();
    if (i !== 0) return;
    await fieldFx(ob, m, f);
    G.st.flags[ob.flag] = true; bumpStat('field'); bumpStat('field_' + f.type); befriend(m, 2);
    await UI.say(null, f.done);
    if (holeAt(G.map, ob.x, ob.y)) { Sound.sfx('chime'); await UI.say(null, 'Underneath, a hidden hole! A rope ladder leads down into the dark.', 'got'); }
  } finally { UI.close(); G.busy = false; save(); }
}
function fieldFx(ob, m, f) {
  return new Promise(res => { G.fieldFx = {ob, sp: m.species, glow: m.glow, type: f.type, t: 0, k: 0, dx: DX[P.face], dy: DY[P.face], res}; Sound.sfx('select'); });
}
function updateFieldFx(dt) {
  const e = G.fieldFx; if (!e) return;
  e.t += dt; e.k = Math.max(0, Math.min(1, (e.t - .4) / .85));
  const ox = e.ob.x * T + T / 2, oy = e.ob.y * T + T - 22, h = helperPos(), R = Math.random;
  if (!e.go && e.t > .4) { e.go = true; Sound.sfx(e.type === 'gale' ? 'gust' : e.type === 'stone' ? 'rumble' : 'ignite'); }
  if (e.go && e.t < 1.25) {
    if (e.type === 'gale') {
      if (R() < dt * 30) P_.push({k: 'swirl', x: h.x + (R() - .5) * 10, y: h.y - 22 + (R() - .5) * 14, vx: (ox - h.x) * 2.6 + (R() - .5) * 40, vy: (oy - h.y) * 2.6 - 10 + (R() - .5) * 40, life: 0, max: .45, rot: R() * 6});
      if (R() < dt * 26) P_.push({k: 'leaf', x: ox + (R() - .5) * 30, y: oy - 6, vx: e.dx * 170 + (R() - .5) * 90, vy: -90 - R() * 70 + e.dy * 120, life: 0, max: .9, rot: R() * 6});
    } else if (e.type === 'stone') {
      if (!e.burst && e.t > .9) { e.burst = true; Sound.sfx('hit'); G.shake = .6; for (let k = 0; k < 22; k++) { const a = R() * Math.PI * 2, v = 60 + R() * 170; P_.push({k: 'chip', x: ox + Math.cos(a) * 10, y: oy - 4, vx: Math.cos(a) * v, vy: -90 - R() * 150, life: 0, max: .9 + R() * .3, c: R() < .5 ? '#8a857c' : '#a29d92', r: 2 + R() * 4}); } puff(ox, oy + 8); }
      else if (!e.burst && R() < dt * 14) P_.push({k: 'dust', x: ox + (R() - .5) * 30, y: oy + 14, vx: (R() - .5) * 30, vy: -10, life: 0, max: .5});
      if (!e.burst && R() < dt * 10) P_.push({k: 'chip', x: h.x, y: h.y - 20, vx: (ox - h.x) * 2.8, vy: (oy - h.y) * 2.8 - 60, life: 0, max: .45, c: '#a29d92', r: 3});
    } else {
      if (R() < dt * 34) P_.push({k: 'flame', x: h.x + (R() - .5) * 6, y: h.y - 24, vx: (ox - h.x) * 2.4 + (R() - .5) * 30, vy: (oy - 6 - h.y) * 2.4 + (R() - .5) * 30, life: 0, max: .45});
      if (e.t > .7 && R() < dt * 30) P_.push({k: 'ember', x: ox + (R() - .5) * 46, y: oy + (R() - .5) * 30, vx: (R() - .5) * 20, vy: -40 - R() * 50, life: 0, max: .9});
    }
  }
  if (e.t > 1.6) { G.fieldFx = null; e.res(); }
}
// Where the helping creature hops out: beside the player, on the side away from the obstacle.
function helperPos() {
  const px = P.x * T + T / 2, fy = P.y * T + T - 8, side = P.face === 'up' || P.face === 'down';
  return side ? {x: px + 30, y: fy - DY[P.face] * 4} : {x: px - DX[P.face] * 4, y: fy + 24};
}
async function takeShard(s) {
  G.st.flags['shard_' + s.id] = true;
  const x = s.x * T + T / 2, y = s.y * T + T - 30;
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; P_.push({k: 'spark', x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 70, life: 0, max: .8}); }
  const n = shardCount(G.st), b = SHARD_BONUS.find(q => q.n === n), next = SHARD_BONUS.find(q => q.n > n);
  const cmds = [{say: `You found a Lumen Shard! (${n} of ${SHARD_TOTAL})`, who: null, got: true}];
  if (b) cmds.push({say: b.msg, who: null}); else if (next) cmds.push({say: `${next.n - n} more until the next shard gift.`, who: null});
  await runScript(cmds);
  if (b) { Sound.sfx('levelup'); bumpStat('shard_gift'); }
  tip('shard');
}

// ---------- Monster Garden ----------
function gardenAt(tx, ty) {
  let best = null, bd = .8;
  for (const c of G.garden) { const p = gardenPos(c), d = Math.hypot(p.x - tx, p.y - ty); if (d < bd) { bd = d; best = c; } }
  return best;
}
function gardenPet(c) {
  const sp = SPECIES[c.sp], asleep = G.dusk > .62, pick = a => a[Math.floor(Math.random() * a.length)];
  c.wait = 2.5; c.flip = P.x * T > gardenPos(c).x * T; c.heart = 1.2;
  const p = gardenPos(c);
  if (!asleep) for (let k = 0; k < 3; k++) P_.push({k: 'heart', x: p.x * T + T / 2 + (k - 1) * 10, y: p.y * T + T - 44, vx: (Math.random() - .5) * 20, vy: -30 - k * 6, life: -k * .12, max: 1.3});
  return runScript([{say: `${sp.name} ${asleep ? GARDEN_LINES.sleep[0] : pick(GARDEN_LINES[sp.type])}`, who: null}]);
}

// ---------- treasure maps ----------
async function takePiece(pc) {
  G.st.flags[pieceFlag(pc.tr, pc.i)] = true; puff(pc.x * T + T / 2, pc.y * T + T - 14);
  const tr = pc.tr, done = mapDone(flag, tr);
  if (done) await runScript([{say: `The two halves fit together: ${tr.name}!`, who: null, got: true}, {say: tr.hint, who: null}]);
  else await runScript([{say: `You found half of a treasure map: ${tr.name}.`, who: null, got: true}, 'The other half must be somewhere else on the island.']);
  tip('treasure');
}
async function digTreasure(tr) {
  const m = helperFor(G.st, 'stone');
  G.busy = true; held = [];
  try {
    await UI.say(null, 'A red X is scratched into the ground. Something is buried here!');
    if (!m) { await UI.say(null, 'A Stone creature could dig it up.'); return; }
    const i = await UI.choose(null, `Let ${m.name} dig here?`, ['Yes', 'No']); UI.close();
    if (i !== 0) return;
    await fieldFx({x: tr.dig.x, y: tr.dig.y}, m, {type: 'stone'});
    G.st.flags[digFlag(tr)] = true; bumpStat('treasure'); befriend(m, 3);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; P_.push({k: 'spark', x: tr.dig.x * T + T / 2, y: tr.dig.y * T + T / 2, vx: Math.cos(a) * 100, vy: Math.sin(a) * 80, life: 0, max: .9}); }
    Sound.sfx('victory');
    await UI.say(null, `${m.name} dug up a treasure chest!`, 'got');
    for (const [id, n] of tr.loot) await exec([{give: id, n}], null);
  } finally { UI.close(); G.busy = false; save(); }
}

// ---------- Henrik's log prizes ----------
async function dexGifts(who) {
  const n = wildCaught();
  for (const g of DEX_GIFTS) {
    if (n < g.n || flag('dex_' + g.n)) continue;
    G.st.flags['dex_' + g.n] = true;
    await UI.say(who, `You have caught ${g.n} kinds of creatures! Here, a little something for your log.`);
    if (await exec([{give: g.item, n: g.k}], who) === 'abort') return 'abort';
  }
  const next = DEX_GIFTS.find(g => n < g.n);
  if (next && flag('has_starter')) await UI.say(who, `Catch ${next.n - n} more kinds and I will have another gift for you.`);
}
function dexNotice() {
  const n = wildCaught();
  for (const g of DEX_GIFTS) if (n >= g.n && !flag('dex_' + g.n) && !G.st.flags['dexn_' + g.n]) { G.st.flags['dexn_' + g.n] = true; G.toastQ.push([`Henrik has a gift for you: ${g.n} kinds caught!`, 'chime']); }
}

// ---------- night events ----------
const NIGHT_MAPS = ['village', 'route', 'meadow', 'shore', 'marsh', 'hollow', 'cliffs', 'ridge'];
function updateNight() {
  if (!G.st || !flag('has_starter') || !isNight() || (G.night && G.night.idx === nightIdx())) return;
  const maps = NIGHT_MAPS.filter(id => G.st.flags['visit_' + id] && MAPS[id].encounters);
  G.night = {idx: nightIdx(), done: true};
  if (!maps.length) return;
  const id = maps[Math.floor(Math.random() * maps.length)], m = getMap(id), grass = [];
  for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) if (m.at(x, y) === 'g') grass.push([x, y]);
  const tbl = MAPS[id].encounters.filter(e => !e[4] || e[4] === 'dusk'), e = tbl[Math.floor(Math.random() * tbl.length)], [x, y] = grass[Math.floor(Math.random() * grass.length)];
  G.night = {idx: nightIdx(), map: id, x, y, sp: e[0], lv: e[2] + 1, done: false};
  Sound.sfx('chime'); G.toastQ.unshift([`Night falls... a glowing ${SPECIES[e[0]].name} was seen in ${MAPS[id].name}!`, 'chime']); G.achT = 0;
  tip('night');
}
async function nightBattle() {
  const w = G.night; if (!w || w.done || G.busy) return;
  w.done = true; G.busy = true; held = [];
  try { await UI.say(null, `The glowing ${SPECIES[w.sp].name} notices you!`); UI.close(); await battleFlow(wildOpts({sp: w.sp, lv: w.lv, glow: true})); }
  finally { UI.close(); G.busy = false; save(); }
}

// ---------- speedrun records ----------
function recordBoard() {
  const d = DIFFS.includes(G.st.diff) ? G.st.diff : 'normal', rec = loadRecords()[d] || {}, sp = G.st.splits || {};
  const best = SPLITS.filter(x => rec[x.id] != null).map(x => `${x.name} ${fmtClock(rec[x.id])}`), mine = SPLITS.filter(x => sp[x.id] > 0).map(x => `${x.name} ${fmtClock(sp[x.id])}`);
  return runScript([
    `The record board. Best times on ${DIFF_NAME[d]}:`,
    best.length ? best.join(' · ') : 'No records yet. Switch on the speedrun timer in Settings and set the first one!',
    ...(mine.length ? [`This run: ${mine.join(' · ')}`] : []),
    `Play time so far: ${fmtClock(G.st.time)}`
  ]);
}

// ---------- fishing ----------
const FISH_BY = 27; // body top above the feet, as drawChar draws it
// cast -> wait (float bobs) -> bite (float dips, press A quickly) -> hooked battle, or it gets away.
function startFishing(x, y) {
  held = []; Sound.sfx('throw');
  G.fish = {x, y, phase: 'cast', t: 0, wait: 1.4 + Math.random() * 2.6};
}
function fishPress(a) {
  const f = G.fish; if (!f) return;
  if (a === 'b') { G.fish = null; Sound.sfx('back'); return; }
  if (a !== 'a') return;
  if (f.phase === 'bite') {
    G.fish = null; Sound.sfx('select');
    const tbl = G.map.def.fish; let r = Math.random() * tbl.reduce((s2, e) => s2 + e[3], 0), w = null;
    for (const [sp, lo, hi, wt] of tbl) { r -= wt; if (r < 0) { w = {sp, lv: lo + Math.floor(Math.random() * (hi - lo + 1))}; break; } }
    w = w || {sp: tbl[0][0], lv: tbl[0][1]};
    runScript([{say: `Something's on the line! A wild ${SPECIES[w.sp].name} leaps out of the water!`, who: null}]).then(() => startEncounter({...w, fished: true}));
  } else if (f.phase === 'wait' || f.phase === 'cast') { G.fish = null; runScript([{say: 'Too early! The fish swam away. Wait for the float to dip.', who: null}]); }
}
function updateFishing(dt) {
  const f = G.fish; if (!f) return;
  f.t += dt;
  if (f.phase === 'cast' && f.t > .55) { f.phase = 'wait'; f.t = 0; Sound.sfx('wobble'); }
  else if (f.phase === 'wait' && f.t > f.wait) { f.phase = 'bite'; f.t = 0; Sound.sfx('encounter'); }
  else if (f.phase === 'bite' && f.t > .85) { G.fish = null; runScript([{say: 'It got away... Press A as soon as the float dips.', who: null}]); }
}
function drawFishing(ctx, px, py, t) {
  const f = G.fish; if (!f) return;
  const side = P.face === 'left' || P.face === 'right', by = py - FISH_BY;
  const tipX = side ? px + DX[P.face] * 34 : px + 14, tipY = side ? by - 20 : P.face === 'up' ? by - 30 : by - 14;
  const bx = f.x * T + T / 2, by0 = f.y * T + T / 2, k = f.phase === 'cast' ? Math.min(1, f.t / .55) : 1;
  const bob = f.phase === 'wait' ? Math.sin(t * 5) * 1.5 : f.phase === 'bite' ? 5 + Math.sin(t * 30) * 2 : 0;
  const x = tipX + (bx - tipX) * k, y = tipY + (by0 - tipY) * k - Math.sin(k * Math.PI) * 30 + bob;
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo((tipX + x) / 2, Math.max(tipY, y) + 10, x, y); ctx.stroke();
  if (k >= 1) { const rp = (t * .8) % 1; ctx.strokeStyle = `rgba(255,255,255,${.6 * (1 - rp)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(bx, by0 + 4, 6 + rp * 14, 2.5 + rp * 5, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (f.phase === 'bite') { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx, by0 + 4, 12, 5, 0, 0, Math.PI * 2); ctx.stroke(); }
  circ(ctx, x, y, 4.5, '#fff8e8'); ctx.fillStyle = '#e2683c'; ctx.beginPath(); ctx.arc(x, y, 4.5, Math.PI, 0); ctx.fill();
  if (f.phase === 'bite') {
    const bx2 = px, by2 = py - 58;
    ctx.fillStyle = '#fff8e8'; ctx.strokeStyle = '#2b2a24'; ctx.lineWidth = 2.5; rr(ctx, bx2 - 11, by2 - 26, 22, 26, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2683c'; ctx.font = '900 20px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', bx2, by2 - 6);
  }
}
function drawBee(x, fy, t, ph) {
  const ctx = G.ctx, y = fy - 26 + Math.sin(t * 4 + ph) * 4, w = Math.abs(Math.sin(t * 40 + ph));
  ell(ctx, x, fy - 2, 7, 2.5, 'rgba(20,50,25,.2)');
  ell(ctx, x - 3, y - 6, 4, 6 * w + 1, 'rgba(255,255,255,.75)'); ell(ctx, x + 3, y - 6, 4, 6 * w + 1, 'rgba(255,255,255,.75)');
  ell(ctx, x, y, 8, 6, '#ffd84a'); ctx.fillStyle = '#2b2a24'; ctx.fillRect(x - 2.5, y - 5.6, 2.2, 11.2); ctx.fillRect(x + 2.5, y - 5, 2, 10);
  circ(ctx, x - 7, y - 1, 1.3, '#2b2a24');
}

// ---------- particles ----------
const P_ = G.particles;
function dust(x, y) { for (let k = 0; k < 3; k++) P_.push({k: 'dust', x: x + (Math.random() - .5) * 10, y, vx: (Math.random() - .5) * 20, vy: -8 - Math.random() * 8, life: 0, max: .5}); }
function puff(x, y) { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; P_.push({k: 'puff', x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 26 - 10, life: 0, max: .6}); } }

// ---------- movement ----------
function reveal() {
  const map = G.map; if (!map.def.fog || !G.st) return;
  G.st.fog = G.st.fog || {}; let f = G.st.fog[map.id] || '0'.repeat(map.W * map.H); const a = f.split('');
  for (let y = P.y - 3; y <= P.y + 3; y++) for (let x = P.x - 3; x <= P.x + 3; x++) if (x >= 0 && y >= 0 && x < map.W && y < map.H && Math.abs(x - P.x) + Math.abs(y - P.y) <= 4) a[y * map.W + x] = '1';
  G.st.fog[map.id] = a.join('');
}
function arrive() {
  P.steps++; reveal();
  if (G.st && G.st.calm > 0 && --G.st.calm === 0) UI.toast('The Calm Bell has gone quiet. Wild creatures are back.', 3200);
  if (G.st && G.st.lure > 0 && --G.st.lure === 0) UI.toast('The Glow Lure has faded.', 3200);
  { const lw = legendWaiting(G.map); if (lw && Math.abs(P.x - lw.x) + Math.abs(P.y - lw.y) <= 6) { legendAppear(); return; } }
  if (G.map.id === 'sanctum' && !flag('beat_sol') && !G.solMet && P.y <= 4) { G.solMet = true; held = []; P.face = 'up'; runScript(SCRIPTS.sol, 'Sol'); return; }
  if (G.st) { G.st.walk = (G.st.walk || 0) + 1; if (G.st.walk % 60 === 0) befriend(lead(), 1); }
  const map = G.map, cx = P.x * T + T / 2, fy = P.y * T + T - 10, c = map.at(P.x, P.y);
  if (P.steps % 2 || running) dust(cx, fy);
  const w = map.warps.find(w => w.x === P.x && w.y === P.y);
  if (w && w.need && !flag(w.need)) { const bx = P.sx, by = P.sy; P.x = bx; P.y = by; P.sx = bx; P.sy = by; P.face = 'down'; return runScript([{say: w.blocked, who: null}]); }
  if (w) return go(w.to, w.tx, w.ty, w.face);
  { const ho = holeAt(map, P.x, P.y); if (ho && flag(fsFlag(map.id, P.x, P.y))) return go(ho.to, ho.tx, ho.ty, ho.face || 'up'); }
  if (c === 'm' && map.def.exit) { const e = map.def.exit; return go(e.map, e.x, e.y, e.face); }
  if (c === 'g') {
    if (flag('has_starter') && map.def.encounters) tip('grass');
    map.rustle[P.x + ',' + P.y] = 1;
    for (let k = 0; k < 4; k++) P_.push({k: 'leaf', x: cx + (Math.random() - .5) * 24, y: fy - 14, vx: (Math.random() - .5) * 70, vy: -60 - Math.random() * 40, life: 0, max: .8, rot: Math.random() * 6});
    if (map.def.encounters && P.steps > 4 && Math.random() < .14 && !(G.st.calm > 0)) startEncounter();
  }
  if (P.steps % 8 === 0) save();
}
function placeFollower() {
  const bx = P.x - DX[P.face], by = P.y - DY[P.face];
  const ok = tileWalkable(G.map, bx, by) && !occupied(bx, by, F);
  Object.assign(F, {x: ok ? bx : P.x, y: ok ? by : P.y, sx: ok ? bx : P.x, sy: ok ? by : P.y, prog: 1, on: !!lead()});
  if (P.face === 'left' || P.face === 'right') F.face = P.face;
}
function followTo(x, y) {
  F.on = !!lead();
  if (x !== F.x) F.face = x < F.x ? 'left' : 'right';
  F.sx = F.x; F.sy = F.y; F.x = x; F.y = y; F.prog = 0;
}
function updatePlayer(dt) {
  for (const b of G.map.boulders) if (b.prog < 1) b.prog = Math.min(1, b.prog + dt / .26);
  const stepT = P.pushing ? .26 : running ? .1 : .17;
  if (F.prog < 1) F.prog = Math.min(1, F.prog + dt / stepT);
  if (P.moving) {
    P.prog += dt / stepT; P.phase += dt * (running ? 26 : 19);
    if (P.prog >= 1) { P.prog = 1; P.moving = false; arrive(); }
  }
  if (!P.moving && canControl() && held.length) {
    const d = held[held.length - 1];
    P.face = d;
    const nx = P.x + DX[d], ny = P.y + DY[d];
    const bo = G.map.boulders.find(b => b.x === nx && b.y === ny);
    if (bo) {
      const bx = nx + DX[d], by = ny + DY[d];
      if (canWalk(bx, by, bo) && G.map.at(bx, by) !== 'g') { Sound.sfx('weak'); bo.sx = bo.x; bo.sy = bo.y; bo.x = bx; bo.y = by; bo.prog = 0; followTo(P.x, P.y); P.sx = P.x; P.sy = P.y; P.x = nx; P.y = ny; P.prog = 0; P.moving = true; P.pushing = true; dust(bx * T + T / 2, by * T + T - 8); }
    } else if (canWalk(nx, ny, P)) { followTo(P.x, P.y); P.sx = P.x; P.sy = P.y; P.x = nx; P.y = ny; P.prog = 0; P.moving = true; P.pushing = false; }
    else { const h = doorAt(G.map, nx, ny), pt = portalAt(G.map, nx, ny); if (pt) { held = []; tryEnter(pt); } else if (h && d === 'up') { held = []; tryEnter(h); } else if (G.t - lastBump > .45) { lastBump = G.t; Sound.sfx('bump'); if (G.map.obstacles.some(o => o.x === nx && o.y === ny && !flag(o.flag))) tip('field'); if (wanderHere() && G.night.x === nx && G.night.y === ny && !G.busy) nightBattle(); } }
  }
  if (!P.moving) P.phase = 0;
}
function updateNpcs(dt) {
  for (const n of G.map.npcs) {
    if (!npcVisible(n)) continue;
    if (n.moving) { n.prog += dt / .32; n.phase += dt * 14; if (n.prog >= 1) { n.prog = 1; n.moving = false; n.phase = 0; } continue; }
    if (n.talking || G.mode !== 'play') continue;
    const dx = P.x - n.x, dy = P.y - n.y;
    if (!n.fixed && !n.wander && Math.abs(dx) + Math.abs(dy) <= 3 && !G.busy) n.face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    if (n.wander && !G.busy) {
      n.timer -= dt;
      if (n.timer <= 0) {
        n.timer = 1.5 + Math.random() * 3;
        const d = DIRS[Math.floor(Math.random() * 4)], nx = n.x + DX[d], ny = n.y + DY[d];
        n.face = d;
        if (Math.abs(nx - n.hx) <= n.wander && Math.abs(ny - n.hy) <= n.wander && canWalk(nx, ny, n) && G.map.at(nx, ny) !== 'g' && G.map.at(nx, ny) !== 'm' && !G.map.warps.some(w => w.x === nx && w.y === ny)) {
          n.sx = n.x; n.sy = n.y; n.x = nx; n.y = ny; n.prog = 0; n.moving = true;
        }
      }
    }
  }
}

// ---------- encounters + battles ----------
function healTeam() { for (const m of G.st.team) { m.hp = m.stats.hp; m.status = null; for (const mv of m.moves) mv.uses = MOVES_USES(mv.id); } }
const MOVES_USES = id => BMOVES[id].uses;
function pickWild(map) {
  const night = map.def.dark || G.dusk > .45;
  const tbl = map.def.encounters.filter(e => !e[4] || (e[4] === 'dusk') === night); let r = Math.random() * tbl.reduce((a, e) => a + e[3], 0);
  for (const [sp, lo, hi, w] of tbl) { r -= w; if (r < 0) return {sp, lv: lo + Math.floor(Math.random() * (hi - lo + 1))}; }
  return {sp: tbl[0][0], lv: tbl[0][1]};
}
function onCaught(mon) {
  markCaught(mon.species);
  if (mon.glow) G.st.glowCaught = (G.st.glowCaught || 0) + 1;
  if (G.lastFished) bumpStat('fished');
  mon.friend = 70;
  if (G.st.team.length < teamMax(G.st)) { G.st.team.push(mon); return `${mon.name} joined your team!`; }
  G.st.box.push(mon); return `${mon.name} was sent to the storage box at Henrik's house.`;
}
const bumpStat = k => { G.st.stats = G.st.stats || {}; G.st.stats[k] = (G.st.stats[k] || 0) + 1; };
const battleHooks = {onCaught, onEvolve: sp => { markCaught(sp); bumpStat('evolved'); tip('evolve'); }, nick: (def) => UI.ask('Nickname', def), tip};
const SCENES = {meadow: 'sunpetal', beach: 'beach', marsh: 'marsh', ash: 'ash', alpine: 'alpine'};
const sceneOf = () => G.map.def.scene || SCENES[G.map.def.theme] || (G.map.def.sea ? 'beach' : 'meadow');
// Difficulty: level offsets for foes, XP and catch multipliers. Hard trainers also carry an extra healing berry.
const DIFF = {easy: {lv: -2, wild: -1, xp: 1.3, catch: 1.25}, normal: {lv: 0, wild: 0, xp: 1, catch: 1}, hard: {lv: 2, wild: 1, xp: 1, catch: 1, berry: 1}};
const diff = () => DIFF[(G.st && G.st.diff) || 'normal'] || DIFF.normal;
const dlv = (lv, k = 'lv') => Math.max(2, Math.min(60, lv + diff()[k]));
const wildOpts = w => ({scene: sceneOf(), weather: G.map.kind === 'outdoor' ? G.weather : null, kind: 'wild', team: G.st.team, enemy: [createMon(w.sp, w.legend ? dlv(w.lv) : dlv(w.lv, 'wild'), {glow: !!w.glow || !!window.__forceGlow || Math.random() < (G.st.lure > 0 ? 1 / 6 : G.map.def.glowBoost ? 1 / 12 : flag('has_charm') ? 1 / 16 : 1 / 64)})], bag: G.st.bag, ...battleHooks});
const topLevel = () => Math.max(1, ...G.st.team.map(m => m.level));
function trainerOpts(id) {
  const tr = TRAINERS[id];
  return {...battleHooks, scene: sceneOf(), weather: G.map.kind === 'outdoor' ? G.weather : null, kind: tr.kind || 'trainer', trainer: tr.name, team: G.st.team, bag: G.st.bag, enemyBag: diff().berry ? {...(tr.bag || {}), super_berry: ((tr.bag || {}).super_berry || 0) + diff().berry} : {...(tr.bag || {})}, enemy: tr.team.map(([sp, lv, held]) => { const rv = G.st.rival || RIVAL_PICK[G.st.starter] || 'sproutle', id = sp === '$rival' ? rv : sp === '$rival+' ? SPECIES[rv].evolve.to : sp, m = createMon(id, tr.scale ? Math.max(dlv(lv), Math.min(60, topLevel() + tr.scale)) : dlv(lv), {glow: !!tr.glow}); if (held) m.held = held; return m; })};
}
function battleFlow(opts) { opts = {...opts, xpMult: diff().xp * (hasBonus(G.st, 'heart') ? 1.2 : 1), catchMult: diff().catch, foeHeals: diff().berry ? 2 : 1}; held = []; Sound.sfx('encounter'); return new Promise(res => { G.enc = {phase: 'close', t: 0, opts, res}; }); }
function startEncounter(forced) {
  P.steps = 0; held = []; G.lastFished = !!(forced && forced.fished);
  const w = forced || pickWild(G.map), fx = P.x + DX[P.face], fy = P.y + DY[P.face], ok = G.map.at(fx, fy) === 'g';
  G.creature = {sp: w.sp, x: (ok ? fx : P.x) * T + T / 2 + (ok ? 0 : 22), y: (ok ? fy : P.y) * T + T - 8, s: 0, hop: 0};
  const teaser = !G.st.team.some(m => m.hp > 0);
  G.enc = {phase: 'pop', t: 0, wild: w, teaser, opts: teaser ? null : wildOpts(w)};
  Sound.sfx('encounter');
}
function updateEncounter(dt) {
  const e = G.enc; if (!e) return;
  e.t += dt;
  if (e.phase === 'pop') { G.creature.s = Math.min(1, e.t / .35) * (1 + Math.sin(Math.min(e.t, .5) / .5 * Math.PI) * .25); if (e.t > .9) { e.phase = 'close'; e.t = 0; } }
  else if (e.phase === 'close' && e.t > .55) {
    e.t = 0;
    if (e.teaser) {
      e.phase = 'dlg';
      runScript([`A wild ${SPECIES[e.wild.sp].name} rustles out of the grass!`, 'Without a partner creature of your own, you can only watch it scamper off.']).then(() => { e.phase = 'open'; e.t = 0; });
    } else {
      e.phase = 'battle'; G.creature = null; G.mode = 'battle';
      for (const m of e.opts.enemy) markSeen(m.species);
      Sound.music(e.opts.kind === 'boss' || e.opts.legend ? 'boss' : 'battle');
      Battle.start(e.opts).then(out => {
        G.mode = 'play'; e.out = out;
        if (!out || out.result !== 'lose') Sound.music(musicFor(G.map));
        if (out.result === 'win' || out.result === 'caught') for (const m of G.st.team) if (m.hp > 0) befriend(m, 2);
        if (out.result === 'win' && G.st.team.every(m => m.hp > 0)) bumpStat('flawless');
        if (out.result === 'lose' && e.opts.safe) healTeam();
        else if (out.result === 'lose') { healTeam(); enterMap('home', 7, 4, 'down'); e.whiteout = true; }
        save(); e.phase = 'open'; e.t = 0;
      });
    }
  } else if (e.phase === 'open') {
    if (G.creature) { G.creature.hop += dt; G.creature.x += dt * 90; }
    if (e.t > .6) {
      G.enc = null; G.creature = null;
      if (e.whiteout) runScript([{say: "Oh, love, you're back! Sit by the fire. Your team is all better now.", who: 'Mum'}]);
      if (e.res) e.res(e.out || {result: 'none'});
    }
  }
}

// ---------- update ----------
function update(dt, t) {
  G.dusk = window.__dusk != null ? window.__dusk : (1 - Math.cos(t * Math.PI * 2 / 150)) / 2 * .85;
  const map = G.map;
  for (const k in map.rustle) { map.rustle[k] = Math.max(0, map.rustle[k] - dt * 1.6); if (!map.rustle[k]) delete map.rustle[k]; }
  updateFade(dt);
  if (G.enc && G.enc.phase === 'battle') { Battle.update(dt); updateEncounter(dt); return; }
  if (G.mode === 'play' && G.st) { G.st.time = (G.st.time || 0) + dt; if (G.map && Math.floor(t * 2) !== G._wt) { G._wt = Math.floor(t * 2); updateWeather(true); } }
  updateGuide(dt);
  if (G.mode === 'play' && G.st) { G.toastQ = G.toastQ || []; updateNight(); if ((G._splT = (G._splT || 0) - dt) <= 0) { G._splT = .5; for (const x of checkSplits(G.st)) if (Sound.settings.timer) G.toastQ.push([`Split: ${x.split.name} ${fmtClock(x.time)}${x.record ? ' New record!' : ''}`, 'chime']); dexNotice(); } }
  if (G.garden) updateGarden(G.garden, map, dt, P.x, P.y, G.dusk > .62);
  if (G.mode === 'play' && G.st && !G.enc && (G.achT = (G.achT || 0) - dt) <= 0) { G.achT = .5; const fresh = checkAch(G.st, {badges: badgeCount}); for (const a of fresh) { Sound.sfx('levelup'); UI.toast(`Stamp earned: ${a.name}! +${a.reward} shells`, 3800); G.achT = 4; }
    if (!fresh.length) { G.st.trophies = G.st.trophies || {}; const ts = trophyState(G.st), nw = [...ts.list.filter(x => x.won), ...(ts.all ? [GRAND] : [])].find(x => !G.st.trophies[x.id]); if (nw) { G.st.trophies[nw.id] = true; if (G.map.id !== 'runehall' || nw === GRAND) { Sound.sfx('victory'); UI.toast(`New trophy in the Rune Hall: ${nw.name}!`, 4200); G.achT = 4.5; } }
      else if (G.toastQ.length && !G.busy) { const [msg, sx] = G.toastQ.shift(); Sound.sfx(sx); UI.toast(msg, 4200); G.achT = 4.4; } } }
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
  if (G.map && G.map.def.braziers && G.mode === 'play') for (const l of G.map.lanterns) if (l.litAt == null && P.y <= l.y + 3) {
    l.litAt = G.t; Sound.sfx('ignite');
    for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2, v = 40 + Math.random() * 90; P_.push({k: 'dust', x: l.x * T + T / 2, y: l.y * T + T - 50, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: .6}); }
  }
  if (G.legendIn && G.legendIn.t != null) G.legendIn.t += dt;
  updateFishing(dt);
  updateFieldFx(dt);
  updatePlayer(dt);
  updateNpcs(dt);
  updateEncounter(dt);
  UI.update(dt);
  for (let i = P_.length - 1; i >= 0; i--) {
    const p = P_[i]; p.life += dt;
    if (p.life > p.max) { P_.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 'leaf') { p.vy += 220 * dt; p.rot += dt * 8; }
    else if (p.k === 'chip') p.vy += 420 * dt;
    else if (p.k === 'spark') { p.vx *= .93; p.vy *= .93; }
    else if (p.k === 'smoke' || p.k === 'steam') p.vx += Math.sin(t + p.y * .05) * 4 * dt;
    else if (p.k === 'fall') { p.x += Math.sin(p.life * 2.2 + p.rot) * 26 * dt; p.rot += dt * 2.5; }
    else if (p.k === 'puff') { p.vx *= .9; p.vy *= .9; }
  }
  if (map.kind === 'outdoor') {
    if (Math.random() < dt * 2.2) for (const h of map.houses) P_.push({k: 'smoke', x: h.x * T + h.w * T - 43, y: h.y * T - 34, vx: 6, vy: -18, life: 0, max: 2.6});
    if (map.theme.fall && Math.random() < dt * 1.4) {
      const near = map.trees.filter(o => Math.abs(o.x - P.x) < 9 && Math.abs(o.y - P.y) < 7);
      if (near.length) { const o = near[Math.floor(Math.random() * near.length)]; P_.push({k: 'fall', x: o.x * T + T / 2 + (Math.random() - .5) * 40, y: o.y * T - 20, vx: 8 + Math.random() * 10, vy: 16 + Math.random() * 10, life: 0, max: 4.5, rot: Math.random() * 6, c: map.theme.fall[Math.floor(Math.random() * map.theme.fall.length)]}); }
    }
  } else {
    for (const f of map.furn) if (f.c === 'K' && Math.random() < dt * 2.5) P_.push({k: 'steam', x: f.x * T + T / 2 + (Math.random() - .5) * 10, y: f.y * T - 26, vx: 0, vy: -16, life: 0, max: 1.8});
    for (const w of map.walls) if (w.c === 'F' && Math.random() < dt * 3) P_.push({k: 'ember', x: w.x * T + T / 2 + (Math.random() - .5) * 18, y: w.y * T + T - 6, vx: (Math.random() - .5) * 14, vy: -26 - Math.random() * 20, life: 0, max: 1.2});
  }
}

// ---------- render ----------
function render(t) {
  const ctx = G.ctx, map = G.map, Z = G.Z, dusk = G.dusk;
  if (G.enc && G.enc.phase === 'battle') { Battle.render(ctx, cv.width, cv.height, G.dpr, t, dusk); return; }
  const vw = cv.width / Z, vh = cv.height / Z, mw = map.W * T, mh = map.H * T;
  const px = (P.sx + (P.x - P.sx) * P.prog) * T + T / 2, py = (P.sy + (P.y - P.sy) * P.prog) * T + T / 2;
  let fx = px, fy = py - (map.def.camUp || 0);
  if (G.camFocus) { fx = (px + G.camFocus.x) / 2; fy = (py + G.camFocus.y) / 2; }
  if (G.mode === 'title') { fx = mw * .5 + Math.sin(t * .06) * mw * .3; fy = mh * .42 + Math.sin(t * .045) * mh * .15; }
  const tx = mw <= vw ? (mw - vw) / 2 : Math.max(0, Math.min(mw - vw, fx - vw / 2));
  const ty = mh <= vh ? (mh - vh) / 2 : Math.max(0, Math.min(mh - vh, fy - vh / 2));
  const cam = G.cam;
  if (!cam.init) { cam.x = tx; cam.y = ty; cam.init = true; }
  const k = Math.min(1, G.dt * 7); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = map.kind === 'indoor' ? '#140e0b' : map.theme.bg; ctx.fillRect(0, 0, cv.width, cv.height);
  const shA = G.shake > 0 ? Math.min(1, G.shake) * (REDUCED ? 3 : 10) : 0, shx = shA ? (Math.random() - .5) * shA : 0, shy = shA ? (Math.random() - .5) * shA : 0;
  ctx.setTransform(Z, 0, 0, Z, -(cam.x + shx) * Z, -(cam.y + shy) * Z);
  ctx.drawImage(map.static, 0, 0, mw, mh);
  const vis = (x, y) => x > cam.x - 90 && x < cam.x + vw + 90 && y > cam.y - 40 && y < cam.y + vh + 120;

  if (map.kind === 'outdoor') {
    ctx.strokeStyle = map.theme.lava ? 'rgba(255,236,150,.7)' : 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const w of map.water) {
      if (map.theme.ice) break;
      if (map.at(w.x, w.y) !== '~' || !vis(w.x * T, w.y * T)) continue;
      const top = map.at(w.x, w.y - 1) !== '~' && map.at(w.x, w.y - 1) !== 'b' ? 22 : 8;
      for (let k2 = 0; k2 < 2; k2++) {
        const ox = (t * 9 + w.x * 17 + k2 * 23) % 34, oy = top + k2 * 14 + Math.sin(t * 1.6 + w.x + k2) * 2;
        if (oy > T - 8) continue;
        ctx.beginPath(); ctx.moveTo(w.x * T + 4 + ox, w.y * T + oy); ctx.lineTo(w.x * T + 12 + ox, w.y * T + oy); ctx.stroke();
      }
    }
  } else { D.drawWalls(map, t, dusk); if (map.def.hall) { const ts = trophyState(G.st); D.drawHall(map, t, ts.n / TROPHIES.length); } }

  const list = [];
  if (map.kind === 'outdoor') {
    for (const o of map.trees) { const by = o.y * T + T; if (vis(o.x * T + T / 2, by)) list.push([by - 6, () => D.drawTree(o, t)]); }
    for (const h of map.houses) list.push([(h.y + h.h) * T - 4, () => h.tower ? D.drawLighthouse(h, t, flag('light_on')) : D.drawHouse(h, t)]);
    for (const gt of map.gates) if (vis(gt.x * T, gt.y * T)) list.push([gt.y * T + T - 4, () => D.drawGate(gt, t, map.theme)]);
    for (const rd of map.riddles) list.push([rd.y * T + T - 6, () => D.drawRiddle(rd, t, flag(rd.script))]);
    const lg = legendHere(map);
    if (lg) list.push([lg.y * T + T - 4, () => {
      const x = lg.x * T + T / 2, y = lg.y * T + T - 4, k = G.legendIn.t != null ? Math.min(1, G.legendIn.t / 1.3) : 1, drop = lg.rise ? -(1 - k) * 110 : (1 - k) ** 2 * 520;
      ell(ctx, x, y - 2, 70 * (.3 + .7 * k), 16 * (.3 + .7 * k), `rgba(20,20,40,${.25 * k})`);
      ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y - 60 - drop, 150 + (1 - k) * 80, .35 + .1 * Math.sin(t * 1.5) + (1 - k) * .3, '159,227,216'); ctx.globalCompositeOperation = 'source-over';
      drawCreature(ctx, lg.sp, x, y - drop, .62, t, {alpha: .35 + .65 * k});
    }]);
    for (const g of map.glowcaps) if (vis(g.x * T, g.y * T)) list.push([g.y * T + T - 10, () => D.drawGlowcap(g, t)]);
    for (const b of map.boulders) list.push([(b.sy + (b.y - b.sy) * b.prog) * T + T - 6, () => D.drawBoulder(b)]);
    for (const c of map.chests) list.push([c.y * T + T - 8, () => D.drawChest(c, flag(c.flag))]);
    for (const f of map.fences) if (vis(f.x * T, f.y * T)) list.push([f.y * T + T - 12, () => D.drawFence(map, f)]);
    for (const g of map.grass) if (vis(g.x * T, g.y * T)) list.push([g.y * T + T - 2, () => D.drawGrass(map, g, t)]);
    for (const s of map.signsPos) list.push([s.y * T + T - 8, () => D.drawSign(s)]);
    for (const l of map.lanterns) if (vis(l.x * T, l.y * T)) list.push([l.y * T + T - 8, () => map.def.braziers ? D.drawBrazier(l, t, D.brazierK(l)) : D.drawLantern(l, t, dusk)]);
    for (const r of map.rocks) if ((r.fixed || !flag('path_clear')) && vis(r.x * T, r.y * T)) list.push([r.y * T + T - 6, () => D.drawRock(r)]);
    for (const o of map.obstacles) {
      if (!vis(o.x * T, o.y * T)) continue;
      const e = G.fieldFx && G.fieldFx.ob === o ? G.fieldFx : null, hole = holeAt(map, o.x, o.y);
      if (flag(o.flag) && !e) { if (hole) list.push([o.y * T + 2, () => D.drawCleared(o, t, true)]); else if (o.c === 'n') list.push([o.y * T + T - 8, () => D.drawCleared(o, t, false)]); continue; }
      if (e && hole && e.k > .3) list.push([o.y * T + 2, () => D.drawCleared(o, t, true)]);
      list.push([o.y * T + T - 6, () => D.drawObstacle(o, t, e ? {k: e.k, dx: e.dx, dy: e.dy} : null)]);
    }
  } else {
    for (const f of map.furn) list.push([f.c === 'B' ? (f.y + 2) * T - 6 : f.c === 'k' ? f.y * T + T : f.y * T + T - 6, () => D.drawFurn(map, f, t)]);
  }
  for (const i of liveItems()) list.push([i.y * T + T - 10, () => D.drawPouch(i, t)]);
  for (const s of liveShards()) if (vis(s.x * T, s.y * T)) list.push([s.y * T + T - 8, () => D.drawShard(s, t)]);
  for (const pc of livePieces()) list.push([pc.y * T + T - 10, () => D.drawMapPiece(pc, t)]);
  for (const tr of digsOn(flag, map.id)) list.push([tr.dig.y * T + 2, () => D.drawDigX(tr.dig, t)]);
  if (map.board) list.push([map.board.y * T + T - 4, () => D.drawRecordBoard(map.board, t)]);
  if (wanderHere()) { const w = G.night; list.push([w.y * T + T - 8, () => { const b = Math.sin(t * 3) * 3; drawCreature(ctx, w.sp, w.x * T + T / 2, w.y * T + T - 8 - Math.abs(b), (SPRITE_H[w.sp] || 60) >= 70 ? .44 : .52, t, {glow: true, flip: Math.sin(t * .4) > 0}); }]); }
  if (G.garden) for (const c of G.garden) {
    const p = gardenPos(c), x = p.x * T + T / 2, y = p.y * T + T - 8 + (c.swim ? 6 : 0), hop = c.prog < 1 && !c.swim ? Math.sin(c.prog * Math.PI) * 5 : 0, sc = (SPRITE_H[c.sp] || 60) >= 70 ? .44 : .52, asleep = G.dusk > .62;
    if (!vis(x - T / 2, y - T)) continue;
    list.push([y, () => {
      drawCreature(ctx, c.sp, x, y - hop, sc, t + c.hop, {flip: c.flip, glow: c.glow, sleep: asleep});
      if (c.swim) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; const r2 = 16 + Math.sin(t * 2 + c.x) * 2; ctx.beginPath(); ctx.ellipse(x, y - 2, r2, r2 * .3, 0, 0, Math.PI * 2); ctx.stroke(); }
      if (asleep) { const z = (t * .5 + c.x * .3) % 1; ctx.fillStyle = `rgba(255,248,232,${1 - z})`; ctx.font = '900 12px Nunito, system-ui, sans-serif'; ctx.fillText('z', x + 10 + z * 8, y - 34 - z * 18); }
    }]);
  }
  if (map.def.hall) {
    const ts = trophyState(G.st);
    for (const r of map.runes) if (ts.list[r.i]) list.push([r.y * T + T - 4, () => D.drawTrophy(r, t, ts.list[r.i].id, ts.list[r.i].won)]);
    if (map.heart) list.push([map.heart.y * T + T - 4, () => D.drawTrophy(map.heart, t, 'grand', ts.all, ts.n / TROPHIES.length)]);
  }
  if (G.fieldFx) { const e = G.fieldFx, h = helperPos(), k = Math.min(1, e.t / .25) * (e.t > 1.35 ? Math.max(0, 1 - (e.t - 1.35) / .25) : 1), hop = Math.abs(Math.sin(e.t * 7)) * (e.t < 1.3 ? 5 : 0);
    list.push([h.y, () => { if (k > 0) drawCreature(ctx, e.sp, h.x, h.y - hop, .46 * k, t, {flip: h.x > P.x * T + T / 2 ? false : true, glow: e.glow}); }]); }
  for (const p of livePets()) list.push([p.y * T + T - 8, () => {
    drawCreature(ctx, p.sp, p.x * T + T / 2, p.y * T + T - 8, .5, t, {sleep: true, flip: p.x % 2 === 0});
    const z = (t * .5 + p.x * .3) % 1; ctx.fillStyle = `rgba(255,248,232,${1 - z})`; ctx.font = '900 12px Nunito, system-ui, sans-serif'; ctx.fillText('z', p.x * T + T / 2 + 10 + z * 8, p.y * T + 6 - z * 18);
  }]);
  for (const n of map.npcs) {
    if (!npcVisible(n)) continue;
    const nx = (n.sx + (n.x - n.sx) * n.prog) * T + T / 2, nfy = (n.sy + (n.y - n.sy) * n.prog) * T + T - 10;
    if (n.stall) list.push([(n.y - 1) * T + T / 2, () => D.drawStall(n)]);
    if (n.sprite === 'bee') { list.push([nfy, () => drawBee(nx, nfy, t, n.hx)]); continue; }
    if (n.ghost) { list.push([nfy, () => { ctx.save(); ctx.globalAlpha = .62 + .12 * Math.sin(t * 2.4); D.drawChar(nx, nfy - 4 - Math.sin(t * 1.8) * 3, n.face, n.phase, n.moving, PALS[n.pal], t + n.hx, {}); ctx.restore(); }]); continue; }
    list.push([nfy, () => D.drawChar(nx, nfy, n.face, n.phase, n.moving, PALS[n.pal], t + n.hx, {rod: n.rod && !n.talking})]);
  }
  const ld = lead();
  if (G.mode === 'play' && ld && F.on && !G.fieldFx) {
    const fx2 = (F.sx + (F.x - F.sx) * F.prog) * T + T / 2, fy2 = (F.sy + (F.y - F.sy) * F.prog) * T + T - 8, hop = F.prog < 1 ? Math.sin(F.prog * Math.PI) * 4 : 0;
    const sc = (SPRITE_H[ld.species] || 60) >= 70 ? .44 : .52;
    list.push([fy2 - (F.x === P.x && F.y === P.y ? 30 : 0), () => drawCreature(ctx, ld.species, fx2, fy2 - hop, sc, t, {flip: F.face === 'right', glow: ld.glow})]);
  }
  if (G.mode === 'play') list.push([py + T / 2 - 10, () => D.drawChar(px, py + T / 2 - 10, P.face, P.phase, P.moving, playerPal(G.st && G.st.look), t, {rod: !!G.fish, rodOnly: true})]);
  if (G.fish) list.push([py + T / 2 - 9, () => drawFishing(ctx, px, py + T / 2 - 10, t)]);
  const cr = G.creature;
  if (cr) list.push([cr.y, () => drawCreature(ctx, cr.sp, cr.x, cr.y - Math.abs(Math.sin(cr.hop * 9)) * 10, cr.s * .6, t)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, f] of list) f();

  for (const p of P_) {
    const a = 1 - p.life / p.max;
    if (p.k === 'dust') circ(ctx, p.x, p.y, 3 + p.life * 8, `rgba(240,228,200,${a * .7})`);
    else if (p.k === 'smoke') circ(ctx, p.x, p.y, 5 + p.life * 6, `rgba(235,235,230,${a * .55})`);
    else if (p.k === 'steam') circ(ctx, p.x, p.y, 3 + p.life * 5, `rgba(255,255,255,${a * .35})`);
    else if (p.k === 'ember') circ(ctx, p.x, p.y, 1.6, `rgba(255,${150 + Math.round(80 * a)},60,${a})`);
    else if (p.k === 'puff') circ(ctx, p.x, p.y, 5 + p.life * 14, `rgba(250,244,226,${a * .8})`);
    else if (p.k === 'chip') circ(ctx, p.x, p.y, p.r * Math.min(1, a * 2), p.c);
    else if (p.k === 'flame') { circ(ctx, p.x, p.y, 7 * a + 2, `rgba(255,${Math.round(120 + 100 * a)},50,${a})`); circ(ctx, p.x, p.y, 3 * a + 1, `rgba(255,240,180,${a})`); }
    else if (p.k === 'spark') { ctx.globalCompositeOperation = 'lighter'; glow(ctx, p.x, p.y, 10, a * .8, '159,227,216'); ctx.globalCompositeOperation = 'source-over'; circ(ctx, p.x, p.y, 2 * a + .5, '#f2fffd'); }
    else if (p.k === 'swirl') { ctx.strokeStyle = `rgba(255,255,255,${a * .85})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 6 + p.life * 10, p.rot + p.life * 9, p.rot + p.life * 9 + 2.4); ctx.stroke(); }
    else if (p.k === 'heart') { if (p.life < 0) continue; const s2 = 5; ctx.fillStyle = `rgba(242,108,140,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y + s2); ctx.bezierCurveTo(p.x - s2 * 1.6, p.y - s2 * .2, p.x - s2 * .6, p.y - s2 * 1.4, p.x, p.y - s2 * .4); ctx.bezierCurveTo(p.x + s2 * .6, p.y - s2 * 1.4, p.x + s2 * 1.6, p.y - s2 * .2, p.x, p.y + s2); ctx.fill(); }
    else if (p.k === 'fall') { ctx.save(); ctx.globalAlpha = Math.min(1, a * 3); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(Math.cos(p.life * 4 + p.rot), 1); ell(ctx, 0, 0, 4.5, 2.4, p.c); ctx.restore(); }
    else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ell(ctx, 0, 0, 4, 2, `rgba(110,196,80,${a})`); ctx.restore(); }
  }
  if (map.kind === 'outdoor') {
    for (const b of map.butterflies) {
      const bx = b.x + Math.sin(t * b.a + b.ph) * b.r, byy = b.y + Math.sin(t * b.b * 2 + b.ph) * b.r * .5 - 30, f = Math.abs(Math.sin(t * 14 + b.ph));
      if (!vis(bx, byy)) continue;
      ell(ctx, bx, byy + 34, 3, 1.2, 'rgba(20,50,25,.18)');
      ell(ctx, bx - 4 * f, byy, 4 * f + .5, 3.4, b.c); ell(ctx, bx + 4 * f, byy, 4 * f + .5, 3.4, b.c); ell(ctx, bx, byy, 1, 3, '#2b2a24');
    }
  }
  if (G.enc && G.enc.phase === 'pop') {
    const bx = px, by = py - 50 - Math.min(1, G.enc.t / .15) * 6;
    ctx.fillStyle = '#fff8e8'; ctx.strokeStyle = '#2b2a24'; ctx.lineWidth = 2.5; rr(ctx, bx - 11, by - 26, 22, 26, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2683c'; ctx.font = '900 20px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', bx, by - 6);
  }
  if (map.kind === 'outdoor') {
    const sx = (t * 14) % (mw + 700) - 400;
    for (const [ox, oy, s] of [[0, 2 * T, 1], [520, 8 * T, .8], [1040, 14 * T, 1.2]]) {
      const cx0 = ((sx + ox) % (mw + 700)) - 200;
      for (const [dx, dy, r] of [[0, 0, 130], [100, 25, 110], [-90, 35, 100]]) {
        const cx = cx0 + dx * s, cy = oy + dy * s, rad = r * s, gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        gr.addColorStop(0, 'rgba(16,44,30,.09)'); gr.addColorStop(1, 'rgba(16,44,30,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
      }
    }
    D.lightOutdoor(map, t, dusk, vis, {x: px, y: py + T / 2});
    { const gl = []; if (wanderHere()) gl.push([G.night.x * T + T / 2, G.night.y * T + T - 30, 70, .55, '255,226,150']);
      if (map.id === 'shore' && G.dusk > .4) { const a = Math.min(1, (G.dusk - .4) * 6); gl.push([27 * T, 13.4 * T, 170, .45 * a, '127,227,216']); for (const n of map.npcs) if (n.ghost && npcVisible(n)) gl.push([n.x * T + T / 2, n.y * T + T - 30, 60, .5 * a, '127,227,216']); }
      for (const d of digsOn(flag, map.id)) gl.push([d.dig.x * T + T / 2, d.dig.y * T + T / 2, 40, .25 + .1 * Math.sin(t * 3), '255,120,90']);
      if (gl.length) { ctx.setTransform(Z, 0, 0, Z, -cam.x * Z, -cam.y * Z); ctx.globalCompositeOperation = 'lighter'; for (const [x, y, r, a, c] of gl) glow(ctx, x, y, r, a, c); ctx.globalCompositeOperation = 'source-over'; }
      if (map.id === 'shore' && G.dusk > .4) { ctx.setTransform(Z, 0, 0, Z, -cam.x * Z, -cam.y * Z); D.drawGhostShip(t, Math.min(1, (G.dusk - .4) * 6)); } }
  } else if (map.def.hall) { const ts = trophyState(G.st); D.lightHall(map, t, ts.n / TROPHIES.length, r => ts.list[r.i] && ts.list[r.i].won, ts.all); } else D.lightIndoor(map, t, dusk);

  const cw = cv.width, ch = cv.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (G.mode === 'play' && !G.enc && !G.fade) drawGuide(ctx, cam, Z, cw, ch, t);
  if (G.enc && G.enc.phase !== 'pop') {
    const e = G.enc, sx = (px - cam.x) * Z, sy = (py - cam.y) * Z, full = Math.hypot(cw, ch);
    const r = e.phase === 'close' ? full * (1 - Math.min(1, e.t / .5)) : e.phase === 'dlg' ? 0 : full * Math.min(1, e.t / .6);
    ctx.fillStyle = '#16241b'; ctx.beginPath(); ctx.rect(0, 0, cw, ch); ctx.arc(sx, sy, Math.max(0, r), 0, Math.PI * 2, true); ctx.fill('evenodd');
    if (e.phase === 'dlg' && e.teaser) {
      const k2 = Math.min(1, e.t / .4), sc = Z * 2.6 * (.6 + .4 * k2), sy2 = ch * .42;
      const spot = ctx.createRadialGradient(cw / 2, sy2, 0, cw / 2, sy2, 70 * sc);
      spot.addColorStop(0, `rgba(255,224,150,${.22 * k2})`); spot.addColorStop(1, 'rgba(255,224,150,0)');
      ctx.fillStyle = spot; ctx.fillRect(0, 0, cw, ch);
      ctx.setTransform(sc, 0, 0, sc, cw / 2, sy2 + 20 * sc); drawCreature(ctx, e.wild ? e.wild.sp : 'zappip', 0, 0, .9, t); ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  const fa = fadeAlpha();
  if (fa > 0) { ctx.fillStyle = G.fade && G.fade.white ? `rgba(255,250,235,${Math.min(1, fa)})` : `rgba(14,18,14,${Math.min(1, fa)})`; ctx.fillRect(0, 0, cw, ch); }
}

// ---------- input ----------
function press(d) { if (!held.includes(d)) held.push(d); }
function release(d) { held = held.filter(h => h !== d); }
function action(a, down = true) {
  if (!down) { if (DIRS.includes(a)) release(a); return; }
  if (Battle.active) return Battle.key(a === 'menu' ? 'b' : a);
  if (Creator.open) return Creator.key(a);
  if (BadgeFx.open) return BadgeFx.key(a);
  if (Shop.open) return Shop.key(a);
  if (UI.askOpen) return;
  if (UI.creditsOpen) return UI.creditsKey(a);
  if (UI.titleOpen) return UI.titleKey(a);
  if (Minimap.open) return Minimap.key(a);
  if (UI.menuOpen) return UI.menuKey(a);
  if (UI.dialogOpen) return UI.dialogKey(a);
  if (G.fish) return fishPress(a);
  if (DIRS.includes(a)) return press(a);
  if (a === 'a') interact();
  else if (a === 'map' && canControl()) { held = []; Minimap.toggle(); }
  else if (a === 'menu' && canControl() && !P.moving) { held = []; Sound.sfx('select'); UI.openMenu(G.st, save, goal(), st => { UI.closeMenu(); startPlay(st, false); }); }
}
const KEYS = {ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'a', Enter: 'a', KeyE: 'a', KeyZ: 'a', KeyX: 'b', Backspace: 'b', KeyM: 'menu', KeyN: 'map', Escape: 'esc', ShiftLeft: 'run', ShiftRight: 'run'};
addEventListener('keydown', e => {
  Sound.unlock();
  if (e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
  let a = KEYS[e.code]; if (!a) return;
  e.preventDefault();
  if (a === 'run' || a === 'b') running = true;
  if (a === 'run') return;
  if (a === 'esc') a = UI.menuOpen || UI.dialogOpen || Minimap.open ? 'b' : 'menu';
  if (e.repeat && !DIRS.includes(a)) return;
  if (e.repeat && DIRS.includes(a) && (UI.menuOpen || UI.dialogOpen || UI.titleOpen)) return;
  action(a, true);
});
addEventListener('keyup', e => { const a = KEYS[e.code]; if (a === 'run' || a === 'b') running = false; if (a && DIRS.includes(a)) action(a, false); });
addEventListener('blur', () => { held = []; running = false; });
addEventListener('touchstart', () => document.body.classList.add('touch'), {passive: true});
addEventListener('pointerdown', () => Sound.unlock(), true);
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
for (const b of document.querySelectorAll('[data-dir]')) {
  const d = b.dataset.dir;
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down'); action(d, true); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { b.classList.remove('down'); action(d, false); });
}
for (const [id, a] of [['abtn', 'a'], ['bbtn', 'b'], ['mbtn', 'menu']]) {
  const b = document.getElementById(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('down'); if (a === 'b') running = true; action(UI.menuOpen && a === 'menu' ? 'b' : a, true); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { b.classList.remove('down'); if (a === 'b') running = false; });
}
cv.addEventListener('pointerdown', () => { if (UI.dialogOpen) action('a', true); });
document.getElementById('dlg').addEventListener('pointerdown', e => { if (!e.target.closest('#choices')) action('a', true); });

// ---------- boot + loop ----------
function startPlay(st, first) {
  G.st = st; if (!G.st.flags) G.st.flags = {}; if (!G.st.bag) G.st.bag = {}; if (!G.st.team) G.st.team = []; if (!G.st.box) G.st.box = []; if (G.st.shells == null) G.st.shells = 0;
  G.lastOutdoor = null; G.st.seen = G.st.seen || {}; G.st.caught = G.st.caught || {};
  if (!G.st.tid) G.st.tid = newTid(); seedSplits(G.st); G.toastQ = [];
  if (!G.st.trophies) { G.st.trophies = {}; const ts = trophyState(G.st); for (const x of ts.list) if (x.won) G.st.trophies[x.id] = true; if (ts.all) G.st.trophies.grand = true; }
  for (const m of G.st.team.concat(G.st.box)) { markCaught(m.species); if (m.friend == null) m.friend = 90; }
  lastGoal = goal();
  G.fade = {phase: 'out', t: 0, fn: () => { G.mode = 'play'; enterMap(G.st.map, G.st.x, G.st.y, G.st.face); }, done: () => { if (first) runScript(SCRIPTS.intro); }};
}
function boot(data) {
  G.map = getMap('village'); buildStatic(G.map);
  if (data && data.st) { G.st = data.st; G.mode = 'play'; enterMap(G.st.map, G.st.x, G.st.y, G.st.face); }
  else {
    G.mode = 'title'; Sound.music('title');
    UI.showTitle(!!loadGame(), async choice => {
      if (choice === 'continue') return startPlay(loadGame() || freshState(), false);
      const st = freshState(), lk = await Creator.show(null, Sound, null, true); st.diff = lk.diff || 'normal'; delete lk.diff; delete lk.lang; st.look = lk; st.name = await UI.ask('What is your name?', '', {required: true, placeholder: 'Type your name'});
      startPlay(st, true);
    });
  }
  requestAnimationFrame(loop);
}
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = 0;
function loop(ms) {
  const t = ms / 1000; G.dt = last ? Math.min(.05, t - last) : .016; last = t; G.t = t;
  requestAnimationFrame(loop);
  update(G.dt, t); render(t);
  { const te = document.getElementById('timer'), on = !!(Sound.settings.timer && G.st && G.mode === 'play' && !(G.enc && G.enc.phase === 'battle')); te.classList.toggle('on', on); if (on && Math.floor(t * 4) !== loop.tq) { loop.tq = Math.floor(t * 4); te.textContent = '\u23f1 ' + fmtClock(G.st.time); } }
  if (G.map && G.st) try { Minimap.draw({map: G.map, px: P.x, py: P.y, npcs: G.map.npcs.filter(npcVisible), items: liveItems(), flag, marks: [...digsOn(flag, G.map.id).map(tr => ({x: tr.dig.x, y: tr.dig.y, k: 'x'})), ...(wanderHere() ? [{x: G.night.x, y: G.night.y, k: 'glow'}] : [])], cleared: flag('path_clear'), visited: G.st.visited, fog: G.st.fog, goal: guide.pt, goalMap: guide.map},
    G.mode === 'play' && !(G.enc && G.enc.phase === 'battle') && !UI.titleOpen && !UI.creditsOpen, t); } catch (e) { if (!loop.warned) { loop.warned = true; console.error(e); } }
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => (G.mode === 'play' ? {st: {...G.st, map: G.map.id, x: P.x, y: P.y, face: P.face}} : {}));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data ? hot.data : null);
window.__game = {Creator, Minimap, Sound, G, P, flagSet: (f, v = true) => { G.st.flags[f] = v; }, getMap, enterMap, startEncounter, runScript, action, flag, battleFlow, trainerOpts, Battle, healTeam};
