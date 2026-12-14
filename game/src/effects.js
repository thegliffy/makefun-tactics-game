// Juice: floating damage numbers, heal sparkles and hit rings, all driven by one update/draw
// pair. Shot scenes freeze `now`, so a number can hang mid-air for a screenshot.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var LIFE_MS = 1100;

  function Effects() {
    this.items = [];
  }

  Effects.prototype.addDamage = function (x, y, text, color) {
    this.items.push({ kind: 'text', x: x, y: y, text: text, color: color, born: this.now || 0 });
  };

  Effects.prototype.addRing = function (x, y, color) {
    this.items.push({ kind: 'ring', x: x, y: y, color: color, born: this.now || 0 });
  };

  Effects.prototype.update = function (now) {
    this.now = now;
    this.items = this.items.filter(function (it) { return now - it.born < LIFE_MS; });
  };

  Effects.prototype.draw = function (ctx, tile) {
    var now = this.now || 0;
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i];
      var t = Math.min(1, (now - it.born) / LIFE_MS);
      var cx = it.x * tile + tile / 2;
      var cy = it.y * tile + tile / 2;
      ctx.save();
      ctx.globalAlpha = 1 - t * t;
      if (it.kind === 'text') {
        ctx.font = 'bold 22px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255,253,246,0.9)';
        var ty = Math.max(18, cy - 26 - t * 26);
        ctx.strokeText(it.text, cx, ty);
        ctx.fillStyle = it.color;
        ctx.fillText(it.text, cx, ty);
      } else {
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, 8 + t * 26, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  TB.Effects = Effects;
})(TB);
