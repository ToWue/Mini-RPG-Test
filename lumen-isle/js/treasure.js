// Treasure maps: each map is torn in two. Find both halves and a red X appears where the treasure is buried.
// A Stone creature on your team digs it up.
export const TREASURES = [
  {id: 'shore', name: 'Map of the Sunken Chest', where: 'Saltspray Shore', hint: 'X marks a spot on the sand at the east end of Saltspray Shore.',
    pieces: [{map: 'village', x: 26, y: 4}, {map: 'route', x: 34, y: 9}], dig: {map: 'shore', x: 28, y: 12},
    loot: [['shells', 1000], ['golden_berry', 2], ['rare_orb', 5]]},
  {id: 'marsh', name: 'Map of the Bog Hoard', where: 'Mirewood Marsh', hint: 'X marks a spot by the reeds on the east side of Mirewood Marsh.',
    pieces: [{map: 'shore', x: 30, y: 8}, {map: 'cliffs', x: 8, y: 2}], dig: {map: 'marsh', x: 29, y: 12},
    loot: [['shells', 1500], ['sun_drop', 3], ['swift_shell', 1]]},
  {id: 'ridge', name: 'Map of the Sky Vault', where: 'Starfall Ridge', hint: 'X marks a spot in the quiet south-west corner of Starfall Ridge.',
    pieces: [{map: 'marsh', x: 30, y: 6}, {map: 'hollow', x: 23, y: 7}], dig: {map: 'ridge', x: 3, y: 17},
    loot: [['shells', 2500], ['star_orb', 3], ['star_charm', 1]]}
];
export const pieceFlag = (tr, i) => `map_${tr.id}_${i}`;
export const digFlag = tr => `dug_${tr.id}`;
// These take a flag function, f(name) -> bool, so the game and the mini map can share them.
export const piecesHave = (f, tr) => tr.pieces.filter((_, i) => f(pieceFlag(tr, i))).length;
export const mapDone = (f, tr) => piecesHave(f, tr) === tr.pieces.length;
// Map pieces lying on this map that are not picked up yet.
export const piecesOn = (f, mapId) => TREASURES.flatMap(tr => tr.pieces.map((p, i) => ({...p, tr, i})).filter(p => p.map === mapId && !f(pieceFlag(tr, p.i))));
// Dig spots on this map whose map is complete and whose treasure is still buried.
export const digsOn = (f, mapId) => TREASURES.filter(tr => tr.dig.map === mapId && mapDone(f, tr) && !f(digFlag(tr)));

// Henrik's prizes for your creature log.
export const DEX_GIFTS = [
  {n: 5, item: 'rare_orb', k: 3}, {n: 10, item: 'glow_lure', k: 2}, {n: 15, item: 'sun_drop', k: 2},
  {n: 20, item: 'star_orb', k: 2}, {n: 25, item: 'golden_berry', k: 2}, {n: 30, item: 'star_charm', k: 1}
];
