// Lumen Isle battle data: types, creatures, moves, battle items.
// Stats: `base` is the value at level 5; at level L a stat is round(base * (L + 2) / 7),
// so a level 3 creature has about 71% of its level 5 stats and a level 12 one about 200%.

export const TYPES = ['ember', 'tide', 'bloom', 'spark', 'stone', 'gale'];
export const TYPE_NAMES = {ember: 'Ember', tide: 'Tide', bloom: 'Bloom', spark: 'Spark', stone: 'Stone', gale: 'Gale'};

// CHART[attacking type][defending type]
// Ember > Bloom.  Tide > Ember, Stone.  Bloom > Tide, Spark, Stone.  Spark > Tide, Gale.  Stone > Ember, Gale.  Gale > Bloom.
export const CHART = {
  ember: {ember: 1, tide: .5, bloom: 2, spark: 1, stone: .5, gale: 1},
  tide: {ember: 2, tide: 1, bloom: .5, spark: 1, stone: 2, gale: 1},
  bloom: {ember: .5, tide: 2, bloom: 1, spark: 2, stone: 2, gale: .5},
  spark: {ember: 1, tide: 2, bloom: .5, spark: 1, stone: .5, gale: 2},
  stone: {ember: 2, tide: 1, bloom: .5, spark: 1, stone: 1, gale: 2},
  gale: {ember: 1, tide: 1, bloom: 2, spark: .5, stone: .5, gale: 1}
};

const L_EMBER = [[1, 'bump'], [1, 'flicker'], [4, 'heat_haze'], [7, 'flare'], [9, 'kindle'], [11, 'ember_pounce'], [14, 'blaze_rush']];
const L_TIDE = [[1, 'bump'], [1, 'splash_shot'], [4, 'drench'], [7, 'bubble_wave'], [9, 'aqua_dart'], [11, 'tidal_slam'], [14, 'muddy_splash']];
const L_BLOOM = [[1, 'bump'], [1, 'leaf_flick'], [4, 'mend'], [7, 'vine_snare'], [9, 'sap_leech'], [11, 'thorn_volley'], [14, 'petal_storm']];
const L_ZAP = [[1, 'bump'], [1, 'zap'], [5, 'static_burst'], [8, 'quickstep'], [10, 'static_fang'], [12, 'thunder_dive'], [15, 'volt_crash']];
const L_MOLE = [[1, 'bump'], [1, 'leaf_flick'], [4, 'bristle'], [6, 'vine_snare'], [9, 'pebble_toss'], [11, 'sap_leech'], [13, 'thorn_volley'], [16, 'quake']];
const L_SHELL = [[1, 'bump'], [1, 'splash_shot'], [3, 'bristle'], [5, 'drench'], [8, 'bubble_wave'], [11, 'muddy_splash'], [14, 'tidal_slam']];
const L_CROW = [[1, 'bump'], [1, 'flicker'], [3, 'glare'], [5, 'heat_haze'], [8, 'flare'], [10, 'air_cutter'], [12, 'ember_pounce'], [15, 'blaze_rush']];
const L_MOTH = [[1, 'zap'], [1, 'jolt_wave'], [6, 'static_burst'], [8, 'gust'], [10, 'thunder_dive'], [13, 'air_cutter']];
const L_PEBBLE = [[1, 'bump'], [1, 'pebble_toss'], [4, 'rock_wall'], [7, 'gravel_spray'], [10, 'rock_slam'], [13, 'quake'], [16, 'boulder_roll']];
const L_CRYSTAL = [[1, 'pebble_toss'], [1, 'glare'], [6, 'rock_slam'], [9, 'static_fang'], [12, 'quake'], [15, 'prism_beam']];
const L_BREEZE = [[1, 'quick_jab'], [1, 'gust'], [4, 'tailwind'], [7, 'air_cutter'], [10, 'downdraft'], [13, 'cyclone']];
const L_GULL = [[1, 'bump'], [1, 'gust'], [3, 'downdraft'], [6, 'aqua_dart'], [9, 'air_cutter'], [12, 'cyclone']];
const L_CRAB = [[1, 'bump'], [1, 'splash_shot'], [4, 'pincer_clap'], [7, 'bristle'], [10, 'rock_slam'], [13, 'tidal_slam']];
const L_FROG = [[1, 'bump'], [1, 'aqua_dart'], [5, 'drench'], [8, 'sap_leech'], [11, 'bubble_wave'], [14, 'tidal_slam']];
const L_PUFF = [[1, 'bump'], [1, 'leaf_flick'], [3, 'mend'], [6, 'gust'], [9, 'petal_storm'], [12, 'sap_leech']];
const L_SHROOM = [[1, 'bump'], [1, 'sap_leech'], [5, 'spore_cloud'], [8, 'glare'], [11, 'thorn_volley'], [14, 'petal_storm']];
const L_MAGMA = [[1, 'bump'], [1, 'flicker'], [4, 'rock_wall'], [7, 'flare'], [10, 'ember_spray'], [13, 'blaze_rush']];
const L_RAM = [[1, 'quick_jab'], [1, 'zap'], [6, 'static_fang'], [9, 'rock_slam'], [12, 'volt_crash'], [15, 'thunder_dive']];

export const SPECIES = {
  emberkit: {name: 'Emberkit', type: 'ember', role: 'Starter, fast attacker', base: {hp: 30, atk: 16, def: 12, spd: 18}, catch: 0, xp: 60, learn: L_EMBER, evolve: {at: 10, to: 'blazelynx'}},
  puddlepup: {name: 'Puddlepup', type: 'tide', role: 'Starter, sturdy', base: {hp: 33, atk: 14, def: 16, spd: 12}, catch: 0, xp: 60, learn: L_TIDE, evolve: {at: 10, to: 'tidehound'}},
  sproutle: {name: 'Sproutle', type: 'bloom', role: 'Starter, healer', base: {hp: 31, atk: 14, def: 14, spd: 14}, catch: 0, xp: 60, learn: L_BLOOM, evolve: {at: 10, to: 'thornback'}},
  blazelynx: {name: 'Blazelynx', type: 'ember', role: 'Evolved fast attacker', base: {hp: 36, atk: 21, def: 15, spd: 22}, catch: 0, xp: 90, learn: L_EMBER, evolve: {at: 28, to: 'pyrolion'}},
  tidehound: {name: 'Tidehound', type: 'tide', role: 'Evolved bruiser', base: {hp: 40, atk: 19, def: 20, spd: 15}, catch: 0, xp: 90, learn: L_TIDE, evolve: {at: 28, to: 'leviahound'}},
  thornback: {name: 'Thornback', type: 'bloom', role: 'Evolved healer tank', base: {hp: 38, atk: 17, def: 19, spd: 16}, catch: 0, xp: 90, learn: L_BLOOM, evolve: {at: 28, to: 'grovecrown'}},
  pyrolion: {name: 'Pyrolion', type: 'ember', role: 'Final form, blazing sun lion', base: {hp: 44, atk: 27, def: 18, spd: 26}, catch: 0, xp: 150, learn: L_EMBER},
  leviahound: {name: 'Leviahound', type: 'tide', role: 'Final form, ocean guardian', base: {hp: 50, atk: 24, def: 25, spd: 18}, catch: 0, xp: 150, learn: L_TIDE},
  grovecrown: {name: 'Grovecrown', type: 'bloom', role: 'Final form, walking forest', base: {hp: 50, atk: 21, def: 25, spd: 17}, catch: 0, xp: 150, learn: L_BLOOM},
  stormcrest: {name: 'Stormcrest', type: 'spark', role: 'Final form, thunder bird', base: {hp: 34, atk: 26, def: 15, spd: 30}, catch: 0, xp: 150, learn: L_ZAP},
  tempestra: {name: 'Tempestra', type: 'gale', role: 'Final form, living storm', base: {hp: 36, atk: 25, def: 16, spd: 31}, catch: 0, xp: 150, learn: L_BREEZE},
  colossite: {name: 'Colossite', type: 'stone', role: 'Final form, mountain giant', base: {hp: 48, atk: 25, def: 31, spd: 8}, catch: 0, xp: 160, learn: L_PEBBLE},
  // ---------- deep island: underground, crystal caverns and the moon ----------
  lumiworm: {name: 'Lumiworm', type: 'spark', role: 'Glowing cave worm', base: {hp: 34, atk: 22, def: 16, spd: 24}, catch: .3, xp: 120, learn: [[1, 'bump'], [1, 'zap'], [10, 'static_fang'], [20, 'thunder_dive'], [28, 'jolt_wave'], [32, 'volt_crash']]},
  stalagor: {name: 'Stalagor', type: 'stone', role: 'Spiky stalactite lizard', base: {hp: 40, atk: 24, def: 26, spd: 10}, catch: .25, xp: 125, learn: [[1, 'pebble_toss'], [10, 'rock_slam'], [20, 'quake'], [28, 'crystal_shard'], [32, 'boulder_roll']]},
  sporeling: {name: 'Sporeling', type: 'bloom', role: 'Glowing mushroom sprite', base: {hp: 38, atk: 20, def: 22, spd: 16}, catch: .3, xp: 120, learn: [[1, 'leaf_flick'], [8, 'spore_cloud'], [16, 'sap_leech'], [26, 'mend'], [31, 'thorn_volley']]},
  prismite: {name: 'Prismite', type: 'stone', role: 'Crystal hedgehog', base: {hp: 34, atk: 22, def: 24, spd: 20}, catch: .25, xp: 130, learn: [[1, 'pebble_toss'], [1, 'glare'], [20, 'crystal_shard'], [30, 'rock_wall'], [34, 'prism_beam']]},
  shardwing: {name: 'Shardwing', type: 'gale', role: 'Glassy cave flyer', base: {hp: 32, atk: 23, def: 16, spd: 28}, catch: .25, xp: 130, learn: [[1, 'gust'], [12, 'air_cutter'], [24, 'tailwind'], [30, 'crystal_shard'], [34, 'cyclone']]},
  geodile: {name: 'Geodile', type: 'tide', role: 'Crystal-backed crocodile', base: {hp: 42, atk: 25, def: 24, spd: 12}, catch: .25, xp: 135, learn: [[1, 'aqua_dart'], [12, 'muddy_splash'], [24, 'drench'], [30, 'crystal_shard'], [34, 'tidal_slam']]},
  lunabun: {name: 'Lunabun', type: 'gale', role: 'Moon rabbit', base: {hp: 34, atk: 22, def: 18, spd: 28}, catch: .25, xp: 135, learn: [[1, 'gust'], [10, 'quickstep'], [22, 'air_cutter'], [32, 'moon_beam'], [36, 'cyclone']]},
  cometail: {name: 'Cometail', type: 'ember', role: 'Comet fox', base: {hp: 34, atk: 25, def: 18, spd: 26}, catch: .25, xp: 135, learn: [[1, 'flicker'], [14, 'ember_pounce'], [26, 'heat_haze'], [33, 'comet_dash'], [37, 'blaze_rush']]},
  orbitoad: {name: 'Orbitoad', type: 'tide', role: 'Floating ringed toad', base: {hp: 44, atk: 21, def: 24, spd: 14}, catch: .25, xp: 135, learn: [[1, 'bubble_wave'], [1, 'glare'], [20, 'drench'], [30, 'moon_beam'], [35, 'tidal_slam']]},
  abyssor: {name: 'Abyssor', type: 'tide', role: 'Legendary serpent of the underground sea', legend: true, base: {hp: 52, atk: 26, def: 24, spd: 20}, catch: .18, xp: 320, learn: [[1, 'tidal_slam'], [1, 'drench'], [1, 'crystal_shard'], [1, 'abyss_tide']]},
  zappip: {name: 'Zappip', type: 'spark', role: 'Glass cannon', base: {hp: 22, atk: 16, def: 9, spd: 19}, catch: .45, xp: 50, learn: L_ZAP, evolve: {at: 12, to: 'voltwing'}},
  mossmole: {name: 'Mossmole', type: 'bloom', role: 'Tank', base: {hp: 30, atk: 12, def: 15, spd: 8}, catch: .5, xp: 55, learn: L_MOLE, evolve: {at: 12, to: 'mosshulk'}},
  shellby: {name: 'Shellby', type: 'tide', role: 'Defensive', base: {hp: 26, atk: 11, def: 16, spd: 8}, catch: .5, xp: 55, learn: L_SHELL, evolve: {at: 13, to: 'conchord'}},
  cindercrow: {name: 'Cindercrow', type: 'ember', role: 'Fast, burns', base: {hp: 24, atk: 15, def: 10, spd: 19}, catch: .3, xp: 65, learn: L_CROW, evolve: {at: 13, to: 'ashraven'}},
  glimmoth: {name: 'Glimmoth', type: 'spark', role: 'Rare, shocks', base: {hp: 26, atk: 15, def: 12, spd: 15}, catch: .2, xp: 80, learn: L_MOTH, evolve: {at: 14, to: 'luminmoth'}},
  voltwing: {name: 'Voltwing', type: 'spark', role: 'Evolved glass cannon', base: {hp: 28, atk: 21, def: 12, spd: 25}, catch: .1, xp: 95, learn: L_ZAP, evolve: {at: 30, to: 'stormcrest'}},
  mosshulk: {name: 'Mosshulk', type: 'bloom', role: 'Evolved tank', base: {hp: 40, atk: 17, def: 21, spd: 10}, catch: .1, xp: 100, learn: L_MOLE},
  conchord: {name: 'Conchord', type: 'tide', role: 'Evolved wall', base: {hp: 34, atk: 15, def: 23, spd: 10}, catch: .1, xp: 100, learn: L_SHELL},
  ashraven: {name: 'Ashraven', type: 'ember', role: 'Evolved fast striker', base: {hp: 31, atk: 20, def: 13, spd: 24}, catch: .1, xp: 105, learn: L_CROW},
  luminmoth: {name: 'Luminmoth', type: 'spark', role: 'Evolved rare', base: {hp: 34, atk: 20, def: 16, spd: 20}, catch: .1, xp: 120, learn: L_MOTH},
  breezel: {name: 'Breezel', type: 'gale', role: 'Quick weasel', base: {hp: 24, atk: 15, def: 10, spd: 20}, catch: .45, xp: 50, learn: L_BREEZE, evolve: {at: 12, to: 'zephyrin'}},
  zephyrin: {name: 'Zephyrin', type: 'gale', role: 'Evolved speedster', base: {hp: 30, atk: 20, def: 13, spd: 26}, catch: .1, xp: 95, learn: L_BREEZE, evolve: {at: 30, to: 'tempestra'}},
  petalpuff: {name: 'Petalpuff', type: 'bloom', role: 'Fluffy healer', base: {hp: 30, atk: 12, def: 13, spd: 13}, catch: .45, xp: 55, learn: L_PUFF},
  gullet: {name: 'Gullet', type: 'gale', role: 'Seabird, cheeky', base: {hp: 25, atk: 14, def: 11, spd: 17}, catch: .45, xp: 50, learn: L_GULL},
  crabbit: {name: 'Crabbit', type: 'tide', role: 'Pinches twice', base: {hp: 25, atk: 17, def: 17, spd: 9}, catch: .45, xp: 55, learn: L_CRAB, evolve: {at: 13, to: 'clawsurge'}},
  clawsurge: {name: 'Clawsurge', type: 'tide', role: 'Evolved brawler', base: {hp: 34, atk: 23, def: 21, spd: 11}, catch: .1, xp: 105, learn: L_CRAB},
  croakle: {name: 'Croakle', type: 'tide', role: 'Strikes first', base: {hp: 26, atk: 15, def: 11, spd: 18}, catch: .4, xp: 60, learn: L_FROG},
  fungloom: {name: 'Fungloom', type: 'bloom', role: 'Drains energy', base: {hp: 30, atk: 14, def: 15, spd: 9}, catch: .35, xp: 65, learn: L_SHROOM},
  pebblit: {name: 'Pebblit', type: 'stone', role: 'Sturdy pebble', base: {hp: 26, atk: 14, def: 18, spd: 7}, catch: .45, xp: 55, learn: L_PEBBLE, evolve: {at: 13, to: 'bouldron'}},
  bouldron: {name: 'Bouldron', type: 'stone', role: 'Evolved fortress', base: {hp: 38, atk: 20, def: 24, spd: 9}, catch: .1, xp: 105, learn: L_PEBBLE, evolve: {at: 32, to: 'colossite'}},
  magmite: {name: 'Magmite', type: 'ember', role: 'Slow lava slug', base: {hp: 32, atk: 15, def: 17, spd: 7}, catch: .35, xp: 70, learn: L_MAGMA},
  crystallo: {name: 'Crystallo', type: 'stone', role: 'Rare, sharp', base: {hp: 26, atk: 19, def: 16, spd: 17}, catch: .2, xp: 85, learn: L_CRYSTAL},
  voltram: {name: 'Voltram', type: 'spark', role: 'Rare charger', base: {hp: 30, atk: 21, def: 16, spd: 18}, catch: .2, xp: 95, learn: L_RAM}
};

// Newer creatures (arenas, dungeons, and the legendary dragon).
Object.assign(SPECIES, {
  sunnybud: {name: 'Sunnybud', type: 'bloom', role: 'Sleepy flower bud', base: {hp: 27, atk: 14, def: 12, spd: 14}, catch: .45, xp: 55, learn: [[1, 'bump'], [1, 'leaf_flick'], [4, 'mend'], [7, 'sap_leech'], [10, 'petal_storm'], [13, 'thorn_volley']], evolve: {at: 12, to: 'solflora'}},
  solflora: {name: 'Solflora', type: 'bloom', role: 'Sunflower dancer', base: {hp: 34, atk: 20, def: 16, spd: 19}, catch: .1, xp: 100, learn: [[1, 'bump'], [1, 'leaf_flick'], [4, 'mend'], [7, 'sap_leech'], [10, 'petal_storm'], [13, 'thorn_volley']]},
  otterpop: {name: 'Otterpop', type: 'tide', role: 'Playful otter pup', base: {hp: 27, atk: 15, def: 12, spd: 17}, catch: .45, xp: 55, learn: [[1, 'bump'], [1, 'splash_shot'], [4, 'quick_jab'], [7, 'aqua_dart'], [10, 'bubble_wave'], [13, 'tidal_slam']], evolve: {at: 13, to: 'otterain'}},
  otterain: {name: 'Otterain', type: 'tide', role: 'Rides its own rain cloud', base: {hp: 34, atk: 21, def: 16, spd: 22}, catch: .1, xp: 100, learn: [[1, 'bump'], [1, 'splash_shot'], [4, 'quick_jab'], [7, 'aqua_dart'], [10, 'bubble_wave'], [13, 'tidal_slam']]},
  emberfly: {name: 'Emberfly', type: 'ember', role: 'Glows at dusk', base: {hp: 22, atk: 15, def: 10, spd: 21}, catch: .4, xp: 55, learn: [[1, 'flicker'], [1, 'quick_jab'], [5, 'heat_haze'], [8, 'ember_spray'], [11, 'air_cutter'], [14, 'flare']]},
  nimbuzz: {name: 'Nimbuzz', type: 'spark', role: 'Grumpy little storm cloud', base: {hp: 28, atk: 14, def: 14, spd: 15}, catch: .4, xp: 60, learn: [[1, 'zap'], [1, 'gust'], [5, 'jolt_wave'], [8, 'static_burst'], [11, 'tailwind'], [14, 'thunder_dive']]},
  echobat: {name: 'Echobat', type: 'gale', role: 'Sees with sound', base: {hp: 24, atk: 14, def: 11, spd: 19}, catch: .45, xp: 55, learn: [[1, 'bump'], [1, 'gust'], [4, 'glare'], [7, 'air_cutter'], [10, 'sap_leech'], [13, 'cyclone']], evolve: {at: 14, to: 'sonarwing'}},
  sonarwing: {name: 'Sonarwing', type: 'gale', role: 'Cave sentinel', base: {hp: 32, atk: 20, def: 15, spd: 25}, catch: .1, xp: 105, learn: [[1, 'bump'], [1, 'gust'], [4, 'glare'], [7, 'air_cutter'], [10, 'sap_leech'], [13, 'cyclone']]},
  lanterneel: {name: 'Lanterneel', type: 'spark', role: 'Lights up dark water', base: {hp: 30, atk: 17, def: 14, spd: 16}, catch: .3, xp: 75, learn: [[1, 'zap'], [1, 'splash_shot'], [6, 'static_fang'], [9, 'jolt_wave'], [12, 'volt_crash'], [15, 'thunder_dive']]},
  mimichest: {name: 'Mimichest', type: 'stone', role: 'Pretends to be treasure', base: {hp: 30, atk: 19, def: 20, spd: 8}, catch: .25, xp: 90, learn: [[1, 'bump'], [1, 'pebble_toss'], [5, 'glare'], [8, 'rock_slam'], [11, 'boulder_roll'], [14, 'quake']]},
  runeling: {name: 'Runeling', type: 'stone', role: 'Living rune stone', base: {hp: 26, atk: 15, def: 19, spd: 12}, catch: .4, xp: 70, learn: [[1, 'pebble_toss'], [1, 'glare'], [6, 'rock_wall'], [9, 'rock_slam'], [13, 'static_fang'], [16, 'quake']], evolve: {at: 20, to: 'runegard'}},
  runegard: {name: 'Runegard', type: 'stone', role: 'Ancient ruin guardian', base: {hp: 38, atk: 21, def: 25, spd: 13}, catch: .1, xp: 120, learn: [[1, 'pebble_toss'], [1, 'glare'], [6, 'rock_wall'], [9, 'rock_slam'], [13, 'static_fang'], [16, 'quake']]},
  aurorix: {name: 'Aurorix', type: 'gale', role: 'Legendary aurora dragon', legend: true, base: {hp: 50, atk: 26, def: 22, spd: 24}, catch: .18, xp: 300, learn: [[1, 'cyclone'], [1, 'prism_beam'], [1, 'tailwind'], [1, 'aurora_breath']]}
});

// Signature moves: each evolved form learns one move nobody else has. [move, level]
const SIG = {pyrolion: ['solar_flare', 28], leviahound: ['maelstrom', 28], grovecrown: ['world_tree', 28], stormcrest: ['thunderclap', 30], tempestra: ['skyrender', 30], colossite: ['tectonic', 32], blazelynx: ['inferno_mane', 12], tidehound: ['tsunami_rush', 12], thornback: ['verdant_crush', 12], voltwing: ['storm_talon', 14],
  mosshulk: ['grove_slam', 14], conchord: ['conch_cannon', 15], ashraven: ['ash_storm', 15], luminmoth: ['lantern_beam', 16],
  zephyrin: ['gale_lance', 14], clawsurge: ['crushing_claw', 15], bouldron: ['landslide', 15],
  solflora: ['sunburst', 14], otterain: ['cloudburst', 15], sonarwing: ['sonic_wave', 16], runegard: ['rune_blast', 22]};
for (const [sp, [mv, lv]] of Object.entries(SIG)) { SPECIES[sp].learn = [...SPECIES[sp].learn, [lv, mv]]; SPECIES[sp].sig = mv; }
SPECIES.lumikoi = {name: 'Lumikoi', type: 'tide', role: 'Rare glowing koi', base: {hp: 28, atk: 16, def: 14, spd: 20}, catch: .15, xp: 90,
  learn: [[1, 'splash_shot'], [1, 'aqua_dart'], [5, 'bubble_wave'], [8, 'glare'], [11, 'static_fang'], [13, 'tidal_slam']]};

// power 0 = status or support move. chance = chance of the side effect on hit.
// prio: goes before normal moves.  hits: [min, max] strikes.  drain: share of damage healed.  recoil: share of damage taken.  crit: crit chance.
export const MOVES = {
  bump: {name: 'Bump', type: null, power: 35, acc: 1, uses: 30},
  quick_jab: {name: 'Quick Jab', type: null, power: 35, acc: 1, uses: 20, prio: 1},
  glare: {name: 'Glare', type: null, power: 0, acc: .95, uses: 15, boost: {who: 'foe', stat: 'atk', n: -1}},
  bristle: {name: 'Bristle', type: null, power: 0, acc: 1, uses: 15, boost: {who: 'self', stat: 'def', n: 1}},

  flicker: {name: 'Flicker', type: 'ember', power: 40, acc: .95, uses: 25},
  flare: {name: 'Flare', type: 'ember', power: 55, acc: .9, uses: 15, status: 'burn', chance: .2},
  ember_spray: {name: 'Ember Spray', type: 'ember', power: 20, acc: .95, uses: 15, hits: [2, 4]},
  ember_pounce: {name: 'Ember Pounce', type: 'ember', power: 70, acc: .85, uses: 10},
  blaze_rush: {name: 'Blaze Rush', type: 'ember', power: 90, acc: .9, uses: 10, recoil: .25},
  heat_haze: {name: 'Heat Haze', type: 'ember', power: 0, acc: .75, uses: 10, status: 'burn'},
  kindle: {name: 'Kindle', type: 'ember', power: 0, acc: 1, uses: 15, boost: {who: 'self', stat: 'atk', n: 1}},

  splash_shot: {name: 'Splash Shot', type: 'tide', power: 40, acc: 1, uses: 25},
  aqua_dart: {name: 'Aqua Dart', type: 'tide', power: 40, acc: 1, uses: 20, prio: 1},
  pincer_clap: {name: 'Pincer Clap', type: 'tide', power: 25, acc: .95, uses: 15, hits: [2, 3]},
  bubble_wave: {name: 'Bubble Wave', type: 'tide', power: 55, acc: .95, uses: 15, status: 'soak', chance: .25},
  muddy_splash: {name: 'Muddy Splash', type: 'tide', power: 45, acc: .95, uses: 15, boost: {who: 'foe', stat: 'spd', n: -1}, chance: .5},
  tidal_slam: {name: 'Tidal Slam', type: 'tide', power: 70, acc: .85, uses: 10},
  drench: {name: 'Drench', type: 'tide', power: 0, acc: .9, uses: 10, status: 'soak'},

  leaf_flick: {name: 'Leaf Flick', type: 'bloom', power: 40, acc: 1, uses: 25},
  vine_snare: {name: 'Vine Snare', type: 'bloom', power: 45, acc: .95, uses: 15, status: 'root', chance: .3},
  sap_leech: {name: 'Sap Leech', type: 'bloom', power: 50, acc: 1, uses: 15, drain: .5},
  petal_storm: {name: 'Petal Storm', type: 'bloom', power: 22, acc: .9, uses: 10, hits: [2, 4]},
  thorn_volley: {name: 'Thorn Volley', type: 'bloom', power: 65, acc: .9, uses: 10},
  mend: {name: 'Mend', type: 'bloom', power: 0, acc: 1, uses: 5, heal: .4},
  spore_cloud: {name: 'Spore Cloud', type: 'bloom', power: 0, acc: .85, uses: 10, status: 'root'},

  zap: {name: 'Zap', type: 'spark', power: 40, acc: 1, uses: 25},
  static_burst: {name: 'Static Burst', type: 'spark', power: 55, acc: .9, uses: 15, status: 'shock', chance: .25},
  static_fang: {name: 'Static Fang', type: 'spark', power: 55, acc: .95, uses: 15, crit: .25},
  thunder_dive: {name: 'Thunder Dive', type: 'spark', power: 75, acc: .8, uses: 10},
  volt_crash: {name: 'Volt Crash', type: 'spark', power: 90, acc: .9, uses: 10, recoil: .25},
  jolt_wave: {name: 'Jolt Wave', type: 'spark', power: 0, acc: .85, uses: 10, status: 'shock'},
  quickstep: {name: 'Quickstep', type: 'spark', power: 0, acc: 1, uses: 15, boost: {who: 'self', stat: 'spd', n: 1}},

  pebble_toss: {name: 'Pebble Toss', type: 'stone', power: 40, acc: 1, uses: 25},
  gravel_spray: {name: 'Gravel Spray', type: 'stone', power: 20, acc: .95, uses: 15, hits: [2, 4]},
  rock_slam: {name: 'Rock Slam', type: 'stone', power: 60, acc: .9, uses: 15, crit: .25},
  quake: {name: 'Quake', type: 'stone', power: 75, acc: .9, uses: 10, boost: {who: 'foe', stat: 'spd', n: -1}, chance: .3},
  boulder_roll: {name: 'Boulder Roll', type: 'stone', power: 90, acc: .85, uses: 10, recoil: .25},
  prism_beam: {name: 'Prism Beam', type: 'stone', power: 80, acc: .9, uses: 10, crit: .25},
  rock_wall: {name: 'Rock Wall', type: 'stone', power: 0, acc: 1, uses: 10, boost: {who: 'self', stat: 'def', n: 2}},

  gust: {name: 'Gust', type: 'gale', power: 40, acc: 1, uses: 25},
  air_cutter: {name: 'Air Cutter', type: 'gale', power: 55, acc: .95, uses: 15, crit: .25},
  cyclone: {name: 'Cyclone', type: 'gale', power: 75, acc: .9, uses: 10, boost: {who: 'foe', stat: 'def', n: -1}, chance: .3},
  tailwind: {name: 'Tailwind', type: 'gale', power: 0, acc: 1, uses: 10, boost: {who: 'self', stat: 'spd', n: 2}},
  downdraft: {name: 'Downdraft', type: 'gale', power: 0, acc: 1, uses: 15, boost: {who: 'foe', stat: 'def', n: -1}},

  crystal_shard: {name: 'Crystal Shard', type: 'stone', power: 30, acc: .95, uses: 12, hits: [2, 3]},
  moon_beam: {name: 'Moon Beam', type: 'gale', power: 80, acc: .9, uses: 10, crit: .2},
  comet_dash: {name: 'Comet Dash', type: 'ember', power: 70, acc: 1, uses: 10, prio: 1},
  abyss_tide: {name: 'Abyss Tide', type: 'tide', power: 100, acc: .95, uses: 8, drain: .3, sig: true},
  solar_flare: {name: 'Solar Flare', type: 'ember', power: 100, acc: .9, uses: 8, crit: .25, status: 'burn', chance: .2, sig: true},
  maelstrom: {name: 'Maelstrom', type: 'tide', power: 95, acc: .95, uses: 8, boost: {who: 'foe', stat: 'atk', n: -1}, chance: .4, sig: true},
  world_tree: {name: 'World Tree', type: 'bloom', power: 90, acc: .95, uses: 8, drain: .5, sig: true},
  thunderclap: {name: 'Thunderclap', type: 'spark', power: 80, acc: 1, uses: 8, prio: 1, status: 'shock', chance: .2, sig: true},
  skyrender: {name: 'Skyrender', type: 'gale', power: 50, acc: .95, uses: 8, hits: [2, 2], sig: true},
  tectonic: {name: 'Tectonic', type: 'stone', power: 110, acc: .85, uses: 8, boost: {who: 'self', stat: 'def', n: 1}, chance: .5, sig: true},
  inferno_mane: {name: 'Inferno Mane', type: 'ember', power: 85, acc: .95, uses: 10, status: 'burn', chance: .3, sig: true},
  tsunami_rush: {name: 'Tsunami Rush', type: 'tide', power: 85, acc: .95, uses: 10, boost: {who: 'foe', stat: 'spd', n: -1}, chance: .5, sig: true},
  verdant_crush: {name: 'Verdant Crush', type: 'bloom', power: 80, acc: .95, uses: 10, drain: .35, sig: true},
  storm_talon: {name: 'Storm Talon', type: 'spark', power: 70, acc: 1, uses: 10, prio: 1, sig: true},
  grove_slam: {name: 'Grove Slam', type: 'bloom', power: 90, acc: .9, uses: 10, status: 'root', chance: .3, sig: true},
  conch_cannon: {name: 'Conch Cannon', type: 'tide', power: 85, acc: .9, uses: 10, crit: .3, sig: true},
  ash_storm: {name: 'Ash Storm', type: 'ember', power: 25, acc: .95, uses: 10, hits: [3, 4], sig: true},
  lantern_beam: {name: 'Lantern Beam', type: 'spark', power: 85, acc: .9, uses: 10, status: 'shock', chance: .3, sig: true},
  gale_lance: {name: 'Gale Lance', type: 'gale', power: 60, acc: 1, uses: 10, prio: 1, crit: .25, sig: true},
  crushing_claw: {name: 'Crushing Claw', type: 'tide', power: 90, acc: .9, uses: 10, boost: {who: 'foe', stat: 'def', n: -1}, chance: .4, sig: true},
  landslide: {name: 'Landslide', type: 'stone', power: 95, acc: .9, uses: 10, boost: {who: 'foe', stat: 'spd', n: -1}, chance: .5, sig: true},
  sunburst: {name: 'Sunburst', type: 'bloom', power: 90, acc: .9, uses: 10, boost: {who: 'self', stat: 'atk', n: 1}, chance: .3, sig: true},
  cloudburst: {name: 'Cloudburst', type: 'tide', power: 85, acc: .95, uses: 10, status: 'soak', chance: .3, sig: true},
  sonic_wave: {name: 'Sonic Wave', type: 'gale', power: 80, acc: 1, uses: 10, boost: {who: 'foe', stat: 'spd', n: -1}, chance: .3, sig: true},
  rune_blast: {name: 'Rune Blast', type: 'stone', power: 90, acc: .95, uses: 10, crit: .2, sig: true},
  aurora_breath: {name: 'Aurora Breath', type: 'gale', power: 95, acc: .95, uses: 10, boost: {who: 'foe', stat: 'def', n: -1}, chance: .3, sig: true}
};

// Held items: a creature can hold one. They work in every battle and are never used up.
export const HELD = {
  honey_berry: {name: 'Honey Berry', desc: 'Once per battle, heals a third of max HP when the holder drops below half.', heal: 1 / 3},
  swift_shell: {name: 'Swift Shell', desc: 'One time in four, the holder gets to move first.', quick: .25},
  cinder_charm: {name: 'Cinder Charm', desc: 'Ember moves hit 20% harder.', type: 'ember'},
  seaglass_charm: {name: 'Sea Glass Charm', desc: 'Tide moves hit 20% harder.', type: 'tide'},
  petal_charm: {name: 'Petal Charm', desc: 'Bloom moves hit 20% harder.', type: 'bloom'},
  storm_charm: {name: 'Storm Charm', desc: 'Spark moves hit 20% harder.', type: 'spark'},
  granite_charm: {name: 'Granite Charm', desc: 'Stone moves hit 20% harder.', type: 'stone'},
  feather_charm: {name: 'Feather Charm', desc: 'Gale moves hit 20% harder.', type: 'gale'},
  star_charm: {name: 'Star Charm', desc: 'Every move hits 10% harder.', all: 1.1}
};
export const heldBoost = (mon, mv) => { const h = mon.held && HELD[mon.held]; if (!h || !mv.power) return 1; return h.type ? (h.type === mv.type ? 1.2 : 1) : h.all || 1; };
export const STAT_NAMES = {atk: 'Attack', def: 'Defense', spd: 'Speed'};
// Weather multiplies the power of some move types. It comes from the area you battle in.
export const WEATHER = {
  rain: {name: 'Rain', icon: '\u2614', tide: 1.25, ember: .75, text: 'It is raining! Tide moves are stronger, Ember moves are weaker.'},
  sun: {name: 'Sunshine', icon: '\u2600', ember: 1.25, tide: .75, text: 'The sun is blazing! Ember moves are stronger, Tide moves are weaker.'},
  wind: {name: 'Wind', icon: '\u{1F32C}', gale: 1.25, spark: .85, text: 'A strong wind is blowing! Gale moves are stronger, Spark moves are weaker.'}
};
export const weatherMult = (w, mv) => (w && WEATHER[w] && mv.type && WEATHER[w][mv.type]) || 1;

// Short label for move menus: "Pow 55", "Hits 2-4", "Strikes first"...
export function moveTag(m) {
  if (m.sig) return (m.power ? 'Pow ' + m.power + ' · ' : '') + '\u2605 signature';
  if (m.heal) return 'Heals';
  if (m.hits) return `Pow ${m.power} ×${m.hits[0]}-${m.hits[1]}`;
  if (m.prio) return `Pow ${m.power} · first`;
  if (m.drain) return `Pow ${m.power} · drains`;
  if (m.recoil) return `Pow ${m.power} · recoil`;
  if (m.crit) return `Pow ${m.power} · crits`;
  if (m.power) return 'Pow ' + m.power;
  if (m.boost) return (m.boost.who === 'self' ? 'Own ' : 'Foe ') + STAT_NAMES[m.boost.stat] + (m.boost.n > 0 ? ' up' : ' down') + (Math.abs(m.boost.n) > 1 ? '+' : '');
  return STATUS[m.status].name;
}

export const STATUS = {
  burn: {name: 'Burn', desc: 'Loses 1/10 max HP each turn, Attack -25%'},
  soak: {name: 'Soak', desc: 'Speed halved'},
  root: {name: 'Root', desc: "Can't swap or run"},
  shock: {name: 'Shock', desc: '25% chance to skip the turn'}
};

export const BATTLE_ITEMS = {
  berry: {name: 'Berry', heal: 20},
  super_berry: {name: 'Super Berry', heal: 60},
  golden_berry: {name: 'Golden Berry', heal: 9999},
  tonic: {name: 'Tonic', cure: true},
  orb: {name: 'Lumen Orb', catchBonus: 1},
  rare_orb: {name: 'Rare Orb', catchBonus: 1.5},
  star_orb: {name: 'Star Orb', catchBonus: 2.5}
};
