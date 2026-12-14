// The Foxbridge map: a two-wide river with a north and a south bridge, forest pockets for
// cover and hills for aimed shots. buildGrid turns the art rows below into tile objects.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  // . grass   F forest   H hill   ~ river   = bridge   (12 columns x 8 rows)
  var MAP_ROWS = [
    '..H..~~.F...',
    '.F...==..H..',
    '...F.==....F',
    'H....~~..F..',
    '..F..~~....H',
    '....==.F....',
    '.FH..==...H.',
    '.....~~..F..'
  ];

  var CHAR_TO_KIND = { '.': 'grass', 'F': 'forest', 'H': 'hill', '~': 'water', '=': 'bridge' };

  function buildGrid() {
    var grid = [];
    for (var r = 0; r < MAP_ROWS.length; r++) {
      var row = [];
      for (var c = 0; c < MAP_ROWS[r].length; c++) {
        row.push({ kind: CHAR_TO_KIND[MAP_ROWS[r][c]] || 'grass' });
      }
      grid.push(row);
    }
    return grid;
  }

  function info(tile) {
    return TB.CFG.TERRAIN[tile.kind];
  }

  function walkable(tile) {
    return !info(tile).blocks;
  }

  function moveCost(tile) {
    return info(tile).move;
  }

  function defBonus(tile) {
    return info(tile).def;
  }

  function isHigh(tile) {
    return info(tile).high;
  }

  function isForest(tile) {
    return tile.kind === 'forest';
  }

  TB.Terrain = {
    buildGrid: buildGrid,
    info: info,
    walkable: walkable,
    moveCost: moveCost,
    defBonus: defBonus,
    isHigh: isHigh,
    isForest: isForest
  };
})(TB);
