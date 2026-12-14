// Canvas painter: bright terrain tiles first, then move/attack highlights, then fighters with
// HP bars, then the hover cursor and floating effects. Everything reads the same view object
// the input layer writes, so hover states and previews need no extra bookkeeping.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var CFG = TB.CFG;
  var P = CFG.PALETTE;

  function Renderer(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = CFG.COLS * CFG.TILE;
    this.canvas.height = CFG.ROWS * CFG.TILE;
  }

  Renderer.prototype.drawTerrainTile = function (grid, x, y) {
    var ctx = this.ctx;
    var t = CFG.TILE;
    var px = x * t, py = y * t;
    var kind = grid[y][x].kind;
    if (kind === 'grass') {
      ctx.fillStyle = (x + y) % 2 === 0 ? P.grassA : P.grassB;
      ctx.fillRect(px, py, t, t);
    } else if (kind === 'forest') {
      ctx.fillStyle = P.forestFloor;
      ctx.fillRect(px, py, t, t);
      var trees = [[0.3, 0.42, 0.24], [0.62, 0.3, 0.2], [0.5, 0.68, 0.22]];
      for (var i = 0; i < trees.length; i++) {
        var cx = px + trees[i][0] * t, cy = py + trees[i][1] * t, r = trees[i][2] * t;
        ctx.fillStyle = P.trunk;
        ctx.fillRect(cx - 2.5, cy, 5, r * 0.7);
        ctx.fillStyle = P.forestCanopyDark;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = P.forestCanopy;
        ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.3, r * 0.72, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'hill') {
      ctx.fillStyle = (x + y) % 2 === 0 ? P.grassA : P.grassB;
      ctx.fillRect(px, py, t, t);
      ctx.fillStyle = P.hillSide;
      ctx.beginPath();
      ctx.arc(px + t / 2, py + t * 0.72, t * 0.46, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.hillTop;
      ctx.beginPath();
      ctx.ellipse(px + t / 2, py + t * 0.3, t * 0.3, t * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = P.hillRim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + t / 2, py + t * 0.72, t * 0.46, Math.PI, 0);
      ctx.stroke();
    } else if (kind === 'water') {
      ctx.fillStyle = P.water;
      ctx.fillRect(px, py, t, t);
      ctx.strokeStyle = P.waterShine;
      ctx.lineWidth = 2.4;
      for (var w = 0; w < 2; w++) {
        ctx.beginPath();
        ctx.moveTo(px + 8, py + 22 + w * 28);
        ctx.quadraticCurveTo(px + t * 0.35, py + 14 + w * 28, px + t * 0.6, py + 22 + w * 28);
        ctx.quadraticCurveTo(px + t * 0.8, py + 29 + w * 28, px + t - 8, py + 22 + w * 28);
        ctx.stroke();
      }
    } else if (kind === 'bridge') {
      ctx.fillStyle = P.water;
      ctx.fillRect(px, py, t, t);
      ctx.fillStyle = P.bridge;
      ctx.fillRect(px, py - 4, t, t + 8);
      ctx.strokeStyle = P.bridgePlank;
      ctx.lineWidth = 2;
      for (var b = 1; b < 5; b++) {
        ctx.beginPath();
        ctx.moveTo(px, py + (t / 5) * b - 2);
        ctx.lineTo(px + t, py + (t / 5) * b - 2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 3;
      ctx.strokeRect(px - 1, py - 4, t + 2, t + 8);
    }
  };

  Renderer.prototype.drawGridLines = function () {
    var ctx = this.ctx;
    var t = CFG.TILE;
    ctx.strokeStyle = P.gridLine;
    ctx.lineWidth = 1;
    for (var x = 0; x <= CFG.COLS; x++) {
      ctx.beginPath(); ctx.moveTo(x * t + 0.5, 0); ctx.lineTo(x * t + 0.5, CFG.ROWS * t); ctx.stroke();
    }
    for (var y = 0; y <= CFG.ROWS; y++) {
      ctx.beginPath(); ctx.moveTo(0, y * t + 0.5); ctx.lineTo(CFG.COLS * t, y * t + 0.5); ctx.stroke();
    }
  };

  Renderer.prototype.drawHighlights = function (state, view, now) {
    var ctx = this.ctx;
    var t = CFG.TILE;
    var sel = state.selected;
    if (sel && state.moveTiles) {
      for (var k in state.moveTiles) {
        var mt = state.moveTiles[k];
        if (!mt.stoppable) continue;
        ctx.fillStyle = P.moveFill;
        ctx.fillRect(mt.x * t + 3, mt.y * t + 3, t - 6, t - 6);
        ctx.strokeStyle = P.moveEdge;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(mt.x * t + 3, mt.y * t + 3, t - 6, t - 6);
      }
    }
    if (sel && state.phase === 'playing') {
      var ringPhase = 0.5 + 0.5 * Math.sin(now / 180);
      var foes = state.foesOf(sel);
      for (var i = 0; i < foes.length; i++) {
        var foe = foes[i];
        if (!state.canAttack(sel, foe)) continue;
        ctx.strokeStyle = P.attackRing;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(foe.x * t + t / 2, foe.y * t + t / 2, t * 0.42 - ringPhase * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (state.mode === 'healTarget') {
        var pals = state.healCandidates(sel);
        for (var j = 0; j < pals.length; j++) {
          ctx.strokeStyle = P.healRing;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pals[j].x * t + t / 2, pals[j].y * t + t / 2, t * 0.44, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  };

  Renderer.prototype.drawUnit = function (state, u, now) {
    var ctx = this.ctx;
    var t = CFG.TILE;
    var cx = u.x * t + t / 2;
    var cy = u.y * t + t / 2;
    ctx.save();
    if (u.spent) ctx.globalAlpha = 0.78;
    // Faction base: a colored ellipse at the unit's feet so every fighter reads
    // as Watch-blue or raid-red at a glance. Drawn under the sprite and under
    // the selection marker, so a stronger cue can still win the foot position.
    ctx.save();
    ctx.globalAlpha = 0.5 * (u.spent ? 0.78 : 1);
    ctx.fillStyle = u.side === 'ally' ? P.ally : P.enemy;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 20, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (state.selected === u) {
      ctx.fillStyle = 'rgba(255,207,51,0.85)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 20, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.current === u && u.side === 'enemy') {
      ctx.strokeStyle = 'rgba(217,79,61,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 20, 22, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    TB.Sprites.draw(ctx, u.kind, cx, cy);
    if (u.flashUntil && now < u.flashUntil) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // HP bar above the fighter.
    var bw = 44, bh = 6;
    var bx = cx - bw / 2, by = Math.max(2, cy - t * 0.52);
    var frac = u.hpFraction();
    ctx.fillStyle = 'rgba(43,35,24,0.75)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = frac > 0.6 ? P.hpGood : frac > 0.3 ? P.hpMid : P.hpLow;
    ctx.fillRect(bx, by, bw * frac, bh);

    if (u.braced) {
      ctx.fillStyle = '#2f7fd1';
      ctx.beginPath();
      ctx.moveTo(cx + 22, cy - 12);
      ctx.lineTo(cx + 32, cy - 12);
      ctx.lineTo(cx + 32, cy - 3);
      ctx.lineTo(cx + 27, cy + 2);
      ctx.lineTo(cx + 22, cy - 3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fffdf6';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  };

  Renderer.prototype.drawCursor = function (view) {
    if (!view.hover) return;
    var ctx = this.ctx;
    var t = CFG.TILE;
    ctx.strokeStyle = P.cursor;
    ctx.lineWidth = 3.4;
    ctx.strokeRect(view.hover.x * t + 2, view.hover.y * t + 2, t - 4, t - 4);
  };

  Renderer.prototype.render = function (state, view, effects, now) {
    var ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (var y = 0; y < CFG.ROWS; y++) {
      for (var x = 0; x < CFG.COLS; x++) this.drawTerrainTile(state.grid, x, y);
    }
    this.drawGridLines();
    this.drawHighlights(state, view, now);
    var units = state.units.slice().sort(function (a, b) { return a.y - b.y; });
    for (var i = 0; i < units.length; i++) {
      if (units[i].alive) this.drawUnit(state, units[i], now);
    }
    this.drawCursor(view);
    effects.draw(ctx, CFG.TILE);
  };

  TB.Renderer = Renderer;
})(TB);
