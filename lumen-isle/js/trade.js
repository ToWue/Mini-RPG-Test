// Trade codes: send a friend a twin of one of your creatures as a short code.
// Your creature stays with you. Each code works once per save, and not in the save that made it.
import {SPECIES, MOVES} from './battle/data.js';
import {createMon} from './battle/engine.js';
import {teamMax} from './field.js';

const chk = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36).padStart(7, '0').slice(-5); };
const enc = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
export const newTid = () => Math.random().toString(36).slice(2, 8);

export function makeCode(mon, st) {
  const nick = mon.name !== SPECIES[mon.species].name ? mon.name : '';
  const body = enc(JSON.stringify([1, mon.species, mon.level, mon.glow ? 1 : 0, nick, mon.moves.map(m => m.id), (st.name || '').slice(0, 16), st.tid || '', Math.floor(Math.random() * 1e6)]));
  return `LUMEN-${body}-${chk(body)}`;
}
export function readCode(code) {
  const m = /^LUMEN-([A-Za-z0-9_-]+)-([a-z0-9]{5})$/.exec(String(code || '').replace(/\s+/g, ''));
  if (!m || chk(m[1]) !== m[2]) return null;
  let p; try { p = JSON.parse(dec(m[1])); } catch (e) { return null; }
  const [v, sp, lv, glow, nick, moves, from, tid] = p;
  if (v !== 1 || !SPECIES[sp] || !Number.isInteger(lv) || lv < 1 || lv > 100 || !Array.isArray(moves) || !moves.length || moves.some(id => !MOVES[id])) return null;
  return {sp, lv, glow: !!glow, nick: typeof nick === 'string' ? nick.slice(0, 16) : '', moves: moves.slice(0, 4), from: String(from || '').slice(0, 16), tid: String(tid || ''), key: m[2] + m[1].slice(-6)};
}
// Returns {ok, msg, mon}. Adds the creature to the team, or to the storage box when the team is full.
export function receiveCode(st, code) {
  const r = readCode(code);
  if (!r) return {ok: false, msg: "That code doesn't look right. Check that you copied all of it."};
  if (r.tid && r.tid === st.tid) return {ok: false, msg: 'That is your own trade code. Send it to a friend!'};
  st.traded = st.traded || [];
  if (st.traded.includes(r.key)) return {ok: false, msg: 'You already received this creature.'};
  const mon = createMon(r.sp, r.lv, {glow: r.glow, name: r.nick || undefined});
  mon.moves = r.moves.map(id => ({id, uses: MOVES[id].uses}));
  mon.from = r.from || '?'; mon.friend = 0;
  st.traded.push(r.key);
  st.caught = st.caught || {}; st.seen = st.seen || {}; st.caught[r.sp] = true; st.seen[r.sp] = true;
  const toTeam = st.team.length < teamMax(st);
  if (toTeam) st.team.push(mon); else (st.box = st.box || []).push(mon);
  return {ok: true, mon, toTeam};
}
