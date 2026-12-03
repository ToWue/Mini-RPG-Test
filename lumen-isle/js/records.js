// Speedrun splits: the play time when you first reach each milestone, plus best times kept across saves.
export const SPLITS = [
  {id: 'badge1', name: 'First badge', done: f => ['badge_bloom', 'badge_tide', 'badge_spark', 'badge_stone'].some(b => f[b])},
  {id: 'badges', name: 'All four badges', done: f => ['badge_bloom', 'badge_tide', 'badge_spark', 'badge_stone'].every(b => f[b])},
  {id: 'lighthouse', name: 'Lighthouse relit', done: f => !!f.light_on},
  {id: 'champion', name: 'Sol beaten', done: f => !!f.beat_sol},
  {id: 'story', name: 'Story complete', done: f => !!f.game_complete}
];
export const fmtClock = sec => { const s = Math.floor(sec || 0), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const KEY = 'lumen-records';
export const loadRecords = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const saveRecords = r => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {} };
// Call now and then. Returns the splits reached since last time, each with {split, time, record}.
export function checkSplits(st) {
  st.splits = st.splits || {}; const out = [], f = st.flags || {}, d = st.diff || 'normal';
  for (const sp of SPLITS) {
    if (st.splits[sp.id] != null || !sp.done(f)) continue;
    const time = Math.floor(st.time || 0); st.splits[sp.id] = time;
    const rec = loadRecords(); rec[d] = rec[d] || {};
    const best = rec[d][sp.id] == null || time < rec[d][sp.id];
    if (best) { rec[d][sp.id] = time; saveRecords(rec); }
    out.push({split: sp, time, record: best});
  }
  return out;
}
// Mark splits already reached in an older save without counting them as records.
export function seedSplits(st) {
  if (st.splits) return; st.splits = {}; const f = st.flags || {};
  for (const sp of SPLITS) if (sp.done(f)) st.splits[sp.id] = -1;
}
