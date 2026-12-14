// Mouse and keyboard, funneled into one handleTile action so Enter and a click do exactly the
// same thing. Hover just writes view.hover; the renderer and the preview read it.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  function Input(canvas, game, view, controls) {
    this.canvas = canvas;
    this.game = game;
    this.view = view;
    this.controls = controls;

    var self = this;
    canvas.addEventListener('mousemove', function (e) {
      self.view.hover = self.tileFromEvent(e);
    });
    canvas.addEventListener('mouseleave', function () { self.view.hover = null; });
    canvas.addEventListener('click', function (e) {
      var t = self.tileFromEvent(e);
      if (t) self.handleTile(t.x, t.y);
    });
    canvas.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      self.controls.cancel();
    });
    window.addEventListener('keydown', function (e) { self.onKey(e); });
  }

  Input.prototype.tileFromEvent = function (e) {
    var r = this.canvas.getBoundingClientRect();
    var x = Math.floor((e.clientX - r.left) * (this.canvas.width / r.width) / TB.CFG.TILE);
    var y = Math.floor((e.clientY - r.top) * (this.canvas.height / r.height) / TB.CFG.TILE);
    if (x < 0 || y < 0 || x >= TB.CFG.COLS || y >= TB.CFG.ROWS) return null;
    return { x: x, y: y };
  };

  // The single action rule shared by click and Enter.
  Input.prototype.handleTile = function (x, y) {
    var game = this.game;
    if (game.phase !== 'playing') { this.controls.startOrRestart(); return; }
    var cur = game.current;
    if (!cur || cur.side !== 'ally') return;
    var u = game.unitAt(x, y);

    if (game.mode === 'healTarget') {
      var pals = game.healCandidates(game.selected);
      for (var i = 0; i < pals.length; i++) {
        if (pals[i] === u) { this.controls.doHeal(u); return; }
      }
      this.controls.cancel();
      return;
    }
    if (u && u === game.selected) return;
    if (u && u.side === 'enemy' && game.selected && game.canAttack(game.selected, u)) {
      this.controls.doAttack(u);
      return;
    }
    if (game.selected && game.moveTiles[TB.Pathfinding.key(x, y)]) {
      var mt = game.moveTiles[TB.Pathfinding.key(x, y)];
      if (mt.stoppable) { this.controls.doMove(x, y); return; }
    }
    if (u && u.side === 'ally') { this.view.inspect = u; return; }
    this.view.inspect = null;
  };

  Input.prototype.onKey = function (e) {
    var game = this.game;
    var k = e.key;
    if (k === 'Enter') {
      var c = this.view.cursor || (game.current ? { x: game.current.x, y: game.current.y } : null);
      if (game.phase !== 'playing' || !c) { this.controls.startOrRestart(); return; }
      this.view.hover = c;
      this.handleTile(c.x, c.y);
      return;
    }
    if (k === 'Tab') { e.preventDefault(); this.controls.cycleInspect(); return; }
    if (k === ' ' || k === 'e' || k === 'E') { e.preventDefault(); this.controls.endTurn(); return; }
    if (k === 'Escape') { this.controls.cancel(); return; }
    if (k === 'b' || k === 'B') { this.controls.brace(); return; }
    if (k === 'h' || k === 'H') { this.controls.healMode(); return; }
    if (k === 'm' || k === 'M') { this.view.muted = TB.Audio.toggleMute(); return; }
    if (k === 'r' || k === 'R') { this.controls.newSeed(); return; }
    var deltas = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
      a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
      A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1]
    };
    var d = deltas[k];
    if (d) {
      e.preventDefault();
      var start = this.view.cursor ||
        (game.current ? { x: game.current.x, y: game.current.y } : { x: 0, y: 0 });
      var nx = Math.max(0, Math.min(TB.CFG.COLS - 1, start.x + d[0]));
      var ny = Math.max(0, Math.min(TB.CFG.ROWS - 1, start.y + d[1]));
      this.view.cursor = { x: nx, y: ny };
      this.view.hover = { x: nx, y: ny };
    }
  };

  TB.Input = Input;
})(TB);
