import {shardCount, GROTTOS} from './field.js';
import {TREASURES, digFlag} from './treasure.js';
// Stamps: little goals across the whole game. Each pays out shells the moment it is reached.
const FINAL = ['pyrolion', 'leviahound', 'grovecrown', 'stormcrest', 'tempestra', 'colossite'];
const DUNGEONS = ['grotto', 'ruins', 'burrow', 'magma', 'deep', 'crystal'];
const stat = (st, k) => (st.stats || {})[k] || 0;
const kinds = st => Object.keys(st.caught || {}).length;
const all = st => [...(st.team || []), ...(st.box || [])];

// val(st, ctx) returns the current progress; ctx gives wildCaught() and badges().
export const ACH = [
  {id: 'first_catch', name: 'First Friend', desc: 'Catch your first wild creature.', goal: 1, reward: 50, icon: '♥', val: st => kinds(st)},
  {id: 'collector', name: 'Collector', desc: 'Catch 15 different kinds of creature.', goal: 15, reward: 300, icon: '✦', val: st => kinds(st)},
  {id: 'log', name: 'Creature Expert', desc: 'Catch every wild kind for Henrik’s log.', goal: 1, reward: 600, icon: '✎', val: st => st.flags.log_reward ? 1 : 0},
  {id: 'glow', name: 'Shiny Hunter', desc: 'Catch 3 glowing creatures.', goal: 3, reward: 500, icon: '✨', val: st => st.glowCaught || 0},
  {id: 'badges', name: 'Badge Bearer', desc: 'Win all four arena badges.', goal: 4, reward: 500, icon: '★', val: (st, c) => c.badges()},
  {id: 'lamp', name: 'Lamplighter', desc: 'Relight the lighthouse.', goal: 1, reward: 300, icon: '☀', val: st => st.flags.light_on ? 1 : 0},
  {id: 'riddles', name: 'Riddle Master', desc: 'Solve 12 riddle stones.', goal: 12, reward: 400, icon: '?', val: st => Object.keys(st.flags).filter(k => k.startsWith('riddle_') && st.flags[k]).length},
  {id: 'dungeons', name: 'Spelunker', desc: 'Explore all six dungeons and caves.', goal: DUNGEONS.length, reward: 400, icon: '▲', val: st => DUNGEONS.filter(id => st.flags['visit_' + id]).length},
  {id: 'moon', name: 'Moonwalker', desc: 'Ride the moonbeam to the moon.', goal: 1, reward: 300, icon: '☾', val: st => st.flags.visit_moon ? 1 : 0},
  {id: 'dragon', name: 'Dragon Tamer', desc: 'Catch Aurorix, the aurora dragon.', goal: 1, reward: 800, icon: '☄', val: st => st.flags.aurorix_caught ? 1 : 0},
  {id: 'serpent', name: 'Abyss Diver', desc: 'Catch Abyssor, the serpent of the deep.', goal: 1, reward: 800, icon: '≈', val: st => st.flags.abyssor_caught ? 1 : 0},
  {id: 'final', name: 'Final Form', desc: 'Raise a creature to its third evolution.', goal: 1, reward: 300, icon: '↑', val: st => all(st).some(m => FINAL.includes(m.species)) ? 1 : 0},
  {id: 'evolve', name: 'Growing Up', desc: 'Watch your creatures evolve 5 times.', goal: 5, reward: 200, icon: '↻', val: st => stat(st, 'evolved')},
  {id: 'flawless', name: 'Untouchable', desc: 'Win 10 battles without anyone on your team fainting.', goal: 10, reward: 300, icon: '✔', val: st => stat(st, 'flawless')},
  {id: 'angler', name: 'Angler', desc: 'Catch 5 creatures you fished up.', goal: 5, reward: 200, icon: '⚓', val: st => stat(st, 'fished')},
  {id: 'spender', name: 'Big Spender', desc: 'Spend 2000 shells in shops.', goal: 2000, reward: 250, icon: '$', val: st => stat(st, 'spent')},
  {id: 'tower', name: 'Tower Climber', desc: 'Win 10 battles in a row in the Lighthouse Challenge.', goal: 10, reward: 500, icon: '♜', val: st => st.towerBest || 0},
  {id: 'walker', name: 'Trailblazer', desc: 'Walk 5000 steps.', goal: 5000, reward: 150, icon: '❧', val: st => st.walk || 0},
  {id: 'teamwork', name: 'Team Effort', desc: 'Use a Gale, a Stone and an Ember field skill.', goal: 3, reward: 200, icon: '❖', val: st => ['gale', 'stone', 'ember'].filter(k => stat(st, 'field_' + k)).length},
  {id: 'pathfinder', name: 'Pathfinder', desc: 'Clear 10 obstacles with field skills.', goal: 10, reward: 300, icon: '✶', val: st => stat(st, 'field')},
  {id: 'grottos', name: 'Hidden Paths', desc: 'Discover all 3 secret grottos.', goal: GROTTOS.length, reward: 400, icon: '◎', val: st => GROTTOS.filter(id => st.flags['visit_' + id]).length},
  {id: 'shards', name: 'Shard Seeker', desc: 'Find all 12 Lumen shards.', goal: 12, reward: 600, icon: '◆', val: st => shardCount(st)},
  {id: 'treasure', name: 'Treasure Hunter', desc: 'Dig up all 3 buried treasures.', goal: TREASURES.length, reward: 500, icon: '✕', val: st => TREASURES.filter(tr => st.flags[digFlag(tr)]).length},
  {id: 'ghost', name: 'Ghost Buster', desc: 'Beat the ghost crew of the Lantern Wraith.', goal: 1, reward: 300, icon: '☾', val: st => st.flags.beat_ghost ? 1 : 0}
];

export function achList(st, ctx) {
  return ACH.map(a => { const cur = Math.min(a.goal, a.val(st, ctx)); return {...a, cur, done: !!(st.ach || {})[a.id]}; });
}
// Marks newly reached stamps, pays their shells and returns them so the game can celebrate.
export function checkAch(st, ctx) {
  st.ach = st.ach || {};
  const fresh = [];
  for (const a of ACH) if (!st.ach[a.id] && a.val(st, ctx) >= a.goal) { st.ach[a.id] = true; st.shells = (st.shells || 0) + a.reward; fresh.push(a); }
  return fresh;
}
export function drawStamp(g, a, x, y, r, done) {
  g.save(); g.translate(x, y);
  if (done) {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(2, 3, r, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 12; k++) { const a0 = k / 12 * Math.PI * 2; g.fillStyle = '#d9a514'; g.beginPath(); g.moveTo(Math.cos(a0 - .2) * r * .8, Math.sin(a0 - .2) * r * .8); g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r); g.lineTo(Math.cos(a0 + .2) * r * .8, Math.sin(a0 + .2) * r * .8); g.fill(); }
    const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(.5, '#f2c94c'); gr.addColorStop(1, '#b8860b');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * .82, 0, Math.PI * 2); g.fill(); g.lineWidth = 2; g.strokeStyle = '#2b2a24'; g.stroke();
    g.fillStyle = '#2a9d8f'; g.beginPath(); g.arc(0, 0, r * .62, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff8e8';
  } else {
    g.setLineDash([3, 3]); g.lineWidth = 2; g.strokeStyle = '#c9bfa8'; g.beginPath(); g.arc(0, 0, r * .82, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#c9bfa8';
  }
  g.font = `900 ${Math.round(r * .75)}px Nunito, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.icon, 0, r * .05);
  g.restore();
}
