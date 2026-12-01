// Field skills, Lumen shards and secret grottos.
// Obstacles on the map: v = bramble (Gale), q = cracked rock (Stone), n = webbed dark passage (Ember).
// A creature of the right type anywhere on your team can clear one. Cleared obstacles stay cleared.
import {SPECIES} from './battle/data.js';

export const FIELD = {
  v: {type: 'gale', skill: 'Gust', label: 'Gust: blows away brambles', needTeam: 'Needs a Gale creature on your team', look: 'A tangle of thorny brambles blocks the way.', need: 'A Gale creature could blow it away with a gust of wind.', ask: 'Let {mon} blow the brambles away?', done: 'A gust of wind rips the brambles loose and whirls them away!'},
  q: {type: 'stone', skill: 'Smash', label: 'Smash: breaks cracked rocks', needTeam: 'Needs a Stone creature on your team', look: 'A big rock, criss-crossed with cracks.', need: 'A Stone creature could smash it to pieces.', ask: 'Let {mon} smash the rock?', done: 'Crack! The rock bursts into rubble.'},
  n: {type: 'ember', skill: 'Light', label: 'Light: burns webs in dark passages', needTeam: 'Needs an Ember creature on your team', look: 'Thick webs hang across a pitch-black passage.', need: 'An Ember creature could burn the webs and light the way.', ask: 'Let {mon} light the way?', done: 'A little flame eats the webs. A warm torch now lights the passage.'}
};
export const OBSTACLES = 'vqn';
export const SKILL_ORDER = ['v', 'q', 'n'];
export const fsFlag = (mapId, x, y) => `fs_${mapId}_${x}_${y}`;
export const helperFor = (st, type) => ((st && st.team) || []).find(m => SPECIES[m.species] && SPECIES[m.species].type === type) || null;

// Lumen shards: every four fuse into a permanent bonus.
export const SHARD_TOTAL = 12;
export const SHARD_BONUS = [
  {n: 4, id: 'pouch', name: 'Shard Pouch', desc: 'Trainers pay you 25% more shells.', msg: 'Four shards hum and fuse into a Shard Pouch! Trainers now pay you 25% more shells.'},
  {n: 8, id: 'heart', name: 'Lumen Heart', desc: 'Your creatures earn 20% more XP.', msg: 'Eight shards fuse into a Lumen Heart! Your creatures now earn 20% more XP.'},
  {n: 12, id: 'crown', name: 'Lumen Crown', desc: 'Your team can hold 5 creatures.', msg: 'All twelve shards fuse into the Lumen Crown! Your team can now hold 5 creatures.'}
];
export const shardCount = st => Object.keys((st && st.flags) || {}).filter(k => k.startsWith('shard_') && st.flags[k]).length;
export const hasBonus = (st, id) => !!st && shardCount(st) >= SHARD_BONUS.find(b => b.id === id).n;
export const teamMax = st => hasBonus(st, 'crown') ? 5 : 4;

// The three secret grottos, each hidden under an obstacle somewhere on the island.
export const GROTTOS = ['petalhollow', 'tidehollow', 'frosthollow'];
