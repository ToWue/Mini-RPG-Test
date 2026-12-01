// Trophies in the Rune Hall: a few big ones for the greatest deeds on Lumen Isle.
// Order matches the pedestals (A tiles) in the hall, top row first.
import {shardCount} from './field.js';

const BADGE_FLAGS = ['badge_bloom', 'badge_tide', 'badge_spark', 'badge_stone'];
export const TROPHIES = [
  {id: 'dragon', name: 'Aurorix Statue', desc: 'Catch Aurorix, the aurora dragon.', done: st => !!st.flags.aurorix_caught},
  {id: 'serpent', name: 'Abyssor Statue', desc: 'Catch Abyssor, the serpent of the deep.', done: st => !!st.flags.abyssor_caught},
  {id: 'champion', name: 'Champion Star', desc: 'Beat Sol, the strongest trainer on the island.', done: st => !!st.flags.beat_sol},
  {id: 'crown', name: 'Lumen Crown', desc: 'Find all 12 Lumen shards.', done: st => shardCount(st) >= 12},
  {id: 'arena', name: 'Arena Cup', desc: 'Win all four arena badges.', done: st => BADGE_FLAGS.every(f => st.flags[f])},
  {id: 'lamp', name: 'Golden Lighthouse', desc: 'Relight the lighthouse.', done: st => !!st.flags.light_on}
];
export const GRAND = {id: 'grand', name: 'Grand Lumen Cup', desc: 'Win all six trophies in this hall.'};
export const trophyState = st => {
  const list = TROPHIES.map(tr => ({...tr, won: !!(st && st.flags && tr.done(st))})), n = list.filter(x => x.won).length;
  return {list, n, all: n === TROPHIES.length};
};
