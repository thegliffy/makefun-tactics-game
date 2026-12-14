// Movement on the tile grid: Dijkstra over the 8 neighbours with per-terrain move costs.
// A unit may pass through friends but never stop on an occupied tile or enter the river.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var DIRS = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [1, -1], [-1, 1], [-1, -1]
  ];

  function key(x, y) {
    return y * 100 + x;
  }

  // Map of key -> {x, y, cost, stoppable} for every tile this unit can reach this turn.
  function reachable(unit, grid, units) {
    var occupied = {};
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (u.alive && u !== unit) occupied[key(u.x, u.y)] = u;
    }
    var best = {};
    best[key(unit.x, unit.y)] = 0;
    // Small grid: a simple repeated-relaxation sweep is exact and readable.
    var frontier = [{ x: unit.x, y: unit.y, cost: 0 }];
    while (frontier.length) {
      frontier.sort(function (a, b) { return a.cost - b.cost; });
      var cur = frontier.shift();
      if (cur.cost > best[key(cur.x, cur.y)]) continue;
      for (var d = 0; d < DIRS.length; d++) {
        var nx = cur.x + DIRS[d][0];
        var ny = cur.y + DIRS[d][1];
        if (nx < 0 || ny < 0 || nx >= TB.CFG.COLS || ny >= TB.CFG.ROWS) continue;
        var tile = grid[ny][nx];
        if (!TB.Terrain.walkable(tile)) continue;
        var blocker = occupied[key(nx, ny)];
        if (blocker && blocker.side !== unit.side) continue; // enemies block; friends only block stopping
        var step = cur.cost + TB.Terrain.moveCost(tile);
        if (step > unit.move) continue;
        if (best[key(nx, ny)] === undefined || step < best[key(nx, ny)]) {
          best[key(nx, ny)] = step;
          frontier.push({ x: nx, y: ny, cost: step });
        }
      }
    }
    var out = {};
    for (var k in best) {
      if (+k === key(unit.x, unit.y)) continue; // for…in yields string keys; coerce before comparing
      var x = k % 100, y = Math.floor(k / 100);
      out[k] = { x: x, y: y, cost: best[k], stoppable: !occupied[k] };
    }
    return out;
  }

  // Chebyshev distance: what a range-3 archer actually reaches.
  function distance(ax, ay, bx, by) {
    return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  }

  function canReachFrom(unit, fromX, fromY, targetX, targetY) {
    return distance(fromX, fromY, targetX, targetY) <= unit.range;
  }

  TB.Pathfinding = {
    reachable: reachable,
    distance: distance,
    canReachFrom: canReachFrom,
    key: key
  };
})(TB);
