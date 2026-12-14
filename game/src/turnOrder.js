// The turn order: every fighter, both sides, interleaved by speed with a seeded jitter, shown
// as the bar across the top. The order cycles; a fresh round refreshes spent and brace flags.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  function TurnOrder(units, rng) {
    var withRoll = units.map(function (u) {
      return { unit: u, roll: u.spd + rng.next() * 1.5 };
    });
    withRoll.sort(function (a, b) {
      if (b.roll !== a.roll) return b.roll - a.roll;
      return a.unit.id - b.unit.id;
    });
    this.order = withRoll.map(function (w) { return w.unit; });
    this.index = -1;
  }

  // Advance to the next living unit; wrap = a new round. Returns {unit, newRound}.
  TurnOrder.prototype.advance = function () {
    var roundsSeen = 0;
    for (var step = 0; step < this.order.length * 2; step++) {
      this.index++;
      if (this.index >= this.order.length) {
        this.index = 0;
        roundsSeen++;
      }
      var u = this.order[this.index];
      if (u.alive && !u.spent) return { unit: u, newRound: roundsSeen > 0 };
    }
    return { unit: null, newRound: roundsSeen > 0 };
  };

  TurnOrder.prototype.current = function () {
    return this.order[this.index] || null;
  };

  TB.TurnOrder = TurnOrder;
})(TB);
