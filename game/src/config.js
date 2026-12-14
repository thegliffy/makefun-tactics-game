// Foxbridge Skirmish — all tunable numbers in one place: the board, the bright palette, the
// terrain table and every unit's stat block.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var COLS = 12;
  var ROWS = 8;
  var TILE = 76;

  // Bright, high-contrast palette on a light parchment page.
  var PALETTE = {
    page: '#f6efe0',
    panel: '#fffdf6',
    ink: '#2b2318',
    gridLine: 'rgba(255,255,255,0.55)',
    grassA: '#a5dd7e',
    grassB: '#8fce6b',
    forestFloor: '#6db85a',
    forestCanopy: '#2f9e44',
    forestCanopyDark: '#1f7a35',
    trunk: '#8a5a2b',
    hillTop: '#ffd97a',
    hillSide: '#f2b93e',
    hillRim: '#d99a1f',
    water: '#4db8e8',
    waterDeep: '#2f9ed4',
    waterShine: '#bfeaff',
    bridge: '#c9905a',
    bridgePlank: '#a9713e',
    moveFill: 'rgba(47,127,209,0.20)',
    moveEdge: 'rgba(31,94,168,0.55)',
    attackRing: 'rgba(217,79,61,0.95)',
    healRing: 'rgba(38,166,110,0.95)',
    cursor: '#ffcf33',
    ally: '#2f7fd1',
    allyDark: '#1d5a97',
    enemy: '#d94f3d',
    enemyDark: '#a83224',
    hpGood: '#3fbf5f',
    hpMid: '#f2b93e',
    hpLow: '#e04a3a',
    shadow: 'rgba(43,35,24,0.25)'
  };

  // Terrain: move cost, flat defense bonus, cover (hit penalty for shooters), height (shooter bonus).
  var TERRAIN = {
    grass:  { name: 'Grass',  move: 1, def: 0, cover: 0,  high: false, blocks: false },
    forest: { name: 'Forest', move: 2, def: 2, cover: 15, high: false, blocks: false },
    hill:   { name: 'Hill',   move: 2, def: 1, cover: 0,  high: true,  blocks: false },
    water:  { name: 'River',  move: 0, def: 0, cover: 0,  high: false, blocks: true  },
    bridge: { name: 'Bridge', move: 1, def: 0, cover: 0,  high: false, blocks: false }
  };

  // Unit stat blocks. side is set at spawn. pierce: mage bolts ignore terrain defense.
  var UNITS = {
    knight:   { label: 'Knight',   side: 'ally',  hp: 26, move: 4, range: 1, atkMin: 7, atkMax: 10, spd: 5, def: 2, ability: 'brace', blurb: 'Iron of the Watch. Braces to soak the line.' },
    archer:   { label: 'Archer',   side: 'ally',  hp: 14, move: 4, range: 3, atkMin: 5, atkMax: 8,  spd: 7, def: 0, ability: null,      blurb: 'Long shots; +1 range and aim from a hill.' },
    mage:     { label: 'Mage',     side: 'ally',  hp: 13, move: 3, range: 2, atkMin: 7, atkMax: 11, spd: 4, def: 0, ability: 'pierce',  blurb: 'Arcane bolts ignore forest and hill cover.' },
    cleric:   { label: 'Cleric',   side: 'ally',  hp: 16, move: 3, range: 2, atkMin: 3, atkMax: 6,  spd: 5, def: 1, ability: 'heal',    blurb: 'Mends 7 HP on any friend in range.' },
    brute:    { label: 'Goblin Brute',   side: 'enemy', hp: 15, move: 4, range: 1, atkMin: 5, atkMax: 8,  spd: 5, def: 1, ability: null, blurb: 'Green muscle with a heavy club.' },
    slinger:  { label: 'Goblin Slinger', side: 'enemy', hp: 10, move: 3, range: 3, atkMin: 4, atkMax: 6,  spd: 6, def: 0, ability: null, blurb: 'Stoning from a distance.' },
    wolf:     { label: 'War Wolf',       side: 'enemy', hp: 11, move: 6, range: 1, atkMin: 4, atkMax: 7,  spd: 9, def: 0, ability: null, blurb: 'Fast: crosses the field in one turn.' },
    warlord:  { label: 'Hobgoblin Warlord', side: 'enemy', hp: 24, move: 4, range: 1, atkMin: 7, atkMax: 10, spd: 4, def: 2, ability: null, blurb: 'The raid runs on his axes.' }
  };

  var COMBAT = {
    baseHit: 85,
    meleeBonus: 5,
    hillAimBonus: 10,
    critChance: 0.12,
    critMult: 1.5,
    braceReduction: 3,
    healAmount: 7,
    hitMin: 35,
    hitMax: 95
  };

  TB.CFG = {
    COLS: COLS,
    ROWS: ROWS,
    TILE: TILE,
    PALETTE: PALETTE,
    TERRAIN: TERRAIN,
    UNITS: UNITS,
    COMBAT: COMBAT,
    DEFAULT_SEED: 20261213
  };
})(TB);
