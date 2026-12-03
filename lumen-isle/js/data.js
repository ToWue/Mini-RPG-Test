// Lumen Isle: all game content lives here. Maps are ASCII grids.
// Outdoor legend:  . grass   , flowers   = path   ~ water   b bridge   g tall grass
//                  T tree    f fence     S sign   L lantern r rockslide  H house footprint  g tall grass
//                  u glowcap mushrooms   o pushable boulder   C chest   x rock (always blocks)
// Map `theme` (meadow, beach, marsh, ash, alpine) sets ground, trees and water; in `ash` the water is lava.
// Indoor legend:   # wall    w window    F fireplace   _ floor   R rug   m doormat (exit)
//                  k shelf   B bed (2 tall)  t table   c stool  p plant  K kitchen  l lamp
//                  z stairs  Q the great lighthouse lamp (wall row)

import {HELD} from './battle/data.js';

export const ITEMS = {
  orb: {name: 'Lumen Orb', plural: 'Lumen Orbs', desc: 'Catches a weakened wild creature.'},
  berry: {name: 'Berry', plural: 'Berries', desc: 'Restores 20 HP to one creature.'},
  tonic: {name: 'Tonic', plural: 'Tonics', desc: 'Cures any status condition.'},
  rare_orb: {name: 'Rare Orb', plural: 'Rare Orbs', desc: 'A finer orb. 1.5x better at catching.'},
  super_berry: {name: 'Super Berry', plural: 'Super Berries', desc: 'A plump berry. Restores 60 HP.'},
  golden_berry: {name: 'Golden Berry', plural: 'Golden Berries', desc: 'A rare golden berry. Restores all HP.'},
  revive_seed: {name: 'Revive Seed', plural: 'Revive Seeds', desc: 'Wakes a fainted creature with half its HP. Use it from the Bag.'},
  star_orb: {name: 'Star Orb', plural: 'Star Orbs', desc: 'The finest orb. 2.5x better at catching.'},
  calm_bell: {name: 'Calm Bell', plural: 'Calm Bells', desc: 'Its soft chime keeps wild creatures away for 120 steps.'},
  glow_lure: {name: 'Glow Lure', plural: 'Glow Lures', desc: 'A shimmering scent. Glowing creatures are much more likely for 80 steps.'},
  sun_drop: {name: 'Sun Drop', plural: 'Sun Drops', desc: 'A warm golden drop. Raises a creature by one level.'},
  seaglass: {name: 'Sea Glass', plural: 'pieces of Sea Glass', desc: 'Smooth green glass from Saltspray Shore. Mira is looking for three of these.'}
};
for (const [k, h] of Object.entries(HELD)) ITEMS[k] = {name: h.name, plural: h.name, desc: h.desc, held: true};
// What the shops sell. badges: how many arena badges you need before it is in stock.
export const SHOP = [
  {id: 'berry', price: 10, cat: 'Healing'}, {id: 'super_berry', price: 35, cat: 'Healing'}, {id: 'golden_berry', price: 100, cat: 'Healing', badges: 2},
  {id: 'tonic', price: 15, cat: 'Healing'}, {id: 'revive_seed', price: 120, cat: 'Healing', badges: 1},
  {id: 'orb', price: 20, cat: 'Orbs'}, {id: 'rare_orb', price: 60, cat: 'Orbs', badges: 1}, {id: 'star_orb', price: 180, cat: 'Orbs', badges: 3},
  {id: 'calm_bell', price: 40, cat: 'Tools'}, {id: 'glow_lure', price: 150, cat: 'Tools', badges: 2}, {id: 'sun_drop', price: 400, cat: 'Tools', badges: 4},
  {id: 'honey_berry', price: 120, cat: 'Held items'}, {id: 'swift_shell', price: 300, cat: 'Held items', badges: 2},
  ...['cinder_charm', 'seaglass_charm', 'petal_charm', 'storm_charm', 'granite_charm', 'feather_charm'].map(id => ({id, price: 350, cat: 'Held items', badges: 3})),
  {id: 'star_charm', price: 900, cat: 'Held items', badges: 4}
];
export const PRICES = Object.fromEntries(SHOP.map(x => [x.id, x.price]));
export const LOG_HINTS = {
  lumiworm: 'Deep Hollows, under the village well.', stalagor: 'Deep Hollows, under the village well.', sporeling: 'Deep Hollows, under the village well.', prismite: 'Crystal Caverns.', shardwing: 'Crystal Caverns.', geodile: 'Crystal Caverns, or fishing underground.', lunabun: 'Moonfall Plains.', cometail: 'Moonfall Plains.', orbitoad: 'Moonfall Plains.', abyssor: 'The legendary serpent of the underground lake.',
  pyrolion: 'Blazelynx evolves into it from level 28.', leviahound: 'Tidehound evolves into it from level 28.', grovecrown: 'Thornback evolves into it from level 28.', stormcrest: 'Voltwing evolves into it from level 30.', tempestra: 'Zephyrin evolves into it from level 30.', colossite: 'Bouldron evolves into it from level 32.',
  emberkit: 'A starter from Henrik.', puddlepup: 'A starter from Henrik.', sproutle: 'A starter from Henrik.',
  blazelynx: 'Emberkit evolves at level 10.', tidehound: 'Puddlepup evolves at level 10.', thornback: 'Sproutle evolves at level 10.',
  zappip: 'Tall grass almost everywhere.', voltwing: 'Zappip evolves at level 12.',
  mossmole: 'Tall grass in the village and on Mossy Route.', mosshulk: 'Mossmole evolves at level 12.',
  shellby: 'Mossy Route and the cliffs. In the village grass only after dusk.', conchord: 'Shellby evolves at level 13.',
  cindercrow: 'Mossy Route by day, and the cliffs.', ashraven: 'Cindercrow evolves at level 13.',
  glimmoth: 'Glowcap Grove, or Mossy Route and Sunpetal Meadow after dusk.', luminmoth: 'Glimmoth evolves at level 14. Wild on Starfall Ridge after dusk.',
  breezel: 'Sunpetal Meadow, and high on Starfall Ridge.', zephyrin: 'Breezel evolves at level 12. Sometimes wild on Starfall Ridge.',
  petalpuff: 'Sunpetal Meadow by day, and Mirewood Marsh.', gullet: 'Saltspray Shore and Sunpetal Meadow.',
  crabbit: 'Dune grass on Saltspray Shore.', clawsurge: 'Crabbit evolves at level 13.',
  croakle: 'Mirewood Marsh. On Saltspray Shore only after dusk.', fungloom: 'Mirewood Marsh, or Sunpetal Meadow after dusk.',
  pebblit: 'Cinder Hollow and Starfall Ridge. On the shore by day.', bouldron: 'Pebblit evolves at level 13. Wild on Starfall Ridge by day.',
  magmite: 'Cinder Hollow, through the cliffs north of the lighthouse path.', crystallo: 'Cinder Hollow after dusk, or Starfall Ridge.',
  voltram: 'Only on Starfall Ridge.',
  lumikoi: 'Very rare. Fish for it in the village pond, Glowcap Grove, Mirewood Marsh or the Sunken Grotto.',
  sunnybud: 'Sunpetal Meadow, by day.', solflora: 'Sunnybud evolves at level 12.',
  otterpop: 'Mossy Route and Saltspray Shore. It also bites on a fishing line.', otterain: 'Otterpop evolves at level 13.',
  emberfly: 'Sunpetal Meadow and Mirewood Marsh after dusk.', nimbuzz: 'Mirewood Marsh, Lighthouse Cliffs and Starfall Ridge.',
  echobat: 'Sunken Grotto and Skyhold Ruins.', sonarwing: 'Echobat evolves at level 14. Sometimes found deep in caves.',
  lanterneel: 'Sunken Grotto, or fishing in Mirewood Marsh.', mimichest: 'Pretends to be a treasure chest. Check the Sunken Grotto...',
  runeling: 'Skyhold Ruins, above Starfall Ridge.', runegard: 'Runeling evolves at level 20. Rarely wild in the ruins after dusk.',
  aurorix: 'The legendary dragon of Skyhold Ruins.'
};

export const PALS = {
  selene: {cap: '#2b2f5a', capD: '#1d2040', pom: '#e8ecff', scarf: '#b9a3f0', body: '#3a3f7a', bodyL: '#5a5f9a', hair: '#e8e8f4'},
  pim: {cap: '#8a5a2a', capD: '#6a4420', pom: '#ffd84a', scarf: '#2a9d8f', body: '#c8873a', bodyL: '#e0a85a', hair: '#3b2a22'},
  player: {cap: '#2a9d8f', capD: '#1f7a6f', pom: '#fff8e8', scarf: '#f08a3c', body: '#3c6fb8', bodyL: '#5a8ad0', hair: '#5a3b2a'},
  nico: {cap: '#7b5cc4', capD: '#5d4399', pom: '#ffd84a', scarf: '#46b37a', body: '#f0ede2', bodyL: '#ffffff', hair: '#5a3b2a'},
  mum: {hat: false, hair: '#7a4526', scarf: '#f4d35e', body: '#d9707a', bodyL: '#ec9aa2'},
  henrik: {cap: '#8a603a', capD: '#6e4a2c', pom: '#8a603a', scarf: '#3c6fb8', body: '#6b8f6a', bodyL: '#86a985', hair: '#3b2a22'},
  hazel: {cap: '#5aa743', capD: '#3f7a30', pom: '#ffd84a', scarf: '#e2683c', body: '#c98a4a', bodyL: '#e0a868', hair: '#7a3a22'},
  captain: {cap: '#2c3e50', capD: '#1e2b38', pom: '#7fe3d8', scarf: '#7fe3d8', body: '#3a5a6a', bodyL: '#5a7a8a', hair: '#cfe8e8'},
  odo: {cap: '#3a4a8a', capD: '#2a3668', pom: '#ffd84a', scarf: '#d9a514', body: '#4a4e7a', bodyL: '#6a6ea0', hair: '#e8e4dc'},
  ove: {cap: '#e2b33c', capD: '#b8902a', pom: '#e2b33c', scarf: '#3c6fb8', body: '#f2c94c', bodyL: '#ffe08a', hair: '#c9c4b8'},
  lina: {hat: false, hair: '#d9843f', scarf: '#7fd3c3', body: '#f49ac1', bodyL: '#ffc2dc'},
  bram: {cap: '#6b8f3a', capD: '#4f6d29', pom: '#e2683c', scarf: '#e2683c', body: '#8a6a44', bodyL: '#a8865c', hair: '#3b2a22', pack: true},
  marla: {cap: '#2b3a5c', capD: '#1d2840', pom: '#ffd84a', scarf: '#d9643f', body: '#34466e', bodyL: '#4a5f8f', hair: '#c9c4b8'},
  tove: {cap: '#3d8f9e', capD: '#2a6874', pom: '#fff8e8', scarf: '#ffd84a', body: '#e8e0cc', bodyL: '#ffffff', hair: '#7a4526'},
  wren: {hat: false, hair: '#2b2a24', scarf: '#e2683c', body: '#7fb3c0', bodyL: '#a8d4de'},
  ivy: {cap: '#e2683c', capD: '#b84f28', pom: '#fff8e8', scarf: '#ffd84a', body: '#3d8f9e', bodyL: '#5fb3c0', hair: '#2b2a24'},
  poppy: {cap: '#f49ac1', capD: '#d9709d', pom: '#fff8e8', scarf: '#ffd84a', body: '#6fbf4f', bodyL: '#8fd068', hair: '#d9843f'},
  hana: {hat: false, hair: '#3b2a22', scarf: '#ffd84a', body: '#f2c94c', bodyL: '#ffe08a'},
  jo: {cap: '#3a87c2', capD: '#2a6c9e', pom: '#fff8e8', scarf: '#e2683c', body: '#e8e0cc', bodyL: '#ffffff', hair: '#7a4526'},
  mira: {hat: false, hair: '#c9c4b8', scarf: '#7fd3c3', body: '#f08a6c', bodyL: '#f6a88e'},
  wade: {cap: '#5c7f42', capD: '#3f5f30', pom: '#a8905e', scarf: '#8a6a44', body: '#4f7a42', bodyL: '#6f9a5a', hair: '#3b2a22', pack: true},
  fen: {hat: false, hair: '#e8e0cc', scarf: '#7a3f7a', body: '#6a5a52', bodyL: '#8a786c'},
  ruby: {cap: '#d9573a', capD: '#a9452a', pom: '#ffd84a', scarf: '#3b3330', body: '#3b3a48', bodyL: '#4a4858', hair: '#2b2a24'},
  geo: {cap: '#e2b33c', capD: '#b8902a', pom: '#e2b33c', scarf: '#3c6fb8', body: '#8a6a44', bodyL: '#a8865c', hair: '#5a3b2a', pack: true},
  sol: {cap: '#fff8e8', capD: '#d8d0c0', pom: '#ffd84a', scarf: '#e2683c', body: '#2b3a5c', bodyL: '#4a5f8f', hair: '#2b2a24'},
  yuki: {cap: '#5fb3c0', capD: '#3d8f9e', pom: '#ffffff', scarf: '#f49ac1', body: '#e8f0f5', bodyL: '#ffffff', hair: '#2b2a24'},
  fern: {hat: false, hair: '#4f9a3c', scarf: '#f49ac1', body: '#3d7a2d', bodyL: '#5aa743'},
  rosa: {cap: '#e2557a', capD: '#b84060', pom: '#fff8e8', scarf: '#6fbf4f', body: '#86b85a', bodyL: '#a8d07a', hair: '#7a4526'},
  theo: {cap: '#6fbf4f', capD: '#4f9a3c', pom: '#ffd84a', scarf: '#e2683c', body: '#8a6a44', bodyL: '#a8865c', hair: '#3b2a22'},
  maris: {cap: '#2a3f6a', capD: '#1d2c4c', pom: '#fff8e8', scarf: '#e2683c', body: '#3a87c2', bodyL: '#5aa7e0', hair: '#c9c4b8'},
  nia: {hat: false, hair: '#2b2a24', scarf: '#7fd3c3', body: '#5aa7e0', bodyL: '#8ccaf0'},
  bo: {cap: '#7fd3c3', capD: '#5fb3a6', pom: '#fff8e8', scarf: '#3a87c2', body: '#e3f3ff', bodyL: '#ffffff', hair: '#d9843f'},
  volta: {hat: false, hair: '#ffd84a', scarf: '#2b2a24', body: '#4a5cc0', bodyL: '#6f88e0'},
  ned: {cap: '#f2c94c', capD: '#c9a33a', pom: '#2b2a24', scarf: '#4a5cc0', body: '#8f8a80', bodyL: '#a7a296', hair: '#5a3b2a', pack: true},
  pia: {cap: '#4a5cc0', capD: '#34408f', pom: '#ffd84a', scarf: '#ffd84a', body: '#c9c6bd', bodyL: '#e2dfd6', hair: '#2b2a24'},
  brann: {hat: false, hair: '#e2683c', scarf: '#3b3330', body: '#6a4f34', bodyL: '#8a6a44'},
  ola: {cap: '#3b3330', capD: '#2b2422', pom: '#e2683c', scarf: '#ffb347', body: '#8e7e73', bodyL: '#a8988c', hair: '#2b2a24'},
  gus: {cap: '#e2683c', capD: '#b84f28', pom: '#ffd84a', scarf: '#3b3330', body: '#5a4a40', bodyL: '#7a6a5e', hair: '#c9c4b8'}
};

// Default texts when facing a tile and pressing A
export const TEXTS = {
  pet: 'It is curled up, fast asleep.',
  L: 'A paper lantern hums softly. Someone lights them every evening.',
  '~': 'The water glitters. Something small splashes under a lily pad.',
  f: 'A tidy wooden fence. Somebody repainted it last spring.',
  r: 'Heavy boulders block the path. Nobody is moving those by hand.',
  H: 'A cozy cottage. The door is around the front.',
  k: 'A shelf of well-thumbed books about creatures and the sea.',
  B: 'Your bed. Still warm.',
  t: 'A sturdy table with a few crumbs on it.',
  c: 'A little wooden stool.',
  p: 'A potted fern. It leans towards the window.',
  K: "A pot of soup simmers. Mum says it isn't ready yet.",
  l: 'A floor lamp with a hand-stitched shade.',
  F: 'The fire crackles. It smells of pine and toasted bread.',
  w: 'You can see the whole village from here.',
  u: 'Glowcap mushrooms. They hum with a soft blue light.',
  o: 'A mossy boulder. It looks like it could be pushed.',
  Q: 'The great lamp of the lighthouse. Its glass is cold and dark.',
  C: 'An empty chest.'
};

export const MAPS = {
  village: {
    name: 'Driftwood Village', kind: 'outdoor', seed: 11,
    fish: [['croakle', 4, 6, 3], ['shellby', 4, 6, 3], ['lumikoi', 6, 7, 1]],
    encounters: [['zappip', 3, 4, 3], ['mossmole', 3, 4, 2], ['shellby', 3, 4, 2, 'dusk']],
    rows: [
      'TTTTTTTTTTTTT=TTTTTTTTTTTTTT',
      'TT......T...S=..T....TTCTTTT',
      'T..HHHH.,,,,.=.T.....gYGg.TT',
      'T..HHHH.,,,,.=..HHHH.gggggTT',
      'T..HHHH.,,,,.=..HHHH.ggggg.T',
      'T....=..,,,,.=..HHHH.gggggTT',
      'T....=.ffffff=....=...ggg.TT',
      'T....=L......=....=T......TT',
      'T....=.S.....=....=.....S..T',
      '============================',
      'TT.T.....L...=.......L..HH.T',
      'T............=............ST',
      'T.......~~~..=.....gggggg..T',
      'T.....~~~~~~.=.....gggggg..T',
      'T....~~~~~~~.=..T..gggggg..T',
      'T....~~~~~~~.=.....gggggg..T',
      'T.....~~~~~..=.............T',
      'TT.v....~~...=...=T.....TTTT',
      'TTT.TT..TTT.S=TTS=TTTTTTTTTT',
      'TTTTTTTTTTTTT=TTT=TTTTTTTTTT'
    ],
    riddles: {'22,2': 'riddle_v'},
    gates: {'23,2': 'riddle_v'},
    chests: {'23,1': {item: 'rare_orb', n: 2, flag: 'chest_village'}},
    houses: [
      {x: 24, y: 10, w: 2, h: 1, door: 24, to: 'deep', well: true, need: 'beat_sol', blocked: 'An old well, sealed with a heavy stone lid. Strange lights flicker far below... Maybe the strongest trainer on the island could open it.'},
      {x: 3, y: 2, w: 4, h: 3, door: 5, to: 'home', roof: '#d9643f', roofD: '#a9452a', roofL: '#ec8a5e'},
      {x: 16, y: 3, w: 4, h: 3, door: 18, to: 'nicohouse', roof: '#3d8f9e', roofD: '#2a6874', roofL: '#5fb3c0'}
    ],
    warps: [{x: 0, y: 9, to: 'runehall', tx: 7, ty: 11, face: 'up'}, {x: 17, y: 19, to: 'garden', tx: 13, ty: 1, face: 'down'}, {x: 27, y: 9, to: 'route', tx: 1, ty: 8, face: 'right'}, {x: 13, y: 0, to: 'meadow', tx: 19, ty: 16, face: 'up'}, {x: 13, y: 19, to: 'shore', tx: 19, ty: 1, face: 'down'}],
    signs: {'26,11': ['beat_sol', 'The Old Well. Its lid is off and a rope ladder hangs inside. Walk into the well from any side to climb down!', 'The Old Well. Nobody remembers who sealed it, or why.'], '16,18': 'South: the Monster Garden. Every creature you befriend comes to play there!', '7,8': 'Driftwood Village. Follow the roads: Rune Hall west, Mossy Route east, Sunpetal Meadow north, Saltspray Shore south.', '12,1': 'North: Sunpetal Meadow, a field of flowers.', '24,8': 'East: Mossy Route, towards the lighthouse.', '12,18': 'South: Saltspray Shore and the sea.'},
    npcs: [
      {id: 'nico', x: 11, y: 11, pal: 'nico', name: 'Nico', script: 'nico_village', hide: 'nico_route'},
      {id: 'ove', x: 12, y: 14, face: 'left', fixed: true, rod: true, pal: 'ove', name: 'Ove', script: 'ove'},
      {id: 'lina', x: 10, y: 4, wander: 2, pal: 'lina', name: 'Lina', script: 'lina'},
      {id: 'wren', x: 7, y: 10, face: 'up', pal: 'wren', name: 'Wren', script: 'wren', stall: true}
    ],
    items: [{x: 3, y: 11, item: 'orb', n: 2, flag: 'item_v1'}, {x: 25, y: 7, item: 'shells', n: 40, flag: 'item_v2'}],
    shards: [{x: 3, y: 18, id: 'village'}]
  },

  route: {
    name: 'Mossy Route', kind: 'outdoor', seed: 23, weather: {kind: 'rain', chance: .45},
    fish: [['shellby', 4, 6, 3], ['croakle', 5, 6, 3], ['otterpop', 5, 6, 2], ['crabbit', 5, 6, 1]],
    encounters: [['zappip', 3, 5, 3], ['mossmole', 3, 5, 3], ['shellby', 3, 5, 2], ['otterpop', 4, 6, 2], ['cindercrow', 4, 6, 1, 'day'], ['glimmoth', 5, 6, 1, 'dusk']],
    rows: [
      'TTTTTTTTTTTTTTTT~~TTTTTTTTTT=TTTTTTT',
      'TCT..T....TT..T.~~.T.......T=T....TT',
      'TGYgggggg.T.....~~.ggggg...S=.....TT',
      'T..gggggg.......~~.ggggg..........TT',
      'TT.gggggg...T...~~.ggggg..T.......TT',
      'T..gggggg.......~~.ggggg........SrrT',
      'T..........T....~~.ggggg=========rr=',
      'T.S........L....~~......=L.......rrT',
      '=============...~~..T...=..........T',
      'T...........=...~~......=.gggggg...T',
      'T.T.........=...~~.T....=.gggggg.T.T',
      'T....gggggg.====bb=======.gggggg...T',
      'T..T.gggggg.....~~......=.gggggg...T',
      'T....gggggg..T..~~....T.=.ggggggq.TT',
      'TT...gggggg.....~~.TT..S=T....TT.TTT',
      'TTTTTTTTTTTTTTTT~~TTTTTT=TTTTTTTTTTT'
    ],
    riddles: {'2,2': 'riddle_rt'},
    gates: {'1,2': 'riddle_rt'},
    chests: {'1,1': {item: 'swift_shell', n: 1, flag: 'chest_route'}},
    warps: [
      {x: 0, y: 8, to: 'village', tx: 26, ty: 9, face: 'left'},
      {x: 28, y: 0, to: 'grove', tx: 9, ty: 12, face: 'up', need: 'has_lantern', blocked: "It's pitch dark between the trees. You'd need some kind of light."},
      {x: 35, y: 6, to: 'cliffs', tx: 1, ty: 5, face: 'right'},
      {x: 24, y: 15, to: 'marsh', tx: 22, ty: 1, face: 'down'}
    ],
    signs: {
      '2,7': 'Mossy Route. Driftwood Village to the west, Lighthouse Cliffs to the east.',
      '27,2': 'Glowcap Grove lies north. It is far too dark in there without a light.',
      '23,14': 'South: Mirewood Marsh. Tougher creatures live in the reeds.',
      '32,5': ['path_clear', 'The cliff path to the lighthouse is open again. Thanks, rangers!', 'Rockslide! The cliff path to the lighthouse is closed until someone clears it.']
    },
    npcs: [
      {id: 'pim_route', x: 3, y: 7, face: 'down', pal: 'pim', name: 'Pim the Peddler', script: 'pim'},
      {id: 'nico2', x: 2, y: 9, face: 'right', pal: 'nico', name: 'Nico', script: 'nico_route', show: 'nico_route', hide: 'path_clear'},
      {id: 'bram', x: 14, y: 9, face: 'left', pal: 'bram', name: 'Bram', script: 'bram'},
      {id: 'ivy', x: 20, y: 13, wander: 1, pal: 'ivy', name: 'Ivy', script: 'ivy'}
    ],
    items: [
      {x: 30, y: 2, item: 'tonic', n: 1, flag: 'item_r1'},
      {x: 12, y: 14, item: 'berry', n: 2, flag: 'item_r2'},
      {x: 33, y: 13, item: 'shells', n: 50, flag: 'item_r3'}
    ],
    shards: [{x: 32, y: 14, id: 'route'}]
  },

  meadow: {
    name: 'Sunpetal Meadow', kind: 'outdoor', seed: 63, theme: 'meadow', weather: {kind: 'sun', chance: .5},
    encounters: [['breezel', 4, 6, 3], ['petalpuff', 4, 6, 3, 'day'], ['sunnybud', 4, 7, 2, 'day'], ['zappip', 4, 6, 2], ['gullet', 5, 6, 1], ['glimmoth', 6, 7, 1, 'dusk'], ['fungloom', 5, 6, 1, 'dusk'], ['emberfly', 5, 7, 2, 'dusk']],
    rows: [
      'TTTTTTTTTTTTTT=TTTTTTTTTTTTTTT',
      'TT,,,..TT....S=.....TTv,,,TCTT',
      'T,,,,,......,,=,,.......,,YG,T',
      'T,,gggg.....,,=,,..gggggg.,,,T',
      'T..gggg.......=....gggggg....T',
      'T..gggg..T....=....gggggg..T.T',
      'T.........=====......,,,.....T',
      'TT..,,,...=..........,,,..~~.T',
      'T...,,,...=...L.....ggg..~~~~T',
      'T.......============ggg...~~.T',
      'T.HHHHH.=.,,,,,....=ggg......T',
      'T.HHHHH.=.,,,,,....=....T....T',
      'T.HHHHH.=T,,,,,....=..,,,,...T',
      'T..S=====fffff.....=..,,,,...T',
      'TT..L..............=.........T',
      'T....,,,....gggg...=...gggg..T',
      'TT...,,,....gggg..S=...gggg.TT',
      'TTTTTTTTTTTTTTTTTTT=TTTTTTTTTT'
    ],
    riddles: {'26,2': 'riddle_md'},
    gates: {'27,2': 'riddle_md'},
    chests: {'27,1': {item: 'honey_berry', n: 2, flag: 'chest_meadow'}},
    warps: [
      {x: 19, y: 17, to: 'village', tx: 13, ty: 1, face: 'down'},
      {x: 14, y: 0, to: 'ridge', tx: 14, ty: 18, face: 'up', need: 'beat_marla', blocked: "A ranger's rope blocks the mountain path. Only trainers who have beaten Keeper Marla may climb."}
    ],
    houses: [{x: 2, y: 10, w: 5, h: 3, door: 4, to: 'greenhouse', arena: 'bloom'}],
    signs: {'3,13': 'Greenhouse Arena. Leader Fern, Bloom type. Win the Bloom Badge here!', '18,16': 'South: Driftwood Village.', '13,1': ['beat_marla', 'Starfall Ridge. Strong creatures live up in the snow. Bring berries!', 'Starfall Ridge lies north. Closed to anyone who has not beaten Keeper Marla.']},
    npcs: [
      {id: 'poppy', x: 12, y: 9, face: 'down', pal: 'poppy', name: 'Poppy', script: 'poppy'},
      {id: 'hana', x: 24, y: 13, wander: 1, pal: 'hana', name: 'Hana', script: 'hana'},
      {id: 'nico_m', x: 8, y: 4, face: 'down', pal: 'nico', name: 'Nico', script: 'nico_meadow', show: 'beat_nico', hide: 'light_on'},
      {id: 'bee1', x: 26, y: 3, wander: 2, sprite: 'bee', name: 'Bee', script: 'bee1', show: 'quest_bees', hide: 'bee1'},
      {id: 'bee2', x: 6, y: 7, wander: 2, sprite: 'bee', name: 'Bee', script: 'bee2', show: 'quest_bees', hide: 'bee2'},
      {id: 'bee3', x: 27, y: 14, wander: 2, sprite: 'bee', name: 'Bee', script: 'bee3', show: 'quest_bees', hide: 'bee3'}
    ],
    items: [{x: 2, y: 1, item: 'orb', n: 2, flag: 'item_m1'}, {x: 27, y: 4, item: 'berry', n: 2, flag: 'item_m2'}, {x: 5, y: 15, item: 'shells', n: 60, flag: 'item_m3'}],
    holes: {'22,1': {to: 'petalhollow', tx: 8, ty: 7, face: 'up'}},
    shards: [{x: 28, y: 15, id: 'meadow'}]
  },

  shore: {
    name: 'Saltspray Shore', kind: 'outdoor', seed: 71, theme: 'beach', sea: true, weather: {kind: 'sun', chance: .4},
    fish: [['crabbit', 5, 8, 3], ['shellby', 5, 8, 3], ['gullet', 5, 7, 1]],
    encounters: [['crabbit', 4, 7, 3], ['gullet', 4, 7, 3], ['shellby', 5, 7, 2], ['otterpop', 5, 7, 1], ['pebblit', 5, 6, 1, 'day'], ['croakle', 6, 7, 1, 'dusk']],
    rows: [
      'TTTTTTTTTTTTTTTTTTT=TTTTTTTTTTTT',
      'TT.....gggg..T....S=....gggg..TT',
      'T......gggg........=....gggg...T',
      'T..x...gggg...L....=.x..gggg...T',
      'T..................=.......HHH.T',
      'T.HHHHH....S========.......HHH.T',
      'T.HHHHH.....=..........gggg..S.T',
      'T.HHHHHS....=...~~.....gggg..x.T',
      'T...=========..~~~~....gggg....T',
      'T..q....=====...~~.............T',
      'T.......=..........x.....~~~...T',
      '~~......=.......gggg....~~~~~..~',
      '~~~.....=.......gggg.....~~~..~~',
      '~~~~~...=...............~....~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
    ],
    warps: [{x: 19, y: 0, to: 'village', tx: 13, ty: 18, face: 'up'}],
    houses: [{x: 2, y: 5, w: 5, h: 3, door: 4, to: 'tidepool', arena: 'tide'}, {x: 27, y: 4, w: 3, h: 2, door: 28, to: 'grotto', cave: true}],
    signs: {'7,7': 'Tidepool Arena. Captain Maris, Tide type. Win the Tide Badge here!', '29,6': 'Sunken Grotto. A glowing rift into the sea cliffs, full of riddles. Bring a light!', '18,1': 'North: Driftwood Village.', '11,5': 'Saltspray Shore. Watch out for pinching Crabbits in the dune grass!'},
    texts: {'~': 'Waves roll in, cold and salty. A tiny crab scuttles away.'},
    npcs: [
      {id: 'captain', x: 21, y: 13, face: 'down', fixed: true, ghost: true, pal: 'captain', name: 'Captain Barnaby', script: 'captain', show: 'night'},
      {id: 'pim_shore', x: 17, y: 3, face: 'down', pal: 'pim', name: 'Pim the Peddler', script: 'pim'},
      {id: 'jo', x: 8, y: 10, face: 'up', pal: 'jo', name: 'Fisher Jo', script: 'jo'},
      {id: 'mira', x: 21, y: 9, wander: 1, pal: 'mira', name: 'Mira', script: 'mira'}
    ],
    items: [{x: 30, y: 4, item: 'orb', n: 3, flag: 'item_s1'}, {x: 4, y: 12, item: 'tonic', n: 1, flag: 'item_s2'}, {x: 29, y: 9, item: 'shells', n: 80, flag: 'item_s3'},
      {x: 2, y: 1, item: 'seaglass', n: 1, flag: 'glass1'}, {x: 28, y: 7, item: 'seaglass', n: 1, flag: 'glass2'}, {x: 22, y: 12, item: 'seaglass', n: 1, flag: 'glass3'}],
    holes: {'3,9': {to: 'tidehollow', tx: 8, ty: 7, face: 'up'}}
  },

  marsh: {
    name: 'Mirewood Marsh', kind: 'outdoor', seed: 83, theme: 'marsh', weather: {kind: 'rain', chance: .5},
    fish: [['croakle', 8, 11, 4], ['shellby', 8, 10, 2], ['lanterneel', 9, 11, 1], ['lumikoi', 10, 11, 1]],
    encounters: [['croakle', 7, 10, 3], ['fungloom', 7, 10, 3], ['nimbuzz', 8, 10, 2], ['mossmole', 8, 10, 2], ['shellby', 8, 10, 1], ['glimmoth', 8, 10, 1, 'dusk'], ['emberfly', 8, 10, 1, 'dusk'], ['petalpuff', 7, 9, 1, 'day']],
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTT=TTTTTTTTT',
      'TTHHH.gggg..T.....~~.S=.gHHHHHTT',
      'T.HHHggggg......~~~~..=.gHHHHH.T',
      'TS...ggggg..L..~~~~~~.=..HHHHH.T',
      'T..T.......~~~~~~~~~~b======S..T',
      'T.......~~~~~~gggg~~~~=........T',
      'T..gg..~~~~~..gggg..~~=..gggg..T',
      'T..gg..~~~C.....=====bb=.gggg..T',
      'T......~~~~.....=....~~...gggg.T',
      'T..T....~~~~....=..S..~~~......T',
      'T........~~~~bbb=.....~~~~..T..T',
      'T.gggg....~~~...=.......~~~....T',
      'T.gggg.....~~...=..gggg..~~~...T',
      'T.gggg..L...~~..=..gggg...~~~..T',
      'T............~~.=........~~~~v.T',
      'TT..T..........==........~~~T.TT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'
    ],
    warps: [{x: 22, y: 0, to: 'route', tx: 24, ty: 14, face: 'up'}],
    houses: [{x: 25, y: 1, w: 5, h: 3, door: 27, to: 'sparkworks', arena: 'spark'}, {x: 2, y: 1, w: 3, h: 2, door: 3, to: 'burrow', cave: true, rift: 'moss'}],
    signs: {'1,3': 'Mossy Burrow. A mossy rift full of roots and riddles.', '28,4': 'Spark Works Arena. Leader Volta, Spark type. Win the Spark Badge here!', '21,1': 'North: Mossy Route.', '19,9': 'Mirewood Marsh. Mind the slippery boardwalk. Creatures here are tougher than on Mossy Route.'},
    texts: {'~': 'Murky water. Bubbles rise from somewhere deep below.'},
    chests: {'10,7': {item: 'rare_orb', n: 1, flag: 'chest_marsh'}},
    npcs: [
      {id: 'pim_marsh', x: 23, y: 2, face: 'down', pal: 'pim', name: 'Pim the Peddler', script: 'pim'},
      {id: 'wade', x: 16, y: 11, face: 'up', pal: 'wade', name: 'Wade', script: 'wade'},
      {id: 'fen', x: 5, y: 8, face: 'right', fixed: true, pal: 'fen', name: 'Old Fen', script: 'fen'}
    ],
    items: [{x: 30, y: 3, item: 'berry', n: 3, flag: 'item_w1'}, {x: 2, y: 14, item: 'tonic', n: 1, flag: 'item_w2'}, {x: 29, y: 10, item: 'shells', n: 100, flag: 'item_w3'}],
    shards: [{x: 29, y: 15, id: 'marsh'}]
  },

  hollow: {
    name: 'Cinder Hollow', kind: 'outdoor', seed: 97, theme: 'ash',
    encounters: [['magmite', 9, 12, 3], ['pebblit', 9, 12, 3], ['cindercrow', 10, 12, 2], ['crystallo', 11, 12, 1, 'dusk'], ['zappip', 9, 11, 1, 'day']],
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTT..x....TT.....gggg...q..TTT',
      'TT....gggg......~~gggg..HHHHHT',
      'T.....gggg....~~~~~.....HHHHHT',
      'T..x..gggg...~~~~~~~...CHHHHHT',
      'T............~~~~~~.....===S.T',
      'T....========bbbbbb==...=..x.T',
      'T....=.....~~~~~~~..=...=....T',
      'TT...=...~~~~~~~~~..=...=....T',
      'T....=....~~~~~~....=====....T',
      'T.x..=.....~~~~..gggg........T',
      'T....=..S.........gggg...x...T',
      'T....=.....x......gggg...HHH.T',
      'Tgggg=..L.......~~.......HHH.T',
      'Tgggg=.........~~~~...gggg..ST',
      'Tgggg=..x.......~~....gggg...T',
      'TT====S..................T..TT',
      'TT=TTTTTTTTTTTTTTTTTTTTTTTTTTT'
    ],
    warps: [{x: 2, y: 17, to: 'cliffs', tx: 2, ty: 1, face: 'down'}],
    houses: [{x: 24, y: 2, w: 5, h: 3, door: 26, to: 'forge', arena: 'stone'}, {x: 25, y: 12, w: 3, h: 2, door: 26, to: 'magma', cave: true, rift: 'lava'}],
    signs: {'28,14': 'Magma Rift. Hot rock, glowing lava and an old riddle. Mind your step!', '27,5': 'Cinder Forge Arena. Leader Brann, Stone and Ember. Win the Stone Badge here!', '6,16': 'South: Lighthouse Cliffs.', '8,11': 'Cinder Hollow. The ground is warm all year. Never touch the glowing rock!'},
    texts: {'~': 'Molten rock glows and bubbles. Far too hot to go near.', T: 'A charred old tree. Embers still glow in its bark.'},
    chests: {'23,4': {item: 'rare_orb', n: 2, flag: 'chest_hollow'}},
    npcs: [
      {id: 'pim_hollow', x: 7, y: 15, face: 'down', pal: 'pim', name: 'Pim the Peddler', script: 'pim'},
      {id: 'ruby', x: 21, y: 9, face: 'left', pal: 'ruby', name: 'Ruby', script: 'ruby'},
      {id: 'geo', x: 10, y: 12, wander: 1, pal: 'geo', name: 'Geo', script: 'geo'},
      {id: 'nico_h', x: 6, y: 15, face: 'up', pal: 'nico', name: 'Nico', script: 'nico_hollow', hide: 'beat_marla'}
    ],
    items: [{x: 3, y: 1, item: 'berry', n: 2, flag: 'item_h1'}, {x: 23, y: 13, item: 'orb', n: 3, flag: 'item_h2'}, {x: 16, y: 1, item: 'shells', n: 120, flag: 'item_h3'}],
    shards: [{x: 26, y: 1, id: 'hollow'}]
  },

  ridge: {
    name: 'Starfall Ridge', kind: 'outdoor', seed: 109, theme: 'alpine', weather: {kind: 'wind', chance: .55},
    encounters: [['voltram', 18, 21, 2], ['crystallo', 18, 21, 2], ['breezel', 18, 20, 2], ['pebblit', 18, 20, 2], ['nimbuzz', 18, 20, 2], ['zephyrin', 20, 22, 1], ['bouldron', 20, 22, 1, 'day'], ['luminmoth', 21, 22, 1, 'dusk']],
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTTTTTTTTT...TTTTT..TTTTTTTTTT',
      'TTTTTTTTTT.x.TTTTT....TTTTTTTT',
      'TTTTT..HHH.LSHHHHHL.....TTTTTT',
      'TTTT...HHH...HHHHH..,,....TTTT',
      'TTT..........====.........TTTT',
      'TT..gggg.....=..=...gggg...TTT',
      'TT..gggg..x..=..=...gggg....TT',
      'T...gggg.....=..=...gggg..q..T',
      'T.......======..=====........T',
      'T..x....=..~~~~.....=..gggg..T',
      'T.......=.~~~~~~....=..gggg..T',
      'T.gggg..=..~~~~..x..=..gggg..T',
      'T.gggg..=...........=.......TT',
      'T.gggg..=====..C..===...x...TT',
      'TT..........=.....=.........TT',
      'T....x......=.....=....gggg..T',
      'T...........=.....=....gggg..T',
      'TT......x...======...........T',
      'TTTTTTTTTTTTTT=TTTTTTTTTTTTTTT'
    ],
    warps: [{x: 14, y: 19, to: 'meadow', tx: 14, ty: 1, face: 'down'}],
    houses: [{x: 7, y: 3, w: 3, h: 2, door: 8, to: 'ruins', portal: true, need: 'beat_sol', blocked: 'The Aurora Gate. Violet rune chains seal the ring. They will only break for a trainer who has beaten Sol.'},
      {x: 13, y: 3, w: 5, h: 2, door: 15, to: 'sanctum', temple: true}],
    signs: {'12,3': 'Starfall Ridge summit. Ahead: the Starfire Sanctum, where Sol trains. To the west: the sealed Aurora Gate.'},
    texts: {'~': 'A frozen pond. The ice is thick enough to see your reflection.', T: 'A tall pine, heavy with snow.'},
    chests: {'15,14': {item: 'rare_orb', n: 3, flag: 'chest_ridge'}},
    npcs: [
      {id: 'pim_ridge', x: 16, y: 17, face: 'down', pal: 'pim', name: 'Pim the Peddler', script: 'pim'},
      {id: 'yuki', x: 4, y: 9, face: 'right', pal: 'yuki', name: 'Yuki', script: 'yuki'},
      {id: 'nico_r', x: 12, y: 13, face: 'down', pal: 'nico', name: 'Nico', script: 'nico_ridge'}
    ],
    items: [{x: 2, y: 8, item: 'tonic', n: 2, flag: 'item_r4'}, {x: 25, y: 4, item: 'berry', n: 3, flag: 'item_r5'}, {x: 28, y: 17, item: 'shells', n: 200, flag: 'item_r6'}],
    holes: {'26,8': {to: 'frosthollow', tx: 8, ty: 7, face: 'up'}}
  },

  greenhouse: {
    name: 'Greenhouse Arena', kind: 'indoor', seed: 131, scene: 'sunpetal', arena: true, floor: ["#b8d49a", "#accb8e", "#bfd9a2", "#b2cf94"], wall: '#e7f0dc', wallS: '#d8e6c8', curtain: '#6fbf4f', pillar: 'planter',
    rows: [
      '############',
      '#w##w##w##w#',
      '#p___RR___p#',
      '#____RR____#',
      '#XXXXXXXX_X#',
      '#__________#',
      '#X_XXXXXXXX#',
      '#__________#',
      '#p________p#',
      '#####m######'
    ],
    entry: {x: 5, y: 8, face: 'up'},
    exit: {map: 'meadow', x: 4, y: 13, face: 'down'},
    npcs: [
      {id: 'fern', x: 5, y: 2, face: 'down', pal: 'fern', name: 'Leader Fern', script: 'fern'},
      {id: 'theo', x: 9, y: 4, face: 'down', pal: 'theo', name: 'Gardener Theo', script: 'theo', aside: {flag: 'beat_theo', x: 10, y: 5}},
      {id: 'rosa', x: 2, y: 6, face: 'down', pal: 'rosa', name: 'Gardener Rosa', script: 'rosa', aside: {flag: 'beat_rosa', x: 1, y: 7}}
    ]
  },
  tidepool: {
    name: 'Tidepool Arena', kind: 'indoor', seed: 137, scene: 'beach', arena: true, floor: ["#c4e4e6", "#b6dbde", "#cdeaec", "#bcdfe2"], wall: '#e3f3f4', wallS: '#cfe8ea', curtain: '#3a87c2', pool: ["#5cc0d6", "#2a86b8"],
    rows: [
      '############',
      '#w#ww##ww#w#',
      '#p___RR___p#',
      '#____RR____#',
      '#~_~~~~~~~~#',
      '#__________#',
      '#~~~~~~~~_~#',
      '#__________#',
      '#p________p#',
      '#####m######'
    ],
    entry: {x: 5, y: 8, face: 'up'},
    exit: {map: 'shore', x: 4, y: 8, face: 'down'},
    npcs: [
      {id: 'maris', x: 5, y: 2, face: 'down', pal: 'maris', name: 'Captain Maris', script: 'maris'},
      {id: 'bo', x: 2, y: 4, face: 'down', pal: 'bo', name: 'Swimmer Bo', script: 'bo', aside: {flag: 'beat_bo', x: 1, y: 5}},
      {id: 'nia', x: 9, y: 6, face: 'down', pal: 'nia', name: 'Swimmer Nia', script: 'nia', aside: {flag: 'beat_nia', x: 10, y: 7}}
    ]
  },
  sparkworks: {
    name: 'Spark Works Arena', kind: 'indoor', seed: 139, scene: 'marsh', arena: true, floor: ["#cfccc3", "#c3c0b7", "#d6d3ca", "#c8c5bc"], wall: '#e6e4dc', wallS: '#d6d3c9', curtain: '#ffd84a', pillar: 'coil',
    rows: [
      '############',
      '#w###w###w##',
      '#p___RR___p#',
      '#____RR____#',
      '#XXXXXXXX_X#',
      '#__________#',
      '#X_XXXXXXXX#',
      '#__________#',
      '#p________p#',
      '#####m######'
    ],
    entry: {x: 5, y: 8, face: 'up'},
    exit: {map: 'marsh', x: 27, y: 4, face: 'down'},
    npcs: [
      {id: 'volta', x: 5, y: 2, face: 'down', pal: 'volta', name: 'Leader Volta', script: 'volta'},
      {id: 'pia', x: 9, y: 4, face: 'down', pal: 'pia', name: 'Tinker Pia', script: 'pia', aside: {flag: 'beat_pia', x: 10, y: 5}},
      {id: 'ned', x: 2, y: 6, face: 'down', pal: 'ned', name: 'Tinker Ned', script: 'ned', aside: {flag: 'beat_ned', x: 1, y: 7}}
    ]
  },
  forge: {
    name: 'Cinder Forge Arena', kind: 'indoor', seed: 149, scene: 'ash', arena: true, floor: ["#8e7e73", "#827369", "#98887c", "#897a6f"], wall: '#d9c9b8', wallS: '#c9b8a6', curtain: '#e2683c', pool: ["#ffc35c", "#e2522c"],
    rows: [
      '############',
      '#w##F##F##w#',
      '#p___RR___p#',
      '#____RR____#',
      '#~_~~~~~~~~#',
      '#__________#',
      '#~~~~~~~~_~#',
      '#__________#',
      '#p________p#',
      '#####m######'
    ],
    entry: {x: 5, y: 8, face: 'up'},
    exit: {map: 'hollow', x: 26, y: 5, face: 'down'},
    npcs: [
      {id: 'brann', x: 5, y: 2, face: 'down', pal: 'brann', name: 'Leader Brann', script: 'brann'},
      {id: 'gus', x: 2, y: 4, face: 'down', pal: 'gus', name: 'Smith Gus', script: 'gus', aside: {flag: 'beat_gus', x: 1, y: 5}},
      {id: 'ola', x: 9, y: 6, face: 'down', pal: 'ola', name: 'Smith Ola', script: 'ola', aside: {flag: 'beat_ola', x: 10, y: 7}}
    ]
  },

  grotto: {
    name: 'Sunken Grotto', kind: 'outdoor', music: 'grove', seed: 151, theme: 'cave', dark: true, cave: true, fog: true, scene: 'cave',
    encounters: [['echobat', 10, 13, 3], ['pebblit', 10, 12, 2], ['lanterneel', 10, 12, 1], ['otterpop', 9, 11, 1], ['sonarwing', 14, 14, 1, 'dusk']],
    fish: [['lanterneel', 10, 13, 3], ['croakle', 10, 12, 2], ['lumikoi', 12, 13, 1]],
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TT.........CTTTTTTC.......TT',
      'TT.TTTTTTTTTTuuTTTTTTTTTT.TT',
      'TT.TTT................TTT.TT',
      'TT.TTT.TTgggTTTTgggTT.TTT.TT',
      'TT........................TT',
      'TTTTTTTTTTTTTGTTTTTTTTTTTTTT',
      'TTTTTTTTTT....YT..........TT',
      'TTT........TTTTT.~~~~~~gg.TT',
      'TTT.TTTTTTTuuuTT.~~~~~~TT.TT',
      'TTT.T..ggTT...TT........T.TT',
      'TTT.TTnTTTT...TTTTTgggTTT.TT',
      'TTT.......................TT',
      'TTTTTTTTTTTTTTGTTTTTTTTTTTTT',
      'T.ggg....T...Y...T...~~~...T',
      'T.ggg....T.......T...~~~...T',
      'T........T..T.T..T...~~~...T',
      'T.u.........TTT..T.........T',
      'T.......u.............ggg..T',
      'T.............=.......ggg..T',
      'TTTTTTTTTTTTTT=TTTTTTTTTTTTT'
    ],
    entry: {x: 14, y: 19, face: 'up'},
    warps: [{x: 14, y: 20, to: 'shore', tx: 28, ty: 6, face: 'down'}],
    gates: {'14,13': 'riddle_g1', '13,6': 'riddle_g2'},
    riddles: {'13,14': 'riddle_g1', '14,7': 'riddle_g2'},
    chests: {'11,1': {item: 'rare_orb', n: 3, flag: 'chest_grotto'}, '18,1': {item: 'star_charm', n: 1, flag: 'chest_mimic', mimic: {sp: 'mimichest', lv: 13}}},
    texts: {'~': 'Dark, still water. Something glows deep below.', T: 'Damp rock, cold to the touch.'},
    npcs: [],
    items: [{x: 2, y: 17, item: 'berry', n: 3, flag: 'item_gr1'}, {x: 25, y: 12, item: 'tonic', n: 2, flag: 'item_gr2'}, {x: 13, y: 3, item: 'shells', n: 150, flag: 'item_gr3'}],
    shards: [{x: 5, y: 10, id: 'grotto'}]
  },

  burrow: {
    name: 'Mossy Burrow', kind: 'outdoor', music: 'grove', seed: 171, theme: 'burrow', dark: true, cave: true, fog: true, scene: 'cave',
    encounters: [['mossmole', 9, 12, 3], ['fungloom', 9, 12, 2], ['croakle', 9, 11, 2], ['glimmoth', 10, 12, 1], ['echobat', 10, 12, 1, 'dusk']],
    fish: [['croakle', 9, 12, 3], ['lanterneel', 10, 12, 1]],
    rows: [
      'TTTTTTTTTTTTTTTTTTTT',
      'T....TTTTTTTTTT.C.TT',
      'T.gg..u...TTTTT...TT',
      'T.ggg.....TTTTTTGTTT',
      'TT.....TT.....Y...TT',
      'TTTT.TTTT.TT~~....TT',
      'T....TTT..T~~~~.TTTT',
      'T.ggg.....T.~~..u.TT',
      'T.gggT....TT......TT',
      'T..TTT.TTTTTTT.gg.TT',
      'T..u.....ggg......TT',
      'TTTT.TT..ggg..TTTTTT',
      'TTTTT......TTTTTTTTT',
      'TTTTTTTT=TTTTTTTTTTT'
    ],
    entry: {x: 8, y: 12, face: 'up'},
    warps: [{x: 8, y: 13, to: 'marsh', tx: 3, ty: 3, face: 'down'}],
    gates: {'16,3': 'riddle_mb'},
    riddles: {'14,4': 'riddle_mb'},
    chests: {'16,1': {item: 'feather_charm', n: 1, flag: 'chest_burrow'}},
    texts: {'~': 'Muddy water with roots trailing in it.', T: 'Packed earth, laced with roots and moss.'},
    npcs: [],
    items: [{x: 1, y: 1, item: 'berry', n: 2, flag: 'item_mb1'}, {x: 17, y: 8, item: 'rare_orb', n: 1, flag: 'item_mb2'}, {x: 1, y: 10, item: 'tonic', n: 1, flag: 'item_mb3'}]
  },

  magma: {
    name: 'Magma Rift', kind: 'outdoor', music: 'hollow', seed: 181, theme: 'magma', dark: true, cave: true, fog: true, scene: 'ash',
    encounters: [['magmite', 13, 16, 3], ['emberfly', 13, 15, 2], ['cindercrow', 13, 15, 2], ['pebblit', 13, 15, 1], ['mimichest', 14, 15, 1]],
    rows: [
      'TTTTTTTTTTTTTTTTTTTT',
      'TTC.TTTTTTTTT....xTT',
      'TT..TTTT.....~~...TT',
      'TTGTTT...~~~~~~..TTT',
      'T...Y..~~~~~~~...x.T',
      'T.......~~~~.......T',
      'T.gggT.......TTT...T',
      'T.gggTTT..x..T.....T',
      'T......T.....T.ggg.T',
      'TT.~~..T.....T.ggg.T',
      'T..~~.......TT.....T',
      'T......TT........TTT',
      'TTTTTT......TTTTTTTT',
      'TTTTTTTT=TTTTTTTTTTT'
    ],
    entry: {x: 8, y: 12, face: 'up'},
    warps: [{x: 8, y: 13, to: 'hollow', tx: 26, ty: 14, face: 'down'}],
    gates: {'2,3': 'riddle_mr'},
    riddles: {'4,4': 'riddle_mr'},
    chests: {'2,1': {item: 'cinder_charm', n: 1, flag: 'chest_magma'}},
    texts: {'~': 'Bubbling lava. Far too hot to touch!', T: 'Black rock, warm as a hearth.', x: 'A chunk of cooled lava rock.'},
    npcs: [],
    items: [{x: 18, y: 4, item: 'rare_orb', n: 2, flag: 'item_mr1'}, {x: 16, y: 1, item: 'honey_berry', n: 1, flag: 'item_mr2'}, {x: 1, y: 11, item: 'shells', n: 200, flag: 'item_mr3'}]
  },

  sanctum: {
    name: 'Starfire Sanctum', kind: 'outdoor', seed: 191, theme: 'sanctum', dark: true, braziers: true, music: 'sanctum', scene: 'sanctum',
    rows: [
      'TTTTTTTTTTTTTTT',
      'TTTTT.....TTTTT',
      'TTTT.L.=.L.TTTT',
      'TTT....=....TTT',
      'TTT.~~.=.~~.TTT',
      'TTT.~~.=.~~.TTT',
      'TTTT.L.=.L.TTTT',
      'TTTTT..=..TTTTT',
      'TTTTT..=..TTTTT',
      'TTTT.L.=.L.TTTT',
      'TTT.~~.=.~~.TTT',
      'TTT.~~.=.~~.TTT',
      'TTTT.L.=.L.TTTT',
      'TTTTT..=..TTTTT',
      'TTTTT..=..TTTTT',
      'TTTT.L.=.L.TTTT',
      'TTT....=....TTT',
      'TTTTTT.=.TTTTTT',
      'TTTTTT.=.TTTTTT',
      'TTTTTTT=TTTTTTT'
    ],
    entry: {x: 7, y: 18, face: 'up'},
    warps: [{x: 7, y: 19, to: 'ridge', tx: 15, ty: 5, face: 'down'}],
    texts: {'~': 'A still pool. Every star in the sky shines up from it.', T: 'A towering marble column wrapped in gold.', L: 'A brazier of living fire.'},
    npcs: [{id: 'sol', x: 7, y: 2, face: 'down', pal: 'sol', name: 'Sol', script: 'sol'}],
    items: []
  },

  deep: {
    name: 'Deep Hollows', kind: 'outdoor', seed: 201, theme: 'deep', dark: true, cave: true, fog: true, scene: 'cave', music: 'grove',
    encounters: [['lumiworm', 30, 33, 3], ['stalagor', 30, 33, 3], ['sporeling', 30, 33, 3], ['echobat', 30, 32, 1], ['mimichest', 31, 32, 1]],
    fish: [['geodile', 30, 33, 2], ['croakle', 30, 32, 2], ['lumikoi', 31, 33, 1]],
    rows: [
      'TTTTTTTTTTTTT=TTTTTTTTTTTT',
      'TTTTTTTTTT.....TTTTTTTTTTT',
      'TTTT.......u.....gggg..TTT',
      'TTT..ggg..TTTT...gggg...TT',
      'TT...ggg..TTTT..TTTTT...TT',
      'TT..TTTTT......TT~~~T..uTT',
      'T...T...u.ggg..T~~~~T...TT',
      'T.u.T.TTT.ggg..T~~~TT.ggTT',
      'T...T.T...ggg...~~....ggTT',
      'TT..T.T.TTTTTT..~~~...ggTT',
      'TT....T......T.~~~~T...TTT',
      'TTTTT.TTTT.u.T.~~~TT.u..TT',
      'TCG...T....gggg.......TTTT',
      'TTTY..T....gggg..TTTTn..TT',
      'TTTTT......HHH...TT.....TT',
      'TTTTTTTT...HHH...TTTTTTTTT',
      'TTTTTTTTT.......TTTTTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTT'
    ],
    entry: {x: 13, y: 1, face: 'down'},
    warps: [{x: 13, y: 0, to: 'village', tx: 24, ty: 11, face: 'down'}],
    houses: [{x: 11, y: 14, w: 3, h: 2, door: 12, to: 'crystal', cave: true, rift: 'crystal'}],
    gates: {'2,12': 'riddle_d1'},
    riddles: {'3,13': 'riddle_d1'},
    chests: {'1,12': {item: 'star_orb', n: 2, flag: 'chest_deep'}},
    texts: {'~': 'An underground river, cold and black.', T: 'Damp stone, laced with glowing threads.'},
    npcs: [],
    items: [{x: 22, y: 2, item: 'golden_berry', n: 1, flag: 'item_dp1'}, {x: 1, y: 7, item: 'revive_seed', n: 1, flag: 'item_dp2'}, {x: 21, y: 8, item: 'shells', n: 400, flag: 'item_dp3'}],
    shards: [{x: 23, y: 14, id: 'deep'}]
  },

  crystal: {
    name: 'Crystal Caverns', kind: 'outdoor', seed: 211, theme: 'crystal', dark: true, cave: true, fog: true, scene: 'cave', music: 'sanctum',
    encounters: [['prismite', 33, 36, 3], ['shardwing', 33, 36, 3], ['geodile', 33, 36, 2], ['lumiworm', 33, 35, 1]],
    fish: [['geodile', 33, 36, 3], ['orbitoad', 34, 36, 1], ['lumikoi', 33, 35, 1]],
    rows: [
      'TTTTTTTTTTTTTT=TTTTTTTTTTTTT',
      'TTTTTTTTTTT.....TTTTTTTTTTTT',
      'TTTT..u.........ggg...u..TTT',
      'TTT..ggg..TT..TTggg.......TT',
      'TT...ggg..TT..TT....TTTT..TT',
      'TT.......u........u.TTTT..TT',
      'TT..TT.............C...gg.TT',
      'TT..TT..~~~~~~~~~~~~~..gg.TT',
      'TT......~~~~~~~~~~~~~.....TT',
      'TT....Y.~~~~~~~~~~~~~.Y...TT',
      'TT......~~~~~~~~~~~~~.....TT',
      'TT..u...~~~~~~~~~~~~~..u..TT',
      'TT......~~~~~~.~~~~~~.....TT',
      'TT.....ggg.....ggg........TT',
      'TT.....ggg....Y.gg...TT...TT',
      'TTTT.........u.....TTTT..TTT',
      'TTTT..TT..........u..HHH.TTT',
      'TTTTT.TT.............HHH.TTT',
      'TTTTTTT...gg.....T.....TTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTT'
    ],
    entry: {x: 14, y: 1, face: 'down'},
    warps: [{x: 14, y: 0, to: 'deep', tx: 12, ty: 16, face: 'down'}],
    houses: [{x: 21, y: 16, w: 3, h: 2, door: 22, to: 'moon', beam: true}],
    riddles: {'6,9': 'riddle_k1', '22,9': 'riddle_k2', '14,14': 'riddle_k3'},
    chests: {'19,6': {item: 'sun_drop', n: 2, flag: 'chest_crystal'}},
    legend: {x: 14, y: 11, sp: 'abyssor', lv: 36, flag: 'abyssor_caught', need: ['riddle_k1', 'riddle_k2', 'riddle_k3', 'aurorix_caught'], rise: true, script: 'abyssor',
      appear: 'The lake starts to churn! A gigantic serpent rises from the black water!', intro: ['The underground lake boils...', 'The legendary Abyssor rises from the deep!']},
    texts: {H: 'A pillar of moonlight falls from a crack far above.', '~': 'A vast underground lake. The water glows faintly from below.', T: 'Crystal spires, humming quietly.'},
    npcs: [],
    items: [{x: 24, y: 2, item: 'star_orb', n: 1, flag: 'item_cr1'}, {x: 2, y: 13, item: 'golden_berry', n: 2, flag: 'item_cr2'}, {x: 25, y: 11, item: 'shells', n: 500, flag: 'item_cr3'}]
  },

  moon: {
    name: 'Moonfall Plains', kind: 'outdoor', seed: 221, theme: 'moon', scene: 'moon', music: 'moon',
    encounters: [['lunabun', 36, 39, 3], ['cometail', 36, 39, 3], ['orbitoad', 36, 39, 3], ['prismite', 37, 38, 1]],
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTTTTTTTTTTTTHHHTTTTTTTTTTTTTT',
      'TTTTTTTTTTTTTHHHTTTTTTTTTTTTTT',
      'TTTTTT........=.......TTTTTTTT',
      'TTTT..................ggg..TTT',
      'TTT..ggg...x.....x....ggg...TT',
      'TT...ggg..........xx........TT',
      'TT.......TTT...........ggg..TT',
      'TT..x....TTT....ggg....ggg..TT',
      'T........TT.....ggg.........TT',
      'T...ggg.........ggg...TTT....T',
      'T...ggg....x..........TTT....T',
      'TT.........xx.....Y.........TT',
      'TT..TTT.........ggg.....C...TT',
      'TTT.TTT...ggg...ggg.....x..TTT',
      'TTTT......ggg..........TTTTTTT',
      'TTTTTTT.........TTTTTTTTTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'
    ],
    entry: {x: 14, y: 4, face: 'down'},
    warps: [{x: 14, y: 3, to: 'crystal', tx: 22, ty: 18, face: 'down'}],
    houses: [{x: 13, y: 1, w: 3, h: 2, door: 14, beam: true, to: 'crystal', tx: 22, ty: 18, face: 'down'}],
    riddles: {'18,12': 'riddle_m1'},
    chests: {'24,13': {item: 'star_charm', n: 1, flag: 'chest_moon'}},
    texts: {H: 'A pillar of moonlight. Step on the glowing path below it to ride back down.', T: 'A moon boulder, pocked with tiny craters.', x: 'A chunk of moon rock. It feels oddly light.'},
    npcs: [{id: 'selene', x: 26, y: 6, face: 'left', pal: 'selene', name: 'Stargazer Selene', script: 'selene'}],
    items: [{x: 5, y: 4, item: 'sun_drop', n: 1, flag: 'item_mn1'}, {x: 27, y: 11, item: 'star_orb', n: 2, flag: 'item_mn2'}, {x: 8, y: 14, item: 'shells', n: 800, flag: 'item_mn3'}]
  },

  ruins: {
    name: 'Skyhold Ruins', kind: 'outdoor', music: 'ridge', seed: 163, theme: 'ruins', fog: true, scene: 'alpine',
    encounters: [['runeling', 20, 23, 3], ['crystallo', 21, 23, 2], ['echobat', 20, 22, 2], ['sonarwing', 22, 24, 1], ['voltram', 21, 23, 1], ['runegard', 24, 25, 1, 'dusk'], ['mimichest', 22, 22, 1]],
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTTTTTTTTTTTT.....TTTTTTTTTTTT',
      'TTT.C....u..........u....u.TTT',
      'TTT........................TTT',
      'TTT..TTT..............TTT..TTT',
      'TTT..TTT..............TTT..TTT',
      'TTT..TTT.......=......TTT..TTT',
      'TTTggg.........=........gggTTT',
      'TTTggg.....=========....gggTTT',
      'TTTTTTTTTTTTTTTGTTTTTTTTTTTTTT',
      'TTTTTTTTTTTTTTT.YTTTTTTTTTTTTT',
      'TTTT.........TT.TT.........TTT',
      'TTTT.TT..TTT.TT.TT.TTT..TT.TTT',
      'TTTT.TggggTT...o...TTggggT.TTT',
      'TTTT.TggggTTTTTTTTTTTggggT.TTT',
      'TTTT.......................TTT',
      'TTTTTTTTTTTTTTTGTTTTTTTTTTTTTT',
      'T.............Y..............T',
      'T.gggg....TTT....TTT....gggg.T',
      'T.gggg..................gggg.T',
      'T.......T............T.......T',
      'T.......T............T.......T',
      'T..............=.............T',
      'TTTTTTTTTTTTTTT=TTTTTTTTTTTTTT'
    ],
    entry: {x: 15, y: 22, face: 'up'},
    warps: [{x: 15, y: 23, to: 'ridge', tx: 8, ty: 5, face: 'down'}],
    gates: {'15,16': 'riddle_r1', '15,9': 'riddle_r2'},
    riddles: {'14,17': 'riddle_r1', '16,10': 'riddle_r2'},
    chests: {'4,2': {item: 'honey_berry', n: 2, flag: 'chest_ruins'}},
    legend: {x: 15, y: 3, sp: 'aurorix', lv: 32, flag: 'aurorix_caught'},
    texts: {T: 'A crumbling stone pillar, carved with old runes.', '~': 'Frozen solid.'},
    npcs: [],
    items: [{x: 23, y: 12, item: 'tonic', n: 2, flag: 'item_ru1'}, {x: 1, y: 22, item: 'rare_orb', n: 2, flag: 'item_ru2'}, {x: 26, y: 3, item: 'shells', n: 300, flag: 'item_ru3'}]
  },

  home: {
    name: 'Your house', kind: 'indoor', seed: 5, blanket: '#5a8ad0', curtain: '#d9707a',
    rows: [
      '##########',
      '#w###F##w#',
      '#kk_____B#',
      '#___RR__B#',
      '#_t_RR___#',
      '#_c_RR__p#',
      '#K_______#',
      '####m#####'
    ],
    entry: {x: 4, y: 6, face: 'up'},
    exit: {map: 'village', x: 5, y: 5, face: 'down'},
    npcs: [{id: 'mum', x: 2, y: 6, face: 'left', fixed: true, pal: 'mum', name: 'Mum', script: 'mum'}]
  },

  nicohouse: {
    name: "Nico's house", kind: 'indoor', seed: 9, blanket: '#7b5cc4', curtain: '#7fb3c0', wall: '#e7ecd9', wallS: '#dbe2c9',
    rows: [
      '##########',
      '#w###w##w#',
      '#kkk__l_B#',
      '#_______B#',
      '#__tt____#',
      '#__cc__RR#',
      '#p_____RR#',
      '#####m####'
    ],
    entry: {x: 5, y: 6, face: 'up'},
    exit: {map: 'village', x: 18, y: 6, face: 'down'},
    texts: {
      k: 'Sea charts and logbooks. One chart marks a hidden grove north of Mossy Route.',
      B: "Nico's bed. It hasn't been made in weeks."
    },
    npcs: [{id: 'henrik', x: 6, y: 4, wander: 1, pal: 'henrik', name: 'Henrik', script: 'henrik'}],
    pets: [{x: 7, y: 5, sp: 'emberkit'}, {x: 8, y: 5, sp: 'puddlepup'}, {x: 8, y: 6, sp: 'sproutle'}]
  },

  grove: {
    name: 'Glowcap Grove', kind: 'outdoor', seed: 41, dark: true,
    fish: [['croakle', 6, 8, 3], ['lumikoi', 7, 8, 1]],
    encounters: [['glimmoth', 5, 7, 2], ['zappip', 5, 6, 2], ['mossmole', 5, 6, 2]],
    rows: [
      'TTTTTTTTTTTTTTTTTTTT',
      'TTT.u..TTTTTTTTTTTTT',
      'TT..ggg.uTTTTTTCTTTT',
      'T..ggggg..TTTTT.TTTT',
      'T.ggggg.u.TTTT...TTT',
      'T.gggg....TTTT.o.TTT',
      'TY..u.....TTTTT.TTTT',
      'T....u..........gggT',
      'Tgg..............ggT',
      'Tggg.....~~.....gggT',
      'T.gg..u.~~~~.u..gTTT',
      'TT......~~.....uv.TT',
      'TTT..S...=......TTTT',
      'TTTTTTTTT=TTTTTTTTTT'
    ],
    riddles: {'1,6': 'riddle_gv'},
    warps: [{x: 9, y: 13, to: 'route', tx: 28, ty: 1, face: 'down'}],
    signs: {'5,12': 'Glowcap Grove. Push the mossy stone into its nook. Stuck? Step out of the grove and back in.'},
    chests: {'15,2': {item: 'rare_orb', n: 2, flag: 'chest_grove'}},
    npcs: [],
    items: [{x: 3, y: 1, item: 'shells', n: 60, flag: 'item_g1'}],
    shards: [{x: 17, y: 11, id: 'grove'}]
  },

  cliffs: {
    name: 'Lighthouse Cliffs', kind: 'outdoor', seed: 57, sea: true, camUp: 70, weather: {kind: 'wind', chance: .4},
    fish: [['shellby', 6, 9, 3], ['crabbit', 6, 9, 3], ['conchord', 13, 13, 1]],
    rows: [
      'TT=TTTTTTTTTTTTTTTTTTTTT',
      'TT=STT....TTT.....,,.TTT',
      'T.=..g....,......,.HH.TT',
      'T.=.ggg.....L......HH..T',
      'T.=gggg............HH..T',
      '====================...T',
      'T....L.......S.........T',
      'T..,,.....gg....,,...Y.T',
      'TffffffffffffffffffffffT',
      '~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~'
    ],
    riddles: {'21,7': 'riddle_cf'},
    encounters: [['cindercrow', 5, 7, 2], ['shellby', 5, 7, 2], ['nimbuzz', 6, 8, 1], ['zappip', 5, 6, 1]],
    houses: [{x: 19, y: 2, w: 2, h: 3, door: 19, to: 'lighthouse', tower: true}],
    warps: [{x: 0, y: 5, to: 'route', tx: 32, ty: 6, face: 'left'}, {x: 2, y: 0, to: 'hollow', tx: 2, ty: 16, face: 'up'}],
    signs: {'3,1': 'North: Cinder Hollow. The ground gets hot up there!', '13,6': ['light_on', 'Lumen Lighthouse. Shining again, thanks to a young trainer.', 'Lumen Lighthouse. Keeper Marla is in, but the lamp is dark.']},
    npcs: [{id: 'nico3', x: 10, y: 4, face: 'down', pal: 'nico', name: 'Nico', script: 'nico_cliffs', show: 'path_clear'}],
    items: [{x: 20, y: 6, item: 'berry', n: 2, flag: 'item_c1'}],
    shards: [{x: 20, y: 1, id: 'cliffs'}]
  },

  // ---------- secret grottos (hidden under obstacles) ----------
  petalhollow: {
    name: 'Petal Hollow', kind: 'outdoor', music: 'grove', seed: 231, theme: 'burrow', dark: true, dim: 'rgb(120,132,150)', cave: true, scene: 'cave', glowBoost: true,
    encounters: [['glimmoth', 6, 8, 2], ['petalpuff', 6, 8, 2], ['breezel', 6, 8, 2], ['nimbuzz', 7, 8, 1], ['sunnybud', 6, 8, 2, 'day'], ['emberfly', 6, 8, 2, 'dusk']],
    rows: [
      'TTTTTTTTTTTTTTTT',
      'TT..ggg..uTTT.CT',
      'T..ggggg...TTvTT',
      'T.ggg..u.......T',
      'T....TT..,,,,.uT',
      'TT.u.TT..ggg...T',
      'TTT.......ggg.TT',
      'TTTTTT..=..TTTTT',
      'TTTTTTTT=TTTTTTT'
    ],
    entry: {x: 8, y: 7, face: 'up'},
    warps: [{x: 8, y: 8, to: 'meadow', tx: 22, ty: 2, face: 'down'}],
    chests: {'14,1': {item: 'sun_drop', n: 1, flag: 'chest_petal'}},
    texts: {T: 'Packed earth, laced with flower roots.'},
    npcs: [],
    items: [{x: 3, y: 6, item: 'glow_lure', n: 1, flag: 'item_ph1'}],
    shards: [{x: 1, y: 4, id: 'petal'}]
  },
  tidehollow: {
    name: 'Tide Hollow', kind: 'outdoor', music: 'grove', seed: 241, theme: 'cave', dark: true, dim: 'rgb(100,120,170)', cave: true, scene: 'cave', glowBoost: true,
    encounters: [['otterpop', 6, 9, 3], ['crabbit', 6, 9, 2], ['pebblit', 7, 9, 2], ['lanterneel', 8, 9, 1]],
    fish: [['lumikoi', 7, 9, 2], ['lanterneel', 7, 9, 2], ['otterpop', 6, 8, 2]],
    rows: [
      'TTTTTTTTTTTTTTTT',
      'TTT...TTTT..TCTT',
      'T....~~~~~...q.T',
      'T.gg~~~~~~~..ggT',
      'T.gg.~~~~~...ggT',
      'TT....~~~..u...T',
      'TTT.u......T.TTT',
      'TTTTTT..=..TTTTT',
      'TTTTTTTT=TTTTTTT'
    ],
    entry: {x: 8, y: 7, face: 'up'},
    warps: [{x: 8, y: 8, to: 'shore', tx: 3, ty: 10, face: 'down'}],
    chests: {'13,1': {item: 'rare_orb', n: 3, flag: 'chest_tide'}},
    texts: {'~': 'A hidden sea pool. Tiny glowing fish dart under the surface.', T: 'Wet rock, crusted with tiny shells.'},
    npcs: [],
    items: [],
    shards: [{x: 12, y: 6, id: 'tide'}]
  },
  frosthollow: {
    name: 'Frost Hollow', kind: 'outdoor', music: 'sanctum', seed: 251, theme: 'crystal', dark: true, dim: 'rgb(110,115,175)', cave: true, scene: 'cave', glowBoost: true,
    encounters: [['crystallo', 19, 22, 3], ['voltram', 19, 22, 2], ['zephyrin', 20, 22, 1], ['sonarwing', 20, 22, 1], ['luminmoth', 21, 22, 1, 'dusk']],
    rows: [
      'TTTTTTTTTTTTTTTT',
      'T.....TTTTT..CTT',
      'T.ggg..u..T...TT',
      'T.ggg.........gT',
      'TTnTTT..u..ggg.T',
      'T..TTT.....ggg.T',
      'T..TTTT..u.....T',
      'TTTTTT..=..TTTTT',
      'TTTTTTTT=TTTTTTT'
    ],
    entry: {x: 8, y: 7, face: 'up'},
    warps: [{x: 8, y: 8, to: 'ridge', tx: 26, ty: 9, face: 'down'}],
    chests: {'13,1': {item: 'star_orb', n: 2, flag: 'chest_frost'}},
    texts: {T: 'Ice-blue crystal, cold enough to sting.'},
    npcs: [],
    items: [{x: 14, y: 6, item: 'golden_berry', n: 1, flag: 'item_fh1'}],
    shards: [{x: 1, y: 6, id: 'frost'}]
  },

  // ---------- the Rune Hall: a trophy for each great deed ----------
  runehall: {
    name: 'Rune Hall', kind: 'indoor', seed: 17, hall: true, stone: true, music: 'sanctum', pillar: 'rune',
    floor: ['#4a4c66', '#45475f', '#4f516c', '#474a62'], wall: '#3a3d58', wallS: '#323450',
    rows: [
      '###############',
      '###############',
      '#______E______#',
      '#X_____R_____X#',
      '#__A__RRR__A__#',
      '#_____RRR_____#',
      '#X____RRR____X#',
      '#__A__RRR__A__#',
      '#_____RRR_____#',
      '#X____RRR____X#',
      '#__A__RRR__A__#',
      '#___P_RRR_____#',
      '#######m#######'
    ],
    entry: {x: 7, y: 11, face: 'up'},
    exit: {map: 'village', x: 1, y: 9, face: 'right'},
    npcs: [{id: 'odo', x: 9, y: 11, face: 'left', fixed: true, pal: 'odo', name: 'Archivist Odo', script: 'odo'}]
  },

  // ---------- Monster Garden: one of every creature you have caught plays here ----------
  garden: {
    name: 'Monster Garden', kind: 'outdoor', music: 'meadow', seed: 271, garden: true,
    rows: [
      'TTTTTTTTTTTTT=TTTTTTTTTTTT',
      'TT,,,......L.=.L......,,TT',
      'T,,,.........=..........,T',
      'T,....,,,....=....,,,,...T',
      'T....,,,,,...=...,,,,,,..T',
      'T.....,,,....=....,,,,...T',
      'T..T.........=.........T.T',
      'T.....=============......T',
      'T.....=...........=...,,.T',
      'T.~~~~=...,,,,,...=..,,,.T',
      'T~~~~~~...,,,,,...=...,..T',
      'T~~~~~~~..,,,,,...=......T',
      'T.~~~~~~...........==....T',
      'T..~~~~...L.....L....TT..T',
      'TT.................TT....T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTT'
    ],
    warps: [{x: 13, y: 0, to: 'village', tx: 17, ty: 18, face: 'up'}],
    signs: {},
    texts: {'~': 'A clear garden pond. Something splashes happily under the lily pads.', ',': 'Flowers of every colour. The creatures love napping here.'},
    npcs: [{id: 'hazel', x: 15, y: 3, face: 'down', fixed: true, pal: 'hazel', name: 'Gardener Hazel', script: 'hazel'}],
    items: []
  },

  lighthouse: {
    name: 'Lumen Lighthouse', kind: 'indoor', seed: 13, scene: 'beach', wall: '#e3ddd0', wallS: '#d6cfbf', curtain: '#3d8f9e',
    rows: [
      '##########',
      '#w##QQ##w#',
      '#k______k#',
      '#__RRRR__#',
      '#__RRRR__#',
      '####z#####',
      '#________#',
      '#p______p#',
      '#________#',
      '####m#####'
    ],
    entry: {x: 4, y: 8, face: 'up'},
    exit: {map: 'cliffs', x: 19, y: 5, face: 'down'},
    texts: {k: 'Logbooks full of ship names and storm notes, written in neat blue ink.'},
    npcs: [
      {id: 'tove', x: 4, y: 6, face: 'down', pal: 'tove', name: 'Tove', script: 'tove', aside: {flag: 'beat_tove', x: 3, y: 6}},
      {id: 'marla', x: 4, y: 2, face: 'down', pal: 'marla', name: 'Keeper Marla', script: 'marla', show: 'marla_home'}
    ]
  }
};

// Trainer battles. '$rival' is replaced by the starter Nico picked.
export const TRAINERS = {
  nico: {name: 'Nico', team: [['$rival', 5]], reward: 80},
  bram: {name: 'Bram', team: [['mossmole', 5], ['shellby', 6]], reward: 120},
  nico2: {name: 'Nico', team: [['cindercrow', 13], ['$rival+', 15]], reward: 300},
  tove: {name: 'Tove', team: [['conchord', 14], ['mosshulk', 14], ['ashraven', 15]], reward: 350},
  marla: {name: 'Keeper Marla', kind: 'boss', team: [['conchord', 16], ['ashraven', 16], ['luminmoth', 17, 'honey_berry']], bag: {berry: 1}, reward: 900},
  selene: {name: 'Stargazer Selene', kind: 'boss', team: [['lunabun', 38], ['cometail', 38, 'cinder_charm'], ['orbitoad', 39], ['stormcrest', 40, 'honey_berry']], bag: {berry: 2}, reward: 3000},
  nico_final: {name: 'Nico', kind: 'boss', team: [['voltwing', 23], ['ashraven', 23, 'swift_shell'], ['$rival+', 25, 'honey_berry']], bag: {berry: 1}, reward: 1200},
  poppy: {name: 'Poppy', team: [['petalpuff', 5], ['breezel', 5]], reward: 140},
  jo: {name: 'Fisher Jo', team: [['gullet', 5], ['crabbit', 6]], reward: 150},
  ghost: {name: 'Captain Barnaby', kind: 'boss', scale: 1, glow: true, team: [['lanterneel', 10], ['mimichest', 10], ['sonarwing', 11]], bag: {berry: 1}, reward: 600},
  wade: {name: 'Wade', team: [['shellby', 8], ['croakle', 9], ['fungloom', 9]], reward: 220},
  ruby: {name: 'Ruby', team: [['magmite', 11], ['pebblit', 12], ['cindercrow', 12]], reward: 260},
  sol: {name: 'Sol', kind: 'boss', team: [['voltram', 24, 'storm_charm'], ['crystallo', 24], ['zephyrin', 25, 'feather_charm'], ['bouldron', 26, 'honey_berry']], bag: {berry: 2}, reward: 2000},
  rosa: {name: 'Gardener Rosa', team: [['sunnybud', 6], ['mossmole', 6]], reward: 120},
  theo: {name: 'Gardener Theo', team: [['petalpuff', 7], ['sunnybud', 7]], reward: 130},
  fern: {name: 'Leader Fern', kind: 'boss', team: [['sunnybud', 7], ['fungloom', 7], ['mossmole', 8, 'petal_charm']], bag: {berry: 1}, reward: 400},
  nia: {name: 'Swimmer Nia', team: [['otterpop', 8], ['shellby', 8]], reward: 150},
  bo: {name: 'Swimmer Bo', team: [['croakle', 9], ['crabbit', 9]], reward: 160},
  maris: {name: 'Captain Maris', kind: 'boss', team: [['otterpop', 9], ['croakle', 9], ['crabbit', 10, 'seaglass_charm']], bag: {berry: 1}, reward: 500},
  ned: {name: 'Tinker Ned', team: [['nimbuzz', 10], ['zappip', 10]], reward: 170},
  pia: {name: 'Tinker Pia', team: [['lanterneel', 11], ['glimmoth', 10]], reward: 180},
  volta: {name: 'Leader Volta', kind: 'boss', team: [['nimbuzz', 11], ['lanterneel', 12], ['voltwing', 12, 'storm_charm']], bag: {berry: 1}, reward: 600},
  ola: {name: 'Smith Ola', team: [['magmite', 12], ['pebblit', 12]], reward: 190},
  gus: {name: 'Smith Gus', team: [['emberfly', 12], ['cindercrow', 13]], reward: 200},
  brann: {name: 'Leader Brann', kind: 'boss', team: [['magmite', 12], ['ashraven', 13], ['bouldron', 13, 'granite_charm']], bag: {berry: 1}, reward: 700}
};
// starter you pick -> starter Nico takes (the one yours is strong against)
export const RIVAL_PICK = {emberkit: 'sproutle', puddlepup: 'emberkit', sproutle: 'puddlepup'};

// First-time tips: each shows once per save, the first time it applies.
export const TIPS = {
  shop: 'Shops sell berries, orbs and handy tools for shells. Look for Wren\u2019s striped stall by the village pond, and Pim the Peddler out on the routes.',
  bonus: 'Bonus challenge: catch every kind of wild creature for Henrik\u2019s log. Your progress shows under the Next box and in the Journal.',
  menu: 'Press M (or tap Menu) for your Journal, Team, Bag and trainer card. Tap any creature to see its page.',
  grass: 'Tall grass hides wild creatures. Weaken one in battle, then throw a Lumen Orb from your Bag to catch it.',
  map: 'Tap the mini map (or press N) for a big map with every exit named. The Island tab shows how all the areas connect.',
  types: 'Moves marked \u25b2 Strong do double damage to this foe, \u25bc Weak only half. Each creature\u2019s page lists its strengths and weaknesses.',
  catch: 'The lower a wild creature\u2019s HP, the easier it is to catch. Status effects like Burn or Shock help too.',
  faint: 'A fainted creature can\u2019t battle until it is healed. Mum, Nico and a few locals will heal your team for free.',
  held: 'You got a held item! Open Menu, then Team, tap a creature and give it the item. It works in every battle.',
  weather: 'Weather changes during the day and powers up some moves. Check the area name banner when you arrive.',
  evolve: 'Evolved creatures can learn a signature move that nobody else knows. Their page in Team shows when.',
  friend: 'Your partner trusts you more and more. Close partners sometimes hang on with 1 HP instead of fainting.',
  fishing: 'Face any water and press A to cast. When the float dips and the ! appears, press A again, fast.',
  quest: 'Side quests and your progress are listed in your Journal.',
  badge: 'Keeper Marla only battles trainers with all four arena badges. Your Journal and trainer card show which ones you have.',
  dungeon: 'Riddle stones open the crystal gates. The mini map only shows the parts of a dungeon you have explored.',
  field: 'Brambles, cracked rocks and webbed dark passages hide secrets. A Gale, Stone or Ember creature on your team can clear them: face one and press A.',
  shard: 'Lumen shards are hidden all over the island. Every four fuse into a lasting bonus. Your Journal shows your shards and field skills.',
  hall: 'The Rune Hall shows your greatest deeds as trophies. Walk up to a pedestal and press A to read it.',
  garden: 'Every kind of creature you catch moves into the Monster Garden. Walk up to one and press A to play.',
  treasure: 'You found half of a treasure map! Find the other half and an X shows where the treasure is buried. A Stone creature can dig it up.',
  night: 'Night events: a glowing creature roams somewhere on the island each night, and a ghost ship anchors at Saltspray Shore. They vanish at dawn!'
};

// Lighthouse Challenge: endless trainers after the story. Teams come from this pool and grow with your streak.
export const TOWER = {
  names: ['Ace Lio', 'Sailor Fen', 'Ranger Ada', 'Scout Mila', 'Hiker Tom', 'Diver Kai', 'Painter June', 'Twins Pia & Pip', 'Captain Ro', 'Gardener Ines', 'Stargazer Oli', 'Baker Lu'],
  pool: ['blazelynx', 'tidehound', 'thornback', 'voltwing', 'mosshulk', 'conchord', 'ashraven', 'luminmoth', 'zephyrin', 'clawsurge', 'bouldron', 'magmite', 'crystallo', 'voltram', 'lumikoi', 'croakle', 'fungloom', 'gullet', 'petalpuff'],
  held: ['honey_berry', 'swift_shell', 'cinder_charm', 'seaglass_charm', 'petal_charm', 'storm_charm', 'granite_charm', 'feather_charm'],
  prizes: [['rare_orb', 2], ['honey_berry', 1], ['berry', 5], ['swift_shell', 1], ['tonic', 3], ['star_charm', 1]]
};

// Dialog scripts. A plain string is a line of dialog.
// {if:'flag'|'!flag', then:[], else:[]}  {set:'flag'}  {give:'item', n}  {choice:'text', options:[{t, do:[]}]}
// {rest:true} heals the team with a nap   {heal:true} heals with a sparkle   {starter:'id'}   {battle:'trainerId'} (script stops if you lose)
// {give:'shells', n} adds money   {shop:true} opens Wren's stall   {box:true} storage box   {ending:true} relights the lamp and rolls credits
export const SCRIPTS = {
  hazel: [
    {if: '!met_hazel', then: [
      'Welcome to the Monster Garden! I look after it.',
      'Whenever you befriend a new kind of creature, one of its cousins moves in here. Your team stays with you, of course.',
      'Walk up to any of them and press A. They love visitors!',
      {set: 'met_hazel'}
    ], else: ['At night they all curl up and sleep. It is the sweetest sight on the island.']},
    '{gardencount} kinds of creatures live in the garden right now.'
  ],
  captain: [
    {if: '!has_starter', then: ['Boo! Hah, did I scare ye? Come back when ye have a partner creature, little one.'], else: [
      {if: 'ghost_tonight', then: ['My crew needs to rest their bones. Come back another night, landlubber!'], else: [
        {if: '!beat_ghost', then: [
          'Yo ho... When the moon rises, the Lantern Wraith drops anchor here once more.',
          'I am Captain Barnaby. A hundred years I have sailed these waters, and my crew still loves a good battle!'
        ], else: ['Back again? My crew has been waiting all night for a rematch!']},
        {choice: 'Battle the ghost crew?', options: [
          {t: 'Yes', do: [{battle: 'ghost'}, {set: 'ghost_tonight'}, {if: '!beat_ghost', then: [
            {set: 'beat_ghost'}, 'Har har! Ye fight like a true sea dog. Take this from my treasure hold!', {give: 'star_orb', n: 2}
          ], else: ['Well fought! The Lantern Wraith will be back tomorrow night.']}]},
          {t: 'No', do: ['Then off with ye, before the tide turns!']}
        ]}
      ]}
    ]}
  ],
  odo: [
    {if: '!met_odo', then: [
      'Welcome to the Rune Hall, {name}! Only the greatest deeds on Lumen Isle earn a trophy in here.',
      'Win all six, and the Grand Lumen Cup at the top of the hall is yours.',
      {set: 'met_odo'}
    ], else: ['Every trophy in this hall tells a story. I polish them every morning.']},
    'You have won {trophies} of 6 trophies so far.',
    {if: 'shards_all', then: ['You found all 12 Lumen shards. The Lumen Crown suits this hall perfectly.'], else: ['And you have found {shards} of 12 Lumen shards. Find them all and the Lumen Crown joins the collection.']}
  ],
  intro: [{say: 'You wake to the smell of fresh bread. Something about today feels important.'}],
  mum: [
    {if: '!got_berries', then: [
      'Morning, {name}! Nico knocked twice already. Something about the lighthouse.',
      'Take these for the road. Wild creatures can be a handful.',
      {give: 'berry', n: 3}, {give: 'shells', n: 150}, {set: 'got_berries'},
      'And some pocket money. Wren sells orbs and berries at her stall by the pond, right outside.'
    ], else: [
      {choice: 'Need a little rest before you head out?', options: [
        {t: 'Yes, please', do: [{rest: true}, 'There you go. Fresh as a daisy!']},
        {t: 'No, thanks', do: [{if: 'nico_route', then: ['Off to Mossy Route? Be home before the lanterns go out!'], else: [{if: 'has_starter', then: ["What a sweet partner! Nico's waiting by the pond, I think."], else: ["Henrik was asking for you. Pop over to their house, the one with the teal roof."]}]}]}
      ]}
    ]}
  ],
  nico_village: [
    {if: '!has_starter', then: [
      'There you are, {name}! The lighthouse went dark last night.',
      "Dad has a surprise for you at our house. The one with the teal roof. Hurry!",
      {set: 'met_nico'}
    ], else: [{if: '!met_nico', then: [
      'There you are, sleepyhead! The lighthouse went dark last night.',
      "Everyone says the creatures on Mossy Route are restless. Keeper Marla won't let anyone up the tower.",
      {set: 'met_nico'}
    ]},
    {choice: 'Want to go and look at Mossy Route together?', options: [
      {t: "Let's go!", do: ["Great! Meet me at the start of the route. Follow the path east, past the pond!", {set: 'nico_route'}]},
      {t: 'Not yet', do: ["Fine, but don't take forever. I'll be right here."]}
    ]}
  ]}],
  nico_route: [
    {if: '!beat_nico', then: [
      'You made it! Listen... the grass is rustling way more than usual.',
      "But first: let's see whose partner is stronger. Ready or not, here I come!",
      {battle: 'nico'},
      "Wow, you two are good! I'd better train harder.",
      'A rockslide is blocking the cliff path to the lighthouse, by the way. Typical!',
      'Catch a few friends in the tall grass. Weaken them first, then throw an orb!',
      'Oh, and Keeper Marla only battles trainers with all four arena badges.',
      'The first arena is the Greenhouse in Sunpetal Meadow, north of the village. Race you there!',
      {set: 'beat_nico'}
    ], else: ['The rangers say the rockslide gets cleared soon. Until then, explore!']}
  ],
  henrik: [
    {if: '!has_starter', then: [
      'Ah, there you are! Nico ran off already, as usual.',
      'These three turned up by the old lighthouse the night it went dark. They need someone to look after them.',
      {choice: 'Which one will be your partner?', options: [
        {t: 'Emberkit, Ember type', do: [{starter: 'emberkit'}]},
        {t: 'Puddlepup, Tide type', do: [{starter: 'puddlepup'}]},
        {t: 'Sproutle, Bloom type', do: [{starter: 'sproutle'}]}
      ]},
      'Look after each other. Take these too.',
      {give: 'orb', n: 5},
      'Lumen Orbs help you befriend wild creatures. Weaken them first, then throw one.',
      'Nico will want a partner as well. I bet he takes the one nobody else would pick. He always roots for the underdog.'
    ], else: [
      {if: 'nico_route', then: ['Heading to Mossy Route, are you? Bring Nico back by dinner.'],
        else: ['When I was young the lighthouse never went dark. Keeper Marla must be worried sick.']},
      {dexgifts: true},
      {if: 'caught_all', then: [{if: '!log_reward', then: [
        "You've befriended every kind of wild creature on Lumen Isle! I haven't seen that in thirty years.",
        'Take this. My old Glow Charm. Rare glowing creatures seem to find whoever wears it.',
        {set: 'log_reward'}, {set: 'has_charm'}, {say: 'You got the Glow Charm!', who: null, got: true}
      ]}], else: [{if: 'light_on', then: ['How is your creature log? You have caught {wildcaught} of the {wildtotal} kinds of wild creatures. Catch them all and I have something special for you.']}]},
      {choice: 'Want to use the storage box?', options: [
        {t: 'Yes', do: [{box: true}]},
        {t: 'No, thanks', do: []}
      ]}
    ]}
  ],
  ove: [
    {if: 'has_starter', then: [{if: '!has_lantern', then: [
      'Heading out exploring, are you? Then you will want this.',
      "My old lantern. Glowcap Grove, north of Mossy Route, is dark as the bottom of a well.",
      {set: 'has_lantern'}, {say: "You got Ove's old lantern!", who: null, got: true}
    ]}]},
    {if: 'beat_nico', then: [{if: '!has_rod', then: [
      'You battled Nico? Then you are ready for this. My spare fishing rod!',
      {set: 'has_rod'}, {say: "You got Ove's fishing rod!", who: null, got: true},
      'Face any water and press A to cast. When the float dips, press A again, quick!',
      'The pond hides a rare one. A koi that glows like a lantern...'
    ]}]},
    "Shh... you'll scare the fish.",
    {choice: "Want to hear a fisherman's secret?", options: [
      {t: 'Sure', do: ['Shellby like to nap near water. Try the grass by the stream on Mossy Route.']},
      {t: 'Maybe later', do: ['Suit yourself. The pond keeps its secrets.']}
    ]}
  ],
  wren: [
    {if: '!wren_met', then: ["Welcome to Wren's stall! Orbs, berries, tonics. Everything a young trainer needs.", 'Win arena badges and I can get you fancier things, too.', {set: 'wren_met'}], else: ["Back for more? Here's what I've got today."]},
    {shop: true}
  ],
  nico_cliffs: [
    {if: '!beat_nico2', then: [
      'You made it past the rockslide too!',
      {if: 'marla_home', then: ['Keeper Marla is back in the lighthouse.'], else: ['Keeper Marla is away, checking on the arena leaders. She only comes back once someone has all four badges.']},
      "She won't battle just anyone. One more round with me first, to warm up!",
      {battle: 'nico2'},
      "Okay, okay, you're ready. Hold still, let me patch up your team.",
      {heal: true}, {set: 'beat_nico2'},
      {if: 'marla_home', then: ['Go light that lamp. The whole island is counting on you!'], else: ['Win every arena badge, then the Keeper will come home. The whole island is counting on you!']}
    ], else: [
      {if: 'light_on', then: ['Look at it shine! I always knew you could do it.'], else: []},
      {choice: 'Want me to patch up your team?', options: [
        {t: 'Yes, please', do: [{heal: true}, 'All better! Good luck up there.']},
        {t: "We're fine", do: ['Suit yourself!']}
      ]}
    ]}
  ],
  tove: [
    {if: '!beat_tove', then: [
      "I'm Tove, the Keeper's apprentice. Nobody climbs these stairs without passing me!",
      {battle: 'tove'},
      'Wow. Fine, fine. Here, let me patch up your team.',
      {heal: true}, {set: 'beat_tove'},
      {if: 'marla_home', then: ['The Keeper likes a fair fight. She is upstairs. Good luck, you will need it.'],
        else: ['The Keeper is away right now, checking on the four arena leaders.', 'She only comes back to the lighthouse once a trainer has beaten every one of them. You have {badges} of 4 badges.']}
    ], else: [{if: 'light_on', then: [
    'The light is back! I get to polish the lens every morning now.',
    {choice: 'Want to try the Lighthouse Challenge? One trainer after another, as long as you can keep winning.', options: [
      {t: "Let's go!", do: [{tower: true}]},
      {t: 'How does it work?', do: ['Your team gets healed at the start, then you battle trainer after trainer. Every third win I patch you up a little.', 'Each win earns shells, and every five wins a prize. Your best streak goes on your trainer card!']},
      {t: 'Not now', do: ['The lens and I will be here.']}
    ]}
  ], else: [{if: 'marla_home', then: ['The Keeper is waiting upstairs.'], else: ['The Keeper is still away visiting the arena leaders.', 'Win all four arena badges ({badges} of 4) and she will come home to the lighthouse.']}]}]}
  ],
  marla: [
    {if: '!beat_marla', then: [{if: '!badges_all', then: [
      'You want to battle me? Not yet, young trainer.',
      'Only a trainer with all four arena badges can rekindle the lamp. You have {badges} of 4.',
      'The Greenhouse, the Tidepool, the Spark Works and the Cinder Forge. Come back with every badge.'
    ], else: [
      'So you are {name}, the one who came through the grass and past the rockslide.',
      "The lamp burns on the light of the island's creatures. When they grew restless, it went dark.",
      "Only a trainer they trust can rekindle it. Show me that bond. I won't go easy on you!",
      {battle: 'marla'},
      '...Well. Your team fights for you, and you fight for them. That is exactly what the lamp needs.',
      'Stand beside the lamp with your partners. Let their light in.',
      {set: 'beat_marla'}, {ending: true},
      'Lumen Isle has its lighthouse back. Thank you, young trainer.'
    ]}], else: ['The light reaches all the way to the mainland tonight.', 'Come visit any time, {name}. The lamp always burns brighter when you are here.']}
  ],
  lina: ["I'm counting butterflies! Seven so far. Or eight. Did that one count?"],
  bram: [
    {if: '!has_starter', then: [
      "Ho there! I'm Bram, hiker and creature trainer.",
      "Once you have a partner of your own, come find me. I'll show you how a real battle works!"
    ], else: [{if: '!beat_bram', then: [
      "Ho there! I'm Bram, hiker and creature trainer. And you've got a partner now!",
      "Let's see what you two can do. Don't hold back!",
      {battle: 'bram'},
      'Ha! What a pair. Here, a hiker always carries spares.',
      {give: 'orb', n: 3}, {set: 'beat_bram'},
      "You've earned the cliff path, too. Let me help the rangers shift that rockslide.",
      {set: 'path_clear'}, {say: 'A low rumble echoes from the east. The rockslide is cleared!', who: null}
    ], else: ['The cliff path is open. Keeper Marla lives in the lighthouse at the end, when she is not off checking on the arena leaders. Tough as old rope, that one!']}]}
  ],
  ivy: ['The stream is so clear today. I saw little Puddlepups splashing upstream!'],
  rosa: [{if: '!beat_rosa', then: ['Welcome to the Greenhouse! Nobody reaches Leader Fern without getting past me.', {battle: 'rosa'}, "Ooh, you've got green fingers. Go on through!", {set: 'beat_rosa'}], else: ['The leader is waiting at the back. Good luck!']}],
  theo: [{if: '!beat_theo', then: ['One more gardener to go. My plants bite back!', {battle: 'theo'}, 'Fair enough. Fern is just ahead.', {set: 'beat_theo'}], else: ['The leader is waiting at the back. Good luck!']}],
  fern: [{if: '!beat_fern', then: ["I'm Fern. My Bloom creatures grow stronger with every season.", 'Show me how your team has grown!', {battle: 'fern'}, 'Lovely. You and your partners are in full bloom.', {set: 'beat_fern'}, {set: 'badge_bloom'}, {badge: 'bloom'}, {give: 'rare_orb', n: 2}, 'Badges: {badges} of 4.', {if: 'badges_all', then: [{say: 'News travels fast on Lumen Isle: Keeper Marla has returned to the lighthouse! She is ready for your challenge.', who: null}]}], else: ['Keep going: the Tidepool Arena is on Saltspray Shore, south of the village.']}],
  nia: [{if: '!beat_nia', then: ['Splash! Want to get to the Captain? Swim past me first!', {battle: 'nia'}, 'Wow, you made waves. On you go!', {set: 'beat_nia'}], else: ['The leader is waiting at the back. Good luck!']}],
  bo: [{if: '!beat_bo', then: ['Last stop before the Captain. Ready to get soaked?', {battle: 'bo'}, 'Okay, okay. The Captain is waiting.', {set: 'beat_bo'}], else: ['The leader is waiting at the back. Good luck!']}],
  maris: [{if: '!beat_maris', then: ["Ahoy! I'm Captain Maris. I've sailed every sea around Lumen Isle.", "Let's see if you can ride out a storm!", {battle: 'maris'}, "Hah! That's a trainer who knows the tides.", {set: 'beat_maris'}, {set: 'badge_tide'}, {badge: 'tide'}, {give: 'rare_orb', n: 2}, 'Badges: {badges} of 4.', {if: 'badges_all', then: [{say: 'News travels fast on Lumen Isle: Keeper Marla has returned to the lighthouse! She is ready for your challenge.', who: null}]}], else: ['Next, try the Spark Works in Mirewood Marsh, south of Mossy Route.']}],
  ned: [{if: '!beat_ned', then: ['Careful! The coils in here are live. So is my team!', {battle: 'ned'}, 'Short-circuited! Fine, pass.', {set: 'beat_ned'}], else: ['The leader is waiting at the back. Good luck!']}],
  pia: [{if: '!beat_pia', then: ['Only one tinker left. Mind the sparks!', {battle: 'pia'}, 'Bzzt. You win. Volta is just ahead.', {set: 'beat_pia'}], else: ['The leader is waiting at the back. Good luck!']}],
  volta: [{if: '!beat_volta', then: ["I'm Volta. Every light on this island runs on a little bit of Spark.", "Let's see if you can handle the full voltage!", {battle: 'volta'}, 'Shocking. In the best way.', {set: 'beat_volta'}, {set: 'badge_spark'}, {badge: 'spark'}, {give: 'rare_orb', n: 2}, 'Badges: {badges} of 4.', {if: 'badges_all', then: [{say: 'News travels fast on Lumen Isle: Keeper Marla has returned to the lighthouse! She is ready for your challenge.', who: null}]}], else: ['The last arena is the Cinder Forge in Cinder Hollow, north of the Lighthouse Cliffs.']}],
  ola: [{if: '!beat_ola', then: ["Hot in here, isn't it? It's about to get hotter!", {battle: 'ola'}, 'Tempered like steel. Go on!', {set: 'beat_ola'}], else: ['The leader is waiting at the back. Good luck!']}],
  gus: [{if: '!beat_gus', then: ['Last smith before the Leader. Bring your best!', {battle: 'gus'}, 'Ha! Brann will like you.', {set: 'beat_gus'}], else: ['The leader is waiting at the back. Good luck!']}],
  brann: [{if: '!beat_brann', then: ["I'm Brann. I forge my team from stone and fire.", "Strike hard, or don't strike at all!", {battle: 'brann'}, 'Solid. Like a good anvil.', {set: 'beat_brann'}, {set: 'badge_stone'}, {badge: 'stone'}, {give: 'rare_orb', n: 2}, 'Badges: {badges} of 4.', {if: 'badges_all', then: [{say: 'News travels fast on Lumen Isle: Keeper Marla has returned to the lighthouse! She is ready for your challenge.', who: null}]}], else: ['With four badges, Keeper Marla will see you. Off to the lighthouse!']}],
  pim: [{if: '!pim_met', then: ["Pim the Peddler, at your service! I walk all over Lumen Isle with this big pack.", 'Berries, orbs, bells, charms... the more badges you win, the better my stock gets.', {set: 'pim_met'}], else: ['Back again? Have a look!']}, {shop: true}],
  abyssor: [
    {say: 'A gigantic serpent towers over the lake. Water streams from its crest.', who: null},
    {say: 'Abyssor lowers its head and stares at you with glowing eyes...', who: null},
    {legend: true}
  ],
  abyssor_calm: [{say: 'The lake is perfectly still. Three riddle stones stand around the shore.', who: null}],
  selene: [{if: '!beat_selene', then: [
    'Oh! A visitor... on the moon. You must be {name}.',
    'I came up the moonbeam years ago to watch the stars. Nobody has ever followed me.',
    'Let us see if your team shines as brightly as they do!',
    {battle: 'selene'},
    'Beautiful. Truly, a battle among the stars.', {set: 'beat_selene'},
    {give: 'star_orb', n: 3}, {give: 'sun_drop', n: 2},
    'Come back whenever you like. The view of Lumen Isle from up here never gets old.'
  ], else: ['Look down there... you can see the lighthouse from here. Isn\u2019t it lovely?']}],
  riddle_v: [{if: 'riddle_v', then: ['The riddle stone is quiet now. The crystal gate stands open.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"I have keys but open no locks. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A door', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A piano', do: [{set: 'riddle_v'}, {say: 'The stone glows! With a soft chime, the crystal gate slides open.', who: null}]},
      {t: 'A treasure chest', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_rt: [{if: 'riddle_rt', then: ['The riddle stone is quiet now. The crystal gate stands open.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"The more I dry, the wetter I get. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A towel', do: [{set: 'riddle_rt'}, {say: 'The stone glows! With a soft chime, the crystal gate slides open.', who: null}]},
      {t: 'A river', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'The sun', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_md: [{if: 'riddle_md', then: ['The riddle stone is quiet now. The crystal gate stands open.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"I am tall when I am young and short when I am old. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A tree', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A candle', do: [{set: 'riddle_md'}, {say: 'The stone glows! With a soft chime, the crystal gate slides open.', who: null}]},
      {t: 'A shadow', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_gv: [{if: 'riddle_gv', then: ['The riddle stone is quiet now. Its hidden hollow is empty.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"The more of me there is, the less you can see. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'Mushrooms', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'Darkness', do: [{set: 'riddle_gv'}, {say: 'The stone glows! A hidden hollow opens beneath it.', who: null}, {give: 'rare_orb', n: 2}, {give: 'honey_berry', n: 1}]},
      {t: 'Water', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_cf: [{if: 'riddle_cf', then: ['The riddle stone is quiet now. Its hidden hollow is empty.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"I have a neck but no head, and I wear a cap. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A crab', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A bottle', do: [{set: 'riddle_cf'}, {say: 'The stone glows! A hidden hollow opens beneath it.', who: null}, {say: 'Inside is a message in a bottle... and some treasure!', who: null}, {give: 'shells', n: 300}, {give: 'rare_orb', n: 1}]},
      {t: 'A lighthouse', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_mb: [{if: 'riddle_mb', then: ['The riddle stone is quiet now. The crystal gate stands open.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"What can you catch but never throw?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A cold', do: [{set: 'riddle_mb'}, {say: 'The stone glows! With a soft chime, the crystal gate slides open.', who: null}]},
      {t: 'A ball', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A fish', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_mr: [{if: 'riddle_mr', then: ['The riddle stone is quiet now. The crystal gate stands open.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"Feed me and I grow, give me a drink and I die. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A cactus', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'Fire', do: [{set: 'riddle_mr'}, {say: 'The stone glows! With a soft chime, the crystal gate slides open.', who: null}]},
      {t: 'A Magmite', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_d1: [{if: 'riddle_d1', then: ['The riddle stone is quiet now. The crystal gate stands open.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"I have a bed but never sleep, and a mouth but never eat. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A cave', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A river', do: [{set: 'riddle_d1'}, {say: 'The stone glows! With a soft chime, the crystal gate slides open.', who: null}]},
      {t: 'A bear', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_k1: [{if: 'riddle_k1', then: ['The riddle stone is quiet now, glowing softly.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"The more you share me, the less I am. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A secret', do: [{set: 'riddle_k1'}, {say: 'The stone glows!', who: null}, {if: 'riddle_k1', then: [{if: 'riddle_k2', then: [{if: 'riddle_k3', then: [{say: 'All three stones are glowing. Deep under the lake, something huge is waking...', who: null}]}]}]}]},
      {t: 'A cake', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A crystal', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_k2: [{if: 'riddle_k2', then: ['The riddle stone is quiet now, glowing softly.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"I have cities but no houses, forests but no trees, water but no fish. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A dream', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A map', do: [{set: 'riddle_k2'}, {say: 'The stone glows!', who: null}, {if: 'riddle_k1', then: [{if: 'riddle_k2', then: [{if: 'riddle_k3', then: [{say: 'All three stones are glowing. Deep under the lake, something huge is waking...', who: null}]}]}]}]},
      {t: 'A painting', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_k3: [{if: 'riddle_k3', then: ['The riddle stone is quiet now, glowing softly.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"I can fill a whole room but take up no space. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'Light', do: [{set: 'riddle_k3'}, {say: 'The stone glows!', who: null}, {if: 'riddle_k1', then: [{if: 'riddle_k2', then: [{if: 'riddle_k3', then: [{say: 'All three stones are glowing. Deep under the lake, something huge is waking...', who: null}]}]}]}]},
      {t: 'Air', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'Music', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_m1: [{if: 'riddle_m1', then: ['The riddle stone is quiet now, glowing softly.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"I am always coming but never arrive. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'Tomorrow', do: [{set: 'riddle_m1'}, {say: 'The stone glows!', who: null}, {say: 'A hidden hollow opens in the moon dust!', who: null}, {give: 'golden_berry', n: 2}, {give: 'shells', n: 600}]},
      {t: 'The moon', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A comet', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_g1: [{if: 'riddle_g1', then: ['The riddle stone is quiet now. The crystal gate stands open.'], else: [
    {say: 'Words are carved into the stone:', who: null}, {say: '"The more you take, the more you leave behind. What am I?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'Seashells', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'Footsteps', do: [{set: 'riddle_g1'}, {say: 'The stone glows! With a low rumble, the crystal gate slides open.', who: null}]},
      {t: 'Waves', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]}
    ]}]}],
  riddle_g2: [{if: 'riddle_g2', then: ['The riddle stone is quiet now. The crystal gate stands open.'], else: [
    {say: 'Another riddle stone:', who: null}, {say: '"I shine all night but never move, and every ship is glad to see me."', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'The moon', do: [{say: 'The moon moves across the sky... The stone stays dark.', who: null}]},
      {t: 'A lantern fish', do: [{say: 'Nothing happens. The stone stays dark.', who: null}]},
      {t: 'A lighthouse', do: [{set: 'riddle_g2'}, {say: 'Of course! The stone glows and the last gate slides open.', who: null}]}
    ]}]}],
  riddle_r1: [{if: 'riddle_r1', then: ['The runes are calm. The gate is open.'], else: [
    {say: 'Old runes glow on the stone:', who: null}, {say: '"Ember beats Bloom. Bloom beats Tide. Tide beats...?"', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'Spark', do: [{say: 'The runes flicker and go dark.', who: null}]},
      {t: 'Ember', do: [{set: 'riddle_r1'}, {say: 'The runes blaze! The great door grinds open.', who: null}]},
      {t: 'Gale', do: [{say: 'The runes flicker and go dark.', who: null}]}
    ]}]}],
  riddle_r2: [{if: 'riddle_r2', then: ['The runes are calm. The gate is open.'], else: [
    {say: 'The last rune stone hums:', who: null}, {say: '"I have wings but never fly. I turn all day yet go nowhere."', who: null},
    {choice: 'What do you answer?', who: null, options: [
      {t: 'A windmill', do: [{set: 'riddle_r2'}, {say: 'The runes shine brighter than ever. The way to the shrine is open...', who: null}]},
      {t: 'A dragon', do: [{say: 'Somewhere above, something huge stirs... but the gate stays shut.', who: null}]},
      {t: 'A kite', do: [{say: 'The runes flicker and go dark.', who: null}]}
    ]}]}],
  aurorix: [
    {say: 'A colossal dragon rests among the ruins. Light ripples across its wings like the northern sky.', who: null},
    {say: 'Aurorix opens one eye. The air begins to hum...', who: null},
    {legend: true}
  ],
  nico_meadow: [{if: '!nico_meadow_gift', then: [
    "{name}! I come here to nap in the flowers. Don't tell Dad.",
    "Poppy beat me twice already. Her Breezel is so fast! Here, you'll need these more than me.",
    {give: 'berry', n: 2}, {set: 'nico_meadow_gift'}
  ], else: ['Spark and Stone moves send Gale creatures flying. Remember that against Poppy!']}],
  nico_hollow: ["Phew, it's hot in here! Ruby trains up ahead.", 'Her Stone creatures laugh at Ember moves. Bring Tide or Bloom moves.', {if: 'marla_home', then: ["I'll head back to the lighthouse soon. Marla is waiting for you!"], else: ['Once you have all four badges, Keeper Marla comes back to the lighthouse. I can not wait!']}],
  nico_ridge: [{if: '!beat_nico_final', then: [
    'Took you long enough, {name}! I have been training up here every day.',
    'You lit the lighthouse, you beat the Keeper herself... but you have never beaten me at my best.',
    "One last battle. No holding back. Let's go!",
    {battle: 'nico_final'},
    '...Yeah. You really are the best trainer on Lumen Isle.', {set: 'beat_nico_final'},
    'Take this Storm Charm. Spark moves hit harder with it. Dad gave it to me when I was little.',
    {give: 'storm_charm', n: 1}, {heal: true},
    'Sol is at the summit. Show them what we islanders can do!'
  ], else: ["Next time I'll win. Probably. Go get Sol!"]}],
  poppy: [{if: '!has_starter', then: ["I'm Poppy! I battle with the creatures of the meadow. Come back once you have a partner!"], else: [{if: '!beat_poppy', then: [
    'The meadow breeze makes my creatures extra quick. Ready?',
    {battle: 'poppy'},
    "Aw, petals everywhere! You're really good.", {set: 'beat_poppy'},
    'Tip: Gale moves blow Bloom creatures away, but Spark and Stone creatures shrug them off.'
  ], else: ['Breezel love to race the wind up and down the meadow.']}, {if: 'beat_poppy', then: [{if: '!poppy_item', then: [{give: 'feather_charm', n: 1}, {set: 'poppy_item'}, 'Take my Feather Charm! A creature holding it hits harder with Gale moves.']}]}]}],
  hana: [
    {if: '!hana_gift', then: ['Bzz, hello there! I keep the meadow bees.', 'Take some berries for your team. Fresh today!', {give: 'berry', n: 3}, {set: 'hana_gift'}]},
    {if: '!quest_bees', then: ['Oh dear... three of my bees flew off this morning. Could you catch them for me? They buzz around the flowers.', {set: 'quest_bees'}, {say: 'New side quest: find Hana\u2019s three runaway bees.', who: null}],
      else: [{if: 'hana_done', then: ['My bees are home and happy. Petalpuff only come out while the sun is up, by the way.'],
        else: [{if: 'bees_all', then: ['You found all three! Thank you, thank you.', 'Here, my very best Honey Berry.', {give: 'honey_berry', n: 1}, {set: 'hana_done'},
          'Let a creature hold it. When it gets badly hurt, it takes a bite and recovers.'], else: ['My bees are still out there. You have caught {bees} of 3.']}]}]}
  ],
  bee1: [{say: 'Bzzz! The runaway bee lands on your finger.', who: null}, {set: 'bee1'}, {say: 'You caught a bee! ({bees} of 3)', who: null, got: true}],
  bee2: [{say: 'Bzzz! The runaway bee lands on your finger.', who: null}, {set: 'bee2'}, {say: 'You caught a bee! ({bees} of 3)', who: null, got: true}],
  bee3: [{say: 'Bzzz! The runaway bee lands on your finger.', who: null}, {set: 'bee3'}, {say: 'You caught a bee! ({bees} of 3)', who: null, got: true}],
  jo: [{if: '!has_starter', then: ["Ahoy! Get yourself a partner creature and we'll have a proper sea battle."], else: [{if: '!beat_jo', then: [
    "The tide's coming in, and so is my team! Let's battle!",
    {battle: 'jo'},
    "Well, I'll be. Hooked and landed!", {set: 'beat_jo'},
    'Tide moves hit Stone creatures hard. Remember that if you ever visit Cinder Hollow.'
  ], else: ["Crabbits pinch two or three times in a row. Don't let the little ones fool you!"]}, {if: 'beat_jo', then: [{if: '!jo_item', then: [{give: 'swift_shell', n: 1}, {set: 'jo_item'}, 'Here, a Swift Shell from the deep. Now and then it lets its holder move first.']}]}]}],
  mira: [
    {if: '!mira_gift', then: ['I comb this beach every morning. Look what washed up today!', {give: 'orb', n: 2}, {set: 'mira_gift'}, 'They say Croakle hop out of the tide pools after sunset.']},
    {if: '!quest_glass', then: ['Oh, and I dropped three pieces of green sea glass somewhere on the shore. If you spot them, bring them to me?', {set: 'quest_glass'}, {say: 'New side quest: find Mira\u2019s three pieces of sea glass.', who: null}],
      else: [{if: 'mira_done', then: ['The sea glass here is as green as Glowcap light. Thanks again!'],
        else: [{if: 'bag:seaglass:3', then: ['You found all three! They are even prettier than I remembered.', {take: 'seaglass', n: 3}, 'I made a charm from the last ones I found. You should have it.',
          {give: 'seaglass_charm', n: 1}, {set: 'mira_done'}, 'A creature holding it hits harder with Tide moves.'], else: ['You have found {bag:seaglass} of my 3 pieces of sea glass. Keep looking along the sand!']}]}]}
  ],
  wade: [{if: '!has_starter', then: ['The marsh is no place to wander without a partner creature.'], else: [{if: '!beat_wade', then: [
    'You found the boardwalk! Most people turn back at the reeds.',
    "My marsh creatures are patient. Let's see if you are too!",
    {battle: 'wade'},
    'Hah! The marsh approves of you.', {set: 'beat_wade'},
    'Fungloom drain energy with every hit. Finish them off quickly.'
  ], else: ['Croakle always strike first. Their Aqua Dart is as quick as a frog tongue.']}, {if: 'beat_wade', then: [{if: '!wade_item', then: [{give: 'petal_charm', n: 1}, {set: 'wade_item'}, 'Take this Petal Charm. Bloom moves hit harder with it.']}]}]}],
  fen: [
    {if: '!fen_gift', then: [
      'Eh? A visitor! Nobody comes this deep into Mirewood.',
      'Here, take these tonics. The marsh air makes creatures dizzy.',
      {give: 'tonic', n: 2}, {set: 'fen_gift'}
    ]},
    {choice: 'Shall I brew your team some marsh tea?', options: [
      {t: 'Yes, please', do: [{heal: true}, 'Drink up. Good as new.']},
      {t: 'No, thanks', do: ['Suit yourself. The kettle is always warm.']}
    ]}
  ],
  ruby: [{if: '!beat_ruby', then: [
    "You climbed into the hollow? Brave. I'm Ruby, and these rocks are my training ground.",
    {battle: 'ruby'},
    'Wow, you really turned up the heat. Respect.', {set: 'beat_ruby'},
    'Stone creatures shrug off Ember and Spark. Bring Tide or Bloom moves.'
  ], else: ['Magmite look sleepy, but their Blaze Rush really hurts. It hurts them too, though!']}, {if: 'beat_ruby', then: [{if: '!ruby_item', then: [{give: 'cinder_charm', n: 1}, {set: 'ruby_item'}, 'Have my Cinder Charm. Ember moves burn hotter with it.']}]}],
  geo: [
    {if: '!geo_talk', then: [
      'Careful! The ground here stays warm all year round.',
      'I study the rocks. Pebblit roll down from the ridge, and Crystallo only glitter after dusk.',
      {set: 'geo_talk'}
    ]},
    {if: '!geo_item', then: [{give: 'granite_charm', n: 1}, {set: 'geo_item'}, 'Here, a Granite Charm I chipped out of the hollow. Stone moves hit harder with it.']},
    {choice: 'Want me to patch up your team?', options: [
      {t: 'Yes, please', do: [{heal: true}, 'All better. Mind the lava!']},
      {t: "We're fine", do: ['Off you go, then.']}
    ]}
  ],
  sol: [{if: '!beat_sol', then: [
    'So you are {name}, the trainer who relit the lighthouse.',
    "I'm Sol. Every dawn on Lumen Isle touches this hall first. I have trained here a long, long time.",
    'The braziers only wake for someone worth fighting. They woke for you.',
    'Show me how bright your team really shines!',
    {battle: 'sol'},
    '...Incredible. The stars must be on your side.', {set: 'beat_sol'},
    {give: 'rare_orb', n: 3}, {give: 'star_charm', n: 1}, 'That Star Charm makes every move a little stronger. You earned it.',
    {say: 'Far away, something rumbles. The rune chains on the Aurora Gate have broken!', who: null},
    'Beyond that gate lie the Skyhold Ruins... and something old and enormous. Be careful, {name}.'
  ], else: ['The stars look closer tonight. Thanks for the battle of a lifetime, {name}.']}],
  yuki: [
    {if: '!yuki_talk', then: [
      'Brr! You made it all the way up. I look after the rest hut, sort of.',
      'Zephyrin ride the winds up here, and Bouldron sunbathe by day.',
      {set: 'yuki_talk'}
    ]},
    {choice: 'Warm up by my stove? It heals your team.', options: [
      {t: 'Yes, please', do: [{heal: true}, 'Toasty! Good luck with Sol at the summit.']},
      {t: 'No, thanks', do: ['Stay warm out there!']}
    ]}
  ]
};
