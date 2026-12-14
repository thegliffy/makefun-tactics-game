// The whole match in one object: grid, units, seeded rng, turn order, phase and the rules the
// UI calls into (select, move, attack, brace, heal, end turn). Victory wipes the raid; defeat
// wipes the Watch. Ends are checked after every death.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var SQUAD = [
    ['knight', 2, 2], ['archer', 1, 1], ['mage', 1, 3], ['cleric', 0, 2]
  ];
  var RAID = [
    ['brute', 9, 2], ['brute', 9, 5], ['slinger', 10, 1],
    ['slinger', 10, 6], ['wolf', 9, 4], ['warlord', 10, 3]
  ];

  function GameState(seed) {
    this.seed = seed;
    this.rng = new TB.Rng(seed);
    this.grid = TB.Terrain.buildGrid();
    this.units = [];
    SQUAD.concat(RAID).forEach(function (row) {
      this.units.push(new TB.Unit(row[0], row[1], row[2]));
    }, this);
    this.order = new TB.TurnOrder(this.units, this.rng);
    this.round = 1;
    this.phase = 'playing';
    this.current = null;
    this.selected = null;
    this.moveTiles = {};
    this.mode = 'idle';
    this.log = [];
    this.stats = { dealt: 0, taken: 0, kills: 0, misses: 0 };
  }

  GameState.prototype.unitAt = function (x, y) {
    for (var i = 0; i < this.units.length; i++) {
      var u = this.units[i];
      if (u.alive && u.x === x && u.y === y) return u;
    }
    return null;
  };

  GameState.prototype.foesOf = function (unit) {
    return this.units.filter(function (u) { return u.alive && u.side !== unit.side; });
  };

  GameState.prototype.alliesOf = function (unit) {
    return this.units.filter(function (u) { return u.alive && u.side === unit.side; });
  };

  GameState.prototype.pushLog = function (text) {
    this.log.push(text);
    if (this.log.length > 40) this.log.shift();
  };

  // Move the turn to the next living unit; starts a fresh round when the order wraps.
  GameState.prototype.newRound = function () {
    this.round++;
    for (var i = 0; i < this.units.length; i++) this.units[i].resetForRound();
  };

  GameState.prototype.beginTurn = function () {
    var step = this.order.advance();
    if (step.newRound) this.newRound();
    // If the wrap found everyone still spent, the fresh round just freed them: take another pass.
    if (!step.unit && step.newRound) {
      step = this.order.advance();
      if (step.newRound) this.newRound();
    }
    this.current = step.unit;
    this.selected = null;
    this.moveTiles = {};
    this.mode = 'idle';
    if (!this.current) { this.checkEnd(); return; }
    if (this.current.side === 'ally') {
      this.select(this.current);
      this.pushLog(this.current.label + " — your move.");
    }
  };

  GameState.prototype.select = function (unit) {
    if (this.phase !== 'playing' || !this.current || this.current !== unit) return false;
    if (unit.side !== 'ally' || !unit.alive || unit.spent) return false;
    this.selected = unit;
    this.moveTiles = TB.Pathfinding.reachable(unit, this.grid, this.units);
    this.mode = 'unitSelected';
    return true;
  };

  GameState.prototype.cancelMove = function () {
    if (this.selected && this.selected === this.current && !this.selected.spent) {
      this.moveTiles = TB.Pathfinding.reachable(this.selected, this.grid, this.units);
      this.mode = 'unitSelected';
    }
  };

  GameState.prototype.moveSelectedTo = function (x, y) {
    var t = this.moveTiles[TB.Pathfinding.key(x, y)];
    if (!this.selected || !t || !t.stoppable) return false;
    this.selected.x = x;
    this.selected.y = y;
    this.moveTiles = {};
    return true;
  };

  GameState.prototype.canAttack = function (attacker, target) {
    return target.alive && target.side !== attacker.side &&
      TB.Pathfinding.distance(attacker.x, attacker.y, target.x, target.y) <=
      TB.Combat.effRange(attacker, this.grid, attacker.x, attacker.y);
  };

  GameState.prototype.attackWith = function (attacker, target) {
    var result = TB.Combat.attack(this, attacker, target);
    if (result.hit) {
      this.stats.dealt += attacker.side === 'ally' ? result.damage : 0;
      this.stats.taken += attacker.side === 'enemy' ? result.damage : 0;
      this.pushLog(attacker.label + (result.crit ? ' CRITS ' : ' hits ') + target.label +
        ' for ' + result.damage + '.');
      if (result.killed) {
        if (attacker.side === 'ally') this.stats.kills++;
        this.pushLog(target.label + ' falls!');
      }
    } else {
      if (attacker.side === 'ally') this.stats.misses++;
      this.pushLog(attacker.label + ' misses ' + target.label + '.');
    }
    this.checkEnd();
    return result;
  };

  GameState.prototype.braceWith = function (unit) {
    unit.braced = true;
    this.pushLog(unit.label + ' braces: incoming blows lose 3 damage.');
  };

  GameState.prototype.healCandidates = function (cleric) {
    var self = this;
    return this.alliesOf(cleric).filter(function (u) {
      return TB.Pathfinding.distance(cleric.x, cleric.y, u.x, u.y) <= cleric.range &&
        u.hp < u.maxHp;
    });
  };

  GameState.prototype.endUnitTurn = function () {
    if (this.phase !== 'playing' || !this.current) return;
    this.current.spent = true;
    this.moveTiles = {}; // stale blue tiles must not linger during enemy animations
    this.checkEnd();
    if (this.phase === 'playing') this.beginTurn();
  };

  GameState.prototype.checkEnd = function () {
    if (this.phase !== 'playing') return;
    var enemies = this.units.filter(function (u) { return u.side === 'enemy' && u.alive; });
    var allies = this.units.filter(function (u) { return u.side === 'ally' && u.alive; });
    if (!enemies.length) this.phase = 'victory';
    else if (!allies.length) this.phase = 'defeat';
  };

  TB.GameState = GameState;
  TB.SPAWN = { SQUAD: SQUAD, RAID: RAID };
})(TB);
