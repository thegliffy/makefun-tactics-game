// One fighter on the board: stats from the config table plus live state (position, HP, whether
// this unit has spent its turn, brace and hit-flash flags for the renderer).
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var nextId = 1;

  function Unit(kind, x, y) {
    var s = TB.CFG.UNITS[kind];
    this.id = nextId++;
    this.kind = kind;
    this.label = s.label;
    this.side = s.side;
    this.maxHp = s.hp;
    this.hp = s.hp;
    this.move = s.move;
    this.range = s.range;
    this.atkMin = s.atkMin;
    this.atkMax = s.atkMax;
    this.spd = s.spd;
    this.def = s.def;
    this.ability = s.ability;
    this.blurb = s.blurb;
    this.x = x;
    this.y = y;
    this.alive = true;
    this.spent = false;
    this.braced = false;
    this.flashUntil = 0;
    this.spawnX = x;
    this.spawnY = y;
  }

  Unit.prototype.isRanged = function () {
    return this.range > 1;
  };

  Unit.prototype.hpFraction = function () {
    return Math.max(0, this.hp) / this.maxHp;
  };

  // Where this unit stands on the grid (never null while alive).
  Unit.prototype.tile = function (grid) {
    return grid[this.y][this.x];
  };

  Unit.prototype.resetForRound = function () {
    this.spent = false;
    this.braced = false;
  };

  TB.Unit = Unit;
})(TB);
