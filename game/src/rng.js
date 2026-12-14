// Seeded pseudo-random generator (mulberry32). The whole game — map rolls, hit rolls, crits,
// AI tie-breaks — draws from one of these, so a seed replays identically.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  function Rng(seed) {
    this.state = (seed >>> 0) || 1;
  }

  Rng.prototype.next = function () {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    var t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Integer in [lo, hi], both ends included.
  Rng.prototype.int = function (lo, hi) {
    return lo + Math.floor(this.next() * (hi - lo + 1));
  };

  Rng.prototype.chance = function (percent) {
    return this.next() * 100 < percent;
  };

  Rng.prototype.pick = function (list) {
    return list[Math.floor(this.next() * list.length)];
  };

  TB.Rng = Rng;
})(TB);
