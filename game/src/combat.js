// Attack math: hit chance from range, height and cover; damage from the attack band minus
// armor, terrain defense and brace. preview() is what the hover tooltip and the AI both read.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var C = TB.CFG.COMBAT;

  function hitChance(attacker, defender, grid) {
    var dist = TB.Pathfinding.distance(attacker.x, attacker.y, defender.x, defender.y);
    var dTile = defender.tile(grid);
    var hit = C.baseHit + (dist === 1 ? C.meleeBonus : 0);
    if (attacker.isRanged() && TB.Terrain.isHigh(attacker.tile(grid))) hit += C.hillAimBonus;
    if (TB.Terrain.isForest(dTile) && attacker.ability !== 'pierce') hit -= TB.CFG.TERRAIN.forest.cover;
    return Math.max(C.hitMin, Math.min(C.hitMax, hit));
  }

  // Effective attack range: a ranged unit standing on high ground gains +1 range,
  // which is what the cover panel promises ("aims +10% and +1 range"). Melee
  // units get no bonus — hills only ever helped shooters.
  function effRange(unit, grid, x, y) {
    return unit.range + ((unit.range > 1 && TB.Terrain.isHigh(grid[y][x])) ? 1 : 0);
  }

  // Damage if the blow lands: band roll minus armor, terrain defense and brace.
  function damageRange(attacker, defender, grid) {
    var reduction = defender.def;
    if (attacker.ability !== 'pierce') reduction += TB.Terrain.defBonus(defender.tile(grid));
    if (defender.braced) reduction += C.braceReduction;
    var lo = Math.max(1, attacker.atkMin - reduction);
    var hi = Math.max(1, attacker.atkMax - reduction);
    return { lo: lo, hi: hi };
  }

  function preview(attacker, defender, grid) {
    var band = damageRange(attacker, defender, grid);
    return {
      hit: hitChance(attacker, defender, grid),
      lo: band.lo,
      hi: band.hi,
      critPct: Math.round(C.critChance * 100)
    };
  }

  // Resolve one attack roll with the game's seeded rng. Returns the full story for HUD and effects.
  function attack(state, attacker, defender) {
    var rng = state.rng;
    var hit = hitChance(attacker, defender, state.grid);
    var result = {
      attacker: attacker,
      defender: defender,
      hit: rng.chance(hit),
      crit: false,
      damage: 0,
      killed: false,
      hpAfter: defender.hp
    };
    if (!result.hit) return result;
    result.crit = rng.chance(C.critChance * 100);
    var band = damageRange(attacker, defender, state.grid);
    var dmg = rng.int(band.lo, band.hi);
    if (result.crit) dmg = Math.round(dmg * C.critMult);
    dmg = Math.max(1, dmg);
    defender.hp = Math.max(0, defender.hp - dmg);
    result.damage = dmg;
    result.hpAfter = defender.hp;
    result.killed = defender.hp === 0;
    if (result.killed) defender.alive = false;
    return result;
  }

  // The cleric's mend: heals a friend in range, never over max.
  function heal(state, cleric, target) {
    var before = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + C.healAmount);
    return { cleric: cleric, target: target, amount: target.hp - before };
  }

  TB.Combat = {
    effRange: effRange,
    hitChance: hitChance,
    damageRange: damageRange,
    preview: preview,
    attack: attack,
    heal: heal
  };
})(TB);
