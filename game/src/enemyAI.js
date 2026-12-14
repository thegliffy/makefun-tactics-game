// Enemy decisions — and the autopilot the screenshot scenes run the player's side with.
// Each turn: strike from where it stands if that is best, else walk to the strongest position
// (kill setups, low-HP prey, ranged keep their distance, everyone likes cover) and attack.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  // A stand-in attacker that "lives" at (x, y) so combat math can score hypothetical positions.
  function attackerAt(unit, x, y) {
    return {
      x: x, y: y, side: unit.side, range: unit.range,
      atkMin: unit.atkMin, atkMax: unit.atkMax, ability: unit.ability,
      isRanged: function () { return unit.range > 1; },
      tile: function (grid) { return grid[y][x]; }
    };
  }

  function adjacentFoes(state, p, foes) {
    var n = 0;
    for (var i = 0; i < foes.length; i++) {
      if (TB.Pathfinding.distance(p.x, p.y, foes[i].x, foes[i].y) === 1) n++;
    }
    return n;
  }

  function terrainScore(unit, tile) {
    if (tile.kind === 'hill') return unit.isRanged() ? 3 : 0.5;
    if (tile.kind === 'forest') return unit.isRanged() ? 2 : 1.5;
    return 0;
  }

  // Score standing at p: best expected attack there, plus cover and safety, minus distance.
  function scorePosition(state, unit, p, foes) {
    var grid = state.grid;
    var bestAttack = null;
    var bestScore = -1;
    for (var i = 0; i < foes.length; i++) {
      var foe = foes[i];
      if (TB.Pathfinding.distance(p.x, p.y, foe.x, foe.y) > TB.Combat.effRange(unit, grid, p.x, p.y)) continue;
      var pv = TB.Combat.preview(attackerAt(unit, p.x, p.y), foe, grid);
      var expected = (pv.hit / 100) * ((pv.lo + pv.hi) / 2);
      var killable = pv.hi >= foe.hp && pv.hit >= 60 ? 35 : 0;
      var s = expected + killable;
      if (s > bestScore) { bestScore = s; bestAttack = foe; }
    }
    var tile = grid[p.y][p.x];
    var score = bestAttack ? bestScore + 60 : 0;
    score += terrainScore(unit, tile);
    if (!bestAttack) {
      var nearest = 99;
      for (var j = 0; j < foes.length; j++) {
        nearest = Math.min(nearest, TB.Pathfinding.distance(p.x, p.y, foes[j].x, foes[j].y));
      }
      score -= 3 * nearest;
    }
    if (unit.isRanged()) score -= 4 * adjacentFoes(state, p, foes);
    return { attack: bestAttack, score: score };
  }

  // Returns {moveTo: {x,y}|null, attack: unit|null}. Deterministic: first best wins, stay put on ties.
  function decide(state, unit) {
    var foes = state.foesOf(unit);
    if (!foes.length) return { moveTo: null, attack: null };

    var here = { x: unit.x, y: unit.y };
    var best = scorePosition(state, unit, here, foes);
    var bestPos = here;

    var tiles = TB.Pathfinding.reachable(unit, state.grid, state.units);
    for (var k in tiles) {
      var t = tiles[k];
      if (!t.stoppable) continue;
      var s = scorePosition(state, unit, t, foes);
      if (s.score > best.score) { best = s; bestPos = t; }
    }

    var moveTo = (bestPos.x !== unit.x || bestPos.y !== unit.y) ? bestPos : null;
    return { moveTo: moveTo, attack: best.attack };
  }

  TB.EnemyAI = { decide: decide };
})(TB);
