// HTML overlays: dialog + choices, pause menu, banner, toast, title screen.
import {BADGES, drawBadge} from './badges.js';
import {ITEMS, LOG_HINTS} from './data.js';
import {drawCreature} from './creatures.js';
import {SPECIES, TYPE_NAMES, MOVES, CHART, TYPES, HELD, STAT_NAMES, moveTag} from './battle/data.js';
import {xpToNext, gainXp} from './battle/engine.js';
import {iconCanvas} from './shop.js';
import {achList, drawStamp} from './achievements.js';
import {FIELD, SKILL_ORDER, helperFor, shardCount, SHARD_BONUS, SHARD_TOTAL} from './field.js';
import {TREASURES, piecesHave, mapDone, digFlag, DEX_GIFTS} from './treasure.js';
import {makeCode, receiveCode} from './trade.js';
import {Creator, playerPal} from './look.js';
import {G} from './core.js';
import {drawChar} from './draw.js';
import {PALS, TIPS} from './data.js';
import {Sound} from './audio.js';
import {t, lang, setLang} from './i18n.js';

const $ = id => document.getElementById(id);
const el = {
  dlg: $('dlg'), who: $('who'), txt: $('txt'), more: $('more'), choices: $('choices'),
  banner: $('banner'), bname: $('bname'), bsub: $('bsub'), toast: $('toast'),
  menu: $('menu'), menuList: $('menuList'), menuBody: $('menuBody'),
  title: $('title'), titleBtns: $('titleBtns')
};

// ---------- dialog ----------
const D = {open: false, text: '', shown: 0, res: null, opts: null, sel: 0, showing: false};
function openDlg() { D.open = true; el.dlg.classList.add('on'); }
function setLine(who, text, cls) {
  el.who.textContent = who || '';
  el.txt.className = cls || '';
  D.text = t(text); D.shown = 0; el.txt.textContent = ''; el.more.hidden = true;
  D.opts = null; D.showing = false; el.choices.classList.remove('on'); el.choices.innerHTML = '';
}
function finishTyping() { D.shown = D.text.length; el.txt.textContent = D.text; }
function renderChoices() {
  el.choices.innerHTML = '';
  D.opts.forEach((o, i) => {
    const b = document.createElement('button');
    b.className = 'opt' + (i === D.sel ? ' sel' : '');
    b.textContent = o;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!D.showing) return; D.sel = i; pick(); });
    el.choices.appendChild(b);
  });
  el.choices.classList.add('on'); D.showing = true;
}
function pick() { Sound.sfx('select'); const r = D.res, v = D.sel; D.res = null; D.opts = null; D.showing = false; el.choices.classList.remove('on'); if (r) r(v); }

export const UI = {
  get dialogOpen() { return D.open; },
  get menuOpen() { return M.open; },
  get titleOpen() { return Ti.open; },
  get creditsOpen() { return !!Cr.res; },
  get askOpen() { return !!Ask.res; },
  ask(q, def, opt = {}) {
    $('askQ').textContent = q; const inp = $('askIn'); inp.value = def || ''; inp.placeholder = opt.placeholder || ''; inp.classList.remove('bad'); $('ask').classList.add('on');
    setTimeout(() => { inp.focus(); inp.select(); }, 50);
    return new Promise(res => { Ask.res = res; Ask.def = def || ''; Ask.req = !!opt.required; });
  },
  say(who, text, cls) { openDlg(); setLine(who, text, cls); return new Promise(res => { D.res = res; }); },
  choose(who, text, opts) { openDlg(); setLine(who, text); D.opts = opts.map(t); D.sel = 0; return new Promise(res => { D.res = res; }); },
  close() { D.open = false; el.dlg.classList.remove('on'); el.choices.classList.remove('on'); },
  update(dt) {
    if (!D.open) return;
    if (D.shown < D.text.length) {
      const before = Math.floor(D.shown);
      D.shown = Math.min(D.text.length, D.shown + dt * (Sound.settings.fastText ? 110 : 50));
      el.txt.textContent = D.text.slice(0, Math.floor(D.shown));
      if (Math.floor(D.shown) > before) Sound.blip();
    } else if (D.opts && !D.showing) renderChoices();
    else if (!D.opts && el.more.hidden && D.res) el.more.hidden = false;
  },
  dialogKey(a) {
    if (!D.open || !D.res) return;
    if (a === 'a' || a === 'b') {
      if (D.shown < D.text.length) { finishTyping(); return; }
      if (D.opts) { if (!D.showing) renderChoices(); if (a === 'b') D.sel = D.opts.length - 1; pick(); return; }
      const r = D.res; D.res = null; r();
    } else if (D.showing && (a === 'up' || a === 'down')) {
      D.sel = (D.sel + (a === 'up' ? -1 : 1) + D.opts.length) % D.opts.length; renderChoices(); Sound.sfx('move');
    }
  },

  banner(name, sub) {
    el.bname.textContent = name; el.bsub.textContent = sub || '';
    el.banner.classList.add('on'); document.body.classList.add('bannering'); clearTimeout(UI._bt);
    UI._bt = setTimeout(() => { el.banner.classList.remove('on'); document.body.classList.remove('bannering'); }, 3200);
  },
  toast(msg, ms = 1800) {
    el.toast.textContent = msg; el.toast.classList.add('on'); clearTimeout(UI._tt);
    UI._tt = setTimeout(() => el.toast.classList.remove('on'), ms);
  },

  // First-time tip card: shown once per save for each topic, closes on tap or after a while.
  tip(id) {
    if (!G.st || Sound.settings.tips === false) return;
    G.st.tips = G.st.tips || {};
    if (G.st.tips[id] || !TIPS[id] || Tp.cur === id || Tp.queue.includes(id)) return;
    Tp.queue.push(id); if (Tp.queue.length > 2) Tp.queue.shift();
    if (!Tp.on) nextTip();
  },
  openMenu(st, onSave, goal, onLoad) { M.open = true; M.st = st; M.onSave = onSave; M.goal = goal; M.onLoad = onLoad; M.sel = 0; M.detail = null; el.menu.classList.add('on'); document.body.classList.add('menuopen'); renderMenu(); },
  closeMenu() { if (M.open) Sound.sfx('back'); M.open = false; el.menu.classList.remove('on'); document.body.classList.remove('menuopen'); },
  menuKey(a) {
    if (a === 'b' && M.detail) { M.detail = null; renderMenu(); Sound.sfx('back'); return; }
    if (a === 'up' || a === 'down') { M.detail = null; M.sel = (M.sel + (a === 'up' ? -1 : 1) + MENU.length) % MENU.length; renderMenu(); Sound.sfx('move'); }
    else if (a === 'left' || a === 'right') el.menuBody.scrollBy({top: (a === 'right' ? 1 : -1) * el.menuBody.clientHeight * .6, behavior: 'smooth'});
    else if (a === 'a') activate(M.sel);
    else if (a === 'b' || a === 'menu') UI.closeMenu();
  },

  showTitle(canContinue, cb) {
    Ti.open = true; Ti.cb = cb; Ti.opts = canContinue ? [['continue', 'Continue'], ['new', 'New game']] : [['new', 'New game']]; Ti.sel = 0;
    el.title.classList.add('on'); renderTitle(); renderLangPick();
  },
  hideTitle() { Ti.open = false; el.title.classList.remove('on'); },
  credits(team, name, lead) {
    const c = $('credits'), list = $('crTeam'); if (lead) c.querySelector('.lead').textContent = lead;
    list.innerHTML = '';
    for (const m of team || []) { const li = document.createElement('li'); li.textContent = `${m.name}, level ${m.level}`; list.appendChild(li); }
    $('crName').textContent = name || 'You';
    c.classList.add('on');
    return new Promise(res => { Cr.res = res; });
  },
  creditsKey(a) { if (a === 'a' && Cr.res && Cr.ready) closeCredits(); },
  titleKey(a) {
    if (a === 'up' || a === 'down') { Ti.sel = (Ti.sel + 1) % Ti.opts.length; renderTitle(); Sound.sfx('move'); }
    else if (a === 'a') choose(Ti.sel);
  }
};

// ---------- name prompt ----------
const Ask = {res: null, def: ''};
function submitAsk() {
  if (!Ask.res) return;
  const v = $('askIn').value.replace(/\s+/g, ' ').trim().slice(0, 12) || Ask.def;
  if (!v && Ask.req) { const inp = $('askIn'); inp.classList.remove('bad'); void inp.offsetWidth; inp.classList.add('bad'); inp.placeholder = 'Please type a name'; Sound.sfx('bump'); inp.focus(); return; }
  const r = Ask.res; Ask.res = null; $('ask').classList.remove('on'); $('askIn').blur(); Sound.sfx('select'); r(v);
}
$('askOk').addEventListener('click', submitAsk);
$('askIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitAsk(); } e.stopPropagation(); });

// ---------- credits ----------
const Cr = {res: null, ready: false};
function closeCredits() { Sound.sfx('select'); const r = Cr.res; Cr.res = null; Cr.ready = false; $('credits').classList.remove('on'); if (r) r(); }
$('crBtn').addEventListener('click', () => { if (Cr.res) closeCredits(); });
new MutationObserver(() => { if ($('credits').classList.contains('on')) setTimeout(() => { Cr.ready = true; }, 1200); }).observe($('credits'), {attributes: true});

// ---------- tips ----------
const Tp = {queue: [], on: false, timer: 0, cur: null};
function nextTip() {
  const id = Tp.queue.shift(), box = $('tip');
  if (!id) { Tp.on = false; Tp.cur = null; box.classList.remove('on'); return; }
  Tp.on = true; Tp.cur = id; if (G.st) { G.st.tips = G.st.tips || {}; G.st.tips[id] = true; }
  $('tipTxt').textContent = TIPS[id]; box.classList.add('on'); Sound.sfx('chime');
  clearTimeout(Tp.timer); Tp.timer = setTimeout(closeTip, 9000);
}
function closeTip() { clearTimeout(Tp.timer); $('tip').classList.remove('on'); setTimeout(nextTip, 350); }
$('tip').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); closeTip(); });

// ---------- pause menu ----------
$('cardview').addEventListener('pointerdown', e => { e.preventDefault(); $('cardview').classList.remove('on'); });

// ---------- using items outside battle ----------
const FIELD_USE = {berry: 'mon', super_berry: 'mon', golden_berry: 'mon', tonic: 'mon', revive_seed: 'mon', sun_drop: 'mon', calm_bell: 'self', glow_lure: 'self'};
const HEAL = {berry: 20, super_berry: 60, golden_berry: 9999};
function canUse(id, m) {
  if (HEAL[id]) return m.hp > 0 && m.hp < m.stats.hp;
  if (id === 'tonic') return m.hp > 0 && !!m.status;
  if (id === 'revive_seed') return m.hp <= 0;
  if (id === 'sun_drop') return m.level < 50;
  return false;
}
function useOn(id, m) {
  const st = M.st; if (!(st.bag[id] > 0) || !canUse(id, m)) return;
  st.bag[id]--; Sound.sfx(id === 'sun_drop' ? 'levelup' : 'heal');
  if (HEAL[id]) { const a = Math.min(HEAL[id], m.stats.hp - m.hp); m.hp += a; M.useMsg = `${m.name} got back ${a} HP.`; }
  else if (id === 'tonic') { m.status = null; M.useMsg = `${m.name} feels fine again.`; }
  else if (id === 'revive_seed') { m.hp = Math.ceil(m.stats.hp / 2); m.status = null; M.useMsg = `${m.name} is back on its feet!`; }
  else if (id === 'sun_drop') {
    const ev = gainXp(m, Math.max(1, xpToNext(m.level) - m.xp)), learned = ev.filter(e => e.t === 'learn').map(e => MOVES[e.move].name);
    M.useMsg = `${m.name} grew to level ${m.level}!` + (learned.length ? ` It learned ${learned.join(', ')}.` : '') + (m.canEvolve ? ' It is ready to evolve! Win any battle to see it happen.' : '') + (m.pendingLearn.length ? ' It wants to learn a new move after the next battle.' : '');
  }
  if (!(st.bag[id] > 0)) M.useItem = null;
  renderMenu();
}
function useSelf(id) {
  const st = M.st; if (!(st.bag[id] > 0)) return;
  st.bag[id]--; Sound.sfx('chime');
  if (id === 'calm_bell') { st.calm = (st.calm || 0) + 120; M.useMsg = 'The bell chimes softly. Wild creatures will keep away for a while.'; }
  if (id === 'glow_lure') { st.lure = (st.lure || 0) + 80; M.useMsg = 'A shimmering scent drifts out. Glowing creatures may be close!'; }
}
export const DIFFS = ['easy', 'normal', 'hard'];
export const DIFF_NAME = {easy: 'Easy', normal: 'Normal', hard: 'Hard'};
export const DIFF_INFO = {easy: 'Easy: foes are weaker, more XP and easier catches.', normal: 'Normal: the adventure as intended.', hard: 'Hard: tougher trainers who heal in battle.'};
const MENU = ['Journal', 'Team', 'Bag', 'Card', 'Stamps', 'Save', 'Settings', 'Close'];
const M = {open: false, sel: 0, st: null, onSave: null, onLoad: null, detail: null};
const TRAINER_FLAGS = ['beat_selene', 'beat_nico', 'beat_bram', 'beat_nico2', 'beat_tove', 'beat_marla', 'beat_poppy', 'beat_jo', 'beat_wade', 'beat_ruby', 'beat_nico_final', 'beat_sol',
  'beat_rosa', 'beat_theo', 'beat_fern', 'beat_nia', 'beat_bo', 'beat_maris', 'beat_ned', 'beat_pia', 'beat_volta', 'beat_ola', 'beat_gus', 'beat_brann'];
const BADGE_LIST = [['badge_bloom', 'Bloom', '#4f9a3c'], ['badge_tide', 'Tide', '#3a87c2'], ['badge_spark', 'Spark', '#d9a514'], ['badge_stone', 'Stone', '#8a6a44']];
const EVOS = () => new Set(Object.values(SPECIES).filter(x => x.evolve).map(x => x.evolve.to));
const logIds = () => { const ev = EVOS(), ids = []; for (const k of Object.keys(SPECIES)) { if (ev.has(k)) continue; for (let c = k; c; c = SPECIES[c].evolve && SPECIES[c].evolve.to) ids.push(c); } return ids; };
const wildIds = () => { const ev = EVOS(); return Object.keys(SPECIES).filter(k => SPECIES[k].catch > 0 && !ev.has(k)); };
const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const chip = t => mk('span', 'chip ' + (t || 'none'), t ? TYPE_NAMES[t] : 'Plain');
const itemInfo = id => ITEMS[id] || HELD[id] || {name: id, desc: ''};
const fmtTime = sec => { const m = Math.floor((sec || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

function creatureCanvas(id, w, h, s, opt = {}) {
  const cv = mk('canvas'); cv.width = w * 2; cv.height = h * 2; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const g = cv.getContext('2d'); g.scale(2, 2); drawCreature(g, id, w / 2, h - 10, s, 1.2, opt); return cv;
}

// One creature's page: from the Journal (a species) or from Team (your own creature).
function renderDetail(body) {
  const d = M.detail, st = M.st, mon = d.kind === 'mon' ? st.team[d.idx] : null, id = mon ? mon.species : d.id, sp = SPECIES[id];
  const caught = mon || (st.caught || {})[id];
  const back = mk('button', 'setb small back', '\u2190 Back'); back.addEventListener('click', () => { Sound.sfx('back'); M.detail = null; renderMenu(); }); body.appendChild(back);
  const head = mk('div', 'dhead');
  head.appendChild(creatureCanvas(id, 112, 96, .82, caught ? {glow: mon && mon.glow} : {tint: '43,42,36,1'}));
  const info = mk('div', 'dinfo');
  info.appendChild(mk('b', 'dname', mon ? mon.name : sp.name));
  if (mon && mon.name !== sp.name) info.appendChild(mk('small', 'hint2', sp.name));
  const chips = mk('div', 'bchips'); chips.appendChild(chip(sp.type)); if (mon) chips.appendChild(mk('span', 'chip lvc', 'Lv ' + mon.level)); if (mon && mon.glow) chips.appendChild(mk('span', 'chip glowc', 'Glowing'));
  info.append(chips, mk('small', 'drole', sp.role));
  head.appendChild(info); body.appendChild(head);
  // matchups
  const row = (label, types) => { if (!types.length) return; const r = mk('div', 'drow'); r.appendChild(mk('span', 'dlab', label)); for (const t of types) r.appendChild(chip(t)); body.appendChild(r); };
  row('Strong against', TYPES.filter(x => CHART[sp.type][x] === 2));
  row('Weak to', TYPES.filter(x => CHART[x][sp.type] === 2));
  row('Resists', TYPES.filter(x => CHART[x][sp.type] === .5));
  if (!caught) { body.appendChild(mk('p', 'hint2', (LOG_HINTS[id] || '') + ' Catch one to see its stats and moves.')); return; }
  // stats
  body.appendChild(mk('p', 'sub2', mon ? 'Stats' : 'Base stats'));
  const stats = mon ? mon.stats : sp.base, scale = mon ? (mon.level + 2) / 7 * 40 : 40;
  for (const k of ['hp', 'atk', 'def', 'spd']) {
    const r = mk('div', 'dstat'); r.appendChild(mk('span', 'dlab', k === 'hp' ? 'HP' : STAT_NAMES[k]));
    const bar = mk('div', 'sbar'), f = mk('i'); f.style.width = Math.min(100, stats[k] / scale * 100) + '%'; bar.appendChild(f);
    r.append(bar, mk('b', '', mon && k === 'hp' ? `${mon.hp}/${stats.hp}` : String(stats[k]))); body.appendChild(r);
  }
  if (mon) body.appendChild(mk('small', 'hint2', `XP ${mon.xp} / ${xpToNext(mon.level)} to level ${mon.level + 1}`));
  if (mon && mon.from) body.appendChild(mk('small', 'hint2', `Traded from ${mon.from}`));
  if (mon) {
    const hz = Math.min(5, Math.floor((mon.friend || 0) / 51)), fr = mk('div', 'drow');
    fr.append(mk('span', 'dlab', 'Friendship'), mk('span', 'hearts', '\u2665'.repeat(hz) + '\u2661'.repeat(5 - hz)));
    body.appendChild(fr);
    body.appendChild(mk('small', 'hint2', ['Still getting to know you.', 'Warming up to you.', 'Happy to be on your team.', 'Trusts you a lot. It may hang on with 1 HP to keep fighting for you.', 'A true friend. It often hangs on for you.', 'Best friends. It would do anything for you.'][hz] + ' Battles, walks and chats build friendship.'));
  }
  // moves
  body.appendChild(mk('p', 'sub2', mon ? 'Moves' : 'Moves it learns'));
  const list = mon ? mon.moves.map(x => [null, x.id, x.uses]) : sp.learn.map(([l, m]) => [l, m]);
  for (const [l, m, uses] of list) {
    const mv = MOVES[m], r = mk('div', 'dmove' + (mv.sig ? ' sig' : ''));
    r.append(mk('b', '', (l != null ? 'Lv ' + l + '  ' : '') + mv.name), chip(mv.type), mk('small', '', moveTag(mv) + (uses != null ? ' \u00b7 ' + uses + '/' + mv.uses : '')));
    body.appendChild(r);
  }
  // evolution + habitat
  const from = Object.keys(SPECIES).find(k => SPECIES[k].evolve && SPECIES[k].evolve.to === id);
  if (sp.evolve) body.appendChild(mk('p', 'hint2', `Evolves into ${(st.seen || {})[sp.evolve.to] ? SPECIES[sp.evolve.to].name : '???'} at level ${sp.evolve.at}.`));
  if (from) body.appendChild(mk('p', 'hint2', `Evolves from ${SPECIES[from].name}.` + (sp.sig ? ` Learns its signature move, ${MOVES[sp.sig].name}, at level ${sp.learn.find(([, m]) => m === sp.sig)[0]}.` : '')));
  if (LOG_HINTS[id]) body.appendChild(mk('p', 'hint2', 'Where: ' + LOG_HINTS[id]));
  if (!mon) return;
  // held item + lead
  body.appendChild(mk('p', 'sub2', 'Held item'));
  const h = mon.held && HELD[mon.held];
  body.appendChild(mk('p', 'hint2', h ? `${h.name}: ${h.desc}` : 'Nothing. A held item works in every battle and is never used up.'));
  const bag = st.bag, owned = Object.keys(HELD).filter(k => bag[k] > 0);
  const actions = mk('div', 'coderow');
  if (h) { const tb = mk('button', 'setb small', 'Take back'); tb.addEventListener('click', () => { bag[mon.held] = (bag[mon.held] || 0) + 1; UI.toast(`Took the ${h.name}`); mon.held = null; Sound.sfx('select'); renderMenu(); }); actions.appendChild(tb); }
  if (d.idx > 0) { const lb = mk('button', 'setb small', 'Make lead'); lb.addEventListener('click', () => { st.team.unshift(st.team.splice(d.idx, 1)[0]); d.idx = 0; UI.toast(mon.name + ' now leads'); Sound.sfx('select'); renderMenu(); }); actions.appendChild(lb); }
  if (actions.children.length) body.appendChild(actions);
  body.appendChild(mk('p', 'sub2', 'Trade code'));
  body.appendChild(mk('p', 'hint2', 'Send a friend a twin of this creature. Yours stays with you.'));
  { const tr = mk('div', 'coderow'), ta = mk('textarea'); ta.rows = 2; ta.readOnly = true; ta.spellcheck = false; ta.placeholder = 'Your trade code appears here';
    const mb = mk('button', 'setb small', 'Make code'); mb.addEventListener('click', () => { const code = makeCode(mon, st); ta.value = code; ta.select(); Sound.sfx('select'); try { navigator.clipboard.writeText(code).then(() => UI.toast('Trade code copied'), () => UI.toast('Copy the selected code')); } catch (e) { UI.toast('Copy the selected code'); } });
    tr.appendChild(mb); body.append(ta, tr); }
  if (owned.length) {
    body.appendChild(mk('small', 'hint2', h ? 'Swap for:' : 'Give it:'));
    for (const k of owned) {
      const gb = mk('button', 'item give'); gb.append(mk('b', '', HELD[k].name), mk('span', '', '\u00d7' + bag[k]), mk('small', '', HELD[k].desc));
      gb.addEventListener('click', () => { if (mon.held) bag[mon.held] = (bag[mon.held] || 0) + 1; bag[k]--; mon.held = k; Sound.sfx('item'); UI.toast(`${mon.name} is holding the ${HELD[k].name}`); renderMenu(); });
      body.appendChild(gb);
    }
  }
}

// Trainer card, drawn to an image so it can be saved or shared.
function cardImage() {
  const st = M.st, f = st.flags || {}, W = 640, H = 380, cv = mk('canvas'); cv.width = W * 2; cv.height = H * 2;
  const g = cv.getContext('2d'); g.scale(2, 2);
  const rrect = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  rrect(0, 0, W, H, 26, '#2b2a24'); rrect(6, 6, W - 12, H - 12, 22, '#fff8e8');
  const hg = g.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, '#2a9d8f'); hg.addColorStop(1, '#3d8f9e');
  g.save(); g.beginPath(); g.roundRect(6, 6, W - 12, 64, [22, 22, 0, 0]); g.clip(); g.fillStyle = hg; g.fillRect(0, 0, W, 70);
  for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.arc(40 + i * 60, 60, 26, 0, Math.PI * 2); g.fill(); } g.restore();
  g.fillStyle = '#fff8e8'; g.font = '900 26px Nunito, system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillText('Lumen Isle Trainer Card', 28, 38);
  rrect(24, 88, 150, 170, 18, '#e9f4e2');
  const old = G.ctx; G.ctx = g; g.save(); g.translate(99, 240); g.scale(2.1, 2.1); drawChar(0, 0, 'down', 0, false, playerPal(st.look), 1.2); g.restore(); G.ctx = old;
  g.fillStyle = '#2b2a24'; g.font = '900 30px Nunito, system-ui, sans-serif'; g.fillText(st.name || 'Trainer', 196, 108);
  BADGES.forEach((b, i) => drawBadge(g, b.id, 474 + i * 42, 106, 17, {locked: !f[b.flag], t: i * .7}));
  const wild = wildIds(), caught = wild.filter(k => (st.caught || {})[k]).length, logs = logIds(), seen = logs.filter(k => (st.seen || {})[k]).length;
  const lines = [['Play time', fmtTime(st.time)], ['Creatures caught', `${Object.keys(st.caught || {}).length} kinds (${caught} of ${wild.length} wild)`], ['Creature log', `${seen} of ${logs.length} seen`],
    ['Trainers beaten', `${TRAINER_FLAGS.filter(x => f[x]).length} of ${TRAINER_FLAGS.length}`], ['Glowing finds', String(st.glowCaught || 0)], ['Challenge record', `${st.towerBest || 0} wins in a row`], ['Shells', String(st.shells || 0)]];
  g.font = '800 15px Nunito, system-ui, sans-serif';
  lines.forEach(([k, v], i) => { const y = 140 + i * 20.5; g.fillStyle = '#6b6452'; g.fillText(k, 196, y); g.fillStyle = '#2b2a24'; g.font = '900 15px Nunito, system-ui, sans-serif'; g.fillText(v, 352, y); g.font = '800 15px Nunito, system-ui, sans-serif'; });
  const stamps = [['light_on', 'Lighthouse lit'], ['beat_selene', 'Moon champion'], ['beat_nico_final', 'Best rival'], ['beat_sol', 'Ridge champion'], ['log_reward', 'Glow Charm']];
  stamps.forEach(([fl, label], i) => {
    const x = 34 + i * 120, y = 282, on = !!f[fl];
    rrect(x, y, 108, 26, 13, on ? '#ffd84a' : '#ece3cf'); g.fillStyle = on ? '#2b2a24' : '#a39b90'; g.font = '900 12px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText((on ? '\u2605 ' : '') + label, x + 54, y + 14); g.textAlign = 'left';
  });
  const slot = (W - 48) / Math.max(4, Math.min(5, (st.team || []).length));
  (st.team || []).slice(0, 5).forEach((m, i) => { const x = 24 + i * slot + 26; drawCreature(g, m.species, x, 366, .4, 1.2, {glow: m.glow}); g.fillStyle = '#2b2a24'; g.font = '900 12px Nunito, system-ui, sans-serif'; g.fillText(`${m.name} Lv ${m.level}`, x + 24, 352, slot - 52); });
  return cv;
}
function renderCard(body) {
  body.appendChild(mk('p', 'mh', 'Trainer card'));
  const cv = cardImage(), url = cv.toDataURL('image/png'), img = mk('img', 'cardimg'); img.src = url; img.alt = 'Your trainer card'; body.appendChild(img);
  img.addEventListener('click', () => { const v = $('cardview'); $('cardBig').src = url; v.classList.add('on'); Sound.sfx('select'); });
  const row = mk('div', 'coderow');
  const dl = mk('a', 'setb small', 'Save image'); dl.href = url; dl.download = 'lumen-isle-trainer-card.png'; row.appendChild(dl);
  if (navigator.share) {
    const sh = mk('button', 'setb small', 'Share');
    sh.addEventListener('click', () => cv.toBlob(b => {
      const file = new File([b], 'lumen-isle-trainer-card.png', {type: 'image/png'});
      const data = navigator.canShare && navigator.canShare({files: [file]}) ? {files: [file], title: 'My Lumen Isle trainer card'} : {title: 'Lumen Isle', text: `I have caught ${Object.keys(M.st.caught || {}).length} kinds of creatures on Lumen Isle!`};
      navigator.share(data).catch(() => {});
    }));
    row.appendChild(sh);
  }
  body.appendChild(row);
  body.appendChild(mk('p', 'hint2', 'Tap the card to see it big. On a phone you can press and hold it to save it.'));
}
function renderMenu() {
  el.menuList.innerHTML = '';
  MENU.forEach((m, i) => {
    const b = document.createElement('button');
    b.className = 'mi' + (i === M.sel ? ' sel' : ''); b.textContent = m;
    b.addEventListener('click', () => { M.sel = i; M.detail = null; renderMenu(); activate(i); });
    el.menuList.appendChild(b);
  });
  const body = el.menuBody; body.innerHTML = '';
  const p = (t, cls) => { const e = document.createElement('p'); e.textContent = t; if (cls) e.className = cls; body.appendChild(e); };
  if (M.detail && (MENU[M.sel] === 'Journal' || MENU[M.sel] === 'Team')) { renderDetail(body); return; }
  if (MENU[M.sel] === 'Card') { renderCard(body); return; }
  if (MENU[M.sel] === 'Stamps') {
    const list = achList(M.st, {badges: () => ['badge_bloom', 'badge_tide', 'badge_spark', 'badge_stone'].filter(b => (M.st.flags || {})[b]).length}), n = list.filter(a => a.done).length;
    p('Stamps', 'mh'); p(`${n} of ${list.length} collected. Every stamp pays out shells the moment you earn it.`, 'hint2');
    const grid = mk('div', 'stamps');
    for (const a of list) {
      const card = mk('div', 'stamp' + (a.done ? ' done' : '')), c = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2);
      c.width = c.height = 48 * dpr; c.style.width = c.style.height = '48px'; const g = c.getContext('2d'); g.scale(dpr, dpr); drawStamp(g, a, 24, 24, 21, a.done);
      const tx = mk('div', 'stx'); tx.append(mk('b', '', a.name), mk('small', '', a.desc));
      const bar = mk('div', 'sbar'), fill = mk('i'); fill.style.width = Math.round(a.cur / a.goal * 100) + '%'; bar.appendChild(fill);
      tx.append(bar, mk('span', 'srw', a.done ? `Earned \u00b7 +${a.reward} shells` : `${a.cur} / ${a.goal} \u00b7 reward ${a.reward} shells`));
      card.append(c, tx); grid.appendChild(card);
    }
    body.appendChild(grid); return;
  }
  if (MENU[M.sel] === 'Journal') {
    p((M.st.name ? M.st.name + '\u2019s journal' : 'Journal'), 'mh');
    p('Next', 'sub2'); p(M.goal || '', 'goal');
    const fl0 = M.st.flags || {}, nb = BADGES.filter(b => fl0[b.flag]).length;
    p(`Badges (${nb} of 4)`, 'sub2');
    const bc = mk('div', 'bcase');
    for (const b of BADGES) {
      const got = !!fl0[b.flag], slot = mk('div', 'bslot' + (got ? ' got' : '')), c = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2);
      c.width = 64 * dpr; c.height = 64 * dpr; c.style.width = '52px'; c.style.height = '52px';
      const g = c.getContext('2d'); g.scale(dpr * 52 / 64, dpr * 52 / 64); drawBadge(g, b.id, 32, 31, 24, {locked: !got, t: 1.2});
      slot.append(c, mk('b', '', got ? b.name.replace(' Badge', '') : '???'), mk('span', '', got ? b.leader : b.where.split(', ')[1]));
      bc.appendChild(slot);
    }
    body.appendChild(bc);
    const f = M.st.flags || {}, qs = [];
    if (f.quest_bees) qs.push(['Hana\u2019s runaway bees (Sunpetal Meadow)', f.hana_done ? 'Done' : `${['bee1', 'bee2', 'bee3'].filter(b => f[b]).length} of 3 caught` + (['bee1', 'bee2', 'bee3'].every(b => f[b]) ? ', bring them home' : '')]);
    if (f.quest_glass) qs.push(['Mira\u2019s sea glass (Saltspray Shore)', f.mira_done ? 'Done' : `${(M.st.bag.seaglass || 0)} of 3 found` + ((M.st.bag.seaglass || 0) >= 3 ? ', bring them back' : '')]);
    if (f.log_quest || f.log_reward) qs.push(['\u2605 Bonus: Henrik\u2019s creature log', f.log_reward ? 'Done' : `${wildIds().filter(k => (M.st.caught || {})[k]).length} of ${wildIds().length} wild kinds caught`]);
    if (f.light_on) qs.push(['Lighthouse Challenge (talk to Tove)', `Best streak: ${M.st.towerBest || 0}`]);
    if (qs.length) {
      p('Side quests', 'sub2');
      for (const [q, st2] of qs) { const r = mk('div', 'quest' + (st2 === 'Done' ? ' done' : '')); r.append(mk('b', '', q), mk('small', '', st2)); body.appendChild(r); }
    }
    if (f.has_starter) {
      const wc = wildIds().filter(k => (M.st.caught || {})[k]).length, nx = DEX_GIFTS.find(g => wc < g.n), ready = DEX_GIFTS.filter(g => wc >= g.n && !f['dex_' + g.n]).length;
      const r = mk('div', 'quest ' + (ready ? 'ready' : nx ? 'locked' : 'done'));
      r.append(mk('b', '', 'Henrik\u2019s log prizes'), mk('small', '', ready ? 'A prize is waiting at Henrik\u2019s!' : nx ? `${wc} kinds caught \u00b7 next prize at ${nx.n}` : 'All prizes collected'));
      if (!qs.length) p('Side quests', 'sub2');
      body.appendChild(r);
    }
    const trs = TREASURES.filter(tr => piecesHave(k => !!f[k], tr) > 0);
    if (trs.length) {
      p('Treasure maps', 'sub2');
      for (const tr of trs) {
        const have = piecesHave(k => !!f[k], tr), done = mapDone(k => !!f[k], tr), dug = !!f[digFlag(tr)], r = mk('div', 'quest ' + (dug ? 'done' : done ? 'ready' : 'locked'));
        r.append(mk('b', '', tr.name), mk('small', '', dug ? 'Dug up!' : done ? tr.hint : `${have} of ${tr.pieces.length} halves found`)); body.appendChild(r);
      }
    }
    p('Field skills', 'sub2');
    for (const c of SKILL_ORDER) {
      const fs = FIELD[c], m = helperFor(M.st, fs.type), r = mk('div', 'quest ' + (m ? 'ready' : 'locked'));
      r.append(mk('b', '', fs.label), mk('small', '', m ? `Ready: ${m.name}` : fs.needTeam)); body.appendChild(r);
    }
    const sc = shardCount(M.st);
    p(`Lumen shards (${sc} of ${SHARD_TOTAL})`, 'sub2');
    for (const b of SHARD_BONUS) { const on = sc >= b.n, r = mk('div', 'quest ' + (on ? 'ready' : 'locked')); r.append(mk('b', '', on ? '\u25c6 ' + b.name : b.name), mk('small', '', on ? b.desc : `At ${b.n} shards: ${b.desc}`)); body.appendChild(r); }
    const ids = logIds();
    const seen = M.st.seen || {}, caught = M.st.caught || {};
    p(`Creature log: ${ids.filter(i => caught[i]).length} caught, ${ids.filter(i => seen[i]).length} seen of ${ids.length}`, 'sub2');
    const grid = document.createElement('div'); grid.className = 'log';
    for (const id of ids) {
      const c = document.createElement(seen[id] ? 'button' : 'div'); c.className = 'lc' + (caught[id] ? ' got' : '');
      if (seen[id]) c.addEventListener('click', () => { Sound.sfx('select'); M.detail = {kind: 'species', id}; renderMenu(); el.menuBody.scrollTop = 0; });
      const cv = document.createElement('canvas'); cv.width = 112; cv.height = 96;
      const g = cv.getContext('2d'); g.scale(2, 2);
      if (seen[id]) drawCreature(g, id, 28, 44, .5, 1.2, caught[id] ? {} : {tint: '43,42,36,1'});
      const n = document.createElement('b'); n.textContent = seen[id] ? SPECIES[id].name : '???';
      c.append(cv, n);
      if (seen[id] && LOG_HINTS[id]) c.title = LOG_HINTS[id];
      grid.appendChild(c);
    }
    body.appendChild(grid);
    p('Dark shapes are creatures you have seen but not caught yet. Tap any creature for its page.', 'hint2');
  }
  else if (MENU[M.sel] === 'Team') {
    p('Team', 'mh');
    const team = M.st.team || [];
    if (!team.length) p('No partner creatures yet. Henrik, Nico\u2019s dad, wanted to see you.');
    team.forEach((m, i) => {
      const row = document.createElement('button'); row.className = 'tm' + (i === 0 ? ' lead' : '');
      const top = document.createElement('div'); top.className = 'tmt';
      const nm = document.createElement('b'); nm.textContent = m.name;
      const lv = document.createElement('span'); lv.textContent = 'Lv ' + m.level;
      const ch = document.createElement('span'); ch.className = 'chip ' + SPECIES[m.species].type; ch.textContent = TYPE_NAMES[SPECIES[m.species].type];
      top.append(nm, ch);
      if (m.glow) { const gc = document.createElement('span'); gc.className = 'chip glowc'; gc.textContent = 'Glowing'; top.appendChild(gc); }
      top.appendChild(lv);
      const bar = document.createElement('div'); bar.className = 'bbar'; const f = document.createElement('i'); const pct = m.hp / m.stats.hp;
      f.style.width = (pct * 100) + '%'; f.className = pct < .25 ? 'low' : pct < .5 ? 'mid' : ''; bar.appendChild(f);
      const sub = document.createElement('small'); sub.textContent = (m.hp <= 0 ? 'Fainted' : `HP ${m.hp}/${m.stats.hp}`) + (m.held && HELD[m.held] ? ' \u00b7 holds ' + HELD[m.held].name : '') + ' \u00b7 ' + m.moves.map(x => MOVES[x.id].name).join(', ');
      row.append(top, bar, sub);
      row.addEventListener('click', () => { Sound.sfx('select'); M.detail = {kind: 'mon', idx: i}; renderMenu(); el.menuBody.scrollTop = 0; });
      body.appendChild(row);
    });
    if (team.length) p('Tap a creature for its page: stats, moves, held item, or to make it lead.', 'hint2');
    if ((M.st.box || []).length) p(`Storage box at Henrik's: ${M.st.box.length}`, 'hint2');
    p('Receive a trade code', 'sub2');
    p('Paste a code from a friend to welcome their creature\u2019s twin. Open one of your creatures to make your own code.', 'hint2');
    { const ta = mk('textarea'); ta.rows = 2; ta.spellcheck = false; ta.placeholder = 'Paste a trade code here';
      const rb = mk('button', 'setb small', 'Receive'), row = mk('div', 'coderow');
      rb.addEventListener('click', () => {
        const r = receiveCode(M.st, ta.value);
        if (!r.ok) { Sound.sfx('back'); UI.toast(r.msg, 3600); return; }
        Sound.sfx('levelup'); UI.toast(r.toTeam ? `${r.mon.name} joined your team!` : `${r.mon.name} went to the storage box at Henrik's.`, 3600);
        if (M.onSave) M.onSave(); renderMenu();
      });
      row.appendChild(rb); body.append(ta, row); }
  }
  else if (MENU[M.sel] === 'Bag') {
    p('Bag', 'mh');
    p(`Shells: ${M.st.shells || 0}`, 'shells');
    const items = Object.entries(M.st.bag).filter(([, n]) => n > 0);
    if (!items.length) p('Your bag is empty. Keep an eye out for pouches lying in the grass.');
    if (M.useMsg) { p(M.useMsg, 'usemsg'); M.useMsg = ''; }
    if (M.st.calm > 0) p(`Calm Bell: ${M.st.calm} quiet steps left.`, 'hint2');
    if (M.st.lure > 0) p(`Glow Lure: ${M.st.lure} glowing steps left.`, 'hint2');
    for (const [id, n] of items) {
      const row = document.createElement('div'); row.className = 'item withicon';
      const ic = iconCanvas(id, 34); ic.className = 'iic';
      const nm = document.createElement('b'); nm.textContent = itemInfo(id).name + (HELD[id] ? ' (held item)' : '');
      const ct = document.createElement('span'); ct.textContent = '×' + n;
      const ds = document.createElement('small'); ds.textContent = itemInfo(id).desc + (HELD[id] ? ' Give it to a creature from its page in Team.' : '');
      row.append(ic, nm, ct, ds);
      if (FIELD_USE[id]) {
        const ub = mk('button', 'setb small useb', M.useItem === id ? 'Cancel' : 'Use');
        ub.addEventListener('click', () => { Sound.sfx('select'); if (FIELD_USE[id] === 'self') { useSelf(id); } else M.useItem = M.useItem === id ? null : id; renderMenu(); });
        row.appendChild(ub);
      }
      body.appendChild(row);
      if (M.useItem === id) {
        const pick = mk('div', 'usepick'); pick.appendChild(mk('small', '', 'Use it on:'));
        for (const m of M.st.team) {
          const ok = canUse(id, m), b2 = mk('button', 'setb small', `${m.name}  ${m.hp}/${m.stats.hp} HP${m.status ? ' · ' + m.status.id : ''}${id === 'sun_drop' ? ' · Lv ' + m.level : ''}`);
          b2.disabled = !ok; b2.addEventListener('click', () => useOn(id, m)); pick.appendChild(b2);
        }
        body.appendChild(pick);
      }
    }
  } else if (MENU[M.sel] === 'Save') { p('Save', 'mh'); p('Saves your progress in this browser. The game also saves on its own whenever you change area.'); }
  else if (MENU[M.sel] === 'Settings') {
    p('Settings', 'mh');
    const tog = (label, key, onTxt, offTxt) => {
      const b = document.createElement('button'); b.className = 'setb';
      const l = document.createElement('span'); l.textContent = label; const v = document.createElement('b'); v.textContent = Sound.settings[key] ? onTxt : offTxt;
      b.append(l, v); b.addEventListener('click', () => { Sound.set(key, !Sound.settings[key]); Sound.unlock(); Sound.sfx('select'); renderMenu(); });
      body.appendChild(b);
    };
    tog('Music', 'music', 'On', 'Off'); tog('Sound effects', 'sfx', 'On', 'Off'); tog('Text speed', 'fastText', 'Fast', 'Normal'); tog('Mini map', 'minimap', 'On', 'Off'); tog('First-time tips', 'tips', 'On', 'Off'); tog('Quest guide', 'guide', 'On', 'Off'); tog('Speedrun timer', 'timer', 'On', 'Off');
    { const lb = mk('button', 'setb', null); lb.append(mk('span', '', 'Your look'), mk('b', '', 'Change')); lb.addEventListener('click', async () => { Sound.sfx('select'); el.menu.classList.remove('on'); const nl = await Creator.show(M.st.look, Sound, 'Change your look'); M.st.look = nl; el.menu.classList.add('on'); renderMenu(); }); body.appendChild(lb); }
    { const lb = mk('button', 'setb', null); lb.append(mk('span', '', 'Language'), mk('b', '', lang() === 'de' ? 'Deutsch' : 'English')); lb.addEventListener('click', () => { setLang(lang() === 'de' ? 'en' : 'de'); Sound.sfx('select'); renderMenu(); }); body.appendChild(lb); }
    { const cur = DIFFS.includes(M.st.diff) ? M.st.diff : 'normal', db = mk('button', 'setb', null); db.append(mk('span', '', 'Difficulty'), mk('b', '', DIFF_NAME[cur])); db.addEventListener('click', () => { M.st.diff = DIFFS[(DIFFS.indexOf(cur) + 1) % 3]; Sound.sfx('select'); UI.toast(DIFF_INFO[M.st.diff], 3200); renderMenu(); }); body.appendChild(db); }
    p('Save code', 'sub2');
    p('Move your adventure to another device: copy the code here, then paste it there.', 'hint2');
    const row = document.createElement('div'); row.className = 'coderow';
    const ta = document.createElement('textarea'); ta.id = 'saveCode'; ta.rows = 2; ta.placeholder = 'Paste a save code here'; ta.spellcheck = false;
    const cp = document.createElement('button'); cp.className = 'setb small'; cp.textContent = 'Copy my code';
    cp.addEventListener('click', () => {
      if (M.onSave) M.onSave();
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(M.st))));
      ta.value = code; ta.select();
      const ok = () => UI.toast('Save code copied'), no = () => UI.toast('Copy the selected code');
      try { navigator.clipboard.writeText(code).then(ok, no); } catch (e) { no(); }
    });
    const ld = document.createElement('button'); ld.className = 'setb small'; ld.textContent = 'Load code';
    ld.addEventListener('click', () => {
      try {
        const st = JSON.parse(decodeURIComponent(escape(atob(ta.value.trim()))));
        if (!st || !st.map || !Array.isArray(st.team)) throw new Error('bad');
        if (M.onLoad) M.onLoad(st); UI.toast('Save loaded');
      } catch (e) { UI.toast("That code doesn't look right"); }
    });
    row.append(cp, ld); body.append(ta, row);
  }
  else { p('Close', 'mh'); p('Back to the island.'); }
}
function activate(i) {
  if (MENU[i] === 'Settings') { Sound.set('music', !Sound.settings.music); Sound.sfx('select'); renderMenu(); return; }
  if (MENU[i] === 'Save') { const ok = M.onSave && M.onSave(); UI.toast(ok ? 'Game saved' : 'Saving is not available here'); }
  else if (MENU[i] === 'Close') UI.closeMenu();
}

// ---------- title ----------
const Ti = {open: false, sel: 0, opts: [], cb: null};
function renderTitle() {
  el.titleBtns.innerHTML = '';
  Ti.opts.forEach(([, label], i) => {
    const b = document.createElement('button');
    b.className = 'tb' + (i === Ti.sel ? ' sel' : ''); b.textContent = label;
    b.addEventListener('click', () => { Ti.sel = i; choose(i); });
    el.titleBtns.appendChild(b);
  });
}
function renderLangPick() { document.querySelectorAll('#langPick button').forEach(b => b.classList.toggle('on', b.dataset.l === lang())); }
document.querySelectorAll('#langPick button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); setLang(b.dataset.l); Sound.sfx('select'); renderLangPick(); renderTitle(); }));
function choose(i) { Sound.sfx('select'); const cb = Ti.cb; UI.hideTitle(); if (cb) cb(Ti.opts[i][0]); }
