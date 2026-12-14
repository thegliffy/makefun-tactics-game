// Boot and orchestration: parses ?seed and ?shot, wires state + renderer + HUD + input, paces
// the enemy turns with soft timers, and routes every player action (move, attack, brace, heal,
// end turn) through the rules with sound and floating feedback.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var DEFAULT_SEED = TB.CFG.DEFAULT_SEED;
  var seed = parseInt(params.get('seed') || String(DEFAULT_SEED), 10) || DEFAULT_SEED;
  var shot = params.get('shot');

  var canvas = document.getElementById('board');
  var app = {
    game: new TB.GameState(seed),
    seed: seed,
    view: { hover: null, cursor: null, inspect: null },
    effects: new TB.Effects(),
    hud: new TB.Hud(),
    renderer: new TB.Renderer(canvas),
    uiPhase: 'title',
    frozen: !!shot,
    aiPending: null,
    aiAttack: null
  };
  app.hud.seedLabel.textContent = 'Seed ' + seed + (shot ? ' · shot=' + shot : '');

  function refresh(now) {
    var game = app.game;
    app.hud.drawTurnBar(game);
    app.hud.drawUnitPanel(game.selected || app.view.inspect || game.current, game);
    app.hud.drawPreview(game, app.view);
    app.hud.drawButtons(game);
    app.hud.drawLog(game);
    app.renderer.render(game, app.view, app.effects, now);
  }
  app.refresh = refresh;

  function endBattleIfNeeded() {
    if (app.game.phase === 'playing') return false;
    app.uiPhase = 'end';
    app.hud.showOverlay(app.game.phase, app.game);
    TB.Audio.play(app.game.phase === 'victory' ? 'win' : 'lose');
    return true;
  }

  function afterAction() {
    if (!endBattleIfNeeded()) TB.Audio.play('turn');
  }

  var controls = {
    startOrRestart: function () {
      if (app.uiPhase === 'title') {
        app.uiPhase = 'battle';
        app.hud.hideOverlay();
        app.game.beginTurn();
        TB.Audio.play('turn');
        return;
      }
      if (app.uiPhase === 'end') {
        app.restartWith(app.seed);
      }
    },
    newSeed: function () {
      app.restartWith((app.seed * 1103515245 + 12345) >>> 0);
    },
    doMove: function (x, y) {
      if (app.game.moveSelectedTo(x, y)) TB.Audio.play('move');
    },
    doAttack: function (target) {
      var r = app.game.attackWith(app.game.selected, target);
      if (r.hit) {
        app.effects.addDamage(target.x, target.y, '−' + r.damage, r.crit ? '#d94f3d' : '#8a2f24');
        app.effects.addRing(target.x, target.y, '#ffffff');
        target.flashUntil = performance.now() + 180;
        TB.Audio.play(r.crit ? 'crit' : 'hit');
      } else {
        app.effects.addDamage(target.x, target.y, 'miss', '#5c6672');
        TB.Audio.play('miss');
      }
      app.game.endUnitTurn();
      afterAction();
    },
    doHeal: function (target) {
      var r = TB.Combat.heal(app.game, app.game.selected, target);
      app.effects.addDamage(target.x, target.y, '+' + r.amount, '#26a66e');
      app.effects.addRing(target.x, target.y, '#bfe8cf');
      app.game.pushLog(r.cleric.label + ' mends ' + r.target.label + ' for ' + r.amount + '.');
      TB.Audio.play('heal');
      app.game.endUnitTurn();
      afterAction();
    },
    brace: function () {
      var u = app.game.current;
      if (app.uiPhase !== 'battle' || !u || u.side !== 'ally' || u.spent || u.kind !== 'knight') return;
      app.game.braceWith(u);
      TB.Audio.play('brace');
      app.game.endUnitTurn();
      afterAction();
    },
    healMode: function () {
      var u = app.game.current;
      if (app.uiPhase !== 'battle' || !u || u.side !== 'ally' || u.spent || u.kind !== 'cleric') return;
      app.game.mode = 'healTarget';
    },
    endTurn: function () {
      var u = app.game.current;
      if (app.uiPhase !== 'battle' || !u || u.side !== 'ally' || u.spent) return;
      app.game.endUnitTurn();
      afterAction();
    },
    cancel: function () {
      if (app.game.mode === 'healTarget') app.game.mode = 'unitSelected';
      app.view.inspect = null;
    },
    cycleInspect: function () {
      var allies = app.game.units.filter(function (u) { return u.alive && u.side === 'ally'; });
      if (!allies.length) return;
      var at = allies.indexOf(app.view.inspect);
      app.view.inspect = allies[(at + 1) % allies.length];
    }
  };

  app.restartWith = function (newSeed) {
    app.seed = newSeed;
    app.game = new TB.GameState(newSeed);
    app.aiPending = null;
    app.aiAttack = null;
    app.view.hover = null;
    app.view.cursor = null;
    app.view.inspect = null;
    app.effects = new TB.Effects();
    input.game = app.game;
    app.uiPhase = 'battle';
    app.hud.hideOverlay();
    app.hud.seedLabel.textContent = 'Seed ' + app.seed;
    app.game.beginTurn();
    TB.Audio.play('turn');
  };

  var input = new TB.Input(canvas, app.game, app.view, controls);
  TB.app = app; // handy handle for debugging and the screenshot harness

  // Enemy pacing: think, step, then strike — so the raid reads as turns, not a blur.
  function stepAI(now) {
    var game = app.game;
    if (app.uiPhase !== 'battle' || game.phase !== 'playing') return;
    var cur = game.current;
    if (!cur || cur.side !== 'enemy') return;
    if (!app.aiPending && !app.aiAttack) app.aiPending = { t0: now };
    if (app.aiPending && now - app.aiPending.t0 > 430) {
      var d = TB.EnemyAI.decide(game, cur);
      if (d.moveTo) { cur.x = d.moveTo.x; cur.y = d.moveTo.y; TB.Audio.play('move'); }
      app.aiPending = null;
      if (d.attack) app.aiAttack = { t1: now, target: d.attack, unit: cur };
      else { game.endUnitTurn(); endBattleIfNeeded(); }
    }
    if (app.aiAttack && now - app.aiAttack.t1 > 400) {
      var a = app.aiAttack;
      app.aiAttack = null;
      var r = game.attackWith(a.unit, a.target);
      if (r.hit) {
        app.effects.addDamage(a.target.x, a.target.y, '−' + r.damage, r.crit ? '#d94f3d' : '#8a2f24');
        app.effects.addRing(a.target.x, a.target.y, '#ffffff');
        a.target.flashUntil = now + 180;
        TB.Audio.play(r.crit ? 'crit' : 'hit');
      } else {
        app.effects.addDamage(a.target.x, a.target.y, 'miss', '#5c6672');
        TB.Audio.play('miss');
      }
      game.endUnitTurn();
      endBattleIfNeeded();
    }
  }

  document.getElementById('overlay').addEventListener('click', function () {
    controls.startOrRestart();
  });

  if (shot) {
    TB.ShotScenes.apply({
      game: app.game,
      view: app.view,
      effects: app.effects,
      hud: app.hud,
      showTitle: function () { app.hud.showOverlay('title', app.game); },
      finishShot: function (now) {
        if (app.game.phase !== 'playing') app.hud.showOverlay(app.game.phase, app.game);
        else app.hud.hideOverlay();
        document.title = 'TB ' + shot + ' r' + app.game.round + ' ' + app.game.phase +
          ' cur=' + (app.game.current ? app.game.current.label + (app.game.current.spent ? '!' : '') : 'none') +
          ' alive=' + app.game.units.filter(function (u) { return u.alive; }).length +
          ' log=' + app.game.log.length;
        refresh(now);
      }
    }, shot);
    if (TB.__shotErr) document.title = 'SHOT-ERR ' + TB.__shotErr;
    refresh(TB.ShotScenes.FROZEN_NOW);
  } else {
    app.hud.showOverlay('title', app.game);
    app.hud.drawTurnBar(app.game);
    (function frame(now) {
      app.effects.update(now);
      stepAI(now);
      refresh(now);
      window.requestAnimationFrame(frame);
    })(performance.now());
  }
})(TB);
